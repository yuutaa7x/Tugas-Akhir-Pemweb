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
- Runtime &amp; Hosting: Cloudflare Workers &amp; Pages
- Database &amp; ORM: Cloudflare D1 (SQLite Edge) &amp; Drizzle ORM
- Validasi &amp; Auth: Zod Validator &amp; JWT Auth

### Struktur Proyek
```txt
backend/   Hono + Cloudflare Workers (API)
frontend/  Vue 3 + Vite + Tailwind CSS + DaisyUI
```

### Endpoint API (Progress 1)
- `GET /api/testing` — mengecek koneksi frontend ke backend.
- `GET /api/notes` — mengembalikan data catatan dummy (belum memakai database).

### Cara Menjalankan
```bash
# terminal 1 - backend (http://127.0.0.1:8787)
cd backend
npm install
npm run dev

# terminal 2 - frontend (http://localhost:5173)
cd frontend
npm install
npm run dev
```

Vite meneruskan seluruh request `/api/*` ke backend melalui proxy, sehingga frontend cukup memanggil `/api/testing` dan `/api/notes` tanpa konfigurasi CORS tambahan.

## 3. Perancangan Skema Database (Drizzle ORM)

```typescript
// backend/src/db/schema.ts
import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const usersTable = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  nama: text("nama").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password\_hash").notNull(),
  createdAt: text("created\_at").$defaultFn(() => new Date().toISOString()),
});

export const notesTable = sqliteTable("notes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user\_id").notNull().references(() => usersTable.id),
  judul: text("judul").notNull(),
  isiCatatan: text("isi\_catatan").notNull(),
  kategori: text("kategori").notNull().default("Umum"),
  createdAt: text("created\_at").$defaultFn(() => new Date().toISOString()),
});
```

## 4. Status Pengembangan (Roadmap Tugas Akhir)

- [x] Progress 1: Setup arsitektur Fullstack (Vue 3 + Hono + Cloudflare Workers), konfigurasi CSS murni, dan integrasi API awal (/api/testing &amp; /api/notes dummy).
- [ ] Progress 2: Integrasi database Cloudflare D1 + Drizzle ORM dan fitur CRUD data catatan.
- [ ] Progress 3: Sistem autentikasi (Login/Register) dan hak akses terproteksi JWT.
- [ ] Progress 4: Fitur pengelompokan kategori catatan dan pencarian kata kunci reaktif.
- [ ] Progress 5: Halaman dashboard utama, filter status/kategori, dan penyempurnaan UI/UX.
- [ ] Tahap 6 (Tugas Akhir): Deployment penuh ke Cloudflare Pages &amp; Workers, pengujian sistem, dan penyusunan laporan Tugas Akhir.
- [ ] Tahap 7 (Presentasi): Persiapan slide dan demo sidang Tugas Akhir.
