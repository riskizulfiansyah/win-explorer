import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import ContentPane from '@/components/layout/ContentPane.vue'
import { ref } from 'vue'

const mockRoots = ref<Array<Record<string, unknown>>>([])
const mockGetChildrenOf = vi.fn(() => [])
const mockActiveFolderId = ref('this-storage')
const mockLoadingFolderIds = ref(new Set<string>())
const mockSelectFolder = vi.fn()
const mockToggleFolder = vi.fn()
const mockIsExpanded = vi.fn()
const mockFolderMap = ref(new Map<string, unknown>())

vi.mock('@/presentation/folder/useFolder', () => ({
  useFolder: () => ({
    roots: mockRoots,
    getChildrenOf: mockGetChildrenOf,
    activeFolderId: mockActiveFolderId,
    loadingFolderIds: mockLoadingFolderIds,
    selectFolder: mockSelectFolder,
    toggleFolder: mockToggleFolder,
    isExpanded: mockIsExpanded,
    folderMap: mockFolderMap,
  }),
}))

describe('ContentPane', () => {
  it('renders column headers', () => {
    const wrapper = mount(ContentPane)
    expect(wrapper.text()).toContain('Name')
    expect(wrapper.text()).toContain('Date Modified')
    expect(wrapper.text()).toContain('Date Created')
  })

  it('renders FileRow for each root folder', () => {
    mockRoots.value = [
      { id: '1', name: 'Root1', parentId: null, hasChildren: true, createdAt: '2024-01-01T00:00:00.000Z', updatedAt: '2024-01-01T00:00:00.000Z' },
    ]
    mockActiveFolderId.value = 'this-storage'
    const wrapper = mount(ContentPane)
    const fileRows = wrapper.findAllComponents({ name: 'FileRow' })
    expect(fileRows).toHaveLength(1)
  })

  it('shows loading overlay when active folder is loading', () => {
    mockLoadingFolderIds.value = new Set(['folder-1'])
    mockActiveFolderId.value = 'folder-1'
    mockGetChildrenOf.mockReturnValue([])
    const wrapper = mount(ContentPane)
    expect(wrapper.text()).toContain('Loading...')
  })

  it('applies selected class on row click', async () => {
    mockRoots.value = [
      { id: '1', name: 'Root1', parentId: null, hasChildren: true, createdAt: '2024-01-01T00:00:00.000Z', updatedAt: '2024-01-01T00:00:00.000Z' },
    ]
    mockActiveFolderId.value = 'this-storage'
    const wrapper = mount(ContentPane)
    const row = wrapper.find('[id="file-list"] > :first-child')
    await row.trigger('click')
    expect(row.classes()).toContain('bg-[#1f6feb]')
  })

  it('deselects when clicking empty space', async () => {
    mockRoots.value = [
      { id: '1', name: 'Root1', parentId: null, hasChildren: true, createdAt: '2024-01-01T00:00:00.000Z', updatedAt: '2024-01-01T00:00:00.000Z' },
    ]
    mockActiveFolderId.value = 'this-storage'
    const wrapper = mount(ContentPane)
    const row = wrapper.find('[id="file-list"] > :first-child')
    await row.trigger('click')
    expect(row.classes()).toContain('bg-[#1f6feb]')

    const emptySpace = wrapper.find('[id="file-list"] > :last-child')
    await emptySpace.trigger('click')
    expect(row.classes()).not.toContain('bg-[#1f6feb]')
  })

  it('calls selectFolder and toggleFolder on double-click', async () => {
    mockRoots.value = [
      { id: '1', name: 'Folder1', parentId: null, hasChildren: true, createdAt: '', updatedAt: '' },
    ]
    mockActiveFolderId.value = 'this-storage'
    mockIsExpanded.mockReturnValue(false)
    mockFolderMap.value = new Map(Object.entries({
      '1': { id: '1', name: 'Folder1', parentId: null, hasChildren: true },
    }))

    const wrapper = mount(ContentPane)
    const firstRow = wrapper.find('[id="file-list"] > :first-child')
    await firstRow.trigger('dblclick')

    expect(mockSelectFolder).toHaveBeenCalledWith('1')
    expect(mockToggleFolder).toHaveBeenCalledWith({
      id: '1',
      name: 'Folder1',
      parentId: null,
      hasChildren: true,
    })
  })
})
