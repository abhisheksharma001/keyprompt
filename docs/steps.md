# Step register — card v2

Plan: `docs/prd/card-v2.md` (0.2.x) and `docs/prd/v0-3.md` (0.3). Rules: `.claude/CLAUDE.md`. Standard: `~/.claude/skills/mystandard/SKILL.md`.
**One step = one PR. Stop after every PR.** A step whose "Depends on" is not done does not start. A session that is not the model a step names does not start it.

## Map

| Phase | Steps | Result |
|---|---|---|
| 0 Plan | S-1 | These docs and the project rules |
| 1 Many fields | S-2 → S-3 → S-4 → S-5 → S-6, and S-7 → S-8 | One card for every value; multi-line keys |
| 2 Later | S-9 → S-10 | Defer without saving; agents and README know the new card |
| 3 Buddy | S-11 → S-12 → S-13 → S-14 | Demo command, the creature, motion, receipt and deadline |
| 4 Honest and shipped | S-15, S-22, S-23, S-16 → S-17 | Headline fixed, mascot name dropped, card footer true, README and 0.2.0, npm publish |
| 4b Lite wins from the teardowns | S-18, S-19 | Masking catches encoded copies; refuse a key pasted into a command |
| Fixes | S-20, S-21, S-25, S-26, S-27, S-28, S-30, S-31, S-32, S-33, S-35 | B-6 (the card never ends while a save is under way), B-7 (one true sentence for an ended card), B-12 (masking finds a key's base64 inside longer base64), B-3 (a failed update of the list of names no longer fails a save that worked), B-13 (the same for a delete that worked), B-4 (on `run`, every optional box may be left empty), B-14 (the Save button says plain "Save" when any box is optional), B-8 (with Remember unticked, the penguin holds an envelope and the vault stays shut), B-15 (the README's two demo pictures match the card again), B-16 (the README's picture links pin a commit on main) and B-17 (the S-29 row says its tag and release exist) |
| 5 Release | S-29, S-34 | 0.2.1 on npm: the six steps since 0.2.0; 0.2.2: the four since (S-30 to S-33) |
| Research | S-36 | R-9 answered: what keymask, the closest rival, is and is not |
| 6 v0.3 | S-37 → S-38 → S-39 → S-40, then S-41 → S-47, S-42 → S-48, S-43 → S-49, then S-44 → S-45 → S-50, then the review fixes S-51 → S-52 → S-53, S-54 → S-55, then S-46 | The plan; the Claude Code guard (its check, its installer, its docs); `--json` results, and a reason when one fails (B-19); `keyprompt setup`, then the docs for both; a names-only activity log; research on MCP (R-6), then `keyprompt mcp`; release 0.3.0 |
| 7 v0.3 audit | S-56, then S-57 → S-58 (dropped) → S-65 → S-66 → S-67 → S-76 → S-68 → S-69 → S-77 → S-70 → S-71 → S-72 → S-73 → S-74 → S-59, S-60, S-61, S-62, S-63, S-64, and S-75 (B-32 fix chain: S-66 to S-75) | The feature-end audit (`docs/audits/v0-3-feature-end.md`): G2, G3, F and M met; G1, G1b, G4, J and L unmet. Then the fixes B-25 to B-31 and tests for the clauses no test pins |

Order: S-3, S-7, S-15 and S-18 touch different files from the S-2 → S-4 chain, so they can be built in parallel by separate sessions. Everything else follows the arrows.

## Status

| Step | Status | Learned |
|---|---|---|
| S-1 | done 2026-11-05 | Two of the three source-read rivals have no way to ask the person for a missing key, and none shows a receipt; that is the edge. "Pingu" is a live Mattel trademark (R-4). Claude Code 2.1.287 opens MCP URL prompts, which makes a v0.3 MCP server worth it. The agent itself can read a saved key from the macOS Keychain without a prompt (B-2). |
| S-2 | done 2026-11-05 (PR #2, 2cc53b3) | `src/card-style.mjs` and `src/card-script.mjs` now hold the CSS and the browser script; `renderCard` output is byte-identical (8,473 bytes for the verify options). Both blocks had no backtick, backslash or `${`, so they copy into template literals exactly. The same-bytes diff is the only guard and S-4 will break it on purpose, so do not add a page snapshot test before then. |
| S-3 | done 2026-11-05 (PR #4, 31b228d) | `parseFields` in `src/names.mjs` returns `{ name, visible, multiline, optional }[]`; `parseNames` maps over it. `run` is its only caller, so until S-6 `run` accepts hints and drops them, and it refuses more than 12 names. `visible` with `multiline` is allowed; S-4 decides how that renders. `MAX_FIELDS` is private; S-4 exports it only if the server needs the cap. |
| S-4 | done 2026-11-05 (PR #6) | A card request takes `fields` (`CardField` in `src/card-server.mjs`); `POST /submit` takes `{ values, remember }` and the promise resolves `{ remembered, values }` with a `Map` of the non-empty values. `replacing` stayed a request option: it still sets the title "Replace secret" and the one-field button "Replace value", so `set` looks as before; S-5 decides the wording when several saved fields are replaced. Required = not optional and not saved; a required box is checked before "all empty", so a one-field card says "Fill in NAME." where it used to say "Paste the value first." Visible with multiline renders as a plain text area. The paste box only catches a paste into an empty box; a paste into a box already shown edits it normally. The page script is a template literal, so backslashes in it must be doubled (`\\n`); a test compiles the served script with `new Function` to catch that. |
| S-5 | done 2026-11-05 (PR #7) | `saveAll` (`src/save.mjs`) puts back the failing name too, not only the earlier ones: a macOS write can change the item and then fail its read-back check, so "Nothing was changed." is only said once that name is restored as well. It shows only `KeypromptError` text, never a raw error. `askWithCard` now takes fields and saves inside the card's submit (so a failed save shows on the card); `run` still opens one card per name but saves through `saveAll`, and `recordSaved` became `recordSavedMany`. Several fields, all saved: "Replace secrets", a plural note and "Replace values" (`src/card-page.mjs`). `set` names a field left empty ("Left empty: C. Nothing was changed for it."). Checked on the real macOS Keychain: a line break in the 2nd value made the store refuse it, the card showed the error, and the 1st value was back to its old one. |
| S-6 | done 2026-11-05 (PR #8) | `run` now reads its names with `parseFields`, so hints reach the card (S-3's `run` dropped them); `parseNames` has no caller in `src/` any more, only `test/names.test.mjs`. `collectSecrets(store, fields, ask)` in `src/collect.mjs` returns only the Map. The CLI's `ask` prints the "saved in …" or "received for this run only" line itself (naming the values filled in), and `askWithCard` saves inside the card's submit, so `collectSecrets` never writes; a test pins that. Saved names are never asked again, and a missing optional name left empty is absent from the Map. Checked on the real macOS Keychain: with A saved, `run A,B:visible,C:optional` showed a card with only B and C, and the command saw A and B but not C, with B's value masked. B-4: a card whose every box is optional cannot be submitted empty ("Paste at least one value."), so the person must fill one box or cancel. |
| S-7 | done 2026-11-05 (PR #9) | Hex (`-X`) round-trips line breaks exactly, but `security -i` reads at most 4,095 bytes of a line and runs the rest as its own command (Apple's security.c, 4,096-byte buffer). That was already true for one-line values on main (B-5, proved with a dummy item), and hex doubles a value's length on that line. Abhishek chose two forms: hex only for values with line breaks, the quoted form for the rest. `addCommand` refuses any command over 4,094 bytes before `security` runs, and `maxValueLength` is now 4,029. With a 20-character name, values with line breaks get 1,996 bytes (an RSA-2048 PEM fits, an RSA-4096 one does not) and one-line values 3,991. `saveAll` still writes, then rolls back, the names before an over-long one, because `assertFits` only knows the 4,029 cap; a per-name check before any write would need a store method. Because the cap is lower, a run-only (Remember unticked) value is now also refused over 4,029 characters on macOS. S-10 and S-16 should state the macOS and Windows limits. |
| S-8 | done 2026-11-05 (PR #10) | The experiment passed on the first push: with the darwin-only condition removed from the round-trip test, `secret-tool` (Ubuntu 24.04, libsecret-tools 0.21.4) and the PowerShell helper (Windows, `windows-2025-vs2026`) saved and returned `line1\nline2`, a four-line fake PEM with a trailing line break, and `a\r\nb` exactly, on Node 20 and 22 (CI run 42076047835; the logs show the test ran, not skipped, and 2 skipped are the macOS-only tests). No store file changed, R-3 is answered, and nothing was loosened. Only 160-byte values were tried on Linux and Windows: a multi-line value near the Windows cap (1,280 characters, R-2) or Linux's declared 64 KiB was not run. The frozen PRD's A3 still says macOS; S-10 and S-16 may say line breaks work on all three systems, with that size caveat. |
| S-9 | done 2026-11-05 (PR #11) | `EXIT.DEFERRED` is 6. `POST /later` passes the same Host, token, Origin and JSON checks as `/cancel`, answers `{ later: true }`, and the card rejects with "The person chose Later for A, B and C. Nothing was saved." During a save `/later` answers 409, so "Nothing was saved" is never said about a card that saved. `run` rewords it with `laterForRun` (`src/cli.mjs`), which names the command but never its arguments, so a value pasted into the arguments is not echoed. Both messages start "The person" (the step text had a lower-case "the" for `run`). The button sits in the right-hand group, `[Later] [Cancel] [Save]`, not on the far left as the PRD sketch draws it; moving it is styling for the buddy steps. An opt-in test (`KEYPROMPT_STORE_TEST=1`, not on Windows, because the fake browser is a `#!` script) drives the real CLI with a fake browser that clicks Later. While building the 409 guard I found that Cancel and the deadline do not wait for a save that is under way (B-6, reproduced). It blocks S-14. |
| S-20 | done 2026-11-06 (PR #12) | Fixes B-6. The deadline no longer ends a card while a save runs: that save decides (saved, or its own error with exit 1). For `run`, a save that finishes after the deadline now starts the command, because the key was given. Cancel during a save answers 409, as Later does. A second gap of the same kind turned up and is closed: a submit whose body was still arriving when the card ended was saved anyway, because the "already ended" check ran only before the body was read. The page's Cancel ignored the server's answer; it now reads it, and with no answer at all it says "This card is no longer active" instead of "Nothing was saved", because another tab may have saved. Waiting adds no new hang: `bin/keyprompt.mjs` sets `process.exitCode` and never calls `process.exit`, so the CLI already stayed alive until the save's helper process ended (the B-6 repro logs "save finished" after the old rejection). S-14's countdown must keep waiting for a pending Save at zero. |
| S-10 | done 2026-11-06 (PR #13) | `HELP`, the README and the skill teach the FIELD grammar (with a Twilio example), one card for what you need right now, exit codes 0–6 as a table, and Later (exit 6): tell the user in one line, carry on, ask again only when about to use it. Two old lines were false and are fixed: the README said "On macOS, values must be a single line" (not true since S-7) and "choose this run only" (the card's box is "Remember on this computer"). Size limits are stated per system: Windows 1,280 characters; macOS about 4,000 bytes on one line or about 2,000 with line breaks; Linux 65,536 allowed but never tried near that (R-3 only ran values up to 160 bytes). `:optional` is written as "may stay empty while at least one box on the card is filled in", so B-4 is neither hidden nor promised away. `demo` is left out of `HELP` until S-11 merges. The README's AGENTS.md block also got the one-card and Later lines, because Codex and Cursor never read the skill. Two tests pin it: help lists the grammar and every `EXIT` code; the README lists every `EXIT` code and the skill explains exit 6, so a new exit code that skips the README fails CI. A `run` command's own exit code can equal 4, 5 or 6; only the `keyprompt:` message on stderr tells them apart. That is by design (`run` passes the child's code through) and is now written down. After the merge: `node bin/keyprompt.mjs install-skill`. |
| S-11 | done 2026-11-06 (PR #14) | `keyprompt demo` opens a card with the three sample boxes and no store. `demoRequest()` (in `src/cli.mjs`) is the request; its `onSubmit` does nothing, and the `demo` verb never calls `getStore()` or the catalog. Submit, Later and Cancel all print "Demo finished. Nothing was saved." and exit 0; a timeout (exit 5) or a browser that will not open (exit 1) is still an error, and `demo` with any argument is a usage error (exit 2). A card request takes `demo: true`, and the page then shows the banner "Demo — nothing you type is saved.", replaces the footer, ends a submit with "Demo finished / Nothing you typed was saved" instead of "Saved", and has no "Remember on this computer" box (`allowSessionOnly: false`). Three old texts were false for a demo and are replaced, not reused: the footer ("Stored in your nowhere (demo)"), the done screen ("Saved securely and kept private") and the Remember box. **S-12 and S-14 must keep demo true:** the PRD captions and the receipt say "your {store}", which would read "your nowhere (demo)"; demo needs its own wording (the page already knows: `<main class="card" data-demo>`, and the script has `demo`). The Save button still reads "Save all 3" in a demo, because the point is to show the real card; the banner and the finish screen say nothing is saved. Verify was adapted: `onSubmit` takes `(values, remember)`, not a store, so the test hands it values that throw if touched, and the real CLI is run on a pretend system with no password store (`process.platform` set to freebsd in a preload, so any `getStore()` call fails) for submit, Later and Cancel. That test touches no real store, so it needs no opt-in (it skips on Windows: the fake browser is a `#!` script). The README does not mention `demo` yet; `HELP` does, and S-16 documents it. |
| S-12 | done 2026-11-06 (PR #15) | src/buddy.mjs holds `BUDDY_NAME` (removed in S-22), `MOODS` (the PRD table word for word; a test parses the PRD and compares), `CAPTION_VARIANTS`, one inline SVG of about 5 KB and `buddyStyle()`. Each optional part lists the moods that show it (`data-show`) or hide it (`data-hide`), and `buddyStyle()` turns those lists into CSS, so a pose is data. No colour is written in the SVG: every fill comes from a class mapped to a `--b-*` variable set for light and for dark (OKLCH). The buddy replaces the lock icon in the card header, and the caption is a speech bubble beside it, under the title. The step said "under the creature"; beside keeps the form near the top. The header stays on the done screen: the title becomes the outcome ("Saved", "Ready", "Later", "Cancelled", "Closed", "Demo finished"), the caption says what happened, and the done view now holds only "You can close this tab." (the tick and the repeated sentence are gone). Three table captions (`listening`, `stashing`, `locked`) would be false on some cards, so they are replaced there, and the PRD now lists all five replacements: with Remember unticked (`listening`, `stashing`) and in a demo (`listening`, `stashing`, `locked`). The first box has focus on load, so a buddy that followed focus alone never showed the opening caption; it now follows focus only after the person's first click, key or paste in the form. A server error that names no field goes to the caption (red, `oops`) instead of the error line; one that names a field still goes to the error line, and the buddy follows the focused box. `asleep` can only be seen through the demo's preview until S-14 adds the countdown. The `closed` caption repeats B-7's false sentence after a timeout (noted in B-7). No test runs the page script: the mood changes were checked by hand in Chrome for every outcome in light and dark mode, with a scratch card that saves nothing and with `keyprompt demo`. |
| S-13 | done 2026-11-06 (PR #16) | `motionStyle()` in src/buddy.mjs adds one keyframe set per mood, written into `buddyStyle()`: listening breathes (a stretch from the feet, so they stay on the ground, 2.4 s loop), peek-proof's flippers swing up (200 ms), the key goes into the vault (`STASH_MS`, 600 ms), then on locked the door shuts from its hinge (250 ms) and the dial turns to its still 135° (400 ms), one-run's envelope is offered up and fades (600 + 300 ms), the later note drops on (300 ms), bye waves twice, asleep's z's float in turn (3 s loop), oops shakes while keeping its tilt (300 ms). Three choices go past the step text: the locked sparkle pops in last (at 650 ms), because popping first it said "locked" before the door shut; the envelope rises instead of sliding right, because sliding right it went onto the vault door and looked saved; and the flippers do not fade in, because a fade left one frame with no eyes and no flippers. After a successful Save the page waits `STASH_MS` minus the time the server took before its done screen (measured: 599 ms after the answer; with reduced motion 1 ms), so no wait is ever over 600 ms. Reduced motion sets `animation: none !important` on the buddy, which leaves the S-12 still poses, and the script skips the wait. Measured in Chrome: no animation in any mood with reduced motion, and the expected ones without it (`getAnimations()`). A frame-by-frame strip (each animation paused at set times) was checked in light and dark. Tests pin the step's rules: only `transform` and `opacity` in any keyframes, `infinite` only for listening and asleep, every keyframes set used, the reduced-motion block, a part with a still transform ending on it, and `STASH_MS` ≤ 1,200 and used by both the style and the script. Re-entering a mood replays its motion; clicking the same demo preview twice does not (the mood did not change). For the first ~100 ms of locked the vault shows plain ice (the dark opening has gone and the door is still narrow); left as is. B-8 logged: with Remember unticked the key still goes into the vault. |
| S-14 | done 2026-11-06 (PR #17) | The done screen has a receipt and the footer has a clock. **Receipt:** `src/receipt.mjs` holds `RECEIPT_WORDS` (a test compares them with the PRD, word for word), `MASKING_NOTE` and `receiptFor(fields, values, remember)`. The submit answer is now `{ remembered, receipt: [{ name, outcome }] }`: names and outcomes only (a test checks no value is in it), and a demo's answer has no `receipt`. The page writes each line with `textContent`. Four choices past the step text: (1) the masking sentence appears only on a card whose command output is masked (`masked` in the card request: `run` passes `args.redact`, `set` passes nothing), so a `set` card's page does not contain it ("that command's output" means nothing there), and neither does a `run --no-redact` card, where the sentence would be false (found in self-review; the card then says nothing about masking, and saying that it is off could be a follow-up); (2) Later lists every box as "Not saved (Later)", built by the page, because Later never saves; (3) no receipt after Cancel or a timeout (their caption already says nothing was saved) and none in a demo; (4) "Kept the saved value" can only appear on `set`, since `run` never asks for a saved name. **Clock:** `renderCard` takes `expiresAt` (`Date.now() + timeoutMs`, fixed when the card starts) and writes it to `data-expires` on `#clock` in the footer. The clock is a `role="timer"` with `aria-live="off"`, because the whole card is a polite live region and would read out every second. `clockStep(left, busy)` in src/card-script.mjs is a pure function that the script embeds as its own source, so a test can call it. At zero the page calls `finish('Timed out', 'asleep')`, unless `busy` (a request, or the S-13 wait after a save, is under way): it then says "Time is up. Waiting for the answer…" and polls, and the answer ends the card (a save that finishes after zero shows Saved and its receipt; one that fails shows its own error). `lock(false)` re-checks the deadline. **Tests:** test/receipt.test.mjs (3), test/card-script.test.mjs (8: it runs the real script against a hand-made fake page and a fake clock) and 4 new in test/card-server.test.mjs, plus one opt-in test in test/cli.test.mjs that drives the real CLI (`run`, `run --no-redact`, `set`) with a fake browser; 116 tests (111 pass, 5 skipped; the real-store ones need `KEYPROMPT_STORE_TEST=1`, and all 116 pass with it). 16 guards were broken one at a time and each failed a test. The 14th survived at first: an `ended` flag that nothing could fail was dead, so it was removed, and a test now counts live timers after the card ends. **Checked in Chrome** (light and dark, 360 and 520 px, a real card per case): a `set` receipt; a `run` card with Remember unticked; a 12 s card left alone (Timed out, asleep); a save pressed at 0:07 that takes 8 s on a 9 s card (waited past zero, then Saved); the same save failing (the card ends with its error); `keyprompt demo` (clock, no receipt). Found and fixed in the browser: a long outcome wrapped under its name chip (now two columns), and the wrapping footer pushed the shield icon onto its own row at narrow widths. **Not folded in:** B-7 (the false "already used" sentence after a timeout). A bug is not fixed inside another step's PR. S-14 shrinks its window: the page now ends the card itself at zero, so nothing can be pressed after it. Known gaps: only Chrome was run; the fake page is a hand-made stand-in, not a browser; with the same card open in two tabs, a tab that times out says "Nothing was saved" even if the other tab saved. |
| S-21 | done 2026-11-06 (PR #18) | Fixes B-7. One sentence for every ending: the server's 410 now says "This card is no longer active. Close this tab." (one constant, `CARD_ENDED`, used at both places a finished card answers), and the buddy's `closed` caption says "This card is no longer active. You can close this tab." (the PRD row is renamed "Card no longer active", and so is A5's list). The page's Cancel with no answer lost its own copy of the sentence and uses the caption, so the words live in one place. Nothing about when a card ends changed (status, `final: true`, every other message). **Tests:** 2 new, 118 in all (113 pass, 5 skipped; all 118 pass with `KEYPROMPT_STORE_TEST=1`). One checks the 410 text after each of saved, cancelled, Later and timed out; one runs the page script and checks the `closed` caption for a final 410 (from Save, Later and Cancel) and for a Cancel nobody answers. S-20's test of a body still arriving at the deadline now checks the text too. 10 guards were broken one at a time and each failed a test. A race in the test helper turned up: `send` reused a keep-alive connection that the server closes when a card ends (`socket hang up`), so it now opens a connection per request (`agent: false`). **Checked in Chrome** (light and dark, 360 and 520 px): after the card saved, a Cancel got 410 (logged from the page's `fetch`) and one pressed 1.2 s later got no answer; both showed "Closed", the `closed` pose and the new sentence. **Found, not fixed:** B-9, the footer reads "Stored in your macOS Keychain" on cards that stored nothing (Cancelled, Later, Timed out, Closed); S-14 missed it. Known gaps: only Chrome; a 410 right after a timeout is covered by the server test, not seen in a browser, because since S-14 nothing can be pressed after zero, so it needs a request already on its way. |
| S-15 | done 2026-11-06 (PR #19) | Fixes B-1 and B-2. The README intro, its Why bullets and quick-start step 4, `package.json` and (after Abhishek's go) the GitHub description no longer say the agent "never sees" a key. They say what is true: the key goes to one command, exact copies are masked in its output (not with `--no-redact`), a command can still transform or send it, and keyprompt has no command that prints a saved key back. `SECURITY.md` gains two lines: the agent itself can read a saved key straight from the OS store because it runs as you, and `run --no-redact` passes output through untouched; its masking row also names `--no-redact`. **B-2's claim was run on macOS, 2026-11-06:** an item written the way keyprompt writes it (service `keyprompt`) was read back by plain `security find-generic-password -w` with no prompt, then deleted. Linux (`secret-tool lookup`) and Windows (`CredReadW`) read the same way, with no extra login, but were not run. **Past the step text, all in the same files and the same overclaim:** the README line "so an agent can't be talked into revealing one" and step 4's "never sees the value" (the acceptance grep would not have caught either); the one-liner says "keyprompt has no command that prints it back" where the step said "there is no command that prints it back", because `--no-redact` lets a command print it; the `--no-redact` line in SECURITY.md; and, found in self-review, the protections table's "There is no command that outputs a saved value", which the new limit contradicts (it now says "no keyprompt command", with a pointer to the limits). **Test:** 1 new, `the headline claims nothing the code does not do (B-1, B-2)` in `test/cli.test.mjs`; 119 in all (114 pass, 5 skipped; all 119 pass with `KEYPROMPT_STORE_TEST=1`). 8 guards were broken one at a time (each false phrase put back, each SECURITY.md limit removed, the table's old wording put back) and each failed exactly that test. **Found, not fixed:** B-10 (the card footer says "never shown to your agent") and B-11 (an agent can type `run --no-redact` and read any saved key through keyprompt; reproduced with a throwaway item). docs/saved.png (removed in S-16) and its alt text still show the old card ("never shown to your agent"); S-16 replaces the screenshots. Known gaps: Linux and Windows reads not run; the GitHub description is its own action with its own yes. |
| S-22 | done 2026-11-06 (PR #21) | Abhishek chose "Drop the name" after a fresh R-4 check (evidence in the step and in R-4). `BUDDY_NAME` is gone. The demo card's preview row reads "The penguin's poses:" and its group label "Preview the penguin's poses"; both are plain text in `src/card-page.mjs` (no helper needed, there is nothing to escape). The old name test became a guard: no `.mjs` under `src/` spells "pingu" in any case, and the rendered demo card does not either. `git grep -n -i pingu -- src README.md package.json skill` prints nothing. The PRD (item 6, "The buddy", D-2) and R-4 say the penguin is unnamed and why. Left as history: this register's older rows and the PRD's decision text still say "Pinguu" where they record what was decided then. Checked by hand in Chrome, light and dark, on the real demo request (a scratch script wrote its link to a file instead of opening the browser): the row, its 11 pose buttons, one pose click and Cancel behave as before. No test runs the page in a browser. |
| S-23 | done 2026-11-06 (PR #20) | Fixes B-9 and B-10; Abhishek chose the wording on 2026-11-06 ("Say only what is true"). A real card's footer now reads "Stored in your {store}" (the clause "never shown to your agent" is gone, invariant 9), a card with Remember unticked reads "Held for this one command only", and the demo's "Demo · nothing is stored" is unchanged. After an ending that saved nothing (Cancelled, Later, timed out, no longer active, a final error) the card shows **no footer at all**: `finish` in `src/card-script.mjs` hides `<footer id="footer">` unless the mood is `locked` (a Save, or a demo's pretend save) or `one-run`. **Past the step text:** the first build hid only the note; in Chrome that left the footer's hairline and an empty strip under "You can close this tab.", so the whole footer goes (its clock is already gone at the end). The footer element has `id="footer"` for this. **Test:** 4 new, 1 changed; 123 in all (118 pass, 5 skipped). In `test/card-script.test.mjs`: the footer is gone after each of six endings (Cancel, Later, timeout, 410, Cancel with no answer, a final error), it stays after a Save, a one-run Save and a demo, and the Remember box swaps the two lines; in `test/card-server.test.mjs`: no file under `src/` and no card page says "never shown to your agent" (the guard string is in that test, so `git grep -n "never shown to your agent" -- src test` prints only it), and the changed test pins the new footer and its id. 12 guards were broken one at a time (never hidden, always hidden, a one-run Save, Cancel, Later, a timeout, a closed card or a final error keeping the footer, the old claim back in the page and in the script, ticking Remember again, the id removed) and each failed exactly the tests named for it; the tree was restored from the commit each time. **Checked by eye** in Chrome, light and dark, on a scratch card with the real store label that saves nothing: open, Remember unticked, Cancel, Later, Save. **Known gaps:** "Stored in your {store}" is also on the card before anything is saved, where it names the place a Save goes (the wording Abhishek chose); the screenshot of the saved card came from a scratch card that stored nothing; `README.md` line 10 and docs/saved.png (removed in S-16) still carry the old words, and S-16 replaces them; the opt-in real-store tests were not run (no store code changed). B-8 and B-11 are still open. |
| S-16 | done 2026-11-06 (PR #22) | The README now opens with a three-line quick start (install, `keyprompt install-skill`, `keyprompt demo`), then two screenshots, then the intro paragraph; `keyprompt demo` is in the commands table. **Screenshots** came from the real `keyprompt demo` (a launcher script via `KEYPROMPT_BROWSER` wrote the card's link to a file), in Chrome, light theme, 560 px wide at 2x: docs/demo-card.png (two boxes filled with fake values, the penguin listening, the demo banner, the pose row, the clock) and docs/demo-finished.png (after pressing Save all 3: "Demo finished"). The demo created nothing: its `KEYPROMPT_HOME` stayed an empty, missing folder. The three old screenshots are removed (docs/card.png, docs/saved.png, docs/card-run-once.png); they showed the old card and "never shown to your agent", B-10's last trace. **CHANGELOG.md** lists 0.2.0 ("unreleased": S-17 puts the date on it) and 0.1.0, every line checked against its register row. Two corrections found while writing it: Windows and Linux already kept line breaks in 0.1.0 (only macOS is new), and B-5 (a macOS value over about 4,000 bytes was cut off and its tail ran as a `security` command) is listed as a fix, because it was in 0.1.0. `package.json` and `package-lock.json` say 0.2.0 (`npm version 0.2.0 --no-git-tag-version`; no tag, no commit from npm). **Test:** 1 new in `test/cli.test.mjs`: the README's pictures exist, "never shown to your agent" is not in it, `demo` is in its table, and the CHANGELOG has a section for the version in `package.json`; 124 in all (119 pass, 5 skipped). 6 guards were broken one at a time (a missing picture, the old claim in a picture description, the demo row gone, the version moved on, the CHANGELOG heading renamed, a picture deleted) and each failed exactly that test. **Checked on GitHub** (the branch's README, Chrome, 1280 x 800, light): the install lines and the top of the card with the penguin are on the first screen, and both pictures load. **Past the step text:** that test, and the Node and Linux line under the quick start (a Linux reader would otherwise miss `secret-tool`); a deleted name is written without backticks in the two register rows and in B-10 that named docs/saved.png. **For S-17:** `files` in `package.json` lists neither `docs/` nor `CHANGELOG.md`, so the package would carry the README without its pictures; and the README has two install blocks (the top and "Install") to switch to `npx -y keyprompt`. **Known gaps:** screenshots are light only and Chrome only; the dark theme and a phone width were not looked at on GitHub; the opt-in real-store tests were not run (no store code changed); B-8 and B-11 are still open. |
| S-24 | done 2026-11-06 (PR #23) | **Decision (B-11, D-6):** opus laid out four options after checking that Claude Code's Bash tool gives a command no terminal (`[ -t 1 ]` false); Abhishek chose "Terminal only". `run --no-redact` now needs keyprompt's stdout and stderr both to be a terminal (`outputIsTerminal` in `src/cli.mjs`, the same `isTTY` check `src/browser.mjs` trusts before printing a card link); otherwise exit 2 with one sentence, before the store is read or a card opens. **Test:** 1 new in `test/cli.test.mjs` (the check with fake streams; a piped `run --no-redact` exits 2 with the exact message, prints nothing to stdout and starts nothing; a missing `KEYPROMPT_BROWSER` keeps a broken check from opening a real browser). The opt-in card test no longer tries `--no-redact` from a pipe; `test/card-server.test.mjs` still covers a card that does not mask. 125 in all (120 pass, 5 skipped), and 125 of 125 with `KEYPROMPT_STORE_TEST=1` on macOS. 5 guards broken one at a time (check removed, `||` for `&&`, stderr ignored, stdout ignored, message changed): each failed exactly that test, and the tree was restored from the commit each time. **By hand** on macOS with a throwaway Keychain item holding a dummy value: from a pipe, exit 2; inside `script -q /dev/null`, `--no-redact` printed the value and plain `run` masked it; the item was deleted (`has` exit 3). **Surprise, said out loud:** `script` gives any command a terminal, so an agent can still turn masking off on purpose. `SECURITY.md`, B-11 and D-6 say so; it is the same kind of limit as B-2. **Known gaps:** the terminal path is checked by hand on macOS only, not by a test and not on Windows or Linux; `set` still accepts `--no-redact` and ignores it, as before. B-8 is still open. |
| S-17 | done 2026-11-06 (PR #24) | **Published:** keyprompt@0.2.0 is on npm (2026-11-06 15:31:57 UTC), with `latest` on it. It came from 26fd436, the PR head CI tested. Its shasum, ceb367f7c1c0990fa61c5292c779f687e88b0cbb, is the dry run's (27 files, 40.8 kB). `npx -y keyprompt --version` printed 0.2.0 in an empty folder with an empty npm cache and an empty global folder. The first try printed 0.1.0, because npx ran the copy Abhishek had installed globally from GitHub. On the npm page both pictures load from the pinned links, the `SECURITY.md` links reach GitHub, and `#install` works. **Pictures:** full raw.githubusercontent.com links pinned to e24f5ea. Adding them to `files` would not help: npm never serves pictures from the package, and it resolves relative links unreliably (npm/marky-markdown#432). `files` gained `CHANGELOG.md`, which npm does not include on its own. R-7 was re-checked: the name was still free. **Surprises, said out loud:** (1) The npm account had no 2FA, and npm refuses a publish without it (403). Abhishek turned on a security key (Touch ID), mode auth-and-writes. (2) Without a terminal, npm 10.9.7 throws EOTP before it offers browser 2FA (lib/utils/auth.js:10 in npm itself). The publish ran as `printf '\n' \| script -q /dev/null npm publish --access public --auth-type=web`, and Abhishek approved it with Touch ID. `npm login --auth-type=web` works without a terminal: it prints a link that lasts about 5 minutes. The first two expired because the account's emailed login code was not entered in time. (3) A brand-new package first gets a public placeholder version, `0.0.0-stage` (npm staged publishing). The upload answered 202 "being processed", and 0.2.0 replaced the placeholder as `latest` about 2.5 minutes later. The placeholder stays in the version list. (4) The account's email is public in the package's maintainers. **After the merge:** tag `v0.2.0` on the squash commit, after checking that `npm pack` there gives the same shasum (only `docs/` changes after 26fd436, and `docs/` is not in the package), then the GitHub release. Known bugs B-3, B-4 and B-8 ship in 0.2.0, as Abhishek accepted with the go. |
| S-18 | done 2026-11-06 (PR #25) | `copiesOf` in `src/redact.mjs` lists the texts that count as a copy: the value, and for 8+ characters (counted with `[...value]`, so an emoji is one) its base64 and base64url (each with and without padding), lowercase hex, two URL encodings (RFC 3986, and `encodeURIComponent`, which also keeps `!*'()`) and the JSON-escaped form. The URL encoding is written by hand from the UTF-8 bytes because `encodeURIComponent` throws on a lone surrogate, which would crash `run`. **Speed:** nine forms per key made the scan about a third slower at first (9 vs 13 MB/s, 12 keys, 20 MB). Indexing patterns by first byte plus a second-byte reject made it 3 to 5 times faster than before the change (37–69 MB/s); the existing split-across-chunks tests fail if that reject is wrong. Tests compute the expected forms with Node's own encoders, never with `copiesOf`. Break tests: no forms → exactly the 4 new tests fail; threshold, character counting, the RFC 3986 form and the JSON form each fail one. Real CLI check with a throwaway Keychain item: raw, base64, hex, URL and JSON copies all masked; item deleted. **Surprise (B-12):** `curl -v -u user:KEY`, the very example in `SECURITY.md`, prints base64 of `user:KEY`, which is masked only when the text before the key is a multiple of 3 bytes (`ab:` yes, `user:` no). Logged, and named in `SECURITY.md`; the fix needs a partial-masking decision. The step's file list grew from 3 to 10: README and skill said base64 is not masked, which would have become false; the PRD table said "proposed"; CHANGELOG got an Unreleased entry; B-12 went into the bug log; and a `run`-level test proves the acceptance sentence. AgentSecrets (env.go:220-278 at be53766) also masks case variants and `0x` hex from 4 characters; not copied. |
| S-19 | done 2026-11-06 (PR #26, e991ae0) | `secretsInCommand(secrets, command)` in `src/cli.mjs` returns the names whose value (8+ characters, counted with `[...value]`) sits inside any word after `--`, the program word included; `valueInCommandError(names)` is the refusal, exit 2. The check sits between `collectSecrets` and `runWithSecrets`, so a refused run starts nothing. **The message says "value", not "saved value" as the step first wrote it:** a value the person gave for this run only (Remember unticked) is refused the same way, and "saved" would not always be true (invariant 9). **Tests:** 3 new in `test/cli.test.mjs`: the pure check and its edges (whole word, inside a header or URL, program word, several names in order, 7 vs 8 characters, an emoji value that is 7 characters, a Cyrillic one that is 8, a PEM with line breaks); the exact messages; and an end-to-end run against the real OS store (opt-in; it ran and passed in all 6 CI jobs) that exits 2, prints nothing to stdout, never shows the value and never creates the marker file, then runs the same command without the value to prove the refusal is the check. 132 of 132 with `KEYPROMPT_STORE_TEST=1`. 6 guards broken one at a time (refusal removed, threshold removed, UTF-16 length, whole-word only, program word skipped, threshold 9): each failed a test. Only the end-to-end test catches "refusal removed", so a plain `npm test`, which skips it, would not. Real CLI check on macOS with a throwaway Keychain item: value in the command → exit 2 and the message; `$NAME` in a shell → exit 0, masked; a 7-character value in the command runs; item deleted. **Known limits, all in the PR body:** exact value only (a base64 copy in the command is not refused); the check runs after the values are known, so a missing name's card opens first, and fixing that means changing `src/collect.mjs`; `:visible` values are refused too, as masking covers them (invariant 3); `--reason` and `--by` are not checked; it tells an agent nothing masking does not already tell it. The step's file list grew from 2 to 3: `CHANGELOG.md` has an Unreleased line. No README, skill or `SECURITY.md` change. |
| S-25 | done 2026-11-06 (PR #28) | **Decision (B-12):** opus laid out three options (shifted pieces as GitHub Actions does, decode and check as secret scanners do, leave as documented) after reading actions/runner, trufflehog and gitleaks live; Abhishek chose shifted pieces. `base64Pieces(bytes)` in `src/redact.mjs` encodes the value behind 0, 1 and 2 zero bytes, in base64 and base64url, and keeps the characters made only of the value's bits; `copiesOf` adds them for values of 8+ characters (pieces are then 10+ characters). The scan is unchanged. Base64's 3-bytes-to-4-characters grouping explains the whole bug, and more of it than B-12 said: text *after* the value broke the match for some lengths too, and `echo $KEY \| base64` was masked before only because a line break's first bits are zero. GitHub drops whole bytes and can leave 16 bits of the value visible; keeping only pure characters leaves at most 4 bits at each end. Proof: 3 new tests (45 cases with the exact characters that stay, the curl line split at every point, base64url at each offset); 6 break-tests each failed only the new tests; `KEYPROMPT_STORE_TEST=1` suite 135 of 135. Real run on macOS, curl 8.7.1, through `run`: main left the Basic line of `curl -v -u apiuser:$NAME` unmasked for keys of 19, 20 and 21 characters, the branch masked all three. My first script for that run hung: it served HTTP and called `spawnSync` in one Node process, so the server could not answer curl; async `spawn` fixed it. Its cleanup called `store.delete` (the method is `remove`), so both throwaway Keychain items were deleted by hand and checked gone. Files: 2 code, 7 docs. |
| S-26 | done 2026-11-07 (PR #29) | Fixes B-3. **Reproduced first**, on main: `keyprompt set NAME` on macOS with a fake browser and a throwaway Keychain item, once with `KEYPROMPT_HOME` pointing at a plain file and once with a `catalog.json` that is not JSON. Both times the card answered 422 "Could not save. Try again.", `has NAME` exited 0 (the value was in the Keychain), and after the browser gave up `set` ended with exit 4 and "The person closed the secret card without saving". B-3 had only the unwritable folder and the card's words; the unreadable catalog and the false "without saving" told to the agent are new. **The change:** `saveAndRecord(store, values, reason)` in `src/cli.mjs` is what the card's Save does with Remember on: `saveAll`, then `recordSavedMany` inside a `try`. If the list fails it returns one line, from `catalogNotUpdated`, and `askWithCard` writes it to stderr; the save succeeds, the card answers Saved, and `set` and `run` carry on. A failing store write still fails the save and does not touch the list. The line repeats the error's code only when it is a plain one (`ENOSPC`, `EACCES`), never the error text. **Tests:** 5 new in `test/cli.test.mjs`, 140 in all and 140 of 140 with `KEYPROMPT_STORE_TEST=1`. Four use a Map store and run on every OS (a file where the folder should be, a `catalog.json` that is not JSON and stays untouched, a working list says nothing and a failing store still fails, the code filter); one drives the real CLI on the real store (opt-in): both cases give exit 0, a 200 from the card, the report on stdout, the line on stderr, and `has` exit 0. 9 wrong versions of `src/cli.mjs` were each caught (try removed, error swallowed with no line, a line when the list is fine, a store failure swallowed too, any code repeated, the error text repeated, the path left out, the line never written, `askWithCard` back to the old two calls). The last two are caught only by the opt-in test, so a plain `npm test` would not catch them and CI does. **Found, not fixed:** B-13, `delete` removes the value, then exits 1 with a raw `unexpected error: ENOTDIR…` if the list cannot be read (reproduced the same way). **Known gaps:** a corrupt `catalog.json` is not repaired, so every later save says the same until the file is fixed or removed, and `keyprompt list` still fails on it; the line is on stderr only, the person sees "Saved" on the card; the end-to-end test was run by hand on macOS only (CI runs it on Linux). |
| S-27 | done 2026-11-07 (PR #30) | Fixes B-13. **Reproduced first**, on main: macOS, a throwaway Keychain item with a random value, `KEYPROMPT_HOME` pointing at a plain file. `keyprompt delete NAME` exited 1 with nothing on stdout and `keyprompt: unexpected error: ENOTDIR: not a directory, open '…/catalog.json'` on stderr, and `has NAME` then exited 3 (the value was deleted). **The change:** `removeAndRecord(store, name)` in `src/cli.mjs` runs `store.remove`, then `recordRemoved` inside a `try`. If the list fails it returns one line from `catalogNotUpdatedAfterDelete`, which `delete` writes to stderr; `delete` keeps its usual stdout line and exit code (0, or 3 for a name that was not saved). A failing store still throws and the list is not touched. The line, `keyprompt: Could not update the list of names (CODE), so "keyprompt list" may still show NAME. The list is …/catalog.json.`, says nothing about the value because the name may never have been saved; the code is there only when it is plain; the error text is never repeated. The code filter is now one helper, `plainCode`, used by this line and S-26's (whose text did not change). **Learned:** (1) `delete` reads the list first and writes it only when the name is on it, so S-26's trick of a file where the folder should be fails the read on macOS and Linux (ENOTDIR) but might be read as "no list yet" where a path through a file reports "not found" (not checked on Windows). These tests put a folder at `catalog.json` (reading it fails with a code) and a `catalog.json` that is not JSON instead, which fail on every OS. (2) A list that cannot be read also changes the result for a name that was never saved: exit 1 with a raw error became exit 3 with the usual "was not saved." line. **Proof:** 5 new tests in `test/cli.test.mjs` (4 with a Map-backed store, on every OS; 1 opt-in on the real CLI and password store, which needs no card and so also runs on Windows); 145 of 145 with `KEYPROMPT_STORE_TEST=1`, 137 pass and 8 skipped without; 12 break-tests each failed at least one test and the diff was empty after every restore, and three of them (line never written, old two calls, exit code changed) only in the opt-in test, so a plain `npm test` would not catch them and CI does; the same repro after the fix gives exit 0, one stderr line, and `has` exit 3. **Limits:** a corrupt `catalog.json` is not repaired (every later delete or save prints a line until the file is fixed or removed, and `keyprompt list` still fails on it); the line is on stderr only; the run by hand is macOS only. |
| S-28 | done 2026-11-07 (PR #31) | Fixes B-4, as Abhishek chose ("Run without it", D-7). **Reproduced first**, on the branch before any code change: the new opt-in test's fake browser pressed Save with every box empty on a `run` card of two optional names, and the card answered 400 ("Paste at least one value."), so `run` could only end by Cancel. **The change:** `CardRequest.allowEmpty` (set only by `run`) lets a submit with no values through `readValues` once every required box has been checked; it answers `200 { remembered: false, receipt }`, ends the card with no values and never calls `onSubmit`, so nothing reaches the store or the list of names. `runCardLine` in `src/cli.mjs` tells the agent `keyprompt: A and B were left empty on the card, so keyprompt gives the command no value for them.` The page skips the key's trip into the vault when every box is empty and ends with the title "Left empty", the new mood `skipped` ("Nothing was saved. The command gets no value from this card.", the plain pose by the shut vault), the receipt, no masking sentence and no footer. `set` and `demo` are unchanged: an empty `set` card still answers 400. PRD (D-7, buddy table now 12 rows), README, skill and `--help` say the same. **Learned:** (1) B-4 was bigger than logged: a card shows only the names not saved yet, so `run API_KEY,ORG_ID:optional` with `API_KEY` saved was such a card, and it came back on every run. (2) `run` copies the agent's whole environment, so the PRD's "simply absent from the command's environment" was not true when the agent already has the variable; the PRD line is corrected and the new line says what keyprompt does ("gives the command no value"), not "not set". (3) The Save button says "Save all N" even when optional boxes stay empty; logged as B-14, not fixed here. **Proof:** 5 new tests (2 in `test/card-server.test.mjs`, 1 in `test/card-script.test.mjs`, 2 in `test/cli.test.mjs`: `runCardLine` and an opt-in end-to-end run on the real CLI and password store with a fake browser, which also checks `set` still refuses) and 3 changed (the 400 test now says it is for `set`; `test/buddy.test.mjs` counts 12 moods and lists `skipped` as still); 150 of 150 with `KEYPROMPT_STORE_TEST=1`, 141 pass and 9 skipped without; 16 break-tests each failed at least one test and the diff was empty after every restore, two of them (`run` not passing `allowEmpty`, `askWithCard` dropping it) only in the opt-in test, so CI catches them and a plain `npm test` does not. By hand in Chrome (agent-browser): two real `run` cards, one with two shown boxes in light with Remember ticked and one with a hidden box in dark with Remember unticked; each ended "Left empty" with the `skipped` pose and no footer, the command exited 0 and saw neither name, stderr carried the line (plural, then singular), `has` exited 3 for both names, no `catalog.json` was written, and no `KEYPROMPT_TEST_` item was left in the Keychain. **Limits:** the `skipped` pose adds no drawing (a new one is Abhishek's call); the by-hand check is macOS and Chrome only; the end-to-end test runs on macOS and Ubuntu, not Windows (its fake browser is a `#!` script); the "Save all N" label is unchanged (B-14). |
| S-29 | done 2026-11-07 (PR #32) | **Published:** keyprompt@0.2.1 is on npm (2026-11-06 21:07:23 UTC, which is 2026-11-07 02:37 IST), with `latest` on it. It came from 29c70b2, the PR head CI tested (run 42292338017, 6 of 6). Its shasum, 5a5d29a668ec0075ca2c208102597b3f322c83a5, is the dry run's (27 files, 45.9 kB). `npx -y --cache <empty folder> keyprompt@latest --version`, run in an empty folder, printed 0.2.1. **Route:** the one S-17 found. npm was already logged in as abhishekshar649; `printf '\n' | script -q /dev/null npm publish --access public --auth-type=web` printed an approval link, Abhishek approved it with Touch ID, and no password or code passed through the session. npm answered "being processed" at the upload and `latest` flipped about 80 seconds later (0.2.0 took about 2.5 minutes). **The go:** asked and given before the publish, after CI was green and after npm's live state (`latest` 0.2.0) was read. **Break-tests:** the CHANGELOG-matches-version guard, broken 3 ways (heading back to "Unreleased", heading naming another version, `package.json` moved alone): all 3 failed that test. **Ships with** B-8 and B-14 open. **After the merge:** the annotated tag `v0.2.1` is on the squash commit 9705e21 (its message holds the shasum above, and `npm pack` at that commit gave the same one, read again on 2026-11-07), and the GitHub release "keyprompt 0.2.1" exists (created 2026-11-06 21:13:54 UTC, which is 2026-11-07 02:43:54 IST). |
| S-30 | done 2026-11-07 (PR #33) | Fixes B-14, as Abhishek chose ("Plain 'Save' if any box optional", D-8). **Before:** the old test pinned "Save all 3" on a card whose third box is optional, and S-28 had seen "Save all 2" in Chrome on a card of two optional boxes; the label counted boxes, not the ones that would be filled. **The change:** `renderCard` (`src/card-page.mjs`) says "Save" when any box is optional, "Save all N" when several boxes must all be filled, and "Save securely" for one required box; the Replace labels are untouched. A lone optional box says "Save" too, because on `run` it may be left empty. The PRD sketch shows `[Save]` with a one-line rule and D-8; the CHANGELOG has a new Unreleased section. **Tests:** the multi-field test expects "Save" and no "Save all", and a new test pins three cases (all required, one optional among two, a lone optional box). **Break-tests:** 3 of 3 caught (old logic back: 2 tests fail; plain "Save" on every card: 2 fail; a lone optional box ignored: 1 fails). **Proof:** 151 of 151 with `KEYPROMPT_STORE_TEST=1` (142 pass, 9 skipped plain); the demo card, which has an optional box, in headless Chromium in light and dark: the button reads "Save" and nothing shifts. Not looked at in Chrome by hand. **Learned:** the README's two demo pictures show "Save all 3" and are pinned to an older commit, so they no longer match `keyprompt demo`: logged as B-15, to be retaken after S-31. |
| S-31 | done 2026-11-07 (PR #34) | Fixes B-8, as Abhishek chose ("New 'handing' pose", D-9). **Before:** with Remember unticked the card showed `stashing` (vault open, key carried into it) for a Save that stores nothing; the caption was true, the picture was not. **The change:** a new mood `handing` (`src/buddy.mjs`): the penguin holds out an envelope and the vault stays shut, caption "Handing it over…". It reuses the envelope and extended wing `one-run` already draws and only shifts the eyes to look at the envelope, so there is no new drawing and no motion. `src/card-script.mjs` picks it when the Remember box is unticked and skips the 600 ms wait for the key's trip into the vault, because none happens. The old one-run `stashing` caption row is gone from `CAPTION_VARIANTS` and from the PRD's replacement table; the buddy table has a 13th row; D-9 records the choice; the CHANGELOG has a bullet under Unreleased. **Tests:** 2 new (`test/buddy.test.mjs`: envelope shown, vault shut, no key, old caption gone; `test/card-script.test.mjs`: unticked shows `handing` then ends at once, ticked shows `stashing` and still waits, a refused one-run Save goes back to the form and a retry hands again) and 3 changed lines (13 rows, the motion test's title, the line that pins the wait). **Break-tests:** 7 of 7 caught (script always `stashing`: 1 fails; still waiting for a trip: 2; open vault: 1; no envelope: 1; key carried: 1; same eyes as `one-run`: 1; old caption back: 1). One of the seven was first written wrongly (it deleted the eye line, which still left the poses different) and was redone. **Proof:** 153 of 153 with `KEYPROMPT_STORE_TEST=1` (144 pass, 9 skipped plain). Headless Chromium: the demo card's `handing` preview in light and dark (envelope in hand, vault shut, 13 pose pills wrap in three rows); a real `keyprompt run` card with the request slowed read `handing` while waiting with Remember unticked, then `Ready`, the command printed its output and `has` exited 3; the same with Remember ticked read `stashing`, then `Saved`, and the throwaway Keychain item was deleted. Not looked at by hand in Chrome. **Learned:** a still pose that shares all its parts with another needs one visible difference or the pose test cannot tell them apart; here it is the eyes. |
| S-32 | done 2026-11-07 (PR #35) | Fixes B-15. **Before:** the README's two pictures, pinned to e24f5ea, showed the card before S-30 and S-31: the button "Save all 3" and 11 poses in the pose row; the card says "Save" and has 13. **The change:** both pictures retaken from the real `keyprompt demo` (headless Chromium, light, 560 px wide at 2x, the same size and framing as S-16's): the card with its first two boxes filled with fake values, then the card after pressing Save. The demo ran with a `KEYPROMPT_HOME` that does not exist and created nothing. The README links pin the commit that adds the pictures (5ae0db8) and the descriptions say "Save" and "pressing Save". **Test:** 1 new in `test/cli.test.mjs`: the descriptions name the buttons `renderCard` gives the demo card (Later, Cancel and the Save label); 154 of 154 with `KEYPROMPT_STORE_TEST=1` (145 pass, 9 skipped plain). 3 break-tests caught, each failing exactly the new test (the old words back in either description; the card's label changed), and the tree matched the commit after each. GitHub served the same bytes at the pin (SHA-256 of both matched the local files). **Surprise:** the pin is a commit on the PR's branch, not on main, because the repo squash-merges (S-17's pin was on main). A raw link by SHA keeps working while GitHub keeps the pull request's ref (refs/pull/35/head); two secondary sources say it does, so medium confidence. If the links ever stop loading, one docs commit repoints them at a commit on main. **Learned:** a blinking text caret can land in a screenshot; retake until it is off, do not touch the page. **Known gaps:** headless Chromium, not looked at by hand in Chrome; light theme and desktop width only; no CHANGELOG line (the pictures are in the README, not in the program, and the npm page shows them from the next publish). |
| S-33 | done 2026-11-07 (PR #36) | Fixes B-16. **Before:** the README's two picture links pinned 5ae0db8, a commit on PR #35's branch and not on main (the repo squash-merges); `git merge-base --is-ancestor` said so. They loaded because GitHub keeps refs/pull/35/head (medium confidence, secondary sources), and the README ships inside the npm package, which cannot be edited after a publish. **The change:** both links point at 82deb12, the squash commit on main. The git blobs of both pictures match those at 5ae0db8, and the SHA-256 of what GitHub serves at the new pin matches the local files (read live 2026-11-07 04:25 IST). The README comment now says to merge a picture first and then pin to a commit on main. **Test:** none new, because no test can know a commit is on main (CI clones shallow); 154 of 154 with `KEYPROMPT_STORE_TEST=1`, and the existing link test still bites (a pin cut to 39 characters fails it; the tree matched the commit after the restore). **Found while:** preparing the 0.2.2 release; that release is now S-34, and its first local commit was dropped and will be redone. **Learned:** with squash merges, a link to the commit that adds a file is not a link to main; pin to the squash commit, in a second small PR. **Known gaps:** the S-29 row said its tag and release come "after the merge" (both exist); that was its own tiny step, B-17, fixed by S-35 (PR #38). |
| S-34 | done 2026-11-07 (PR #37) | **Published:** keyprompt@0.2.2 is on npm (2026-11-06 23:38:53 UTC, which is 2026-11-07 05:08:53 IST, by the registry's own time), with `latest` on it. It came from c6edf70, the PR head CI tested (run 42310323398, 6 of 6). Its shasum, ce4062b5de55ecc7bbb9091286f5e11e5a77ce5d, is the dry run's, read back from the registry (27 files, 46.5 kB). `npx -y --cache <empty folder> keyprompt@latest --version`, run in an empty folder, printed 0.2.2. **Route:** the one S-17 found. npm was already logged in as abhishekshar649; `printf '\n' | script -q /dev/null npm publish --access public --auth-type=web` printed an approval link, Abhishek approved it with Touch ID, and no password or code passed through the session. npm answered "being processed" at the upload and `latest` flipped about 2 minutes later. **The go:** asked and given before the publish, after CI was green and after npm's live state was read again right before (05:05 IST: `latest` 0.2.1, and 0.2.2 gave a 404). **Release prep:** `package.json` and `package-lock.json` say 0.2.2; the CHANGELOG's "Unreleased" heading is now "0.2.2 — 2026-11-07" with one lead sentence that matches its two bullets (B-14 and B-8). The README's two pictures (S-32, S-33) ship with it and rest on 82deb12, a commit on main. **Proof:** 154 of 154 with `KEYPROMPT_STORE_TEST=1`; `npm pack --dry-run` is 27 files, 46.5 kB, shasum ce4062b5de55ecc7bbb9091286f5e11e5a77ce5d, the same file list as 0.2.1. **Break-tests:** the CHANGELOG-matches-version guard, broken 3 ways (heading back to "Unreleased", heading naming 0.2.3, `package.json` moved alone to 0.2.3): each failed only that test, and the tree matched the commit after each restore. **Ships:** B-14 and B-8 in the program, and the README pictures of S-32 and S-33 on the npm page, resting on 82deb12, a commit on main. **After the merge:** the tag `v0.2.2` and the GitHub release are made on the squash commit, each with Abhishek's go; `gh release list` shows whether they exist. **Learned:** a published package freezes every link its README holds, so the README is read before the release commit is made, not after; that read found B-16 and is why S-33 came first. |
| S-35 | done 2026-11-07 (PR #38) | Fixes B-17. **Before:** the S-29 row ended "**After the merge:** tag `v0.2.1` on the squash commit once `npm pack` there gives the same shasum, then the GitHub release; both need Abhishek's go." It was written before the tag and release were made and never updated. **The change:** that sentence now says the annotated tag `v0.2.1` is on 9705e21 (the S-29 squash commit; its message holds the shasum) and the GitHub release "keyprompt 0.2.1" exists (created 2026-11-06 21:13:54 UTC). The S-33 row's note about the gap is in the past tense and points here. **Proof:** read live 2026-11-07: the tag's target and message (`git for-each-ref`), the release (`gh release view v0.2.1`), and `npm pack --dry-run` in a scratch worktree at 9705e21, which gave 5a5d29a668ec0075ca2c208102597b3f322c83a5 and 27 files, the same as the published 0.2.1. 154 of 154 with `KEYPROMPT_STORE_TEST=1`. Nothing to break: the step guards no behaviour. **Found while:** Abhishek asked for everything open to be resolved before the 0.2.2 GitHub release; this and R-9 (S-36) were what was left. **Learned:** a row written before an owner act goes stale the moment the act is done, so it should name the act in words that stay true (the S-34 row does). |
| S-36 | done 2026-11-07 (PR #39) | Answers R-9. **Before:** keymask, named in the PRD as the closest rival, was "unverified" at confidence 0.4 (one cached libraries.io page, 2026-09-26); the flag was to be closed before S-16 and was not. **Found** (read live 2026-11-07; the sources are in R-9): it is real, with five versions on npm from 2026-05-23 to 2026-05-28 (0.2.0 is `latest`); its source repository is not public (404); it is an MCP server whose form takes one or two fields per request and has no Later button; its output masking is exact-match only (its own comment says encoded copies are not matched). It does more than keyprompt in destinations (Vault, SSH hosts, a `.env` file). **The change:** R-9 is answered with sources; the PRD's two lines about keymask say what is known; the README needed nothing, because it compares nothing. **Proof:** 154 of 154 with `KEYPROMPT_STORE_TEST=1` (the buddy test reads the PRD). Nothing to break: no behaviour. **Learned:** I first wrote "one version line" from the headline fields of one `npm view`; reading `npm view ... versions` before opening the PR found five, so a count in a research answer is read from the list itself. **Known gaps:** the form was not rendered in a browser; keymask's Windows and Linux paths were not read in detail; upkeep beyond the last publish date cannot be judged because its commits are not visible. R-2 and R-6 stay parked (v0.3 ideas that need Abhishek's decisions). |
| S-37 | done 2026-11-07 (PR #40) | Plans v0.3 (`docs/prd/v0-3.md`, D-10 to D-13). **Found while planning (R-10, live 2026-11-07):** a Claude Code hook that is missing, crashes or cannot start fails open, so the guard is a guardrail and the PRD says so; "a blocked prompt never reaches Claude", while a warned one already has, which goes to the S-38 grill because Abhishek chose warn; and `npx -y keyprompt install-guard` would point the hook into npx's temporary cache, so the installer must refuse there (R-13). **Review of the first draft** (Abhishek asked for one) found a false sentence ("the one gap `SECURITY.md` admits"; it lists several), a guard rule that would have blocked `git grep` of this repo, and a reason that would have been untrue for `find-generic-password` without `-w` or `-g`; all fixed before the PR. The guard became three steps (check, installer, docs), because each can be verified alone. A path check found three old backticked names that are not repo paths (B-18, logged, not fixed here). Tests 154 of 154. |
| S-38 | done 2026-11-07 (PR #41) | `src/guard.mjs` and `keyprompt guard` (events pre-tool-use and user-prompt-submit); not installed anywhere until S-39. **Grill** (Abhishek: "warn, upto u we want a easy system not the noisy one"): a key-looking message is warned about, never blocked; no environment-dump warning (D-12). **R-12 answered live:** `secret-tool search` prints values (libsecret source), PowerShell hooks get `tool_input.command`, a `Bash` matcher also sees Monitor commands, `cmdkey` cannot show a password; GitHub, Stripe and Slack formats from their docs, Anthropic from its docs (cached copy), OpenAI from secondary sources only. **Design:** a read counts only where a command starts (also inside `$( )`, backticks, `bash -c`, `pwsh -Command`, `eval`, behind `sudo`/`env`/`rtk` and after `keyprompt run ... --`), so grepping this repo for the same words goes through; the guard never exits 2, because Claude Code reads exit 2 from a hook as "block". **Proved:** 166 of 166; removing the -g/-w rule failed exactly one test; self-review found `sudo -u root security ...` slipping past, fixed with a test that fails on the old code; one call takes 0.07 to 0.10 s. **Known gaps** (for S-40 to state): scripts, encoded commands and other tools; a `cat <<EOF` heredoc holding a read command is refused. |
| S-39 | done 2026-11-07 (PR #42) | `keyprompt install-guard` (shows the entries, asks on a terminal, `--yes` skips) and `uninstall-guard` (terminal only), as Abhishek left to me ("whatever u feel to be right", D-14 to D-17). **R-11 and R-13 answered live:** `CLAUDE_CONFIG_DIR` moves the settings file; Claude Code reloads changed hooks in open sessions; settings are strict JSON; npx runs packages from `_npx/<hash>` in npm's cache; Homebrew node reports its versioned Cellar path, so the hook uses the PATH link; `onFailure: "block"` exists (Claude Code 2.1.295+) and is left unset, so the guard fails open, because a broken install would otherwise stop every command and message. **Found by driving the prompts with `expect`:** Ctrl+D crashed with "unexpected error" and Ctrl+C ended with exit 0; both now change nothing and exit 4. **Proved:** 184 of 184; dropping the keep-others merge failed the two tests that check it (function and CLI); real Claude Code 2.1.319 with the installed entries refused a direct read ("blocked it before it ran, so no secret was read") and showed the warning for a made-up key, without repeating it. Claude Code labels the denial "PreToolUse:Bash hook error:" followed by the guard's own reason. |
| S-40 | done 2026-11-07 (PR #43) | The guard's docs. **Before:** `SECURITY.md` said of the agent reading the OS store "nothing stops it", and the README and the skill did not mention the guard. **The change:** that limit now says what the guard refuses in Claude Code after `install-guard`, that it reads command text only, fails open and covers Claude Code only, and that anywhere else keyprompt does nothing to stop the read; the paste section says the warning cannot take a key back. The README has a "Guard for Claude Code" section (both commands, the entries, what it refuses and warns about, what it does not stop, `CLAUDE_CONFIG_DIR`, `onFailure` by hand), rows for the three new commands and exit 4 "or said no". The skill says to use `keyprompt run` when refused and never to go round the guard. The CHANGELOG has Unreleased (Added, Changed). **Proved:** 184 of 184; the README's JSON parses to exactly `guardEntries` with placeholder paths; each refused and let-through example was piped through the real guard under a scratch HOME; weakening the `SECURITY.md` headline sentence failed exactly one test. **Surprise:** running `install-guard` again drops a hand-added `"onFailure": "block"` (it replaces keyprompt's entries); the README says so, and keeping it would be a later step if wanted. **Learned:** self-review caught two lines that claimed more than the code does ("running it again changes nothing"; "switched Node versions with nvm", when only removing the version breaks it) and a "live Stripe key" that would have included publishable keys. |
| S-41 | done 2026-11-07 (PR #44) | Four-command JSON scope (set, has, list, delete). One names-only JSON result on stdout, including failures; existing exit codes; set reports replaced and empty fields; catalog warnings preserve store outcomes. `run --json` refuses before side effects. 190 tests: 181 pass, 9 opt-in skips locally. All six Linux/macOS/Windows × Node 20/22 jobs passed at 311b70e (run 42343566480) and 32e14ac (run 42343732600), including the real-store tests. Abhishek explicitly approved the merge ("merge it"). Six new subprocess tests use a test-only fake store; HTTP Save/Cancel/Later tested on macOS. Mutation proof: adding catalog data to list output fails exactly the focused names-only test; restoring the commit passes. No new dependencies. README/skill examples stay for a following docs step. |
| S-47 | done 2026-11-09 (PR #45) | Fixes B-19. A `--json` failure now carries `message`: the text-mode sentence with anything keyprompt did not write left out. `KeypromptError` takes `jsonMessage` (default: the message); it is set for an unknown option, an invalid name (which could be a pasted key), an unknown hint, a Linux or Windows store helper's first stderr line (one shared `helperError` replaced the two copies of `detail()`, with byte-identical text output) and `saveAll`, which repeats a store's message. A non-`KeypromptError` gets a fixed sentence. 194 of 194 tests pass with the real store. Break tests: a helper line left in `jsonMessage` fails 4 tests (one per layer); a typed name left in fails 2. **Surprise:** S-41 was built and merged (PR #44) by another session while this session was grilling the same step, so the grill's answers never reached it. Only the message differed in substance; Abhishek kept #44 and added the message (D-18). Before starting a step, check `git log origin/main` and the open PRs, not only at the PR. The default-allow `jsonMessage` is listed for review: a future message with unchecked text must set it. |
| S-42 | done 2026-11-09 (PR #46) | `keyprompt setup`, from the grill's four answers (D-19). It reads names from `.env.example` or `--from FILE`, refuses a file whose name does not say it is a template (`.env`, `.env.local`) before opening it, skips saved names, and asks for the first 12 missing ones in file order on one card with every box optional. The report and `--json` (set's shape plus `skipped`, `remaining`, `ignoredLines`) carry names and line numbers only. 204 of 204 tests with the real store. Break test: removing the template-name check failed exactly the `.env` refusal test. **Surprise:** my first unit test claimed the refusal "never repeats the path" by checking the message did not contain it, which fails for `.env` because keyprompt's own sentence names `.env`; it now checks every refusal gives one fixed sentence. A message of mine read "There is no the file given with --from"; the test caught it. dotenv also reads `KEY: value`; setup reports such a line instead. **Learned:** the grill was worth asking even with every answer the recommended one: it put the 12-box limit and the "never open .env" rule into the acceptance line before any code. The README and skill follow in S-48. |
| S-48 | done 2026-11-09 (PR #47) | The docs for `--json` and `setup`. The README has "Set up a project" and, under "For agents", "JSON results" (every field and status, one success, one failure, `setup --json`, why `run` takes no `--json`); the commands table, the options line, exit code 2 and the AGENTS.md block mention both. The skill says when to run `setup` and how to read `--json`. CHANGELOG Unreleased has both, and exit 2 under Changed. **Proved:** every example line was captured from `bin/keyprompt.mjs` with a test-only fake store and fake browser, and a scratch check matched 9 of 9 lines; changing one README example failed exactly that line; 204 of 204 tests. **Judgment:** the outline said "at the start of a project", which clashes with the skill's "never ask for a key you don't need yet"; the skill says to run `setup` when the user asks to set up, run or deploy a project that has a `.env.example`. **Cadence:** Abhishek said "next (do all remaining now)" on 2026-11-09: the remaining steps run one after another, each still its own PR with its own merge yes, and the release still needs his go. |
| S-43 | done 2026-11-09 (PR #48) | The activity log, from the grill's four recommended answers (D-20). `src/activity.mjs` appends one JSON line to `activity.jsonl` beside the catalog for a save (by `set`, `setup` or `run`'s card), a hand-over to a command (`run`, written when it ends, with the program's own name and its exit code), a delete, and a card that ended with Later, Cancel or a timeout; it keeps the newest 1,000 and never fails a command. `keyprompt log [--json]` shows the newest 50. 210 of 210 with the real store, and the real `~/.keyprompt` gained no file. Break test: keeping the whole command line in the `run` line failed exactly the "never its arguments" test. **Surprise:** my first break test broke two places at once and failed two tests; redone with one change, it failed one. A fake browser that sent a value for a name not on the card hung the test until its 15-second timeout, because the card refuses unknown names; each call now sends only its own names. **Learned:** catching the card's outcome in one place (`askWithCard`) covers `set`, `setup` and `run` with no per-command code. Docs follow in S-49. |
| S-49 | done 2026-11-09 (PR #49) | The docs for `keyprompt log`: a commands-table row and an "Activity log" section in the README (real output, what writes a line, what it holds and never holds, the cap, on and silent, a real `--json` entry), `log` and `entries` in the JSON results table and the skill, and the CHANGELOG entry. **Proved:** the output was captured from `bin/keyprompt.mjs` with the test-only fake store and fake browser; only the scratch folder was replaced with `/Users/you`, as the README says; a scratch check matched all 13 example lines and the inline entry; 210 of 210. **Learned:** an example with a real folder in it cannot be copied as is, so the README says which part will differ instead of pretending the paths are real. |
| S-44 | done 2026-11-09 (PR #50) | R-6 answered from live primary sources, and S-45 now names the choice. **Found:** the 2026-07-28 spec dropped the handshake and asks during a tool call through an `input_required` answer and a retry, while VS Code still speaks 2025-11-25, so a server must speak both. URL mode reaches Claude Code (interactive only) and VS Code; Codex declines any non-https URL, so it would decline the card; Gemini CLI, Zed and Cline have none; Cursor and Windsurf are unconfirmed. The spec's MUST NOT on "pre-authenticated" URLs may catch the card's one-time-token URL. SDK v2 brings 3 packages, about 14.5 MB and a Node 20 floor; SDK v1 brings 17 dependencies. **How:** a research subagent read everything live; I re-checked four claims myself (both SDKs on npm, Codex's URL check at its tag, Claude Code's changelog) and all four matched. **Surprise:** two of R-6's 2026-11-05 assumptions no longer hold: one way of asking, and "Codex unconfirmed" (it is confirmed, and it declines). **Learned:** a client that "supports URL mode" can still refuse the URL keyprompt would send; check the client's own URL rules, not just its capability list. |
| S-45 | done 2026-11-09 (PR #51) | `keyprompt mcp`, from Abhishek's option (b) and the grill (D-22): a hand-written stdio MCP server with no new dependency. It speaks the 2025-11-25 handshake (and three earlier versions), answers the 2026-07-28 `server/discover` probe with -32601 so a client that speaks both eras falls back to `initialize`, and never answers a cancelled request. `request_secret` shares `set`'s card flow (`askToSet`, `setResult`) and answers with `set --json`'s result; `check_secrets` answers like `has`; neither returns a value or the card's URL. 216 of 216 with the real store. Break test: dropping the cancelled check failed exactly that test. **Surprise:** a server that speaks only the older handshake still works with a client that prefers 2026-07-28, because the spec tells such clients to probe and fall back; that made the server half the size of a dual-era one. **Learned:** writing the protocol as a module that takes its tools as input let every protocol rule be tested on in-memory streams, without a card. |
| S-50 | done 2026-11-09 (PR #52) | The docs for `keyprompt mcp`: a commands-table row, an "MCP" section (the two tools, no value back, `keyprompt run` still needed, and how to add it to Claude Code, VS Code, Cursor and Codex), the activity log line for `request_secret`, the skill's "In an MCP client", and the CHANGELOG. Each client line comes from the client's own docs or source, read 2026-11-09. **Surprise:** blog posts say Codex waits 60 seconds for a tool call; its source at rust-v0.167.0 says 300 (`DEFAULT_TOOL_TIMEOUT`), the same as the card's 5 minutes, so the README suggests `tool_timeout_sec = 360`. **Senior review:** not required, because these are words with a source for each line. **Learned:** secondary write-ups about a fast-moving tool can be wrong on defaults; the tag's source settles it. |
| S-51 | done 2026-11-09 (PR #53) | Fixes B-20, the first of five bugs the senior review of S-45 and S-43 found (all logged in this PR, B-20 to B-24, with fix steps S-51 to S-55). `request_secret` and `check_secrets` now refuse a list that parses to no name, through one helper (`toolNames`) run before anything else; `askWithCard` itself refuses a card with no boxes. **Bug loop:** the failing test (`test/b20-empty-fields.test.mjs`) was committed before the fix and failed on main's code; 217 of 217 after. **Review:** `/code-review` in a fresh subagent moved the check ahead of the one-card check, kept MCP wording out of `set`'s path, and tightened the test. **Learned:** a shared helper is the wrong home for one caller's message; checks belong where the input is parsed, with one guard at the bottom for every caller. |
| S-52 | done 2026-11-09 (PR #54) | Fixes B-21. The card server takes an AbortSignal and ends the card the way Cancel does (`CardWithdrawnError`); a save under way finishes first. `keyprompt mcp` aborts a `request_secret` on `notifications/cancelled`, and when stdin closes it gives calls 5 seconds, then closes any card still open. The one-card lock is freed the moment the card stops taking saves. The log says `withdrawn` for a client's cancel. **Bug loop:** three failing tests committed before the fix; 220 of 220 after; break test failed exactly one. **Surprises:** (1) the first fix aborted on stdin close at once and broke the locked S-45 test, a client that sends a request and closes its input; the 5-second grace keeps that working. (2) The lock was first freed after the log write, too late for a request sent right after the cancel. (3) The break test hung the runner until the test learned to kill its child. (4) One end-to-end failure under full-suite load on an earlier version, not seen in 7 runs since. **Learned:** a locked test that pins a client's behaviour is a spec; the fix had to fit it, not the other way round. **Senior review:** a fresh Opus session asked for changes (PR comment): the "save under way decides" branch had no test (deleting it passed every test), an abort before the server was ready left it listening, the lock token, a cancel before the card opens and id reuse had no test, and the withdrawn message was not true for a closed connection. All five fixed, each new test shown to fail when its guard is removed. (5) While doing that I ran a break test before committing and `git checkout` wiped the uncommitted card-server edits; restored from a copy made first. The standard's "commit first" exists for exactly this. **Risk logged:** the locked S-45 test now must finish its fake save within the 5-second grace; it passed every run so far. |
| S-53 | done 2026-11-09 (PR #55) | Fixes B-22. `boundedLines` reads stdin in chunks and refuses a line the moment it passes 1,048,576 characters; with 2025-03-26 a batch is answered in one array (no `initialize` inside it); a cancel counts only for a request in flight and is forgotten when it ends; an id in flight cannot be reused by any method. **Bug loop:** failing tests committed first; 230 of 230 after. **Surprises:** a stray cancel used to silence a later request with the same id (found while writing the test); the first break test showed up as "cancelled", not "failed", because the test's timeout was unref'd. **Review:** `/code-review` found that a short request reusing an id dropped a card's cancel tracking, and that the reader re-sliced each chunk per line; both fixed. **Learned:** a test's own wait must be able to fail; an unref'd timer lets the runner give up quietly. |
| S-54 | done 2026-11-09 (PR #56) | Fixes B-23. Every writer appends its line; only the trim takes turns, through `activity.jsonl.lock` holding the writer's token, so 20 parallel writers on a full log keep all 20 lines (9 were lost before). A writer that waits over 2 seconds skips the trim, not its line; a stale lock (over 10 seconds) is cleared only if its token is unchanged; a writer removes only its own lock. `keyprompt log` shows control, bidi, zero-width and separator characters in a folder or program as `?`. **Bug loop:** failing tests first (all four failed on main); 236 of 236 after; four break tests, each failing exactly one test. **Review:** `/code-review` turned "drop the line when the lock is busy" into "append, skip the trim", added token ownership, and caught Windows' EPERM on a lock being deleted. **Surprises:** a too-wide edit removed two exports (the suite caught it); my file tool had put literal bidi characters into the test source, now escapes, and a scan shows none left in `src/`, `test/` or `bin/`. **Senior review:** required (stored-data writes); verdict on the PR before merge. |
| S-55 | done 2026-11-09 (PR #57) | Fixes B-24. `SECURITY.md` now states: the MCP client's "who is asking" is its own claim; `keyprompt mcp` only asks and checks; the activity log is a record, not proof (editable by anything running as you, folders can name a client, a run killed with SIGKILL leaves no line, and every way a parallel writer can still lose a line). The README lists `withdrawn`, what a cancelled MCP request does, the trim turns and the `?` display. **Bug loop:** a failing test first, which now reads the event list and the two time limits from `src/activity.mjs`, so stale docs fail CI. **Review:** the first `/code-review` returned nothing in 4 seconds and was not counted; the second found four sentences that were not literally true, all fixed. **Learned:** an empty review is not a clean review; check how long it ran. |
| S-46 | done 2026-11-09 (PR #58) | **Published:** keyprompt@0.3.0 is on npm (2026-11-09 17:58:50 UTC, which is 23:28:50 IST, by the registry's own time), with `latest` on it. It came from 2b265e7, the PR head CI tested (run 42667067191, 6 of 6). Its shasum, d515378d0ad006997fb22885f212effdd512ccfa, is the dry run's, read back from the registry (32 files, 78.3 kB). `npx -y --cache <empty folder> keyprompt@latest --version`, run in an empty folder, printed 0.3.0. **Route:** the one S-17 found. npm was logged out (E401), so `npm login --auth-type=web` printed a link first; Abhishek approved it, then `printf '\n' \| script -q /dev/null npm publish --access public --auth-type=web` printed a second link, which he approved with Touch ID. No password or code passed through the session. `latest` flipped about 140 seconds after the upload. **The go:** asked and given before the login, after CI was green and after npm's state was read live (23:17 IST: `latest` 0.2.2, 0.3.0 a 404), and read again right before the publish. **Contents:** the guard (S-38 to S-40), `--json` (S-41, S-47), `setup` (S-42), the activity log (S-43), `keyprompt mcp` (S-44, S-45), their docs (S-48 to S-50), and the five fixes from the senior review (S-51 to S-55). No new dependency. **Tag and release:** `v0.3.0` and "keyprompt 0.3.0" on this PR's squash commit (`gh release view v0.3.0`). **Surprise:** npm now warns that tokens that bypass 2FA are being restricted for publishing (gh.io/npm-gat-bypass2fa-deprecation); the web route here does not use one. |
| S-56 | done 2026-11-10 (PR #59) | The v0.3 feature-end audit (`docs/audits/v0-3-feature-end.md`), against main at 2e50630. **Met:** G2, G3, F, M. **Unmet:** G1 and G1b on everyday input (`timeout 5 …`, `nice -n 10 …`, a line continuation, `-skeyprompt`, PowerShell's `"C:\proj\"` pass the guard; a commit message written with `cat <<'EOF'` is refused), G4 because of G1, J on unusual input (a dash token before the command lands in the JSON message), L on Windows by reading (a command word that is not a program logs argument text). Logged as B-25 to B-28 and B-30, plus B-29 (dotenv's `KEY: value` form), B-31 (five PRD sentences) and R-14 (MCP clients may cancel before 5 minutes); fix steps S-57 to S-63, then S-64 for about twenty clauses no test pins. **Method:** four fresh read-only Opus reviewers who did not see the register; this session re-ran or re-read every unmet clause. **Review:** `/code-review` found ten points, all taken: F had been marked unmet on a case dotenv itself parses the same way, S-58 as first written would have let a here-document fed to `bash` through, and S-60's acceptance would have stripped the names a result must carry. **Learned:** an audit's first draft needs its own review, like code: the verdict that was wrong came from judging a file format by keyprompt's rule instead of the tool people use (dotenv). A fix written as a list of known wrappers would never be complete; S-57 now looks for the read anywhere in a command's words. |
| S-57 | done 2026-11-10 (PR #60) | Fixes B-25. The guard looks for the store's read tool anywhere among a command's words, so `timeout`, `nice -n`, `env -u`, `stdbuf`, `xargs`, `setsid`, `flock`, `find -exec` and `git bisect run` need no wrapper list; a command whose first word only prints, searches or stores text (`echo`, `printf`, `cat`, `tee`, `grep`, `egrep`, `fgrep`, `rg`, `Write-Output`, `Write-Host`), with no option before it, is text. `git` and `gh` are left off: they can run commands, and a quoted commit message or PR body is one word, which never matches. `security`'s options are read the getopt way (`-skeyprompt`, `-wskeyprompt`; value options from `man security`, macOS 27.0; checked with a made-up service name). Bash reading drops a line continuation, reads `#` comments and keeps a backslash in double quotes before a character Bash does not escape (GNU Bash manual, live); PowerShell reading uses its own quoting (about_Quoting_Rules, about_Parsing, live; curly quotes from PowerShell's CharTraits.cs). The Bash tool is read as Bash, the PowerShell tool as PowerShell, a Monitor command both ways (R-15). **Bug loop:** failing tests committed first (3aee9a7, then 84ebbb3 for the review's findings); 247 of 247 with `KEYPROMPT_STORE_TEST=1`. **Break tests:** eight, each failing only its own tests; looking at the first word only also fails the two locked `keyprompt run … --` lines, because the scan replaced the old launcher rule. **Review:** `/code-review` found three bypasses this PR had added and one false comment, all fixed with tests: a `#` glued to `$( )` read as a comment, `env -u echo <read>` taken as `echo`, and a check that grew so fast with the command's length that `eval` ×80 (13.5 s) or `pwsh -c` ×200 (over 2 minutes) outlasted the hook's 10-second timeout, after which Claude Code runs the command; each kind of read and each script is now checked once, and 3.6 MB of text takes under 0.3 s. **Surprise:** the anywhere scan widens B-26: a here-document line that mentions a read mid-line is now refused; S-58 is next, and no release should come between. **Found:** a read in one string another command runs (`env -S`, `watch`, `ssh`, `git rebase --exec`, `Invoke-Expression`, `cmd /c`) still passes; added to B-27 and S-59. **Learned:** a scan that looks everywhere must also be cheap everywhere: a guard that fails open turns slowness into a bypass. **Senior review:** required (what the guard refuses). Round 1 (Opus, fresh session, CHANGES NEEDED): two reads main refused had become allowed, a `#` straight after `)` read as a comment (`cat <(true)# ; <read>`, `a=(x)#`, zsh's `(#i)`, PowerShell's `${a}#`) and any word ending in `eval` or `pwsh` taken as the command (`X=/bin/eval Y="'" <read>`); and PowerShell `<# … #>` hid the code after it. Fixed with failing tests first (62c2578, then 6cf2b4d): a `#` starts a comment only after a blank, `;`, `&`, `|`, a newline or the start; `eval` and the PowerShell cut-off count only as the command. The second `/code-review` found that a fake `pwsh -c` whose words open `'` or `<#` hid a real one after it (the two `<#` forms a regression of 6cf2b4d); failing test ed0e960, then fea7b28: a `pwsh -c` away from the command start is read up to the next PowerShell word, once per flag, and the whole tail once, each built only when read (pinned by the timing test: without the once-only tail, 200 copies ran past 120 s; built eagerly, 8,000 copies take seconds). The reviews' other findings, which main shares, are B-32 (and R-16); zsh's `printf -v` is in B-27; the `TEXT_ONLY` comment now says `rg --pre` runs one program with a file path. **Learned:** reading a `#` as text is not always the safe side, because a quote inside a real comment then swallows the next line (B-32 item 9); and a "checked once" shortcut is only sound when a later check reads the same text the same way. Round 2 (Opus, fresh session, CHANGES NEEDED): a `#` after a blank starts no comment inside `${…}`, `(( ))`, an unquoted here-document line or PowerShell's `${…}`, so reads main refused had become allowed (`true ${x:-a #}; <read>`, a `cat <<EOF` line `# $(<read>)`, `Write-Output ${a #}; Get-StoredCredential …`; `${<#}` a regression of 6cf2b4d); and nested `pwsh -c` away from the command start read the same text twice per level (1 MB in 2.4 s). Failing tests first (9144ae9, 2974257), then 4e37a5d: each way is also read a second time with main's rules, no comments and only each command's own word (its options, `-c`, `eval`, a launcher's `--`), joined by OR; and 42a405f: a stretch that is the whole tail is read once (1 MB in 0.4 s, both ways). The review suggested a second reading that looks anywhere; that refuses a comment that only mentions a read, which main let through, since main checked the first word only, and a break test shows it fails three of this PR's assertions and one locked line in `test/guard.test.mjs`. Four more of the review's kind found and tested: a `${x:+ #}` before a read's options, a shell's `-c` and a launcher's `--`. The third `/code-review` found the second reading carried main's first-word rule into the scripts it reached (`# $(timeout 5 <read>)` on a here-document line): failing tests ff5cd98, then 87d53dd, which reads such a script both ways (a level k deep at most k + 2 times; 1 MB of `pwsh -c` chain at the command start, 1.1 s both ways). It also found that one fake `#` silences the anywhere scan for the rest of the line (`true ${x:-a #}; timeout 5 <read>`), which main misses too: widened B-32 item 14, whose fix is for `splitShell` to know `${…}` and `(( ))`. 270 of 270; of 360,000 generated strings, none that main or 135cba9 refuses is let through for the Bash tool or Monitor, and 14 for the PowerShell tool, each one PowerShell would not run (by reading: a real `#` comment, an unclosed quote, `<(`, or a `${…}` name). The review's N1 to N3, and one more (`${x:+ #}` before a read that is not the command's own word, which main also lets through), are B-32 items 11 to 14. **Learned:** run main before taking a review's "main refused it" as given; here it was the reason a simpler fix would have broken locked tests. Round 3 (https://github.com/abhisheksharma001/keyprompt/pull/60#issuecomment-6761183805) approved af1678c: 640,000 generated strings, no Bash or Monitor regression against main that would read anything. Its five non-blocking findings (a backslash-newline before `#`, `$c=Get-StoredCredential`, the doubling back behind a later `pwsh` word, thin timing headroom on every CI host, no test against real PowerShell) are B-32 items 15 to 19. |
| S-63 | done 2026-11-10 (PR #61) | Fixes B-31, words only (Abhishek chose words for item 3, 2026-11-10). The PRD now says: setup's run line names saved-now and already-saved names; a stale lock in a folder that cannot be written costs about 2 seconds per line; while the lock cannot be made the trim is skipped and the log grows past 1,000 (also in the README's Size line and `SECURITY.md`); MCP's "who is asking" falls back to "Claude Code in <folder>" or "a command in <folder>" with no client name (also in `SECURITY.md`). G3's SHALL sentence is unchanged; a note after it says an empty `"hooks": {}` or event list already there goes too (Abhishek to confirm). Learned: `keyprompt log` still prints "it keeps the newest 1000" unconditionally, pinned by two tests (B-33, a test-change step). Built by a Sonnet helper; each item re-checked by probe in a throwaway home. |
| S-58 | dropped 2026-11-10 (PR #62 closed unmerged) | Tried to teach the guard bash here-documents (B-26). Two designs failed review: a group-counting one (six bypasses from `/code-review`) and a one-way-flag one (eight blockers and 406 fuzzer hits from the senior review). Abhishek chose not to loosen the guard (D-24); B-26 becomes words (S-65). **Learned:** bash here-documents differ between bash 3.2, bash 5 and zsh in ways a text reader cannot follow safely (a `)` in a body ends `$( )` in bash 3.2; `${x:-<<EOF}` and `a[x<<EOF]=1` start none in bash; `<<-` strips tabs per continued piece); a differential fuzzer against main finds loosenings that hand-made cases miss; StrykerJS on demand (D-23) took the changed lines from 59% to 94.7% and still did not find what the fuzzer found. |
| S-65 | done 2026-11-10 (PR #64) | Fixes B-26 as words only (D-24). The guard's reason now ends with one more sentence: if the command only quotes such a read as text (a commit message, a pull request body), write that text to a file with your file tool and pass the file (`git commit -F FILE`, `gh pr create --body-file FILE`); the skill's guard section says the same. The set of refused commands is the same: `test/b26-guard-refusal-words.test.mjs` pins four refused forms and four allowed ones. **Learned:** a fresh `git worktree` has no `node_modules`, so `npm test` there fails 21 unrelated tests until `npm ci` (lockfile only, no new dependency). |
| S-66 | done 2026-11-10 (PR #67) | Test change only (B-32 item 18). The nested-pwsh timing test in `test/b25-guard-plain-forms.test.mjs` no longer compares against a fixed 2,000 ms. It times a flat string of the same size in the same run and fails past 8 times the flat time plus 200 ms, or past 6,000 ms; the 8,000 ms child timeout and the answer check stay. No file in `src/` changed. **Learned:** correct code measured 2.5 to 6.6 times the flat time (including 24 busy loops on 18 cores); the doubled tail read measured 18 to 36 times, so the 8 times line sits between them and leaves about 1.4 times of room above correct code. The fresh-Opus senior review approved: a warm-up read is not needed, and a `pwsh` word in the flat string would make the test catch less. Under heavy load the 8,000 ms child timeout, not the ratio, is the likelier false failure. The reviewer suggests that each later B-32 step (S-67 to S-75) reports its new ratio in its PR and that the 8 times line is not raised without a senior review. Two macOS CI jobs were cancelled while queued (zero steps ran) and passed on re-run. |
| S-67 | done 2026-11-11 (PR #69) | B-32 items 5 and 17, and the open-tail half of item 11. The guard now refuses a command it cannot fully read, but only when the text names one of the five store-read tools (`find-generic-password`, `dump-keychain`, `secret-tool`, `get-storedcredential`, `credread`). Three cases: nesting deeper than 4 (`UNREAD`); a PowerShell tail left open after `-c` or `-Command` (`UNCLOSED`); and a work budget of `min(12 × length + 1,000,000, 16,000,000)` characters, with no clock in the guard (`UNREAD`). A command that names no read tool is still let through at any length, so the locked timing tests pass. **Name check:** `mentionsRead` is the one fallback rule: the tool's letters in order, with between neighbouring letters only dropped characters (`\`, `'`, `"`, line breaks, curly quotes U+2018 to U+201E, a backtick) or a `$( … )` or backtick span; a bit-parallel pass, 3 to 50 ns per character, not charged to the budget. **Review:** four fresh-Opus rounds. Rounds 1 to 3 said CHANGES NEEDED, each on the same fallback name check; under rule 15 the builder stopped patching, Abhishek chose a reset, and Fable 5.2 redesigned the check around the one rule above. Round 4 approved head 720f6b7: no read that main refuses got through, in 540,000 + 200,000 generated checks at the default budget, at a budget of 1 and nested 5 or more deep; confidence 0.88 that no further hole exists in the fallback. **Tests:** 318 in all (309 pass, 9 store tests skipped); on the base commit the new file fails the 5 tests written first. **Stryker** (10.1.1, run on demand, D-23): 83.00% on 100 mutants, 13 equivalent (loop bounds one past the end, speed-only widening of live masks), 4 real gaps in the curly-quote range check, pinned by f46ebc8. **Found, not fixed:** B-32 items 21 to 27, B-36 (S-66's test goes blind), S-76 (its fix). **Learned:** three patches in a row on one check did not converge; stating the check as one rule and re-deriving it did. Past the limits the guard now looks for the tool's name only (S-70 warning below). |
| S-76 | done 2026-11-11 (PR #71) | Test change only (B-36). The nested-pwsh timing test in `test/b25-guard-plain-forms.test.mjs` now passes `Infinity` as `checkCommand`'s fourth argument (the work budget) inside its child process; the guard keeps its default budget and no file in `src/` changed. **Shown by a run, not only by reading:** with the tail read doubled on main (an unconditional push of the `powershell tail` script), the unchanged test passed 3 of 3 runs, because the doubled read ran out of the default budget and finished at 5.2 to 6.8 times the flat time, under the 8 times line. With the unlimited budget the doubled read measures 20.6 to 29.6 times flat (reviewer: 21.8 to 29.3), correct code 2.8 to 6.0 (reviewer: 3.6 to 5.3), and the changed test fails the doubled read 3 of 3 (reviewer: 5 of 5). **Review:** fresh Opus, APPROVE, confidence 0.9. It counted characters scanned: correct code uses 86% of the default budget at 250,000 and 92% at 500,000, while the doubled read scans 4.6 to 4.9 times the budget. **Learned:** a test that measures time can be blinded by a cut-off in the code it times, so a new cut-off needs a check that the timing tests still see the slow case; any later reading that adds 10 to 15% more work on nested `pwsh` text will hit the default budget in production (it fails safe: a command naming a read tool is refused), so S-68 and later steps report how much of the budget that shape uses (shared rule 11). Under heavy load (24 copies at once) the 500,000 ratio reached 8.0 and passed only through the +200 ms term; that margin existed before S-76. |
| S-68 | done 2026-11-12 (PR #73) | B-32 items 1, 4, 10 and 12. The guard finds the real command word, and only adds refusals. **Item 1:** a text-only command (`echo`, `grep` …) keeps its exemption unless the command defines something (a definer word as a command word with a non-option word after it, `functions`/`aliases`/`BASH_ALIASES`/`BASH_CMDS` assignments, a word followed by `()`, or text past the depth limit); then the whole command is read again with the exemption dropped, and a text-only command word is read like `eval`, joined and word by word. **Item 4:** after a POSIX shell's `-c` the script is the first non-option word (`--` skipped); the value of `-O`/`+O` is read (zsh runs it), the value of `-o`/`+o` is not (an option name), and a glued `-oerrexit` also lists the next word (zsh and ksh run it); two `-c` flags are read per shell word, main's and the first with capitals. **Item 10:** `security`'s subcommand is also looked for past each `-p` value, with its own check key. **Item 12:** zsh's `noglob`, `nocorrect`, `coproc`, `-` and `repeat COUNT` are skipped only to find `eval` (`evalStart`); main's start is used for everything else, and `-` is a modifier only where a command word is expected. **Review:** four fresh-Opus rounds, three CHANGES NEEDED and each a different defect in shared state the PR added: (1) a crash on `sudo - -u x; <read>` (the hook fails open), a capital `-c` flag hiding main's, the zsh start driving the pwsh test, a quadratic walk; (2) every `-o`/`-O` value after `-c` got a full reading, 8 MB took 8.1 s, fixed by not reading `-o` values and charging 64 of the work budget per extra script (0.55 s); (3) the two `security` candidates shared one `checked` key, so `security -p security -p dump-keychain -d dump-keychain` passed; (4) APPROVE, with `-oerrexit` and a missing pin. **Checks:** 362 tests (353 pass, 9 store tests skipped; 44 in `test/b32-guard-command-word.test.mjs`); 0 strings that main refuses and the branch lets through and 0 throws over about 8 million enumerated strings of ours and 22 million checks of round 4's; Stryker 98.56% (417 mutants, 6 equivalent survivors named in the PR). **Learned:** a differential generator is only as wide as its author's imagination (mine found 46 losses, the reviewer's 3,988, exhaustive enumeration found the last 4): enumerate small alphabets exhaustively as well as sampling; a timing test must compare against a same-length baseline, never a fixed millisecond limit (it failed under Stryker's 8 processes); `git push -q … | tail -1` hid that the worktree was on a detached HEAD, so the PR was stale for hours (check `git status -sb` and `git ls-remote` after a push). **F16 outcome:** item 1 stays coarse by design; realistic false refusals are listed in B-32 item 29. |
| S-69 | done 2026-11-12 (PR #75) | B-32 items 6 and 16. Read as PowerShell, `-Name:value` splits at the first colon and a `$`-word splits at each assignment operator (`$a=$b=Cmdlet` gives `$a`, `=`, `$b`, `=`, `Cmdlet`; every operator is written as a plain `=`). **Differs from the step text:** splitting in place of the word lost refusals main gives (a split moved a native command's words, broke a quoted `bash -c` script, or exposed a word that earned the text-only exemption), so a command with a splittable word comes back **twice** from `splitShell`, first as main reads it, then the split copy (`FIRST_SPLIT` marks it): tighten-only by construction. A copy does not re-read a `pwsh -c` script whose flag comes before its first split word, and (review round 1, B2, fixed at Abhishek's call) a reading inside a copy skips a text already read inside a copy the same way (`limit.read`, one set per way of reading; only copies are remembered). **Review:** two Fable 5.2 rounds, both CHANGES NEEDED: (1) spreading 110,000+ pieces into `push` threw, and a throw lets the command run (fixed, pushed one at a time); the copy re-read the same nested scripts and doubled the work per PowerShell level (fixed by the skip); (2) PR text only, no refusal lost in 48.7 million checks: the left-over over-budget shapes were understated and the skip's cost (an 8.34 MB Bash text took 2.0 s and 735 MB) was not given; fixed by remembering only inside copies (back to main's 1.0 s and 240 MB). Round 3 skipped at Abhishek's call. **Checks:** 385 tests (376 pass, 9 store tests skipped; 23 in `test/b32-guard-powershell-words.test.mjs`); 0 refusals lost against main over 24.7 million enumerated and about 4 million random checks, 0 answer changes from the skip; Stryker 97.85% on the split code and 18 of 22 on the skip lines (all survivors equivalent, named in the PR). **Left over (safe direction):** huge nested texts with split words can be refused as too long to read where main lets them through (B-32 item 36). **Learned:** a cache must be judged by its cost on texts it never helps (every reading was being remembered); a fixed charge per skip made skipping cost more than reading; Stryker counts a key built as one string as one mutant, so break each part of the key by hand; a test string with backticks must never go through a shell one-liner (item 37). |
| S-77 | done 2026-11-12 (PR #77) | Test change only (B-32 item 38). "The rule, half 2" in `test/b32-guard-unfinished.test.mjs` now leaves out texts where a `$` stands directly before a `'` (or before line continuations and a `'`) and asserts fewer than 600 of its 30,000 seeded texts are left out (174 are); no file in `src/` changed. **Shown by a run:** with the name check made wrong (`KIND` keeps the line feed) the changed test still fails (4 tests); with S-70's guard copied in, `test/b32-guard-unfinished.test.mjs` passes 43 of 43, and with main's version of the test only half 2 fails (42 of 43). Reviewer (fresh Opus): the skip equals S-70's own condition (0 disagreements in 960,800 strings of up to 7 symbols); the other 29,826 texts are drawn in the same order as before; with S-70's guard the name check differs from the old rule on 16 of the 174 (the docs said 174; fixed before merge). **Learned:** the skip is coarser than needed (158 of the 174 give the same answer under both rules) and the cap is loose (the seed fixes the count at 174); both left as they are, not blocking. S-70 must merge with its own half 2 intact: until then nothing on main compares `$'` texts with the rule. Suite 385 tests, 376 pass, 0 fail, 9 skipped. |
| S-70 | done 2026-11-12 (PR #79) | B-32 items 2, 3 and 20. The guard reads `$'…'` (the `$` and the quotes are left out, `\'` and `\\` give `'` and `\`, nothing else decoded), ends a `$( )` where the shell does when a quote, a `$'…'` string, a double quote or a comment holds a `)`, and takes a `$` that line continuations join to `(` or `'` as `$(` or `$'`. **Built as two readings:** main's reading stays the default; `splitShell` returns `dollar`, and only when it is true does `readInShell` read the text a second time with `dollarForms` and add what that finds, so nothing main refused is let through. The fallback name check (`mentionsRead`) allows a `$` directly before a `'`. **Shown by runs:** six break tests (no `$'`: 8 tests fail; old `subshell()`: 3; no look-past for continuations: 3; no second reading: 3; no name-check piece: 4; the first build's two scans: the timing test); 0 of 180,000 answers looser than main in the builder's differential and 0 of about 360,000 in the reviewer's; reviewer ran 24,000 random texts in real bash and zsh with `printf` for the read, none missed. Suite 406 tests, 397 pass, 0 fail, 9 skipped. **Review (fresh Opus): round 1 CHANGES NEEDED, round 2 APPROVE.** **Learned:** (1) the first build scanned for the end of each `$(` a second time to the end of the text, so time grew with the square of the length (80 KB: 10 s, past the hook's timeout, which lets the command through; main 1 ms) and the step's own timing test had no shape that showed it; fixed to one scan per reading, and the mark became over-approximate on purpose. (2) Mutation testing: Stryker's second, partial run reported 0 survivors where a hand-made mutant still survived, so every survivor was replayed by hand; 19 of the last 21 are equivalent, and two I had called equivalent were not (the reviewer found them by search). (3) **N5 is only partly met:** the name check does not find a `$` and a `'` that an outer shell's reading joins (`eval security fi\$\'nd\'-generic-password` nested past the depth limit); main has the same gap, the branch only adds refusals, and the fix needs a locked test (S-67's half 2) changed first. Merged as a patch for that part with Abhishek's yes; filed as B-32 item 39, the two steps to fix it are not yet written. Other holes the review found are items 40, 41 and 44. |
| S-71 | done 2026-11-13 (PR #81) | B-32 items 13 and 14. In Bash, `${…}`, `((…))` and `$((…))` are one piece that goes into the current word, so a `#` or a quote inside one starts nothing; in PowerShell, `${…}` is one variable name that ends at the first `}` that no backtick escapes (F5 answered from PowerShell's `tokenizer.cs`, `ScanVariable`, at a pinned commit). **Built as extra readings in a pass of their own:** `checkCommand` makes main's readings (main's and S-70's) first, on main's whole work budget, and only when they find no read, did not run out of work and saw a brace form (`braces` mark) does it read the same text again with the brace readings (the third, a zsh reading for a bare `{`, a bash-quote reading for a `'` inside a piece in double quotes), on a budget of its own; the answer is the first pass's or the second's. A command over 1,000,000 characters gets no second pass, and one that names a read tool is refused as when a budget runs out. **Review (fresh Opus): round 1 CHANGES NEEDED, round 2 APPROVE.** Round 1 found a blocker (the extra readings drew on main's work budget, so a 28 KB text of `${a:-{}` pieces let through a read that main refused; B-32 item 46, reproduced, fixed by the two passes) and a should-fix (bash 3.2.57 starts a quote at a `'` inside `"${x:-'}"`, zsh 5.9 does not; item 47, fixed by the bash-quote reading). **Checks:** 435 tests (426 pass, 0 fail, 9 store tests skipped; 29 in `test/b32-guard-braces.test.mjs`); 0 strings that main refuses and the branch lets through in about 2.3 million random checks and 336,000 budget-sweep checks (the build before the fix: 318 of 14,400); Stryker 96.51% (372 mutants), 13 survivors replayed by hand, 7 real (now tested) and 6 equivalent. **Learned:** a differential must also sweep the work budget (short random texts never reach it, so my own run missed the blocker); extra readings must never share a budget with main's readings; bash and zsh differ on a bare `{` and on a `'` inside a piece in double quotes, so both are read; the first build replaced S-70's second reading and let 25 texts in 600,000 through (item 45). **Tighter than main:** a command over 1,000,000 characters that holds `${` or `((` and names a read tool is refused as too long. **Left open:** B-32 item 41's first part (`${x:-)}` inside a `$( )`), items 39, 40 and 44, and bash 5.x (not installed, unchecked). Not yet in a release: a Mac that installed 0.3.0 runs the earlier guard. |

---

### S-1 — Plan docs and project rules

**PR:** one.
**Depends on:** nothing.
**Blocks:** every other step.
**Research:** deep · R-5 answered (four teardowns, 2026-11-05).
**Model:** opus — planning and splitting work (section 14).
**Confidence:** 0.8 — grounded in the code read on 2026-11-05 and source-level teardowns; goal frozen, D-2 and D-4 decided by Abhishek the same day.
**Files:** `.claude/CLAUDE.md`, `docs/prd/card-v2.md`, `docs/steps.md`, `docs/research.md`, `docs/bugs.md`.
**Today:** no plan, no project rules file.
**Change:** add the five files. No code changes.
**Acceptance:** WHEN a fresh Sonnet session opens the repo THEN it SHALL find the rules, the plan and a next step it can build without asking anything.
**Verify:** `npm test` passes (docs only). Every backticked path in the five files exists.
**Must not:** change any file under `src/`, `test/`, `bin/` or `skill/`.

---

### S-2 — Split the card page into page, style and script (no visible change)

**PR:** one.
**Depends on:** S-1.
**Blocks:** S-4.
**Research:** none.
**Model:** sonnet.
**Confidence:** 0.9 — a pure move of text, checked by a byte-for-byte diff.
**Files:** `src/card-page.mjs`; new: src/card-style.mjs, src/card-script.mjs.
**Today:** `src/card-page.mjs` holds the HTML, the CSS (lines 46–102) and the browser script (lines 142–218) in one template string.
**Change:** move the CSS text into `export function cardStyle()` in src/card-style.mjs and the browser script into `export function cardScript()` in src/card-script.mjs, each returning exactly the text it replaces. `renderCard` puts them back in the same places. The HTML output must not change by a single byte.
**Acceptance:** WHEN `renderCard` is called with the same options and nonce before and after this step THEN the two outputs SHALL be byte-identical.
**Verify:**
```
node --input-type=module -e "import {renderCard} from './src/card-page.mjs'; process.stdout.write(renderCard({name:'A',reason:'r',requester:'q',storeLabel:'s',replacing:false,allowSessionOnly:true,nonce:'n'}))" > before.html
# make the change, then the same command into after.html
diff before.html after.html && echo IDENTICAL; rm before.html after.html
npm test
```
A pass prints IDENTICAL and all tests pass.
**Must not:** change any text, attribute or order in the page; touch `src/card-server.mjs`.

---

### S-3 — Parse field hints: `NAME:visible:multiline:optional`

**PR:** one.
**Depends on:** S-1.
**Blocks:** S-4, S-5, S-6.
**Research:** none.
**Model:** sonnet.
**Confidence:** 0.9 — a pure function with its own tests.
**Files:** `src/names.mjs`, `test/names.test.mjs`.
**Today:** `parseNames` (`src/names.mjs:25-36`) splits comma lists, checks `NAME_PATTERN` and removes duplicates. Hints don't exist.
**Change:** add `export function parseFields(parts)` returning `{ name, visible, multiline, optional }[]`:
- Each comma-separated item is `NAME` followed by zero or more `:hint`. Hints: `visible`, `multiline`, `optional`.
- An unknown hint throws `KeypromptError('Unknown hint "x" on NAME. Use visible, multiline or optional.', { exitCode: EXIT.USAGE })`.
- The same name twice gives one entry; its hints are combined.
- More than 12 names throws a usage error: "A card can ask for at most 12 values at once."
- `parseNames(parts)` becomes `parseFields(parts).map((f) => f.name)`.
**Acceptance:** WHEN `parseFields(['A:visible,B:multiline:optional', 'A'])` runs THEN it SHALL return `[{name:'A',visible:true,multiline:false,optional:false},{name:'B',visible:false,multiline:true,optional:true}]`; WHEN a hint is unknown THEN it SHALL throw with exit code 2.
**Verify:** `node --test test/names.test.mjs` — new cases: hints, combining, unknown hint, 13 names, a bad name with a hint (`a:visible`) is still a usage error. Then `npm test`.
**Must not:** change `src/cli.mjs`.

---

### S-4 — One card, many fields (server and page together)

**PR:** one. The page and the server speak one protocol, so neither can be checked without the other.
**Depends on:** S-2, S-3.
**Blocks:** S-5, S-6, S-9, S-11.
**Research:** lookup · R-8 (how to hide a pasted multi-line value; default to option (a)).
**Model:** opus — the card server is on the secret path (section 14).
**Confidence:** 0.75 — protocol and validation are clear; the multi-line paste box is new UI.
**Files:** `src/card-server.mjs`, `src/card-page.mjs`, src/card-script.mjs, src/card-style.mjs, `src/cli.mjs` (only `askWithCard`, so today's single-name calls keep working), `test/card-server.test.mjs`.
**Today:** a card request has one `name`; the page POSTs `{ value, remember }`; the promise resolves `{ remembered, value }`.
**Change:**
- The card request takes `fields: { name, visible, multiline, optional, saved }[]` instead of `name`. `saved: true` means the name is already stored: its box may stay empty ("Saved — leave empty to keep").
- The page draws one row per field: the name as a chip; small tags "shown", "multi-line", "optional"; a `type=text` input for `visible`, a `type=password` input with Show for the default, and for `multiline` a paste box that, once something is pasted, hides it and shows "N lines, M characters pasted" with Show and Clear (R-8 option a).
- Title "Secrets requested" when there is more than one field. Button "Save securely" for one field, "Save all N" for several.
- `POST /submit` takes `{ values: { NAME: string }, remember }`. The server answers 400 if `values` is not a plain object, has a name that wasn't asked for, or has a non-string value. Each value is trimmed at both ends; line breaks inside are kept. A field that is neither optional nor saved and is empty gets `400 { error: 'Fill in NAME.', field: 'NAME' }`. If every box is empty: `400 { error: 'Paste at least one value.' }`. The page focuses and marks the box named in `field`.
- `onSubmit(values, remember)` receives a `Map` of the non-empty values only. The promise resolves `{ remembered, values }`.
- `MAX_BODY_BYTES` goes from 128 KiB to 1 MiB (12 fields of up to 64 KiB each).
- `askWithCard` in `src/cli.mjs` passes `fields: [{ name }]` and reads the one value back, so `set` and `run` behave exactly as before.
**Acceptance:** WHEN a card asks for A (visible), B and C (optional) and the page posts `{ values: { A: 'id', B: 'tok', C: '' } }` THEN `onSubmit` SHALL receive a Map of A → 'id' and B → 'tok', and the page SHALL render A as a `type="text"` input, B as `type="password"`, and C marked optional.
**Verify:** `node --test test/card-server.test.mjs` with new tests: several fields saved together; an unknown name gives 400 and nothing is stored; a missing required field gives 400 naming the field; an empty optional field is left out; the old `{ value }` body gives 400; every existing security test (token, Host, Origin, 415, 410, deadline) still passes. Then `npm test`. Then in a real browser:
```
node --input-type=module -e "import {requestSecretWithCard} from './src/card-server.mjs'; import {openInBrowser} from './src/browser.mjs'; requestSecretWithCard({fields:[{name:'KP_A',visible:true},{name:'KP_B'},{name:'KP_C',multiline:true,optional:true}],reason:'S-4 check',requester:'manual',storeLabel:'nowhere',replacing:false,allowSessionOnly:true,open:openInBrowser,onSubmit:async(v)=>console.error('got names',[...v.keys()])}).then(()=>process.exit(0))"
```
It must print the names only, never values. Check light and dark mode.
**Must not:** weaken any guard in `src/card-server.mjs` (token, Host, Origin, content type, size cap, one-shot, deadline); print or log a value.

---

### S-5 — `keyprompt set` takes several names and saves all or none

**PR:** one.
**Depends on:** S-4.
**Blocks:** S-6, S-10.
**Research:** none.
**Model:** opus — writes to the password store (section 14).
**Confidence:** 0.8 — the rollback logic is straightforward and fully testable with a fake store.
**Files:** `src/cli.mjs`, `src/catalog.mjs`, new src/save.mjs, new test/save.test.mjs, `test/cli.test.mjs`.
**Today:** `set` takes exactly one name (`src/cli.mjs:124-134`).
**Change:**
- `set` takes 1–12 FIELD arguments (`parseFields`). For each, `saved = (await store.read(name)) !== null`. Title "Replace secret" when every field is saved.
- New `saveAll(store, values)` in src/save.mjs: for each name in order, remember the old value (`store.read`), then `store.write`. If a write fails, undo every earlier name (write the old value back, or `store.remove` if there was none), then throw `KeypromptError('Could not save NAME: <reason>. Nothing was changed.')`. If an undo fails too, the message lists the names that may be in a mixed state.
- `src/catalog.mjs` gets `recordSavedMany(names, { reason, store })`: one write after every value succeeded.
- stdout: `Saved A and B in the macOS Keychain (replaced B). The values were not shown here.` then `Use them with: keyprompt run A,B -- <command>`.
**Acceptance:** WHEN the second of three writes fails THEN the store SHALL hold exactly what it held before, and the card SHALL show the error.
**Verify:** `node --test test/save.test.mjs` with an in-memory fake store whose `write` throws for a chosen name: all succeed; failure on the 2nd of 3 when the 1st was new (1st removed); when the 1st existed (old value back); an undo that also fails (message names both). Then `npm test`. Then on macOS: `node bin/keyprompt.mjs set KP_TRY_A:visible KP_TRY_B`, save, `node bin/keyprompt.mjs list` shows both, then delete both.
**Must not:** print a value; change `run`.

---

### S-6 — `keyprompt run` asks for every missing value in one card

**PR:** one.
**Depends on:** S-5.
**Blocks:** S-10.
**Research:** none.
**Model:** sonnet — it only decides which names go on the card; saving reuses S-5's `saveAll`.
**Confidence:** 0.85.
**Files:** `src/cli.mjs`, new src/collect.mjs, new test/collect.test.mjs.
**Today:** `src/cli.mjs:144-158` loops over the names and opens one card per missing name.
**Change:** new `collectSecrets(store, fields, ask)` in src/collect.mjs: read every name; the missing ones go to a single `ask({ fields: missing, allowSessionOnly: true })`; return one Map with every value. Missing optional fields left empty are simply absent. `ask` is passed in (the CLI passes `askWithCard`), so tests use a fake. Do not save in `collectSecrets`: since S-5, `askWithCard` already saves with `saveAll` inside the card's submit when Remember is ticked, which is what lets a failed save show on the card.
**Acceptance:** WHEN `run A,B,C` runs with B and C missing THEN `ask` SHALL be called exactly once with fields B and C, and the returned Map SHALL hold A, B and C.
**Verify:** `node --test test/collect.test.mjs` (fake store, fake ask that counts calls), then `npm test`.
**Must not:** change masking; ask for a name that is already saved.

---

### S-7 — Multi-line values on macOS

**PR:** one.
**Depends on:** S-1.
**Blocks:** S-8.
**Research:** lookup · R-1 answered.
**Model:** opus — writes to the password store.
**Confidence:** 0.8 — `-X` is in this Mac's `security` help; the full round trip runs in this step. (Rewritten during the step: R-1 found `security -i`'s 4,094-byte line limit and B-5; Abhishek chose the two forms below and to fix B-5 here, 2026-11-05.)
**Files:** `src/store/macos.mjs`, `test/store.integration.test.mjs`, `test/macos-parse.test.mjs`.
**Today:** `write` refuses `\r`, `\n` and NUL and hands the value over with `-w "<quoted>"`. A line over 4,095 bytes is cut and its tail runs as its own `security` command (B-5); `maxValueLength` says 65,536.
**Change:** a new exported `addCommand(name, value)` builds the stdin line. A value with `\r` or `\n` goes as `-X <hex>`, where `<hex>` is `Buffer.from(value, 'utf8').toString('hex')`; any other value keeps `-w "<quoted>"`, which fits twice as much. A command over 4,094 bytes (without its line break) is refused before `security` runs, with a message that gives the real room for that name and kind of value. Keep the NUL refusal ("an environment variable cannot hold" one) and the read-back check. `maxValueLength` becomes 4,029, the most that fits on one line even with a one-letter name. In the integration test, add `'line1\nline2'`, a fake PEM block with BEGIN/END lines, and `'a\r\nb'` to the round trip, but only when `process.platform === 'darwin'` (S-8 removes that condition), plus two macOS-only tests: a second line is stored as data, and the longest value that fits saves while one byte more is refused with its tail never run. In `test/macos-parse.test.mjs`, add a hex-form line containing `0A` and unit tests for `addCommand`.
**Acceptance:** WHEN a value with line breaks is written on macOS THEN `read` SHALL return the identical string; WHEN a command would be longer than one `security -i` line THEN the write SHALL be refused before `security` runs.
**Verify:** on macOS `KEYPROMPT_STORE_TEST=1 node --test test/store.integration.test.mjs` passes; `node --test test/macos-parse.test.mjs` passes; CI is green. Write the answer into R-1.
**Must not:** put a value in a process argument (it travels inside the stdin command, as today); change the Linux or Windows stores.

---

### S-8 — Multi-line values on Linux and Windows

**PR:** one.
**Depends on:** S-7.
**Blocks:** nothing (A3 is macOS; this widens it).
**Research:** lookup · R-3 — the CI run in this step answers it.
**Model:** sonnet.
**Confidence:** 0.5 — not ready to write a fix, ready to run the experiment. First push only the test change (remove the darwin-only condition on `values` in the round-trip test; the two `onMac` tests are about `security -i` and stay macOS-only) and read CI. If Linux and Windows pass, record R-3 and stop: done. If one fails, file a bug with the CI log, fix it here only if the fix is in that one store file, otherwise stop and report.
**Files:** `test/store.integration.test.mjs`; maybe `src/store/linux.mjs` or `src/store/windows.mjs`.
**Acceptance:** WHEN CI runs the store round trip on Ubuntu, macOS and Windows THEN multi-line values SHALL round-trip exactly, or that store SHALL refuse them with a clear message — never save them changed.
**Verify:** CI green on all six jobs; R-3 answered with the CI run link.
**Must not:** loosen a test to make it pass.

---

### S-9 — The "Later" button (exit 6)

**PR:** one.
**Depends on:** S-4.
**Blocks:** S-10.
**Research:** none.
**Model:** opus — new card server endpoint.
**Confidence:** 0.85.
**Files:** `src/errors.mjs`, `src/card-server.mjs`, `src/card-page.mjs`, src/card-script.mjs, `src/cli.mjs`, `test/card-server.test.mjs`.
**Change:**
- `EXIT.DEFERRED = 6`.
- `POST /card/<token>/later`, with every check `/cancel` has (Host, Origin, content type). It answers 200, then the card promise rejects with `KeypromptError('The person chose Later for A, B. Nothing was saved.', { exitCode: EXIT.DEFERRED })`.
- The card gets a **Later** button left of Cancel. The page ends on "Okay, later. Nothing was saved."
- For `set`: that message on stderr, exit 6. For `run`: the command is not started; stderr says `keyprompt: the person chose Later for A, B. Nothing was saved and <command> did not run. Carry on with work that does not need these; ask again only when you are about to use them.`; exit 6.
**Acceptance:** WHEN the person clicks Later THEN keyprompt SHALL exit 6, store nothing, and for `run` not start the command.
**Verify:** card server tests: POST `/later` → the promise rejects with exit code 6 and nothing is stored; `/later` from a foreign Origin → 403. Then `npm test`.
**Must not:** re-open the card on its own or retry anything.

---

### S-10 — Teach agents and people the new card

**PR:** one.
**Depends on:** S-5, S-6, S-9.
**Blocks:** S-16.
**Research:** none.
**Model:** sonnet.
**Confidence:** 0.9.
**Files:** `skill/SKILL.md`, `src/cli.mjs` (the `HELP` text only), `README.md`, `test/cli.test.mjs`.
**Change:**
- `skill/SKILL.md`: one card for everything you need *right now* (never ask for keys you don't need yet); the FIELD grammar with a Twilio example; "hints change the look, every value is still masked"; on exit 6, tell the user in one line, continue other work, and ask again only when about to use it — never re-ask straight away.
- `HELP`: the FIELD grammar, `demo` (once S-11 lands; otherwise leave it out), and exit code 6.
- `README.md`: usage with several fields; an exit-code table 0–6.
- After merging, run `node bin/keyprompt.mjs install-skill` so the local Claude Code skill is current.
**Acceptance:** WHEN `keyprompt --help` runs THEN it SHALL show the FIELD grammar and exit code 6.
**Verify:** `test/cli.test.mjs` asserts the help contains `visible`, `multiline`, `optional` and `6`. Then `npm test`.
**Must not:** describe anything that isn't merged.

---

### S-11 — `keyprompt demo`: see the card without saving anything

**PR:** one.
**Depends on:** S-4. Approved (D-4, 2026-11-05).
**Blocks:** S-12.
**Research:** none.
**Model:** sonnet.
**Confidence:** 0.85.
**Files:** `src/cli.mjs`, `src/card-server.mjs` (pass a `demo` flag to the page), `src/card-page.mjs`, `test/cli.test.mjs`, `test/card-server.test.mjs`.
**Change:**
- New verb `demo`. It never calls `getStore()` or the catalog.
- Fields: `DEMO_API_KEY`, `DEMO_ACCOUNT_ID:visible`, `DEMO_PRIVATE_KEY:multiline:optional`.
- Reason: "A demo of the keyprompt card. Nothing you type here is saved." Requester: "keyprompt demo". Store label: "nowhere (demo)".
- The page shows a banner "Demo — nothing you type is saved."
- On submit, Later or Cancel it prints the outcome ("Demo finished. Nothing was saved.") and exits 0.
- Put the request in an exported `demoRequest()` so a test can check it.
**Acceptance:** WHEN `keyprompt demo` runs and the form is submitted THEN nothing SHALL be written to the store or the catalog.
**Verify:** a test passes `demoRequest()`'s `onSubmit` a store whose every method throws, and it must not throw. `test/card-server.test.mjs`: a demo card's page contains the banner. Manual: `node bin/keyprompt.mjs demo`.
**Must not:** touch the store or the catalog.

---

### S-12 — The buddy: an original creature, still poses

**PR:** one.
**Depends on:** S-11. Decision D-2 is made: the creature is **Pinguu**, a penguin who keeps keys in an ice vault.
**Blocks:** S-13, S-14.
**Research:** none.
**Model:** opus or fable — drawing a good character in SVG is design judgment. Load the `impeccable` or `design-taste-frontend` skill.
**Confidence:** 0.7 — the wiring is simple; the art quality is the risk. Show Abhishek the poses before merging.
**Note:** the caption table in the PRD is written about the card, not in Pinguu's voice. If Abhishek wants Pinguu to speak in the first person ("I'm not looking"), that is a copy change in this step; every line must still be literally true (invariant 9). **Demo (S-11):** in a demo card the `{store}` captions ("It goes to your {store}…", "Locked in your {store}.") are false, because its store label is "nowhere (demo)" and nothing is saved. Give demo its own captions (for example "Demo: nothing you type is saved."); the page marks it with `data-demo` on `main.card`, and `card-script.mjs` already has a `demo` constant.
**Files:** new src/buddy.mjs (exports `buddySvg()`, `buddyStyle()`, `MOODS`), `src/card-page.mjs`, src/card-script.mjs, src/card-style.mjs, new test/buddy.test.mjs.
**Change:**
- One inline SVG under 8 KB with a `viewBox`. Colours come from the page's CSS variables (light and dark). Named groups for body, eyes, lids, arms, key, vault door, envelope, note and zzz.
- `data-mood` on the `.buddy` element shows the right parts through CSS. No animation yet.
- The card script sets the mood. `listening` on load; `peek-proof` while a hidden box has focus; `watching` while a shown box has focus; `stashing` while a submit is pending. On the outcome: `locked` (saved), `one-run`, `later`, `bye`, `asleep`, `oops`, or `closed`.
- A caption under the creature (`aria-live="polite"`) with the exact strings from the PRD table.
- In demo mode only: a row of buttons to preview every mood.
**Acceptance:** WHEN the card is in each of the 11 moods THEN the creature SHALL show that mood's pose and its PRD caption, in light and dark mode.
**Verify:** `node --test test/buddy.test.mjs` checks:
- `MOODS` equals the PRD list.
- The SVG contains no `<script`, no `<image`, and no `http` reference.
- The served page still sends `default-src 'none'`.

Then `npm test`. Manual: `node bin/keyprompt.mjs demo`, click every mood, screenshot light and dark.
**Also:** the shown name comes from one constant, `export const BUDDY_NAME = 'Pinguu'` in src/buddy.mjs. No other file spells the name, so a rename is one line (R-4). *(Removed in S-22: the penguin has no name now.)*
**Must not:**
- Load anything from outside the page, or add an animation library.
- Let Pinguu react to what was typed or how long it is.
- Copy or echo Pingu's look or sounds: no black-and-white claymation emperor penguin with an orange beak, no "noot noot".

Pinguu is our own design: flat vector shapes, rounded, a key-shaped head tuft and a scarf, colours from the card's palette.

---

### S-13 — The buddy moves

**PR:** one.
**Depends on:** S-12.
**Blocks:** S-14.
**Research:** none.
**Model:** sonnet with the `design-motion-principles` skill (opus if the motion looks wrong to Abhishek).
**Confidence:** 0.8.
**Note (S-12):** `buddyStyle()` already sets still transforms on `.eyes` (where the buddy looks), `.pg` (the tilt in `asleep` and `oops`) and `.dial` (`locked`). A CSS animation on an element's `transform` replaces its still transform while it runs, so animate an inner group, or repeat the still transform inside the keyframes. The parts to move are the named groups in `buddySvg()`: `pg` (the whole penguin), `body`, `eyes`, `arms`, `key`, `door`, `door-open`, `dial`, `envelope`, `note`, `sign`, `sparkle`, `zzz`.
**Files:** src/buddy.mjs, src/card-script.mjs, test/buddy.test.mjs.
**Change:**
- One CSS keyframe set per mood:
  - `listening`: slow bob, 2.4 s loop
  - `peek-proof`: arms up, 200 ms
  - `stashing` → `locked`: the key travels into the vault (600 ms), the door shuts (250 ms), the dial spins (400 ms)
  - `one-run`: the envelope is handed over (600 ms), then fades
  - `later`: the note lands, 300 ms
  - `bye`: waves twice
  - `asleep`: zzz loop
  - `oops`: head shake, 300 ms
- Only `transform` and `opacity` animate.
- `@media (prefers-reduced-motion: reduce)` sets all animation to none.
- The done screen waits for the stash animation, but never more than 1.2 s.
**Acceptance:** WHEN the computer prefers reduced motion THEN nothing SHALL animate; WHEN a save succeeds THEN the done screen SHALL appear within 1.5 s of the server's answer.
**Verify:** test/buddy.test.mjs asserts the style has a reduced-motion block setting `animation: none`. Manual: macOS Settings → Accessibility → Display → Reduce motion, on and off, with `node bin/keyprompt.mjs demo`.
**Must not:** animate width, height, top or left; loop anything except `listening` and `asleep`.

---

### S-14 — Honest receipt and a visible deadline

**PR:** one.
**Depends on:** S-12 (S-13 is optional; the receipt works without motion); B-6 fixed (S-20). Since S-20 the server waits for a save that is under way at the deadline and answers it, so at zero the page must keep waiting for a pending Save's answer instead of saying "This card timed out. Nothing was saved."
**Blocks:** S-16.
**Research:** none.
**Model:** sonnet.
**Confidence:** 0.85.
**Note (S-11):** in a demo card nothing is saved, so the receipt line "Saved in your {store}" would be false there. A demo keeps its own finish screen (`main.card[data-demo]`); do not replace it with the receipt. Since S-12 that screen is the title "Demo finished", the `locked` pose and the caption "Nothing was saved. This is how a real save looks."
**Note (S-12):** the done screen is now the card header (the `<h1>` becomes the outcome title, the buddy shows the pose and the caption) plus `#done-view`, which holds only "You can close this tab." The receipt list goes into `#done-view`. At zero, call the script's `finish('Timed out', 'asleep')` path or its equivalent, so `asleep` and its caption appear; until then `asleep` can only be seen through the demo's preview buttons.
**Note (S-13):** after a successful Save the script waits up to `STASH_MS` (600 ms, from src/buddy.mjs) for the key's trip before `finish(...)`, and not at all with reduced motion (`settle` in src/card-script.mjs). A receipt filled in by `finish` appears after that wait. The countdown must not call the `asleep` finish during that wait, because the save has already been answered.
**Files:** `src/card-server.mjs` (pass `expiresAt` to the page), `src/card-page.mjs`, src/card-script.mjs, `test/card-server.test.mjs`.
**Change:**
- The done screen lists every field and where it went. The wording is "Saved in your {store}", "Handed to this one command, not saved", "Kept the saved value", "Left empty" or "Not saved (Later)".
- Under the list, it says: "keyprompt masks exact copies in that command's output. It cannot stop a command from sending the key elsewhere — see SECURITY.md."
- The footer shows "Card closes in m:ss". At zero the creature goes `asleep`, the form is disabled, and the card says "This card timed out. Nothing was saved."
**Acceptance:** WHEN a card saves A and leaves optional B empty THEN the done screen SHALL say "A — Saved in your {store}" and "B — Left empty".
**Verify:** a test checks the served page carries `expiresAt`. Then `npm test`. Manual in a real browser.
**Must not:** show any value or any part of one.

---

### S-15 — Make the headline true (bugs B-1, B-2)

**PR:** one.
**Depends on:** S-1. The GitHub description change needs Abhishek's yes (it is public).
**Blocks:** S-17.
**Research:** none.
**Model:** sonnet.
**Confidence:** 0.95.
**Files:** `README.md`, `package.json`, `SECURITY.md`; the GitHub repo description.
**Change:**
- New one-liner: "Give API keys to AI coding agents without pasting them into the chat. A card opens in your browser, the key goes into your OS keychain, and there is no command that prints it back."
- The README "Why" bullet "Agents use keys, not see them." becomes: "**No command prints a saved key.** `keyprompt run` puts it into one command's environment and masks exact copies in that command's output. A command can still transform or send it; see SECURITY.md."
- `SECURITY.md` "What it does not protect against" gains a plain line (B-2): "The agent itself can read a saved key straight from the OS store (for example with `security find-generic-password` on macOS), because it runs as you. keyprompt's skill tells it not to; nothing stops it."
- After Abhishek's yes: `gh repo edit abhisheksharma001/keyprompt --description "<the one-liner>"`.
**Acceptance:** WHEN `git grep -nE "without ever seeing|not see them|without seeing" -- README.md package.json` runs THEN it SHALL print nothing, and `gh repo view --json description` SHALL show the new line.
**Verify:** the two commands above. Then `npm test`.
**Must not:** weaken any other honest statement in `SECURITY.md`.

---

### S-16 — README, screenshots and 0.2.0

**PR:** one.
**Depends on:** S-10, S-14, S-15, S-22 (the fresh name check is done, R-4 on 2026-11-06, and Abhishek chose to drop the name) and S-23 (so a screenshot of a real card shows a true footer).
**Blocks:** S-17.
**Research:** none.
**Model:** sonnet.
**Confidence:** 0.85.
**Files:** `README.md`, new screenshots under `docs/` (made with `keyprompt demo`), new CHANGELOG.md, `package.json` (version 0.2.0).
**Change:** the top of the README shows the new card with the creature and a three-line quick start. CHANGELOG lists 0.2.0. Replace the old screenshots.
**Acceptance:** WHEN someone opens the README THEN the first screen SHALL show the new card and how to install it.
**Verify:** view `README.md` on the branch on GitHub. Then `npm test`.
**Must not:** claim anything that isn't merged.

---

### S-17 — Publish 0.2.0 to npm (owner step)

**PR:** one (tag, release notes, README/skill switch to `npx -y keyprompt`).
**Depends on:** S-16, B-1 fixed, CI green, **Abhishek's explicit go** — publishing is public and permanent.
**Blocks:** Phase B (sharing).
**Research:** lookup · R-7 (re-check the name right before).
**Model:** sonnet.
**Confidence:** 0.85.
**Files:** `package.json` (`files`), `README.md`, `skill/SKILL.md`, `CHANGELOG.md`, `test/cli.test.mjs`, `docs/research.md` (R-7), `docs/steps.md`.
**Change:** Abhishek logs in (`! npm login`). Run `npm publish --dry-run`, review the file list, then `npm publish`. Tag `v0.2.0` and create a GitHub release. The README (both install blocks: the quick start at the top and "Install") and `skill/SKILL.md` switch from `npx -y github:abhisheksharma001/keyprompt` to `npx -y keyprompt`. Put the date on the 0.2.0 heading in `CHANGELOG.md` (it says "unreleased" until then). Found in S-16: `files` in `package.json` lists neither `docs/` nor `CHANGELOG.md`, so the package carries the README without its pictures; after the dry run, look at how the README's pictures would show on the npm page, and fix it (absolute picture links, or add the two pictures to `files`) before the publish.
**Acceptance:** WHEN someone runs `npx -y keyprompt --version` on a clean machine THEN it SHALL print 0.2.0.
**Verify:** that command, in a temp folder.
**Must not:** publish without the go; publish with CI red; publish files outside `package.json` `files`.

---

## Lite wins from the competitor teardowns (R-5) — approved 2026-11-05

### S-18 — Masking also catches encoded copies

**PR:** one.
**Depends on:** S-1 (independent of the card work).
**Blocks:** nothing.
**Research:** lookup — AgentSecrets does this (`commands/env.go:220-329` at commit be53766, MIT). Read it for ideas only; write our own.
**Model:** opus — this is the masking boundary.
**Confidence:** 0.75 — easy to add; the risk is false matches on very short values.
**Files:** `src/redact.mjs`, `test/redact.test.mjs`, `SECURITY.md`. Added while building, because their text would otherwise become false (invariant 9) or the acceptance needed a check at the `run` level: `test/run.test.mjs`, `README.md`, `skill/SKILL.md`, `CHANGELOG.md`, `docs/prd/card-v2.md` (the comparison table), `docs/bugs.md` (B-12), `docs/steps.md`.
**Today:** only exact copies are masked (`src/redact.mjs:10-11`).
**Change:**
- For each value of 8 or more characters, also mask its base64 (with and without padding), base64url, lowercase hex, and URL-encoded forms. A JSON-escaped form is added too, but only when it differs from the raw value.
- The label stays `[keyprompt:NAME]`.
- Values under 8 characters keep exact-only masking.
- `SECURITY.md` says exactly which forms are caught and that any other transformation still escapes.
**Acceptance:** WHEN a command prints the base64 of a saved value THEN the output SHALL show `[keyprompt:NAME]` instead.
**Verify:** `node --test test/redact.test.mjs`, with new cases for each form, a form split across chunks, and a short value that is not variant-masked. Commit first, then prove it by breaking it: remove the variants and watch exactly the new tests fail.
**Must not:** slow ordinary output noticeably (keep the per-position scan); claim in docs that transformed copies are caught in general.

### S-19 — Refuse a saved key pasted into a command

**PR:** one.
**Depends on:** S-1.
**Blocks:** nothing.
**Research:** none — Secretless AI does the same (secretless-ai src/commands/run.ts:66-79 at commit f2568f1, Apache-2.0); idea only.
**Model:** sonnet.
**Confidence:** 0.85.
**Files:** `src/cli.mjs` (the `run` branch), `test/cli.test.mjs`, `CHANGELOG.md` (an Unreleased line).
**Change:** before starting the command, if any secret value (8+ characters) appears inside any argument after `--`, refuse with exit 2: "The value of NAME appears in the command itself, so keyprompt did not start it. Leave it out: the command gets it in its environment as $NAME (see keyprompt --help)." The message never shows the value. (Built as above; the first draft said "A saved value", which is untrue for a value given for this run only.)
**Acceptance:** WHEN `run A -- echo <A's value>` runs THEN keyprompt SHALL exit 2 without starting the command.
**Verify:** a CLI test with a fake value, plus `npm test`.
**Must not:** print the value or any part of it.

---

## Fixes

### S-20 — Cancel and the deadline wait for a save under way (bug B-6)

**PR:** one.
**Depends on:** S-9 (its `/later` already answers 409 during a save). Abhishek queued it next on 2026-11-06.
**Blocks:** S-14.
**Research:** none.
**Model:** opus — it changes how the card server ends.
**Confidence:** 0.85 — the server change is small and each guard has a test; the page's Cancel is checked in a real browser with two tabs, not by a test.
**Files:** `src/card-server.mjs`, `src/card-script.mjs`, `test/card-server.test.mjs`, `docs/bugs.md`.
**Today:** `/cancel` and the deadline timer end the card at once, even while `onSubmit` is saving. The save goes on, so the agent gets exit 4 "closed the secret card without saving" or exit 5 "Nobody filled in the secret card in time" about a key that is stored (B-6). The page's Cancel ignores the server's answer and always says "Cancelled. Nothing was saved."
**Change:**
- The deadline timer, when a save is under way, marks the card expired and waits. That save decides: success resolves the card as saved; failure ends it with the save's own error (a non-`KeypromptError` becomes "Could not save. Try again."), and the page gets `422 { error, final: true }`.
- `/cancel` during a save answers `409 { error: 'Already saving. Wait a moment.' }`, as `/later` does.
- Once a body has arrived, the server checks again whether the card has ended; if it has, it answers 410 and nothing runs.
- The page's Cancel reads the answer: 200 → "Cancelled. Nothing was saved."; an error → show it and stay ("Closed" when the answer says final); no answer at all → "Closed", "This card is no longer active. You can close this tab.", because the page cannot know whether another tab saved.
**Acceptance:** WHEN the deadline passes or Cancel arrives while a save is under way THEN the card SHALL end only when that save ends, and SHALL report that save's real result.
**Verify:** `node --test --test-timeout=15000 test/card-server.test.mjs` with new tests: Cancel during a save gives 409 and the save's result stands; the deadline during a save that succeeds resolves the card; the deadline during a save that fails rejects with that error and a final 422; a body still arriving at the deadline gets 410 and is never saved. Commit, then break each guard and watch its test fail. In a real browser, two tabs of one card with a slow fake save: tab 1 saves, tab 2's Cancel shows "Already saving. Wait a moment."; after the save, tab 2's Cancel shows "Closed". Then `npm test`.
**Must not:** weaken any card guard; make the card wait on anything but a save it already accepted; change what `/later` does.

---

### S-21 — An ended card says one sentence that is true for every ending (bug B-7)

**PR:** one.
**Depends on:** nothing. B-7 is logged, and S-14 shrank its window but did not close it. Abhishek said "next" on 2026-11-06 with S-14 merged.
**Blocks:** nothing.
**Research:** none.
**Model:** sonnet.
**Confidence:** 0.95 — B-7 was reproduced; the change is one sentence in four places, and each place gets a test.
**Files:** `src/card-server.mjs`, `src/buddy.mjs`, `src/card-script.mjs`, `docs/prd/card-v2.md`, `docs/bugs.md`, `test/card-server.test.mjs`, `test/card-script.test.mjs`.
**Today:** once a card has ended (saved, Cancel, Later or the deadline), any later request gets `410 { error: 'This card was already used. Close this tab.', final: true }`, and the page shows the buddy's `closed` pose with "This card was already used. You can close this tab." After a timeout, or when another tab saved, that is false or unknown: the page cannot tell why the card ended (invariant 9).
**Change:**
- The server's 410 text (both places: a request that arrives after the card ended, and a body that finished arriving after it ended) becomes "This card is no longer active. Close this tab." `final: true` and the status stay.
- The `closed` caption becomes "This card is no longer active. You can close this tab." in `src/buddy.mjs` and in the PRD buddy table, whose row is renamed "Card no longer active" (and A5's list says "no longer active" instead of "already used"). The PRD's note about Cancel getting no answer now explains why the caption claims nothing about how the card ended.
- The page's Cancel, when it gets no answer, no longer carries its own copy of the sentence: it uses the `closed` caption, so the words live in one place.
**Acceptance:** WHEN a card has ended (saved, cancelled, Later or timed out) and a request reaches it THEN the server SHALL answer 410 "This card is no longer active. Close this tab." and the page SHALL show the `closed` pose with "This card is no longer active. You can close this tab."
**Verify:** `node --test --test-timeout=15000 test/card-server.test.mjs test/card-script.test.mjs test/buddy.test.mjs` with new tests: the 410 text after each of the four endings, and for a body still arriving at the deadline; the page shows the `closed` caption for a final 410 and for a Cancel that gets no answer. Commit, then break each place (server site 1, server site 2, caption, the page's own copy) and watch a test fail. Then `npm test`; `git grep -n "already used" -- src test` prints nothing.
**Must not:** change when a card ends, the status codes, `final: true`, or any other message; touch B-8; add a dependency.

---

### S-22 — Drop the mascot's name (decision R-4)

**PR:** one.
**Depends on:** nothing. Abhishek chose "Drop the name" on 2026-11-06 after the fresh R-4 check below.
**Blocks:** S-16 (its screenshots show the demo card's preview row, which names the penguin) and S-17.
**Research:** none. R-4 was re-checked on 2026-11-06 (evidence below).
**Model:** sonnet.
**Confidence:** 0.95 — one constant with three uses; the only test that mentions it is named below.
**Files:** `src/buddy.mjs`, `src/card-page.mjs`, `test/buddy.test.mjs`, `docs/prd/card-v2.md`, `docs/research.md`, `docs/steps.md`.
**Today:** `BUDDY_NAME = 'Pinguu'` in `src/buddy.mjs`; the demo card's preview row reads "Pinguu's poses:" and its group label "Preview Pinguu's poses". No other text a person sees names the penguin: not the README, the npm page, the skill or a real card. `test/buddy.test.mjs` ("only src/buddy.mjs spells the buddy's name") keeps the name in that one file.
**Change:**
- Remove `BUDDY_NAME`. The demo row says "The penguin's poses:" and its label "Preview the penguin's poses" (written out in `src/card-page.mjs`, still escaped by the same helper).
- The name test becomes a guard that the old name is gone: no `.mjs` file under `src/` spells "Pingu" (case-insensitive).
- `docs/prd/card-v2.md` (the playback list, "The buddy" section, decision D-2) says the penguin is unnamed since 2026-11-06 and why; `docs/research.md` R-4 gets the answer below and the status "decided 2026-11-06: no name".
**Acceptance:** WHEN someone opens the demo card THEN no text on it SHALL name the penguin, and `git grep -n -i pingu -- src README.md package.json skill` SHALL print nothing.
**Verify:** `node --test --test-timeout=15000 test/buddy.test.mjs test/card-server.test.mjs`, then `npm test`. Commit, then put "Pinguu" back in `src/card-page.mjs` and watch the guard fail. Look at the demo card (`node bin/keyprompt.mjs demo`) in light and dark.
**Must not:** change a pose, a caption or the look of the penguin; touch the footer (S-23); add a dependency.

**R-4 re-check, 2026-11-06 (not legal advice):**
- PINGU, US application 99410827, owner Joker, Inc. (Mattel's attorney), toys and games (class 28). Notice of allowance 12 May 2026; statement-of-use deadline **12 Nov 2026**. trademarkia.com/pingu-99410827, read 2026-11-06, live.
- Mattel opposes look-alike marks: it filed against HIJARBIE (Barbie) on 2026-09-01. ttabvue.uspto.gov/ttabvue/ttabvue-91310048-OPP-1.pdf, cached 2026-10-11. The earlier Pingu-specific one is PINU (TTAB 91303787, in R-4).
- Japan's patent office dismissed Joker's opposition to "pingu・pongu" on 2026-05-22, a compound word, so it says little about "Pinguu". blog.marks-iplaw.jp/2026/06/05/pingu-vs-pingu-pongu, cached 2026-08-02.
- Keenable searches for "Pinguu" trademark and Mattel action on 2026-11-06 found nothing new. Weak evidence: the USPTO's own search cannot be queried with the tools used here.
- Judgment: the name appears in one visible place and costs one line to drop, and the risk rises with popularity and with publication on npm, so it goes.

---

### S-23 — The card footer says only what is true (bugs B-9 and B-10)

**PR:** one.
**Depends on:** nothing. Abhishek chose the wording on 2026-11-06 ("Say only what is true").
**Blocks:** S-16 (a README screenshot of a real card must show a true footer) and S-17.
**Research:** none.
**Model:** sonnet.
**Confidence:** 0.9 — the wording is decided; each ending has a test, and the page was checked in a real browser.
**Files:** `src/card-page.mjs`, `src/card-script.mjs`, `docs/prd/card-v2.md`, `test/card-script.test.mjs`, `test/card-server.test.mjs`, `docs/steps.md`, `docs/bugs.md`.
**Today:** every real card ends with "Stored in your {store} · never shown to your agent"; with Remember unticked, "Held for this one command only · never shown to your agent". After Cancel, Later, a timeout or a closed card the footer still names the store (B-9), and "never shown to your agent" is a guarantee a command the agent writes can break (B-10, invariant 9).
**Change:**
- The footer's note is "Stored in your {store}" (a demo keeps "Demo · nothing is stored"); with Remember unticked, "Held for this one command only".
- `finish` hides the whole `<footer id="footer">` unless the card ended with a Save, a one-run Save or a demo's pretend save.
- `docs/prd/card-v2.md` gets "The footer" section with the exact texts.
**Acceptance:** WHEN a card ends in Cancel, Later, a timeout, "no longer active" or a final error THEN the page SHALL show no footer, and WHEN a card is open or ended with a Save THEN its footer SHALL read "Stored in your {store}" (or "Held for this one command only" with Remember unticked), and no card text SHALL say the agent never sees a key.
**Verify:** `node --test --test-timeout=15000 test/card-script.test.mjs test/card-server.test.mjs`, then `npm test`. Commit, then break each guard and watch its test fail. A scratch card in Chrome, light and dark: open, untick Remember, Cancel, Later, Save.
**Must not:** change when a card ends, a caption, the receipt, the clock or any server answer; touch B-8 or B-11; add a dependency.

---

### S-24 — `run --no-redact` works only when the output goes straight to a terminal (bug B-11)

**PR:** one.
**Depends on:** nothing. Abhishek chose "Terminal only" on 2026-11-06 from four options: terminal only, a card that asks each time, remove the flag, keep it as documented.
**Blocks:** S-17 (B-11 was to be decided before the npm publish).
**Research:** lookup (done):
- Claude Code's Bash tool gives a command no terminal: `[ -t 1 ]` is false and `process.stdout.isTTY` is undefined (run in Claude Code on macOS, 2026-11-06).
- 1Password's `op run --no-masking` turns masking off with no such check; its docs show it printing a secret (https://www.1password.dev/cli/reference/commands/run, read 2026-11-06, live).
- On macOS, `script -q /dev/null COMMAND` gives COMMAND a terminal (stdout and stderr both TTYs) and passes its exit code through (run here, 2026-11-06). So an agent can get past this check on purpose.

**Model:** sonnet (opus laid out the decision).
**Confidence:** 0.9 — `isTTY` is the same check `src/browser.mjs` already trusts before printing the card link; the refusal has a test on every OS; the terminal path is checked by hand with `script` on macOS, not by a test.
**Files:** `src/cli.mjs`, `test/cli.test.mjs`, `README.md`, `skill/SKILL.md`, `SECURITY.md`, `CHANGELOG.md`, `docs/prd/card-v2.md`, `docs/bugs.md`, `docs/steps.md`, `.claude/CLAUDE.md`.
**Today:** `run --no-redact` hands the command keyprompt's own stdout and stderr, whatever they are. An agent can type `keyprompt run NAME --no-redact -- printenv NAME` and the saved key lands in the chat (B-11, reproduced in S-15). The option exists for full-screen programs, which need a terminal; an agent's shell tool such as Claude Code's has none, so there the option can only leak.
**Change:**
- `run` with `--no-redact` checks that keyprompt's stdout and stderr are both a terminal. If either is not, it stops with exit 2: "--no-redact works only when keyprompt's output goes straight to a terminal, and here it does not. Run the command again without --no-redact; masking stays on." The check runs after the usage checks and before the store is read or a card opens.
- The check is an exported function, `outputIsTerminal(stdout, stderr)`, so a test can hand it fake streams. No environment variable or option skips it: anything that could, an agent could set.
- The words follow: `HELP`, the README (options line, exit code 2), the skill (agents: don't use it), `SECURITY.md` (the `--no-redact` limit, with what it does not stop), `CHANGELOG.md` (0.2.0, Changed), the PRD's command line and decision D-6, and invariant 3 in `.claude/CLAUDE.md`, which now names this one exception.

**Acceptance:** WHEN `keyprompt run NAME --no-redact -- COMMAND` runs with its stdout or stderr not a terminal THEN it SHALL exit 2 with that message, without reading the store, opening a card or starting COMMAND; and WHEN both are a terminal THEN it SHALL behave as before.
**Verify:** `node --test --test-timeout=15000 test/cli.test.mjs` with a new test: `outputIsTerminal` with fake streams (both, only stdout, only stderr, neither), and `run NAME --no-redact -- COMMAND` from a pipe exits 2 with the message, opens no card and starts nothing. The opt-in card test no longer tries `--no-redact` from a pipe (`test/card-server.test.mjs` already covers a card that does not mask). Commit, then break the check (removed, `||` for `&&`, stderr ignored) and watch the new test fail. By hand on macOS with a throwaway Keychain item: from a pipe, exit 2; inside `script -q /dev/null`, the value prints with `--no-redact` and is masked without it. Then `npm test`.
**Must not:** change masking itself, `run` without `--no-redact`, or any card; add a way to skip the check; add a dependency.

### S-25 — Masking finds a key's base64 inside longer base64 (bug B-12)

**PR:** one.
**Depends on:** nothing. Abhishek chose "Shifted pieces" on 2026-11-06 from three options: shifted pieces, decode and check, leave it as documented.
**Blocks:** nothing.
**Research:** lookup (done):
- GitHub Actions masks each secret's base64 also with its first 1 and 2 bytes dropped (Base64StringEscapeShift1 and Base64StringEscapeShift2), with a comment naming `base64(user:password)` as the reason, and switches them on for every secret (lines 103-105 of src/Runner.Common/HostContext.cs). Source: actions/runner at cf65f3e, src/Sdk/DTLogging/Logging/ValueEncoders.cs, read with `gh api`, live, 2026-11-06. Dropping whole bytes leaves up to 2 of them (16 bits) visible; S-25 keeps every character made only of the value's bits, which leaves at most 8 bits.
- Secret scanners decode instead: trufflehog decodes every run of 20 or more base64 characters (pkg/decoders/base64.go at f8221ca), gitleaks every run of 16 or more (detect/codec/encodings.go and base64.go at 5f6ec56), and both then search the decoded text. Read with `gh api`, live, 2026-11-06. For a command's output as it streams, that means holding back every word of letters and digits until it ends, which is why it was not chosen.

**Model:** opus — the masking boundary (B-12).
**Confidence:** 0.9 — a test checks exactly which characters stay in 45 cases (every start and end place in a 3-byte group); the real `curl -v -u` line was run on macOS; the 8-bit bound is arithmetic (6-bit characters over 8-bit bytes).
**Files:** `src/redact.mjs`, `test/redact.test.mjs`, `SECURITY.md`, `README.md`, `skill/SKILL.md`, `CHANGELOG.md`, `docs/prd/card-v2.md` (the comparison table), `docs/bugs.md`, `docs/steps.md`.
**Today:** `copiesOf` masks the value's whole base64. Base64 writes every 3 bytes as 4 characters, so when the text before the value is not a multiple of 3 bytes long (the `apiuser:` in `curl -v -u apiuser:KEY`), every character of the value's base64 changes and nothing is masked. Text after the value can break the match too, depending on the value's length.
**Change:**
- `base64Pieces(bytes)` in `src/redact.mjs`: for each start offset 0, 1 and 2, put that many zero bytes before the value, encode as base64 and as base64url, and keep only the characters whose 6 bits all come from the value: from character ⌈8·offset/6⌉ up to, not including, ⌊8·(offset + length)/6⌋.
- `copiesOf` adds those pieces for a value of 8 or more characters, so a piece is at least 10 characters long. Nothing else in the redactor changes: the same per-position scan, longest copy first, and as before only bytes that could still start a copy are held back.
- The character just before the label and the one just after it can mix the value's bits with the text around it, and they stay: at most 4 bits of the value's first byte and 4 of its last. `SECURITY.md`, the README, the skill and `CHANGELOG.md` say so.

**Acceptance:** WHEN a command started by `keyprompt run` prints the base64 or base64url of a value together with other text before or after it THEN every character made only of the value's bits SHALL be replaced with `[keyprompt:NAME]`.
**Verify:** `node --test --test-timeout=15000 test/redact.test.mjs` with new tests: values of 18, 19 and 20 characters with 5 texts before and 3 after, checking exactly which characters stay; the `curl -v -u apiuser:KEY` line split at every point; base64url at each offset. Commit, then break it (pieces removed, offset 0 only, offsets 0 and 1 only, base64url dropped, a mixed character kept at either end) and watch the new tests fail. By hand on macOS with a throwaway Keychain item: `curl -v -u apiuser:$NAME` through `run`, on main and on the branch. Then `KEYPROMPT_STORE_TEST=1 npm test`.
**Must not:** mask the text around the value; change any other encoded form or the scan; add a dependency.

### S-26 — A failed update of the list of names no longer fails a save that worked (bug B-3)

**PR:** one.
**Depends on:** nothing.
**Blocks:** nothing.
**Research:** none.
**Model:** sonnet.
**Confidence:** 0.9 — the bug was reproduced before the fix (the card said "Could not save" for a value that was in the Keychain); the fix has tests on every OS and a real-store test on the CLI; the end-to-end run by hand is macOS only.
**Files:** `src/cli.mjs`, `src/catalog.mjs` (only `catalogPath` is exported, so the line names the file from one place), `test/cli.test.mjs`, `CHANGELOG.md`, `docs/prd/card-v2.md`, `docs/bugs.md`, `docs/steps.md`.
**Today:** the card's Save runs `saveAll` (every value to the OS store) and then `recordSavedMany` (the names to `~/.keyprompt/catalog.json`). If the second fails with anything that is not a `KeypromptError` (a full disk, a folder that cannot be written, a `catalog.json` that is not JSON), the card server answers 422 "Could not save. Try again." for values that are saved, and the agent ends up told "without saving" (B-3).
**Change:**
- `saveAndRecord(store, values, reason)` in `src/cli.mjs`: `saveAll`, then `recordSavedMany` in a `try`. On a failure of the list it returns one line from `catalogNotUpdated(names, storeLabel, error)` and does not throw. A failure of `saveAll` still throws as before.
- `askWithCard` calls it from `onSubmit` and writes any returned line to stderr.
- The line: `keyprompt: Saved A in the macOS Keychain, but could not update the list of names (EACCES), so "keyprompt list" may not show it. The save itself worked. The list is <path>/catalog.json.` The code in brackets is there only when the error has a plain code (`/^[A-Z0-9_]{1,20}$/`); the error text is never repeated.
- `docs/prd/card-v2.md` says so under "Saving: all or nothing". `CHANGELOG.md` gets a Fixed entry.

**Acceptance:** WHEN every value was written to the OS store and the list of names cannot be read or written THEN the card SHALL answer Saved, `set` SHALL exit 0 with its usual report on stdout, and stderr SHALL carry one line saying the values are saved and the list was not updated.
**Verify:** `node --test --test-timeout=15000 test/cli.test.mjs` with new tests: the Map-store ones (a file where the folder should be; a `catalog.json` that is not JSON and is left as it was; a working list says nothing and a failing store still fails without touching the list; the code filter), and the opt-in one on the real CLI. Commit, then break `src/cli.mjs` (try removed, error swallowed, a line when fine, a store failure swallowed, any code repeated, the error text repeated, the path left out, the line never written, `askWithCard` back to the old calls) and watch the tests fail. Then `KEYPROMPT_STORE_TEST=1 npm test`.
**Must not:** change `delete` (B-13), the catalog's format or place, `saveAll`, the card server or the card page; repair or rewrite a corrupt catalog; add a dependency.

### S-27 — A failed update of the list of names no longer fails a delete that worked (bug B-13)

**PR:** one.
**Depends on:** S-26 (the line shares its code filter).
**Blocks:** nothing.
**Research:** none.
**Model:** sonnet.
**Confidence:** 0.9 — the bug was reproduced before the fix (`delete` exited 1 with a raw `ENOTDIR` for a value that was already gone); the fix has tests on every OS and a real-store test on the CLI; the end-to-end run by hand is macOS only.
**Files:** `src/cli.mjs`, `test/cli.test.mjs`, `CHANGELOG.md`, `docs/bugs.md`, `docs/steps.md`.
**Today:** `keyprompt delete NAME` runs `store.remove(name)` and then `recordRemoved(name)`. If the second throws (a `catalog.json` that is not JSON or cannot be read, a folder that cannot be written), `main` prints `keyprompt: unexpected error: …` with the raw error text and exits 1, although the value is already gone (B-13).
**Change:**
- `removeAndRecord(store, name)` in `src/cli.mjs`: `store.remove`, then `recordRemoved` in a `try`. On a failure of the list it returns `{ removed, note }` with one line from `catalogNotUpdatedAfterDelete(name, error)` and does not throw. A failure of `store.remove` still throws and the list is not touched.
- The `delete` command writes `note` to stderr, prints its usual stdout line and returns its usual code (0 when the value was deleted, 3 when it was not saved).
- The line: `keyprompt: Could not update the list of names (EACCES), so "keyprompt list" may still show NAME. The list is <path>/catalog.json.` It says nothing about the value, because the name may never have been saved. The code in brackets is there only when the error has a plain code (`/^[A-Z0-9_]{1,20}$/`); the error text is never repeated.
- The "plain code only" filter moves out of `catalogNotUpdated` into one small `plainCode(error)` helper that both lines use. S-26's line does not change.

**Acceptance:** WHEN the store has removed the value (or had none) and the list of names cannot be read or written THEN `delete` SHALL exit 0 (or 3 for a name that was not saved) with its usual stdout line, and stderr SHALL carry one line saying the list of names was not updated.
**Verify:** `node --test --test-timeout=15000 test/cli.test.mjs` with new tests: the Map-store ones (a folder where `catalog.json` should be; a `catalog.json` that is not JSON, for a saved and a never-saved name, left as it was; a working list says nothing and loses the name, and a failing store still fails and leaves the list alone; the code filter), and the opt-in one on the real CLI. Commit, then break `src/cli.mjs` (try removed, error swallowed, a line when fine, a store failure swallowed, the list touched before the store answers, any code repeated, the error text repeated, the path left out, the line never written, `delete` back to the old calls, the line claiming the delete worked, the exit code changed) and watch the tests fail. Then `KEYPROMPT_STORE_TEST=1 npm test`.
**Must not:** change what `delete` prints or returns when the list works, `recordRemoved`, the catalog's format or place, S-26's line; repair or rewrite a corrupt catalog; add a dependency.

### S-28 — On `run`, Save works with every box empty when every box is optional (bug B-4)

**PR:** one. Server, page, buddy, CLI and docs go together: a server that accepts the empty Save without the page would show "Saved" for nothing, and the old docs lines would be false the moment it merges (invariant 9).
**Depends on:** Abhishek's decision on B-4, given 2026-11-07 ("Run without it", D-7 in the PRD).
**Blocks:** nothing.
**Research:** none.
**Model:** opus — it changes a card server endpoint.
**Confidence:** 0.85 — reproduced before the fix (the card answered 400 and only Cancel ended it); tested at every layer, end to end on the real CLI, and by hand in Chrome in light and dark with Remember ticked and unticked. The new pose is the plain one (no new drawing), which is Abhishek's to judge.
**Files:** `src/card-server.mjs`, `src/cli.mjs`, `src/card-script.mjs`, `src/buddy.mjs`, `test/card-server.test.mjs`, `test/card-script.test.mjs`, `test/buddy.test.mjs`, `test/cli.test.mjs`, `docs/prd/card-v2.md`, `README.md`, `skill/SKILL.md`, `CHANGELOG.md`, `docs/bugs.md`, `docs/steps.md`.
**Today:** `keyprompt run API_KEY,ORG_ID:optional -- COMMAND` with `API_KEY` saved opens a card with only the optional `ORG_ID` box (a card shows only the names not saved yet). Save with it empty answers "Paste at least one value." (`readValues` in `src/card-server.mjs`), so the only way off the card is Cancel (exit 4): the command never starts, and the next run opens the same card again.
**Change:**
- `CardRequest.allowEmpty` in `src/card-server.mjs`. With it, `readValues` lets a submit with no values through. A required box is checked first, so this happens only when every box is optional (or already saved). Such a submit answers `200 { remembered: false, receipt }` (every line "Left empty"), ends the card with no values, and never calls `onSubmit`: nothing reaches the store or the list of names.
- `run` passes `allowEmpty: true` through `askWithCard`. `set` and `demo` do not, so an empty `set` card still answers 400.
- The agent's line after a `run` card moves into `runCardLine(fields, answer, storeLabel)` in `src/cli.mjs`. With no values: `keyprompt: ORG_ID was left empty on the card, so keyprompt gives the command no value for it.` (several: "A and B were … for them"). It does not say "not set": `run` copies the agent's own environment, so a variable already set there stays set. With values the line is what it was.
- The page (`src/card-script.mjs`): when every box is empty (trimmed, as the server trims) Save does not show the key going into the vault and does not wait for that trip. On a 200 it shows the receipt and ends with the title "Left empty" and the mood `skipped`, with no masking sentence (nothing from this card goes to the command) and no footer (B-9: it would name a store the key never reached).
- The mood `skipped` in `src/buddy.mjs`, caption "Nothing was saved. The command gets no value from this card." Its pose is the plain one: the penguin by the shut vault, holding nothing, still.
- Docs: the PRD (D-7; A5; the command-line, protocol, receipt and footer lines; the buddy table, now 12 rows), the README and skill hint tables (the skill told agents never to mark every name `:optional`), and `--help`. The PRD line that an empty optional name is "simply absent from the command's environment" is corrected where it was made.

**Acceptance:** WHEN `run` opens a card whose boxes are all optional and the person presses Save with every box empty THEN the card SHALL end with the title "Left empty" and the `skipped` caption, nothing SHALL be saved or listed, stderr SHALL carry one line naming those names as left empty, and `run` SHALL carry on to the command, which gets no value for them from keyprompt; WHEN the same happens on a `set` card THEN it SHALL still answer "Paste at least one value."
**Verify:** `KEYPROMPT_STORE_TEST=1 npm test` with the new tests: `test/card-server.test.mjs` (an allowed empty submit ends with no values and never calls the store; a required box is still refused), `test/card-script.test.mjs` (no trip into the vault, the ending with Remember ticked and unticked, and a refused empty Save), `test/buddy.test.mjs` (12 moods), `test/cli.test.mjs` (`runCardLine`, and the opt-in end-to-end run with a fake browser, which also checks `set` still refuses). Commit, then break each guard and watch a test fail. Then the card by hand in Chrome, light and dark.
**Must not:** let `set` or `demo` end with no values; call `onSubmit`, the store or the list of names for an empty submit; let a required box stay empty; change what a Save that gave values says or does; change the Save button's label (B-14); add a dependency.

---

### S-29 — Release 0.2.1 (owner step)

**PR:** one (version bump, dated CHANGELOG, this entry). The tag and the GitHub release follow the merge, as in S-17.
**Depends on:** S-28 done (PR #31), CI green on the PR head, **Abhishek's explicit go** for the publish (public and permanent), his npm login, and a Touch ID approval.
**Blocks:** nothing.
**Research:** lookup · npm's state is read live right before the publish (`npm view keyprompt dist-tags`, `npm whoami`); the publish route is the one S-17 found.
**Model:** sonnet.
**Confidence:** 0.85 — the route worked once (S-17), the package contents are checked by a dry run, and only `package.json`, `package-lock.json`, `CHANGELOG.md` and this register change. What can still go wrong is on npm's side (a login that expired, a 2FA prompt).
**Files:** `package.json`, `package-lock.json`, `CHANGELOG.md`, `docs/steps.md`.
**Today:** `main` (f8a1c31) carries S-18, S-19, S-25, S-26, S-27 and S-28, but npm's `latest` is 0.2.0 (`npm view keyprompt version`, 2026-11-07), so `npx -y keyprompt` still gives the version without them.
**Change:** `npm version 0.2.1 --no-git-tag-version` (both files say 0.2.1). The CHANGELOG's "Unreleased" heading becomes "0.2.1 — 2026-11-07" with one lead sentence that matches the bullets under it. Then: `npm pack --dry-run` and a read of its file list; a PR; CI; Abhishek's go; the publish from the PR head CI tested (the route S-17 learned: `npm login --auth-type=web`, then `printf '\n' | script -q /dev/null npm publish --access public --auth-type=web`, approved with Touch ID); this row gets what npm answered. After the merge: tag `v0.2.1` on the squash commit once `npm pack` there gives the same shasum, and a GitHub release.
**Acceptance:** WHEN someone runs `npx -y keyprompt --version` on a clean machine THEN it SHALL print 0.2.1.
**Verify:** that command in an empty folder with an empty npm cache; `npm view keyprompt dist-tags` says `latest` is 0.2.1; `npm test` (the CHANGELOG test wants a section for the version in `package.json`).
**Must not:** publish without the go or with CI red; publish files outside `package.json` `files`; touch any file under `src/`, `bin/`, `skill/` or `test/`; add a dependency; type or ask for a password or a 2FA code.

---

### S-30 — The Save button says plain "Save" when any box is optional (bug B-14)

**PR:** one. The code, its tests, the PRD sketch and the CHANGELOG go together: the sketch and the changelog would be false the moment the label changes (invariant 9).
**Depends on:** Abhishek's choice of wording for B-14, given 2026-11-07 ("Plain 'Save' if any box optional", D-8 in the PRD).
**Blocks:** B-15 (the README's demo pictures are retaken after S-31, so once).
**Research:** none.
**Model:** sonnet — one line in a page renderer and its tests.
**Confidence:** 0.9 — the rule is tested in three cases, broken three ways, and looked at in a real browser (headless Chromium) in both themes; the wording is Abhishek's call.
**Files:** `src/card-page.mjs`, `test/card-server.test.mjs`, `docs/prd/card-v2.md`, `CHANGELOG.md`, `docs/bugs.md`, `docs/steps.md`.
**Today:** `renderCard` says "Save all N" whenever a card has several boxes, counted by boxes and not by how many will be filled, so a card with an optional box left empty saves fewer than the button says. A lone box says "Save securely" even when, on `run`, it may be left empty.
**Change:** `renderCard` works out `mayLeaveEmpty = fields.some((f) => f.optional)`. The label is "Save" when `mayLeaveEmpty`, otherwise "Save all N" (several boxes), otherwise "Save securely" (one box). "Replace value(s)" is unchanged. PRD: the sketch shows `[Save]`, one line states the rule, and D-8 records the choice. CHANGELOG: a new "Unreleased" section holds the fix.
**Acceptance:** WHEN a card has at least one optional box THEN its button SHALL read "Save"; WHEN every box on a card must be filled THEN it SHALL read "Save all N" for several boxes and "Save securely" for one.
**Verify:** `KEYPROMPT_STORE_TEST=1 npm test` (151 of 151), including the changed multi-field test and the new label test in `test/card-server.test.mjs`. Commit, then break the label line three ways and watch a test fail each time. Then `keyprompt demo` in a browser, light and dark.
**Must not:** change a Replace label, the "Use for this run" label, the card script or the server; add a count that moves as the person types; add a dependency.

---

### S-31 — With Remember unticked, the penguin holds an envelope and the vault stays shut (bug B-8)

**PR:** one. The mood, the script that picks it, the PRD tables and the tests go together: the buddy table test reads the PRD, and the captions are pinned to it.
**Depends on:** Abhishek's choice of picture for B-8, given 2026-11-07 ("New 'handing' pose", D-9 in the PRD).
**Blocks:** B-15 (the README's demo pictures are retaken after this, so once).
**Research:** none.
**Model:** sonnet — a mood that reuses drawn parts, one line in the card script, and tests.
**Confidence:** 0.9 — tested, broken seven ways, and seen in a real browser (headless Chromium) on the demo preview and on a real `run` card; how the pose looks is Abhishek's call.
**Files:** `src/buddy.mjs`, `src/card-script.mjs`, `test/buddy.test.mjs`, `test/card-script.test.mjs`, `docs/prd/card-v2.md`, `CHANGELOG.md`, `docs/bugs.md`, `docs/steps.md`.
**Today:** Save with "Remember on this computer" unticked sets the mood `stashing`: the vault door opens and a key travels into it for 600 ms, and the page waits for that trip. The value goes to one command and nothing is stored, so the picture shows a save that does not happen.
**Change:** add the mood `handing` after `stashing` in `MOODS`, caption "Handing it over…". In the SVG it shows the envelope and the extended wing and hides the other wing, like `one-run`, and keeps the door shut (it is not in the `door-open` or `key` lists); its eyes look at the envelope. No keyframes. In the script, `handing` is true when the Remember box exists and is unticked; Save then sets `handing` instead of `stashing` and does not wait for the trip. Remove the one-run `stashing` caption from `CAPTION_VARIANTS` and its row from the PRD's replacement table; add the `handing` row to the buddy table; record D-9; add the CHANGELOG bullet.
**Acceptance:** WHEN a person presses Save with "Remember on this computer" unticked THEN the card SHALL show the penguin holding an envelope with the vault shut and the caption "Handing it over…", and SHALL end at once on success; WHEN Remember is ticked or not offered THEN it SHALL show the key going into the vault as before.
**Verify:** `KEYPROMPT_STORE_TEST=1 npm test` (153 of 153), including the new tests in `test/buddy.test.mjs` and `test/card-script.test.mjs`. Commit, then break the guards and watch a test fail each time. Then `keyprompt demo` (the `handing` pose button) in light and dark, and a real `keyprompt run NAME -- echo ok` card with the request slowed.
**Must not:** change the `stashing`, `locked` or `one-run` poses or captions, the receipt, the footer, the server, or what is sent to it; add motion or a new drawing; add a dependency.

---

### S-32 — Retake the README's two demo pictures so they match the card (bug B-15)

**PR:** one, with two commits: the new pictures first, then the README links and the test, because a link cannot point at a commit that does not exist yet.
**Depends on:** S-30 and S-31 merged (they are), so the pictures are taken once.
**Blocks:** nothing; best done before the next release.
**Research:** lookup — whether GitHub keeps a pull request's commits after its branch is deleted, because the pin is a commit on the PR's branch. Two secondary sources say yes: medium confidence. No R-flag opened: a raw link by SHA either loads or it does not, and if it stops, the fix is one docs commit.
**Model:** sonnet — a screenshot, two links and one test.
**Confidence:** 0.9 — the pictures were seen and match the card, and the new test is broken three ways; how the pictures look is Abhishek's call, and the pin's durability is medium.
**Files:** `docs/demo-card.png`, `docs/demo-finished.png`, `README.md`, `test/cli.test.mjs`, `docs/bugs.md`, `docs/steps.md`.
**Today:** both pictures are pinned to e24f5ea and show the card before S-30 and S-31: the button "Save all 3" and 11 poses in the pose row. Their descriptions say "Save all 3". The card says "Save" and has 13 poses.
**Change:** run the real `keyprompt demo` (headless Chromium, light, 560 px wide at 2x, with a `KEYPROMPT_HOME` that does not exist), fill the first two boxes with fake values and take the card picture; press Save and take the finished picture at 560 x 560. Commit the two pictures. Then point both README links at that commit and change the descriptions to "Save" and "pressing Save". Add one test that holds the descriptions to the demo card's real buttons.
**Acceptance:** WHEN a person opens the README THEN its two pictures SHALL show the card as `keyprompt demo` shows it now (the button "Save", 13 poses) and their descriptions SHALL name the buttons the demo card renders.
**Verify:** `KEYPROMPT_STORE_TEST=1 npm test` (154 of 154), including the new test in `test/cli.test.mjs`. Commit, then put "Save all 3" back in each description and change the card's label, and watch the new test fail each time. Fetch both raw links at the pinned commit and compare their SHA-256 with the local files. Look at both pictures.
**Must not:** change the card, its poses or its words; add a CHANGELOG line (the pictures are not in the program); add a dependency; fill the card with anything but fake values.

---

### S-33 — Pin the README's demo pictures to a commit on main (bug B-16)

**PR:** one, with two commits: the README links first, then the register (which carries this PR's number).
**Depends on:** S-32 merged (it is). Abhishek's choice, given 2026-11-07: repoint first, release next.
**Blocks:** S-34 (release 0.2.2), because a published README cannot be edited.
**Research:** none · the facts are read live: the pin is not on main (git), and the new pin serves the same bytes (SHA-256 of both files, read 2026-11-07 04:25 IST).
**Model:** sonnet — two links and one comment.
**Confidence:** 0.95 — the new pin is on main and serves the same bytes; what is left is a force-push to main, which this repo does not do.
**Files:** `README.md`, `docs/bugs.md`, `docs/steps.md`.
**Today:** both picture links pin 5ae0db8, a commit on PR #35's branch and not on main (the repo squash-merges). The raw links load because GitHub keeps refs/pull/35/head, which two secondary sources say it does (medium confidence).
**Change:** both links point at 82deb12, the squash commit of S-32 on main, which holds the same two pictures. The comment above them says to merge a picture first and then pin to a commit on main.
**Acceptance:** WHEN a person opens the README, or the npm page of a version that ships this README, THEN its two pictures SHALL load from a commit that is in main's history and SHALL be the same files as `docs/demo-card.png` and `docs/demo-finished.png`.
**Verify:** `git merge-base --is-ancestor <pin> origin/main` says yes; `curl` both raw links at the pin and compare their SHA-256 with the local files; `KEYPROMPT_STORE_TEST=1 npm test` (154 of 154); `git grep -nE "console\.log|debugger" src/` prints nothing. The README link test still guards the shape (a pin cut to 39 characters fails it).
**Must not:** change a picture or a description; touch the version, the CHANGELOG, `package.json`, or any file under `src/`, `bin/`, `skill/` or `test/`; add a dependency.

---

### S-34 — Release 0.2.2 (owner step)

**PR:** one (version bump, dated CHANGELOG, this entry), with the register in its own commit. The tag and the GitHub release follow the merge, as in S-29.
**Depends on:** S-33 done (PR #36), CI green on the PR head, **Abhishek's explicit go** for the publish (public and permanent), his npm login, and a Touch ID approval.
**Blocks:** nothing.
**Research:** lookup · npm's state is read live right before the publish (`npm view keyprompt dist-tags`, `npm whoami`); the publish route is the one S-17 found and S-29 used again.
**Model:** sonnet.
**Confidence:** 0.9 — the route worked twice (S-17, S-29), the package contents are checked by a dry run, and only `package.json`, `package-lock.json`, `CHANGELOG.md` and this register change. What can still go wrong is on npm's side (a login that expired, a 2FA prompt).
**Files:** `package.json`, `package-lock.json`, `CHANGELOG.md`, `docs/steps.md`.
**Today:** `main` (99ac00f) carries S-30, S-31, S-32 and S-33, but npm's `latest` is 0.2.1 (`npm view keyprompt dist-tags`, 2026-11-07), so `npx -y keyprompt` still gives the version without them.
**Change:** `npm version 0.2.2 --no-git-tag-version` (both files say 0.2.2). The CHANGELOG's "Unreleased" heading becomes "0.2.2 — 2026-11-07" with one lead sentence that matches the two bullets under it. Then: `npm pack --dry-run` and a read of its file list; a PR; CI; Abhishek's go; the publish from the PR head CI tested (the route: `printf '\n' | script -q /dev/null npm publish --access public --auth-type=web`, approved with Touch ID); this row gets what npm answered. After the merge: tag `v0.2.2` on the squash commit once `npm pack` there gives the same shasum, and a GitHub release.
**Acceptance:** WHEN someone runs `npx -y keyprompt --version` on a clean machine THEN it SHALL print 0.2.2.
**Verify:** that command in an empty folder with an empty npm cache; `npm view keyprompt dist-tags` says `latest` is 0.2.2; `KEYPROMPT_STORE_TEST=1 npm test` (the CHANGELOG test wants a section for the version in `package.json`).
**Must not:** publish without the go or with CI red; publish files outside `package.json` `files`; touch any file under `src/`, `bin/`, `skill/` or `test/`, or the README; add a dependency; type or ask for a password or a 2FA code.

---

### S-35 — The S-29 row says its tag and release exist (bug B-17)

**PR:** one, with two commits: the row's sentence first, then the register (which carries this PR's number).
**Depends on:** S-34 done (PR #37). Abhishek's instruction, 2026-11-07: resolve everything open, then do the GitHub release.
**Blocks:** nothing.
**Research:** none · the facts are read live (the tag, the release, the pack shasum).
**Model:** sonnet — one sentence in a register row.
**Confidence:** 0.95 — every fact in the sentence was read from the system on 2026-11-07.
**Files:** `docs/steps.md`, `docs/bugs.md`.
**Today:** the S-29 row says its tag and GitHub release come after the merge and need Abhishek's go; both exist.
**Change:** the S-29 row's last sentence states the tag, the commit it is on, and the release. B-17 is logged. The S-33 row's note about the gap points here.
**Acceptance:** WHEN a person reads the S-29 row THEN it SHALL say that tag v0.2.1 and the GitHub release exist, and which commit the tag is on.
**Verify:** `git for-each-ref refs/tags/v0.2.1` (target 9705e21), `gh release view v0.2.1`, `npm pack --dry-run` at 9705e21 (shasum 5a5d29a6…, 27 files); `KEYPROMPT_STORE_TEST=1 npm test` (154 of 154).
**Must not:** touch any file under `src/`, `bin/`, `skill/` or `test/`, or `package.json`, the README or the CHANGELOG; rewrite the S-29 entry (the plan as written then stays).

---

### S-36 — Answer R-9: what keymask is

**PR:** one, with the research answer and PRD lines first and the register last (it carries this PR's number).
**Depends on:** S-35 done (PR #38). Abhishek's instruction, 2026-11-07: resolve everything open, then do the GitHub release.
**Blocks:** nothing.
**Research:** latest · live sources only: the npm registry, the published tarball, GitHub (R-9).
**Model:** sonnet — reading and writing down; no design call in it.
**Confidence:** 0.9 — facts from primary sources; how the form looks is not judged.
**Files:** `docs/research.md`, `docs/prd/card-v2.md`, `docs/steps.md`.
**Today:** R-9 is open at confidence 0.4 and the PRD calls keymask "unverified".
**Change:** R-9 gets a sourced Answer and the status "answered"; the PRD's two lines about keymask say what is known.
**Acceptance:** WHEN a person reads R-9 THEN it SHALL say what keymask is, how many fields its form takes, whether its source is public and when it was last published, each with where and when it was read.
**Verify:** `npm view @trevorbyrum/keymask versions` (five), `gh api repos/trevorbyrum/keymask` (404), the comment at the top of the tarball's dist/scrubber.js; `KEYPROMPT_STORE_TEST=1 npm test` (154 of 154).
**Must not:** run keymask's code; change the README, the CHANGELOG or any file under `src/`, `bin/`, `skill/` or `test/`; claim anything about how its form looks; start R-2 or R-6.

---

## v0.3 — the guard first, then hand-offs for agents (`docs/prd/v0-3.md`)

Order and cadence are Abhishek's (D-10, D-13): one PR, then stop. S-38 and S-39 each start with a grill on the open questions the PRD lists for them; a step whose confidence is under 0.7 is not ready and is not built.

### S-37 — Plan v0.3: the PRD, R-10 answered, steps S-38 to S-46

**PR:** one, docs only, with the register row in its own last commit (it carries this PR's number).
**Depends on:** S-36 done (PR #39). Abhishek's "lets build these" and his four answers (D-10 to D-13), 2026-11-07.
**Blocks:** S-38 to S-46.
**Research:** latest · R-10 read live from the Claude Code hooks reference (code.claude.com/docs/en/hooks, 2026-11-07); R-11, R-12 and R-13 opened.
**Model:** opus — what a security guard blocks, and how it fails, are design calls.
**Confidence:** 0.8 — the plan's claims were checked against the source and the live docs; three lookups stay open, each blocking only its own step.
**Files:** `docs/prd/v0-3.md` (new), `docs/research.md`, `docs/steps.md`, `docs/bugs.md`, `.claude/CLAUDE.md`.
**Today:** the register lists five ranked v0.3 candidates; there is no PRD and no step for any of them.
**Change:** a new PRD with acceptance sentences G1 to G4 and decisions D-10 to D-13; R-10 answered; R-11 to R-13 opened; steps S-38 to S-46; B-18 logged (found by this step's path check); the candidate list notes which step each item became.
**Acceptance:** WHEN a session with no memory of this conversation reads `docs/steps.md` THEN it SHALL find S-38 with every field filled, and each later step SHALL say what must happen before it can start.
**Verify:** every backticked path the branch adds exists (`[ -e ]` from the repo root); `KEYPROMPT_STORE_TEST=1 npm test` (154 of 154); `git diff --stat main` lists only the five files above.
**Must not:** change any file under `src/`, `bin/`, `skill/` or `test/`, the README, `SECURITY.md` or the CHANGELOG; edit `~/.claude/settings.json`; change a decision Abhishek made.

---

### S-38 — `keyprompt guard`: the check, and the two hook entry points

**PR:** one.
**Depends on:** S-37 done. The S-38 grill: Abhishek answers the two D-12 questions in `docs/prd/v0-3.md` (prompts: warn or block; environment dumps: keep or drop the warning). R-12 answered from primary sources, written into `docs/research.md` in this PR's first commit.
**Blocks:** S-39.
**Research:** lookup · R-12 (Linux `secret-tool search`, the Windows reads, the `tool_input` of the PowerShell and Monitor tools, and the key formats the prompt check knows, each from its provider's docs); read the hooks reference again live (R-10), because hooks change between Claude Code versions.
**Model:** opus — a security check where a miss and a false block both cost something.
**Confidence:** 0.75 — the hook's input and output were read live (R-10) and the macOS reads are known; Linux `search`, the Windows reads and the prompt behaviour wait on R-12 and the grill. Not ready until both are done.
**Files:** src/guard.mjs (new), `src/cli.mjs`, test/guard.test.mjs (new).
**Today:** no hook code exists (`git grep -n -i guard src/` finds only a comment in `src/card-server.mjs`). `SECURITY.md` says of the agent reading a saved key: "nothing stops it."
**Change:**
1. src/guard.mjs, pure functions with no I/O:
   - `checkCommand(command, savedNames)` returns `null`, or `{ reason }` for exactly the reads in the PRD's "What counts as a direct read". A read counts only when the store tool is run, not mentioned: its word stands where a command starts (the start of the text, or after `;`, `&&`, `||`, `|`, `$(`, a backtick or a newline, also behind `sudo`, `env NAME=value`, `command`, `exec` or `keyprompt run ... --`), and the quoted script after `bash -c`, `sh -c` or `zsh -c` is checked the same way. The reason says the command reads a keyprompt secret straight from the password store and tells the agent to use `keyprompt run NAME -- COMMAND`.
   - `checkPrompt(text)` returns `null`, or `{ kind }` (for example "an OpenAI key") for the formats R-12 lists. Never the text or any part of it.
   - `preToolUse(input, savedNames)` and `userPromptSubmit(input)` return the JSON object to print, or `null`. Their shape is R-10's: `hookSpecificOutput.permissionDecision: "deny"` with `permissionDecisionReason`; for a message, what the grill chose (warn: `systemMessage` and `hookSpecificOutput.additionalContext`; block: `decision: "block"`, `reason` and `hookSpecificOutput.suppressOriginalPrompt: true`). The words say "this message", never "you pasted".
2. `keyprompt guard pre-tool-use` and `keyprompt guard user-prompt-submit` in `src/cli.mjs`: read stdin (stop at 1 MB), parse the JSON, read the saved names with `readCatalog()` (names only; the store is never opened), print the result or nothing, exit 0. Input that is not valid hook JSON: one line on stderr, exit 1, which Claude Code shows as a hook error and lets through (R-10), so the person sees that the guard is not working. One HELP line: `keyprompt guard EVENT`, used by Claude Code hooks, reads the hook's JSON on stdin.
3. Test fixtures that look like keys are built from pieces at run time, so no key-shaped string sits in the repo (it would trip secret scanners, and is bad practice).
**Acceptance:** WHEN `keyprompt guard pre-tool-use` reads `{"tool_name":"Bash","tool_input":{"command":"security find-generic-password -s keyprompt -a OPENAI_API_KEY -w"}}` on stdin THEN it SHALL print a deny whose reason names `keyprompt run`; WHEN it reads the same with the command `git grep find-generic-password` THEN it SHALL print nothing and exit 0.
**Verify:** `node --test test/guard.test.mjs` with one table of commands. Refused: `-w`; `-g`; `-a` with a saved name and no `-s`; `dump-keychain -d`; after `&&`; inside `bash -c '...'`; behind `sudo`; inside `keyprompt run X -- ...`; `secret-tool lookup service keyprompt account X`; the Windows forms R-12 lists. Let through: `git grep find-generic-password`; `echo security find-generic-password -s keyprompt -w`; `git commit -m "..."` with those words; `security find-generic-password -s keyprompt -a X` with neither `-w` nor `-g`; `keyprompt run X -- node app.js`; `keyprompt has X`. Messages: each format R-12 lists, plus ordinary text with no false alarm. Break test (after the commit): remove the `-w` rule and watch exactly one test fail, then `git checkout -- src/guard.mjs`. Pipe test: `printf '%s' '<the JSON above>' | node bin/keyprompt.mjs guard pre-tool-use`, and `time` it (report the number). `KEYPROMPT_STORE_TEST=1 npm test`; CI on all three OSes.
**Must not:** read a value from the store; print, log or keep a message, a command or any part of a matched key; refuse anything outside the PRD's list; touch `~/.claude/settings.json` (S-39); change the README, `SECURITY.md` or `skill/SKILL.md` (S-40); add a dependency; make a network call.

---

### S-39 — `keyprompt install-guard` and `uninstall-guard`

**PR:** one.
**Depends on:** S-38 done. R-11 and R-13 answered from primary sources (this PR's first commit). The S-39 grill: the three S-39 questions in `docs/prd/v0-3.md` (confirming without a terminal; whether the guard refuses `uninstall-guard` when an agent runs it; `keyprompt status`).
**Blocks:** S-40.
**Research:** lookup · R-11 (where Claude Code reads its settings), R-13 (npx's cache path; what survives a Node version change).
**Model:** opus — it writes to the person's own Claude Code settings, and a broken file there breaks every session.
**Confidence:** 0.65 (low) — not ready: three grill questions and two lookups are open. About 0.8 once they are answered.
**Files:** src/install-guard.mjs (new), `src/cli.mjs`, test/install-guard.test.mjs (new).
**Today:** `keyprompt install-skill` writes one skill file under `~/.claude/skills/keyprompt`; nothing in keyprompt touches `~/.claude/settings.json`.
**Change:**
1. `install-guard`: find the settings file (R-11). Missing file: start from `{}`. Not valid JSON: say so, exit 1, leave it alone. Running from npx's cache (R-13): refuse and say to run `npm install -g keyprompt` first.
2. The two entries: under `hooks.PreToolUse`, `{"matcher": "Bash|PowerShell", "hooks": [{"type": "command", "command": <absolute path of this node>, "args": [<absolute path of bin/keyprompt.mjs>, "guard", "pre-tool-use"], "timeout": 10}]}`; under `hooks.UserPromptSubmit`, the same handler with `"user-prompt-submit"` and no matcher.
3. Print the file path and exactly those entries, ask as the grill decided, then write a temporary file next to it and rename it over the original. Entries already there from keyprompt (their `args` end with `bin/keyprompt.mjs`, `guard` and an event) are replaced, not added again, so a second run after a Node change updates the path.
4. `uninstall-guard`: remove only keyprompt's entries, and any matcher group or event array that this left empty. Everything else stays as it was.
**Acceptance:** G3 in `docs/prd/v0-3.md`.
**Verify:** `node --test test/install-guard.test.mjs`, every test with HOME (and USERPROFILE on Windows) set to a new temporary folder: no file; an empty file; a file with another PreToolUse Bash hook and other settings, which come back equal (`assert.deepEqual` on the parsed JSON without keyprompt's entries); invalid JSON, left byte for byte; two installs give one copy; install then uninstall gives back the original object. Break test: drop the "keep the other entries" merge and watch exactly one test fail. Then, with Abhishek's go (it uses his Claude Code account), one real run in a scratch folder that loads the guard from a scratch settings file and shows a direct read refused, never his own `~/.claude/settings.json`. `KEYPROMPT_STORE_TEST=1 npm test`; CI on all three OSes.
**Must not:** write the real `~/.claude/settings.json` in a test; write without the confirmation the grill chose; edit project settings files; change the README, `SECURITY.md` or `skill/SKILL.md` (S-40); add a dependency.

---

### S-40 — The guard's docs: README, `SECURITY.md`, the skill, the CHANGELOG

**PR:** one.
**Depends on:** S-39 done.
**Blocks:** S-46.
**Research:** none — the words come from the PRD's "Honest limits" and the real output of S-38 and S-39.
**Model:** sonnet.
**Confidence:** 0.85 — words only, and every claim has a test or a source behind it.
**Files:** `README.md`, `SECURITY.md`, `skill/SKILL.md`, `CHANGELOG.md`.
**Today:** `SECURITY.md`, "What it does not protect against", says of the agent: "keyprompt's skill tells it not to; nothing stops it." The README and the skill do not mention a guard.
**Change:** `SECURITY.md`: that bullet says that in Claude Code, after `keyprompt install-guard`, the obvious direct reads are refused; that the guard reads command text only, fails open and covers Claude Code only; and that anything else can still read the store. README: a short "Guard for Claude Code" section with both commands and the exact entries they add. Skill: when the guard refuses a command, use `keyprompt run`, and never try another way round it. CHANGELOG "Unreleased": the guard under Added.
**Acceptance:** WHEN a person reads `SECURITY.md` THEN the limit about the agent SHALL say what the guard refuses, that it fails open and that it covers Claude Code only, and no sentence in the README or `SECURITY.md` SHALL say that the agent cannot read a key.
**Verify:** `git grep -n "nothing stops it"` (gone, or followed by the Claude Code exception); `KEYPROMPT_STORE_TEST=1 npm test` (the README and CHANGELOG tests in `test/cli.test.mjs`).
**Must not:** claim more than the PRD's "Honest limits"; change any file under `src/`, `bin/` or `test/`.

---

### S-41 — `--json` results for agents

**PR:** one.
**Depends on:** S-40 done; scope recommended and accepted by "next" on 2026-11-07. **Blocks:** S-42.
**Research:** lookup done below R-5 in `docs/research.md` (live 2026-11-07).
**Model:** Codex in this session, as requested by "next"; no delegation.
**Confidence before:** 0.9 — existing output paths read; the chosen scope avoids child-process output mixing.
**Files:** `src/cli.mjs`, `test/cli.test.mjs`, this register, `docs/prd/v0-3.md`, `docs/research.md`.
**Today:** results and failures are sentences, so agents must parse them.
**Change:** implement the JSON contract in `docs/prd/v0-3.md`, including stable outcomes for errors and a names-only catalog warning. Keep the existing reports for text mode. Reject `run --json` before reading a store or starting a child. Handle parse errors in JSON mode too, without echoing invalid input. No changes to the card UI or store implementations.
**Acceptance:** J in `docs/prd/v0-3.md`.
**Verify:** `npm test`; CLI subprocess checks for real JSON, correct exit codes, one final result, mixed set outcomes, failures and warnings, no value leakage, flag parsing and unchanged text mode. After committing, add catalog metadata to the list result and see its names-only test fail, then restore the committed file. CI on all three OSes.
**Must not:** put a value or raw error into JSON; add a dependency; change plain-text output without the flag; implement S-42 or publish a release. README and agent-skill examples belong to a following docs step.

### S-47 — A `--json` failure says why, in keyprompt's own words (fixes B-19)

**PR:** one.
**Depends on:** S-41 done; D-18. **Blocks:** S-48, the `--json` docs (README and skill examples).
**Research:** none — every message is in this repo; the call sites that add text keyprompt did not write were found with `grep -n 'new KeypromptError(' src/` and read one by one.
**Model:** sonnet.
**Confidence:** 0.85 — the change is small and local; the one judgment is which messages hold text keyprompt did not write, and a test pins each one found.
**Files:** `src/errors.mjs`, `src/cli.mjs`, `src/names.mjs`, `src/save.mjs`, `src/store/linux.mjs`, `src/store/windows.mjs`, `test/cli.test.mjs`, `test/errors.test.mjs`, `test/save.test.mjs`.
**Today:** a JSON failure is `{"command","status","names","exitCode"}` and nothing more, and stderr stays empty, so the agent cannot see why (B-19).
**Change:** `KeypromptError` takes an optional `jsonMessage`: the message with anything keyprompt did not write left out. It defaults to the message. Set it where a message repeats outside text: `parseArgs` (an unknown option), `assertName` (an invalid name), `parseFields` (an unknown hint), the Linux and Windows stores (a helper's first error line, through one shared `helperError` in `src/errors.mjs`), and `saveAll` (which repeats a store's message). `jsonFailure` adds `message`: the error's `jsonMessage`, or for an error that is not a `KeypromptError` the fixed sentence in the PRD's "JSON results". Help says failures carry keyprompt's message.
**Acceptance:** J in `docs/prd/v0-3.md`: WHEN a `--json` command fails THEN its result SHALL carry a message, which SHALL equal the text-mode sentence when keyprompt wrote all of it, and SHALL NOT contain a typed argument, a store helper's output or an unexpected error's text.
**Verify:** `KEYPROMPT_STORE_TEST=1 npm test`. After committing, make `helperError` leave the helper's line in `jsonMessage` and see the JSON failure test fail; restore with `git checkout`.
**Must not:** change any text-mode output; change a status, an exit code or the shape S-41 merged, beyond the added `message`; put a value in any result.

### S-42 — `keyprompt setup`: ask for a project's missing names on one card

**PR:** one.
**Depends on:** S-41 and S-47 done (D-10's order); the S-42 grill, answered 2026-11-09 (D-19). **Blocks:** S-48.
**Research:** lookup, done at the grill. `.env.example` is the usual list of the names a project needs; dotenv-safe treats every name in it as required (unpkg.com/dotenv-safe@9.1.0/README.markdown, cached 2026-05-25); varlock's `.env.schema` treats an empty value as optional (varlock.dev/reference/root-decorators, cached 2026-04-25); env-drift flags real-looking keys in example files (github.com/tirthkparikh/env-drift, cached 2026-11-07), so setup ignores every value.
**Model:** opus in this session; sonnet could build it from the PRD's "Setup (S-42)".
**Confidence:** 0.8 — the four open questions are answered; the card, the save and the JSON result are reused from `set`. The new judgment is reading an example file: what counts as a name line, and the quoted values that run over several lines.
**Files:** src/setup.mjs (new), `src/cli.mjs`, `src/names.mjs` (exports `MAX_FIELDS`), test/setup.test.mjs (new), `test/cli.test.mjs`, `docs/prd/v0-3.md`, this register.
**Today:** an agent that clones a project must read its `.env.example` itself and call `keyprompt set` with the names, and `set` asks again for names that are already saved. `run` asks only for missing names, but only once a command is about to run.
**Change:** what the PRD's "Setup (S-42)" says. `src/setup.mjs` holds the pure parts: the template-name check, reading names from the file's text, and the text report. `src/cli.mjs` adds the `setup` verb, the `--from FILE` option (its value is skipped when `--json` is looked for, like `--reason`), `setup` in the `--json` commands, and help lines. A JSON failure's `names` become the card's names once a card opens.
**Acceptance:** F in `docs/prd/v0-3.md`.
**Verify:** `KEYPROMPT_STORE_TEST=1 npm test`. Unit: names from comments, `export`, spaces, CRLF, duplicates, lowercase and broken lines (line numbers only), and a quoted value over several lines whose inner lines look like `NAME=`; no value from the file appears in any result. The template check accepts `.env.example`, `.env.sample`, `.env.template`, `.env.schema`, `.env.dist`, `example.env`, `.env.local.example` and refuses `.env`, `.env.local`, `.env.production`, `secrets.env`, `.envrc`. CLI, with the fake store: nothing missing (no card, all skipped); `--from .env` refused with exit 2 before the store is read; no `.env.example`; `--from` with another command; `setup NAME`. With the fake browser (not on Windows): 14 missing and 1 saved, the card shows the first 12 in file order and not the saved one, Save with two values reports names, empty, skipped and remaining, in JSON and in text, with no value in any output; Later exits 6 with the card's names. Break test (after the commit): remove the template-name check from `readExampleNames` and watch exactly one test fail; restore with `git checkout`.
**Must not:** read `.env` or any file whose name does not say it is a template; show, return or store anything after `=` in the file; write into the project; open more than one card at a time; change the output of `set`, `run`, `has`, `list` or `delete`; change README, `skill/SKILL.md` or the CHANGELOG (S-48); add a dependency.

### S-48 — Docs for `--json` and `setup`: README, the skill, the CHANGELOG (outline)

**PR:** one.
**Depends on:** S-42 done. **Blocks:** S-46.
**Research:** none — the words come from the PRD's "JSON results (S-41)" and "Setup (S-42)", and the real output of both.
**Model:** sonnet.
**Confidence:** 0.8 — words only; every example must be real output.
**Files:** `README.md`, `skill/SKILL.md`, `CHANGELOG.md`.
**Change:** the README gets `--json` (the shape, statuses, one example result and one failure) and `setup` (what it reads, what it refuses, the 12-box limit, the report). The skill tells the agent to run `keyprompt setup` at the start of a project that has a `.env.example`, and that `--json` exists. CHANGELOG "Unreleased": both under Added.
**Acceptance:** WHEN an agent reads `skill/SKILL.md` THEN it SHALL find when to use `setup` and what `--json` returns, and every example output in the README SHALL be what the command prints today.
**Must not:** change any file under `src/`, `bin/` or `test/`; claim more than the PRD says.

### S-43 — A names-only activity log, and `keyprompt log`

**PR:** one.
**Depends on:** S-42 done (D-10's order); the S-43 grill, answered 2026-11-09 (D-20). **Blocks:** S-49.
**Research:** lookup, done at the grill. AgentSecrets writes a local file, ~/.agentsecrets/proxy.log, in JSONL with key names, agent, method, URL, status and duration, never a value (github.com/The-17/agentsecrets/blob/main/docs/PROXY.md, cached 2026-10-01). Infisical Agent Vault's session logs keep time, method, host, path, status and outcome, and leave out bodies, headers and query strings (infisical.com/platform/agent-vault, cached 2026-10-19).
**Model:** opus in this session; sonnet could build it from the PRD's "Activity log (S-43)".
**Confidence:** 0.8 — the grill settled what a line holds, which events, the default and the size; the code reuses the catalog's folder and the card's existing outcomes. The new judgment is where each event is caught so that no line can carry a value or an argument.
**Files:** src/activity.mjs (new), `src/cli.mjs`, test/activity.test.mjs (new), `test/cli.test.mjs`, `docs/prd/v0-3.md`, this register.
**Today:** nothing records when a name was saved, handed to which command or deleted; `keyprompt list` shows each name's last save date only.
**Change:** what the PRD's "Activity log (S-43)" says. `askWithCard` in `src/cli.mjs` writes the save line, or the Later, Cancel or timeout line, for `set`, `setup` and `run`; the `run` branch writes its line when the command ends; `delete` writes one when a value was removed. A new `log` verb (in the JSON commands, with a help line).
**Acceptance:** L in `docs/prd/v0-3.md`.
**Verify:** `KEYPROMPT_STORE_TEST=1 npm test`, and `ls ~/.keyprompt` before and after shows no new file. Unit: a program is kept by its own name only; the file keeps the newest 1,000; a log that cannot be written never throws, and a line keyprompt did not write is left out; the exact report text. CLI, with the fake store: `run` with an argument that looks like a secret and `delete` write one line each (program, never the argument), and `has`, `list`, a delete of an unsaved name and a run that gives no value write none; with the fake browser (not on Windows): save, `setup`'s save, Later, Cancel, and a run with Remember unticked. Break test (after the commit): make the `run` line keep the whole command line and watch exactly one test fail; restore with `git checkout`.
**Must not:** write a value, a reason, an environment, a command's arguments or its output (invariant 8); print anything when a line is written; change any command's output or exit code; add a dependency; change README, `skill/SKILL.md` or the CHANGELOG (S-49).

### S-49 — Docs for `keyprompt log`: README, the skill, the CHANGELOG (outline)

**PR:** one.
**Depends on:** S-43 done. **Blocks:** S-46.
**Research:** none — the words come from the PRD's "Activity log (S-43)" and the real output of `keyprompt log`.
**Model:** sonnet.
**Confidence:** 0.85 — words only; every example must be real output.
**Files:** `README.md`, `skill/SKILL.md`, `CHANGELOG.md`.
**Change:** the README's commands table gets `keyprompt log`; a short "Activity log" section says what a line holds and never holds, where the file is, the 1,000-line cap, that it is on and silent, and shows real `keyprompt log` output; the `--json` lists add `log` and its `entries`. The skill says `keyprompt log` shows what keyprompt did with each name. CHANGELOG "Unreleased": under Added.
**Acceptance:** WHEN a person reads the README THEN it SHALL say what the activity log records and that it never holds a value or a command's arguments, and every example output SHALL be what the command prints today.
**Must not:** change any file under `src/`, `bin/` or `test/`; claim more than the PRD says.

### S-44 — Research R-6: can `keyprompt mcp` open the card through MCP URL mode?

**Depends on:** S-43 done (D-10's order). **Blocks:** S-45.
**Research:** deep · R-6 (open, parked until now): the MCP spec's URL mode, which clients support it today, and what a server needs. Everything read live and cited; R-6's 2026-11-05 facts are read again, not reused.
**Model:** opus — a dependency question and a protocol design follow from it.
**Confidence:** 0.7 that R-6 asks the right questions; the answers are unknown.
**Files:** `docs/research.md`, `docs/steps.md` (S-45 filled in), `docs/prd/v0-3.md`.
**Acceptance:** WHEN S-44 is done THEN R-6 SHALL be answered with sources, and S-45 SHALL name the dependency choice Abhishek has to make.
**Must not:** write code; install or add an MCP SDK.

### S-45 — `keyprompt mcp`: a hand-written MCP server with two tools

**PR:** one.
**Depends on:** S-44 done (R-6); Abhishek chose option (b), "Tools only, by hand", then answered the S-45 grill (D-22, 2026-11-09). **Blocks:** S-50.
**Research:** lookup, done. The 2025-11-25 lifecycle and schema, and the 2026-07-28 stdio binding and versioning pages, saved live on 2026-11-09 by the S-44 research (modelcontextprotocol/modelcontextprotocol@222640c). A client that speaks both eras probes with `server/discover` and falls back to `initialize` on any error that is not a modern one.
**Model:** opus in this session. R-6 asked for a higher model before any build: this step was designed and reviewed by Opus.
**Confidence:** 0.8. The messages follow the spec, a scripted client following the spec's dual-era steps worked end to end, and the tools reuse `set` and `has`. Not yet seen with a real MCP client (the S-45 PR asks Abhishek's go for one real Claude Code check).
**Files:** src/mcp.mjs (new), `src/cli.mjs`, `src/activity.mjs` (the `mcp` command), test/mcp.test.mjs (new), `test/cli.test.mjs`, `docs/prd/v0-3.md`, this register.
**Today:** an MCP-only agent cannot ask for a key through keyprompt; it must run `keyprompt set` in a shell.
**Change:** what the PRD's "MCP server (S-45)" says. `set`'s card flow moved into `askToSet` and `setResult`, so `set` and `request_secret` share it and `set`'s output is unchanged.
**Acceptance:** M in `docs/prd/v0-3.md`.
**Verify:** `KEYPROMPT_STORE_TEST=1 npm test`, and `ls ~/.keyprompt` shows no new file. Unit (`test/mcp.test.mjs`): the discover probe gets -32601 and then the handshake, list, ping and a call work; version negotiation; text and `structuredContent` by version; unknown tool and method; parse errors that never repeat the line; no answer to notifications or client responses; a cancelled request is never answered. CLI: the real `keyprompt mcp` with the fake store and fake browser (not on Windows): every stdout line is JSON-RPC, `check_secrets` and `request_secret` give names only, a bad name is refused without being repeated, the save is logged as `mcp`, and `mcp EXTRA` is a usage error. Break test (after the commit): drop the "cancelled" check and watch exactly one test fail; restore with `git checkout`.
**Must not:** return a value or the card's URL through MCP (invariant 1); write anything but JSON-RPC to stdout; add a dependency (invariant 7); open more than one card at a time; change the output of `set` or any other command; change the README, `skill/SKILL.md` or the CHANGELOG (S-50).

### S-50 — Docs for `keyprompt mcp`: README, the skill, the CHANGELOG (outline)

**PR:** one.
**Depends on:** S-45 done. **Blocks:** S-46.
**Research:** lookup. Each client's way to add a stdio MCP server, read live from its own docs right before writing (Claude Code `claude mcp add`, VS Code's mcp.json, Cursor's mcp.json, Codex's config.toml), with URL and date.
**Model:** sonnet.
**Confidence:** 0.8. These are words only; the client lines must be checked live.
**Files:** `README.md`, `skill/SKILL.md`, `CHANGELOG.md`.
**Change:** the README gets a `keyprompt mcp` row and a short "MCP" section: the two tools, that neither returns a value, that a key is still used through `keyprompt run` in a shell, one line or block per client, and that `request_secret` waits up to 5 minutes (a client with a shorter tool timeout gives up first). The skill says that in an MCP client the tools do what `set` and `has` do. CHANGELOG "Unreleased": under Added.
**Acceptance:** WHEN a person reads the README THEN they SHALL find how to add `keyprompt mcp` to Claude Code, VS Code, Cursor and Codex, what the two tools do, and that no tool returns a value.
**Must not:** change any file under `src/`, `bin/` or `test/`; claim a client works without a source or a run.

### S-51 — `request_secret` and `check_secrets` refuse a list that names nothing (bug B-20)

**PR:** one. The first commit also logs B-20 to B-24 and steps S-51 to S-55, all found by the senior review of S-45 and S-43 (2026-11-09).
**Depends on:** nothing. **Blocks:** S-46.
**Research:** none. **Model:** sonnet.
**Senior review:** not required — no secret handling or access changes: the fix refuses earlier, before any store read or card, and the new test pins the result exactly.
**Confidence:** 0.95 — one missing check, reproduced by the reviewer.
**Files:** `src/cli.mjs`, test/b20-empty-fields.test.mjs (new).
**Locked tests:** `test/activity.test.mjs`, `test/buddy.test.mjs`, `test/card-script.test.mjs`, `test/card-server.test.mjs`, `test/catalog.test.mjs`, `test/cli.test.mjs`, `test/collect.test.mjs`, `test/errors.test.mjs`, `test/guard.test.mjs`, `test/install-guard.test.mjs`, `test/macos-parse.test.mjs`, `test/mcp.test.mjs`, `test/names.test.mjs`, `test/receipt.test.mjs`, `test/redact.test.mjs`, `test/run.test.mjs`, `test/save.test.mjs`, `test/setup.test.mjs`, `test/store.integration.test.mjs` (every test file on main at 5ff17c7; new tests go in a new file).
**Today:** `request_secret` with `fields: [" "]` opens a card with no boxes titled "Replace secret"; `check_secrets` with `names: [","]` answers `saved` naming nothing.
**Change:** `askToSet` throws a usage error (exit 2) when the parsed fields are empty, and `check_secrets` does the same for names, each with a message that names the argument and does not repeat it.
**Acceptance:** WHEN an MCP client calls `request_secret` with fields that parse to no name THEN keyprompt SHALL answer `invalid_usage` with `isError: true` and SHALL NOT open a card or write a log line; WHEN `check_secrets` gets names that parse to none THEN it SHALL answer `invalid_usage`.
**Verify:** the new test fails on its own commit and passes after the fix; `KEYPROMPT_STORE_TEST=1 npm test`; `git diff --name-only main -- test/` lists only the new file.
**Must not:** edit a locked test; change `set`'s output.

### S-52 — Cancelling `request_secret`, or closing stdin, closes the card (bug B-21)

**PR:** one.
**Depends on:** S-51 merged (same file). **Blocks:** S-46, S-55.
**Research:** none. **Model:** opus — the card server is security-sensitive (invariant 4).
**Senior review:** required — it changes the card server's lifecycle (how a card that collects a secret ends); Opus in a fresh session reads the PR before merge.
**Confidence:** 0.8 — the abort path is new code in the card server.
**Files:** `src/card-server.mjs`, `src/mcp.mjs`, `src/cli.mjs`, `src/activity.mjs` (the `withdrawn` event), `docs/prd/v0-3.md`, test/b21-cancel-closes-card.test.mjs (new). Found while building: the log's "The person cancelled" would be false for a client's cancel, so a new event says who did it; the README's event list follows in S-55.
**Locked tests:** the same list as S-51.
**Today:** a cancelled `request_secret` keeps its card open and the one-card lock for up to 5 minutes; an open card keeps `keyprompt mcp` alive after stdin closes.
**Change:** `requestSecretWithCard` takes an optional `signal` (an AbortSignal). On abort it ends the card the way Cancel does: no submit is accepted after that, the server closes, and the promise rejects with exit code 4 and a message that the client cancelled. A submit already being saved finishes first, as the deadline already does. `serveMcp` keeps one AbortController per in-flight `tools/call`, aborts it on `notifications/cancelled` for that id, and aborts all of them when the input ends. `mcpTools().request_secret` passes the signal through `askToSet` and `askWithCard`.
**Acceptance:** WHEN a client cancels an open `request_secret` THEN the card SHALL close, the one-card lock SHALL be released so the next `request_secret` opens a new card, and no answer SHALL be sent for the cancelled id; WHEN stdin closes while a card is open THEN `keyprompt mcp` SHALL exit within a few seconds.
**Verify:** the new test fails on its own commit and passes after the fix; `KEYPROMPT_STORE_TEST=1 npm test`; the card-server tests unchanged.
**Must not:** edit a locked test; weaken any card-server check (token, Host, Origin, size, one submit, deadline); return a value.

### S-53 — `keyprompt mcp` keeps the protocol promises it makes (bug B-22)

**PR:** one.
**Depends on:** S-52 merged (same file). **Blocks:** S-46.
**Research:** none. **Model:** sonnet.
**Senior review:** not required — protocol framing only, no secret path; each rule gets an exact test.
**Confidence:** 0.85.
**Files:** `src/mcp.mjs`, test/b22-mcp-protocol.test.mjs (new), `docs/prd/v0-3.md`.
**Locked tests:** the same list as S-51.
**Today:** a 2025-03-26 batch gets -32600; a line with no newline grows in memory without limit; the cancelled-id set never shrinks.
**Change:** (1) When the client negotiated 2025-03-26, an array is a batch: each element is handled, and the answers go back as one array (none when every element was a notification; an empty array is one -32600). Other versions keep refusing arrays. (2) Read stdin in chunks: once a line passes 1 MB without a newline, drop it up to the next newline and answer one -32600 "Message too long." (3) Forget a cancelled id once its request has ended. `tools/call` before `initialize` stays answered (reason in B-22). Found while writing the test: a cancel for an id that is not in flight is kept forever and silences a later request that reuses that id; (3) fixes that too, because a cancel now counts only for a request in flight.
**Acceptance:** WHEN a 2025-03-26 client sends a batch THEN each request SHALL be answered in one array; WHEN a client sends more than 1 MB without a newline THEN the server SHALL not hold more than about 1 MB of it and SHALL answer "Message too long." once.
**Verify:** the new test fails on its own commit and passes after the fix; `KEYPROMPT_STORE_TEST=1 npm test`.
**Must not:** edit a locked test; change any answer the S-45 tests pin.

### S-54 — The activity log keeps lines under parallel writers, prints no control characters, and removes its temp file when the rename fails (bug B-23)

**PR:** one.
**Depends on:** S-51 merged (branch order only). **Blocks:** S-46, S-55.
**Research:** none. **Model:** sonnet.
**Senior review:** required — it changes how stored data is written (a lock file around the log's append and trim).
**Confidence:** 0.8 — file locking across processes and operating systems.
**Files:** `src/activity.mjs`, test/b23-activity-log.test.mjs (new), `docs/prd/v0-3.md`.
**Locked tests:** the same list as S-51.
**Today:** 20 parallel writers on a full log lose about 9 lines; `keyprompt log` prints raw escape codes from a folder name; a failed rename leaves a temp file.
**Change:** (1) Writers take turns through `activity.jsonl.lock`, made with an exclusive create; a lock older than 10 seconds is taken as left over from a crashed process and removed; a writer that cannot get the lock within about 2 seconds writes nothing (the action itself still succeeds). *Changed while building (the PRD has the result):* every writer appends its line and only the trim takes turns, so a busy lock skips the trim, not the line; the lock holds a token; the remaining limits are in the PRD. (2) `activityReport` replaces control characters (C0, DEL, C1) and bidirectional-text marks in `folder` and `program` with `?`. (3) The temp file is removed when the rename fails. The PRD's "can lose one line" becomes what is true.
**Acceptance:** WHEN 20 keyprompt processes write to a full log at once THEN all 20 lines SHALL be in it and it SHALL hold 1,000 lines; WHEN a folder name holds control characters THEN `keyprompt log` SHALL print none of them.
**Verify:** the new test fails on its own commit and passes after the fix; `KEYPROMPT_STORE_TEST=1 npm test`.
**Must not:** edit a locked test; make logging able to fail or slow a command beyond about 2 seconds; write a value.

### S-55 — `SECURITY.md` states the limits of the activity log and `keyprompt mcp` (bug B-24)

**PR:** one.
**Depends on:** S-52 and S-54 merged. **Blocks:** S-46.
**Research:** none. **Model:** sonnet.
**Senior review:** not required — words only, each checked against the merged code.
**Confidence:** 0.9.
**Files:** `SECURITY.md`, `README.md` (if a sentence there claims more than the code), `CHANGELOG.md`, test/b24-security-limits.test.mjs (new). The bug loop (mystandard v3, Abhishek's standard as of 2026-11-09) asks for a failing test first, so this docs step adds one that checks each limit is stated; "Must not" below was written before that rule and was loosened in the S-55 PR itself, which the PR says openly (flagged by its `/code-review`).
**Locked tests:** the same list as S-51.
**Today:** `SECURITY.md` does not mention either feature.
**Change:** in the README's activity log section, add `withdrawn` to the list of events (S-52). Add to "What it does not protect against": the log is not tamper-proof and its folders can name a client; a `run` line is written when the command ends, so a killed keyprompt leaves none; the MCP card's "who is asking" is the client's own claim; MCP tools still need `keyprompt run` to use a key.
**Acceptance:** WHEN a person reads `SECURITY.md` THEN they SHALL find each of those four limits.
**Verify:** `grep -n` for each limit in `SECURITY.md`; `KEYPROMPT_STORE_TEST=1 npm test`.
**Must not:** change any file under `src/` or `bin/`, or any existing test.

### S-46 — Release 0.3.0 (owner step)

**Depends on:** the steps Abhishek chooses to ship (at least S-38 to S-40), CI green, and **Abhishek's explicit go** for the publish, his npm login and a Touch ID approval. He may choose to release after S-40 with only the guard; then this step moves up and a later release takes the rest.
**Research:** lookup · npm's state read live right before the publish, as in S-34.
**Model:** sonnet.
**Confidence:** 0.85 — the publish route worked three times (S-17, S-29, S-34).
**Files:** `package.json`, `package-lock.json`, `CHANGELOG.md`, `docs/steps.md`.
**Acceptance:** WHEN someone runs `npx -y keyprompt --version` on a clean machine THEN it SHALL print 0.3.0.
**Must not:** publish without the go or with CI red; tag or create the GitHub release without his go; type or ask for a password or a 2FA code.

### S-56 — Feature-end audit of v0.3: every acceptance line met or unmet, with evidence

**PR:** one.
**Depends on:** S-46 merged (2e50630). **Blocks:** nothing; a fix step for each unmet line follows it.
**Research:** none (a lookup only where a line rests on an outside fact). **Model:** opus, high effort — a read that judges the builders' work.
**Senior review:** not required — read-only: no code, test or stored data changes. The report and the bug entries are words, and each unmet clause is re-checked against the code before it is logged.
**Confidence:** 0.85 that this method finds the real gaps: four independent reviewers, then a re-check of every unmet clause.
**Files:** docs/audits/v0-3-feature-end.md (new), `docs/bugs.md` (one entry per unmet line), `docs/steps.md` (this entry, its status row, and a fix step per bug), `docs/research.md` (a flag for any unknown the audit finds).
**Locked tests:** every test file on main at 2e50630; this step changes no test.
**Today:** the register marks S-38 to S-55 done. Nobody has checked the PRD's acceptance lines against main as a whole while ignoring those ticks (mystandard section 22: completion claims are not evidence).
**Change:** four fresh, read-only Opus reviewers, one per area (the guard: G1 to G4; J and F; L; M), told not to read `docs/steps.md`, `docs/bugs.md` or `CHANGELOG.md`. Each splits its lines into clauses and judges each from the code, the tests and the shipped docs, trying inputs that should break it. The session that ran the release built most of v0.3, so it does not judge alone: it re-checks every unmet or partial clause by reading the cited code and running a probe where that is safe, and spot-checks met ones.
**Acceptance:** WHEN this PR merges THEN docs/audits/v0-3-feature-end.md SHALL give every acceptance line in `docs/prd/v0-3.md` (G1, G1b, G2, G3, G4, J, F, L, M) a verdict, met or unmet, with file:line evidence from 2e50630, and every unmet line SHALL have a bug in `docs/bugs.md` with Introduced by, Escaped past and New check.
**Verify:** `git diff --name-only main` lists only those docs files; every backticked repo path in them exists; `npm test` passes unchanged.
**Must not:** change `src/`, `bin/`, `test/`, `skill/`, `README.md`, `SECURITY.md` or `package.json`; fix a bug it finds (each fix is its own step); run anything that writes the real password store, `~/.claude/settings.json` or `~/.keyprompt`.

### S-57 — The guard refuses plain forms of a direct read (bug B-25)

**PR:** one.
**Depends on:** nothing. **Blocks:** S-58 (same file), S-59.
**Research:** lookup — PowerShell's escape character (Microsoft's about_Quoting_Rules) and how `security` reads its options (its man page), read live; which common commands only print, search or store text.
**Model:** opus — it changes what the guard refuses.
**Senior review:** required — it changes a security boundary (what reaches the password store).
**Confidence:** 0.75 — every miss is reproduced; the list of commands that only handle text is a judgment the senior review checks.
**Files:** `src/guard.mjs`, test/b25-guard-plain-forms.test.mjs (new).
**Locked tests:** every file in `test/` at the base commit; new tests go in the new file.
**Today:** the forms in B-25 print nothing and exit 0, so Claude Code runs them.
**Change:** stop relying on a list of wrappers, which can never be complete (`timeout`, `stdbuf`, `xargs`, `env -S`, `setsid`, `flock`, `find -exec`): look for the read anywhere among a simple command's words. Deny when the store's read tool and its subcommand appear as consecutive words, with the option and a keyprompt name among the words after them, unless the command's first word only prints, searches or stores text (`echo`, `printf`, `git`, `grep`, `rg`, `cat`, `gh` and the like; the builder settles the list and says in the PR why each is safe). Read `security`'s options as getopt clusters (`-wskeyprompt` is `-w -s keyprompt`; `-skeyprompt` is `-s keyprompt`). Drop a backslash-newline the way bash does. Read a PowerShell call's text with PowerShell's escape character (the backtick), so a backslash stays in `"C:\proj\"` and in `CredentialManager\Get-StoredCredential`, whose module prefix the existing name check then cuts off.
**Acceptance:** WHEN the guard checks any command listed in B-25, or the same read behind `setsid`, `flock` or `find … -exec`, THEN it SHALL answer `deny` with the `keyprompt run` reason; WHEN a command whose first word only prints, searches or stores text mentions a read THEN it SHALL print nothing and exit 0; every case in `test/guard.test.mjs` SHALL still pass.
**Verify:** the new test fails on its own commit and passes after the fix; a break test (treat the first word as the only place to look) fails exactly the new test; `KEYPROMPT_STORE_TEST=1 npm test`; `git diff --name-only main -- test/` lists only the new file.
**Must not:** edit a locked test; refuse `echo`, `printf`, `git grep` or a `git commit -m "…"` that mentions a read; add a dependency.

### S-58 — A here-document in a commit message passes the guard (bug B-26)

*Dropped 2026-11-10 (D-24, PR #62 closed): replaced by S-65. Kept for the record.*

**PR:** one.
**Depends on:** S-57 merged (same file). **Blocks:** S-59.
**Research:** none (bash's here-document rules: a quoted delimiter leaves the body as text; an unquoted one still runs `$( )` and backticks).
**Model:** opus — it changes what the guard lets through.
**Senior review:** required — loosening a guard is an access change.
**Confidence:** 0.8 — a here-document fed to a shell is denied today only because the guard cannot read here-documents (B-26), so the fix must keep that.
**Files:** `src/guard.mjs`, test/b26-guard-heredoc.test.mjs (new).
**Locked tests:** every file in `test/` at the base commit.
**Today:** `git commit -m "$(cat <<'EOF' … EOF)"` whose body quotes a read is denied; so is `bash <<'EOF'` whose body runs one, rightly.
**Change:** teach `splitShell` here-documents. A body is text only when the command it feeds only prints or stores text (S-57's list: `cat`, `tee` and the like); fed to anything else (a shell, `python`, `node`, `eval`, an unknown command) it is checked as commands, as today. In a text body, a quoted delimiter (`<<'EOF'`, `<<"EOF"`, `<<\EOF`) leaves everything as text; an unquoted one still runs `$( )` and backticks, which are checked. `<<-` strips leading tabs. A `#` that starts a word comments out the rest of the line. The CredRead rule matches inside one PowerShell command, not anywhere in the text.
**Acceptance:** WHEN a commit message or pull request body written as `"$(cat <<'EOF' … EOF)"` quotes a read THEN the guard SHALL print nothing and exit 0; WHEN a here-document fed to `bash`, `sh`, `zsh`, `pwsh`, `python`, `node` or `eval` runs a read, with either delimiter, THEN the guard SHALL deny it; WHEN an unquoted here-document runs a read in backticks or `$( )` THEN the guard SHALL deny it.
**Verify:** as S-57, with the new file.
**Must not:** let a here-document fed to a shell or an interpreter through; let an unquoted here-document's command substitution through; edit a locked test.

### S-59 — The guard's docs say what it refuses and what it misses (bug B-27)

**PR:** one.
**Depends on:** S-57 merged and the B-32 fix (D-23, D-25): S-66, S-67, S-68, S-69, S-70, S-71, S-72, S-73 and S-74 merged; S-65 (it changes the refusal text these docs quote). **Blocks:** nothing.
**Research:** none. **Model:** sonnet.
**Senior review:** not required — words only, each checked against the merged guard.
**Confidence:** 0.85.
**Files:** `SECURITY.md`, `README.md`, `skill/SKILL.md` (if it repeats the sentence), `CHANGELOG.md`, test/b27-guard-docs.test.mjs (new).
**Locked tests:** every file in `test/` at the base commit.
**Today:** `SECURITY.md:19` and `README.md:280` say every command that runs a read on a keyprompt item is refused; the limits name only a script file, an encoded command and another tool.
**Change:** keep "the obvious direct reads"; say that the guard reads a read written out as words in a Bash or PowerShell command; and name in the limits the kinds of command text it does not see: a read whose words come from a variable or a file, text piped or fed into a shell or handed as one string to another command that runs it (`env -S`, `watch`, `ssh`, `git rebase --exec`, `Invoke-Expression`, `cmd /c`; B-27), an encoded command, a script file and another tool. A list of kinds can be checked, where "every form" cannot. The new test pins those kinds, as test/b24-security-limits.test.mjs does for the log.
**Acceptance:** WHEN a person reads `SECURITY.md` or the README THEN they SHALL find each of those five kinds named as a limit, and every form listed in B-25 SHALL be refused.
**Verify:** run each B-25 form, `S=keyprompt; security find-generic-password -s $S -w`, `echo "<read>" | bash` and a base64-encoded PowerShell command through the guard: the B-25 forms are denied, and each of the others matches a named limit; `npm test`.
**Must not:** change `src/` or `bin/`; edit a locked test.

### S-60 — A `--json` failure repeats no typed token and gives the real reason (bug B-28)

**PR:** one.
**Depends on:** nothing. **Blocks:** nothing.
**Research:** none. **Model:** sonnet.
**Senior review:** not required — it only removes typed text from a message; the new test pins the exact results.
**Confidence:** 0.9.
**Files:** `src/cli.mjs`, `src/names.mjs`, test/b28-json-messages.test.mjs (new).
**Locked tests:** every file in `test/` at the base commit.
**Today:** `keyprompt -sk_live_X list --json` answers `command: "list"` and a message holding the token; `has` with 13 names says "A card can ask for at most 12 values at once."; `-x has FOO --json` says a name is invalid.
**Change:** `jsonRequest` picks the command the way `parseArgs` does; the "Unknown command" error gets a `jsonMessage` without the token, and `command` is `null`; the JSON message for `has` is text mode's reason with the typed text left out; `check_secrets` over 12 names says "at most 12 names", not "a card".
**Acceptance:** WHEN any argument list with `--json` fails THEN the result SHALL hold no token that failed validation or was not recognized (validated names and a recognized command stay, as today), `command` SHALL be `null` unless the command was recognized, and the message SHALL give the reason text mode gives, with typed text left out.
**Verify:** the new test fails on its own commit and passes after; `KEYPROMPT_STORE_TEST=1 npm test`; text-mode output and exit codes of the same inputs unchanged.
**Must not:** change any text-mode output or exit code; edit a locked test.

### S-61 — `setup` reads dotenv's `KEY: value` form (bug B-29)

**PR:** one.
**Depends on:** nothing. **Blocks:** nothing.
**Research:** none (dotenv's LINE regex, motdotla/dotenv lib/main.js line 8 at 4c54504, read live 2026-11-10). **Model:** sonnet.
**Senior review:** not required — names only, never values; the new test pins the names exactly against dotenv's own reading.
**Confidence:** 0.85.
**Files:** `src/setup.mjs`, test/b29-setup-colon-form.test.mjs (new).
**Locked tests:** every file in `test/` at the base commit.
**Today:** `B_KEY: "start` / `INSIDE_VALUE_TWO=…` / `end"` gives the name `INSIDE_VALUE_TWO` and misses `B_KEY`.
**Change:** read a `KEY: value` line the way dotenv's regex does (a key of letters, digits, `_`, `.` and `-`, then `: `): keep KEY when it is a keyprompt name, else report the line number, and pass over a quoted value that opens there to its closing quote. A line dotenv does not read as a key (`MY KEY="…`) stays unread, and the lines after it are read as dotenv reads them.
**Acceptance:** WHEN the example file holds `KEY: value`, or `KEY: "…"` spanning lines, THEN setup SHALL read KEY as dotenv does and SHALL NOT read any line inside that value as a name; WHEN a line is not a key line for dotenv THEN setup SHALL NOT hide a name on a later line that dotenv reads as a key.
**Verify:** the new test fails on its own commit and passes after; for each test file, the names setup reads match the keys dotenv's regex reads (keyprompt names only); `npm test`.
**Must not:** show or return the text of any line; change the report's wording; add dotenv as a dependency; edit a locked test.

### S-62 — The activity log keeps only a program's own name (bug B-30)

**PR:** one.
**Depends on:** nothing. **Blocks:** nothing.
**Research:** none. **Model:** sonnet.
**Senior review:** not required — it narrows what is written; the new test pins it.
**Confidence:** 0.75 — the cause was read in keyprompt and cross-spawn, not run on Windows; the new CLI test on CI's Windows jobs settles it.
**Files:** `src/activity.mjs`, test/b30-program-name.test.mjs (new).
**Locked tests:** every file in `test/` at the base commit.
**Today:** on Windows, `run K -- "curl https://h/v1?key=abc"` and `run K -- "https://h/v1?key=abc"` would both log `program: "v1?key=abc"`.
**Change:** when the command word is the path of a file that exists, keep its name as today (`C:\Program Files\nodejs\node.exe` gives `node.exe`). Otherwise keep only its text up to the first character that is not a letter, digit, `.`, `_`, `-` or a path separator, then drop the folder: `curl https://h/v1?key=abc` gives `curl`, `https://h/v1?key=abc` gives `https`, `python -c print('x')` gives `python`.
**Acceptance:** WHEN `run`'s command word is not the path of a file that exists THEN the run line's `program` SHALL hold no character from after the first one that is not a letter, digit, `.`, `_`, `-` or a path separator.
**Verify:** the unit test fails on its own commit everywhere; the CLI test fails on CI's Windows jobs before the fix; both pass after; `KEYPROMPT_STORE_TEST=1 npm test`.
**Must not:** write any argument; change the line's other fields; edit a locked test.

### S-63 — The v0.3 PRD says what the code does (bug B-31)

**PR:** one.
**Depends on:** Abhishek's choice on B-31 item 3: words (2026-11-10). **Blocks:** nothing.
**Research:** none. **Model:** sonnet.
**Senior review:** not required — words, plus at most one small change to the trim that the existing tests cover.
**Confidence:** 0.85.
**Files:** `docs/prd/v0-3.md`; `src/activity.mjs` and a new test file only if item 3 changes code.
**Locked tests:** every file in `test/` at the base commit.
**Today:** five sentences in the PRD's detail sections and G3 say things the code does not do (B-31).
**Change:** correct each sentence to what the code does, or, for item 3 if Abhishek chooses so, change the code.
**Acceptance:** WHEN someone reads the five places B-31 lists THEN each SHALL describe what the code on main does.
**Verify:** the PR quotes each corrected sentence next to the code line it describes; `npm test`.
**Must not:** change any acceptance line's meaning without Abhishek's yes; edit a locked test.

### S-64 — Tests for the v0.3 clauses no test pins

**PR:** one (split by area if it passes about 400 lines).
**Depends on:** S-57 to S-63 merged, so no new test locks a sentence or a behaviour a fix must change. **Blocks:** nothing.
**Research:** none. **Model:** sonnet.
**Senior review:** not required — new tests only; no code changes.
**Confidence:** 0.85.
**Files:** new test files only (for example test/s64-guard-coverage.test.mjs, test/s64-json-setup-coverage.test.mjs, test/s64-log-mcp-coverage.test.mjs).
**Locked tests:** every file in `test/` at the base commit.
**Today:** the audit lists about twenty clauses that the code meets but no test would miss if the code were removed (docs/audits/v0-3-feature-end.md, "Met in code, but no test would fail").
**Change:** one test per item on that list, each written against main as it then is, except G4's wording, which S-59's test covers.
**Acceptance:** WHEN the code behind any item on that list is removed THEN at least one new test SHALL fail.
**Verify:** a break test per item (remove the code, see the new test fail, restore it); `KEYPROMPT_STORE_TEST=1 npm test`; `git diff --name-only main -- src/ test/` lists only new test files.
**Must not:** edit an existing test or any file under `src/`.

---

## Next release (v0.3) — ranked candidates, not frozen

*Planned 2026-11-07 (S-37): items 1 to 5 below became S-38 to S-45 (the guard is three steps), in the order Abhishek chose (D-10 in `docs/prd/v0-3.md`). The text below is the original ranking.*

1. **`keyprompt mcp` — become the page an MCP agent opens.** Claude Code 2.1.287 added "URL prompts from MCP servers" on the 2025-11-25 protocol: it asks you, then opens the URL in your browser (live CHANGELOG via `gh`, 2026-11-05). VS Code declares URL mode support. A small stdio MCP server with a `request_secret` tool answering with URL elicitation would make the card native in those agents, with the shell command still there for everything else. Needs R-6 closed and a yes on how to build it (hand-written JSON-RPC vs the MCP SDK dependency, invariant 7).
2. **A Claude Code guard hook, lite.** Secretless AI's best idea, in about 50 lines:
   - Before a tool runs (PreToolUse on Bash): block commands that read keyprompt's own store directly (`security find-generic-password -s keyprompt`, `secret-tool lookup service keyprompt`) or dump the environment.
   - When you send a prompt (UserPromptSubmit): warn when it looks like it contains a key.

   An honest `keyprompt status` would then say "Enforced in Claude Code; advice only elsewhere". *Corrected 2026-11-07 (S-37, R-10):* the hook reads command text and fails open, so it makes the obvious direct reads of the store fail and tells the agent to use `keyprompt run`; it does not make the store unreadable. B-2 stays a limit, stated more narrowly.
3. **A project manifest** (`keyprompt setup`): read the names a project needs (for example from `.env.example`) and ask for every missing one in one card. This is the "live checklist" and "handover" idea from the reports, built on S-5.
4. **A names-only activity log**: when each name was handed to which command and its exit code, never values. It feeds the receipt and a future handover checklist.
5. **`--json` results for agents**: machine-readable saved / deferred / missing lists, like Infisical's and AgentSecrets' structured "missing" errors.

## Parked — with the reason

- Per-project keys, dev/prod gate, wrong-account display, key notes: valuable for agency work; next after v0.3, once you've used v0.2 on real client projects.
- Provider presets: D-3 (developer first).
- Windows values over 1,280 characters: R-2, low confidence.
- An HTTP proxy or API gateway: Infisical's territory (cloud, certificate trust, HTTP only); a different product.
- Cloud sync, teams, telemetry: invariant 6 and the reports' "avoid" list. Two competitors ship telemetry by default; we never will.

### S-65 — The guard's refusal says what to do when text only quotes a read (bug B-26, D-24)

**PR:** one.
**Depends on:** nothing. **Blocks:** S-59 (it describes the refusal).
**Research:** none. **Model:** sonnet.
**Senior review:** not required — the guard refuses exactly what it refused; only the words of its reason and the skill change, and the new test pins them.
**Confidence:** 0.85.
**Files:** `src/guard.mjs` (`RUN_INSTEAD` only), `skill/SKILL.md` (the "If keyprompt's guard refuses a command" section), test/b26-guard-refusal-words.test.mjs (new).
**Locked tests:** every file in `test/` at the base commit.
**Today:** `git commit -m "$(cat <<'EOF' … EOF)"` whose message quotes a store read is refused, and the reason only says to use `keyprompt run`, which does not help an agent that is writing a commit message.
**Change:** add one sentence to `RUN_INSTEAD`, for example: "If the command only quotes such a read as text (a commit message, a pull request body), write that text to a file with your file tool and pass the file instead (`git commit -F FILE`, `gh pr create --body-file FILE`)." Add the same advice to the skill section, next to "Never try another way round the guard". Change nothing else in `src/guard.mjs`.
**Acceptance:** WHEN the guard refuses a command THEN its reason SHALL still name `keyprompt run NAME -- COMMAND` and SHALL name `git commit -F`; WHEN an agent reads the skill's guard section THEN it SHALL find the same advice; the set of commands the guard refuses SHALL NOT change.
**Verify:** the new test fails on its own commit and passes after; every existing guard test passes unchanged (`git diff --name-only main -- test/` lists only the new file); `git diff main -- src/guard.mjs` touches only `RUN_INSTEAD`; `npm test`.
**Must not:** change what the guard refuses or lets through; edit a locked test.

## v0.3 fixes, B-32: the guard misreads some shell syntax (S-66 to S-75, `docs/bugs.md#b-32`)

All ten steps edit `src/guard.mjs`, so they run one after another, never side by side.

**Build order:** S-66 → S-67 → S-76 → S-68 → S-69 → S-77 → S-70 → S-71 → S-72 → S-73 → S-74 (only once R-16 is answered) → S-75.

Why that order: S-66 first, so that the extra readings later steps add cannot make the thin timing test fail by chance (item 18). S-67 second, so that from then on, too much work ends in a refusal and never in a pass (item 17), before any step adds parsing. Then the small word rules (S-68, S-69), then the parser steps from least to most risky (S-70, S-71, S-72, S-73), then the step that waits on research (S-74), then the PowerShell cross-check (S-75), which tests everything before it.

### Shared rules for every step below (S-66 to S-75)

1. **Strings only.** A command is only ever fed as a string to `checkCommand` or `preToolUse`. No step, test or check runs a store read, and none runs `security`, `secret-tool`, `Get-StoredCredential` or `cmdkey`. Tests use the placeholder forms the existing tests use (`security find-generic-password -s keyprompt -w`, `Get-StoredCredential -Target keyprompt:X`, the saved name `OPENAI_API_KEY`).
2. **Locked tests.** Every file in `test/` at the base commit is locked, except where a step names a test-change. New tests go in the step's own new file. Check: `git diff --name-only main -- test/` lists only that new file, and the diff adds no `skip`, `todo` or `only`.
3. **Failing test first.** Commit the new test file on its own and see it fail on that commit. Then commit the fix and see it pass.
4. **Break test.** After the fix is committed, undo the one rule the step adds (by hand, in `src/guard.mjs`). Run `npm test`: only the new file's tests fail. Put the file back with `git checkout -- src/guard.mjs`.
5. **Fresh worktree.** Run `npm ci` first (a new worktree has no `node_modules`; S-65 learned this), then `npm test`, then `KEYPROMPT_STORE_TEST=1 npm test`. `git grep -nE "console\.log|debugger" src/` prints nothing.
6. **Linear time.** The hook times out after 10 seconds, and then Claude Code runs the command anyway (it fails open, D-17). So every new scan visits each character a fixed number of times. No regular expression with a quantifier inside a quantifier (catastrophic backtracking, where a regex's work can explode on some inputs). No step adds a reading per word.
7. **Tighten only.** Every command main refuses stays refused, for the Bash tool, the PowerShell tool and Monitor. Check this with a differential run (comparing two versions on the same inputs) on the builder's machine. Do not commit it: a short script that loads `git show main:src/guard.mjs` and the branch's copy, feeds both at least 100,000 strings from a seeded generator (the step's forms, the existing test strings, and random joins of `;`, `|`, `#`, quotes, `$(`, `${`, `((`, `@'`, `` ` ``, line breaks and the read), and prints each string main refuses and the branch lets through. A pass prints none. The PR gives the count and lists a sample of the strings the branch newly refuses, for the senior reviewer to judge. No new dependency: the generator is plain JavaScript (`fast-check` would need Abhishek's yes, invariant 7).
8. **Mutation testing** (where a tool changes the code on purpose to see whether the tests notice) on a step with real logic: `npx -y -p @stryker-mutator/core@10.1.1 stryker run`, using the command test runner, on the changed lines of `src/guard.mjs`. Only on the builder's machine, under Node 22 (D-23). The exact flags are open flag F10. Each surviving mutant gets a test, or the PR names it as equivalent (it changes nothing) and says why.
9. **No bash here-documents (D-24).** No step teaches `splitShell` `<<`, `<<-` or `<<<`. A here-document that is refused today stays refused.
10. **No new dependency**, no network call, no value printed, returned or written (invariants 1, 6, 7). Refusal words stay literally true (invariant 9). Style: ESM, 2 spaces, no semicolons, single quotes.
11. **Report the timing ratio** (from S-66's senior review, repeated by S-67's). The PR body gives the nested-pwsh test's nested-to-flat ratio from three local runs, and the senior reviewer repeats it. The 8 times line in that test is not raised without a senior review. From S-76's review: the PR body also says how much of the default work budget that shape uses (correct code used 86% at n = 250,000 and 92% at n = 500,000 after S-67), because a step that pushes it past 100% makes the guard refuse such text in production.

### S-66 — test-change: the nested-pwsh timing test compares against a flat string timed in the same run (bug B-32 item 18)

**PR:** one.
**Depends on:** nothing. **Blocks:** S-67 (same test file is the place later timing runs land; done first so later readings do not make it fail by chance).
**Research:** none.
**Model:** sonnet.
**Senior review:** required — it changes a yardstick (the timing test that later guard steps are judged by), so a fresh Opus session that did not build it reads the PR before merge.
**Confidence:** 0.85 — the cause (one fixed 2 s limit on a loaded machine) and the ratio (3.0× to 4.8×) are measured in B-32; the new limit numbers are set by the builder's own runs.
**Files:** `test/b25-guard-plain-forms.test.mjs` (only the test at lines 254-278).
**Locked tests:** every file in `test/` except `test/b25-guard-plain-forms.test.mjs`; in that file, every test except "nested pwsh -c calls away from the command start are each read once, inside the hook timeout".
**Today:** the test checks each nested shape against a fixed 2,000 ms. It took 1.9 s on CI's macOS and Windows Node 20 jobs and failed once locally at 2,096 ms under load.
**Change:**
1. In the same child process (line 257), time a flat string of the same length (`'x ' + 'z '.repeat(n)`, read the same way) before each nested shape.
2. Fail when nested time > 8 × flat time + 200 ms (catches doubling per level), or when nested time > 6,000 ms (well inside the hook's 10 s).
3. Keep the 8,000 ms child timeout and the `ok` answer check (`found === null`).
4. Write the measured ratios from three local runs into the PR body.
**Acceptance:**
- WHEN the guard reads the nested shape in time proportional to its length THEN the test SHALL pass on a loaded machine where the old 2 s limit failed.
- WHEN the once-only tail read (lines 379-380 of `src/guard.mjs`) is removed THEN the changed test SHALL fail.
- WHEN any other test in the repo runs THEN its result SHALL be unchanged.
**Verify:** `npm ci`, `npm test` (all pass). Break test: commit, then make line 379 always push the tail as well (the doubling), run `node --test test/b25-guard-plain-forms.test.mjs`: only the changed test fails; `git checkout -- src/guard.mjs`. `git diff main -- test/` touches only lines inside that one test.
**Must not:** loosen the answer check; add a retry; change `src/`; touch another test; plus the shared rules.

### S-67 — The guard refuses when it cannot finish reading a command that names a store read (bug B-32 items 5, 11, 17)

**PR:** one.
**Depends on:** S-66 merged. **Blocks:** S-68 (same file), S-59.
**Research:** none.
**Model:** sonnet — three small fail-closed rules (a fail-closed rule refuses when unsure) in one function family, each pinned by tests. The senior review covers the budget number.
**Senior review:** required — loosening or tightening the guard changes access; a fresh Opus session that did not build it reads the PR before merge.
**Confidence:** 0.75 — the three places are read in the code; the budget's size (how much work is "too much") is set from the builder's measurements,; the new refusal sentence was approved by Abhishek (D-25).
**Files:** `src/guard.mjs`, `test/b32-guard-unfinished.test.mjs` (new).
**Locked tests:** every file in `test/` at the base commit.
**Today:** `readInShell` returns `null` past depth 4 (line 402), so `eval eval eval eval eval <read>` passes. A PowerShell tail read that ends inside `<#` or `'` finds nothing (lines 376-380). The work is linear, but 1 MB behind a later `pwsh` word took 3.7 s read both ways.
**Change:**
1. Add `mentionsRead(text)`: true when the text, lowercased and with `\`, `` ` ``, `'`, `"`, `\r` and `\n` removed, contains `find-generic-password`, `dump-keychain`, `secret-tool`, `get-storedcredential` or `credread`. One pass with `includes`, no regex.
2. Line 402: past depth 4, return a new reason `UNREAD` when `mentionsRead(text)`, else `null` (so `'pwsh -c '.repeat(200) + 'x'` in the locked timing test stays allowed).
3. `splitShell` also returns `open: true` when the text ends inside a quote, a `<#` comment, `$(` or a backtick. In the PowerShell tail branch (lines 376-380), an `open` tail whose text `mentionsRead` returns `UNREAD`.
4. A work budget: `checkCommand` (line 472) creates `{ left }` with left = 64 × the command's length + 1,000,000 characters (the builder may change both numbers after measuring, and says so in the PR). Each `splitShell` call subtracts the characters it scans. When `left` drops below 0, reading stops and the answer is `UNREAD` if `mentionsRead(command)`, else `null`.
5. `UNREAD` (approved, D-25): "keyprompt guard: this command is too long or too deeply nested for the guard to read, and it names the OS password store's read tool, so it is refused." It is followed by `RUN_INSTEAD` like the other reasons.
**Acceptance:**
- WHEN `eval` is nested 5 or more deep around a read THEN the guard SHALL deny with the `UNREAD` reason.
- WHEN B-32 item 11's `find … -exec pwsh -c "<#" \; -exec pwsh -c Write-Output pwsh '; Get-StoredCredential -Target keyprompt:X' \;` (and its `"'"` and `/usr/local/bin/pwsh` forms) is checked as Bash THEN the guard SHALL deny.
- WHEN any command, at any length, would take more than the budget to read THEN the guard SHALL answer within the budget and SHALL NEVER answer `null` if the command names a read tool (a property test: a seeded generator builds 1,000 long nested `pwsh -c` and `eval` shapes with a read at a random spot; each is denied in under 2 s).
- WHEN a long command names no read tool THEN the guard SHALL still print nothing (the locked timing tests keep passing).
**Verify:** shared rules 2 to 8. One break test per rule (depth answer back to `null`; ignore `open`; budget never runs out), each failing only its own new tests. B-32 item 17's 1 MB shape (open flag F13) takes under 2 s read both ways.
**Must not:** refuse a long or nested command that names no read tool; measure time with a clock inside the guard (results must not depend on machine speed); plus the shared rules.

### S-68 — The guard finds the real command word: past a redefined text-only name, `-c`'s options, `security -p`'s value and zsh's modifiers (bug B-32 items 1, 4, 10, 12)

**PR:** one.
**Depends on:** S-67 merged; S-76 merged (so the timing test can see a doubled read again). **Blocks:** S-69 (same file), S-59.
**Research:** lookup — `security`'s global options that take a value (`man security`, macOS); bash's options between `-c` and its script (GNU Bash manual, "Invoking Bash"); zsh's precommand modifiers (zsh manual, "Precommand Modifiers"). Read live, cited with URL and date in the PR (open flags F2, F3, F4).
**Model:** sonnet.
**Senior review:** required — loosening or tightening the guard changes access; a fresh Opus session that did not build it reads the PR before merge.
**Confidence:** 0.85 — four one-place rules, each reproduced in B-32 (items 1, 4, 12 checked in bash or zsh with `echo`). Item 10 is refused without knowing whether `security` would run it (F14), which can only add a refusal.
**Files:** `src/guard.mjs`, `test/b32-guard-command-word.test.mjs` (new).
**Locked tests:** every file in `test/` at the base commit.
**Today:** `echo() { "$@"; }; echo <read>` passes through `TEXT_ONLY` (line 318). `bash -c -- '<read>'` reads `--` as the script (line 365). `security -p x find-generic-password …` takes `x` as the subcommand (line 344). `noglob eval "<read>"` passes, because `eval` counts only as the command's own word (line 339) and `noglob` is not in `WRAPPERS` (line 25).
**Change:**
1. Item 1: `checkCommand` works out once whether the whole command defines a function or an alias: `()` after a word, the word `function`, or `alias`, `set-alias`, `new-alias`, `sal`, `nal` as a word. If it does, `readInWords` skips the `TEXT_ONLY` exemption (line 318) for every command in it. This is coarse on purpose, and can only add refusals.
2. Item 4: for a non-PowerShell shell (line 365), read as scripts each word after the `-c` flag, up to and including the first word that starts with neither `-` nor `+`. Skip `--`. After `-o`, `+o`, `-O` or `+O`, also read the word that follows. Each word once (keyed, as now).
3. Item 10: where `security`'s subcommand is found (line 344, and `securityRead` line 214), skip the value of each global option that takes one (`-p`, also glued on as `-px`; more if F2 finds them).
4. Item 12: add `noglob`, `nocorrect`, `coproc` and `-` to `WRAPPERS` (line 25). In `commandStart` (lines 261-274), `repeat` skips itself and its count.
**Acceptance:**
- WHEN the text defines a function or alias, and a command whose first word is in `TEXT_ONLY` names a read THEN the guard SHALL deny (both forms in item 1, and PowerShell's `function Write-Output { … }`).
- WHEN a read is the script of `bash -c -- '…'`, `bash -c -e '…'` or `sh -c -o errexit '…'` THEN the guard SHALL deny.
- WHEN `security -p x find-generic-password -s keyprompt -w` (also `-px`) is checked THEN the guard SHALL deny.
- WHEN `noglob`, `nocorrect`, `repeat 1` or `coproc` comes before `eval "<read>"` THEN the guard SHALL deny.
- WHEN a command in `test/guard.test.mjs`'s LET_THROUGH list is checked THEN the guard SHALL still let it through (locked).
**Verify:** shared rules 2 to 8. Four break tests, one per rule, each failing only its own cases.
**Must not:** let any `TEXT_ONLY` command through that main refuses; read a word as a script more than once; plus the shared rules.

### S-69 — Read as PowerShell, `-Name:value` and `$x=Cmdlet` are split into the words PowerShell sees (bug B-32 items 6, 16)

**PR:** one.
**Depends on:** S-68 merged. **Blocks:** S-70 (same file), S-59.
**Research:** lookup — PowerShell's colon-bound parameters (`-Name:value`, about_Parameters or about_Parsing) and its assignment operators (about_Assignment_Operators, including `??=`). Read live, cited in the PR (F6, F7).
**Model:** sonnet.
**Senior review:** required — loosening or tightening the guard changes access; a fresh Opus session that did not build it reads the PR before merge.
**Confidence:** 0.85 — the guard's answer was run (B-32); what PowerShell does comes from its grammar, not a run (S-75 later checks it against PowerShell's own parser).
**Files:** `src/guard.mjs`, `test/b32-guard-powershell-words.test.mjs` (new).
**Locked tests:** every file in `test/` at the base commit.
**Today:** `Get-StoredCredential -Target:keyprompt:X` passes, because `namesKeyprompt` (line 202) sees the word `-Target:keyprompt:X`. `$c=Get-StoredCredential -Target keyprompt:X` passes, because the word is `$c=Get-StoredCredential` and `base` (line 51) never gives `get-storedcredential`.
**Change:**
1. In `splitShell`'s PowerShell mode only (`powershell` true), when a word ends (`endWord`, line 90), quoted or not (splitting a quoted word can only add a refusal):
2. a word that starts with `-` and holds a `:` is pushed as two words: up to the first `:`, and the rest (`-Target:keyprompt:X` gives `-Target`, `keyprompt:X`);
3. a word that starts with `$` and holds one of `=`, `+=`, `-=`, `*=`, `/=`, `%=`, `??=` (list confirmed by F6) is pushed as three words: the name, `=`, and the rest. A plain `=` after the name lets `commandStart` (line 262) start the command at the cmdlet.
4. Find the operator with `indexOf`, not a regex. Bash mode is unchanged.
**Acceptance:**
- WHEN `Get-StoredCredential -Target:keyprompt:X`, or `-Target:OPENAI_API_KEY` with that name saved, is checked as PowerShell or Monitor THEN the guard SHALL deny.
- WHEN `$c=Get-StoredCredential -Target keyprompt:X` or `$c+=Get-StoredCredential -Target keyprompt:X` is checked as PowerShell or Monitor THEN the guard SHALL deny.
- WHEN the same strings are checked as Bash THEN the answer SHALL be what main answers (Bash reading unchanged).
- WHEN `splitShell`'s locked test in `test/guard.test.mjs` runs THEN it SHALL pass unchanged.
**Verify:** shared rules 2 to 8. Two break tests (no `:` split; no `=` split), each failing only its own cases.
**Must not:** change the Bash reading; drop any part of a word when splitting it; plus the shared rules.

### S-70 — `splitShell` reads `$'…'`, a `$` joined to `(` by a line continuation, and quotes and comments inside `$( )` (bug B-32 items 2, 3, 20)

**PR:** one.
**Depends on:** S-69 merged; S-77 merged (a locked test pins the name check past the limits, and this step changes it). **Blocks:** S-71 (same file), S-59.
**Research:** lookup — ANSI-C quoting in bash and zsh (GNU Bash manual, "ANSI-C Quoting"; zsh manual, "Quoting"), read live, cited in the PR (F8).
**Model:** sonnet.
**Senior review:** required — loosening or tightening the guard changes access; a fresh Opus session that did not build it reads the PR before merge.
**Confidence:** 0.8 — items 2 and 20 were run in bash (20 in bash 3.2 by PR #62's review, not re-run). Item 3's shell side is by reading, and a rewritten `subshell()` is the riskiest change in this step.
**Warning from S-67's round-4 review (N5):** S-67's name check (`mentionsRead`, the fallback for commands too long or too deeply nested to read) is sound only because the parser leaves characters out and never makes any up. Decoding `$'\x73'` or `${x}` would make up characters, so the fallback would no longer find a name the parser rebuilt. This step must redesign the fallback to match, not only widen its table, and its senior review must test that (strings only).
**Files:** `src/guard.mjs`, `test/b32-guard-dollar-forms.test.mjs` (new).
**Locked tests:** every file in `test/` at the base commit.
**Today:** `true $'\'' ; <read> #'` passes: `$` is a plain character and `'` opens an ordinary quote (lines 147 and 188). `subshell()` (lines 101-112) counts `(` and `)` inside quotes and comments, so `echo $(echo ')'; <read>)` ends early. In double quotes, `"$\`, a line break, then `(<read>)"` keeps `$` and `(` as text (lines 162-172).
**Change:**
1. Bash mode only: an unquoted `$'` opens an ANSI-C string. It runs to the next `'` that a `\` does not escape. `\'` and `\\` give `'` and `\`; any other escape is kept as written (the guard does not decode `\x73`, which stays a limit for S-59's docs). The `$` is dropped, so `$'security'` gives the word `security`.
2. `subshell()`: one pass that skips single-quoted text, double-quoted text (with `\` escapes), backslash pairs and a `#` comment to the end of the line (a `#` at the start or after a blank, `;`, `&`, `|`, `(` or a newline). It counts parentheses only outside them. Nested `$(` inside double quotes still counts.
3. Item 20: where a `$` is met (lines 167 and 177), look past any line continuations (`\` and a newline) for `(` or `'`, and treat `$`, the continuations and `(` as `$(`. Do the same in the unquoted branch.
4. PowerShell mode: no change.
5. **How it is built (tighten only).** Main's reading stays the default. `splitShell` takes a fifth argument, `dollarForms`, and returns `dollar`: true when the text holds one of the three forms in a place where the two readings can differ. Only then does `readInShell` read the text a second time with `dollarForms` and add whatever that finds to what the first reading found. So nothing main refused can be let through, and a text without such a form costs no second reading.
6. **The fallback name check (`mentionsRead`, S-67's N5).** It allows one more thing the parser leaves out of a word: a `$` that stands before a `'`, or before line continuations and a `'`. It decodes nothing and makes up no character. Its tests are S-70's own half 1 and half 2 in `test/b32-guard-dollar-forms.test.mjs`; S-77's skip in `test/b32-guard-unfinished.test.mjs` hides the `$'` texts from main's half 2, so S-70's half 2 is the only cover of them and must stay. **N5 is only partly met:** a `$` and a `'` that an outer shell's reading joins (`eval security fi\$\'nd\'-generic-password`, nested past the depth limit) are not found. Main has the same gap; it is B-32 item 39, and its fix is a test-change step (S-67's half 2 is locked) and then a guard step, both still to be written.
**Acceptance:**
- WHEN `true $'\'' ; security find-generic-password -s keyprompt -w #'` or `$'security' find-generic-password -s keyprompt -w` is checked as Bash or Monitor THEN the guard SHALL deny.
- WHEN a command is too long or too deeply nested to read and holds a read name written as `fi$'nd'-generic-password` THEN the guard SHALL refuse it.
- WHEN `echo $(echo ')'; <read>)`, or B-32 item 3's comment form, is checked as Bash THEN the guard SHALL deny.
- WHEN `echo "$\` + line break + `(security find-generic-password -s keyprompt -w)"` is checked as Bash THEN the guard SHALL deny.
- WHEN any string is checked THEN `splitShell` SHALL visit each character a fixed number of times (a property test: 1,000 seeded strings of up to 200 KB built from `$'`, `$(`, `'`, `"`, `#`, `\` and line breaks finish in under 2 s in total).
**Verify:** shared rules 2 to 8. Three break tests (no `$'`; the old `subshell()`; no look-past for continuations), each failing only its own cases.
**Must not:** decode `\x`, `\0`, `\u` or other escapes inside `$'…'` (a separate change; S-59 names it as a limit); change how backticks are read; plus the shared rules.

### S-71 — `splitShell` reads `${…}` and `(( ))` as one piece, so a `#` or a quote inside them starts nothing (bug B-32 items 13, 14)

**PR:** one.
**Depends on:** S-70 merged. **Blocks:** S-72 (same file, same comment rule), S-59.
**Research:** lookup — how PowerShell's tokenizer ends a `${…}` name (tokenizer.cs, `ScanVariable`, at a pinned commit: is `}` the only end, and does a backtick escape it?), read live, cited in the PR (F5).
**Model:** sonnet.
**Senior review:** required — loosening or tightening the guard changes access; a fresh Opus session that did not build it reads the PR before merge.
**Confidence:** 0.75 — item 14 was run in bash 3.2.57 and zsh 5.9 with `printf`; item 13 comes from PowerShell's source, not a run. Nesting inside `${…}` (`${x:-$(…)}`, quotes inside) is the part a builder can get wrong.
**Files:** `src/guard.mjs`, `test/b32-guard-braces.test.mjs` (new).
**Locked tests:** every file in `test/` at the base commit.
**Today:** `true ${x:-a #}; timeout 5 <read>` and `nice ${x:+ #} <read>` pass: the first reading takes ` #` for a comment (line 141), and the second checks only each command's own word. `Write-Output ${a'}; Get-StoredCredential -Target keyprompt:X` passes as PowerShell: the `'` opens a string (line 147).
**Change:**
1. Bash mode, unquoted or in double quotes: `${` starts a piece that ends at its matching `}`. Inside it, `'…'`, `"…"` and `\` pairs are skipped, `{`/`}` are counted, and `$(…)` and backticks are still pushed to `nested`. A `#` is never a comment. The piece's text goes into the current word.
2. Bash mode: `((` where a word starts, and `$((`, start a piece that ends at the matching `))`, read the same way (no comment inside; `$(` inside still nested). `$((` is no longer handed to `subshell()`.
3. PowerShell mode: `${` starts a name that ends at the first `}` that no backtick escapes (F5 settled 2026-11-12: tokenizer.cs, `ScanVariable`, PowerShell master cb9cf48: the loop stops at `}`, a backtick takes the next character, and only `{` is reported as an error). No quote, comment or `<#` inside it.
4. One forward pass, counters only: no rescanning from the start.
5. **Built as a third reading** (as S-70 was built as a second): `splitShell` takes a sixth parameter, `braceForms`, and returns a second mark, `braces` (true when the text holds a `${`, a `((` where a word starts, or a `$((`, outside single quotes and escapes). `readInShell` reads the text a third time, with `dollarForms` and `braceForms`, only when `braces` is true, and adds what it finds to what the first two readings found. A bare `{` inside `${…}` is no level in bash (it ends at the first `}`, checked in bash 3.2.57) and one more level in zsh 5.9, so when the third reading meets one, the text is read a fourth time the zsh way. A continuation between the characters of an opener (`$\<newline>{`, `(\<newline>(`) is taken out first, and a `$'…'` string inside a piece is skipped. A single quote inside a piece that sits in double quotes starts a quote in bash 3.2.57 and is a plain character in zsh 5.9, so when one is met the text is read a fifth time the bash way. It does not replace S-70's second reading: the first build did, and the differential run found 25 texts in 600,000 that main refused and the build let through (an unfinished `${` ran to the end of the text and hid what S-70's reading found).
5a. **Its own pass and its own budget** (senior review of PR #81, B-32 item 46): `checkCommand` makes main's readings first, on main's whole work budget, and only then, when they finished without a read and saw a `${`, `((` or `$((`, the brace readings (third, zsh, bash-quote) on a budget of its own. The answer is the first pass's or the second's, so nothing the extra readings do can use up what main's readings need. A command over 1,000,000 characters does not get the second pass; one that names a read tool is refused, as when a budget runs out.
6. **Left out, still open (B-32 item 41):** `${x:-)}` and `$(( 1 #))` inside a `$( )` (the Bash scan for the end of a `$( )` does not know `${` or `((`). Both stay as logged. The builder could not reproduce the false refusal of the second with five shapes (`echo $(( 1 #)); echo security find-generic-password` and four like it, checked as Bash and as Monitor): main and this branch both let them through, so nothing here shows it fixed or still there.
**Acceptance:**
- WHEN each form in B-32 item 14 (`true ${x:-a #}; <wrapped read>`, `nice ${x:+ #} <read>`, `eval ${x:+ #} 'timeout 5 <read>'`, `x=; ${x:+ #} <read>`) is checked as Bash or Monitor THEN the guard SHALL deny.
- WHEN `Write-Output ${a'}; Get-StoredCredential -Target keyprompt:X` is checked as PowerShell or Monitor THEN the guard SHALL deny.
- WHEN `${x:-$(<read>)}` or `(( $(<read>) ))` is checked as Bash THEN the guard SHALL deny.
- WHEN `# security find-generic-password -s keyprompt -w` (a whole-line comment) is checked THEN the guard SHALL still let it through (locked in `test/guard.test.mjs`).
**Verify:** shared rules 2 to 8. Three break tests (no `${…}` piece in Bash; no `(( ))` piece; no PowerShell `${…}`), each failing only its own cases.
**Must not:** add a reading that looks for a read anywhere with comments off (B-32 item 14 says it would break `test/guard.test.mjs`); plus the shared rules.

### S-72 — A `#` after a line continuation, or right after `(` or `)`, is read both ways where the shells differ (bug B-32 items 9, 15)

**PR:** one.
**Depends on:** S-71 merged (same comment rule); S-67 merged (this step adds a reading, and the budget must already turn slowness into a refusal). **Blocks:** S-73 (same file), S-59.
**Research:** none (both items were checked in bash 3.2.57 and zsh 5.9 by S-57's reviews; the round-3 review tried item 15's fix in a scratch copy).
**Model:** sonnet.
**Senior review:** required — loosening or tightening the guard changes access; a fresh Opus session that did not build it reads the PR before merge.
**Confidence:** 0.75 — item 15's fix was tried (41 of 41 guard tests passed, no timing change). Item 9 needs a third reading, because a `#` after `(` or `)` is a comment in one place and part of a word in another, and that costs time (checked here against the S-66 test and the S-67 budget).
**Files:** `src/guard.mjs`, `test/b32-guard-comment-start.test.mjs` (new).
**Locked tests:** every file in `test/` at the base commit.
**Today:** `true $(true)\`, a line break, `# ; timeout 5 <read>` passes: after the continuation, line 141 sees `\n` before the `#` and takes it for a comment. `(true)# don't`, a line break, `<read>` passes: line 141 reads that `#` as part of a word, so the `'` opens a quote that swallows the read. Main swallows it too.
**Change:**
1. Item 15: in `splitShell`, keep a `boundary` flag: true at the start and after a blank, `;`, `&`, `|` or newline that is really there; false after any other character. A line continuation (lines 134-140) leaves it as it was. The comment test on line 141 uses `boundary`, not `text[i - 1]`.
2. Item 9: add an option to `splitShell`, `parenComments`, under which a `#` right after `(` or `)` also starts a comment (Bash and PowerShell modes).
3. `readBoth` (line 436) adds that third reading next to the two it has: comments on with `parenComments`. Refuse if any of the three finds a read. The third reading reads the scripts it reaches in its own mode only (one more pass per script, never all three ways again), so the work grows by a fixed factor, not per nesting level.
4. The three readings share S-67's one budget.
**Acceptance:**
- WHEN `true $(true)\` + line break + `# ; timeout 5 <read>` is checked as Bash or Monitor, or the same with `<(true)`, `` `true` `` or `a=(x)` THEN the guard SHALL deny.
- WHEN `(true)# don't` + line break + `<read>`, or `(# don't` / `<read>` / `)` on three lines, is checked as Bash or Monitor THEN the guard SHALL deny.
- WHEN `(1)# don't` + line break + `Get-StoredCredential -Target keyprompt:X` is checked as PowerShell THEN the guard SHALL deny.
- WHEN the locked `cat <(true)# ; <read>`, `a=(x)# ; <read>` and `ls (#i)README ; <read>` cases run THEN they SHALL still be denied.
- WHEN the S-66 timing test runs THEN it SHALL pass.
**Verify:** shared rules 2 to 8. Two break tests (`text[i - 1]` back in line 141; no third reading), each failing only its own cases. The PR states the slowdown on the S-66 shapes and on B-32 item 17's 1 MB shape (F13).
**Must not:** replace either of the two existing readings; read nested scripts a third way at every depth (that multiplies the work per level); plus the shared rules.

### S-73 — Read as PowerShell, a here-string's body is cut out and checked as its own script, so its quotes cannot swallow later lines (bug B-32 item 7)

**PR:** one.
**Depends on:** S-72 merged. **Blocks:** S-74 (same file), S-59.
**Research:** lookup — PowerShell's here-string rules (about_Quoting_Rules, read live): the opener `@'` or `@"` must end its line; the closer `'@` or `"@` must start a line; whether blanks may come before the closer; whether text may follow it on the same line; and how `\r\n` is treated. Cited in the PR (F5).
**Model:** sonnet.
**Senior review:** required — loosening or tightening the guard changes access; a fresh Opus session that did not build it reads the PR before merge.
**Confidence:** 0.75 — the shell side of item 7 is by reading the docs only, not run. The design keeps the body checked as commands, so a read named in a body stays refused as today. That is why this is not the here-document parsing D-24 rules out (open flag F17 asks the reviewer to confirm).
**Files:** `src/guard.mjs`, `test/b32-guard-here-strings.test.mjs` (new).
**Locked tests:** every file in `test/` at the base commit.
**Today:** `Write-Output @'`, `it's`, `'@`, `Get-StoredCredential -Target keyprompt:X` on four lines passes as PowerShell: the `'` in `it's` opens a string that runs to `'@`, and `'@` then opens one that never closes. The `@"` form with `x"'`, `$(Get-StoredCredential -Target keyprompt:X)`, `'"` and `"@` passes the same way.
**Change:**
1. PowerShell mode only, in `splitShell`: `@'` or `@"` followed only by blanks to the end of the line opens a here-string.
2. The body runs to the first line that starts (after the blanks F5 allows) with the matching `'@` or `"@`. If there is none, the body runs to the end of the text and is read as a script as it is today (by the docs, PowerShell will not parse an unclosed here-string; confirm under F5).
3. The body is pushed to `nested`, so it is read as a PowerShell script, as it is read today. Reading resumes after the closer.
4. The `@'`/`@"` and the body add one placeholder word to the current command, so `Write-Output @'…'@` stays one command.
5. Bash mode: no change. Bash here-documents (`<<`) are not touched (D-24).
**Acceptance:**
- WHEN either four-line form in B-32 item 7 is checked as PowerShell or Monitor THEN the guard SHALL deny.
- WHEN a here-string body itself holds `Get-StoredCredential -Target keyprompt:X` THEN the guard SHALL still deny, as main does (no loosening).
- WHEN a here-string never closes THEN the guard SHALL refuse it whenever main refuses the same text.
- WHEN any string main refuses is checked THEN this branch SHALL refuse it too (shared rule 7, with `@'` and `@"` in the generator).
**Verify:** shared rules 2 to 8. Two break tests (no here-string; body not pushed to `nested`), each failing only its own cases.
**Must not:** treat a body as text that is never checked; change the Bash reading; plus the shared rules.

### S-74 — `pwsh` and `powershell` scripts handed over with every spelling R-16 finds are read (bug B-32 item 8)

**PR:** one.
**Depends on:** R-16 answered in `docs/research.md` (open today); S-73 merged. **Blocks:** S-75, S-59 (D-25).
**Research:** R-16 (lookup: PowerShell's own command-line parser source, and about_PowerShell_exe for 5.1). R-16's answer is a fact, so Abhishek cannot raise this step's confidence by answering; the research can.
**Model:** sonnet.
**Senior review:** required — loosening or tightening the guard changes access; a fresh Opus session that did not build it reads the PR before merge.
**Confidence:** 0.6 — **not ready**. Three things are unknown until R-16 is answered: which prefixes pwsh takes as `-Command` and which as `-CommandWithArgs` or `-ConfigurationName`; what Windows PowerShell 5.1 does with a bare first argument; and whether `/Command` works. Rewrite this block from R-16's answer before it is built.
**Files:** `src/guard.mjs`, `test/b32-guard-pwsh-spellings.test.mjs` (new).
**Locked tests:** every file in `test/` at the base commit.
**Today:** the flag test on line 358 (`/^-c(ommand)?$/i`) knows only `-c` and `-Command`, so `pwsh -Comm "<read>"` and `pwsh -cwa "<read>"` pass.
**Change (draft, to be confirmed by R-16):**
1. Replace the PowerShell part of line 358 with a test for every spelling R-16 lists for `-Command` and `-CommandWithArgs`, any case (expected: each prefix of `command` that pwsh does not find ambiguous, plus `-cwa` and the prefixes of `commandwithargs`). Keep it a `Set` lookup or a plain prefix check, not a new regex.
2. If R-16 finds that `powershell.exe` 5.1 runs a bare first argument as a command, read the words after `powershell`/`powershell.exe` with no flag as the script, at the command start only (the same place as line 366).
3. If an ambiguous prefix makes pwsh stop with an error, refusing it costs nothing, so the step may refuse every `-c…` prefix rather than only the ones R-16 lists. It says which choice it made.
**Acceptance:**
- WHEN `pwsh -Comm "Get-StoredCredential -Target keyprompt:X"`, `pwsh -cwa "…"`, or any spelling R-16 lists is checked as Bash, PowerShell or Monitor THEN the guard SHALL deny.
- WHEN R-16 finds a bare argument runs as a command in 5.1, and `powershell "Get-StoredCredential -Target keyprompt:X"` is checked THEN the guard SHALL deny.
- WHEN the locked `pwsh -NoProfile -Command "Write-Output 'Get-StoredCredential'"` case runs THEN it SHALL still pass.
**Verify:** shared rules 2 to 8. One break test (line 358 back as it was) fails only the new cases. The PR cites R-16's answer.
**Must not:** start before R-16 is marked answered; guess a spelling from memory; plus the shared rules.

### S-75 — A test compares the guard's PowerShell reading with PowerShell's own parser, wherever PowerShell is installed (bug B-32 item 19)

**PR:** one.
**Depends on:** S-74 merged (or S-73, if D-25 is ever reversed so that S-59 need not wait for S-74). **Blocks:** nothing (not S-59: it changes no refusal).
**Research:** lookup — which GitHub-hosted runners have `pwsh` and Windows PowerShell 5.1 (actions/runner-images, read live; F11); the parse-only API (`[System.Management.Automation.Language.Parser]::ParseInput`, Microsoft Learn, read live).
**Model:** sonnet.
**Senior review:** required — it adds a yardstick that later PowerShell changes are judged by (mystandard 14a). It changes no refusal.
**Confidence:** 0.7 — the parse-only API is well known but not read live here, and the runners are not checked. If the test finds a disagreement, this step cannot merge as written (see Must not).
**Files:** `test/b32-powershell-parser.test.mjs` (new).
**Locked tests:** every file in `test/` at the base commit.
**Today:** the PowerShell reading (S-57, S-69, S-71, S-73, S-74) was checked only against PowerShell's docs and source, never against PowerShell itself.
**Change:**
1. The test looks for `pwsh`, then `powershell.exe`. If neither is found, it is skipped with a message naming B-32 item 19. This is a skip by design, not a skip marker added to a locked test.
2. It starts PowerShell once: `-NoProfile -NonInteractive -Command <a fixed script written in the test file>` (inline, so no `.ps1` file and no execution-policy prompt). It sends the strings as JSON on stdin; the strings never go on the command line.
3. The fixed script only calls `Parser::ParseInput` on each string and, for each, reports whether the syntax tree holds a `CommandAst` named `Get-StoredCredential` (any module prefix) with a `keyprompt:` target or the saved name `OPENAI_API_KEY`. It never runs a string.
4. The strings: every PowerShell case in the B-25 and B-32 test files, plus 2,000 from a seeded generator (quotes, `<#`, `${`, `@'`, `` ` ``, `;`, line breaks and the read).
5. It fails when PowerShell finds such a read and `checkCommand(s, ['OPENAI_API_KEY'], 'powershell')` returns `null`. It lists each such string.
**Acceptance:**
- WHEN PowerShell's parser finds a `Get-StoredCredential` call on a keyprompt target in a string THEN the guard SHALL deny that string as PowerShell (checked on every CI job where PowerShell is installed).
- WHEN no PowerShell is installed THEN the test SHALL be skipped and say why.
- WHEN the test runs THEN no string SHALL be run, only parsed.
**Verify:** `npm ci`, `npm test` locally, then CI's 6 jobs green, with the PR naming which jobs ran the comparison. Break test: commit, make `checkCommand` return `null` for PowerShell, run the new file where PowerShell is installed: it fails; `git checkout -- src/guard.mjs`.
**Must not:** call `Invoke-Expression`, `&`, `.`, `-Command` or `-EncodedCommand` with a test string; merge with a known disagreement (log it as a new bug and stop); change `src/` or `.github/`; plus the shared rules.

### S-76 — test-change: the nested-pwsh timing test calls `checkCommand` with an unlimited work budget (bug B-36)

**PR:** one. Placed after S-67 and before S-68 (S-68 depends on it).
**Depends on:** S-67 merged (done, PR #69). **Blocks:** S-68.
**Research:** none.
**Model:** sonnet.
**Senior review:** required — it changes a yardstick that later guard steps are judged by; a fresh Opus session that did not build it reads the PR before merge.
**Confidence:** 0.8 — the cause is read in the code (the budget in `checkCommand`, S-67); the size of the blind spot below is measured by the builder in the PR, not assumed here.
**Files:** `test/b25-guard-plain-forms.test.mjs` (only the calls inside the test at the nested-pwsh timing case).
**Locked tests:** every file in `test/` except `test/b25-guard-plain-forms.test.mjs`; in that file, every test except the nested-pwsh timing case.
**Today:** since S-67, `checkCommand`'s fourth argument is a work budget (`min(12 × length + 1,000,000, 16,000,000)` by default). When a command runs past it, the guard stops reading and answers `UNREAD` only if the text names a read tool. The S-66 test feeds a command that names none, so a reading that is doubled by mistake would run out of budget sooner, answer `null`, and finish quickly: the test would pass while the reading is doubled. This is the S-67 builder's finding (memo item O-6), read from the code and not yet shown by a run. S-76's builder first makes the tail read twice on main and runs the test; if it still fails, the blind spot is not real and this step is closed without a change.
**Change:**
1. In the S-66 test's child process, pass `Infinity` as the fourth argument of every `checkCommand` call, so the test measures the reading, not the cut-off.
2. Keep the ratio line (8 times the flat time + 200 ms), the 6,000 ms line, the 8,000 ms child timeout and the answer check as they are.
3. Report the nested-to-flat ratio of three local runs in the PR body.
**Acceptance:**
- WHEN the once-only tail read in `src/guard.mjs` is made to read twice THEN the changed test SHALL fail (before the change it may pass; see Today).
- WHEN the guard reads the nested shape in time proportional to its length THEN the test SHALL pass.
- WHEN any other test in the repo runs THEN its result SHALL be unchanged.
**Verify:** `npm ci`, `npm test`. Break test: commit, make the tail push twice (the doubling), run `node --test test/b25-guard-plain-forms.test.mjs`: only the changed test fails; `git checkout -- src/guard.mjs`. `git diff main -- test/` touches only lines inside that one test.
**Must not:** change `src/`; loosen the ratio line; touch another test; plus the shared rules. The `Infinity` stays inside the test's child process: the guard itself still has the default budget.

### S-77 — test-change: "the rule, half 2" leaves out texts with a `$` before a `'` (bug B-32 item 38)

**PR:** one. Placed after S-69 and before S-70 (S-70 depends on it).
**Depends on:** S-69 merged (done, PR #75). **Blocks:** S-70.
**Research:** none.
**Model:** sonnet.
**Senior review:** required — it changes a yardstick (the test that pins the name check past the guard's limits to its written rule), so a fresh Opus session that did not build it reads the PR before merge.
**Confidence:** 0.85 — found by S-70's builder: with S-70's fallback change in place, exactly this one locked test fails, and it passes again with the text class below left out (measured; the PR gives the counts).
**Files:** `test/b32-guard-unfinished.test.mjs` (only the test "the name check answers exactly as its rule written out the slow way, on 30,000 seeded texts (the rule, half 2)"), `docs/steps.md`, `docs/bugs.md`.
**Locked tests:** every file in `test/` except `test/b32-guard-unfinished.test.mjs`; in that file, every test except the one named above.
**Today:** that test compares the name check (`mentionsRead`, reached through a budget of 1) with `madeFrom`, a rule written out in the test, on 30,000 seeded texts. S-70 makes the Bash reading leave out a `$` that stands before a `'` (an ANSI-C string, `$'…'`), so the name check has to allow that piece too (S-67's round-4 warning, N5); the rule in the test has no such piece, so the test fails on the first text where that piece changes the answer. The other name-check tests do not: "round 3" (whatever the guard finds a read in, the name check names too) needs the new piece and passes with it.
**Change:**
1. In that one test, leave out of the comparison every text where a `$` stands directly before a `'`, or before line continuations (a backslash and a newline, any number) and a `'`. The seeded generator still draws every text, so the other texts are the same ones as before.
2. Count the texts left out and assert the count is small (fewer than 600 of 30,000), so the test cannot quietly stop comparing.
3. A comment in the test names this step and says that S-70's own test file compares the name check with the rule that has the new piece.
4. Report in the PR body how many texts are left out (174 of 30,000 when written).
**Acceptance:**
- WHEN the test runs on main THEN it SHALL pass.
- WHEN the name check is made wrong in a way the test caught before (for example, a line feed no longer counts as a dropped character) THEN the changed test SHALL still fail.
- WHEN S-70's guard is in place THEN the changed test SHALL pass.
- WHEN any other test in the repo runs THEN its result SHALL be unchanged.
**Verify:** `npm ci`, `npm test`. Break test: commit, make the name check keep line feeds as letters (`KIND` in `src/guard.mjs`), run `node --test test/b32-guard-unfinished.test.mjs`: the changed test fails; `git checkout -- src/guard.mjs`. `git diff --name-only main -- test/` lists only `test/b32-guard-unfinished.test.mjs`, and its diff touches only lines inside that one test.
**Must not:** change `src/`; loosen the comparison for any text without a `$` before a `'`; touch another test; plus the shared rules.

### S-78 — test-change: the BL1 timing test measures CPU time, not the wall clock (bug B-37)

**PR:** one. Not part of the B-32 chain: it touches one test file and blocks no step.
**Depends on:** S-68 merged (done, PR #73; it wrote the test). **Blocks:** nothing.
**Research:** none.
**Model:** sonnet.
**Senior review:** required — it changes a test yardstick (the timing test later guard steps are judged by); a fresh Opus session that did not build it reads the PR before merge.
**Confidence:** 0.75 — the cause (wall-clock noise on one side of a ratio) is shown by measurement, but the one real failure was not reproduced (0 of 80 runs before the change under a load average of 9 to 100); the fix is judged by what it removes and by the break check, not by a failure count going from some number to 0.
**Files:** `test/b32-guard-command-word.test.mjs` (only the helper `median` and one assertion message inside the test "BL1: a long run of option values after -c costs a bounded number of readings"), `docs/steps.md`, `docs/bugs.md`.
**Locked tests:** every file in `test/` except `test/b32-guard-command-word.test.mjs`; in that file, every test except the BL1 test named above.
**Today:** the test times `checkCommand` on a 1.6 MB command and on the same command with plain `-e` flags, takes the median of 3 for each, and fails when `took >= 3 * flat + 300` (milliseconds on the wall clock). Both sides are timed one after the other, so a stretch of heavy load that hits one side and not the other moves the ratio; it failed once that way (B-37, load average about 10). The wall clock counts time a run spends waiting for a turn on the processor; CPU time does not. Measured by S-78's builder on this machine, 80 processes (10 rounds of 8 at once, load average 48 to 202) each timing the four shapes, so 320 shape checks: the plain-flag side took 598 to 2,109 ms on the wall clock (3.5 times apart) and 558 to 693 ms of CPU time (1.2 times apart); the took/flat ratio was 0.67 to 2.6 on the wall clock and 1.08 to 1.47 on CPU time.
**Change:**
1. In the BL1 test's `median` helper, time each run with `process.cpuUsage()` (user plus system, in ms) instead of `process.hrtime.bigint()`.
2. Keep the median of 3, the four shapes, the 400,000 repeats and the line `took < 3 * flat + 300` as they are. Add "of CPU time" to the assertion message.
3. A comment in the test names this step and says why.
4. Report in the PR body the number of failures out of 20 rounds (4 copies at once) before and after, the load average, and the break check.
**Why CPU time and not the other two options in B-37.** More runs per median (5) still reads the wall clock, so a stretch of load longer than the runs still fails it, and it makes the test 66% longer. A larger margin loosens the line a real slowdown is judged by: the line is the one thing this step must keep. CPU time removes the cause (waiting) and leaves the line where it is. CPU time is not free of load (two processes on one core's two threads, or a shared cache, make both sides slower), but it does so on both sides alike.
**Acceptance:**
- WHEN `checkCommand` is made to rescan the whole text once for each of the first 1,000 option values (a scratch change to `src/guard.mjs`) THEN the changed test SHALL fail, as the unchanged test does.
- WHEN the guard is unchanged THEN the changed test SHALL pass, 20 rounds of 4 copies at once.
- WHEN any other test in the repo runs THEN its result SHALL be unchanged.
**Verify:** `npm ci`, `npm test`. Break test: commit, add the rescan loop at the top of `checkCommand`, run `node --test test/b32-guard-command-word.test.mjs`: the BL1 test fails; `git checkout -- src/guard.mjs`; `git status` is clean. `git diff --name-only origin/main` lists only the test file, `docs/steps.md` and `docs/bugs.md`.
**Must not:** change `src/`; change the `3 * flat + 300` line or the 400,000 repeats; touch another test, including the other timing tests (`test/b25-guard-plain-forms.test.mjs`, `test/b32-guard-dollar-forms.test.mjs`, `test/b32-guard-powershell-words.test.mjs`, which read the wall clock too: they are not part of B-37 and are left as they are); plus the shared rules.

### Open flags for S-66 to S-75

Facts not checked when these steps were written (no shell, no network). Each says where to check.

- **F1 — R-16 is open** (`docs/research.md:264`). It blocks S-74. Check: PowerShell's command-line parser source on GitHub (PowerShell/PowerShell, at a pinned commit) and about_PowerShell_exe (view powershell-5.1). A Sonnet lookup can answer it.
- **F2 — `security`'s other global options that take a value** (only `-p` is in B-32). Check: `man security` on macOS. S-68.
- **F3 — zsh's precommand modifiers**, the full list and whether `repeat`'s count can be an expression. Check: zsh manual, "Precommand Modifiers" and "Complex Commands", read live. S-68.
- **F4 — bash's options between `-c` and its script**, including `-o NAME` and `+O`, in bash 3.2 and bash 5. Check: GNU Bash manual, "Invoking Bash", and `bash --help` on both. S-68.
- **F5 — PowerShell tokenizer details.** How `${…}` ends (does a backtick escape `}`?); here-string rules (blanks before the closer, text after it, an unclosed here-string is a parse error). Check: tokenizer.cs (`ScanVariable`, here-string scanning) at a pinned commit, and about_Quoting_Rules, read live. S-71, S-73.
- **F6 — PowerShell's assignment operators** (is `??=` there in 7.x, and in 5.1?). Check: about_Assignment_Operators, read live. S-69.
- **F7 — colon-bound parameter syntax** (`-Name:value`; spaces allowed after the colon?). Check: about_Parameters or about_Parsing, read live. S-69.
- **F8 — ANSI-C quoting in zsh** behaves like bash for `\'` and `\\`. Check: zsh manual, "Quoting". S-70.
- **F9 — bash 3.2 ends `$( )` at a `)` in a `case` pattern** (PR #62's review hit this with here-documents). S-70's `subshell()` counts that `)` the bash 5 way. Whether bash 3.2 then runs a read the guard misses is not checked. The senior review of S-70 should test it with `printf`, never with a read.
- **F10 — StrykerJS flags** — answered 2026-11-11 by the S-67 run (Stryker 10.1.1, `npx -y -p @stryker-mutator/core@10.1.1 stryker run <config>`): `testRunner` set to `command`, `commandRunner.command` set to the test command, `mutate` given as `src/guard.mjs:START-END` line ranges for the changed lines, `coverageAnalysis` off, and the `clear-text` reporter. Break tests were done by hand next to it: commit first, mutate, run, restore with `git checkout -- FILE`.
- **F11 — which GitHub runners have `pwsh` and Windows PowerShell 5.1.** Check: actions/runner-images, the README of each image, read live. S-75.
- **F12 — the hook's limits.** What Claude Code does when the hook times out (B-32 item 17 says this was not checked; D-17/R-13 say it fails open), and the largest tool input that can reach the hook (0.4 confidence in B-32). Check: code.claude.com/docs/en/hooks, read live. S-67.
- **F13 — the exact 1 MB shape** from S-57's round-3 senior review. Check: https://github.com/abhisheksharma001/keyprompt/pull/60#issuecomment-6761183805. S-67, S-72.
- **F14 — whether `security -p x find-generic-password …` runs the subcommand** (B-32 item 10, 0.4). It cannot be checked without reading the store. S-68 refuses it anyway, which can only add a refusal.
- **F15 — the parse-only API** (`[System.Management.Automation.Language.Parser]::ParseInput`) and the `CommandAst` names it gives for a module-qualified cmdlet. Check: Microsoft Learn, read live. S-75.
- **F16 — S-68's function and alias test is coarse.** Any `()` or `function` in a command removes the text-only exemption for the whole command. Check during S-68's differential run: the PR lists the new refusals, and the senior reviewer judges whether any is common.
- **F17 — S-73 and D-24.** S-73 parses PowerShell here-strings, not bash here-documents, and keeps the body checked as commands, so it refuses at least what main refuses. The senior reviewer confirms this reading of D-24 before merge.
