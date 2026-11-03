# LearnRusty agent documentation index

Start with [KANBAN.md](KANBAN.md) for current work and [BUILD-REPORT.md](BUILD-REPORT.md) for delivery history, then read the architecture before changing the application.

## Documentation in `docs/agent-docs/`

- [Architecture and delivery contract](docs/agent-docs/architecture.md): product scope, stack, API contracts, input bounds, UTC semantics, ownership and research references. Read before implementation.
- [Operations and data semantics](docs/agent-docs/operations.md): development/production startup, SQLite configuration, backups, test isolation and deployment security. Read before running or deploying the app or touching learner data.
- [Acceptance scenarios](docs/agent-docs/acceptance.md): repeatable command gates and desktop/mobile, persistence and safety checks. Use when validating changes.
- [Verified release evidence](docs/agent-docs/verification.md): recorded test results, browser coverage, corrected findings and deliberate limitations. Consult for what has actually been verified; rerun checks after changes.
- [First-release contract QA review](docs/agent-docs/qa-review.md): historical risk checklist and subsequent release closure. Read the closure alongside the original findings.

Keep detailed project documentation in `docs/agent-docs/` and update this index whenever documents are added, moved or removed.

## Working rules

- Build a real single-user Rust learning platform with SQLite persistence. Preserve honest statistics and accessible beginner-to-advanced content.
- Shared API types live in `shared/types.ts`. Keep route validation and data access server-side; UI lives in `src/`, curriculum in `content/`.
- Runtime is Node 26 and package management uses Bun. Start the app with `bun run dev`; bind `0.0.0.0:8100`. Test with Playwright MCP against `http://localhost:8100`.
- Required gates: `bun run typecheck`, `bun run lint`, `bun run test`, `bun run build`.
- Delegate implementation to `worker-agent` subagents with non-overlapping file ownership. Coordinate contract changes centrally.
- Keep source files around 500 lines or less. Update build report and kanban as work progresses. Commit small, coherent changes often.
- Git author and committer: `bachsofttrick <xuanbach1307@gmail.com>`. Use imperative commit messages, at most three lines, without em dashes or co-author attribution.
- Do not commit databases, node_modules, build artifacts or secrets. Do not add arbitrary code execution to the server. Practice is an explicitly labeled deterministic fill-in-the-blank checker.
- The `.codegraph` directory currently contains an empty index. Use ordinary source tools if explore returns no indexed source; do not initialize or reindex without user direction.

## Current release map

- `server/app.ts`: validated API, dashboard calculations and development/production asset handling. `server/database.ts`: SQLite schema and opening. `server/index.ts`: single HTTP listener.
- `content/curriculum.ts`: exports six modules, 24 lessons and 12 challenges; lesson data is split by module. Correct quiz positions vary; preserve reconstruction and distribution tests when editing content.
- `src/App.tsx`: shell, hash routes, global search and shared refresh. `src/views/`: dashboard/path/lesson/practice/notebook/resources. CSS is split by responsibility; `src/mobile.css` contains the responsive shell and must remain imported last.
- `tests/server.test.ts`, `tests/learning-journey.test.ts`, `content/curriculum.test.ts`: 15 passing unit/integration tests. `scripts/smoke-production.mjs`: independent production/restart check on port 8101.
- Vite HMR shares the app HTTP server and client port8100. `middlewareMode: { server }` alone does not attach HMR; preserve the explicit `hmr` configuration.
