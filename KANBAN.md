Backlogs:
1/ Optional next release: authentication and per-user SQLite records before public/multi-user deployment. Current API is deliberately a trusted single-user workspace; anyone with network access can read/change its data. See docs/agent-docs/operations.md.
2/ Optional learning expansion: compiler-verify examples with Rust 2024 Edition; add larger projects and a separately sandboxed real Rust execution service. Current 12 exercises check specific blanks and link to the official Playground.
3/ Optional quality expansion: commit a standalone browser automation suite and run a full accessibility/assistive-technology audit. Current Playwright MCP acceptance and its limitations are recorded in docs/agent-docs/verification.md.

In progress:
1/ None. First release complete. Continue from AGENTS.md and docs/agent-docs/architecture.md; preserve the shared API contract in shared/types.ts.

Review:
1/ No outstanding release-blocking findings. Bun typecheck, lint, all 15 tests, build and production restart smoke pass. The original npm-based release also passed its dependency audit. All six routes fit widths320/390/768/1440; browser workflows, error recovery, literal note rendering and stale-response safety passed.

Done:
1/ Read autonomous brief, inspected clean initial repository, researched official framework/SQLite/Rust docs, selected stack and documented shared API/ownership contract.
2/ Curriculum: 6 modules, 24 lessons, 48 knowledge checks and 12 exercises. Corrected blank/answer mismatches, added exact reconstruction checks, varied quiz answer positions and guarded their distribution. Rust examples remain reference-reviewed rather than compiler-verified.
3/ Backend: Express5 with built-in SQLite, validated routes, private seed answers, persistent progress/bookmarks/notes/goals, atomic idempotent XP, Monday UTC weeks and deterministic30-day activity/streak calculations. Vite8/Vitest5 compatibility and same-port HMR verified.
4/ Frontend: responsive dashboard and mobile navigation; searchable level-filtered curriculum; saved lessons; native-radio quizzes with retry/next lesson; fill-blank practice with hints and explicit prompts; lesson-linked notebook CRUD with native delete dialog; six curated resources. Reading text/focus and pending-form state hardened.
5/ Verification: 15 unit/integration tests cover all lessons/challenges and API boundaries. Production smoke uses its own temporary database on8101. Playwright MCP tested localhost8100 with isolated data/browser-acceptance.sqlite. The default data/learnrusty.sqlite remains fresh; never clear it during future acceptance.
6/ Handoff: README.md, BUILD-REPORT.md, AGENTS.md, architecture/operations/acceptance/QA/verification docs updated. Small coherent Git commits record delivery. Run bun run dev for0.0.0.0:8100; production bun run build then bun run start; full gates and smoke commands are in README.md.
7/ Package manager: migrated package-lock.json to bun.lock, pinned Bun 1.4.4 in package.json, updated operational commands and production smoke launcher. Bun typecheck, lint, tests, build and production smoke passed after migration.
