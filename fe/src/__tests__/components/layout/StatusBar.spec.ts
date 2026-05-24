import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import StatusBar from '@/components/layout/StatusBar.vue'
import { computed } from 'vue'

vi.mock('@/presentation/folder/useFolder', () => ({
  useFolder: () => ({
    breadcrumb: computed(() => [
      { id: 'this-storage', name: 'This Storage' },
      { id: '1', name: 'Documents' },
    ]),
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
})
