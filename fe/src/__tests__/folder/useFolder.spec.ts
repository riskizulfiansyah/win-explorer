import { describe, it, expect, beforeEach, vi } from 'vitest'
import { useFolder } from '@/presentation/folder/useFolder'
import { ApiClient } from '@/data/api.client'

vi.mock('@/data/api.client', () => ({
  ApiClient: {
    get: vi.fn(),
  },
}))

function folder(id: string, name: string, parentId: string | null, hasChildren = false) {
  return { id, name, parentId, hasChildren, type: 'folder' as const, createdAt: '', updatedAt: '' }
}

const rootFolder = folder('1', 'Root', null, true)
const childFolder = folder('11', 'Child', '1', false)

const mockFolderContents = {
  folder: rootFolder,
  data: [
    { id: '11', name: 'Child', parentId: '1', type: 'folder', hasChildren: false, createdAt: '', updatedAt: '' },
    { id: 'f1', name: 'readme.md', folderId: '1', type: 'file', ext: 'md', mimeType: 'text/markdown', size: 1, url: 'http://minio/readme.md', createdAt: '', updatedAt: '' },
  ],
  meta: { nextCursor: null, hasMore: false },
}

const fileEntity = {
  id: 'f1',
  name: 'readme.md',
  folderId: '1',
  type: 'file' as const,
  ext: 'md',
  mimeType: 'text/markdown',
  size: 1,
  url: 'http://minio/readme.md',
  createdAt: '',
  updatedAt: '',
}

function setup() {
  const composable = useFolder()
  composable.folderMap.value.clear()
  composable.fileMap.value.clear()
  composable.expandedFolders.value.clear()
  composable.loadingFolderIds.value.clear()
  composable.activeFolderId.value = 'this-storage'
  composable.selectedItemId.value = null
  vi.resetAllMocks()
  return composable
}

describe('useFolder', () => {
  describe('loadRoots', () => {
    it('fetches and populates root folders', async () => {
      const { loadRoots, roots } = setup()

      const mockRoots = {
        data: [folder('1', 'Root1', null, true), folder('2', 'Root2', null, false)],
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

    it('sets generic error on non-Error rejection', async () => {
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

  describe('loadFolderContents', () => {
    it('fetches and populates folders and files', async () => {
      const { loadFolderContents, getChildrenOf, getFilesOf, loadingFolderIds } = setup()
      vi.mocked(ApiClient.get).mockResolvedValueOnce(mockFolderContents)

      await loadFolderContents('1')

      expect(ApiClient.get).toHaveBeenCalledWith('/api/v1/folders/1')
      expect(getChildrenOf('1')).toHaveLength(1)
      expect(getChildrenOf('1')[0].name).toBe('Child')
      expect(getFilesOf('1')).toHaveLength(1)
      expect(getFilesOf('1')[0].name).toBe('readme.md')
      expect(loadingFolderIds.value.has('1')).toBe(false)
    })

    it('sets loadingFolderIds during fetch', async () => {
      const { loadFolderContents, loadingFolderIds } = setup()
      vi.mocked(ApiClient.get).mockResolvedValueOnce(mockFolderContents)

      expect(loadingFolderIds.value.has('1')).toBe(false)
      const promise = loadFolderContents('1')
      expect(loadingFolderIds.value.has('1')).toBe(true)
      await promise
      expect(loadingFolderIds.value.has('1')).toBe(false)
    })

    it('sets error on fetch failure', async () => {
      const { loadFolderContents, error } = setup()
      vi.mocked(ApiClient.get).mockRejectedValueOnce(new Error('Timeout'))

      await loadFolderContents('1')

      expect(error.value).toBe('Timeout')
    })

    it('sets generic error on non-Error rejection', async () => {
      const { loadFolderContents, error } = setup()
      vi.mocked(ApiClient.get).mockRejectedValueOnce('string error')

      await loadFolderContents('1')

      expect(error.value).toBe('Failed to load folder contents')
    })
  })

  describe('loadChildren', () => {
    it('delegates to loadFolderContents', async () => {
      const { loadChildren, getChildrenOf, getFilesOf } = setup()
      vi.mocked(ApiClient.get).mockResolvedValueOnce(mockFolderContents)

      await loadChildren('1')

      expect(ApiClient.get).toHaveBeenCalledWith('/api/v1/folders/1')
      expect(getChildrenOf('1')).toHaveLength(1)
      expect(getFilesOf('1')).toHaveLength(1)
    })
  })

  describe('toggleFolder', () => {
    it('expands a folder and fetches contents when opened for the first time', async () => {
      const { toggleFolder, expandedFolders, getChildrenOf, getFilesOf, folderMap } = setup()
      folderMap.value.set('1', rootFolder)

      vi.mocked(ApiClient.get).mockResolvedValueOnce(mockFolderContents)

      await toggleFolder(rootFolder)

      expect(ApiClient.get).toHaveBeenCalledWith('/api/v1/folders/1')
      expect(expandedFolders.value.has('1')).toBe(true)
      expect(getChildrenOf('1')).toHaveLength(1)
      expect(getChildrenOf('1')[0].name).toBe('Child')
      expect(getFilesOf('1')).toHaveLength(1)
      expect(getFilesOf('1')[0].name).toBe('readme.md')
    })

    it('collapses a folder and recursively closes descendants', async () => {
      const { toggleFolder, expandedFolders, folderMap } = setup()
      folderMap.value.set('1', rootFolder)
      folderMap.value.set('11', childFolder)
      expandedFolders.value.add('1')
      expandedFolders.value.add('11')

      await toggleFolder(rootFolder)

      expect(expandedFolders.value.has('1')).toBe(false)
      expect(expandedFolders.value.has('11')).toBe(false)
    })

    it('does not fetch when folder has no children', async () => {
      const { toggleFolder, expandedFolders } = setup()
      const leaf = folder('1', 'Leaf', null, false)

      await toggleFolder(leaf)

      expect(ApiClient.get).not.toHaveBeenCalled()
      expect(expandedFolders.value.has('1')).toBe(true)
    })

    it('does not fetch if already loaded', async () => {
      const { toggleFolder, folderMap, getChildrenOf } = setup()
      folderMap.value.set('1', rootFolder)
      folderMap.value.set('11', childFolder)

      await toggleFolder(rootFolder)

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

    it('selects a folder and fetches contents even without sub-folders', async () => {
      const { selectFolder, activeFolderId, folderMap } = setup()
      const leaf = folder('1', 'File', null, false)
      folderMap.value.set('1', leaf)

      vi.mocked(ApiClient.get).mockResolvedValueOnce({
        folder: leaf,
        data: [],
        meta: { nextCursor: null, hasMore: false },
      })

      await selectFolder('1')

      expect(activeFolderId.value).toBe('1')
      expect(ApiClient.get).toHaveBeenCalledWith('/api/v1/folders/1')
    })

    it('fetches contents when selecting a folder with unloaded children', async () => {
      const { selectFolder, activeFolderId, folderMap, getChildrenOf, getFilesOf } = setup()
      folderMap.value.set('1', rootFolder)

      vi.mocked(ApiClient.get).mockResolvedValueOnce(mockFolderContents)

      await selectFolder('1')

      expect(activeFolderId.value).toBe('1')
      expect(ApiClient.get).toHaveBeenCalledWith('/api/v1/folders/1')
      expect(getChildrenOf('1')).toHaveLength(1)
      expect(getFilesOf('1')).toHaveLength(1)
    })

    it('does not fetch if already loaded', async () => {
      const { selectFolder, folderMap, getChildrenOf } = setup()
      folderMap.value.set('1', rootFolder)
      folderMap.value.set('11', childFolder)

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
      folderMap.value.set('1', folder('1', 'Root', null, true))
      folderMap.value.set('2', folder('2', 'Child', '1', true))
      folderMap.value.set('3', folder('3', 'Grandchild', '2', false))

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

  describe('selectedItem', () => {
    it('starts as null', () => {
      const { selectedItem } = setup()
      expect(selectedItem.value).toBeNull()
    })

    it('setSelectedItem sets the id', () => {
      const { selectedItemId, selectedItem, setSelectedItem } = setup()
      setSelectedItem('foo')
      expect(selectedItemId.value).toBe('foo')
    })

    it('setSelectedItem(null) clears it', () => {
      const { selectedItemId, setSelectedItem } = setup()
      setSelectedItem('foo')
      setSelectedItem(null)
      expect(selectedItemId.value).toBeNull()
    })

    it('returns the folder from folderMap', () => {
      const { selectedItem, setSelectedItem, folderMap } = setup()
      const f = folder('1', 'Docs', null, true)
      folderMap.value.set('1', f)
      setSelectedItem('1')
      expect(selectedItem.value).toEqual(f)
    })

    it('returns the file from fileMap', () => {
      const { selectedItem, setSelectedItem, fileMap } = setup()
      fileMap.value.set('f1', fileEntity)
      setSelectedItem('f1')
      expect(selectedItem.value).toEqual(fileEntity)
    })

    it('returns null when id is not in either map', () => {
      const { selectedItem, setSelectedItem } = setup()
      setSelectedItem('nonexistent')
      expect(selectedItem.value).toBeNull()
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
