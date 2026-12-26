/// <reference types="@cloudflare/workers-types" />
import { Hono, type Context, type MiddlewareHandler } from "hono";

type Env = {
  Bindings: { DB: D1Database };
  Variables: { deviceId: string };
}

const app = new Hono<Env>();

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const requireDeviceId: MiddlewareHandler<Env> = async (c, next) => {
  const id = c.req.header("X-Device-Id");
  if (!id || !UUID_RE.test(id)) {
    return c.json({ error: "Header X-Device-Id (UUID Header) Tidak Valid/Kosong"},
    400);
  }
  c.set("deviceId", id);
  await next();
};

const noteId = (c: Context<Env>) => {
  const id = Number(c.req.param("id"));
  return Number.isInteger(id) && id > 0 ? id : null;
};

app.use("/api/notes", requireDeviceId);
app.use("/api/notes/*", requireDeviceId);

app.get("/api/testing", async (c) => {
  try {
    await c.env.DB.prepare("SELECT 1").first();
    return c.json({ status: "ok", db: "connected"});
  } catch (err) {
    return c.json({
      status: "error", db: "disconnected", message: String(err)
    }, 500);
  }
});

app.get("/api/notes", async (c) => {
  const deviceId = c.get("deviceId");
  const { results } = await c.env.DB
    .prepare("SELECT * FROM notes WHERE device_id = ? ORDER BY position ASC, id ASC")
    .bind(deviceId)
    .all();
  return c.json(results);
});

app.post("/api/notes", async (c) => {
  const deviceId = c.get("deviceId");

  let body: unknown;
  try {
    body = await c.req.json()
  } catch {
    return c.json({ error: "Body harus JSON yang valid." }, 400);
  }
  if (typeof body !== "object" || body === null) {
    return c.json({ error: "Body harus objek" }, 400);
  }
  const { judul, isi_catatan } = body as {
    judul?: unknown;
    isi_catatan?: unknown;
  };
  if (typeof judul !== "string" || !judul.trim() || judul.trim().length > 200) {
    return c.json({ error: "judul wajib di isi, tidak boleh kosong, dan maksimal 200 karakter" }, 400);
  }
  if (typeof isi_catatan !== "string" || !isi_catatan.trim()) {
    return c.json({ error: "isi catatan wajib ada. jika tidak ada, tidak valid."}, 400);
  }

  const maxRow = await c.env.DB
    .prepare("SELECT coalesce(max(position), -1) AS maxPos FROM notes WHERE device_id = ?")
    .bind(deviceId)
    .first<{ maxPos: number }>();

  const now = new Date().toISOString();
  const created = await c.env.DB
    .prepare(
      `INSERT INTO notes (device_id, judul, isi_catatan, position, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?) RETURNING *`
    )
    .bind(deviceId, judul.trim(), isi_catatan.trim(), (maxRow?.maxPos ?? -1) + 1, now, now)
    .first();
  return c.json(created, 201);
})

app.get("/api/notes/backup", async (c) => {
  const deviceId = c.get("deviceId");
  const { results } = await c.env.DB
    .prepare(
      `SELECT judul, isi_catatan, position, created_at, updated_at
      FROM notes WHERE device_id = ?
      ORDER BY position ASC, id ASC`
    )
    .bind(deviceId)
    .all()
  return c.json({
    version: 1,
    exported_at: new Date().toISOString(),
    notes: results,
  });
});

type RestoreNote = {
  judul: string;
  isi_catatan: string;
  position?: number;
  created_at?: string;
  updated_at?: string;
};

app.post("/api/notes/restore", async (c) => {
  const deviceId = c.get("deviceId");

  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "Body harus JSON yang Valid" }, 400);
  }
  if (typeof body !== "object" || body === null) {
    return c.json({ error: "Body harus berbentuk Objek"}, 400);
  }
  const { mode = "merge", notes } = body as { mode?: unknown; notes?: unknown };
  if (mode !== "merge" && mode !== "replace") {
    return c.json({ error: 'mode harus "merge" / "replace"' }, 400);
  }
  if (!Array.isArray(notes)) {
    return c.json({ error: "notes harus berbentuk array data" }, 400);
  }
  const rows: RestoreNote[] = [];
  for (const item of notes) {
    if (typeof item !== "object" || item === null) {
      return c.json({ error: "setiap catatan harus berbentuk object"}, 400);
    }
    const n = item as Record<string, unknown>;
    if (typeof n.judul !== "string" || !n.judul.trim() || n.judul.trim().length > 200) {
      return c.json({ error: "judul catatan tidak valid" }, 400);
    }
    if (typeof n.isi_catatan !== "string" || !n.isi_catatan.trim()) {
      return c.json({ error: "isi catatan tidak valid" }, 400);
    }
    if (n.created_at !== undefined && typeof n.created_at !== "string") {
      return c.json({ error: "created_at harus teks"}, 400);
    }
    rows.push({
      judul: n.judul.trim(),
      isi_catatan: n.isi_catatan.trim(),
      created_at: n.created_at as string | undefined,
      updated_at: n.updated_at as string | undefined,
    });
  }
  const now = new Date().toISOString();
  const statements: D1PreparedStatement[] = [];
  if (mode === "replace") {
    statements.push(
      c.env.DB.prepare("DELETE FROM notes WHERE device_id = ?").bind(deviceId)
    );
  }
  let base = 0;
  if (mode === "merge") {
    const maxRow = await c.env.DB
      .prepare("SELECT coalesce(max(position), -1) AS maxPos FROM notes WHERE device_id = ?")
      .bind(deviceId)
      .first<{ maxPos: number }>();
    base = (maxRow?.maxPos ?? -1) + 1;
  }
  rows.forEach((n, index) => {
    statements.push(
      c.env.DB.prepare(
        `INSERT INTO notes (device_id, judul, isi_catatan, position, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?)`
      ).bind(
        deviceId,
        n.judul,
        n.isi_catatan,
        mode === "replace" ? index : base + index,
        n.created_at ?? now,
        n.updated_at ?? now
      )
    );
  });
  if (statements.length > 0) await c.env.DB.batch(statements);
  return c.json({ message: `Restore (${mode}) Berhasil`, count: rows.length});
});

app.get("/api/notes/:id", async (c) => {
  const id = noteId(c);
  if (id === null) return c.json({ error: "ID Catatan tidak valid, atau catatan tersebut tidak ada."}, 400);

  const note = await c.env.DB
    .prepare("SELECT * FROM notes WHERE id = ? AND device_id = ?")
    .bind(id, c.get("deviceId"))
    .first();

  if (!note) return c.json({ error: "Catatan tidak ditemukan/tidak ada." }, 404);
  return c.json(note);
});

app.put("/api/notes/:id", async (c) => {
  const id = noteId(c);
  if (id === null) return c.json({ error: "Id Catatan tidak valid, atau catatan tersebut tidak ada." }, 400);

  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "Body harus JSON yang Valid." }, 400);
  }
  if (typeof body !== "object" || body === null) {
    return c.json({ error: "Body harus berbentuk tipe data Objek" }, 400);
  }

  const { judul, isi_catatan } = body as { judul?: unknown; isi_catatan?: unknown; };
  const sets: string[] = [];
  const values: (string | number)[] = [];

  if (judul !== undefined) {
    if(typeof judul !== "string" || !judul.trim() || judul.trim().length > 200) {
      return c.json({ error: "Judul tidak valid, dan maksimal 200 Karakter." }, 400);
    }
    sets.push("judul = ?");
    values.push(judul.trim());
  }
  if(isi_catatan !== undefined) {
    if (typeof isi_catatan !== "string" || !isi_catatan.trim()) {
      return c.json({ error: "isi catatan tidak valid." }, 400);
    }
    sets.push("isi_catatan = ?");
    values.push(isi_catatan.trim());
  }
  if (sets.length === 0) {
    return c.json({ error: "Tidak ada field untuk di ubah."}, 400);
  }

  const updated = await c.env.DB
    .prepare(
      `UPDATE notes SET ${sets.join(", ")}, updated_at = ?
       WHERE id = ? AND device_id = ? RETURNING *`
    )
    .bind(...values, new Date().toISOString(), id, c.get("deviceId"))
    .first();

  if (!updated) return c.json({ error: "Catatan tidak di temukan/tidak ada"}, 404);
  return c.json(updated);
})

app.delete("/api/notes/:id", async (c) => {
  const id = noteId(c);
  if (id === null) return c.json({ error: "ID catatan tidak valid/tidak ada!" }, 400);

  const deleted = await c.env.DB
    .prepare("DELETE FROM notes WHERE id = ? AND device_id = ? RETURNING id")
    .bind(id, c.get("deviceId"))
    .first<{ id: number }>();

  if (!deleted) return c.json({ error: "Catatan tidak ditemukan" }, 404);
  return c.json({ message: "Catatan berhasil dihapus.", id: deleted.id });
})

app.patch("/api/notes/reorder", async (c) => {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "Body harus JSON yang Valid" }, 400);
  }
  const ids = (body as { ids?: unknown })?.ids;
  if (
    !Array.isArray(ids) ||
    ids.length === 0 ||
    !ids.every((n) => Number.isInteger(n) && n > 0)
  ) {
    return c.json({ error: "ids harus berbentuk array angka positif." }, 400);
  }
  const now = new Date().toISOString();
  const deviceId = c.get("deviceId");

  const statements = ids.map((id, index) =>
    c.env.DB
    .prepare("UPDATE notes SET position = ?, updated_at = ? WHERE id = ? AND device_id = ?")
    .bind(index, now, id, deviceId)
                            );

  await c.env.DB.batch(statements);
  return c.json({ message: "Urutan Catatan Berhasil disimpan" }, 200);
});

export default app































