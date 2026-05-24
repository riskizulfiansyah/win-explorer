import { describe, expect, test, beforeAll, mock } from 'bun:test'

beforeAll(() => {
    mock.module('../../../storage/s3', () => ({
        getPublicUrl: (key: string) => `https://cdn.example.com/${key}`,
    }))
})

let toFileResponse: Function

beforeAll(async () => {
    const mod = await import('../../../modules/file/file.type')
    toFileResponse = mod.toFileResponse
})

describe('toFileResponse', () => {
    test('transforms file to API response shape', () => {
        const file = {
            id: '550e8400-e29b-41d4-a716-446655440000',
            name: 'document.pdf',
            mimeType: 'application/pdf',
            size: 1024,
            folderId: '660e8400-e29b-41d4-a716-446655440000',
            storagePath: 'folder-uuid/document.pdf',
            createdAt: new Date('2024-01-15T10:30:00.000Z'),
            updatedAt: new Date('2024-01-15T10:30:00.000Z'),
            deletedAt: null,
        }

        const result = toFileResponse(file)

        expect(result).toEqual({
            id: '550e8400-e29b-41d4-a716-446655440000',
            name: 'document.pdf',
            mimeType: 'application/pdf',
            size: 1024,
            ext: 'pdf',
            folderId: '660e8400-e29b-41d4-a716-446655440000',
            storagePath: 'folder-uuid/document.pdf',
            url: 'https://cdn.example.com/folder-uuid/document.pdf',
            createdAt: '2024-01-15T10:30:00.000Z',
            updatedAt: '2024-01-15T10:30:00.000Z',
        })
    })

    test('extracts file extension from name', () => {
        const file = {
            id: '1',
            name: 'script.ts',
            mimeType: null,
            size: null,
            folderId: 'folder-1',
            storagePath: 'folder-1/script.ts',
            createdAt: new Date('2024-01-01T00:00:00.000Z'),
            updatedAt: new Date('2024-01-01T00:00:00.000Z'),
            deletedAt: null,
        }

        const result = toFileResponse(file)
        expect(result.ext).toBe('ts')
    })

    test('uses filename as extension when there is no dot', () => {
        const file = {
            id: '2',
            name: 'Makefile',
            mimeType: null,
            size: null,
            folderId: 'folder-1',
            storagePath: 'folder-1/Makefile',
            createdAt: new Date('2024-01-01T00:00:00.000Z'),
            updatedAt: new Date('2024-01-01T00:00:00.000Z'),
            deletedAt: null,
        }

        const result = toFileResponse(file)
        expect(result.ext).toBe('makefile')
    })

    test('coerces null mimeType and size to null', () => {
        const file = {
            id: '3',
            name: 'readme.md',
            mimeType: undefined as unknown as string | null,
            size: undefined as unknown as number | null,
            folderId: 'folder-1',
            storagePath: 'folder-1/readme.md',
            createdAt: new Date('2024-01-01T00:00:00.000Z'),
            updatedAt: new Date('2024-01-01T00:00:00.000Z'),
            deletedAt: null,
        }

        const result = toFileResponse(file)
        expect(result.mimeType).toBeNull()
        expect(result.size).toBeNull()
    })
})
