import express, { type Express, type Request, type Response, type NextFunction } from 'express';
import type { ViteDevServer } from 'vite';
import { resolve } from 'node:path';
import { createServer as createHttpServer, type Server as HttpServer } from 'node:http';
import type { ChallengeSeed, Curriculum, Dashboard, LessonSeed, LessonSummary, Note } from '../shared/types.js';
import { challenges, lessons, modules } from '../content/curriculum.js';
import { openDatabase, utcNow } from './database.js';
import type { DatabaseSync } from 'node:sqlite';

type Options = { db?: DatabaseSync; vite?: boolean; staticDir?: string };
const fail = (res: Response, status: number, error: string) => res.status(status).json({ error });
const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const validText = (v: unknown, max: number) => typeof v === 'string' && v.trim().length > 0 && v.length <= max;

export async function createApp(options: Options = {}): Promise<{ app: Express; db: DatabaseSync; server: HttpServer; vite?: ViteDevServer }> {
  const db = options.db ?? openDatabase();
  const app = express();
  const server = createHttpServer(app);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));

  const lessonById = new Map<string, LessonSeed>(lessons.map((lesson) => [lesson.id, lesson]));
  const challengeById = new Map<string, ChallengeSeed>(challenges.map((challenge) => [challenge.id, challenge]));
  const summaries = () => lessons.map((l) => ({
    id: l.id, moduleId: l.moduleId, title: l.title, description: l.description,
    minutes: l.minutes, order: l.order, xp: l.xp,
    completed: Boolean(db.prepare('SELECT 1 FROM lesson_completions WHERE lesson_id = ?').get(l.id)),
    bookmarked: Boolean(db.prepare('SELECT 1 FROM bookmarks WHERE lesson_id = ?').get(l.id)),
  }));

  app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
  app.get('/api/curriculum', (_req, res) => {
    const payload: Curriculum = { modules, lessons: summaries() };
    res.json(payload);
  });
  app.get('/api/lessons/:id', (req, res) => {
    const seed = lessonById.get(req.params.id);
    if (!seed) return fail(res, 404, 'Lesson not found');
    const summary = summaries().find((item) => item.id === seed.id)!;
    const { quizzes, ...rest } = seed;
    return res.json({ ...rest, ...summary, quizzes: quizzes.map(({ question, options }) => ({ question, options })) });
  });
  app.post('/api/lessons/:id/complete', (req, res) => {
    const seed = lessonById.get(req.params.id);
    if (!seed) return fail(res, 404, 'Lesson not found');
    const answers: unknown = req.body?.answers;
    if (!Array.isArray(answers) || answers.length !== seed.quizzes.length || answers.some((v, i) => !Number.isInteger(v) || v < 0 || v >= seed.quizzes[i].options.length)) return fail(res, 400, 'Answers must include one valid option index per question');
    const results = seed.quizzes.map((q, i) => ({ correct: answers[i] === q.correctIndex, explanation: q.explanation }));
    const passed = results.every((r) => r.correct);
    let xpEarned = 0;
    if (passed) {
      const inserted = db.prepare('INSERT OR IGNORE INTO lesson_completions (lesson_id, completed_at, xp) VALUES (?, ?, ?)').run(seed.id, utcNow(), seed.xp);
      if (Number(inserted.changes) > 0) xpEarned = seed.xp;
    }
    return res.json({ passed, results, xpEarned });
  });
  app.put('/api/lessons/:id/bookmark', (req, res) => {
    if (!lessonById.has(req.params.id)) return fail(res, 404, 'Lesson not found');
    if (!isRecord(req.body) || typeof req.body.bookmarked !== 'boolean') return fail(res, 400, 'bookmarked must be a boolean');
    if (req.body.bookmarked) db.prepare('INSERT OR IGNORE INTO bookmarks (lesson_id) VALUES (?)').run(req.params.id);
    else db.prepare('DELETE FROM bookmarks WHERE lesson_id = ?').run(req.params.id);
    return res.json({ bookmarked: req.body.bookmarked });
  });
  app.get('/api/challenges', (_req, res) => res.json(challenges.map((challenge) => ({
    id: challenge.id, title: challenge.title, description: challenge.description, level: challenge.level,
    topic: challenge.topic, code: challenge.code, prompt: challenge.prompt, hint: challenge.hint,
    xp: challenge.xp,
    completed: Boolean(db.prepare('SELECT 1 FROM challenge_completions WHERE challenge_id = ?').get(challenge.id)),
  }))));
  app.post('/api/challenges/:id/check', (req, res) => {
    const seed = challengeById.get(req.params.id);
    if (!seed) return fail(res, 404, 'Challenge not found');
    if (!isRecord(req.body) || !validText(req.body.answer, 1000)) return fail(res, 400, 'answer must be a non-empty string');
    const normalized = String(req.body.answer).trim().replace(/\s+/g, ' ');
    const correct = seed.acceptedAnswers.some((answer) => answer.trim().replace(/\s+/g, ' ') === normalized);
    let xpEarned = 0;
    if (correct) {
      const inserted = db.prepare('INSERT OR IGNORE INTO challenge_completions (challenge_id, completed_at, xp) VALUES (?, ?, ?)').run(seed.id, utcNow(), seed.xp);
      if (Number(inserted.changes) > 0) xpEarned = seed.xp;
    }
    return res.json({ correct, explanation: seed.explanation, xpEarned });
  });

  mountNotes(app, db, lessonById);
  app.put('/api/settings', (req, res) => {
    const goal = req.body?.weeklyGoal;
    if (!Number.isInteger(goal) || goal < 1 || goal > 21) return fail(res, 400, 'weeklyGoal must be an integer from 1 to 21');
    db.prepare("INSERT INTO settings (key, value) VALUES ('weeklyGoal', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").run(goal);
    return res.json({ weeklyGoal: goal });
  });
  app.get('/api/dashboard', (_req, res) => res.json(getDashboard(db, summaries())));
  app.use('/api', (_req, res) => fail(res, 404, 'API endpoint not found'));

  let vite: ViteDevServer | undefined;
  if (options.vite) {
    const { createServer } = await import('vite');
    vite = await createServer({
      server: {
        middlewareMode: { server },
        hmr: { server, clientPort: Number(process.env.PORT ?? 8100) },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const clientPath = resolve(options.staticDir ?? 'dist/client');
    app.use(express.static(clientPath));
    app.get('*splat', (_req, res) => res.sendFile(resolve(clientPath, 'index.html')));
  }
  app.use((error: unknown, _req: Request, res: Response, next: NextFunction) => {
    void next;
    if (res.headersSent) return;
    const status = (error as { status?: number })?.status;
    if (status === 400) return fail(res, 400, 'Invalid JSON body');
    if (status === 413) return fail(res, 413, 'Request body too large');
    return fail(res, 500, 'Internal server error');
  });
  return { app, db, server, vite };
}

function mountNotes(app: Express, db: DatabaseSync, lessonById: Map<string, LessonSeed>) {
  const parseNote = (body: unknown) => {
    if (!isRecord(body) || !validText(body.title, 120) || typeof body.body !== 'string' || body.body.length > 20000) return null;
    const lessonId = body.lessonId === undefined ? null : body.lessonId;
    if (lessonId !== null && (typeof lessonId !== 'string' || !lessonById.has(lessonId))) return null;
    return { title: String(body.title).trim(), body: body.body, lessonId: lessonId as string | null };
  };
  const noteFromRow = (r: Record<string, unknown>): Note => ({ id: Number(r.id), lessonId: r.lesson_id as string | null, title: String(r.title), body: String(r.body), updatedAt: String(r.updated_at) });
  app.get('/api/notes', (_req, res) => res.json((db.prepare('SELECT * FROM notes ORDER BY updated_at DESC, id DESC').all() as Record<string, unknown>[]).map(noteFromRow)));
  app.post('/api/notes', (req, res) => {
    const note = parseNote(req.body);
    if (!note) return fail(res, 400, 'A valid title, body, and lessonId are required');
    const result = db.prepare('INSERT INTO notes (lesson_id, title, body, updated_at) VALUES (?, ?, ?, ?)').run(note.lessonId, note.title, note.body, utcNow());
    return res.status(201).json(noteFromRow(db.prepare('SELECT * FROM notes WHERE id = ?').get(Number(result.lastInsertRowid)) as Record<string, unknown>));
  });
  app.put('/api/notes/:id', (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) return fail(res, 404, 'Note not found');
    const note = parseNote(req.body);
    if (!note) return fail(res, 400, 'A valid title, body, and lessonId are required');
    const result = db.prepare('UPDATE notes SET lesson_id = ?, title = ?, body = ?, updated_at = ? WHERE id = ?').run(note.lessonId, note.title, note.body, utcNow(), id);
    if (!result.changes) return fail(res, 404, 'Note not found');
    return res.json(noteFromRow(db.prepare('SELECT * FROM notes WHERE id = ?').get(id) as Record<string, unknown>));
  });
  app.delete('/api/notes/:id', (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1 || !db.prepare('DELETE FROM notes WHERE id = ?').run(id).changes) return fail(res, 404, 'Note not found');
    return res.status(204).end();
  });
}

function getDashboard(db: DatabaseSync, lessonSummaries: LessonSummary[], now = new Date()): Dashboard {
  const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const weeklyStart = new Date(today);
  const daysFromMonday = (weeklyStart.getUTCDay() + 6) % 7;
  weeklyStart.setUTCDate(weeklyStart.getUTCDate() - daysFromMonday);
  const weeklyIso = weeklyStart.toISOString();
  const activityStart = new Date(today);
  activityStart.setUTCDate(activityStart.getUTCDate() - 29);
  const tomorrow = new Date(today);
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  const activityRows = db.prepare(`SELECT day, SUM(count) AS count FROM (
    SELECT substr(completed_at, 1, 10) AS day, COUNT(*) AS count FROM lesson_completions WHERE completed_at >= ? AND completed_at < ? GROUP BY day
    UNION ALL SELECT substr(completed_at, 1, 10) AS day, COUNT(*) AS count FROM challenge_completions WHERE completed_at >= ? AND completed_at < ? GROUP BY day
  ) GROUP BY day`).all(activityStart.toISOString(), tomorrow.toISOString(), activityStart.toISOString(), tomorrow.toISOString()) as { day: string; count: number }[];
  const activityMap = new Map(activityRows.map((r) => [r.day, Number(r.count)]));
  const activity = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(activityStart);
    d.setUTCDate(d.getUTCDate() + i);
    const date = d.toISOString().slice(0, 10);
    return { date, count: activityMap.get(date) ?? 0 };
  });
  const activeDays = db.prepare(`SELECT day FROM (SELECT substr(completed_at, 1, 10) AS day FROM lesson_completions UNION SELECT substr(completed_at, 1, 10) AS day FROM challenge_completions) WHERE day <= ? ORDER BY day DESC`).all(today.toISOString().slice(0, 10)) as { day: string }[];
  let streak = 0;
  if (activeDays.length) {
    const latest = new Date(`${activeDays[0].day}T00:00:00Z`);
    const age = Math.floor((today.getTime() - latest.getTime()) / 86400000);
    if (age <= 1) {
      const set = new Set(activeDays.map(({ day }) => day));
      for (let i = age; set.has(new Date(today.getTime() - i * 86400000).toISOString().slice(0, 10)); i++) streak++;
    }
  }
  const completedRows = db.prepare('SELECT lesson_id, completed_at FROM lesson_completions ORDER BY completed_at DESC').all() as { lesson_id: string; completed_at: string }[];
  const summaryById = new Map(lessonSummaries.map((item) => [item.id, item]));
  const completedLessons = Number((db.prepare('SELECT COUNT(*) AS n FROM lesson_completions').get() as { n: number }).n);
  const completedChallenges = Number((db.prepare('SELECT COUNT(*) AS n FROM challenge_completions').get() as { n: number }).n);
  const xp = Number((db.prepare('SELECT COALESCE((SELECT SUM(xp) FROM lesson_completions), 0) + COALESCE((SELECT SUM(xp) FROM challenge_completions), 0) AS n').get() as { n: number }).n);
  const weeklyCompleted = Number((db.prepare('SELECT (SELECT COUNT(*) FROM lesson_completions WHERE completed_at >= ?) AS n').get(weeklyIso) as { n: number }).n);
  const weeklyGoal = Number((db.prepare("SELECT value FROM settings WHERE key = 'weeklyGoal'").get() as { value: number }).value);
  return {
    completedLessons, totalLessons: lessons.length, completedChallenges, totalChallenges: challenges.length,
    xp, streak, weeklyGoal, weeklyCompleted, activity,
    nextLesson: lessonSummaries.find((item) => !item.completed) ?? null,
    recentLessons: completedRows.map((r) => summaryById.get(r.lesson_id)).filter((x): x is NonNullable<typeof x> => Boolean(x)).slice(0, 5),
  };
}
