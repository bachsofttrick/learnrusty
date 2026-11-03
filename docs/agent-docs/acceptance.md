# Acceptance scenarios

These scenarios define the first release's browser acceptance. Outcomes and command counts belong in `BUILD-REPORT.md`; this document is a repeatable test guide.

## Automated gates

1. `bun run typecheck`: client, shared types, content and server compile cleanly.
2. `bun run lint`: source and tests pass the repository lint policy.
3. `bun run test`: content integrity, isolated SQLite behavior and HTTP integration checks pass.
4. `bun run build`: production client and server artifacts are generated.
5. Start the production process on a separate temporary database/port when supported; verify health, HTML and client assets independently of Vite development middleware.

## Browser on desktop

Use Playwright MCP at `http://localhost:8100`.

1. Verify a fresh dashboard shows honest zeros and a next lesson. Follow Start learning.
2. Open the learning path; search for a specific lesson and filter beginner/intermediate/advanced. Verify the all-results and empty-result states. Clear filters.
3. Open a lesson, review code and reference links, bookmark it, and confirm the bookmark filter finds it after reload.
4. Submit a wrong quiz answer; verify feedback and absence of earned progress. Correct answers, complete, and confirm saved progress and XP after reload. Repeat completion and verify XP is unchanged.
5. Open another lesson after answering a quiz; verify the previous lesson's answers and feedback do not leak into it.
6. Open Practice, filter difficulty, pick a challenge, reveal its hint, submit a wrong answer, then the expected expression. Confirm feedback, solved state and XP after reload; repeat without earning duplicate XP.
7. Add a notebook entry, reload, search it, edit it, cancel a delete, then explicitly confirm deletion. If linked to a lesson, follow its lesson link.
8. Change the weekly goal and reload. Verify saved value and sensible zero/current-week progress.
9. Open Resources; verify official links have real destinations and external link behavior.
10. Use browser back/forward with lesson routes. Navigate by keyboard and confirm visible focus and labeled form controls.
11. Inspect browser console and failed network requests. Check loading/error handling with an intentionally blocked API request if feasible.

## Responsive

1. Resize to 390 x 844. Verify navigation is reachable, controls fit, and document width does not overflow the viewport.
2. Visit dashboard, learning path, lesson, practice and notebook at mobile size. Long code may scroll inside its own container rather than widening the page.
3. Resize to a desktop viewport and verify the shell, hero, statistics and module grid retain a clear visual hierarchy.

## Persistence and safety

1. Reopen an on-disk database and verify completed progress, bookmarks, notes and goal are preserved.
2. Unknown IDs return JSON 404; malformed bodies return 400; wrong but well-formed answers return feedback without awarding XP.
3. Public lesson/challenge endpoints do not expose accepted answer arrays or quiz answer indexes.
4. Render a note containing markup as literal text, not HTML.
5. Automated and browser tests operate on isolated fixtures; user data remains intact.
