# Frontend — Student Mini Notes

Antarmuka aplikasi berbasis **Vue 3 (Composition API)**, **Vite**, **Tailwind CSS**, dan **DaisyUI**.

## Menjalankan

Pastikan backend sudah berjalan di `http://127.0.0.1:8787`, lalu:

```bash
npm install
npm run dev
```

Frontend berjalan di `http://localhost:5173`. Request ke `/api/*` diteruskan ke backend melalui proxy Vite (lihat `vite.config.ts`).

## Build

```bash
npm run build
```

## Struktur Singkat

```txt
src/
├── App.vue              # Halaman integrasi API Progress 1
├── main.ts              # Entry point Vue
├── services/api.ts      # Tipe data & pemanggilan API
└── style.css            # Konfigurasi Tailwind CSS + DaisyUI
```
