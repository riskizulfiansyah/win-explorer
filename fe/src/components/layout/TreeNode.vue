<template>
  <div>
    <!-- Row -->
    <div
      :id="`tree-node-${folder.id}`"
      class="flex items-center h-7 cursor-pointer select-none group rounded-sm mx-1 px-1 transition-colors duration-100"
      :class="[
        isActive
          ? 'bg-[#1f6feb] text-white'
          : 'text-[#c9d1d9] hover:bg-[#21262d]',
      ]"
      :style="{ paddingLeft: `${depth * 12 + 4}px` }"
      @click="onClick"
    >
      <!-- Chevron -->
      <span class="w-4 h-4 flex items-center justify-center shrink-0 mr-0.5">
        <ChevronRight
          v-if="folder.hasChildren"
          :size="12"
          class="transition-transform duration-150"
          :class="{ 'rotate-90': isOpen }"
        />
      </span>

      <!-- Icon -->
      <span class="mr-1.5 shrink-0 flex items-center">
        <FolderOpen
          v-if="folder.hasChildren && isOpen"
          :size="14"
          class="text-[#e3b341]"
        />
        <FolderIcon
          v-else
          :size="14"
          class="text-[#e3b341]"
        />
      </span>

      <!-- Name -->
      <span class="text-xs truncate font-medium leading-none">{{ folder.name }}</span>
    </div>

    <!-- Children -->
    <div v-if="isOpen && children.length > 0">
      <TreeNode
        v-for="child in children"
        :key="child.id"
        :folder="child"
        :active-id="activeId"
        :depth="depth + 1"
        @select="$emit('select', $event)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import {
  ChevronRight,
  Folder as FolderIcon,
  FolderOpen,
} from 'lucide-vue-next'
import type { Folder } from '@/domain/folder/folder.entity'
import { useFolder } from '@/presentation/folder/useFolder'

const props = defineProps<{
  folder: Folder
  activeId: string
  depth: number
}>()

const emit = defineEmits<{
  select: [id: string]
}>()

const { isExpanded, toggleFolder, getChildrenOf } = useFolder()

const isOpen = computed(() => isExpanded(props.folder.id))
const children = computed(() => getChildrenOf(props.folder.id))
const isActive = computed(() => props.activeId === props.folder.id)

async function onClick() {
  emit('select', props.folder.id)
  await toggleFolder(props.folder)
}
</script>
