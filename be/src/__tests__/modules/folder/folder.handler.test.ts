import { describe, expect, test, beforeAll, mock, afterEach } from 'bun:test'
import type { Elysia } from 'elysia'

const mockResponse = {
    data: [],
    meta: { nextCursor: null, hasMore: false },
}

const mockGetRoots = mock(() => Promise.resolve(mockResponse))
const mockGetChildren = mock(() => Promise.resolve(mockResponse))
const mockSearch = mock(() => Promise.resolve(mockResponse))
const mockGetFolderContents = mock(() => Promise.resolve({
    folder: null,
    data: [],
    meta: { nextCursor: null, hasMore: false },
}))

beforeAll(async () => {
    mock.module('../../../modules/folder/folder.service', () => ({
        default: {
            getRoots: mockGetRoots,
            getChildren: mockGetChildren,
            search: mockSearch,
            getFolderContents: mockGetFolderContents,
        },
    }))
})

let app: Elysia

beforeAll(async () => {
    const { default: folderRoute } = await import('../../../modules/folder/folder.route')
    const mod = await import('elysia')
    app = new mod.Elysia().group('/api/v1', app => app.use(folderRoute))
})

afterEach(() => {
    mockGetRoots.mockClear()
    mockGetChildren.mockClear()
    mockSearch.mockClear()
    mockGetFolderContents.mockClear()
})

describe('GET /api/v1/folders', () => {
    test('returns 200 with paginated response', async () => {
        const res = await app.handle(new Request('http://localhost/api/v1/folders'))
        expect(res.status).toBe(200)
        const body = await res.json()
        expect(body).toHaveProperty('data')
        expect(body).toHaveProperty('meta')
    })

    test('forwards search query to service', async () => {
        await app.handle(new Request('http://localhost/api/v1/folders?search=test'))
        expect(mockSearch).toHaveBeenCalledWith('test', 50, undefined)
    })

    test('forwards cursor and limit to service', async () => {
        const cursor = '2024-01-01T00:00:00.000Z_some-id'
        await app.handle(new Request(`http://localhost/api/v1/folders?cursor=${cursor}&limit=10`))
        expect(mockGetRoots).toHaveBeenCalledWith(10, cursor)
    })

    test('returns 500 when service throws', async () => {
        mockGetRoots.mockImplementationOnce(() => Promise.reject(new Error('db error')))
        const res = await app.handle(new Request('http://localhost/api/v1/folders'))
        expect(res.status).toBe(500)
    })
})

describe('GET /api/v1/folders/:id', () => {
    test('returns 200 with folder contents', async () => {
        const res = await app.handle(
            new Request('http://localhost/api/v1/folders/550e8400-e29b-41d4-a716-446655440000')
        )
        expect(res.status).toBe(200)
        const body = await res.json()
        expect(body).toHaveProperty('folder')
        expect(body).toHaveProperty('data')
    })

    test('forwards params and query to service', async () => {
        const cursor = '2024-01-01T00:00:00.000Z_some-id'
        await app.handle(
            new Request('http://localhost/api/v1/folders/550e8400-e29b-41d4-a716-446655440000?cursor=' + cursor + '&limit=5')
        )
        expect(mockGetFolderContents).toHaveBeenCalledWith(
            '550e8400-e29b-41d4-a716-446655440000',
            5,
            cursor,
        )
    })

    test('returns 500 when service throws', async () => {
        mockGetFolderContents.mockImplementationOnce(() => Promise.reject(new Error('db error')))
        const res = await app.handle(
            new Request('http://localhost/api/v1/folders/550e8400-e29b-41d4-a716-446655440000')
        )
        expect(res.status).toBe(500)
    })
})

describe('GET /api/v1/folders/:id/children', () => {
    test('returns 200 with paginated children', async () => {
        const res = await app.handle(
            new Request('http://localhost/api/v1/folders/550e8400-e29b-41d4-a716-446655440000/children')
        )
        expect(res.status).toBe(200)
        const body = await res.json()
        expect(body).toHaveProperty('data')
        expect(body).toHaveProperty('meta')
    })

    test('forwards params and query to service', async () => {
        const cursor = '2024-01-01T00:00:00.000Z_some-id'
        await app.handle(
            new Request('http://localhost/api/v1/folders/550e8400-e29b-41d4-a716-446655440000/children?cursor=' + cursor + '&limit=5')
        )
        expect(mockGetChildren).toHaveBeenCalledWith(
            '550e8400-e29b-41d4-a716-446655440000',
            5,
            cursor,
        )
    })

    test('returns 422 for invalid UUID param', async () => {
        const res = await app.handle(
            new Request('http://localhost/api/v1/folders/not-a-uuid/children')
        )
        expect(res.status).toBe(422)
    })

    test('returns 500 when service throws', async () => {
        mockGetChildren.mockImplementationOnce(() => Promise.reject(new Error('db error')))
        const res = await app.handle(
            new Request('http://localhost/api/v1/folders/550e8400-e29b-41d4-a716-446655440000/children')
        )
        expect(res.status).toBe(500)
    })
})
