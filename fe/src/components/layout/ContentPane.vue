<template>
  <main id="content-pane" class="flex-1 flex flex-col overflow-hidden bg-[#1c2128]">
    <!-- Column Headers -->
    <div
      id="column-headers"
      class="flex items-center h-8 border-b border-[#30363d] bg-[#161b22] px-4 shrink-0"
    >
      <div class="flex-1 text-[11px] font-semibold text-[#8b949e] uppercase tracking-wider">
        Name
      </div>
      <div class="w-36 text-[11px] font-semibold text-[#8b949e] uppercase tracking-wider text-right">
        Date Modified
      </div>
      <div class="w-36 text-[11px] font-semibold text-[#8b949e] uppercase tracking-wider text-right">
        Date Created
      </div>
    </div>

    <!-- File List -->
    <div id="file-list" class="flex-1 overflow-y-auto">
      <FileRow
        v-for="item in files"
        :key="item.id"
        :item="item"
        :selected="selectedId === item.id"
        @click="selectedId = item.id"
      />

      <!-- Empty space clickable to deselect -->
      <div class="flex-1 min-h-24" @click="selectedId = null" />
    </div>
  </main>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import FileRow from './FileRow.vue'

export interface FileItem {
  id: string
  name: string
  type: 'folder' | 'file'
  ext?: string
  dateModified: string
  dateCreated: string
  size?: string
}

const selectedId = ref<string | null>('file-index')

const files = ref<FileItem[]>([
  { id: 'folder-src',     name: 'src',          type: 'folder', dateModified: 'Oct 24, 2023', dateCreated: 'Oct 10, 2023' },
  { id: 'folder-assets',  name: 'assets',        type: 'folder', dateModified: 'Oct 20, 2023', dateCreated: 'Oct 10, 2023' },
  { id: 'file-appjs',     name: 'app.js',        type: 'file',   ext: 'js',   dateModified: 'Oct 23, 2023', dateCreated: 'Oct 11, 2023', size: '45.1 KB' },
  { id: 'file-index',     name: 'index.html',    type: 'file',   ext: 'html', dateModified: 'Oct 24, 2023', dateCreated: 'Oct 11, 2023', size: '12.4 KB' },
  { id: 'file-styles',    name: 'styles.css',    type: 'file',   ext: 'css',  dateModified: 'Oct 22, 2023', dateCreated: 'Oct 11, 2023', size: '8.2 KB'  },
  { id: 'file-readme',    name: 'README.md',     type: 'file',   ext: 'md',   dateModified: 'Oct 19, 2023', dateCreated: 'Oct 10, 2023', size: '2.1 KB'  },
  { id: 'file-pkgjson',   name: 'package.json',  type: 'file',   ext: 'json', dateModified: 'Oct 18, 2023', dateCreated: 'Oct 10, 2023', size: '1.5 KB'  },
])
</script>
