<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { fetchNotes, fetchTesting, type ApiResponse, type Kategori, type Note, type TestingPayload } from './services/api'

const isLoading = ref(true)
const errorMessage = ref('')
const testing = ref<ApiResponse<TestingPayload> | null>(null)
const notes = ref<Note[]>([])

const kategoriBadge: Record<Kategori, string> = {
  Tugas: 'badge-error',
  Materi: 'badge-info',
  Zoom: 'badge-warning',
  Umum: 'badge-ghost',
}

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

function formatDate(value: string): string {
  return dateFormatter.format(new Date(value))
}

async function loadData(): Promise<void> {
  isLoading.value = true
  errorMessage.value = ''

  try {
    const [testingResult, notesResult] = await Promise.all([fetchTesting(), fetchNotes()])
    testing.value = testingResult
    notes.value = notesResult.data
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Terjadi kesalahan yang tidak diketahui.'
  } finally {
    isLoading.value = false
  }
}

onMounted(loadData)
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <header class="border-b border-base-300 bg-base-100/90 backdrop-blur">
      <div class="navbar mx-auto w-full max-w-5xl px-4 py-2">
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
        <button class="btn btn-sm btn-outline" :disabled="isLoading" @click="loadData">
          <span v-if="isLoading" class="loading loading-spinner loading-xs" aria-hidden="true"></span>
          {{ isLoading ? 'Memuat…' : 'Muat Ulang' }}
        </button>
      </div>
    </header>

    <main class="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:py-12">
      <section class="mb-8">
        <span class="badge badge-outline badge-sm mb-3">Progress 1 · Fullstack Setup</span>
        <h1 class="text-3xl font-bold tracking-tight sm:text-4xl">
          Student Mini Notes <span class="text-primary">&amp;</span> Bookmark
        </h1>
        <p class="mt-3 max-w-2xl text-sm leading-relaxed opacity-70 sm:text-base">
          Vue 3 sebagai frontend, Hono di Cloudflare Workers sebagai backend, dengan integrasi awal endpoint
          <code class="mx-1 rounded bg-base-100 px-1.5 py-0.5 font-mono text-xs text-primary">/api/testing</code>
          dan
          <code class="mx-1 rounded bg-base-100 px-1.5 py-0.5 font-mono text-xs text-primary">/api/notes</code>.
        </p>
      </section>

      <div v-if="errorMessage" role="alert" class="alert alert-error mb-6">
        <span>{{ errorMessage }}</span>
        <button class="btn btn-sm" @click="loadData">Coba Lagi</button>
      </div>

      <section class="grid gap-6 lg:grid-cols-5">
        <div class="card border border-base-300 bg-base-100 shadow-sm lg:col-span-2">
          <div class="card-body gap-4">
            <div class="flex items-start justify-between gap-3">
              <div>
                <h2 class="card-title text-base">Status Integrasi API</h2>
                <p class="text-sm opacity-60">Uji koneksi ke endpoint /api/testing</p>
              </div>
              <span
                class="badge"
                :class="isLoading ? 'badge-ghost' : testing ? 'badge-success' : 'badge-error'"
              >
                {{ isLoading ? 'Memeriksa' : testing ? 'Terhubung' : 'Gagal' }}
              </span>
            </div>

            <div v-if="isLoading" class="space-y-2" aria-hidden="true">
              <div class="skeleton h-3 w-2/3"></div>
              <div class="skeleton h-3 w-1/2"></div>
              <div class="skeleton h-3 w-3/4"></div>
            </div>

            <div v-else-if="testing" class="rounded-xl bg-base-200 p-4 text-sm">
              <p class="font-medium text-success">{{ testing.message }}</p>
              <dl class="mt-3 space-y-2 text-xs">
                <div class="flex items-center justify-between gap-3">
                  <dt class="opacity-60">Status</dt>
                  <dd class="font-mono">{{ testing.data.status }}</dd>
                </div>
                <div class="flex items-center justify-between gap-3">
                  <dt class="opacity-60">Runtime</dt>
                  <dd class="font-mono">{{ testing.data.runtime }}</dd>
                </div>
                <div class="flex items-center justify-between gap-3">
                  <dt class="opacity-60">Waktu server</dt>
                  <dd class="font-mono">{{ formatDate(testing.data.timestamp) }}</dd>
                </div>
              </dl>
            </div>

            <p v-else class="text-sm opacity-60">Data status belum tersedia.</p>
          </div>
        </div>

        <div class="card border border-base-300 bg-base-100 shadow-sm lg:col-span-3">
          <div class="card-body gap-4">
            <div class="flex items-center justify-between gap-3">
              <div>
                <h2 class="card-title text-base">Catatan Dummy</h2>
                <p class="text-sm opacity-60">Data awal dari endpoint /api/notes</p>
              </div>
              <span class="badge badge-primary badge-outline">{{ notes.length }} catatan</span>
            </div>

            <div v-if="isLoading" class="space-y-3" aria-hidden="true">
              <div v-for="item in 3" :key="item" class="rounded-xl border border-base-300 p-4">
                <div class="skeleton mb-2 h-4 w-1/3"></div>
                <div class="skeleton h-3 w-full"></div>
              </div>
            </div>

            <p v-else-if="notes.length === 0" class="rounded-xl bg-base-200 p-4 text-sm opacity-60">
              Belum ada catatan dummy untuk ditampilkan.
            </p>

            <ul v-else class="space-y-3">
              <li
                v-for="note in notes"
                :key="note.id"
                class="rounded-xl border border-base-300 bg-base-100 p-4 transition hover:border-primary/40 hover:shadow-sm"
              >
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <h3 class="font-semibold">{{ note.judul }}</h3>
                  <span class="badge badge-sm" :class="kategoriBadge[note.kategori]">{{ note.kategori }}</span>
                </div>
                <p class="mt-2 text-sm leading-relaxed opacity-75">{{ note.isiCatatan }}</p>
                <p class="mt-3 text-xs opacity-50">{{ formatDate(note.createdAt) }}</p>
              </li>
            </ul>
          </div>
        </div>
      </section>
    </main>

    <footer class="border-t border-base-300 bg-base-100">
      <div class="mx-auto flex w-full max-w-5xl flex-col gap-1 px-4 py-5 text-xs opacity-60 sm:flex-row sm:items-center sm:justify-between">
        <p>Student Mini Notes &amp; Bookmark — Tugas Akhir Pemrograman Web</p>
        <p>Vue 3 · Hono · Cloudflare Workers</p>
      </div>
    </footer>
  </div>
</template>
