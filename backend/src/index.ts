import { Hono } from 'hono'
import { cors } from 'hono/cors'
import notes from './routes/notes'
import type { AppBindings } from './types'

const app = new Hono<{ Bindings: AppBindings }>()

app.use('/api/*', cors())

app.get('/', (c) => c.text('Student Mini Notes API berjalan. Coba endpoint /api/testing'))

app.get('/api', (c) =>
  c.json({
    success: true,
    message: 'Daftar endpoint API yang tersedia.',
    data: {
      testing: '/api/testing',
      notes: {
        list: 'GET /api/notes',
        detail: 'GET /api/notes/:id',
        create: 'POST /api/notes',
        update: 'PUT /api/notes/:id',
        remove: 'DELETE /api/notes/:id',
      },
    },
  }),
)

app.get('/api/testing', async (c) => {
  let database = 'unavailable'

  try {
    await c.env.DB.prepare('SELECT 1').first()
    database = 'connected'
  } catch {
    database = 'unavailable'
  }

  return c.json({
    success: true,
    message: 'Koneksi frontend ke backend Hono berhasil.',
    data: {
      status: 'ok',
      runtime: 'cloudflare-workers',
      database,
      timestamp: new Date().toISOString(),
    },
  })
})

app.route('/api/notes', notes)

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
