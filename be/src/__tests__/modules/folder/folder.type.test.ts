import { describe, expect, test } from 'bun:test'
import { encodeCursor, decodeCursor, toFolderResponse } from '../../../modules/folder/folder.type'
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

describe('encodeCursor', () => {
    test('encodes createdAt ISO string and id separated by underscore', () => {
        const result = encodeCursor(mockFolder)
        expect(result).toBe('2024-01-15T10:30:00.000Z_550e8400-e29b-41d4-a716-446655440000')
    })
})

describe('decodeCursor', () => {
    test('decodes cursor string into cursorDate and cursorId', () => {
        const cursor = '2024-01-15T10:30:00.000Z_550e8400-e29b-41d4-a716-446655440000'
        const result = decodeCursor(cursor)
        expect(result.cursorDate).toEqual(new Date('2024-01-15T10:30:00.000Z'))
        expect(result.cursorId).toBe('550e8400-e29b-41d4-a716-446655440000')
    })

    test('handles cursor from a different date', () => {
        const cursor = '2024-06-01T12:00:00.000Z_550e8400-e29b-41d4-a716-446655440001'
        const result = decodeCursor(cursor)
        expect(result.cursorDate).toEqual(new Date('2024-06-01T12:00:00.000Z'))
        expect(result.cursorId).toBe('550e8400-e29b-41d4-a716-446655440001')
    })
})

describe('encodeCursor / decodeCursor roundtrip', () => {
    test('roundtrips correctly', () => {
        const encoded = encodeCursor(mockFolder)
        const decoded = decodeCursor(encoded)
        expect(decoded.cursorDate.getTime()).toBe(mockFolder.createdAt.getTime())
        expect(decoded.cursorId).toBe(mockFolder.id)
    })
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
