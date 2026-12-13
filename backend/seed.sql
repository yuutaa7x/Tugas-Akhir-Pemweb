-- Seed data untuk Progress 2.
-- User demo ini sementara, nanti diganti oleh pengguna asli pada Progress 3 (autentikasi).

INSERT OR IGNORE INTO users (id, nama, email, password_hash, created_at)
VALUES (
  1,
  'Mahasiswa Demo',
  'demo@student.local',
  'placeholder-sampai-progress-3',
  '2026-12-09T00:00:00.000Z'
);

INSERT OR IGNORE INTO notes (id, user_id, judul, isi_catatan, kategori, created_at, updated_at)
VALUES
  (
    1,
    1,
    'Tugas Struktur Data',
    'Menyelesaikan implementasi linked list dan queue sebelum Jumat pukul 23.59.',
    'Tugas',
    '2026-12-08T09:15:00.000Z',
    '2026-12-08T09:15:00.000Z'
  ),
  (
    2,
    1,
    'Materi Pemrograman Web',
    'Rangkuman pertemuan 12: REST API, validasi request, dan penanganan error.',
    'Materi',
    '2026-12-08T13:40:00.000Z',
    '2026-12-08T13:40:00.000Z'
  ),
  (
    3,
    1,
    'Kelas Pengganti Basis Data',
    'Kelas pengganti dilaksanakan via Zoom, tautan ada di grup kelas.',
    'Zoom',
    '2026-12-09T02:30:00.000Z',
    '2026-12-09T02:30:00.000Z'
  ),
  (
    4,
    1,
    'Bimbingan Tugas Akhir',
    'Konsultasi proposal bab 1-3 di ruang dosen, bawa printout revisi terbaru.',
    'Umum',
    '2026-12-09T06:00:00.000Z',
    '2026-12-09T06:00:00.000Z'
  );
