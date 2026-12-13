export type Kategori = 'Tugas' | 'Materi' | 'Zoom' | 'Umum'

export interface Note {
  id: number
  userId: number
  judul: string
  isiCatatan: string
  kategori: Kategori
  createdAt: string
  updatedAt: string
}

export interface NoteInput {
  judul: string
  isiCatatan: string
  kategori: Kategori
}

export interface TestingPayload {
  status: string
  runtime: string
  database: string
  timestamp: string
}

export interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
  errors?: Record<string, string[]>
}

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '')

async function request<T>(path: string, init?: RequestInit): Promise<ApiResponse<T>> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      Accept: 'application/json',
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
    },
  })

  const payload = (await response.json().catch(() => null)) as ApiResponse<T> | null

  if (!response.ok) {
    throw new Error(payload?.message ?? `Permintaan ke ${path} gagal dengan status ${response.status}.`)
  }

  if (!payload) {
    throw new Error('Respons server tidak valid.')
  }

  return payload
}

export function fetchTesting(): Promise<ApiResponse<TestingPayload>> {
  return request<TestingPayload>('/api/testing')
}

export function fetchNotes(): Promise<ApiResponse<Note[]>> {
  return request<Note[]>('/api/notes')
}

export function createNote(input: NoteInput): Promise<ApiResponse<Note>> {
  return request<Note>('/api/notes', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

export function updateNote(id: number, input: NoteInput): Promise<ApiResponse<Note>> {
  return request<Note>(`/api/notes/${id}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  })
}

export function deleteNote(id: number): Promise<ApiResponse<{ id: number }>> {
  return request<{ id: number }>(`/api/notes/${id}`, {
    method: 'DELETE',
  })
}
