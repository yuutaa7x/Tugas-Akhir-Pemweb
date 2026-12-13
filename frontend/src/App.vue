<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import {
  createNote,
  deleteNote,
  fetchNotes,
  fetchTesting,
  updateNote,
  type ApiResponse,
  type Kategori,
  type Note,
  type NoteInput,
  type TestingPayload,
} from './services/api'

const kategoriOptions: Kategori[] = ['Tugas', 'Materi', 'Zoom', 'Umum']

const kategoriBadge: Record<Kategori, string> = {
  Tugas: 'badge-error',
  Materi: 'badge-info',
  Zoom: 'badge-warning',
  Umum: 'badge-ghost',
}

const notes = ref<Note[]>([])
const testing = ref<ApiResponse<TestingPayload> | null>(null)
const isLoading = ref(true)
const isSubmitting = ref(false)
const deletingId = ref<number | null>(null)
const editingId = ref<number | null>(null)
const errorMessage = ref('')
const successMessage = ref('')

const form = reactive<NoteInput>({
  judul: '',
  isiCatatan: '',
  kategori: 'Umum',
})

const isEditing = computed(() => editingId.value !== null)
const databaseConnected = computed(() => testing.value?.data.database === 'connected')
const kategoriRingkasan = computed(() =>
  kategoriOptions.map((kategori) => ({
    kategori,
    jumlah: notes.value.filter((note) => note.kategori === kategori).length,
  })),
)

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

function formatDate(value: string): string {
  return dateFormatter.format(new Date(value))
}

function resetForm(): void {
  editingId.value = null
  form.judul = ''
  form.isiCatatan = ''
  form.kategori = 'Umum'
}

async function loadData(showLoading = true): Promise<void> {
  if (showLoading) isLoading.value = true
  errorMessage.value = ''

  try {
    const [testingResult, notesResult] = await Promise.all([fetchTesting(), fetchNotes()])
    testing.value = testingResult
    notes.value = notesResult.data
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Gagal memuat data dari server.'
  } finally {
    isLoading.value = false
  }
}

async function handleSubmit(): Promise<void> {
  if (isSubmitting.value) return

  errorMessage.value = ''
  successMessage.value = ''

  const payload: NoteInput = {
    judul: form.judul.trim(),
    isiCatatan: form.isiCatatan.trim(),
    kategori: form.kategori,
  }

  if (!payload.judul || !payload.isiCatatan) {
    errorMessage.value = 'Judul dan isi catatan wajib diisi.'
    return
  }

  isSubmitting.value = true

  try {
    if (editingId.value !== null) {
      await updateNote(editingId.value, payload)
      successMessage.value = 'Catatan berhasil diperbarui.'
    } else {
      await createNote(payload)
      successMessage.value = 'Catatan baru berhasil ditambahkan.'
    }

    resetForm()
    await loadData(false)
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Gagal menyimpan catatan.'
  } finally {
    isSubmitting.value = false
  }
}

function startEdit(note: Note): void {
  editingId.value = note.id
  form.judul = note.judul
  form.isiCatatan = note.isiCatatan
  form.kategori = note.kategori
  errorMessage.value = ''
  successMessage.value = ''

  document.getElementById('form-catatan')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

function cancelEdit(): void {
  resetForm()
}

async function handleDelete(note: Note): Promise<void> {
  const confirmed = window.confirm(`Hapus catatan "${note.judul}"? Tindakan ini tidak bisa dibatalkan.`)
  if (!confirmed) return

  errorMessage.value = ''
  successMessage.value = ''
  deletingId.value = note.id

  try {
    await deleteNote(note.id)
    successMessage.value = 'Catatan berhasil dihapus.'

    if (editingId.value === note.id) {
      resetForm()
    }

    await loadData(false)
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Gagal menghapus catatan.'
  } finally {
    deletingId.value = null
  }
}

onMounted(loadData)
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <header class="sticky top-0 z-10 border-b border-base-300 bg-base-100/90 backdrop-blur">
      <div class="navbar mx-auto w-full max-w-6xl px-4 py-2">
        <div class="flex-1 gap-3">
          <div class="grid h-10 w-10 place-items-center rounded-xl bg-primary text-primary-content">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              class="h-5 w-5"
              aria-hidden="true"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M8 4h9a2 2 0 0 1 2 2v14l-6.5-3.5L6 20V6a2 2 0 0 1 2-2Z"
              />
            </svg>
          </div>
          <div>
            <p class="text-sm font-bold leading-tight">Student Mini Notes</p>
            <p class="text-xs opacity-60">Catatan &amp; bookmark perkuliahan</p>
          </div>
        </div>

        <div class="flex items-center gap-2">
          <span class="badge badge-sm hidden sm:inline-flex" :class="databaseConnected ? 'badge-success' : 'badge-ghost'">
            D1 {{ databaseConnected ? 'terhubung' : 'belum terhubung' }}
          </span>
          <button class="btn btn-sm btn-outline" :disabled="isLoading" @click="loadData()">
            <span v-if="isLoading" class="loading loading-spinner loading-xs" aria-hidden="true"></span>
            {{ isLoading ? 'Memuat…' : 'Muat Ulang' }}
          </button>
        </div>
      </div>
    </header>

    <main class="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:py-10">
      <section class="mb-8">
        <span class="badge badge-outline badge-sm mb-3">Progress 2 · D1 + Drizzle CRUD</span>
        <h1 class="text-3xl font-bold tracking-tight sm:text-4xl">
          Catatan <span class="text-primary">Perkuliahan</span>
        </h1>
        <p class="mt-3 max-w-2xl text-sm leading-relaxed opacity-70 sm:text-base">
          Data catatan kini tersimpan di Cloudflare D1 melalui Drizzle ORM. Tambah, ubah, dan hapus catatan langsung
          dari halaman ini.
        </p>
      </section>

      <div v-if="errorMessage" role="alert" class="alert alert-error mb-4">
        <span>{{ errorMessage }}</span>
        <button class="btn btn-ghost btn-xs" aria-label="Tutup pesan" @click="errorMessage = ''">✕</button>
      </div>

      <div v-if="successMessage" role="status" class="alert alert-success mb-4">
        <span>{{ successMessage }}</span>
        <button class="btn btn-ghost btn-xs" aria-label="Tutup pesan" @click="successMessage = ''">✕</button>
      </div>

      <section class="grid gap-6 lg:grid-cols-5">
        <div id="form-catatan" class="card border border-base-300 bg-base-100 shadow-sm lg:col-span-2">
          <div class="card-body gap-4">
            <div>
              <h2 class="card-title text-base">
                {{ isEditing ? 'Edit Catatan' : 'Tambah Catatan' }}
              </h2>
              <p class="text-sm opacity-60">
                {{ isEditing ? 'Perbarui data catatan yang dipilih.' : 'Simpan tugas, materi, atau tautan kuliah.' }}
              </p>
            </div>

            <form class="flex flex-col gap-4" @submit.prevent="handleSubmit">
              <label class="flex w-full flex-col gap-1.5">
                <span class="text-sm font-medium">Judul</span>
                <input
                  v-model="form.judul"
                  type="text"
                  maxlength="150"
                  placeholder="Contoh: Tugas Pemrograman Web"
                  class="input w-full"
                  required
                />
              </label>

              <label class="flex w-full flex-col gap-1.5">
                <span class="text-sm font-medium">Kategori</span>
                <select v-model="form.kategori" class="select w-full">
                  <option v-for="kategori in kategoriOptions" :key="kategori" :value="kategori">
                    {{ kategori }}
                  </option>
                </select>
              </label>

              <label class="flex w-full flex-col gap-1.5">
                <span class="text-sm font-medium">Isi Catatan</span>
                <textarea
                  v-model="form.isiCatatan"
                  rows="6"
                  maxlength="5000"
                  placeholder="Tulis detail catatan di sini…"
                  class="textarea w-full resize-y"
                  required
                ></textarea>
              </label>

              <div class="flex flex-wrap gap-2">
                <button type="submit" class="btn btn-primary flex-1" :disabled="isSubmitting">
                  <span v-if="isSubmitting" class="loading loading-spinner loading-xs" aria-hidden="true"></span>
                  {{ isSubmitting ? 'Menyimpan…' : isEditing ? 'Simpan Perubahan' : 'Tambah Catatan' }}
                </button>
                <button v-if="isEditing" type="button" class="btn btn-ghost" :disabled="isSubmitting" @click="cancelEdit">
                  Batal
                </button>
              </div>
            </form>
          </div>
        </div>

        <div class="card border border-base-300 bg-base-100 shadow-sm lg:col-span-3">
          <div class="card-body gap-4">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 class="card-title text-base">Daftar Catatan</h2>
                <p class="text-sm opacity-60">Tersimpan di Cloudflare D1</p>
              </div>
              <span class="badge badge-primary badge-outline">{{ notes.length }} catatan</span>
            </div>

            <div class="flex flex-wrap gap-2">
              <span
                v-for="item in kategoriRingkasan"
                :key="item.kategori"
                class="badge badge-sm"
                :class="kategoriBadge[item.kategori]"
              >
                {{ item.kategori }}: {{ item.jumlah }}
              </span>
            </div>

            <div v-if="isLoading" class="space-y-3" aria-hidden="true">
              <div v-for="item in 3" :key="item" class="rounded-xl border border-base-300 p-4">
                <div class="skeleton mb-2 h-4 w-1/3"></div>
                <div class="skeleton mb-2 h-3 w-full"></div>
                <div class="skeleton h-3 w-2/3"></div>
              </div>
            </div>

            <div v-else-if="notes.length === 0" class="rounded-xl border border-dashed border-base-300 p-8 text-center">
              <p class="font-medium">Belum ada catatan.</p>
              <p class="mt-1 text-sm opacity-60">Tambahkan catatan pertama lewat form di samping.</p>
            </div>

            <ul v-else class="space-y-3">
              <li
                v-for="note in notes"
                :key="note.id"
                class="rounded-xl border border-base-300 bg-base-100 p-4 transition hover:border-primary/40 hover:shadow-sm"
              >
                <div class="flex flex-wrap items-start justify-between gap-2">
                  <h3 class="font-semibold leading-snug">{{ note.judul }}</h3>
                  <span class="badge badge-sm shrink-0" :class="kategoriBadge[note.kategori]">
                    {{ note.kategori }}
                  </span>
                </div>

                <p class="mt-2 whitespace-pre-line text-sm leading-relaxed opacity-75">{{ note.isiCatatan }}</p>

                <div class="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <p class="text-xs opacity-50">
                    Diperbarui {{ formatDate(note.updatedAt) }}
                  </p>
                  <div class="flex gap-1">
                    <button class="btn btn-ghost btn-xs" :disabled="deletingId === note.id" @click="startEdit(note)">
                      Edit
                    </button>
                    <button
                      class="btn btn-error btn-outline btn-xs"
                      :disabled="deletingId === note.id"
                      @click="handleDelete(note)"
                    >
                      <span
                        v-if="deletingId === note.id"
                        class="loading loading-spinner loading-xs"
                        aria-hidden="true"
                      ></span>
                      Hapus
                    </button>
                  </div>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </section>
    </main>

    <footer class="border-t border-base-300 bg-base-100">
      <div
        class="mx-auto flex w-full max-w-6xl flex-col gap-1 px-4 py-5 text-xs opacity-60 sm:flex-row sm:items-center sm:justify-between"
      >
        <p>Student Mini Notes &amp; Bookmark — Tugas Akhir Pemrograman Web</p>
        <p>Vue 3 · Hono · Cloudflare Workers · D1 · Drizzle ORM</p>
      </div>
    </footer>
  </div>
</template>
