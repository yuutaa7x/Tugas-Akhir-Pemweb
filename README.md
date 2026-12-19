# Student Mini Notes

Aplikasi web catatan kuliah minimalis berbasis Full-Stack TypeScript, Edge Serverless, dan Cloudflare Architecture. Tanpa autentikasi, tanpa kategori, dan tanpa bookmark—buka langsung pakai.

> **Catatan versi:** Versi konsep sebelumnya (struktur terpisah `frontend/` & `backend/` dengan autentikasi JWT dan kategori) diarsipkan di branch [`old`](../../tree/old).

## Latar Belakang & Tujuan

Aplikasi ini menyediakan media mencatat yang ringan, cepat, dan bebas distraksi bagi mahasiswa. Setiap perangkat otomatis memiliki ruang catatannya sendiri tanpa perlu registrasi atau login, dilengkapi fitur backup dan restore untuk memindahkan data antar perangkat.

## Fitur Utama

- **CRUD Catatan:** Menambah, melihat, mengedit, dan menghapus catatan (terisolasi per device melalui header `X-Device-Id`).
- **Search:** Mencari catatan berdasarkan kata kunci (judul atau isi).
- **Re-ordering:** Mengubah urutan catatan secara manual dan menyimpan posisinya ke database.
- **Backup & Restore:** Ekspor seluruh catatan ke file `.json` dan impor kembali dengan mode **merge** (gabung) atau **replace** (timpa).

## Tech Stack

- **Frontend:** Vue 3 (Composition API), Tailwind CSS
- **Backend:** Hono.js
- **Runtime & Hosting:** Cloudflare Workers (1 Worker dengan Static Assets)
- **Database & ORM:** Cloudflare D1 (SQLite Edge) & Drizzle ORM
- **Validasi:** Zod Validator

## Struktur Proyek (Monorepo — 1 Worker)

```text
student-mini-notes/
├── src/               # Frontend Vue 3 + Tailwind CSS
├── worker/            # Backend Hono.js + D1 + Drizzle + Zod
│   ├── index.ts       # Entrypoint Worker (Hono)
│   └── db/schema.ts   # Skema database Drizzle
├── migrations/        # Migrasi SQL D1
├── index.html
├── vite.config.ts
├── wrangler.jsonc     # Konfigurasi Worker & Static Assets
└── package.json
