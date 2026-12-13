import type { Context } from 'hono'
import { desc, eq } from 'drizzle-orm'
import { Hono } from 'hono'
import { z } from 'zod'
import { createDb } from '../db'
import { kategoriValues, notesTable } from '../db/schema'
import type { AppBindings } from '../types'

const notes = new Hono<{ Bindings: AppBindings }>()

// Sementara memakai user demo sampai autentikasi JWT dibuat di Progress 3.
const DEMO_USER_ID = 1

const noteInputSchema = z.object({
  judul: z.string().trim().min(1, 'Judul wajib diisi.').max(150, 'Judul maksimal 150 karakter.'),
  isiCatatan: z
    .string()
    .trim()
    .min(1, 'Isi catatan wajib diisi.')
    .max(5000, 'Isi catatan maksimal 5000 karakter.'),
  kategori: z.enum(kategoriValues, { error: 'Kategori tidak valid.' }).default('Umum'),
})

const noteUpdateSchema = z
  .object({
    judul: z.string().trim().min(1, 'Judul wajib diisi.').max(150, 'Judul maksimal 150 karakter.').optional(),
    isiCatatan: z
      .string()
      .trim()
      .min(1, 'Isi catatan wajib diisi.')
      .max(5000, 'Isi catatan maksimal 5000 karakter.')
      .optional(),
    kategori: z.enum(kategoriValues, { error: 'Kategori tidak valid.' }).optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: 'Minimal satu field harus diisi.',
  })

function idFromParam(value: string): number | null {
  const id = Number(value)
  return Number.isInteger(id) && id > 0 ? id : null
}

function validationError(c: Context, error: z.ZodError) {
  const errors: Record<string, string[]> = {}

  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? 'form')
    errors[key] = [...(errors[key] ?? []), issue.message]
  }

  return c.json(
    {
      success: false,
      message: 'Data catatan tidak valid.',
      data: null,
      errors,
    },
    400,
  )
}

function notFound(c: Context) {
  return c.json(
    {
      success: false,
      message: 'Catatan tidak ditemukan.',
      data: null,
    },
    404,
  )
}

notes.get('/', async (c) => {
  const db = createDb(c.env.DB)
  const rows = await db.select().from(notesTable).orderBy(desc(notesTable.createdAt))

  return c.json({
    success: true,
    message: 'Daftar catatan berhasil diambil.',
    data: rows,
  })
})

notes.get('/:id', async (c) => {
  const id = idFromParam(c.req.param('id'))
  if (id === null) return notFound(c)

  const db = createDb(c.env.DB)
  const [note] = await db.select().from(notesTable).where(eq(notesTable.id, id)).limit(1)
  if (!note) return notFound(c)

  return c.json({
    success: true,
    message: 'Detail catatan berhasil diambil.',
    data: note,
  })
})

notes.post('/', async (c) => {
  const body = await c.req.json().catch(() => null)
  const parsed = noteInputSchema.safeParse(body)
  if (!parsed.success) return validationError(c, parsed.error)

  const now = new Date().toISOString()
  const db = createDb(c.env.DB)
  const [created] = await db
    .insert(notesTable)
    .values({
      userId: DEMO_USER_ID,
      judul: parsed.data.judul,
      isiCatatan: parsed.data.isiCatatan,
      kategori: parsed.data.kategori,
      createdAt: now,
      updatedAt: now,
    })
    .returning()

  return c.json(
    {
      success: true,
      message: 'Catatan berhasil ditambahkan.',
      data: created,
    },
    201,
  )
})

notes.put('/:id', async (c) => {
  const id = idFromParam(c.req.param('id'))
  if (id === null) return notFound(c)

  const body = await c.req.json().catch(() => null)
  const parsed = noteUpdateSchema.safeParse(body)
  if (!parsed.success) return validationError(c, parsed.error)

  const db = createDb(c.env.DB)
  const [updated] = await db
    .update(notesTable)
    .set({
      ...parsed.data,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(notesTable.id, id))
    .returning()

  if (!updated) return notFound(c)

  return c.json({
    success: true,
    message: 'Catatan berhasil diperbarui.',
    data: updated,
  })
})

notes.delete('/:id', async (c) => {
  const id = idFromParam(c.req.param('id'))
  if (id === null) return notFound(c)

  const db = createDb(c.env.DB)
  const [deleted] = await db.delete(notesTable).where(eq(notesTable.id, id)).returning({ id: notesTable.id })
  if (!deleted) return notFound(c)

  return c.json({
    success: true,
    message: 'Catatan berhasil dihapus.',
    data: deleted,
  })
})

export default notes
