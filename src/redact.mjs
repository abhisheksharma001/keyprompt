/** Values shorter than this many characters are masked only as exact copies: their encoded forms are short enough to turn up in ordinary output by chance. */
export const MIN_ENCODED_LENGTH = 8

/** Bytes that RFC 3986 leaves as they are when URL-encoding; `encodeURIComponent` also leaves `!*'()`. */
const RFC3986_KEEP = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~'
const URI_COMPONENT_KEEP = `${RFC3986_KEEP}!*'()`

/**
 * URL-encode bytes: keep the characters in `keep`, write every other byte as `%XX` (uppercase).
 * @param {Buffer} bytes
 * @param {string} keep
 */
function percentEncode(bytes, keep) {
  let out = ''
  for (const byte of bytes) {
    const char = String.fromCharCode(byte)
    out += byte < 0x80 && keep.includes(char) ? char : `%${byte.toString(16).toUpperCase().padStart(2, '0')}`
  }
  return out
}

/**
 * The base64 and base64url characters that `bytes` decide on their own, for
 * each of the three places the bytes can start in base64's 3-byte groups.
 *
 * Base64 writes every 3 bytes as 4 characters, so text before the value (the
 * `user:` in the base64 of `user:KEY` that `curl -v -u user:KEY` prints)
 * changes every character of the value's base64 unless that text is a multiple
 * of 3 bytes long. The character at each end of the value can mix in bits of
 * the text around it, so it is left out: what is masked holds only the value's
 * own bits, and the character just before and just after the label can still
 * show up to 4 bits of the value's first byte and 4 of its last. GitHub Actions
 * masks the same shifts (`Base64StringEscapeShift1` and `Shift2` in
 * actions/runner); this keeps fewer of the value's bits visible.
 * @param {Buffer} bytes
 * @returns {string[]}
 */
function base64Pieces(bytes) {
  const pieces = []
  for (const offset of [0, 1, 2]) {
    const shifted = Buffer.concat([Buffer.alloc(offset), bytes])
    // Characters are 6 bits wide; keep those that begin at or after the value's first bit and end at or before its last.
    const first = Math.ceil((8 * offset) / 6)
    const end = Math.floor((8 * (offset + bytes.length)) / 6)
    for (const encoding of /** @type {const} */ (['base64', 'base64url'])) pieces.push(shifted.toString(encoding).slice(first, end))
  }
  return pieces
}

/**
 * `text` without the white space and quote marks at either end: straight and
 * curly quotes, single and double, the low quotes some languages open with,
 * backticks, and guillemets. A value is often pasted from a chat message or a
 * document with its quote marks still on it.
 *
 * Self-contained, so the card's script may embed its source. It walks in from
 * each end rather than using a regular expression, so a long run of marks
 * costs time in proportion to its length.
 * @param {string} text
 * @returns {string}
 */
export function withoutWrapping(text) {
  const wrapping = /[\s"'`‘-‟«»‹›]/u
  let start = 0
  let end = text.length
  while (start < end && wrapping.test(text[start])) start++
  while (end > start && wrapping.test(text[end - 1])) end--
  return text.slice(start, end)
}

/** `scheme://`, then everything up to the first `/`, `?` or `#`: the part that holds `user:password@host:port`. */
const LINK_START = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\/[^/?#]*/

/**
 * The parts of a link that carries a password, `scheme://user:password@host/path?query#fragment`:
 * the link cut off at its query string or fragment (null when it has neither)
 * and the password as written. Null when `text` is not such a link; a link with
 * no `user:` part, or an empty password, holds nothing more to find.
 * The last `@` ends the user information, as in a URL parser.
 * @param {string} text
 * @returns {{ withoutQuery: string | null, password: string } | null}
 */
function linkParts(text) {
  const start = LINK_START.exec(text)
  if (!start) return null
  const authority = start[0].slice(start[0].indexOf('//') + 2)
  const at = authority.lastIndexOf('@')
  if (at < 0) return null
  const userinfo = authority.slice(0, at)
  const colon = userinfo.indexOf(':')
  const password = colon < 0 ? '' : userinfo.slice(colon + 1)
  if (password.length === 0) return null
  const rest = text.slice(start[0].length)
  const cut = rest.search(/[?#]/)
  return { withoutQuery: cut < 0 ? null : text.slice(0, start[0].length + cut), password }
}

/** @param {string} password as written in a link */
function decoded(password) {
  try {
    return decodeURIComponent(password)
  } catch {
    // A "%" that starts no escape: a driver would read the password as written, which is already a piece.
    return password
  }
}

/**
 * The texts that are each a secret in their own right, because a program that
 * is given `value` can print any of them instead of the whole: `value` itself;
 * without the white space and quote marks around it (a value pasted as
 * `"postgres://…"` is used without them); and, for a link that carries a
 * password, the link without its query string and fragment (a driver drops an
 * option it rejects, as `?pgbouncer=true`) and the password alone, as written
 * and URL-decoded (a driver prints `password=…` and reads the decoded form).
 * Every piece but `value` needs MIN_ENCODED_LENGTH characters, because a
 * shorter one turns up in ordinary output by chance.
 * @param {string} value
 * @returns {string[]}
 */
function piecesOf(value) {
  const long = (/** @type {string} */ text) => [...text].length >= MIN_ENCODED_LENGTH
  const pieces = new Set([value])
  const bare = withoutWrapping(value)
  if (long(bare)) pieces.add(bare)
  for (const text of [...pieces]) {
    const link = linkParts(text)
    if (!link) continue
    if (link.withoutQuery !== null && long(link.withoutQuery)) pieces.add(link.withoutQuery)
    for (const password of [link.password, decoded(link.password)]) if (long(password)) pieces.add(password)
  }
  return [...pieces]
}

/**
 * Every text that counts as a copy of `text`: the text itself and, when it has
 * at least MIN_ENCODED_LENGTH characters, its base64 (with and without
 * padding), base64url (with and without padding), the base64 and base64url
 * characters it decides on its own wherever it starts inside longer base64
 * text (`base64Pieces`), lowercase hex, URL-encoded (RFC 3986 and
 * `encodeURIComponent`) and JSON-escaped forms.
 * @param {string} text
 * @returns {string[]}
 */
function formsOf(text) {
  if ([...text].length < MIN_ENCODED_LENGTH) return [text]
  const bytes = Buffer.from(text, 'utf8')
  const base64 = bytes.toString('base64')
  const base64url = bytes.toString('base64url')
  return [
    text,
    base64,
    base64.replace(/=+$/, ''),
    base64url,
    base64url.padEnd(base64.length, '='),
    ...base64Pieces(bytes),
    bytes.toString('hex'),
    percentEncode(bytes, RFC3986_KEEP),
    percentEncode(bytes, URI_COMPONENT_KEEP),
    JSON.stringify(text).slice(1, -1),
  ]
}

/**
 * Every text that counts as a copy of `value`: the forms in `formsOf` of the
 * value and of each of its pieces (`piecesOf`). SECURITY.md lists the same
 * forms; keep the two in step.
 * @param {string} value
 * @returns {string[]}
 */
export function copiesOf(value) {
  return [...new Set(piecesOf(value).flatMap(formsOf))]
}

/**
 * Streaming redactor: replaces every occurrence of a secret's bytes, or of one
 * of its encoded forms (`copiesOf`), with `[keyprompt:NAME]`, including an
 * occurrence split across chunks. Works on raw bytes, so multi-byte characters
 * split across chunks pass through intact.
 *
 * Only bytes that could still be the start of a copy are held back, so
 * ordinary output (a trailing newline, a progress line) is never delayed.
 * Where one copy is a prefix of another, the longer one wins.
 *
 * Any other transformation (another encoding, another part of the value, a
 * hash) is not caught. See SECURITY.md.
 *
 * @param {Map<string, string>} secrets name -> value
 */
export function createRedactor(secrets) {
  const patterns = [...secrets]
    .filter(([, value]) => value.length > 0)
    .flatMap(([name, value]) => {
      const label = Buffer.from(`[keyprompt:${name}]`, 'utf8')
      return copiesOf(value).map((copy) => ({ needle: Buffer.from(copy, 'utf8'), label }))
    })
    .sort((a, b) => b.needle.length - a.needle.length)
  // Patterns by first byte, longest first, so each position checks only the ones that can start there.
  /** @type {typeof patterns[]} */
  const byFirstByte = Array.from({ length: 256 }, () => [])
  for (const pattern of patterns) byFirstByte[pattern.needle[0]].push(pattern)
  let carry = Buffer.alloc(0)

  /**
   * At `p`: the longest copy that matches fully, and whether a longer one
   * is still possible because `buf` ends before it would.
   * @param {Buffer} buf
   * @param {number} p
   * @param {boolean} final no more bytes will come
   */
  function at(buf, p, final) {
    const rem = buf.length - p
    for (const pattern of byFirstByte[buf[p]]) {
      const { needle } = pattern
      // Cheap reject before the full comparison: most near misses differ at the second byte.
      if (rem > 1 && needle.length > 1 && needle[1] !== buf[p + 1]) continue
      if (rem >= needle.length) {
        if (buf.compare(needle, 0, needle.length, p, p + needle.length) === 0) return { match: pattern, pending: false }
      } else if (!final && buf.compare(needle, 0, rem, p, buf.length) === 0) {
        // Longest-first order: this longer secret may still complete, so wait
        // even if a shorter one matches here.
        return { match: null, pending: true }
      }
    }
    return { match: null, pending: false }
  }

  /**
   * @param {Buffer} buf
   * @param {boolean} final
   */
  function scan(buf, final) {
    const out = []
    let run = 0
    let p = 0
    while (p < buf.length) {
      const { match, pending } = at(buf, p, final)
      if (pending) break
      if (match) {
        out.push(buf.subarray(run, p), match.label)
        p += match.needle.length
        run = p
      } else {
        p++
      }
    }
    out.push(buf.subarray(run, p))
    carry = Buffer.from(buf.subarray(p))
    return Buffer.concat(out)
  }

  return {
    /** @param {Buffer} chunk */
    push(chunk) {
      if (patterns.length === 0) return chunk
      return scan(carry.length > 0 ? Buffer.concat([carry, chunk]) : chunk, false)
    },
    flush() {
      if (patterns.length === 0) return Buffer.alloc(0)
      return scan(carry, true)
    },
  }
}
