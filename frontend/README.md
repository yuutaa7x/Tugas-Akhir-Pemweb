# Frontend — Student Mini Notes

Antarmuka aplikasi berbasis **Vue 3 (Composition API)**, **Vite**, **Tailwind CSS**, dan **DaisyUI**.

## Menjalankan

Pastikan backend sudah berjalan di `http://127.0.0.1:8787` (termasuk migrasi & seed D1 local), lalu:

```bash
npm install
npm run dev
```

Frontend berjalan di `http://localhost:5173`. Request ke `/api/*` diteruskan ke backend melalui proxy Vite (lihat `vite.config.ts`).

## Environment Variable

| Variable             | Keterangan                                                       |
| -------------------- | ---------------------------------------------------------------- |
| `VITE_API_BASE_URL`  | URL backend. Kosongkan saat lokal, isi dengan URL Worker saat deploy ke Vercel. |

Salin `.env.example` menjadi `.env` bila perlu. Nilai ini dibaca **saat build**, jadi redeploy setelah mengubahnya.

## Fitur (Progress 2)

- Menampilkan daftar catatan dari Cloudflare D1.
- Menambah catatan baru (judul, kategori, isi).
- Mengedit catatan yang sudah ada.
- Menghapus catatan dengan konfirmasi.
- Indikator status koneksi backend + database D1.
- Ringkasan jumlah catatan per kategori.

## Build

```bash
npm run build
```

## Struktur Singkat

```txt
src/
├── App.vue              # Halaman CRUD catatan
├── main.ts              # Entry point Vue
├── services/api.ts      # Tipe data & pemanggilan API
└── style.css            # Konfigurasi Tailwind CSS + DaisyUI
```
