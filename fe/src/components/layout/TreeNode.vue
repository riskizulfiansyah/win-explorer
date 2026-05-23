<template>
  <div>
    <!-- Row -->
    <div
      :id="`tree-node-${node.id}`"
      class="flex items-center h-7 cursor-pointer select-none group rounded-sm mx-1 px-1 transition-colors duration-100"
      :class="[
        isActive
          ? 'bg-[#1f6feb] text-white'
          : 'text-[#c9d1d9] hover:bg-[#21262d]',
      ]"
      :style="{ paddingLeft: `${depth * 12 + 4}px` }"
      @click="toggle"
    >
      <!-- Chevron (only for folders) -->
      <span class="w-4 h-4 flex items-center justify-center shrink-0 mr-0.5">
        <ChevronRight
          v-if="node.type === 'folder'"
          :size="12"
          class="transition-transform duration-150"
          :class="{ 'rotate-90': isOpen }"
        />
      </span>

      <!-- Icon -->
      <span class="mr-1.5 shrink-0 flex items-center">
        <FolderOpen
          v-if="node.type === 'folder' && isOpen"
          :size="14"
          class="text-[#e3b341]"
        />
        <Folder
          v-else-if="node.type === 'folder'"
          :size="14"
          class="text-[#e3b341]"
        />
        <component
          :is="fileIcon"
          v-else
          :size="14"
          :class="isActive ? 'text-white' : fileIconColor"
        />
      </span>

      <!-- Name -->
      <span class="text-xs truncate font-medium leading-none">{{ node.name }}</span>
    </div>

    <!-- Children -->
    <div v-if="node.type === 'folder' && isOpen && node.children">
      <TreeNode
        v-for="child in node.children"
        :key="child.id"
        :node="child"
        :active-id="activeId"
        :depth="depth + 1"
        @select="$emit('select', $event)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  ChevronRight,
  Folder,
  FolderOpen,
  FileText,
  FileCode,
  FileJson,
  FileImage,
  File,
} from 'lucide-vue-next'
import type { FileNode } from './Sidebar.vue'

const props = defineProps<{
  node: FileNode
  activeId: string
  depth: number
}>()

const emit = defineEmits<{
  select: [id: string]
}>()

// Auto-expand the first two levels
const isOpen = ref(props.depth < 2)

const isActive = computed(() => props.activeId === props.node.id)

function toggle() {
  if (props.node.type === 'folder') {
    isOpen.value = !isOpen.value
  }
  emit('select', props.node.id)
}

const fileIcon = computed(() => {
  const ext = props.node.name.split('.').pop()?.toLowerCase()
  switch (ext) {
    case 'html': return FileCode
    case 'css': return FileCode
    case 'ts':
    case 'js': return FileCode
    case 'json': return FileJson
    case 'md': return FileText
    case 'png':
    case 'jpg':
    case 'svg': return FileImage
    default: return File
  }
})

const fileIconColor = computed(() => {
  const ext = props.node.name.split('.').pop()?.toLowerCase()
  switch (ext) {
    case 'html': return 'text-[#e34c26]'
    case 'css': return 'text-[#563d7c]'
    case 'ts': return 'text-[#3178c6]'
    case 'js': return 'text-[#f1e05a]'
    case 'json': return 'text-[#f1e05a]'
    case 'md': return 'text-[#8b949e]'
    default: return 'text-[#8b949e]'
  }
})
</script>
