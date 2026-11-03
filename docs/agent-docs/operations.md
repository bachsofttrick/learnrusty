# Operations and data semantics

## Startup

Use Node 26. The runtime's built-in `node:sqlite` avoids installing a separate SQLite service. Install with `npm install` (or `npm ci` once the lockfile exists), then run `npm run dev`.

The required development address is `0.0.0.0:8100`; the remote Playwright MCP browser connects to `http://localhost:8100`. A different host in the browser may resolve to a different machine.

Production uses `npm run build` followed by `npm start`. Run all verification gates before considering a build ready.

Run `node scripts/smoke-production.mjs` after building to verify the production server independently. It creates and removes its own temporary database, uses port 8101 by default (`SMOKE_PORT` overrides it), and verifies persistence across a process restart. In this environment `/tmp/opencode` is owned by root and unwritable by the Node user, so fixtures use the writable OS temporary directory instead.

## Persistence

`DATABASE_PATH` overrides the default `data/rustpath.sqlite`. Its parent directory must be writable. The application creates its schema automatically. Curriculum content ships as typed application data; learner records live in SQLite.

For a simple consistent backup, stop the server and copy the database together with any `-wal` and `-shm` sidecars if present. Prefer SQLite's backup API for online backups. Keep backups outside the repository and test a restore against an alternate `DATABASE_PATH`. Never replace a learner's database as part of a code deployment.

Tests must create their own in-memory or temporary databases. Browser acceptance can create real progress, so use a separate database for repeatable acceptance runs or record and clean up only the fixtures you created. Do not clear user progress to make a screenshot.

## Intended learning semantics

- All modules are accessible. Levels describe difficulty and do not impose artificial locks.
- A lesson completes when every submitted knowledge-check answer is correct. Incomplete or malformed submissions fail validation.
- XP is earned once per lesson or challenge. Reviewing a completed lesson remains possible and must not award XP again.
- Wrong answers produce actionable explanations and allow retry.
- Practice validates the specific blank, not arbitrary Rust syntax or program behavior. Hints and official references support further exploration.
- Statistics derive from saved activity. A fresh workspace shows zero completed lessons/challenges, zero XP and zero streak.
- Day boundaries and activity aggregation use UTC. The weekly goal counts lesson completions in the current UTC week; practice can contribute to activity and streak without inflating the lesson goal.
- Notes are plain text, optionally attached to a known lesson. They must not become executable HTML.

## Security boundary

The API has a single shared learner, with no login. Binding to all interfaces is explicitly required for this remote development environment. Limit network access in a real deployment. A publicly accessible deployment needs authentication, authorization, per-user storage, HTTPS and request-abuse controls.

The server must not execute user-submitted Rust. Code compilation needs a separately designed sandbox with resource and network limits.

## Handoff

Read `AGENTS.md` and `KANBAN.md` first. `BUILD-REPORT.md` records what was actually verified; an unchecked acceptance scenario is not evidence of success. Keep changes small and run typecheck, lint, unit/integration tests and production build after edits.
