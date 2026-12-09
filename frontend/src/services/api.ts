export type Kategori = 'Tugas' | 'Materi' | 'Zoom' | 'Umum'

export interface Note {
  id: number
  judul: string
  isiCatatan: string
  kategori: Kategori
  createdAt: string
}

export interface TestingPayload {
  status: string
  runtime: string
  timestamp: string
}

export interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? ''

async function request<T>(path: string): Promise<ApiResponse<T>> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      Accept: 'application/json',
    },
  })

  if (!response.ok) {
    throw new Error(`Permintaan ke ${path} gagal dengan status ${response.status}.`)
  }

  return (await response.json()) as ApiResponse<T>
}

export function fetchTesting(): Promise<ApiResponse<TestingPayload>> {
  return request<TestingPayload>('/api/testing')
}

export function fetchNotes(): Promise<ApiResponse<Note[]>> {
  return request<Note[]>('/api/notes')
}
