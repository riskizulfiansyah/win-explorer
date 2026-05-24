import { describe, expect, test, beforeAll, mock } from 'bun:test'
import { toFolderResponse } from '../../../modules/folder/folder.type'
import type { Folder } from '../../../db/schema'

const mockFolder: Folder & { hasChildren: boolean } = {
    id: '550e8400-e29b-41d4-a716-446655440000',
    name: 'root',
    parentId: null,
    createdAt: new Date('2024-01-15T10:30:00.000Z'),
    updatedAt: new Date('2024-01-15T10:30:00.000Z'),
    deletedAt: null,
    hasChildren: true,
}

let toFolderContentItem: Function
let toFileContentItem: Function

beforeAll(() => {
    mock.module('../../../storage/s3', () => ({
        getPublicUrl: (key: string) => `https://cdn.example.com/${key}`,
    }))
})

beforeAll(async () => {
    const mod = await import('../../../modules/folder/folder.type')
    toFolderContentItem = mod.toFolderContentItem
    toFileContentItem = mod.toFileContentItem
})

describe('toFolderResponse', () => {
    test('transforms folder to API response shape', () => {
        const result = toFolderResponse(mockFolder)
        expect(result).toEqual({
            id: '550e8400-e29b-41d4-a716-446655440000',
            name: 'root',
            parentId: null,
            hasChildren: true,
            createdAt: '2024-01-15T10:30:00.000Z',
            updatedAt: '2024-01-15T10:30:00.000Z',
        })
    })

    test('coerces parentId from undefined to null', () => {
        const folder: Folder & { hasChildren: boolean } = {
            ...mockFolder,
            parentId: undefined as unknown as null,
        }
        const result = toFolderResponse(folder)
        expect(result.parentId).toBeNull()
    })

    test('serializes dates as ISO strings', () => {
        const result = toFolderResponse(mockFolder)
        expect(typeof result.createdAt).toBe('string')
        expect(typeof result.updatedAt).toBe('string')
        expect(result.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T/)
        expect(result.updatedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/)
    })
})

describe('toFolderContentItem', () => {
    test('transforms folder to FolderContentItem with type folder', () => {
        const result = toFolderContentItem(mockFolder)
        expect(result.type).toBe('folder')
        expect(result.id).toBe('550e8400-e29b-41d4-a716-446655440000')
        expect(result.name).toBe('root')
        expect(result.parentId).toBeNull()
        expect(result.hasChildren).toBe(true)
        expect(result.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T/)
        expect(result.updatedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/)
    })
})

describe('toFileContentItem', () => {
    test('transforms file to FolderContentItem with type file', () => {
        const file = {
            id: '660e8400-e29b-41d4-a716-446655440001',
            name: 'document.pdf',
            mimeType: 'application/pdf',
            size: 1024,
            folderId: '550e8400-e29b-41d4-a716-446655440000',
            storagePath: 'folder-uuid/document.pdf',
            createdAt: new Date('2024-01-15T10:30:00.000Z'),
            updatedAt: new Date('2024-01-15T10:30:00.000Z'),
            deletedAt: null,
        }

        const result = toFileContentItem(file)

        expect(result.type).toBe('file')
        expect(result.id).toBe('660e8400-e29b-41d4-a716-446655440001')
        expect(result.name).toBe('document.pdf')
        expect(result.folderId).toBe('550e8400-e29b-41d4-a716-446655440000')
        expect(result.ext).toBe('pdf')
        expect(result.mimeType).toBe('application/pdf')
        expect(result.size).toBe(1024)
        expect(result.url).toBe('https://cdn.example.com/folder-uuid/document.pdf')
    })

    test('coerces null mimeType and size', () => {
        const file = {
            id: '1',
            name: 'file.txt',
            mimeType: undefined as unknown as string | null,
            size: undefined as unknown as number | null,
            folderId: 'folder-1',
            storagePath: 'key',
            createdAt: new Date('2024-01-01T00:00:00.000Z'),
            updatedAt: new Date('2024-01-01T00:00:00.000Z'),
            deletedAt: null,
        }

        const result = toFileContentItem(file)
        expect(result.mimeType).toBeNull()
        expect(result.size).toBeNull()
    })
})
