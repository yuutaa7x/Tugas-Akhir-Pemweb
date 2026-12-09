# Backend — Student Mini Notes API

API backend berbasis **Hono** yang berjalan di **Cloudflare Workers**.

## Menjalankan

```bash
npm install
npm run dev
```

Server berjalan di `http://127.0.0.1:8787`.

## Endpoint (Progress 1)

| Method | Endpoint       | Keterangan                                  |
| ------ | -------------- | ------------------------------------------- |
| GET    | `/`            | Pesan bahwa API berjalan                    |
| GET    | `/api`         | Daftar endpoint yang tersedia               |
| GET    | `/api/testing` | Cek koneksi frontend ke backend             |
| GET    | `/api/notes`   | Data catatan dummy (belum memakai database) |

## Deploy

```bash
npm run deploy
```

## Generate tipe binding Worker

```bash
npm run cf-typegen
```
