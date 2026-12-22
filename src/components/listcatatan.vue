<script setup lang="ts">
import type { Note } from '../lib/api'

defineProps<{
  notes: Note[]
}>()

const emit = defineEmits<{
  edit: [note: Note]
  delete: [id: number]
}>()

const formatTanggal = (isoString: string) => {
  return new Date(isoString).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}
</script>

<template>
  <div class="w-full max-w-4xl mx-auto">
    <div
      v-if="notes.length > 0"
      class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
      <div
        v-for="note in notes"
        :key="note.id"
        class="flex flex-col justify-between rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition hover:shadow-md"
        >
        <div>
          <h3 class="mb-2 text-base font-semibold text-black">
            {{ note.judul }}
          </h3>
          <p class="text-sm text-gray-600 whitespace-pre-line">
            {{ note.isi_catatan }}
          </p>
        </div>

        <div class="mt-4 flex items-center justify-between border-t border-gray-100 pt-3 text-xs text-gray-400">
          <span>{{ formatTanggal(note.updated_at) }}</span>
          <div class="flex gap-3">
            <button
              type="button"
              @click="emit('edit', note)"
              class="font-medium text-blue-600 hover:underline"
              >
              Ubah
            </button>
            <button
              type="button"
              @click="emit('delete', note.id)"
              class="font-medium text-red-600 hover:underline"
              >
              Hapus
            </button>
          </div>
        </div>
      </div>
    </div>

    <div
      v-else
      class="rounded-lg border border-dashed border-gray-300 py-12 text-center text-sm text-gray-500"
      >
      gak ada catatan yang ditemuin
    </div>
  </div>
</template>
