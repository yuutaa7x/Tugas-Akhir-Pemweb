# Student Mini Notes &amp; Bookmark App

Aplikasi web manajemen catatan dan bookmark perkuliahan berbasis Full-Stack TypeScript, Edge Serverless, dan Cloudflare Architecture.

## 1. Product Requirement Document (PRD)

### Latar Belakang &amp; Tujuan

Aplikasi ini menyediakan media penyimpanan catatan, jadwal, dan tautan materi kuliah yang ringan dan terpusat bagi mahasiswa.

### Fitur Utama
- Autentikasi Pengguna: Login dan Registrasi berbasis JWT.
- CRUD Catatan: Menambah, melihat, dan menghapus catatan atau bookmark.
- Filter &amp; Pencarian: Penyaringan berdasarkan kategori (Tugas, Materi, Zoom, Umum) dan kata kunci.

## 2. Tech Stack
- Frontend: Vue 3 (Composition API), Tailwind CSS, DaisyUI
- Backend: Hono.js
- Runtime &amp; Hosting: Cloudflare Workers (backend) &amp; Vercel (frontend)
- Database &amp; ORM: Cloudflare D1 (SQLite Edge) &amp; Drizzle ORM
- Validasi &amp; Auth: Zod Validator &amp; JWT Auth

### Struktur Proyek
```txt
backend/   Hono + Cloudflare Workers (API)
frontend/  Vue 3 + Vite + Tailwind CSS + DaisyUI
```

### Endpoint API (Progress 2)
- `GET /api/testing` — mengecek koneksi frontend ke backend beserta status database D1.
- `GET /api/notes` — daftar seluruh catatan.
- `GET /api/notes/:id` — detail satu catatan.
- `POST /api/notes` — menambah catatan baru (divalidasi dengan Zod).
- `PUT /api/notes/:id` — memperbarui catatan.
- `DELETE /api/notes/:id` — menghapus catatan.

### Cara Menjalankan
```bash
# 1. siapkan database D1 (sekali saja)
cd backend
npm install
npx wrangler login
npx wrangler d1 create student-mini-notes
# salin database_id hasil perintah di atas ke wrangler.jsonc
npm run db:migrate:local
npm run db:seed:local

# 2. terminal 1 - backend (http://127.0.0.1:8787)
npm run dev

# 3. terminal 2 - frontend (http://localhost:5173)
cd ../frontend
npm install
npm run dev
```

Vite meneruskan seluruh request `/api/*` ke backend melalui proxy. Untuk database D1 versi remote, jalankan `npm run db:migrate:remote` lalu `npm run db:seed:remote` setelah `database_id` diisi.

### Deployment (Opsi A)
- **Backend** dideploy ke Cloudflare Workers: `cd backend && npm run deploy`.
- **Frontend** dideploy ke Vercel sebagai static site:
  - Import repository, set **Root Directory** ke `frontend`.
  - Framework preset **Vite**, build command `npm run build`, output directory `dist`.
  - Tambahkan environment variable `VITE_API_BASE_URL` berisi URL Worker, mis. `https://backend.nama-kamu.workers.dev`.
  - Redeploy setiap kali URL backend berubah (Vite membaca env saat build).

## 3. Perancangan Skema Database (Drizzle ORM)

```typescript
// backend/src/db/schema.ts
import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const kategoriValues = ["Tugas", "Materi", "Zoom", "Umum"] as const;

export const usersTable = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  nama: text("nama").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: text("created_at")
    .notNull()
    .$defaultFn(() => new Date().toISOString()),
});

export const notesTable = sqliteTable("notes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id")
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),
  judul: text("judul").notNull(),
  isiCatatan: text("isi_catatan").notNull(),
  kategori: text("kategori", { enum: kategoriValues }).notNull().default("Umum"),
  createdAt: text("created_at")
    .notNull()
    .$defaultFn(() => new Date().toISOString()),
  updatedAt: text("updated_at")
    .notNull()
    .$defaultFn(() => new Date().toISOString()),
});
```

Migrasi SQL disimpan di `backend/migrations/` dan dibuat ulang dengan `npm run db:generate`. Data awal ada di `backend/seed.sql`.

## 4. Status Pengembangan (Roadmap Tugas Akhir)

- [x] Progress 1: Setup arsitektur Fullstack (Vue 3 + Hono + Cloudflare Workers), konfigurasi CSS murni, dan integrasi API awal (/api/testing &amp; /api/notes dummy).
- [x] Progress 2: Integrasi database Cloudflare D1 + Drizzle ORM dan fitur CRUD data catatan.
- [ ] Progress 3: Sistem autentikasi (Login/Register) dan hak akses terproteksi JWT.
- [ ] Progress 4: Fitur pengelompokan kategori catatan dan pencarian kata kunci reaktif.
- [ ] Progress 5: Halaman dashboard utama, filter status/kategori, dan penyempurnaan UI/UX.
- [ ] Tahap 6 (Tugas Akhir): Deployment penuh ke Vercel (frontend) &amp; Cloudflare Workers (backend), pengujian sistem, dan penyusunan laporan Tugas Akhir.
- [ ] Tahap 7 (Presentasi): Persiapan slide dan demo sidang Tugas Akhir.
