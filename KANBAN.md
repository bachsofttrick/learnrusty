Backlogs:
1/ Future scope: authentication and multiple learners, real sandboxed Rust compilation, expanded projects. These are outside the first release; never expose this trusted single-user app publicly without access control.

In progress:
1/ Foundation worker: scaffold React/Vite/Express/TypeScript tooling; SQLite persistence; validated API; isolated unit/integration tests. Contract: docs/agent-docs/architecture.md and shared/types.ts.
2/ Curriculum worker: write 24 substantive lessons in 6 modules from beginner to advanced, unique knowledge checks, 12 fill-blank challenges, and integrity tests. Own content/ only.
3/ Frontend worker: polished responsive dashboard, curriculum search/filters, lesson reader/quizzes, bookmarks, practice, notes and resources. Own src/, public/, index.html.
4/ Manager: review integration, run all gates, launch 0.0.0.0:8100, test through Playwright MCP at localhost:8100, maintain reports and small commits.

Review:
1/ Awaiting implementation. Verify zero-progress defaults, XP idempotency, restart persistence, malformed input, accessible keyboard/mobile flows, and browser console.

Done:
1/ Read autonomous brief, inspected clean initial repository, researched official framework/SQLite/Rust docs, selected stack and documented shared API/ownership contract.
