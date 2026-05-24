import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import TopBar from '@/components/layout/TopBar.vue'

describe('TopBar', () => {
  it('renders the top bar container', () => {
    const wrapper = mount(TopBar)
    expect(wrapper.find('#top-bar').exists()).toBe(true)
  })

  it('renders the search input with placeholder', () => {
    const wrapper = mount(TopBar)
    const input = wrapper.find('#search-input')
    expect(input.exists()).toBe(true)
    expect(input.attributes('placeholder')).toBe('Search files, folders...')
  })

  it('shows the ⌘K shortcut hint', () => {
    const wrapper = mount(TopBar)
    expect(wrapper.text()).toContain('⌘K')
  })
})
