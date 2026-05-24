import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import TreeNode from '@/components/layout/TreeNode.vue'
import { ref } from 'vue'

const mockIsExpanded = vi.fn()
const mockToggleFolder = vi.fn()
const mockGetChildrenOf = vi.fn(() => [])
const mockSelectFolder = vi.fn()
const mockActiveFolderId = ref('other')

vi.mock('@/presentation/folder/useFolder', () => ({
  useFolder: () => ({
    isExpanded: mockIsExpanded,
    toggleFolder: mockToggleFolder,
    getChildrenOf: mockGetChildrenOf,
    activeFolderId: mockActiveFolderId,
    selectFolder: mockSelectFolder,
  }),
}))

function baseFolder(overrides: Record<string, unknown> = {}) {
  return {
    id: '1',
    name: 'Documents',
    parentId: null,
    hasChildren: false,
    createdAt: '',
    updatedAt: '',
    ...overrides,
  }
}

describe('TreeNode', () => {
  it('renders folder name', () => {
    const wrapper = mount(TreeNode, {
      props: { folder: baseFolder(), depth: 1 },
    })
    expect(wrapper.text()).toContain('Documents')
  })

  it('shows chevron when folder has children', () => {
    mockIsExpanded.mockReturnValue(false)
    const wrapper = mount(TreeNode, {
      props: { folder: baseFolder({ hasChildren: true }), depth: 1 },
    })
    expect(wrapper.find('svg').exists()).toBe(true)
  })

  it('applies active class when selected', () => {
    mockActiveFolderId.value = '1'
    const wrapper = mount(TreeNode, {
      props: { folder: baseFolder(), depth: 1 },
    })
    expect(wrapper.find('[id="tree-node-1"]').classes()).toContain('bg-[#1f6feb]')
  })

  it('renders child TreeNode components when expanded with children', () => {
    mockIsExpanded.mockReturnValue(true)
    mockGetChildrenOf.mockReturnValue([
      { id: '11', name: 'Photos', parentId: '1', hasChildren: false, createdAt: '', updatedAt: '' },
    ])
    const wrapper = mount(TreeNode, {
      props: { folder: baseFolder({ hasChildren: true }), depth: 1 },
      global: {
        stubs: { TreeNode: true },
      },
    })
    const childNodes = wrapper.findAllComponents({ name: 'TreeNode' })
    expect(childNodes).toHaveLength(1)
  })

  it('calls selectFolder and toggleFolder on click', async () => {
    mockIsExpanded.mockReturnValue(false)
    mockGetChildrenOf.mockReturnValue([])
    const folder = baseFolder({ hasChildren: true })
    const wrapper = mount(TreeNode, {
      props: { folder, depth: 1 },
    })

    await wrapper.find('[id="tree-node-1"]').trigger('click')

    expect(mockSelectFolder).toHaveBeenCalledWith('1')
    expect(mockToggleFolder).toHaveBeenCalledWith(folder)
  })
})
