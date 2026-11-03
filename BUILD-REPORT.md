# LearnRusty build report

## Session: 2026-11-03

### Scope and decisions
I am building a single-learner learning platform with a complete beginner-to-advanced learning path, knowledge checks, targeted code practice, bookmarks and a personal notebook. Progress, XP, activity, goals and notes persist in SQLite. A fresh installation starts with zero progress.

I selected React, TypeScript, Vite, Express 5 and the Node built-in SQLite API. This keeps one process and one database file, avoiding external services and native database build dependencies. The installed runtime is Node v26.12.1. The UI will use an editorial off-white, charcoal and rust-orange palette with a persistent sidebar and a clear learning hierarchy.

### Research and coordination
- Read the user brief in `prompt.txt` and the initial repository. The repository contains no application source; the codegraph index is empty.
- Consulted current React, Express and Vite documentation through Context7, the official Node SQLite API and the official Rust Book. References and precise API contracts are in `docs/agent-docs/architecture.md`.
- Established `shared/types.ts` and delegated non-overlapping foundation, curriculum and frontend work to worker agents.
- Practice is explicitly scoped to fill-in-the-blank validation. The application will link to Rust Playground for real execution rather than claim to compile Rust.

### Verification
The first release is implemented. Typecheck, lint, all 15 unit/integration tests, production build, production restart smoke, and dependency audit pass. Remote Playwright MCP acceptance passed desktop/mobile learning, practice, notebook, persistence and error-recovery workflows. Detailed evidence and limitations are in `docs/agent-docs/verification.md`.

### Curriculum delivery and review
- The curriculum worker delivered 24 original lessons in six four-lesson modules: getting started, ownership and borrowing, Rust in practice, abstractions, systems Rust and advanced Rust. Each lesson has three explanatory sections, examples, two knowledge checks, a takeaway and an official reference link.
- Added 12 deterministic exercises across all three difficulty levels. My review caught mismatches between several blank templates and their accepted answers (a duplicated macro exclamation mark, an Option pattern prompt, and the leading dot in `.await`). The worker corrected them and added exact reconstruction checks for all 12 canonical answers.
- The curriculum's four integrity/reconstruction tests, TypeScript check and targeted content lint pass. Rust snippets have been reviewed against references but have not been compiled with `rustc`, which is not installed in this environment.

### Integration findings and resolution
- The initial desktop app renders through Playwright MCP at `http://localhost:8100` with actual zero-progress data.
- Review identified integration issues before acceptance: the original test-tool versions failed to resolve Node's SQLite builtin, Vite HMR attempted a separate unreachable port, quiz option indexes needed tighter bounds, and the weekly activity UI incorrectly displayed all 30 API dates. Workers corrected these with focused tests and UI fixes. Current tools include Vite 8.3.5 and Vitest 5.1.0; the original npm-based release's `npm audit` reported zero vulnerabilities.
- An independent contract QA review is in `docs/agent-docs/qa-review.md`. It identifies required evidence rather than claiming implementation success.
- Added a standalone production smoke test at `scripts/smoke-production.mjs` to exercise built assets and SQLite-backed note, bookmark and goal persistence across an actual process restart. It uses an isolated temporary database and port 8101.

### Interface and acceptance
- Delivered a responsive editorial interface with a rust-orange identity, off-white workspace, charcoal/green code hero, honest statistics, module cards and a seven-day activity view. Navigation includes Dashboard, Learning path, Practice, My notebook and Resources.
- Added level/search/bookmark filters, native-radio knowledge checks with explanations and retries, next-lesson navigation, expression prompts and hints, lesson-linked notes, native delete confirmation, visible save/errors and retry handling. Server-side seeds stay out of client assets.
- Browser testing caught a missing mobile-shell breakpoint: the desktop offset widened a 390 px page to 693 px. The frontend worker added real off-canvas navigation and responsive grids, then all six routes passed width checks at 320, 390, 768 and 1440 px. Reading text is 16 px; quiz focus is visible and keyboard-operable.
- Verified SQLite-backed state through browser reloads and a separate production process restart. All mutating browser tests used `data/browser-acceptance.sqlite`; the default learner database was left with zero progress.
- Checked literal rendering of saved script-like note text and delayed-response navigation safety. Intentionally injected API failures showed errors and recovered on retry.
- Added an independent full-journey integration test covering every lesson and challenge, including idempotent retries and completion of the entire path.

### Delivery and remaining boundaries
Code and documentation are committed in coherent increments: architecture, operations, curriculum, backend, answer-distribution review, HMR, frontend and verification. The server is left running on `0.0.0.0:8100` for the learner.

This is a single-user workspace. Public deployment requires access control and per-user isolation. Deterministic practice is explicitly labeled; real Rust compilation is linked through the official Playground. Rust code examples are not compiler-verified, and targeted keyboard checks do not constitute a full accessibility certification.

## Package manager migration

Migrated the npm lockfile to `bun.lock` with Bun 1.4.4. Bun is the package manager and script runner; Node 26 remains the application runtime for the built-in SQLite API. Updated setup, acceptance, operations and smoke-test commands. Bun typecheck, lint, all 15 tests, production build and the production restart smoke passed after migration.
