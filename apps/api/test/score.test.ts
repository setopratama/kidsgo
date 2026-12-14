import { test, after } from 'node:test';
import assert from 'node:assert';
import path from 'node:path';

process.env.DATABASE_PATH = path.resolve(process.cwd(), `data/test-score-${Date.now()}.db`);
process.env.NODE_ENV = 'test';

import { buildServer } from '../src/server.js';
import { runMigrations } from '../src/db/migrate.js';

runMigrations();
const app = buildServer();
after(() => app.close());

const register = (nickname: string, pin: string) =>
  app.inject({ method: 'POST', url: '/api/auth/player/register', payload: { nickname, pin, avatar: '🦊', grade: 'SD_1' } });
const put = (stars: number, cookie = '', kinds = {}) =>
  app.inject({ method: 'PUT', url: '/api/score', payload: { stars, ...kinds }, headers: { cookie } });

test('nama maksimal 10, PIN 4 digit, skor butuh login dan tidak pernah turun', async () => {
  assert.strictEqual((await register('a'.repeat(11), '1234')).statusCode, 400);
  assert.strictEqual((await register('Budi', '12345')).statusCode, 400);
  const res = await register('Budi', '1234');
  assert.strictEqual(res.statusCode, 201);
  const cookie = `kidsgo_player_token=${res.cookies[0].value}`;

  assert.strictEqual((await put(5)).statusCode, 401);
  assert.strictEqual((await put(-1, cookie)).statusCode, 400);
  await put(3, cookie);
  await put(5, cookie, { animal: 3, scramble: 2, math: 1 });
  const body = (await put(0, cookie)).json(); // skor lebih kecil tidak mengubah apa pun
  assert.strictEqual(body.stars, 5);
  assert.deepStrictEqual(body.kinds, { animal: 3, scramble: 2, math: 1 });
  assert.strictEqual(body.days.length, 7);
  assert.strictEqual(body.days.reduce((n: number, d: { count: number }) => n + d.count, 0), 5);
  assert.deepStrictEqual(body.weeks, [{ label: 'Week 1', count: 5 }]);
});
