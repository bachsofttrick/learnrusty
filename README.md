# learnrusty

A personal workspace for learning Rust, from your first `fn main()` to ownership, traits, concurrency and advanced language concepts.

## Run locally

Requires **Node.js 26** and Bun.

```sh
bun install
bun run dev
```

Open **http://localhost:8100**. The development server binds to `0.0.0.0:8100` for remote-browser access.

```sh
bun run typecheck
bun run lint
bun run test
bun run build
node scripts/smoke-production.mjs
bun run start
```

The production command serves the built application and API from one process. Build before starting production.

## Your learning workspace

- Follow 24 lessons across six modules, with beginner, intermediate and advanced topics.
- Read explanations and Rust examples, then complete each lesson's knowledge checks.
- Solve 12 focused fill-in-the-blank challenges with hints and immediate feedback.
- Bookmark lessons, keep a personal notebook, and set a weekly learning goal.
- Track your actual completion, XP, activity and streak. Progress starts at zero.
- Continue exploring with curated official Rust resources.

Practice checks specific missing expressions against accepted answers. It does **not** compile arbitrary Rust. Use [Rust Playground](https://play.rust-lang.org/) for compilation and execution.

## Storage and deployment

SQLite stores progress, bookmarks, notes and settings at `data/learnrusty.sqlite` by default. Set `DATABASE_PATH` to change the location. Application data and generated assets are excluded from Git. See [the operating guide](docs/agent-docs/operations.md) for backup and verification.

This release is a **trusted, single-user workspace**. Anyone who can reach the server can read and change that workspace. Use a trusted network or an authenticated reverse proxy. Add authentication and per-user data isolation before public or multi-user deployment.

## Project context

- [Architecture and API contract](docs/agent-docs/architecture.md)
- [Operations and data semantics](docs/agent-docs/operations.md)
- [Acceptance scenarios](docs/agent-docs/acceptance.md)
- [Build report](BUILD-REPORT.md)
- [Agent kanban](KANBAN.md)

Curriculum explanations are original summaries informed by [The Rust Programming Language](https://doc.rust-lang.org/book/). Lessons link to official references for deeper study.
