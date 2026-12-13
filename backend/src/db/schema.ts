import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'

export const kategoriValues = ['Tugas', 'Materi', 'Zoom', 'Umum'] as const

export const usersTable = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  nama: text('nama').notNull(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  createdAt: text('created_at')
    .notNull()
    .$defaultFn(() => new Date().toISOString()),
})

export const notesTable = sqliteTable('notes', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id')
    .notNull()
    .references(() => usersTable.id, { onDelete: 'cascade' }),
  judul: text('judul').notNull(),
  isiCatatan: text('isi_catatan').notNull(),
  kategori: text('kategori', { enum: kategoriValues }).notNull().default('Umum'),
  createdAt: text('created_at')
    .notNull()
    .$defaultFn(() => new Date().toISOString()),
  updatedAt: text('updated_at')
    .notNull()
    .$defaultFn(() => new Date().toISOString()),
})

export type User = typeof usersTable.$inferSelect
export type Note = typeof notesTable.$inferSelect
export type NewNote = typeof notesTable.$inferInsert
