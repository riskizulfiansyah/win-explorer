import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import FileRow from '@/components/layout/FileRow.vue'
import type { FileItem } from '@/components/layout/ContentPane.vue'

function makeItem(overrides: Partial<FileItem> = {}): FileItem {
  return {
    id: '1',
    name: 'file.txt',
    type: 'file',
    ext: 'txt',
    dateModified: 'Jan 1, 2024',
    dateCreated: 'Jan 1, 2024',
    ...overrides,
  }
}

describe('FileRow', () => {
  it('renders item name', () => {
    const wrapper = mount(FileRow, {
      props: { item: makeItem(), selected: false },
    })
    expect(wrapper.text()).toContain('file.txt')
  })

  it('applies selected class when selected', () => {
    const wrapper = mount(FileRow, {
      props: { item: makeItem(), selected: true },
    })
    expect(wrapper.classes()).toContain('bg-[#1f6feb]')
  })

  it('does not apply selected class when not selected', () => {
    const wrapper = mount(FileRow, {
      props: { item: makeItem(), selected: false },
    })
    expect(wrapper.classes()).not.toContain('bg-[#1f6feb]')
  })

  it('renders FolderIcon for folder type', () => {
    const wrapper = mount(FileRow, {
      props: { item: makeItem({ type: 'folder' }), selected: false },
    })
    expect(wrapper.html()).toContain('folder')
  })

  it('uses default File icon for unknown extension', () => {
    const wrapper = mount(FileRow, {
      props: { item: makeItem({ ext: 'xyz' }), selected: false },
    })
    expect(wrapper.html()).toContain('lucide-file-icon lucide-file')
  })

  describe('file icon color mapping', () => {
    const cases: Array<[string, string]> = [
      ['html', 'e34c26'],
      ['css', '563d7c'],
      ['ts', '3178c6'],
      ['js', 'f1e05a'],
      ['json', 'f1e05a'],
      ['md', '8b949e'],
      ['png', '8b949e'],
      ['jpg', '8b949e'],
    ]

    it.each(cases)('maps .%s to color #%s', (ext, color) => {
      const wrapper = mount(FileRow, {
        props: { item: makeItem({ ext }), selected: false },
      })
      expect(wrapper.html()).toContain(`#${color}`)
    })
  })
})
