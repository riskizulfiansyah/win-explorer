import { ref, computed, type ComputedRef } from 'vue'
import type { Folder } from '@/domain/folder/folder.entity'
import type { FileItemData } from '@/domain/file/file.entity'
import { FolderRepositoryImpl } from '@/data/folder/folder.repository.impl'

const repository = new FolderRepositoryImpl()

const folderMap = ref<Map<string, Folder>>(new Map())
const fileMap = ref<Map<string, FileItemData>>(new Map())

const expandedFolders = ref<Set<string>>(new Set())

const activeFolderId = ref<string>('this-storage')
const loadingFolderIds = ref<Set<string>>(new Set())
const selectedItemId = ref<string | null>(null)

export function useFolder() {
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  const roots = computed(() => {
    return Array.from(folderMap.value.values()).filter(f => f.parentId === null)
  })

  const getChildrenOf = (parentId: string) => {
    return Array.from(folderMap.value.values()).filter(f => f.parentId === parentId)
  }

  const getFilesOf = (folderId: string) => {
    return Array.from(fileMap.value.values()).filter(f => f.folderId === folderId)
  }

  const loadRoots = async () => {
    isLoading.value = true
    error.value = null
    try {
      const response = await repository.getRoots()
      response.data.forEach(folder => {
        folderMap.value.set(folder.id, { ...folder, type: 'folder' as const })
      })
    } catch (e: unknown) {
      error.value = 'Failed to load root folders'
      if (e instanceof Error) {
        error.value = e.message
      }
    } finally {
      isLoading.value = false
    }
  }

  const loadFolderContents = async (id: string) => {
    loadingFolderIds.value.add(id)
    error.value = null
    try {
      const response = await repository.getFolderContents(id)
      response.data.forEach(item => {
        if (item.type === 'folder') {
          folderMap.value.set(item.id, {
            id: item.id,
            name: item.name,
            parentId: item.parentId,
            hasChildren: item.hasChildren,
            type: 'folder',
            createdAt: item.createdAt,
            updatedAt: item.updatedAt,
          })
        } else {
          fileMap.value.set(item.id, item)
        }
      })
    } catch (e: unknown) {
      error.value = 'Failed to load folder contents'
      if (e instanceof Error) {
        error.value = e.message
      }
    } finally {
      loadingFolderIds.value.delete(id)
    }
  }

  const loadChildren = async (parentId: string) => {
    await loadFolderContents(parentId)
  }

  const closeDescendants = (parentId: string) => {
    const children = getChildrenOf(parentId)
    children.forEach(child => {
      expandedFolders.value.delete(child.id)
      closeDescendants(child.id)
    })
  }

  const hasLoaded = (id: string) => {
    const folders = getChildrenOf(id)
    const files = getFilesOf(id)
    return folders.length > 0 || files.length > 0
  }

  const toggleFolder = async (folder: Folder) => {
    const expanded = expandedFolders.value.has(folder.id)

    if (expanded) {
      expandedFolders.value.delete(folder.id)
      closeDescendants(folder.id)
    } else {
      expandedFolders.value.add(folder.id)
      if (folder.hasChildren) {
        if (!hasLoaded(folder.id) && !loadingFolderIds.value.has(folder.id)) {
          await loadFolderContents(folder.id)
        }
      }
    }
  }

  const isExpanded = (folderId: string) => expandedFolders.value.has(folderId)

  const breadcrumb: ComputedRef<{ id: string; name: string }[]> = computed(() => {
    const segments: { id: string; name: string }[] = []
    let currentId: string | null = activeFolderId.value
    while (currentId && currentId !== 'this-storage') {
      const folder = folderMap.value.get(currentId)
      if (!folder) break
      segments.unshift({ id: folder.id, name: folder.name })
      currentId = folder.parentId ?? 'this-storage'
    }
    segments.unshift({ id: 'this-storage', name: 'This Storage' })
    return segments
  })

  const setSelectedItem = (id: string | null) => {
    selectedItemId.value = id
  }

  const selectedItem = computed(() => {
    const id = selectedItemId.value
    if (id === null) return null
    return folderMap.value.get(id) ?? fileMap.value.get(id) ?? null
  })

  const selectFolder = async (id: string) => {
    activeFolderId.value = id
    if (id !== 'this-storage') {
      if (!hasLoaded(id) && !loadingFolderIds.value.has(id)) {
        await loadFolderContents(id)
      }
    }
  }

  return {
    folderMap,
    fileMap,
    expandedFolders,
    roots,
    isLoading,
    error,
    getChildrenOf,
    getFilesOf,
    loadRoots,
    loadChildren,
    loadFolderContents,
    toggleFolder,
    isExpanded,
    activeFolderId,
    loadingFolderIds,
    selectedItemId,
    selectedItem,
    setSelectedItem,
    selectFolder,
    breadcrumb,
    hasLoaded,
  }
}
