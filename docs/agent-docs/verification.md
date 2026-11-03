# Verified release evidence

Session date: 2026-11-03. Tests were run against this repository, not a mock application.

## Command gates

- `bun run typecheck`: passed.
- `bun run lint`: passed.
- `bun run test`: 15 tests passed across three files. Coverage includes content integrity/reconstruction, all 24 lesson and 12 challenge completions, all accepted challenge alternatives, answer privacy, validation, concurrent XP idempotency, UTC day/week/streak boundaries, bookmarks, notes, settings, and on-disk persistence.
- `bun run build`: passed. Both production client assets and bundled server were generated.
- `node scripts/smoke-production.mjs`: passed. A separate production process on port 8101 served built HTML/JavaScript and SPA deep links. The test verified zero defaults, private-answer field exclusion from client assets, note CRUD, and bookmarks/notes/goals after an actual process restart. Its temporary database was removed afterwards.
- Dependency audit in the original npm-based release: zero reported vulnerabilities.
- `git diff --check`: passed.

## Playwright MCP browser acceptance

Connected to `http://localhost:8100` with the remote Playwright MCP browser. Mutating acceptance used `DATABASE_PATH=/app/data/browser-acceptance.sqlite`, separate from the fresh learner workspace.

- Fresh dashboard: 0/24 lessons, 0/12 challenges, 0 XP, zero streak.
- Quiz: a partial submission remained disabled; a wrong answer earned no completion/XP. Correct answers earned 35 XP and one completion. Reload and repeat earned no duplicate XP. The next-lesson action changed lessons and reset selected answers.
- Bookmark: saved, survived reload, and appeared as the only saved lesson in the path filter.
- Path: 24 lessons; Advanced filter showed eight; search matched a lifetime lesson; unmatched search showed its empty state.
- Practice: hints reveal/hide, wrong answer feedback with zero award, correct greeting expression with 20 XP, reload/repeat with zero duplicate award, and difficulty changes resetting answer/hint/feedback.
- Goal: changed to seven and survived reload. An intercepted server failure produced a visible error and restored the previous goal.
- Notebook: created a lesson-linked entry, reloaded, searched, edited, followed its lesson link, canceled deletion with Escape, and explicitly deleted it. The safe Keep note action initially received focus in the native dialog.
- Note safety: an `<img onerror>` plus `<script>` payload remained literal after persistence/reload; neither executable elements nor the injected window flag appeared.
- Navigation: global search with Enter, browser back, module-specific navigation and the mobile navigation menu worked.
- Error recovery: an intercepted dashboard 503 produced an alert; removing the interception and pressing Retry recovered the current lesson.
- Stale fetch: delayed the first lesson response, navigated to a lifetime lesson, then released the old response. The current lesson remained unchanged.
- Pending mutations: delayed a practice response and verified its expression input was disabled; pressing Enter did not create a second check. Delayed a quiz response and verified its radio choices were disabled. Native radio pointer checks also passed.
- Resources: six cards have HTTPS destinations and open in a separate tab. Destination attributes were checked; this does not claim live validation of every third-party page.
- Layout: all six routes fit at widths 320, 390, 768 and 1440 without document-level horizontal overflow. Lesson body and practice prompt text measured 16 px. Long code remains internally scrollable.
- Keyboard: native quiz radios respond to Space and arrow keys; the focused radio and surrounding label have visible outlines. The delete dialog focuses the safe action and dismisses with Escape. This is targeted accessibility evidence, not a full WCAG audit.
- After normal reloads: browser console reported zero errors and zero warnings. Earlier deliberately intercepted 503/500 responses were expected test failures; the final normal session was checked separately.

## Findings caught and corrected

1. Mismatched challenge blanks/prompts and answer punctuation; added reconstruction tests.
2. Predictable first-position quiz answers; distributed correct positions and added a distribution test.
3. Older Vite/Vitest tooling could not resolve Node SQLite; upgraded compatible tools and verified the dependency audit.
4. Remote HMR tried an unreachable separate port; explicitly attached it to the app HTTP server and configured the client port.
5. Quiz option-index validation and oversized-body status handling; added boundary tests.
6. Weekly activity rendered 30 dates and mislabeled practice as lessons; displays the last seven learning-activity dates.
7. Missing mobile shell styles retained the desktop offset and widened the page to 693 px at a 390 px viewport; added proper off-canvas navigation and responsive layout, then reran every route at four widths.
8. Small reading text, invisible native-radio focus, missing expression prompts and static next-lesson text; corrected and checked in the actual browser.

## Deliberate limits

The app has one shared learner and requires trusted network access or an authenticated proxy. Practice checks specific missing expressions and does not compile Rust. Curriculum examples were reference-reviewed, not `rustc`-compiled. A full assistive-technology/accessibility audit and a committed standalone browser automation suite remain optional follow-up work.
