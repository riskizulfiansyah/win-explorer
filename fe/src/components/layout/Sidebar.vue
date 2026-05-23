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
      <TreeNode
        v-for="node in tree"
        :key="node.id"
        :node="node"
        :active-id="activeId"
        :depth="0"
        @select="activeId = $event"
      />
    </nav>
  </aside>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import TreeNode from './TreeNode.vue'

export interface FileNode {
  id: string
  name: string
  type: 'folder' | 'file'
  children?: FileNode[]
}

const activeId = ref<string>('q3-index')

const tree = ref<FileNode[]>([
  {
    id: 'root',
    name: 'Root',
    type: 'folder',
    children: [
      {
        id: 'drives',
        name: 'Drives',
        type: 'folder',
        children: [
          { id: 'drive-c', name: 'C:', type: 'folder' },
          { id: 'drive-d', name: 'D:', type: 'folder' },
        ],
      },
      {
        id: 'projects',
        name: 'Projects',
        type: 'folder',
        children: [
          { id: 'q1', name: 'Q1_Roadmap', type: 'folder' },
          { id: 'q2', name: 'Q2_Roadmap', type: 'folder' },
          {
            id: 'q3',
            name: 'Q3_Roadmap',
            type: 'folder',
            children: [
              { id: 'q3-src', name: 'src', type: 'folder' },
              { id: 'q3-assets', name: 'assets', type: 'folder' },
              { id: 'q3-index', name: 'index.html', type: 'file' },
            ],
          },
          { id: 'q4', name: 'Q4_Roadmap', type: 'folder' },
        ],
      },
    ],
  },
])
</script>
