<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import Navbar from './components/navbar.vue'
import Searchbox from './components/searchbox.vue'
import Listcatatan from './components/listcatatan.vue'
import { getNotes, deleteNote, type Note } from './lib/api'

const keyword = ref('')
const daftarCatatan = ref<Note[]>([])
const loading = ref(false)

const loadNotes = async (query = '') => {
  loading.value = true
  try {
    daftarCatatan.value = await getNotes(query)
  } catch (err) {
    console.error('Gagal memuat catatan:', err)
  } finally {
    loading.value = false
  }
}

let timer: ReturnType<typeof setTimeout>
watch(keyword, (val) => {
  clearTimeout(timer)
  timer = setTimeout(() => {
    loadNotes(val)
  }, 300)
})

const handleDelete = async (id: number) => {
  if (!confirm('Hapus catatan ini?')) return
  try {
    await deleteNote(id)
    await loadNotes(keyword.value)
  } catch (err) {
    console.error('Gagal menghapus catatan:', err)
  }
}

const handleEdit = (note: Note) => {
  console.log('Edit catatan:', note)

}

onMounted(() => {
  loadNotes()
})
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <Navbar />

    <main class="px-4 mt-6 space-y-6">
      <Searchbox v-model="keyword" placeholder="Cari catatan..." />

      <p v-if="loading" class="text-center text-sm text-gray-400">
        Memuat catatan...
      </p>

      <Listcatatan
        v-else
        :notes="daftarCatatan"
        @edit="handleEdit"
        @delete="handleDelete"
        />
    </main>
  </div>
</template>
