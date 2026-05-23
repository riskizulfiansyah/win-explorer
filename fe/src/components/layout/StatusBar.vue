<template>
  <footer
    id="status-bar"
    class="flex items-center justify-between h-7 px-4 border-t border-[#30363d] bg-[#161b22] shrink-0"
  >
    <!-- Breadcrumb -->
    <nav id="status-breadcrumb" class="flex items-center gap-1 text-[11px] text-[#8b949e]">
      <span
        v-for="(crumb, i) in breadcrumb"
        :key="crumb.id"
        class="flex items-center gap-1"
      >
        <span
          class="hover:text-[#e6edf3] cursor-pointer transition-colors duration-100"
          :class="{ 'text-[#e6edf3]': i === breadcrumb.length - 1 }"
        >
          {{ crumb.name }}
        </span>
        <ChevronRight
          v-if="i < breadcrumb.length - 1"
          :size="10"
          class="text-[#484f58]"
        />
      </span>
    </nav>

    <!-- Right info -->
    <div class="flex items-center gap-3 text-[11px] text-[#8b949e]">
      <span id="status-file-type">HTML Document</span>
      <!-- <span class="text-[#484f58]">•</span> -->
      <!-- <span id="status-file-size">12.4 KB</span> -->
      <span class="text-[#484f58]">•</span>
      <span
        id="status-read-only"
        class="px-1.5 py-px rounded text-[10px] font-medium bg-[#21262d] text-[#8b949e] border border-[#30363d]"
      >
        Read-only
      </span>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { ChevronRight } from 'lucide-vue-next'
import { useFolder } from '@/presentation/folder/useFolder'

const { breadcrumb } = useFolder()
</script>
