import { FastifyInstance } from 'fastify';
import { getDb } from '../../db/index.js';
import { AuthService } from '../auth/auth.service.js';

const count = { type: 'integer', minimum: 0, maximum: 1000000 } as const;
const KINDS = ['animal', 'scramble', 'math'] as const;
type Body = { stars: number; animal: number; scramble: number; math: number };

const DAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
const dayNumber = (iso: string) => Date.parse(iso) / 864e5;
const weekNumber = (iso: string) => Math.floor((dayNumber(iso) + 3) / 7); // +3: minggu mulai Senin

// days = Senin-Minggu pekan ini; weeks = paling banyak 8 pekan terakhir sejak pertama main.
function progressOf(playerId: string) {
  const db = getDb();
  const { today } = db.prepare(`SELECT date('now', 'localtime') AS today`).get() as { today: string };
  const rows = db.prepare('SELECT day, count FROM daily_progress WHERE player_id = ?').all(playerId) as { day: string; count: number }[];
  const sum = (match: (day: string) => boolean) => rows.reduce((n, r) => n + (match(r.day) ? r.count : 0), 0);

  const now = weekNumber(today);
  const first = Math.min(now, ...rows.map((r) => weekNumber(r.day)));
  const monday = now * 7 - 3;
  const start = Math.max(first, now - 7);
  return {
    days: DAYS.map((label, i) => ({ label, count: sum((d) => dayNumber(d) === monday + i) })),
    weeks: Array.from({ length: now - start + 1 }, (_, i) => ({
      label: `Week ${start + i - first + 1}`,
      count: sum((d) => weekNumber(d) === start + i),
    })),
  };
}

export async function scoreRoutes(app: FastifyInstance) {
  // Simpan dan ambil skor sekaligus: server menyimpan nilai tertinggi lalu mengembalikannya.
  // shortcut: angka skor dipercaya dari browser; hitung di server kalau nanti ada peringkat.
  app.put<{ Body: Body }>(
    '/api/score',
    {
      schema: {
        body: {
          type: 'object',
          required: ['stars'],
          additionalProperties: false,
          properties: { stars: count, animal: { ...count, default: 0 }, scramble: { ...count, default: 0 }, math: { ...count, default: 0 } },
        },
      },
    },
    async (req, reply) => {
      const token = req.cookies.kidsgo_player_token;
      const player = token ? AuthService.getPlayerByToken(token) : null;
      if (!player) return reply.status(401).send({ message: 'Silakan login lagi.' });

      const db = getDb();
      // Selisih dengan skor tersimpan = soal baru yang selesai hari ini.
      const stars = db.transaction(() => {
        const old = (db.prepare('SELECT current_xp AS xp FROM players WHERE id = ?').get(player.id) as { xp: number }).xp;
        if (req.body.stars <= old) return old;
        db.prepare('UPDATE players SET current_xp = ? WHERE id = ?').run(req.body.stars, player.id);
        db.prepare(
          `INSERT INTO daily_progress (player_id, day, count) VALUES (?, date('now', 'localtime'), ?)
           ON CONFLICT(player_id, day) DO UPDATE SET count = count + excluded.count`
        ).run(player.id, req.body.stars - old);
        return req.body.stars;
      })();
      // Sama seperti skor: simpan nilai tertinggi per jenis soal.
      const save = db.prepare(
        `INSERT INTO kind_progress (player_id, kind, count) VALUES (?, ?, ?)
         ON CONFLICT(player_id, kind) DO UPDATE SET count = MAX(count, excluded.count) RETURNING count`
      );
      const kinds = Object.fromEntries(
        KINDS.map((k) => [k, (save.get(player.id, k, req.body[k]) as { count: number }).count])
      );
      return { nickname: player.nickname, stars, kinds, ...progressOf(player.id) };
    }
  );
}
