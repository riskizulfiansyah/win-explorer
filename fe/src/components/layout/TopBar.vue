<template>
  <header
    id="top-bar"
    class="flex items-center justify-center h-11 border-b border-[#30363d] bg-[#161b22] px-4 shrink-0"
  >
    <div class="relative w-full max-w-md">
      <Search
        class="absolute left-3 top-1/2 -translate-y-1/2 text-[#8b949e]"
        :size="14"
      />
      <input
        id="search-input"
        type="text"
        placeholder="Search files, folders..."
        class="w-full h-8 pl-9 pr-16 rounded-md bg-[#0d1117] border border-[#30363d] text-sm text-[#e6edf3] placeholder-[#8b949e] outline-none focus:border-[#388bfd] transition-colors duration-150"
      />
      <span
        class="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-[#8b949e] font-medium tracking-wide pointer-events-none"
      >
        ⌘K
      </span>
    </div>
  </header>
</template>

<script setup lang="ts">
import { Search } from 'lucide-vue-next'
</script>
