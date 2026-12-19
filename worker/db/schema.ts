import { sqliteTable, text, integer, index } from "drizzle-orm/sqlite-core";

export const notesTable = sqliteTable(
  "notes",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    deviceId: text("device_id").notNull(),
    judul: text("judul").notNull(),
    isiCatatan: text("isi_catatan").notNull(),
    position: integer("position").notNull().default(0),
    createdAt: text("created_at")
      .notNull()
      .$defaultFn(() => new Date().toISOString()),
    updatedAt: text("updated_at")
      .notNull()
      .$defaultFn(() => new Date().toISOString()),
  },
  (table) => [
    index("idx_notes_device_position").on(table.deviceId, table.position),
  ]
);

export type Note = typeof notesTable.$inferSelect;
export type NewNote = typeof notesTable.$inferInsert;
