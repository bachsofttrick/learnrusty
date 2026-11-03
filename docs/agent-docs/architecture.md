# LearnRusty architecture and delivery contract

## Product
LearnRusty is a self-hosted, single-learner Rust learning platform. A fresh database starts with honest zero progress. The dashboard, searchable curriculum, lesson reader with knowledge checks, fill-in-the-blank practice, bookmarks, notes and curated resources form the first release. All curriculum levels are accessible from the start.

## Stack and constraints
- React and TypeScript client, Vite assets, Express 5 API, Node built-in SQLite. Runtime: Node 26 (available in this environment). No ORM or native addon needed.
- One Express HTTP server on `0.0.0.0:8100`, with Vite middleware in development and static `dist/client` assets in production.
- SQLite file defaults to `data/learnrusty.sqlite`; override with `DATABASE_PATH`. Tests use isolated temporary or in-memory databases.
- This is a trusted, single-user application. Authentication and public multi-user deployment are outside this release.
- Practice validates a specific missing token/expression against accepted answers. Label it clearly; arbitrary Rust compilation is outside this release. Link to the official Rust Playground for real compilation.
- Use parameterized SQL, bounded/validated input, JSON errors, idempotent completions and transaction-safe progress. Render notes as plain text.

## Shared API contract
`shared/types.ts` is the source of truth. All responses are direct JSON objects/arrays, without a data wrapper. Failures use `{ error: string }` and appropriate HTTP status codes.

- `GET /api/health` -> `{status: 'ok'}`
- `GET /api/dashboard` -> `Dashboard`
- `GET /api/curriculum` -> `Curriculum`
- `GET /api/lessons/:id` -> `Lesson` (never exposes answer indexes)
- `POST /api/lessons/:id/complete` body `{answers: number[]}` -> `QuizResult`; wrong answers return 200 with `passed: false`; malformed answers 400. Award XP once only, after all correct.
- `PUT /api/lessons/:id/bookmark` body `{bookmarked: boolean}` -> `{bookmarked: boolean}`
- `GET /api/challenges` -> `Challenge[]` (never exposes accepted answers)
- `POST /api/challenges/:id/check` body `{answer: string}` -> `ChallengeResult`; award XP once only.
- `GET /api/notes` -> `Note[]`
- `POST /api/notes` body `{title: string, body: string, lessonId?: string | null}` -> `Note`, status 201
- `PUT /api/notes/:id` same body -> `Note`
- `DELETE /api/notes/:id` -> status 204
- `PUT /api/settings` body `{weeklyGoal: number}` (integer 1..21) -> `{weeklyGoal: number}`

### Date, input and safety details
- Activity contains 30 consecutive UTC `YYYY-MM-DD` dates, oldest first, including zero-activity dates and today. Each count combines first-time lesson and challenge completions.
- The week starts Monday at 00:00 UTC. Weekly goal progress counts only lesson completions. The streak is the consecutive active-day chain ending today or yesterday; an older latest activity gives zero.
- The completion tables use unique item IDs and atomic insert-on-conflict handling. Concurrent duplicate correct submissions award exactly one completion and one XP increment.
- Note titles are nonblank and at most 120 characters; note bodies are at most 20,000 characters at the API (the editor limits to 10,000). Lesson attachments must refer to an existing lesson. Challenge answers are nonblank, at most 1,000 characters, compared after trimming/collapsing whitespace, preserving token boundaries. The JSON body limit is 32 KB; oversized requests return JSON 413.
- Only completed learning state persists; unsubmitted quiz choices and exercise attempts reset on navigation. Seed answer fields remain server-side and outside browser assets. Post-submission explanations intentionally teach the answer.
- Notes remain escaped plain text in cards, editing, search and linked displays. API errors contain a safe `error` string, never a stack trace.

## Ownership during parallel implementation
- Foundation worker: package/configuration files, `server/`, API tests. Do not change shared types without coordination.
- Curriculum worker: `content/` and content tests only. Export `modules`, `lessons`, `challenges` from `content/curriculum.ts`. Long content can be split into nearby files.
- Frontend worker: `src/`, `index.html`, `public/` only. Use relative `/api` requests and shared types. Dependencies available: React, React DOM, lucide-react.
- Project manager: shared contract, project docs, integration review, browser acceptance, commits.

## Verification
Run `bun run typecheck`, `bun run lint`, `bun run test`, `bun run build`. Verify the actual app through Playwright MCP at `http://localhost:8100`, including mobile layout, quiz progress persistence, practice and note CRUD. Record actual outcomes in BUILD-REPORT.md.

## Research
- React data-fetch cleanup: https://react.dev/reference/react/useEffect (queried via Context7).
- Express 5 JSON middleware, async error handling: https://expressjs.com/ (queried via Context7).
- Vite Express middleware integration: https://vite.dev/config/server-options.html#server-middlewaremode (queried via Context7).
- SQLite built-in API: https://nodejs.org/api/sqlite.html. Node 26 supports the synchronous API; consult installed runtime exports because current online docs may lead the installed minor version.
- Curriculum reference: https://doc.rust-lang.org/book/ and Rust 2024 Edition examples.
