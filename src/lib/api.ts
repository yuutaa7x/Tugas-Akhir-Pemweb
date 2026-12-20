const DEVICE_ID_KEY = 'student_notes_device_id'

export interface Note {
  id: number
  device_id: string
  judul: string
  isi_catatan: string
  position: number
  created_at: string
  updated_at: string
}

export interface NotePayload {
  judul: string
  isi_catatan: string
}

export function getDeviceID(): string {
  let id = localStorage.getItem(DEVICE_ID_KEY)

  if (!id) {
    id = crypto.randomUUID()
    localStorage.setItem(DEVICE_ID_KEY, id)
  }

  return id
}

async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'X-Device-Id': getDeviceID(),
      ...options.headers,
    },
  })

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }

  return response.json() as Promise<T>
}

export function getNotes(query?: string): Promise<Note[]> {
  const search = query?.trim()
  const path = search
    ? `/api/notes?q=${encodeURIComponent(search)}`
    : '/api/notes'
  return apiFetch<Note[]>(path)
}

export function createNote(payload: NotePayload): Promise<Note> {
  return apiFetch<Note>(`/api/notes`, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateNote(id: number, payload: NotePayload): Promise<Note> {
  return apiFetch<Note>(`/api/notes/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function deleteNote(id: number): Promise<{ message?: string }> {
  return apiFetch<{ message?: string }>(`/api/notes/${id}`, {
    method: 'DELETE',
  })
}

export function reorderNotes(ids: number[]): Promise<{ message?: string }> {
  return apiFetch<{ message?: string }>(`/api/notes/reorder`, {
    method: 'PATCH',
    body: JSON.stringify({ ids }),
  })
}

export function backupNotes(): Promise<unknown> {
  return apiFetch<unknown>(`/api/notes/backup`)
}

export function restoreNotes(data: unknown): Promise<{ message?: string }> {
  return apiFetch<{ message?: string }>(`/api/notes/restore`, {
    method: 'POST',
    body: JSON.stringify(data),
  })
}
