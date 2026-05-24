import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import StatusBar from '@/components/layout/StatusBar.vue'
import { computed, ref } from 'vue'

const mockSelectedItem = ref<Record<string, unknown> | null>(null)

vi.mock('@/presentation/folder/useFolder', () => ({
  useFolder: () => ({
    breadcrumb: computed(() => [
      { id: 'this-storage', name: 'This Storage' },
      { id: '1', name: 'Documents' },
    ]),
    selectedItem: mockSelectedItem,
  }),
}))

describe('StatusBar', () => {
  it('renders breadcrumb items', () => {
    const wrapper = mount(StatusBar)
    expect(wrapper.text()).toContain('This Storage')
    expect(wrapper.text()).toContain('Documents')
  })

  it('highlights the last breadcrumb item', () => {
    const wrapper = mount(StatusBar)
    const html = wrapper.html()
    expect(html).toContain('text-[#e6edf3]')
  })

  it('renders chevron separators between items', () => {
    const wrapper = mount(StatusBar)
    expect(wrapper.html()).toContain('lucide-chevron-right')
  })

  it('renders Read-only badge', () => {
    const wrapper = mount(StatusBar)
    expect(wrapper.text()).toContain('Read-only')
  })

  it('shows no file type when nothing is selected', () => {
    mockSelectedItem.value = null
    const wrapper = mount(StatusBar)
    expect(wrapper.find('#status-file-type').exists()).toBe(false)
  })

  it('shows Folder when a folder is selected', () => {
    mockSelectedItem.value = {
      id: '1',
      name: 'Documents',
      type: 'folder',
      parentId: null,
      hasChildren: true,
      createdAt: '',
      updatedAt: '',
    }
    const wrapper = mount(StatusBar)
    expect(wrapper.find('#status-file-type').text()).toBe('Folder')
  })

  it('shows file type label from extension', () => {
    mockSelectedItem.value = {
      id: 'f1',
      name: 'readme.md',
      type: 'file',
      ext: 'md',
      folderId: '1',
      mimeType: 'text/markdown',
      size: 1,
      url: 'http://minio/readme.md',
      createdAt: '',
      updatedAt: '',
    }
    const wrapper = mount(StatusBar)
    expect(wrapper.find('#status-file-type').text()).toBe('Markdown')
  })

  it('falls back to uppercase extension for unknown types', () => {
    mockSelectedItem.value = {
      id: 'f2',
      name: 'file.xyz',
      type: 'file',
      ext: 'xyz',
      folderId: '1',
      mimeType: null,
      size: 0,
      url: '',
      createdAt: '',
      updatedAt: '',
    }
    const wrapper = mount(StatusBar)
    expect(wrapper.find('#status-file-type').text()).toBe('XYZ')
  })

  it('falls back to "File" when no extension', () => {
    mockSelectedItem.value = {
      id: 'f3',
      name: 'Makefile',
      type: 'file',
      ext: undefined,
      folderId: '1',
      mimeType: null,
      size: 0,
      url: '',
      createdAt: '',
      updatedAt: '',
    }
    const wrapper = mount(StatusBar)
    expect(wrapper.find('#status-file-type').text()).toBe('File')
  })
})
