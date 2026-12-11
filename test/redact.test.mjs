import assert from 'node:assert/strict'
import { test } from 'node:test'
import { copiesOf, createRedactor } from '../src/redact.mjs'

/** Feed `text` to a redactor in the given chunk sizes and return the output. */
function redactInChunks(secrets, text, sizes) {
  const r = createRedactor(new Map(Object.entries(secrets)))
  const input = Buffer.from(text, 'utf8')
  const out = []
  let pos = 0
  let i = 0
  while (pos < input.length) {
    const size = sizes[i++ % sizes.length]
    out.push(r.push(input.subarray(pos, pos + size)))
    pos += size
  }
  out.push(r.flush())
  return Buffer.concat(out).toString('utf8')
}

test('replaces an exact value in one chunk', () => {
  assert.equal(redactInChunks({ API_KEY: 'sk-abc123' }, 'key=sk-abc123 done', [100]), 'key=[keyprompt:API_KEY] done')
})

test('catches a value split across chunks at every possible split point', () => {
  const secret = 'sk-live-0123456789'
  const text = `before ${secret} middle ${secret} after`
  for (let size = 1; size <= text.length; size++) {
    assert.equal(
      redactInChunks({ TOKEN: secret }, text, [size]),
      'before [keyprompt:TOKEN] middle [keyprompt:TOKEN] after',
      `chunk size ${size}`,
    )
  }
})

test('handles several secrets, preferring the longer one when one contains another', () => {
  const out = redactInChunks({ SHORT: 'abc', LONG: 'abcdef' }, 'x abcdef y abc z', [2, 3])
  assert.equal(out, 'x [keyprompt:LONG] y [keyprompt:SHORT] z')
})

test('passes text without secrets through unchanged, including multi-byte characters split across chunks', () => {
  const text = 'ключ — naïve café 🙂 done'
  assert.equal(redactInChunks({ K: 'not-present' }, text, [1, 2, 3]), text)
})

test('redacts a non-ASCII secret', () => {
  assert.equal(redactInChunks({ K: 'пароль🙂' }, 'value: пароль🙂!', [1]), 'value: [keyprompt:K]!')
})

test('holds back only bytes that could start a secret, so a trailing newline is not delayed', () => {
  const r = createRedactor(new Map([['K', 'sk-123456']]))
  assert.equal(r.push(Buffer.from('value: sk-123456\n')).toString(), 'value: [keyprompt:K]\n')
  assert.equal(r.push(Buffer.from('progress 50%\n')).toString(), 'progress 50%\n')
  assert.equal(r.push(Buffer.from('next: sk-1')).toString(), 'next: ')
  assert.equal(r.push(Buffer.from('23456 ok')).toString(), '[keyprompt:K] ok')
  assert.equal(r.push(Buffer.from('ends with s')).toString(), 'ends with ')
  assert.equal(r.flush().toString(), 's')
})

test('when one secret is a prefix of another, waits and lets the longer one win', () => {
  const r = createRedactor(new Map([['SHORT', 'ab'], ['LONG', 'abc']]))
  assert.equal(r.push(Buffer.from('x ab')).toString(), 'x ')
  assert.equal(r.push(Buffer.from('c y')).toString(), '[keyprompt:LONG] y')
  assert.equal(r.push(Buffer.from(' ab')).toString(), ' ')
  assert.equal(r.flush().toString(), '[keyprompt:SHORT]')
})

// A value whose encoded forms all differ: its base64 has "+" and padding, "!" splits the two URL forms, and JSON escapes '"' and the line break (S-18).
const VALUE = 'k3y/Of~!x"y\nz>>?'
const BYTES = Buffer.from(VALUE, 'utf8')
const ENCODED = {
  'base64': BYTES.toString('base64'),
  'base64 without padding': BYTES.toString('base64').replace(/=+$/, ''),
  'base64url': BYTES.toString('base64url'),
  'base64url with padding': BYTES.toString('base64').replaceAll('+', '-').replaceAll('/', '_'),
  'hex': BYTES.toString('hex'),
  'encodeURIComponent': encodeURIComponent(VALUE),
  'RFC 3986 URL-encoding': encodeURIComponent(VALUE).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`),
  'JSON-escaped': JSON.stringify(VALUE).slice(1, -1),
}

test('masks each encoded form of a value of 8 or more characters (S-18)', () => {
  assert.equal(new Set([VALUE, ...Object.values(ENCODED)]).size, 9, 'the sample value must give nine different texts')
  for (const [form, text] of Object.entries(ENCODED)) {
    assert.equal(redactInChunks({ TOKEN: VALUE }, `a ${text} b`, [100]), 'a [keyprompt:TOKEN] b', form)
  }
})

test('catches an encoded form split across chunks at every possible split point (S-18)', () => {
  const text = `x ${ENCODED.base64} y ${ENCODED.hex} z`
  for (let size = 1; size <= text.length; size++) {
    assert.equal(redactInChunks({ TOKEN: VALUE }, text, [size]), 'x [keyprompt:TOKEN] y [keyprompt:TOKEN] z', `chunk size ${size}`)
  }
})

test('a value under 8 characters is masked only as an exact copy; characters, not bytes, are counted (S-18)', () => {
  const encoded = (value) => `${value} ${Buffer.from(value).toString('base64')} ${Buffer.from(value).toString('hex')}`
  // 7 characters: only the exact copy goes.
  assert.equal(redactInChunks({ K: 'sk-1234' }, encoded('sk-1234'), [100]), '[keyprompt:K] c2stMTIzNA== 736b2d31323334')
  // 7 characters even though the emoji is 4 bytes and 2 UTF-16 units.
  const seven = 'abcdef🙂'
  assert.equal(redactInChunks({ K: seven }, encoded(seven), [100]), `[keyprompt:K] ${encoded(seven).split(' ').slice(1).join(' ')}`)
  // 8 characters, 14 bytes: every form goes.
  assert.equal(redactInChunks({ K: 'пароль12' }, encoded('пароль12'), [100]), '[keyprompt:K] [keyprompt:K] [keyprompt:K]')
})

// Base64 writes every 3 bytes as 4 characters, so the text around a value changes how the value's base64 looks (S-25, bug B-12).
test('masks the base64 of a value inside longer base64, whatever text comes before or after it (S-25)', () => {
  const label = '[keyprompt:K]'
  // Lengths 18, 19 and 20 end the value at each place in a 3-byte group; the texts before it start it at each place.
  for (const value of ['dummy-not-a-key-12', 'dummy-not-a-key-123', 'dummy-not-a-key-1234']) {
    for (const before of ['', 'a', 'ab', 'user:', 'apiuser:']) {
      for (const after of ['', 'xyz', '\n']) {
        const where = `${JSON.stringify(before)} + ${value.length} characters + ${JSON.stringify(after)}`
        const text = Buffer.from(before + value + after).toString('base64')
        const out = redactInChunks({ K: value }, text, [100])
        assert.ok(out.includes(label), `${where}: ${out}`)
        const [left, right, ...more] = out.split(label)
        assert.equal(more.length, 0, `${where}: masked once`)
        // Every character made only of the value's bits is masked: at most one character on each side still holds some of them.
        const first = Math.ceil((8 * Buffer.byteLength(before)) / 6)
        const end = Math.floor((8 * Buffer.byteLength(before + value)) / 6)
        assert.equal(left, text.slice(0, first), `${where}: before the label`)
        assert.ok(text.slice(end).endsWith(right), `${where}: after the label`)
      }
    }
  }
})

test('masks the key in the Authorization line that curl -v -u user:KEY prints, split across chunks anywhere (S-25, bug B-12)', () => {
  const key = 'dummy-not-a-key-123'
  const line = `> Authorization: Basic ${Buffer.from(`apiuser:${key}`).toString('base64')}\r\n`
  assert.equal(line, '> Authorization: Basic YXBpdXNlcjpkdW1teS1ub3QtYS1rZXktMTIz\r\n')
  for (let size = 1; size <= line.length; size++) {
    assert.equal(redactInChunks({ K: key }, line, [size]), '> Authorization: Basic YXBpdXNlcjp[keyprompt:K]\r\n', `chunk size ${size}`)
  }
})

test('masks the base64url of a value inside longer base64url text, wherever it starts (S-25)', () => {
  // VALUE's base64 has "+" or "/" at each start offset, so only the base64url pieces can match here.
  for (const before of ['', 'a', 'ab']) {
    const text = Buffer.from(`${before}${VALUE}xyz`).toString('base64url')
    assert.match(redactInChunks({ TOKEN: VALUE }, text, [100]), /\[keyprompt:TOKEN\]/, JSON.stringify(before))
  }
})

test('with no secrets it is a pass-through', () => {
  const r = createRedactor(new Map())
  assert.equal(r.push(Buffer.from('hello')).toString(), 'hello')
  assert.equal(r.flush().length, 0)
})

// A value is often pasted wrapped in quote marks, and a program often reshapes a connection link before it prints it (issue #85).
const LABEL = '[keyprompt:K]'

test('masks a value without the quote marks or white space it was pasted with (issue #85)', () => {
  const inner = 'dummy-not-a-key-12345'
  for (const [wrapped, form] of [
    [`"${inner}"`, 'straight double quotes'],
    [`'${inner}'`, 'straight single quotes'],
    [`\`${inner}\``, 'backticks'],
    [`“${inner}”`, 'curly double quotes'],
    [`‘${inner}’`, 'curly single quotes'],
    [`„${inner}“`, 'low double quote, as German text writes it'],
    [`«${inner}»`, 'guillemets'],
    [`‹${inner}›`, 'single guillemets'],
    [`  "${inner}"\n`, 'white space outside the quotes'],
    [`"'${inner}'"`, 'two layers'],
    [`“${inner}"`, 'curly on one side, straight on the other'],
  ]) {
    assert.equal(redactInChunks({ K: wrapped }, `a ${inner} b`, [100]), `a ${LABEL} b`, form)
    assert.equal(redactInChunks({ K: wrapped }, `a ${wrapped} b`, [100]), `a ${LABEL} b`, `${form}: the whole value`)
  }
})

test('masks the encoded forms of the unwrapped value too (issue #85)', () => {
  const inner = 'dummy-not-a-key-12345'
  const wrapped = `“${inner}”`
  for (const text of [Buffer.from(inner).toString('base64'), Buffer.from(inner).toString('hex'), encodeURIComponent(inner)]) {
    assert.equal(redactInChunks({ K: wrapped }, `x ${text} y`, [100]), `x ${LABEL} y`, text)
  }
})

test('the unwrapped value counts only when 8 or more characters are left (issue #85)', () => {
  // 7 characters inside the quotes: only the exact copy goes, as for any value of 7 characters.
  assert.equal(redactInChunks({ K: '"abcdefg"' }, 'a abcdefg b "abcdefg" c', [100]), `a abcdefg b ${LABEL} c`)
  // 8 characters inside: the unwrapped copy goes.
  assert.equal(redactInChunks({ K: '"abcdefgh"' }, 'a abcdefgh b', [100]), `a ${LABEL} b`)
})

test('a value made only of quote marks and white space is still masked as an exact copy, and nothing hangs (issue #85)', () => {
  const marks = `${'"'.repeat(60_000)} `
  assert.equal(redactInChunks({ K: marks }, `x ${marks} y`, [4096]), `x ${LABEL} y`)
})

// The connection link from issue #85, with made-up values.
const LINK = 'postgres://app:hunter2hunter2@db.example.com:6543/postgres'
const PASTED = `“${LINK}?pgbouncer=true”`

test('issue #85: the four lines of the report, with the saved value pasted in curly quotes and a query string', () => {
  const show = (text) => redactInChunks({ K: PASTED }, text, [100])
  // The exact value: masked before, and still.
  assert.equal(show(PASTED), LABEL)
  // The program dropped the query string and the closing quote: this line leaked the password before.
  assert.equal(
    show(`missing "=" after "“${LINK}" in connection info string`),
    `missing "=" after "“${LABEL}" in connection info string`,
  )
  // The quote marks stripped, the query string kept.
  assert.equal(show(`${LINK}?pgbouncer=true`), LABEL)
  // The password alone, in a key=value connection string.
  assert.equal(show('password=hunter2hunter2 host=db.example.com'), `password=${LABEL} host=db.example.com`)
})

test('masks a link without its query string and fragment, and the password alone (issue #85)', () => {
  const withQuery = `${LINK}?sslmode=require&pgbouncer=true#top`
  const show = (text) => redactInChunks({ K: withQuery }, text, [100])
  assert.equal(show(withQuery), LABEL)
  assert.equal(show(LINK), LABEL, 'without the query string and fragment')
  assert.equal(show(`${LINK}?sslmode=require`), `${LABEL}?sslmode=require`, 'with another query string, the part before it still goes')
  assert.equal(show('host=db.example.com password=hunter2hunter2'), `host=db.example.com password=${LABEL}`)
  // The fragment alone cuts a link too.
  assert.equal(redactInChunks({ K: `${LINK}#frag` }, LINK, [100]), LABEL)
})

test('masks a link password in its URL-decoded form and in its encoded forms (issue #85)', () => {
  const link = 'postgres://app:p%40ss%2Fw0rd%21x@db.example.com/postgres'
  const decoded = 'p@ss/w0rd!x'
  const show = (text) => redactInChunks({ K: link }, text, [100])
  assert.equal(show(`password is ${decoded}`), `password is ${LABEL}`, 'URL-decoded, as a driver reads it')
  assert.equal(show('password is p%40ss%2Fw0rd%21x'), `password is ${LABEL}`, 'as written in the link')
  assert.equal(show(Buffer.from(decoded).toString('base64')), LABEL, 'base64 of the decoded password')
  // A "%" that is not an escape: the raw password is masked, nothing breaks.
  assert.equal(redactInChunks({ K: 'postgres://app:50%offsale@db.example.com/x' }, 'pw 50%offsale', [100]), `pw ${LABEL}`)
})

test('masks a link password exactly as the link writes it, even where re-encoding would not give that text (issue #85)', () => {
  // Lowercase hex in an escape and an escaped letter: the decoded password, encoded again, is `p%2FssAword99`.
  const link = 'postgres://app:p%2fss%41word99@db.example.com/postgres?pgbouncer=true'
  assert.equal(redactInChunks({ K: link }, 'password=p%2fss%41word99', [100]), `password=${LABEL}`)
  assert.equal(redactInChunks({ K: link }, 'password=p/ssAword99', [100]), `password=${LABEL}`)
})

test('a link password of fewer than 8 characters is not masked on its own (issue #85)', () => {
  const link = 'postgres://app:hunter2@db.example.com/postgres?pgbouncer=true'
  const show = (text) => redactInChunks({ K: link }, text, [100])
  assert.equal(show('password=hunter2 host=db.example.com'), 'password=hunter2 host=db.example.com')
  // The link without its query string is still masked.
  assert.equal(show('postgres://app:hunter2@db.example.com/postgres'), LABEL)
})

test('a link with no password gets no extra copies (issue #85)', () => {
  for (const link of [
    'https://api.example.com/v1/items?key=abcdefgh12345678',
    'postgres://app@db.example.com/postgres?sslmode=require',
    'postgres://app:@db.example.com/postgres?sslmode=require',
    'not a link: with a colon and @ sign?',
  ]) {
    const [without] = link.split('?')
    assert.equal(redactInChunks({ K: link }, `see ${without} here`, [100]), `see ${without} here`, link)
    assert.equal(redactInChunks({ K: link }, `see ${link} here`, [100]), `see ${LABEL} here`, link)
  }
})

test('catches the reshaped link split across chunks at every possible split point (issue #85)', () => {
  const text = `missing "=" after "“${LINK}" in connection info string; password=hunter2hunter2\n`
  const expected = `missing "=" after "“${LABEL}" in connection info string; password=${LABEL}\n`
  for (let size = 1; size <= text.length; size++) {
    assert.equal(redactInChunks({ K: PASTED }, text, [size]), expected, `chunk size ${size}`)
  }
})

test('copiesOf gives each copy once, and only the value itself for a short plain value (issue #85)', () => {
  assert.deepEqual(copiesOf('sk-1234'), ['sk-1234'])
  // 9 characters with its quote marks, so its encoded forms are copies; the 7 characters inside them are not a piece of their own.
  const quoted = copiesOf('"sk-1234"')
  assert.equal(quoted[0], '"sk-1234"')
  assert.ok(!quoted.includes('sk-1234') && !quoted.includes(Buffer.from('sk-1234').toString('base64')))
  const copies = copiesOf(PASTED)
  assert.equal(new Set(copies).size, copies.length)
  for (const copy of [PASTED, `${LINK}?pgbouncer=true`, LINK, 'hunter2hunter2']) assert.ok(copies.includes(copy), copy)
})
