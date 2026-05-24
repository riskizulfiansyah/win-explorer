import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import Sidebar from '@/components/layout/Sidebar.vue'
import { ref } from 'vue'

const mockRoots = ref<Array<Record<string, unknown>>>([])
const mockIsLoading = ref(false)
const mockExpandedFolders = ref(new Set<string>())
const mockActiveFolderId = ref('this-storage')
const mockLoadRoots = vi.fn()
const mockSelectFolder = vi.fn()

vi.mock('@/presentation/folder/useFolder', () => ({
  useFolder: () => ({
    roots: mockRoots,
    loadRoots: mockLoadRoots,
    isLoading: mockIsLoading,
    expandedFolders: mockExpandedFolders,
    activeFolderId: mockActiveFolderId,
    selectFolder: mockSelectFolder,
    isExpanded: vi.fn(() => false),
    toggleFolder: vi.fn(),
    getChildrenOf: vi.fn(() => []),
    loadingFolderIds: ref(new Set<string>()),
    folderMap: ref(new Map()),
  }),
}))

describe('Sidebar', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders Explorer label and This Storage node', () => {
    const wrapper = mount(Sidebar)
    expect(wrapper.text()).toContain('Explorer')
    expect(wrapper.text()).toContain('This Storage')
  })

  it('shows Loading text when loading with no roots', () => {
    mockRoots.value = []
    mockIsLoading.value = true
    const wrapper = mount(Sidebar, {
      global: { stubs: { TreeNode: true } },
    })
    expect(wrapper.text()).toContain('Loading...')
  })

  it('hides Loading once roots are available', () => {
    mockRoots.value = [
      { id: '1', name: 'Documents', parentId: null, hasChildren: false },
    ]
    mockIsLoading.value = false
    const wrapper = mount(Sidebar, {
      global: { stubs: { TreeNode: true } },
    })
    expect(wrapper.text()).not.toContain('Loading...')
  })

  it('renders TreeNode for each root folder', () => {
    mockRoots.value = [
      { id: '1', name: 'Documents', parentId: null, hasChildren: true },
      { id: '2', name: 'Pictures', parentId: null, hasChildren: false },
    ]
    mockIsLoading.value = false
    const wrapper = mount(Sidebar)
    const treeNodes = wrapper.findAllComponents({ name: 'TreeNode' })
    expect(treeNodes).toHaveLength(2)
  })

  it('calls selectFolder on This Storage click', async () => {
    const wrapper = mount(Sidebar, {
      global: { stubs: { TreeNode: true } },
    })

    const node = wrapper.find('#tree-node-this-storage')
    await node.trigger('click')

    expect(mockSelectFolder).toHaveBeenCalledWith('this-storage')
  })

  it('does not apply active class when another folder is selected', () => {
    mockActiveFolderId.value = 'other-folder'
    mockRoots.value = []
    const wrapper = mount(Sidebar, {
      global: { stubs: { TreeNode: true } },
    })
    const node = wrapper.find('#tree-node-this-storage')
    expect(node.classes()).not.toContain('bg-[#1f6feb]')
  })

  it('clears expandedFolders when This Storage is closed', async () => {
    mockExpandedFolders.value = new Set(['1', '2'])
    mockRoots.value = []
    const wrapper = mount(Sidebar, {
      global: { stubs: { TreeNode: true } },
    })

    const node = wrapper.find('#tree-node-this-storage')
    await node.trigger('click')
    await node.trigger('click')

    expect(mockSelectFolder).toHaveBeenCalledTimes(2)
    expect(mockExpandedFolders.value.size).toBe(0)
  })
})
