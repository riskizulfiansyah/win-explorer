import { describe, it, expect, beforeEach, vi } from 'vitest'
import { useFolder } from '@/presentation/folder/useFolder'
import { ApiClient } from '@/data/api.client'

vi.mock('@/data/api.client', () => ({
  ApiClient: {
    get: vi.fn(),
  },
}))

function setup() {
  const composable = useFolder()
  composable.folderMap.value.clear()
  composable.expandedFolders.value.clear()
  composable.loadingFolderIds.value.clear()
  composable.activeFolderId.value = 'this-storage'
  vi.resetAllMocks()
  return composable
}

describe('useFolder', () => {
  describe('loadRoots', () => {
    it('fetches and populates root folders', async () => {
      const { loadRoots, roots } = setup()

      const mockRoots = {
        data: [
          { id: '1', name: 'Root1', parentId: null, hasChildren: true, createdAt: '', updatedAt: '' },
          { id: '2', name: 'Root2', parentId: null, hasChildren: false, createdAt: '', updatedAt: '' },
        ],
        meta: { nextCursor: null, hasMore: false },
      }
      vi.mocked(ApiClient.get).mockResolvedValueOnce(mockRoots)

      await loadRoots()

      expect(ApiClient.get).toHaveBeenCalledWith('/api/v1/folders')
      expect(roots.value).toHaveLength(2)
      expect(roots.value[0].name).toBe('Root1')
    })

    it('sets error on fetch failure', async () => {
      const { loadRoots, error, isLoading } = setup()
      vi.mocked(ApiClient.get).mockRejectedValueOnce(new Error('Network error'))

      await loadRoots()

      expect(error.value).toBe('Network error')
      expect(isLoading.value).toBe(false)
    })

    it('sets error on non-Error rejection', async () => {
      const { loadRoots, error } = setup()
      vi.mocked(ApiClient.get).mockRejectedValueOnce('unknown')

      await loadRoots()

      expect(error.value).toBe('Failed to load root folders')
    })

    it('manages isLoading state', async () => {
      const { loadRoots, isLoading } = setup()
      vi.mocked(ApiClient.get).mockResolvedValueOnce({
        data: [],
        meta: { nextCursor: null, hasMore: false },
      })

      const promise = loadRoots()
      expect(isLoading.value).toBe(true)
      await promise
      expect(isLoading.value).toBe(false)
    })
  })

  describe('loadChildren', () => {
    it('fetches and populates children folders', async () => {
      const { loadChildren, getChildrenOf, loadingFolderIds } = setup()

      const mockChildren = {
        data: [
          { id: '11', name: 'Child1', parentId: '1', hasChildren: false, createdAt: '', updatedAt: '' },
        ],
        meta: { nextCursor: null, hasMore: false },
      }
      vi.mocked(ApiClient.get).mockResolvedValueOnce(mockChildren)

      await loadChildren('1')

      expect(ApiClient.get).toHaveBeenCalledWith('/api/v1/folders/1/children')
      expect(getChildrenOf('1')).toHaveLength(1)
      expect(getChildrenOf('1')[0].name).toBe('Child1')
      expect(loadingFolderIds.value.has('1')).toBe(false)
    })

    it('sets loadingFolderIds during fetch', async () => {
      const { loadChildren, loadingFolderIds } = setup()
      vi.mocked(ApiClient.get).mockResolvedValueOnce({
        data: [],
        meta: { nextCursor: null, hasMore: false },
      })

      expect(loadingFolderIds.value.has('1')).toBe(false)
      const promise = loadChildren('1')
      expect(loadingFolderIds.value.has('1')).toBe(true)
      await promise
      expect(loadingFolderIds.value.has('1')).toBe(false)
    })

    it('sets error on fetch failure', async () => {
      const { loadChildren, error } = setup()
      vi.mocked(ApiClient.get).mockRejectedValueOnce(new Error('Timeout'))

      await loadChildren('1')

      expect(error.value).toBe('Timeout')
    })

    it('sets generic error on non-Error rejection in loadChildren', async () => {
      const { loadChildren, error } = setup()
      vi.mocked(ApiClient.get).mockRejectedValueOnce('string error')

      await loadChildren('1')

      expect(error.value).toBe('Failed to load children folders')
    })
  })

  describe('toggleFolder', () => {
    it('expands a folder and fetches children when opened for the first time', async () => {
      const { toggleFolder, expandedFolders, getChildrenOf, folderMap } = setup()
      const rootFolder = { id: '1', name: 'Root1', parentId: null, hasChildren: true, createdAt: '', updatedAt: '' }
      folderMap.value.set('1', rootFolder)

      const mockChildren = {
        data: [{ id: '11', name: 'Child1', parentId: '1', hasChildren: false, createdAt: '', updatedAt: '' }],
        meta: { nextCursor: null, hasMore: false },
      }
      vi.mocked(ApiClient.get).mockResolvedValueOnce(mockChildren)

      await toggleFolder(rootFolder)

      expect(ApiClient.get).toHaveBeenCalledWith('/api/v1/folders/1/children')
      expect(expandedFolders.value.has('1')).toBe(true)
      expect(getChildrenOf('1')).toHaveLength(1)
      expect(getChildrenOf('1')[0].name).toBe('Child1')
    })

    it('collapses a folder and recursively closes descendants', async () => {
      const { toggleFolder, expandedFolders, folderMap } = setup()
      const rootFolder = { id: '1', name: 'Root1', parentId: null, hasChildren: true, createdAt: '', updatedAt: '' }
      const childFolder = { id: '11', name: 'Child1', parentId: '1', hasChildren: true, createdAt: '', updatedAt: '' }
      const grandchildFolder = { id: '111', name: 'GrandChild1', parentId: '11', hasChildren: false, createdAt: '', updatedAt: '' }

      folderMap.value.set('1', rootFolder)
      folderMap.value.set('11', childFolder)
      folderMap.value.set('111', grandchildFolder)
      expandedFolders.value.add('1')
      expandedFolders.value.add('11')

      await toggleFolder(rootFolder)

      expect(expandedFolders.value.has('1')).toBe(false)
      expect(expandedFolders.value.has('11')).toBe(false)
    })

    it('does not fetch children when folder has no children', async () => {
      const { toggleFolder, expandedFolders } = setup()
      const folder = { id: '1', name: 'Leaf', parentId: null, hasChildren: false, createdAt: '', updatedAt: '' }

      await toggleFolder(folder)

      expect(ApiClient.get).not.toHaveBeenCalled()
      expect(expandedFolders.value.has('1')).toBe(true)
    })

    it('does not fetch children if already loaded', async () => {
      const { toggleFolder, folderMap, getChildrenOf } = setup()
      const folder = { id: '1', name: 'Root', parentId: null, hasChildren: true, createdAt: '', updatedAt: '' }
      const child = { id: '11', name: 'Child', parentId: '1', hasChildren: false, createdAt: '', updatedAt: '' }
      folderMap.value.set('1', folder)
      folderMap.value.set('11', child)

      await toggleFolder(folder)

      expect(ApiClient.get).not.toHaveBeenCalled()
      expect(getChildrenOf('1')).toHaveLength(1)
    })
  })

  describe('selectFolder', () => {
    it('selects this-storage without fetching', async () => {
      const { selectFolder, activeFolderId } = setup()

      await selectFolder('this-storage')

      expect(activeFolderId.value).toBe('this-storage')
      expect(ApiClient.get).not.toHaveBeenCalled()
    })

    it('selects a folder without children', async () => {
      const { selectFolder, activeFolderId, folderMap } = setup()
      const folder = { id: '1', name: 'File', parentId: null, hasChildren: false, createdAt: '', updatedAt: '' }
      folderMap.value.set('1', folder)

      await selectFolder('1')

      expect(activeFolderId.value).toBe('1')
      expect(ApiClient.get).not.toHaveBeenCalled()
    })

    it('fetches children when selecting a folder with unloaded children', async () => {
      const { selectFolder, activeFolderId, folderMap, getChildrenOf } = setup()
      const folder = { id: '1', name: 'Root', parentId: null, hasChildren: true, createdAt: '', updatedAt: '' }
      folderMap.value.set('1', folder)

      const mockChildren = {
        data: [{ id: '11', name: 'Child', parentId: '1', hasChildren: false, createdAt: '', updatedAt: '' }],
        meta: { nextCursor: null, hasMore: false },
      }
      vi.mocked(ApiClient.get).mockResolvedValueOnce(mockChildren)

      await selectFolder('1')

      expect(activeFolderId.value).toBe('1')
      expect(ApiClient.get).toHaveBeenCalledWith('/api/v1/folders/1/children')
      expect(getChildrenOf('1')).toHaveLength(1)
    })

    it('does not fetch if children are already loaded', async () => {
      const { selectFolder, folderMap } = setup()
      const folder = { id: '1', name: 'Root', parentId: null, hasChildren: true, createdAt: '', updatedAt: '' }
      const child = { id: '11', name: 'Child', parentId: '1', hasChildren: false, createdAt: '', updatedAt: '' }
      folderMap.value.set('1', folder)
      folderMap.value.set('11', child)

      await selectFolder('1')

      expect(ApiClient.get).not.toHaveBeenCalled()
    })
  })

  describe('breadcrumb', () => {
    it('returns only This Storage at root', () => {
      const { breadcrumb } = setup()
      expect(breadcrumb.value).toEqual([{ id: 'this-storage', name: 'This Storage' }])
    })

    it('breaks cleanly when folder is missing from map', () => {
      const composable = useFolder()
      composable.activeFolderId.value = 'nonexistent'
      composable.folderMap.value = new Map()
      expect(composable.breadcrumb.value).toEqual([{ id: 'this-storage', name: 'This Storage' }])
    })

    it('builds trail for nested folder', () => {
      const { breadcrumb, folderMap } = setup()
      folderMap.value.set('1', { id: '1', name: 'Root', parentId: null, hasChildren: true, createdAt: '', updatedAt: '' })
      folderMap.value.set('2', { id: '2', name: 'Child', parentId: '1', hasChildren: true, createdAt: '', updatedAt: '' })
      folderMap.value.set('3', { id: '3', name: 'Grandchild', parentId: '2', hasChildren: false, createdAt: '', updatedAt: '' })

      const composable = useFolder()
      composable.activeFolderId.value = '3'
      composable.folderMap.value = folderMap.value

      expect(composable.breadcrumb.value).toEqual([
        { id: 'this-storage', name: 'This Storage' },
        { id: '1', name: 'Root' },
        { id: '2', name: 'Child' },
        { id: '3', name: 'Grandchild' },
      ])
    })
  })

  describe('isExpanded', () => {
    it('returns true when folder is expanded', () => {
      const { isExpanded, expandedFolders } = setup()
      expandedFolders.value.add('1')
      expect(isExpanded('1')).toBe(true)
    })

    it('returns false when folder is not expanded', () => {
      const { isExpanded } = setup()
      expect(isExpanded('1')).toBe(false)
    })
  })

  describe('error state', () => {
    it('clears error before loading', async () => {
      const { loadRoots, error } = setup()
      error.value = 'Previous error'
      vi.mocked(ApiClient.get).mockResolvedValueOnce({
        data: [],
        meta: { nextCursor: null, hasMore: false },
      })

      await loadRoots()

      expect(error.value).toBeNull()
    })
  })
})
