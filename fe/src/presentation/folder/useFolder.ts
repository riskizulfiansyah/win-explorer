import { ref, computed } from 'vue'
import type { Folder } from '@/domain/folder/folder.entity'
import { FolderRepositoryImpl } from '@/data/folder/folder.repository.impl'

const repository = new FolderRepositoryImpl()

// Store all folders in a map by ID for easy access and updates
const folderMap = ref<Map<string, Folder>>(new Map())

// Track expanded folders
const expandedFolders = ref<Set<string>>(new Set())

export function useFolder() {
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  const roots = computed(() => {
    return Array.from(folderMap.value.values()).filter(f => f.parentId === null)
  })

  const getChildrenOf = (parentId: string) => {
    return Array.from(folderMap.value.values()).filter(f => f.parentId === parentId)
  }

  const loadRoots = async () => {
    isLoading.value = true
    error.value = null
    try {
      const response = await repository.getRoots()
      response.data.forEach(folder => {
        folderMap.value.set(folder.id, folder)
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

  const loadChildren = async (parentId: string) => {
    isLoading.value = true
    error.value = null
    try {
      const response = await repository.getChildren(parentId)
      response.data.forEach(folder => {
        folderMap.value.set(folder.id, folder)
      })
    } catch (e: unknown) {
      error.value = 'Failed to load children folders'
      if (e instanceof Error) {
        error.value = e.message
      }
    } finally {
      isLoading.value = false
    }
  }

  const closeDescendants = (parentId: string) => {
    const children = getChildrenOf(parentId)
    children.forEach(child => {
      expandedFolders.value.delete(child.id)
      closeDescendants(child.id) // Recursively close
    })
  }

  const toggleFolder = async (folder: Folder) => {
    const expanded = expandedFolders.value.has(folder.id)

    if (expanded) {
      // Closing folder
      expandedFolders.value.delete(folder.id)
      closeDescendants(folder.id)
    } else {
      // Expanding folder
      expandedFolders.value.add(folder.id)
      if (folder.hasChildren) {
        // Only fetch if not already fetched
        const currentChildren = getChildrenOf(folder.id)
        if (currentChildren.length === 0) {
          await loadChildren(folder.id)
        }
      }
    }
  }

  const isExpanded = (folderId: string) => expandedFolders.value.has(folderId)

  return {
    folderMap,
    expandedFolders,
    roots,
    isLoading,
    error,
    getChildrenOf,
    loadRoots,
    loadChildren,
    toggleFolder,
    isExpanded,
  }
}
