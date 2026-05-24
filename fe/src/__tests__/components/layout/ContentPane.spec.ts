import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import ContentPane from '@/components/layout/ContentPane.vue'
import { ref } from 'vue'

const mockRoots = ref<Array<Record<string, unknown>>>([])
const mockGetChildrenOf = vi.fn(() => [])
const mockGetFilesOf = vi.fn(() => [])
const mockActiveFolderId = ref('this-storage')
const mockLoadingFolderIds = ref(new Set<string>())
const mockSelectFolder = vi.fn()
const mockToggleFolder = vi.fn()
const mockIsExpanded = vi.fn()
const mockFolderMap = ref(new Map<string, Record<string, unknown>>())
const mockSetSelectedItem = vi.fn()

vi.mock('@/presentation/folder/useFolder', () => ({
  useFolder: () => ({
    roots: mockRoots,
    getChildrenOf: mockGetChildrenOf,
    getFilesOf: mockGetFilesOf,
    activeFolderId: mockActiveFolderId,
    loadingFolderIds: mockLoadingFolderIds,
    selectFolder: mockSelectFolder,
    toggleFolder: mockToggleFolder,
    isExpanded: mockIsExpanded,
    folderMap: mockFolderMap,
    setSelectedItem: mockSetSelectedItem,
  }),
}))

function rootFolder(overrides: Record<string, unknown> = {}) {
  return {
    id: '1', name: 'Root1', parentId: null, hasChildren: true, type: 'folder',
    createdAt: '2024-01-01T00:00:00.000Z', updatedAt: '2024-01-01T00:00:00.000Z',
    ...overrides,
  }
}

describe('ContentPane', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders column headers', () => {
    const wrapper = mount(ContentPane)
    expect(wrapper.text()).toContain('Name')
    expect(wrapper.text()).toContain('Date Modified')
    expect(wrapper.text()).toContain('Date Created')
  })

  it('renders FileRow for each root folder', () => {
    mockRoots.value = [rootFolder()]
    mockActiveFolderId.value = 'this-storage'
    const wrapper = mount(ContentPane)
    const fileRows = wrapper.findAllComponents({ name: 'FileRow' })
    expect(fileRows).toHaveLength(1)
  })

  it('shows loading overlay when active folder is loading', () => {
    mockLoadingFolderIds.value = new Set(['folder-1'])
    mockActiveFolderId.value = 'folder-1'
    mockGetChildrenOf.mockReturnValue([])
    mockGetFilesOf.mockReturnValue([])
    const wrapper = mount(ContentPane)
    expect(wrapper.text()).toContain('Loading...')
  })

  it('applies selected class on row click', async () => {
    mockRoots.value = [rootFolder()]
    mockActiveFolderId.value = 'this-storage'
    const wrapper = mount(ContentPane)
    const row = wrapper.find('[id="file-list"] > :first-child')
    await row.trigger('click')
    expect(row.classes()).toContain('bg-[#1f6feb]')
    expect(mockSetSelectedItem).toHaveBeenCalledWith('1')
  })

  it('deselects when clicking empty space', async () => {
    mockRoots.value = [rootFolder()]
    mockActiveFolderId.value = 'this-storage'
    const wrapper = mount(ContentPane)
    const row = wrapper.find('[id="file-list"] > :first-child')
    await row.trigger('click')
    expect(row.classes()).toContain('bg-[#1f6feb]')

    const emptySpace = wrapper.find('[id="file-list"] > :last-child')
    await emptySpace.trigger('click')
    expect(row.classes()).not.toContain('bg-[#1f6feb]')
    expect(mockSetSelectedItem).toHaveBeenCalledWith(null)
  })

  it('calls selectFolder and toggleFolder on folder double-click', async () => {
    mockRoots.value = [
      { id: '1', name: 'Folder1', parentId: null, hasChildren: true, type: 'folder', createdAt: '', updatedAt: '' },
    ]
    mockActiveFolderId.value = 'this-storage'
    mockIsExpanded.mockReturnValue(false)
    mockFolderMap.value = new Map(Object.entries({
      '1': { id: '1', name: 'Folder1', parentId: null, hasChildren: true, type: 'folder' },
    }))

    const wrapper = mount(ContentPane)
    const firstRow = wrapper.find('[id="file-list"] > :first-child')
    await firstRow.trigger('dblclick')

    expect(mockSelectFolder).toHaveBeenCalledWith('1')
    expect(mockToggleFolder).toHaveBeenCalledWith({
      id: '1', name: 'Folder1', parentId: null, hasChildren: true, type: 'folder',
    })
  })

  it('does not toggle folder when folder not in folderMap', async () => {
    mockRoots.value = [
      { id: '1', name: 'Folder1', parentId: null, hasChildren: true, type: 'folder', createdAt: '', updatedAt: '' },
    ]
    mockActiveFolderId.value = 'this-storage'
    mockFolderMap.value = new Map()

    const wrapper = mount(ContentPane)
    const row = wrapper.findComponent({ name: 'FileRow' })
    await row.trigger('dblclick')

    expect(mockSelectFolder).toHaveBeenCalledWith('1')
    expect(mockToggleFolder).not.toHaveBeenCalled()
  })

  it('does not toggle folder when hasChildren is false', async () => {
    mockRoots.value = [
      { id: '1', name: 'LeafFolder', parentId: null, hasChildren: false, type: 'folder', createdAt: '', updatedAt: '' },
    ]
    mockActiveFolderId.value = 'this-storage'
    mockFolderMap.value = new Map(Object.entries({
      '1': { id: '1', name: 'LeafFolder', parentId: null, hasChildren: false, type: 'folder' },
    }))

    const wrapper = mount(ContentPane)
    const row = wrapper.findComponent({ name: 'FileRow' })
    await row.trigger('dblclick')

    expect(mockToggleFolder).not.toHaveBeenCalled()
  })

  it('does not toggle folder when already expanded', async () => {
    mockRoots.value = [
      { id: '1', name: 'ExpandedFolder', parentId: null, hasChildren: true, type: 'folder', createdAt: '', updatedAt: '' },
    ]
    mockActiveFolderId.value = 'this-storage'
    mockIsExpanded.mockReturnValue(true)
    mockFolderMap.value = new Map(Object.entries({
      '1': { id: '1', name: 'ExpandedFolder', parentId: null, hasChildren: true, type: 'folder' },
    }))

    const wrapper = mount(ContentPane)
    const row = wrapper.findComponent({ name: 'FileRow' })
    await row.trigger('dblclick')

    expect(mockSelectFolder).toHaveBeenCalledWith('1')
    expect(mockToggleFolder).not.toHaveBeenCalled()
  })

  it('opens file URL on file double-click', async () => {
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null)

    mockActiveFolderId.value = 'folder-1'
    mockGetChildrenOf.mockReturnValue([])
    mockGetFilesOf.mockReturnValue([
      { id: 'f1', name: 'readme.md', folderId: 'folder-1', type: 'file', ext: 'md', url: 'http://minio/readme.md', createdAt: '', updatedAt: '' },
    ])
    mockIsExpanded.mockReturnValue(false)

    const wrapper = mount(ContentPane)
    const row = wrapper.findComponent({ name: 'FileRow' })
    await row.trigger('dblclick')

    expect(openSpy).toHaveBeenCalledWith('http://minio/readme.md', '_blank')
  })

  it('does nothing on file double-click without url', async () => {
    mockActiveFolderId.value = 'folder-1'
    mockGetChildrenOf.mockReturnValue([])
    mockGetFilesOf.mockReturnValue([
      { id: 'f1', name: 'note.txt', folderId: 'folder-1', type: 'file', ext: 'txt', url: '', createdAt: '', updatedAt: '' },
    ])

    const wrapper = mount(ContentPane)
    const row = wrapper.findComponent({ name: 'FileRow' })
    await expect(row.trigger('dblclick')).resolves.toBeUndefined()
  })

  it('renders combined folders and files when selecting a non-root folder', () => {
    mockActiveFolderId.value = 'folder-1'
    mockGetChildrenOf.mockReturnValue([
      { id: '2', name: 'Subfolder', parentId: 'folder-1', hasChildren: false, type: 'folder', createdAt: '2024-01-02T00:00:00.000Z', updatedAt: '2024-01-02T00:00:00.000Z' },
    ])
    mockGetFilesOf.mockReturnValue([
      { id: 'f1', name: 'readme.md', folderId: 'folder-1', type: 'file', ext: 'md', url: 'http://minio/readme.md', createdAt: '2024-01-01T00:00:00.000Z', updatedAt: '2024-01-01T00:00:00.000Z' },
    ])

    const wrapper = mount(ContentPane)
    const fileRows = wrapper.findAllComponents({ name: 'FileRow' })
    expect(fileRows).toHaveLength(2)
  })

  it('sorts items by dateCreated ascending', () => {
    mockActiveFolderId.value = 'folder-1'
    mockGetChildrenOf.mockReturnValue([
      { id: '2', name: 'ZZZ Folder', parentId: 'folder-1', hasChildren: false, type: 'folder', createdAt: '2024-01-05T00:00:00.000Z', updatedAt: '' },
    ])
    mockGetFilesOf.mockReturnValue([
      { id: 'f1', name: 'AAA File', folderId: 'folder-1', type: 'file', ext: 'md', url: 'http://minio/aaa.md', createdAt: '2024-01-01T00:00:00.000Z', updatedAt: '' },
    ])

    const wrapper = mount(ContentPane)
    const rows = wrapper.findAllComponents({ name: 'FileRow' })
    expect(rows[0].text()).toContain('AAA File')
    expect(rows[1].text()).toContain('ZZZ Folder')
  })
})
