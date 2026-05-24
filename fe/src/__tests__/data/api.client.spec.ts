import { describe, it, expect, vi, beforeEach } from 'vitest'
import { ApiClient } from '@/data/api.client'

describe('ApiClient.get', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('sends a GET request and returns parsed JSON', async () => {
    const mockData = { id: '1', name: 'test' }
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockData),
    })

    const result = await ApiClient.get<typeof mockData>('/api/test')

    expect(result).toEqual(mockData)
    expect(globalThis.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/api/test'),
      expect.objectContaining({
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      }),
    )
  })

  it('appends query parameters to URL', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({}),
    })

    await ApiClient.get('/api/folders', { search: 'doc', limit: 10 })

    const calledUrl = (globalThis.fetch as ReturnType<typeof vi.fn>).mock.calls[0][0]
    const url = new URL(calledUrl)
    expect(url.searchParams.get('search')).toBe('doc')
    expect(url.searchParams.get('limit')).toBe('10')
  })

  it('skips undefined params', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({}),
    })

    await ApiClient.get('/api/folders', { search: 'doc', cursor: undefined })

    const calledUrl = (globalThis.fetch as ReturnType<typeof vi.fn>).mock.calls[0][0]
    const url = new URL(calledUrl)
    expect(url.searchParams.get('search')).toBe('doc')
    expect(url.searchParams.has('cursor')).toBe(false)
  })

  it('throws on non-ok response', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: false,
      statusText: 'Not Found',
    })

    await expect(ApiClient.get('/api/test')).rejects.toThrow('API Error: Not Found')
  })

  it('uses window.location.origin as base URL', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({}),
    })
    const origin = 'https://example.com'
    Object.defineProperty(window, 'location', {
      value: { origin },
      writable: true,
    })

    await ApiClient.get('/api/test')

    const calledUrl = (globalThis.fetch as ReturnType<typeof vi.fn>).mock.calls[0][0]
    expect(calledUrl).toContain(origin)
  })
})
