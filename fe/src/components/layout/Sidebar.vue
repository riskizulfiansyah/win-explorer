<template>
  <aside
    id="sidebar"
    class="w-48 shrink-0 bg-[#161b22] border-r border-[#30363d] flex flex-col overflow-hidden"
  >
    <!-- Section label -->
    <div class="px-4 pt-3 pb-1">
      <span class="text-[10px] font-semibold tracking-widest text-[#8b949e] uppercase select-none">
        Explorer
      </span>
    </div>

    <!-- Tree -->
    <nav id="sidebar-tree" class="flex-1 overflow-y-auto py-1">
      
      <!-- Static Root: This Storage -->
      <div
        id="tree-node-this-storage"
        class="flex items-center h-7 cursor-pointer select-none group rounded-sm mx-1 px-1 transition-colors duration-100"
        :class="[
          activeId === 'this-storage'
            ? 'bg-[#1f6feb] text-white'
            : 'text-[#c9d1d9] hover:bg-[#21262d]',
        ]"
        :style="{ paddingLeft: `4px` }"
        @click="toggleThisStorage"
      >
        <span class="w-4 h-4 flex items-center justify-center shrink-0 mr-0.5">
          <ChevronRight
            :size="12"
            class="transition-transform duration-150"
            :class="{ 'rotate-90': isThisStorageOpen }"
          />
        </span>

        <span class="mr-1.5 shrink-0 flex items-center">
          <HardDrive
            :size="14"
            class="text-[#8b949e]"
          />
        </span>

        <span class="text-xs truncate font-medium leading-none">This Storage</span>
      </div>

      <!-- Root Folders -->
      <div v-if="isThisStorageOpen">
        <div v-if="isLoading && roots.length === 0" class="px-6 py-1 text-xs text-[#8b949e]">
          Loading...
        </div>
        <TreeNode
          v-for="folder in roots"
          :key="folder.id"
          :folder="folder"
          :active-id="activeId"
          :depth="1"
          @select="activeId = $event"
        />
      </div>

    </nav>
  </aside>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import TreeNode from './TreeNode.vue'
import { useFolder } from '@/presentation/folder/useFolder'
import { ChevronRight, HardDrive } from 'lucide-vue-next'

const activeId = ref<string>('this-storage')
const isThisStorageOpen = ref<boolean>(true)

const { roots, loadRoots, isLoading, expandedFolders } = useFolder()

function toggleThisStorage() {
  activeId.value = 'this-storage'
  isThisStorageOpen.value = !isThisStorageOpen.value
  
  if (!isThisStorageOpen.value) {
    expandedFolders.value.clear()
  }
}

onMounted(() => {
  loadRoots()
})
</script>
