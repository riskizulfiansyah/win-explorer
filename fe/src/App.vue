<template>
  <div id="app-shell" class="flex flex-col h-screen overflow-hidden bg-[#0d1117]">
    <TopBar />

    <div class="flex flex-1 overflow-hidden">
      <Sidebar />
      <ContentPane />
    </div>

    <StatusBar />
  </div>
</template>

<script setup lang="ts">
import TopBar from '@/components/layout/TopBar.vue'
import Sidebar from '@/components/layout/Sidebar.vue'
import ContentPane from '@/components/layout/ContentPane.vue'
import StatusBar from '@/components/layout/StatusBar.vue'
</script>
