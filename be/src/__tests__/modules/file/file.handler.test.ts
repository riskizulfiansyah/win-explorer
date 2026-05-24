import { describe, expect, test, beforeAll, mock, afterEach } from 'bun:test'
import type { Elysia } from 'elysia'

const mockResponse = {
    data: [],
    meta: { nextCursor: null, hasMore: false },
}

const mockSingleFile = {
    id: '550e8400-e29b-41d4-a716-446655440001',
    name: 'report.pdf',
    mimeType: 'application/pdf',
    size: 2048,
    ext: 'pdf',
    folderId: '660e8400-e29b-41d4-a716-446655440000',
    storagePath: 'folder-uuid/report.pdf',
    url: 'https://cdn.example.com/folder-uuid/report.pdf',
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
}

const mockService = {
    list: mock(() => Promise.resolve(mockResponse)),
    getByFolderId: mock(() => Promise.resolve(mockResponse)),
    create: mock(() => Promise.resolve(mockSingleFile)),
    getById: mock(() => Promise.resolve(mockSingleFile)),
    rename: mock(() => Promise.resolve(mockSingleFile)),
    remove: mock(() => Promise.resolve(true)),
    getDownloadUrl: mock(() => Promise.resolve({ url: 'https://cdn.example.com/dl', expiresAt: '2024-02-01T00:00:00.000Z' })),
}

beforeAll(() => {
    mock.module('../../../modules/file/file.service', () => ({
        default: mockService,
    }))
})

let app: Elysia

beforeAll(async () => {
    const { default: fileRoute } = await import('../../../modules/file/file.route')
    const mod = await import('elysia')
    app = new mod.Elysia().group('/api/v1', app => app.use(fileRoute))
})

afterEach(() => {
    mockService.getByFolderId.mockClear()
    mockService.create.mockClear()
    mockService.getById.mockClear()
    mockService.rename.mockClear()
    mockService.remove.mockClear()
    mockService.getDownloadUrl.mockClear()
})

const folderId = '550e8400-e29b-41d4-a716-446655440000'
const fileId = '550e8400-e29b-41d4-a716-446655440001'

describe('GET /api/v1/folders/:id/files', () => {
    test('returns 200 with paginated files', async () => {
        const res = await app.handle(new Request(`http://localhost/api/v1/folders/${folderId}/files`))
        expect(res.status).toBe(200)
        const body = await res.json()
        expect(body).toHaveProperty('data')
        expect(body).toHaveProperty('meta')
    })

    test('forwards cursor and limit', async () => {
        const cursor = '2024-01-01T00:00:00.000Z_some-id'
        await app.handle(new Request(`http://localhost/api/v1/folders/${folderId}/files?cursor=${cursor}&limit=10`))
        expect(mockService.getByFolderId).toHaveBeenCalledWith(folderId, 10, cursor)
    })

    test('returns 422 for invalid UUID', async () => {
        const res = await app.handle(new Request('http://localhost/api/v1/folders/bad-id/files'))
        expect(res.status).toBe(422)
    })

    test('returns 500 when service throws', async () => {
        mockService.getByFolderId.mockImplementationOnce(() => Promise.reject(new Error('db error')))
        const res = await app.handle(new Request(`http://localhost/api/v1/folders/${folderId}/files`))
        expect(res.status).toBe(500)
    })
})

describe('POST /api/v1/folders/:id/files', () => {
    test('returns 200 with created file', async () => {
        const formData = new FormData()
        const blob = new Blob(['content'], { type: 'text/plain' })
        formData.append('file', blob, 'test.txt')

        const res = await app.handle(
            new Request(`http://localhost/api/v1/folders/${folderId}/files`, {
                method: 'POST',
                body: formData,
            }),
        )
        expect(res.status).toBe(200)
        const body = await res.json()
        expect(body.name).toBe('report.pdf')
    })

    test('returns 500 when service throws', async () => {
        mockService.create.mockImplementationOnce(() => Promise.reject(new Error('upload failed')))
        const formData = new FormData()
        formData.append('file', new Blob(['content']), 'test.txt')

        const res = await app.handle(
            new Request(`http://localhost/api/v1/folders/${folderId}/files`, {
                method: 'POST',
                body: formData,
            }),
        )
        expect(res.status).toBe(500)
    })
})

describe('GET /api/v1/files/:id', () => {
    test('returns 200 with file', async () => {
        const res = await app.handle(new Request(`http://localhost/api/v1/files/${fileId}`))
        expect(res.status).toBe(200)
        const body = await res.json()
        expect(body.name).toBe('report.pdf')
    })

    test('returns 404 when file not found', async () => {
        mockService.getById.mockImplementationOnce(() => Promise.resolve(null))
        const res = await app.handle(new Request(`http://localhost/api/v1/files/${fileId}`))
        expect(res.status).toBe(404)
    })

    test('returns 500 when service throws', async () => {
        mockService.getById.mockImplementationOnce(() => Promise.reject(new Error('db error')))
        const res = await app.handle(new Request(`http://localhost/api/v1/files/${fileId}`))
        expect(res.status).toBe(500)
    })
})

describe('PATCH /api/v1/files/:id', () => {
    test('returns 200 with renamed file', async () => {
        const res = await app.handle(
            new Request(`http://localhost/api/v1/files/${fileId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: 'new-name.pdf' }),
            }),
        )
        expect(res.status).toBe(200)
        expect(mockService.rename).toHaveBeenCalledWith(fileId, 'new-name.pdf')
    })

    test('returns 404 when file not found', async () => {
        mockService.rename.mockImplementationOnce(() => Promise.resolve(null))
        const res = await app.handle(
            new Request(`http://localhost/api/v1/files/${fileId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: 'new-name.pdf' }),
            }),
        )
        expect(res.status).toBe(404)
    })

    test('returns 500 when service throws', async () => {
        mockService.rename.mockImplementationOnce(() => Promise.reject(new Error('db error')))
        const res = await app.handle(
            new Request(`http://localhost/api/v1/files/${fileId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: 'new-name.pdf' }),
            }),
        )
        expect(res.status).toBe(500)
    })
})

describe('DELETE /api/v1/files/:id', () => {
    test('returns 200 with success message', async () => {
        const res = await app.handle(
            new Request(`http://localhost/api/v1/files/${fileId}`, { method: 'DELETE' }),
        )
        expect(res.status).toBe(200)
        const body = await res.json()
        expect(body.message).toBe('File deleted')
    })

    test('returns 404 when file not found', async () => {
        mockService.remove.mockImplementationOnce(() => Promise.resolve(false))
        const res = await app.handle(
            new Request(`http://localhost/api/v1/files/${fileId}`, { method: 'DELETE' }),
        )
        expect(res.status).toBe(404)
    })

    test('returns 500 when service throws', async () => {
        mockService.remove.mockImplementationOnce(() => Promise.reject(new Error('db error')))
        const res = await app.handle(
            new Request(`http://localhost/api/v1/files/${fileId}`, { method: 'DELETE' }),
        )
        expect(res.status).toBe(500)
    })
})

describe('GET /api/v1/files/:id/download', () => {
    test('returns 200 with download URL', async () => {
        const res = await app.handle(new Request(`http://localhost/api/v1/files/${fileId}/download`))
        expect(res.status).toBe(200)
        const body = await res.json()
        expect(body.url).toBe('https://cdn.example.com/dl')
        expect(body.expiresAt).toBeDefined()
    })

    test('returns 404 when file not found', async () => {
        mockService.getDownloadUrl.mockImplementationOnce(() => Promise.resolve(null))
        const res = await app.handle(new Request(`http://localhost/api/v1/files/${fileId}/download`))
        expect(res.status).toBe(404)
    })

    test('returns 500 when service throws', async () => {
        mockService.getDownloadUrl.mockImplementationOnce(() => Promise.reject(new Error('db error')))
        const res = await app.handle(new Request(`http://localhost/api/v1/files/${fileId}/download`))
        expect(res.status).toBe(500)
    })
})
