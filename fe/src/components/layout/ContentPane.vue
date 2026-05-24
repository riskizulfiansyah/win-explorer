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
    <div id="file-list" class="flex-1 overflow-y-auto relative">
      <div v-if="isLoadingContent" class="absolute inset-0 flex items-center justify-center bg-[#1c2128]/50 z-10 text-[#8b949e]">
        Loading...
      </div>
      <FileRow
        v-for="item in currentItems"
        :key="item.id"
        :item="item"
        :selected="selectedId === item.id"
        @click="selectedId = item.id; setSelectedItem(item.id)"
        @dblclick="handleDoubleClick(item)"
      />

      <!-- Empty space clickable to deselect -->
      <div class="flex-1 min-h-24" @click="selectedId = null; setSelectedItem(null)" />
    </div>
  </main>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import FileRow from './FileRow.vue'
import { useFolder } from '@/presentation/folder/useFolder'

export interface FileItem {
  id: string
  name: string
  type: 'folder' | 'file'
  ext?: string
  url?: string
  dateModified: string
  dateCreated: string
  size?: string
}

const selectedId = ref<string | null>(null)

const { roots, getChildrenOf, getFilesOf, activeFolderId, loadingFolderIds, selectFolder, toggleFolder, isExpanded, folderMap, setSelectedItem } = useFolder()

const isLoadingContent = computed(() => {
  return loadingFolderIds.value.has(activeFolderId.value)
})

const currentItems = computed<FileItem[]>(() => {
  if (activeFolderId.value === 'this-storage') {
    return roots.value.map(folder => ({
      id: folder.id,
      name: folder.name,
      type: 'folder' as const,
      dateModified: new Date(folder.updatedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }),
      dateCreated: new Date(folder.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }),
    }))
  }

  const folders = getChildrenOf(activeFolderId.value).map(folder => ({
    id: folder.id,
    name: folder.name,
    type: 'folder' as const,
    dateModified: new Date(folder.updatedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }),
    dateCreated: new Date(folder.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }),
  }))

  const files = getFilesOf(activeFolderId.value).map(file => ({
    id: file.id,
    name: file.name,
    type: 'file' as const,
    ext: file.ext,
    url: file.url,
    dateModified: new Date(file.updatedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }),
    dateCreated: new Date(file.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }),
  }))

  return [...folders, ...files].sort(
    (a, b) => new Date(a.dateCreated).getTime() - new Date(b.dateCreated).getTime()
  )
})

async function handleDoubleClick(item: FileItem) {
  if (item.type === 'folder') {
    await selectFolder(item.id)
    const folder = folderMap.value.get(item.id)
    if (folder && folder.hasChildren && !isExpanded(item.id)) {
      await toggleFolder(folder)
    }
  } else if (item.url) {
    window.open(item.url, '_blank')
  }
}
</script>
