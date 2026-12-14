# LogicLab

**Think first. Code better.**  
Ruang latihan pemrograman dan persiapan technical interview dengan penilaian deterministik, jadwal pengulangan (spaced repetition), simulasi timed assessment, dan progres berbasis bukti.

## Arsitektur Monorepo

- `apps/web` — **Next.js (App Router, React, TypeScript, Tailwind CSS)**: halaman marketing & pratinjau publik (tidak berisi dashboard atau autentikasi duplikat).
- `apps/api` — **Laravel Rust + Inertia.js (React, TypeScript, Tailwind CSS, Vite Plus)**: seluruh autentikasi sesi + CSRF, onboarding + diagnostik penempatan, Today, daftar soal (40 soal P0), workspace editor, timed assessments, antrean eksekusi, roadmap, review terjadwal, progres, pengaturan, dan admin authoring/monitoring.
- `infrastructure/judge0` — Docker Compose lokal untuk runner terisolasi **Judge0 CE** di `127.0.0.1:2358`.
- `LogicLab_PRD.md` — Spesifikasi produk & desain (v2.0).
- `AGENTS.md` — Standar arsitektur, token desain monokrom, dan aturan anti-slop.

## Prasyarat Lokal

- **Rust** `>= 1.99` (`cargo`, `rustc`)
- **Node.js** `>= 22.18` (`npm`)
- **PostgreSQL** (lokal atau Docker container)
- **Judge0 CE** (opsional saat melihat UI; wajib untuk eksekusi & penilaian kode terisolasi secara nyata)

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

# Aktifkan jika Judge0 lokal dijalankan (lihat langkah 4)
JUDGE0_URL=
JUDGE0_API_KEY=
JUDGE0_API_HOST=
JUDGE0_JS_LANGUAGE_ID=102
```

> Jika `JUDGE0_URL` kosong, aplikasi tetap berjalan normal dan melaporkan status `service_unavailable` secara jujur saat Run/Submit tanpa pernah mengeksekusi kode learner di proses server utama.

### 2. Migrasi, Seed (40 Soal P0 + Foundation Assessment), dan Jalankan Aplikasi (`apps/api`)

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

### 4. (Opsional) Nyalakan Runner Terisolasi Judge0 CE Secara Lokal

Untuk mengaktifkan eksekusi & penilaian kode JavaScript secara nyata:

```powershell
cd infrastructure/judge0
docker compose up -d
```

Setelah container sehat (cek `http://127.0.0.1:2358/about`), atur di `apps/api/.env`:

```env
JUDGE0_URL=http://127.0.0.1:2358
JUDGE0_JS_LANGUAGE_ID=63
```

*(Periksa ID runtime Node.js yang tersedia pada image Judge0 lewat `http://127.0.0.1:2358/languages`—Judge0 1.13.1 memakai `63` untuk Node.js 12.14.0, sedangkan versi terbaru memakai `102` untuk Node.js 22.)*

## Perintah Pengujian & Verifikasi

```powershell
# Backend Rust (unit + integration tests)
cd apps/api
cargo test
cargo clippy --all-targets

# Reconcile sesi assessment kadaluarsa secara manual
cargo run -- assessments:reconcile

# Frontend Inertia React (apps/api)
npm run types:check
npm run check
npm run build

# Frontend Next.js (apps/web)
cd ../web
npm run lint
npm run build
```

## Status Implementasi (Cakupan P0)

**Sudah diimplementasikan:**
- Token desain monokrom Geist terpadu di `apps/web` dan `apps/api`.
- Halaman landing editorial Next.js (`apps/web`) dengan tautan lintas-origin ke `NEXT_PUBLIC_APP_URL` dan pratinjau FizzBuzz baca-saja.
- Skema PostgreSQL lengkap untuk kurikulum berversi, latihan, review, audit, dan timed assessments.
- **Seluruh 40 soal P0** (7 topik) lengkap dengan kontrak fungsi, public & hidden test cases, hint 3-level, editorial, solusi referensi, dan solusi known-wrong, ditambah **Foundation Coding Assessment (30 menit)**.
- Autentikasi sesi Laravel Rust (`/login`, `/register`, `/logout`) + rate limiting + role `learner`/`admin` + onboarding dengan **diagnostik penempatan 5 butir opsional** (`/onboarding`).
- Ruang latihan lengkap: Today (`/app`), Daftar Soal + filter URL (`/app/challenges`), Workspace split resizable + mobile tabs + autosave 800ms & deteksi konflik `409` + hint berurutan + editorial reveal + catatan (`/app/challenges/{slug}`), Roadmap (`/app/roadmap`), Review spaced repetition 1/3/7/14/30 hari (`/app/review`), Progres berbasis bukti (`/app/progress`), dan Pengaturan (`/app/settings`).
- **Timed Assessments** (`/app/assessments`, `/app/assessments/{sessionId}`, `/app/results/{sessionId}`) dengan server deadline timer, pembatasan 1 sesi aktif per user, pemblokiran hint/editorial lintas-route selama sesi aktif, autosubmit & finalisasi idempoten, scoring berbobot, serta command terjadwal `assessments:reconcile`.
- **Admin authoring & monitoring** (`/admin/challenges`, `/admin/executions` + retry aman untuk kegagalan infrastruktur).
- Adapter eksekusi Judge0 HTTP + konfigurasi Docker lokal `infrastructure/judge0` + test suite unit & integrasi.

**Cakupan fase berikutnya (P1 / P2 sesuai PRD §02):**
- 35 soal P1 + sandbox SQL PostgreSQL read-only terpisah + dukungan TypeScript/Python setelah validasi runner.
- Integrasi opsional Monaco Editor (saat ini memakai editor textarea monospace aksesibel sesuai fallback P0 FR-04).
- P2: AI Mentor / Mock Interviewer opt-in.
