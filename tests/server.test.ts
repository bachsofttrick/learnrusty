import { afterEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { createApp } from '../server/app.js';
import { openDatabase } from '../server/database.js';
import { challenges, lessons } from '../content/curriculum.js';

const databases: DatabaseSync[] = [];
const tempDirs: string[] = [];
async function testServer(filename = ':memory:') {
  const db = openDatabase(filename);
  databases.push(db);
  return { ...(await createApp({ db })), db };
}
afterEach(() => {
  vi.useRealTimers();
  for (const db of databases.splice(0)) db.close();
  for (const path of tempDirs.splice(0)) rmSync(path, { recursive: true, force: true });
});

describe('LearnRusty API', () => {
  it('starts with honest zero progress and returns curriculum summaries', async () => {
    const { app } = await testServer();
    const dashboard = await request(app).get('/api/dashboard').expect(200);
    expect(dashboard.body).toMatchObject({ completedLessons: 0, completedChallenges: 0, xp: 0, streak: 0, weeklyCompleted: 0 });
    expect(dashboard.body.totalLessons).toBe(lessons.length);
    expect(dashboard.body.nextLesson.id).toBe(lessons[0].id);
    const curriculum = await request(app).get('/api/curriculum').expect(200);
    expect(curriculum.body.lessons[0]).toMatchObject({ completed: false, bookmarked: false });
  });

  it('keeps quiz and challenge answers private and only awards XP once on success', async () => {
    const { app } = await testServer();
    const lesson = lessons[0];
    const publicLesson = await request(app).get(`/api/lessons/${lesson.id}`).expect(200);
    expect(publicLesson.body.quizzes.every((quiz: object) => !('correctIndex' in quiz) && !('explanation' in quiz))).toBe(true);
    const wrong = lesson.quizzes.map((q) => (q.correctIndex + 1) % q.options.length);
    expect((await request(app).post(`/api/lessons/${lesson.id}/complete`).send({ answers: wrong }).expect(200)).body).toMatchObject({ passed: false, xpEarned: 0 });
    const correct = lesson.quizzes.map((q) => q.correctIndex);
    expect((await request(app).post(`/api/lessons/${lesson.id}/complete`).send({ answers: correct }).expect(200)).body).toMatchObject({ passed: true, xpEarned: lesson.xp });
    expect((await request(app).post(`/api/lessons/${lesson.id}/complete`).send({ answers: correct }).expect(200)).body.xpEarned).toBe(0);
    const challenge = challenges[0];
    const publicChallenges = await request(app).get('/api/challenges').expect(200);
    expect(publicChallenges.body.every((item: object) => !('acceptedAnswers' in item) && !('explanation' in item))).toBe(true);
    const whitespaceForgery = await request(app).post('/api/challenges/challenge-mutable-count/check').send({ answer: 'm u t' }).expect(200);
    expect(whitespaceForgery.body).toMatchObject({ correct: false, xpEarned: 0 });
    const solved = await request(app).post(`/api/challenges/${challenge.id}/check`).send({ answer: challenge.acceptedAnswers[0] }).expect(200);
    expect(solved.body).toMatchObject({ correct: true, xpEarned: challenge.xp });
    expect((await request(app).post(`/api/challenges/${challenge.id}/check`).send({ answer: challenge.acceptedAnswers[0] }).expect(200)).body.xpEarned).toBe(0);
  });

  it('validates malformed input and distinguishes missing resources', async () => {
    const { app } = await testServer();
    await request(app).get('/api/lessons/missing').expect(404);
    await request(app).post(`/api/lessons/${lessons[0].id}/complete`).send({ answers: [] }).expect(400);
    const firstQuiz = lessons[0].quizzes[0];
    const invalidAnswers = lessons[0].quizzes.map((quiz) => quiz.correctIndex);
    invalidAnswers[0] = firstQuiz.options.length;
    await request(app).post(`/api/lessons/${lessons[0].id}/complete`).send({ answers: invalidAnswers }).expect(400);
    await request(app).post('/api/challenges/nope/check').send({ answer: 'x' }).expect(404);
    await request(app).post(`/api/challenges/${challenges[0].id}/check`).send({ answer: '' }).expect(400);
    await request(app).put('/api/settings').send({ weeklyGoal: 22 }).expect(400);
    await request(app).post('/api/notes').send({ title: '', body: 'body' }).expect(400);
  });

  it('returns safe JSON errors for malformed and oversized JSON bodies', async () => {
    const { app } = await testServer();
    const malformed = await request(app).post('/api/notes').set('Content-Type', 'application/json').send('{invalid').expect(400);
    expect(malformed.body).toEqual({ error: 'Invalid JSON body' });
    const oversized = await request(app).post('/api/notes').send({ title: 'Big', body: 'x'.repeat(40000) }).expect(413);
    expect(oversized.body).toEqual({ error: 'Request body too large' });
  });

  it('awards XP at most once for concurrent duplicate completions', async () => {
    const { app } = await testServer();
    const lesson = lessons[0];
    const answers = lesson.quizzes.map((quiz) => quiz.correctIndex);
    const lessonResults = await Promise.all(Array.from({ length: 8 }, () =>
      request(app).post(`/api/lessons/${lesson.id}/complete`).send({ answers }),
    ));
    expect(lessonResults.filter((result) => result.body.xpEarned === lesson.xp)).toHaveLength(1);
    expect(lessonResults.reduce((sum, result) => sum + result.body.xpEarned, 0)).toBe(lesson.xp);

    const challenge = challenges[0];
    const challengeResults = await Promise.all(Array.from({ length: 8 }, () =>
      request(app).post(`/api/challenges/${challenge.id}/check`).send({ answer: challenge.acceptedAnswers[0] }),
    ));
    expect(challengeResults.filter((result) => result.body.xpEarned === challenge.xp)).toHaveLength(1);
    expect(challengeResults.reduce((sum, result) => sum + result.body.xpEarned, 0)).toBe(challenge.xp);
  });

  it('uses deterministic UTC dates for activity, Monday weeks, and current streaks', async () => {
    vi.setSystemTime(new Date('2026-11-03T15:30:00.000Z'));
    const { app, db } = await testServer();
    const lessonId = lessons[0].id;
    db.prepare('INSERT INTO lesson_completions (lesson_id, completed_at, xp) VALUES (?, ?, ?)').run(lessonId, '2026-11-01T23:59:59.000Z', lessons[0].xp);
    db.prepare('INSERT INTO lesson_completions (lesson_id, completed_at, xp) VALUES (?, ?, ?)').run(lessons[1].id, '2026-11-02T00:00:00.000Z', lessons[1].xp);
    db.prepare('INSERT INTO challenge_completions (challenge_id, completed_at, xp) VALUES (?, ?, ?)').run(challenges[0].id, '2026-11-03T00:00:00.000Z', challenges[0].xp);

    const dashboard = (await request(app).get('/api/dashboard').expect(200)).body;
    expect(dashboard.weeklyCompleted).toBe(1);
    expect(dashboard.streak).toBe(3);
    expect(dashboard.activity).toHaveLength(30);
    expect(dashboard.activity[0]).toEqual({ date: '2026-10-05', count: 0 });
    expect(dashboard.activity.at(-1)).toEqual({ date: '2026-11-03', count: 1 });
    expect(dashboard.activity.map((day: { date: string }) => day.date)).toEqual(
      [...dashboard.activity].map((day: { date: string }) => day.date).sort(),
    );
  });

  it('keeps streaks through yesterday, but stops at a missing UTC day and a Monday goal boundary', async () => {
    vi.setSystemTime(new Date('2026-11-03T01:00:00.000Z'));
    const yesterdayServer = await testServer();
    yesterdayServer.db.prepare('INSERT INTO challenge_completions (challenge_id, completed_at, xp) VALUES (?, ?, ?)').run(challenges[0].id, '2026-11-02T23:59:59.000Z', challenges[0].xp);
    const yesterday = (await request(yesterdayServer.app).get('/api/dashboard').expect(200)).body;
    expect(yesterday.streak).toBe(1);
    expect(yesterday.weeklyCompleted).toBe(0);

    const gapServer = await testServer();
    gapServer.db.prepare('INSERT INTO lesson_completions (lesson_id, completed_at, xp) VALUES (?, ?, ?)').run(lessons[0].id, '2026-11-01T12:00:00.000Z', lessons[0].xp);
    gapServer.db.prepare('INSERT INTO challenge_completions (challenge_id, completed_at, xp) VALUES (?, ?, ?)').run(challenges[0].id, '2026-11-03T00:00:00.000Z', challenges[0].xp);
    expect((await request(gapServer.app).get('/api/dashboard').expect(200)).body.streak).toBe(1);

    vi.setSystemTime(new Date('2026-12-07T00:00:00.000Z'));
    const weekServer = await testServer();
    weekServer.db.prepare('INSERT INTO lesson_completions (lesson_id, completed_at, xp) VALUES (?, ?, ?)').run(lessons[0].id, '2026-12-06T23:59:59.999Z', lessons[0].xp);
    weekServer.db.prepare('INSERT INTO challenge_completions (challenge_id, completed_at, xp) VALUES (?, ?, ?)').run(challenges[0].id, '2026-12-07T00:00:00.000Z', challenges[0].xp);
    const week = (await request(weekServer.app).get('/api/dashboard').expect(200)).body;
    expect(week.weeklyCompleted).toBe(0);
    expect(week.activity[0].date).toBe('2026-11-08');
    expect(week.activity.at(-1).date).toBe('2026-12-07');
  });

  it('supports bookmark, note CRUD, and valid weekly goals', async () => {
    const { app } = await testServer();
    const lessonId = lessons[0].id;
    await request(app).put(`/api/lessons/${lessonId}/bookmark`).send({ bookmarked: true }).expect(200, { bookmarked: true });
    const note = await request(app).post('/api/notes').send({ title: 'Remember', body: 'Plain text', lessonId }).expect(201);
    expect(note.body).toMatchObject({ title: 'Remember', body: 'Plain text', lessonId });
    await request(app).put(`/api/notes/${note.body.id}`).send({ title: 'Updated', body: 'Still plain text' }).expect(200);
    expect((await request(app).get('/api/notes').expect(200)).body[0].title).toBe('Updated');
    await request(app).delete(`/api/notes/${note.body.id}`).expect(204);
    await request(app).put('/api/settings').send({ weeklyGoal: 12 }).expect(200, { weeklyGoal: 12 });
  });

  it('persists completion across database reopen', async () => {
    const directory = mkdtempSync(join(tmpdir(), 'learnrusty-'));
    tempDirs.push(directory);
    const path = join(directory, 'progress.sqlite');
    const first = await testServer(path);
    const lesson = lessons[0];
    await request(first.app).post(`/api/lessons/${lesson.id}/complete`).send({ answers: lesson.quizzes.map((q) => q.correctIndex) }).expect(200);
    first.db.close();
    databases.splice(databases.indexOf(first.db), 1);
    const second = await testServer(path);
    const dashboard = await request(second.app).get('/api/dashboard').expect(200);
    expect(dashboard.body.completedLessons).toBe(1);
    expect(dashboard.body.xp).toBe(lesson.xp);
  });
});
