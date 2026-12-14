# AGENTS.md — KidsGo!

Game belajar kecil untuk anak kelas 1 SD. Saat ini: tebak hewan dari siluet SVG, anak melengkapi huruf yang hilang (contoh: `C _ _` → CAT). Mode lain: susun kata bahasa Inggris dari tema hewan dan sekolah (contoh: `KUCING` → CAT, `PENSIL` → PENCIL).

## Tech Stack

- **Frontend:** React 18 + Vite 5 + TypeScript, SPA (CSR) mobile-first (`apps/web`, port 3000). Vanilla CSS, tanpa library UI.
- **Backend:** Node.js + Fastify 4 + SQLite (`better-sqlite3`), JSON Schema bawaan Fastify (`apps/api`, port 3001). Dipakai game untuk login (nama + PIN 4 digit) dan simpan skor.
- **Monorepo:** NPM workspaces (`apps/*`, `packages/*`).
- **Test:** `node --test` via `tsx` (backend).

## Aturan

- Jalan native dengan Node.js + Vite, tanpa Docker.
- Tidak ada integrasi AI/API generatif di dalam aplikasi.
- Tidak ada SSR/Next.js, tidak ada ORM.
- Jaga dependency seminimal mungkin.
- Bahasa antarmuka: Bahasa Indonesia; kata hewan dalam Bahasa Inggris.

## Perintah

- `npm run dev` — jalankan api + web
- `npm run build` — type check + build
- `npm test` — test backend
