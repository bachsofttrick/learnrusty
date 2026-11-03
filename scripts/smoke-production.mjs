import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const directory = await mkdtemp(join(tmpdir(), 'learnrusty-smoke-'));
const port = process.env.SMOKE_PORT || '8101';
const baseUrl = `http://127.0.0.1:${port}`;
let child;
let output = '';

async function startServer() {
  output = '';
  child = spawn('bun', ['run', 'start'], {
    cwd: process.cwd(),
    env: { ...process.env, NODE_ENV: 'production', PORT: port, DATABASE_PATH: join(directory, 'smoke.sqlite') },
    detached: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  child.stdout.on('data', (chunk) => { output += chunk.toString(); });
  child.stderr.on('data', (chunk) => { output += chunk.toString(); });
  let spawnError;
  child.on('error', (error) => { spawnError = error; });
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (spawnError) throw spawnError;
    assert.equal(child.exitCode, null, `Production server exited:\n${output}`);
    if (!output.includes(`LearnRusty listening on http://0.0.0.0:${port}`)) {
      await delay(100);
      continue;
    }
    try {
      const response = await fetch(`${baseUrl}/api/health`);
      if (response.ok) return;
    } catch { /* The child may still be opening its listening socket. */ }
    await delay(100);
  }
  throw new Error(`Production server did not become ready:\n${output}`);
}

async function stopServer() {
  if (!child?.pid || child.exitCode !== null || child.signalCode !== null) return;
  const stopped = new Promise((resolve) => child.once('exit', resolve));
  process.kill(-child.pid, 'SIGTERM');
  await stopped;
  child = undefined;
}

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
  });
  assert.ok(response.ok, `${options.method || 'GET'} ${path}: ${response.status} ${await response.clone().text()}`);
  return response.status === 204 ? null : response.json();
}

try {
  await startServer();
  const html = await fetch(baseUrl).then((response) => response.text());
  assert.match(html, /<div id="root"><\/div>/);
  const assetPath = html.match(/src="([^"]+\.js)"/)?.[1];
  assert.ok(assetPath, 'Built HTML must reference a JavaScript asset');
  const asset = await fetch(new URL(assetPath, baseUrl));
  assert.equal(asset.status, 200);
  assert.match(asset.headers.get('content-type'), /javascript/);
  const clientSource = await asset.text();
  assert.ok(!clientSource.includes('acceptedAnswers') && !clientSource.includes('correctIndex'), 'Private answer fields must stay out of browser assets');
  const nested = await fetch(`${baseUrl}/learning/ownership`);
  assert.equal(nested.status, 200, 'SPA fallback must serve deep links');

  const initial = await request('/api/dashboard');
  assert.equal(initial.xp, 0);
  assert.equal(initial.completedLessons, 0);
  assert.equal(initial.streak, 0);
  const curriculum = await request('/api/curriculum');
  assert.equal(curriculum.modules.length, 6);
  assert.equal(curriculum.lessons.length, 24);
  const lessonId = curriculum.lessons[0].id;
  const lesson = await request(`/api/lessons/${lessonId}`);
  assert.ok(lesson.quizzes.every((quiz) => !('correctIndex' in quiz)));
  const challenges = await request('/api/challenges');
  assert.equal(challenges.length, 12);
  assert.ok(challenges.every((challenge) => !('acceptedAnswers' in challenge)));
  await request(`/api/lessons/${lessonId}/bookmark`, {
    method: 'PUT', body: JSON.stringify({ bookmarked: true }),
  });
  const note = await request('/api/notes', {
    method: 'POST',
    body: JSON.stringify({ title: 'Production smoke fixture', body: '<strong>Keep this literal</strong>', lessonId }),
  });
  await request('/api/settings', { method: 'PUT', body: JSON.stringify({ weeklyGoal: 7 }) });
  await stopServer();
  await startServer();

  assert.equal((await request('/api/dashboard')).weeklyGoal, 7, 'Goal must survive process restart');
  assert.equal((await request(`/api/lessons/${lessonId}`)).bookmarked, true, 'Bookmark must survive process restart');
  const notes = await request('/api/notes');
  assert.equal(notes.find((item) => item.id === note.id)?.body, '<strong>Keep this literal</strong>');
  await request(`/api/notes/${note.id}`, {
    method: 'PUT', body: JSON.stringify({ title: 'Updated fixture', body: 'Persisted update', lessonId }),
  });
  assert.equal((await request('/api/notes'))[0].body, 'Persisted update');
  await request(`/api/notes/${note.id}`, { method: 'DELETE' });
  assert.equal((await request('/api/notes')).length, 0);
  const missing = await fetch(`${baseUrl}/api/does-not-exist`);
  assert.equal(missing.status, 404);
  assert.equal(typeof (await missing.json()).error, 'string');
  console.log('Production smoke passed: built assets, SPA fallback, zero defaults, curriculum, answer privacy, note CRUD, restart persistence.');
} finally {
  await stopServer();
  await rm(directory, { recursive: true, force: true });
}
