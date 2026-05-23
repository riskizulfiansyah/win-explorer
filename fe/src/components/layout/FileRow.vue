<template>
  <div
    :id="`file-row-${item.id}`"
    class="flex items-center h-8 px-4 cursor-pointer select-none transition-colors duration-100 group"
    :class="selected ? 'bg-[#1f6feb] text-white' : 'text-[#c9d1d9] hover:bg-[#21262d]'"
  >
    <!-- Icon -->
    <span class="mr-2 shrink-0 flex items-center">
      <FolderIcon v-if="item.type === 'folder'" :size="15" class="text-[#e3b341]" />
      <component
        :is="fileIcon"
        v-else
        :size="15"
        :class="selected ? 'text-white' : fileIconColor"
      />
    </span>

    <!-- Name -->
    <span class="flex-1 text-xs font-medium truncate">{{ item.name }}</span>

    <!-- Date Modified -->
    <span
      class="w-36 text-xs text-right shrink-0"
      :class="selected ? 'text-white/80' : 'text-[#8b949e]'"
    >
      {{ item.dateModified }}
    </span>

    <!-- Date Created -->
    <span
      class="w-36 text-xs text-right shrink-0"
      :class="selected ? 'text-white/80' : 'text-[#8b949e]'"
    >
      {{ item.dateCreated }}
    </span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import {
  FileText,
  FileCode,
  FileJson,
  FileImage,
  File, FolderIcon
} from 'lucide-vue-next';
import type { FileItem } from './ContentPane.vue';

const props = defineProps<{
  item: FileItem
  selected: boolean
}>()

const fileIcon = computed(() => {
  switch (props.item.ext) {
    case 'html':
    case 'css':
    case 'ts':
    case 'js':
      return FileCode
    case 'json':
      return FileJson
    case 'md':
      return FileText
    case 'png':
    case 'jpg':
    case 'svg':
      return FileImage
    default:
      return File
  }
})

const fileIconColor = computed(() => {
  switch (props.item.ext) {
    case 'html': return 'text-[#e34c26]'
    case 'css':  return 'text-[#563d7c]'
    case 'ts':   return 'text-[#3178c6]'
    case 'js':   return 'text-[#f1e05a]'
    case 'json': return 'text-[#f1e05a]'
    case 'md':   return 'text-[#8b949e]'
    default:     return 'text-[#8b949e]'
  }
})
</script>
