import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import TopBar from '@/components/layout/TopBar.vue'

describe('TopBar', () => {
  it('renders the top bar container', () => {
    const wrapper = mount(TopBar)
    expect(wrapper.find('#top-bar').exists()).toBe(true)
  })

  it('shows the application title', () => {
    const wrapper = mount(TopBar)
    expect(wrapper.text()).toContain('Win Explorer')
  })
})
