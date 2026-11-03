# Rustpath agent context

Read `docs/agent-docs/architecture.md`, `KANBAN.md`, and `BUILD-REPORT.md` before continuing work.

- Build a real single-user Rust learning platform with SQLite persistence. Preserve honest statistics and accessible beginner-to-advanced content.
- Shared API types live in `shared/types.ts`. Keep route validation and data access server-side; UI lives in `src/`, curriculum in `content/`.
- Runtime is Node 26. Start the app with `npm run dev`; bind `0.0.0.0:8100`. Test with Playwright MCP against `http://localhost:8100`.
- Required gates: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.
- Delegate implementation to `worker-agent` subagents with non-overlapping file ownership. Coordinate contract changes centrally.
- Keep source files around 500 lines or less. Update build report and kanban as work progresses. Commit small, coherent changes often.
- Git author and committer: `bachsofttrick <xuanbach1307@gmail.com>`. Use imperative commit messages, at most three lines, without em dashes or co-author attribution.
- Do not commit databases, node_modules, build artifacts or secrets. Do not add arbitrary code execution to the server. Practice is an explicitly labeled deterministic fill-in-the-blank checker.
- The `.codegraph` directory currently contains an empty index. Use ordinary source tools if explore returns no indexed source; do not initialize or reindex without user direction.
