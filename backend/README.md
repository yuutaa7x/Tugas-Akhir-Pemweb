# Backend — Student Mini Notes API

API backend berbasis **Hono** yang berjalan di **Cloudflare Workers**, dengan database **Cloudflare D1** melalui **Drizzle ORM** dan validasi **Zod**.

## Menjalankan

```bash
npm install
npm run dev
```

Server berjalan di `http://127.0.0.1:8787`.

## Setup Database D1

```bash
npx wrangler login
npx wrangler d1 create student-mini-notes
```

Salin `database_id` dari output perintah di atas ke `wrangler.jsonc`, lalu:

```bash
npm run db:migrate:local   # buat tabel di database lokal
npm run db:seed:local      # isi user demo + 4 catatan contoh
```

Untuk database remote (production):

```bash
npm run db:migrate:remote
npm run db:seed:remote
```

Perintah lain:

| Script                | Fungsi                                          |
| --------------------- | ----------------------------------------------- |
| `npm run db:generate` | Membuat file migrasi baru dari perubahan schema |
| `npm run check`       | Type check TypeScript                           |
| `npm run deploy`      | Deploy Worker ke Cloudflare                     |
| `npm run cf-typegen`  | Generate tipe binding Worker                    |

## Endpoint

| Method | Endpoint          | Keterangan                              |
| ------ | ----------------- | --------------------------------------- |
| GET    | `/`               | Pesan bahwa API berjalan                |
| GET    | `/api`            | Daftar endpoint yang tersedia           |
| GET    | `/api/testing`    | Cek koneksi backend + status database   |
| GET    | `/api/notes`      | Daftar catatan                          |
| GET    | `/api/notes/:id`  | Detail catatan                          |
| POST   | `/api/notes`      | Tambah catatan                          |
| PUT    | `/api/notes/:id`  | Perbarui catatan                        |
| DELETE | `/api/notes/:id`  | Hapus catatan                           |

Body untuk `POST`/`PUT`:

```json
{
  "judul": "Tugas Pemrograman Web",
  "isiCatatan": "Selesaikan laporan sebelum Jumat.",
  "kategori": "Tugas"
}
```

Kategori yang valid: `Tugas`, `Materi`, `Zoom`, `Umum`.

> Catatan: `user_id` masih memakai user demo (`id = 1`) sampai autentikasi JWT dibuat di Progress 3.

## Struktur

```txt
src/
├── db/
│   ├── index.ts     # Koneksi Drizzle ke D1
│   └── schema.ts    # Tabel users & notes
├── routes/
│   └── notes.ts     # CRUD catatan + validasi Zod
├── index.ts         # Entry point Hono
└── types.ts         # Tipe binding Worker
migrations/          # Migrasi SQL hasil drizzle-kit
seed.sql             # Data awal
```

## Deploy

```bash
npm run deploy
```
