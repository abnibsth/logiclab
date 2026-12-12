# LogicLab

**Think first. Code better.**  
Ruang latihan pemrograman dan persiapan technical interview dengan penilaian deterministik, jadwal pengulangan (spaced repetition), dan progres berbasis bukti.

## Arsitektur Monorepo

- `apps/web` — **Next.js (App Router, React, TypeScript, Tailwind CSS)**: halaman marketing & pratinjau publik (tidak berisi dashboard atau autentikasi duplikat).
- `apps/api` — **Laravel Rust + Inertia.js (React, TypeScript, Tailwind CSS, Vite Plus)**: seluruh autentikasi sesi + CSRF, onboarding, Today, daftar soal, workspace editor, antrean eksekusi, roadmap, review terjadwal, progres, pengaturan, dan admin authoring.
- `LogicLab_PRD.md` — Spesifikasi produk & desain (v2.0).
- `AGENTS.md` — Standar arsitektur, token desain monokrom, dan aturan anti-slop.

## Prasyarat Lokal

- **Rust** `>= 1.99` (`cargo`, `rustc`)
- **Node.js** `>= 22.18` (`npm`)
- **PostgreSQL** (lokal atau Docker container)
- **Judge0 CE** (opsional saat pengembangan UI; wajib untuk eksekusi & penilaian kode terisolasi secara nyata)

## Menjalankan Secara Lokal

### 1. Database PostgreSQL (Docker)

```powershell
docker run -d --name logiclab-postgres -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=logiclab -p 55432:5432 postgres:17
```

Pastikan `apps/api/.env` (salin dari `apps/api/.env.example`) memuat:

```env
APP_NAME=LogicLab
APP_URL=http://localhost:8005
SERVER_PORT=8005
DATABASE_URL=postgres://postgres:postgres@127.0.0.1:55432/logiclab

# Opsional: aktifkan runner terisolasi Judge0
JUDGE0_URL=
JUDGE0_API_KEY=
JUDGE0_API_HOST=
JUDGE0_JS_LANGUAGE_ID=102
```

> Jika `JUDGE0_URL` kosong, aplikasi tetap berjalan normal dan melaporkan status `service_unavailable` secara jujur saat Run/Submit tanpa pernah mengeksekusi kode learner di proses server utama.

### 2. Migrasi, Seed, dan Jalankan Aplikasi (`apps/api`)

```powershell
cd apps/api
cargo run -- migrate
cargo run -- db:seed
npm run dev
```

Buka **`http://localhost:8005`** di browser.

Akun seed pengembangan lokal (khusus local dev):
- **Learner**: `learner@logiclab.local` / `password`
- **Admin**: `admin@logiclab.local` / `password`

### 3. Jalankan Halaman Landing (`apps/web`)

Di terminal terpisah:

```powershell
cd apps/web
# Pastikan .env.local berisi NEXT_PUBLIC_APP_URL=http://localhost:8005
npm run dev
```

Buka **`http://localhost:3000`** di browser.

## Perintah Pengujian & Verifikasi

```powershell
# Backend Rust (unit + integration tests)
cd apps/api
cargo test
cargo clippy --all-targets

# Frontend Inertia React (apps/api)
npm run types:check
npm run check
npm run build

# Frontend Next.js (apps/web)
cd ../web
npm run lint
npm run build
```

## Status Implementasi (Increment 1 & 2 — Foundation + Vertical Slice)

**Sudah diimplementasikan:**
- Token desain monokrom Geist terpadu di `apps/web` dan `apps/api`.
- Halaman landing editorial Next.js (`apps/web`) dengan tautan lintas-origin ke `NEXT_PUBLIC_APP_URL` dan pratinjau FizzBuzz baca-saja.
- Skema PostgreSQL berversi (`topics`, `challenges`, `challenge_versions`, `challenge_topics`, `language_templates`, `test_cases`, `reference_solutions`, `drafts`, `submissions`, `case_results`, `learning_events`, `user_challenge_progress`, `review_items`, `notes`, `audit_logs`).
- Seeder idempoten dengan 5 topik dan 6 soal tervalidasi kontraknya (FizzBuzz, Odd or Even, Two Sum, Discount Engine, Valid Anagram, Fix Infinite Loop).
- Autentikasi sesi Laravel Rust (`/login`, `/register`, `/logout`) + rate limiting login + role `learner`/`admin` + onboarding (`/onboarding`).
- Ruang latihan lengkap: Today (`/app`), Daftar Soal dengan pencarian/filter URL (`/app/challenges`), Workspace split resizable + mobile tabs + autosave 800ms dengan deteksi konflik revisi + hint 3-level berurutan + reveal editorial + catatan (`/app/challenges/{slug}`), Roadmap (`/app/roadmap`), Review terjadwal 1/3/7/14/30 hari (`/app/review`), Progres berbasis bukti (`/app/progress`), Pengaturan (`/app/settings`), dan Admin authoring/publish (`/admin/challenges`).
- Adapter eksekusi Judge0 HTTP + job queue asinkron (`ExecuteSubmission`) + komparator JSON deterministik + test suite unit & integrasi.

**Belum masuk increment ini (tahap berikutnya sesuai PRD Section 11):**
- Ekspansi katalog dari 6 soal terverifikasi menjadi seluruh 40 soal P0.
- Modul Timed Assessment (`/app/assessments`, `/app/assessments/:sessionId`, `/app/results/:sessionId`) dengan deadline server dan worker finalisasi.
- Koneksi ke instance Judge0 CE aktif untuk verifikasi grading live end-to-end.
