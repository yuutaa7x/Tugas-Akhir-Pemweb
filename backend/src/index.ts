import { Hono } from 'hono'
import { cors } from 'hono/cors'

type Kategori = 'Tugas' | 'Materi' | 'Zoom' | 'Umum'

interface Note {
  id: number
  judul: string
  isiCatatan: string
  kategori: Kategori
  createdAt: string
}

const app = new Hono()

app.use('/api/*', cors())

// Data dummy untuk Progress 1, nantinya diganti dengan Cloudflare D1 + Drizzle ORM.
const dummyNotes: Note[] = [
  {
    id: 1,
    judul: 'Tugas Struktur Data',
    isiCatatan: 'Menyelesaikan implementasi linked list dan queue sebelum Jumat pukul 23.59.',
    kategori: 'Tugas',
    createdAt: '2026-12-08T09:15:00.000Z',
  },
  {
    id: 2,
    judul: 'Materi Pemrograman Web',
    isiCatatan: 'Rangkuman pertemuan 12: REST API, validasi request, dan penanganan error.',
    kategori: 'Materi',
    createdAt: '2026-12-08T13:40:00.000Z',
  },
  {
    id: 3,
    judul: 'Kelas Pengganti Basis Data',
    isiCatatan: 'Kelas pengganti dilaksanakan via Zoom, tautan ada di grup kelas.',
    kategori: 'Zoom',
    createdAt: '2026-12-09T02:30:00.000Z',
  },
  {
    id: 4,
    judul: 'Bimbingan Tugas Akhir',
    isiCatatan: 'Konsultasi proposal bab 1-3 di ruang dosen, bawa printout revisi terbaru.',
    kategori: 'Umum',
    createdAt: '2026-12-09T06:00:00.000Z',
  },
]

app.get('/', (c) => c.text('Student Mini Notes API berjalan. Coba endpoint /api/testing'))

app.get('/api', (c) =>
  c.json({
    success: true,
    message: 'Daftar endpoint API yang tersedia.',
    data: {
      testing: '/api/testing',
      notes: '/api/notes',
    },
  }),
)

app.get('/api/testing', (c) =>
  c.json({
    success: true,
    message: 'Koneksi frontend ke backend Hono berhasil.',
    data: {
      status: 'ok',
      runtime: 'cloudflare-workers',
      timestamp: new Date().toISOString(),
    },
  }),
)

app.get('/api/notes', (c) =>
  c.json({
    success: true,
    message: 'Daftar catatan dummy berhasil diambil.',
    data: dummyNotes,
  }),
)

app.notFound((c) =>
  c.json(
    {
      success: false,
      message: 'Endpoint tidak ditemukan.',
      data: null,
    },
    404,
  ),
)

export default app
