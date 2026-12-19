import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { drizzle } from "drizzle-orm/d1";
import { and, asc, eq, like, or, sql } from "drizzle-orm";
import { notesTable } from "./db/schema";

type Bindings = {
  DB: D1Database;
  ASSETS: Fetcher;
};

type Variables = {
  deviceId: string;
};

const app = new Hono<{ Bindings: Bindings; Variables: Variables }>();

const deviceIdSchema = z.string().uuid();

const createNoteSchema = z.object({
  judul: z.string().trim().min(1, "Judul wajib diisi").max(200),
  isiCatatan: z.string().trim().min(1, "Isi catatan wajib diisi"),
});

const updateNoteSchema = z.object({
  judul: z.string().trim().min(1).max(200).optional(),
  isiCatatan: z.string().trim().min(1).optional(),
});

const reorderSchema = z.object({
  orderedIds: z.array(z.number().int().positive()).min(1),
});

const restoreSchema = z.object({
  mode: z.enum(["merge", "replace"]).default("merge"),
  notes: z.array(
    z.object({
      judul: z.string().trim().min(1).max(200),
      isiCatatan: z.string().trim().min(1),
      position: z.number().int().min(0).optional(),
      createdAt: z.string().optional(),
      updatedAt: z.string().optional(),
    })
  ),
});

// Middleware validasi header X-Device-Id untuk semua /api/notes*
const requireDeviceId = async (c: any, next: () => Promise<void>) => {
  const parsed = deviceIdSchema.safeParse(c.req.header("X-Device-Id"));
  if (!parsed.success) {
    return c.json(
      { error: "Header X-Device-Id (UUID) tidak valid atau kosong" },
      400
    );
  }
  c.set("deviceId", parsed.data);
  await next();
};

app.use("/api/notes", requireDeviceId);
app.use("/api/notes/*", requireDeviceId);

// Cek koneksi API & status D1
app.get("/api/testing", async (c) => {
  try {
    await c.env.DB.prepare("SELECT 1").first();
    return c.json({ status: "ok", db: "connected" });
  } catch (err) {
    return c.json(
      { status: "error", db: "disconnected", message: String(err) },
      500
    );
  }
});

// Backup semua catatan milik device sebagai JSON
app.get("/api/notes/backup", async (c) => {
  const db = drizzle(c.env.DB);
  const deviceId = c.get("deviceId");

  const notes = await db
    .select({
      judul: notesTable.judul,
      isiCatatan: notesTable.isiCatatan,
      position: notesTable.position,
      createdAt: notesTable.createdAt,
      updatedAt: notesTable.updatedAt,
    })
    .from(notesTable)
    .where(eq(notesTable.deviceId, deviceId))
    .orderBy(asc(notesTable.position), asc(notesTable.id));

  return c.json({
    version: 1,
    exportedAt: new Date().toISOString(),
    notes,
  });
});

// Restore catatan dari JSON (mode: merge | replace)
app.post("/api/notes/restore", zValidator("json", restoreSchema), async (c) => {
  const db = drizzle(c.env.DB);
  const deviceId = c.get("deviceId");
  const { mode, notes } = c.req.valid("json");
  const now = new Date().toISOString();

  if (mode === "replace") {
    const ops = [
      db.delete(notesTable).where(eq(notesTable.deviceId, deviceId)),
      ...notes.map((n, idx) =>
        db.insert(notesTable).values({
          deviceId,
          judul: n.judul,
          isiCatatan: n.isiCatatan,
          position: idx,
          createdAt: n.createdAt ?? now,
          updatedAt: n.updatedAt ?? now,
        })
      ),
    ];
    await db.batch(ops as [typeof ops[0], ...typeof ops[0][]]);
    return c.json({ message: "Restore (replace) berhasil", count: notes.length });
  }

  // mode: merge
  const [{ maxPos }] = await db
    .select({ maxPos: sql<number>`coalesce(max(${notesTable.position}), -1)` })
    .from(notesTable)
    .where(eq(notesTable.deviceId, deviceId));

  if (notes.length > 0) {
    const inserts = notes.map((n, idx) =>
      db.insert(notesTable).values({
        deviceId,
        judul: n.judul,
        isiCatatan: n.isiCatatan,
        position: maxPos + 1 + idx,
        createdAt: n.createdAt ?? now,
        updatedAt: n.updatedAt ?? now,
      })
    );
    await db.batch(inserts as [typeof inserts[0], ...typeof inserts[0][]]);
  }

  return c.json({ message: "Restore (merge) berhasil", count: notes.length });
});

// Simpan urutan baru (re-ordering)
app.patch("/api/notes/reorder", zValidator("json", reorderSchema), async (c) => {
  const db = drizzle(c.env.DB);
  const deviceId = c.get("deviceId");
  const { orderedIds } = c.req.valid("json");
  const now = new Date().toISOString();

  const updates = orderedIds.map((id, index) =>
    db
      .update(notesTable)
      .set({ position: index, updatedAt: now })
      .where(and(eq(notesTable.id, id), eq(notesTable.deviceId, deviceId)))
  );

  await db.batch(updates as [typeof updates[0], ...typeof updates[0][]]);
  return c.json({ message: "Urutan catatan berhasil disimpan" });
});

// List semua catatan (urut position ASC, dukung ?q=)
app.get("/api/notes", async (c) => {
  const db = drizzle(c.env.DB);
  const deviceId = c.get("deviceId");
  const q = c.req.query("q")?.trim();

  const whereClause = q
    ? and(
        eq(notesTable.deviceId, deviceId),
        or(
          like(notesTable.judul, `%${q}%`),
          like(notesTable.isiCatatan, `%${q}%`)
        )
      )
    : eq(notesTable.deviceId, deviceId);

  const notes = await db
    .select()
    .from(notesTable)
    .where(whereClause)
    .orderBy(asc(notesTable.position), asc(notesTable.id));

  return c.json(notes);
});

// Detail satu catatan
app.get("/api/notes/:id", async (c) => {
  const db = drizzle(c.env.DB);
  const deviceId = c.get("deviceId");
  const id = Number(c.req.param("id"));

  if (!Number.isInteger(id) || id <= 0) {
    return c.json({ error: "ID catatan tidak valid" }, 400);
  }

  const [note] = await db
    .select()
    .from(notesTable)
    .where(and(eq(notesTable.id, id), eq(notesTable.deviceId, deviceId)))
    .limit(1);

  if (!note) return c.json({ error: "Catatan tidak ditemukan" }, 404);
  return c.json(note);
});

// Tambah catatan baru
app.post("/api/notes", zValidator("json", createNoteSchema), async (c) => {
  const db = drizzle(c.env.DB);
  const deviceId = c.get("deviceId");
  const { judul, isiCatatan } = c.req.valid("json");

  const [{ maxPos }] = await db
    .select({ maxPos: sql<number>`coalesce(max(${notesTable.position}), -1)` })
    .from(notesTable)
    .where(eq(notesTable.deviceId, deviceId));

  const now = new Date().toISOString();
  const [created] = await db
    .insert(notesTable)
    .values({
      deviceId,
      judul,
      isiCatatan,
      position: maxPos + 1,
      createdAt: now,
      updatedAt: now,
    })
    .returning();

  return c.json(created, 201);
});

// Perbarui catatan
app.put("/api/notes/:id", zValidator("json", updateNoteSchema), async (c) => {
  const db = drizzle(c.env.DB);
  const deviceId = c.get("deviceId");
  const id = Number(c.req.param("id"));

  if (!Number.isInteger(id) || id <= 0) {
    return c.json({ error: "ID catatan tidak valid" }, 400);
  }

  const body = c.req.valid("json");
  const [updated] = await db
    .update(notesTable)
    .set({
      ...body,
      updatedAt: new Date().toISOString(),
    })
    .where(and(eq(notesTable.id, id), eq(notesTable.deviceId, deviceId)))
    .returning();

  if (!updated) return c.json({ error: "Catatan tidak ditemukan" }, 404);
  return c.json(updated);
});

// Hapus catatan
app.delete("/api/notes/:id", async (c) => {
  const db = drizzle(c.env.DB);
  const deviceId = c.get("deviceId");
  const id = Number(c.req.param("id"));

  if (!Number.isInteger(id) || id <= 0) {
    return c.json({ error: "ID catatan tidak valid" }, 400);
  }

  const [deleted] = await db
    .delete(notesTable)
    .where(and(eq(notesTable.id, id), eq(notesTable.deviceId, deviceId)))
    .returning();

  if (!deleted) return c.json({ error: "Catatan tidak ditemukan" }, 404);
  return c.json({ message: "Catatan berhasil dihapus", id: deleted.id });
});

export default app;
