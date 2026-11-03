import { afterEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import type { DatabaseSync } from 'node:sqlite';
import { challenges, lessons } from '../content/curriculum.js';
import { createApp } from '../server/app.js';
import { openDatabase } from '../server/database.js';

const databases: DatabaseSync[] = [];

afterEach(() => {
  vi.useRealTimers();
  for (const db of databases.splice(0)) db.close();
});

describe('complete learning journey API regressions', () => {
  it('preserves privacy, idempotent completions, progress, and input validation', async () => {
    vi.setSystemTime(new Date('2026-11-03T12:00:00.000Z'));
    const db = openDatabase(':memory:');
    databases.push(db);
    const { app } = await createApp({ db });

    const curriculum = await request(app).get('/api/curriculum').expect(200);
    expect(curriculum.body.lessons).toHaveLength(24);
    for (const lesson of lessons) {
      const response = await request(app).get(`/api/lessons/${lesson.id}`).expect(200);
      expect(response.body.quizzes).toHaveLength(lesson.quizzes.length);
      expect(response.body.quizzes.every((quiz: object) =>
        !('correctIndex' in quiz) && !('explanation' in quiz),
      )).toBe(true);
    }

    let expectedLessonXp = 0;
    for (const [index, lesson] of lessons.entries()) {
      vi.setSystemTime(new Date(Date.UTC(2026, 10, 3, 12, 0, index)));
      const answers = lesson.quizzes.map((quiz) => quiz.correctIndex);
      const result = await request(app)
        .post(`/api/lessons/${lesson.id}/complete`)
        .send({ answers }).expect(200);
      expect(result.body).toMatchObject({ passed: true, xpEarned: lesson.xp });
      expectedLessonXp += lesson.xp;
    }

    const publicChallenges = await request(app).get('/api/challenges').expect(200);
    expect(publicChallenges.body).toHaveLength(12);
    expect(publicChallenges.body.every((challenge: object) =>
      !('acceptedAnswers' in challenge) && !('explanation' in challenge),
    )).toBe(true);

    let expectedChallengeXp = 0;
    for (const challenge of challenges) {
      for (const [index, answer] of challenge.acceptedAnswers.entries()) {
        const result = await request(app)
          .post(`/api/challenges/${challenge.id}/check`)
          .send({ answer }).expect(200);
        expect(result.body).toMatchObject({
          correct: true,
          xpEarned: index === 0 ? challenge.xp : 0,
        });
      }
      expectedChallengeXp += challenge.xp;
    }

    const progress = (await request(app).get('/api/dashboard').expect(200)).body;
    expect(progress).toMatchObject({
      completedLessons: 24,
      totalLessons: 24,
      completedChallenges: 12,
      totalChallenges: 12,
      xp: expectedLessonXp + expectedChallengeXp,
      nextLesson: null,
      weeklyCompleted: 24,
    });
    expect(progress.recentLessons).toHaveLength(5);
    expect(progress.recentLessons.map((item: { id: string }) => item.id)).toEqual(
      lessons.slice(-5).reverse().map((lesson) => lesson.id),
    );
    const completedCurriculum = await request(app).get('/api/curriculum').expect(200);
    expect(completedCurriculum.body.lessons.every((item: { completed: boolean }) => item.completed)).toBe(true);

    for (const lesson of lessons) {
      const result = await request(app)
        .post(`/api/lessons/${lesson.id}/complete`)
        .send({ answers: lesson.quizzes.map((quiz) => quiz.correctIndex) }).expect(200);
      expect(result.body).toMatchObject({ passed: true, xpEarned: 0 });
    }
    for (const challenge of challenges) {
      const result = await request(app)
        .post(`/api/challenges/${challenge.id}/check`)
        .send({ answer: challenge.acceptedAnswers[0] }).expect(200);
      expect(result.body).toMatchObject({ correct: true, xpEarned: 0 });
    }

    const wrongQuizAnswers = lessons[0].quizzes.map((quiz) =>
      (quiz.correctIndex + 1) % quiz.options.length,
    );
    expect((await request(app)
      .post(`/api/lessons/${lessons[0].id}/complete`)
      .send({ answers: wrongQuizAnswers }).expect(200)).body)
      .toMatchObject({ passed: false, xpEarned: 0 });
    await request(app).post(`/api/lessons/${lessons[0].id}/complete`)
      .send({ answers: [] }).expect(400);
    expect((await request(app).post(`/api/challenges/${challenges[0].id}/check`)
      .send({ answer: 'not the answer' }).expect(200)).body)
      .toMatchObject({ correct: false, xpEarned: 0 });
    await request(app).post(`/api/challenges/${challenges[0].id}/check`)
      .send({ answer: '' }).expect(400);
    const unchanged = (await request(app).get('/api/dashboard').expect(200)).body;
    expect(unchanged).toMatchObject({
      completedLessons: 24,
      completedChallenges: 12,
      xp: expectedLessonXp + expectedChallengeXp,
    });

    const lessonId = lessons[0].id;
    await request(app).put(`/api/lessons/${lessonId}/bookmark`)
      .send({ bookmarked: true }).expect(200, { bookmarked: true });
    expect((await request(app).get(`/api/lessons/${lessonId}`).expect(200)).body.bookmarked).toBe(true);
    await request(app).put(`/api/lessons/${lessonId}/bookmark`)
      .send({ bookmarked: false }).expect(200, { bookmarked: false });
    expect((await request(app).get(`/api/lessons/${lessonId}`).expect(200)).body.bookmarked).toBe(false);

    await request(app).post('/api/notes')
      .send({ title: 'Missing lesson', body: 'text', lessonId: 'unknown-lesson' }).expect(400);
    await request(app).put('/api/notes/999')
      .send({ title: 'Valid note', body: 'text', lessonId }).expect(404);
    for (const weeklyGoal of [0, 22, 1.5, '5']) {
      await request(app).put('/api/settings').send({ weeklyGoal }).expect(400);
    }
  });
});
