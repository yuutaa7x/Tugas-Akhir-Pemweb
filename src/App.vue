<script setup lang="ts">
import Navbar from './components/navbar.vue'
import Searchbox from './components/searchbox.vue'
import Listcatatan from './components/listcatatan.vue'

</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <Navbar />
    <main class="px-4 mt-6 space-y-6">
      <Searchbox />
      <Listcatatan />
    </main>
  </div>
</template>

