import { describe, expect, test, beforeAll, mock } from 'bun:test'
import type { PaginatedResponse, FolderResponse } from '../../../modules/folder/folder.type'

const mockFolders: Array<Record<string, unknown>> = [
    {
        id: '550e8400-e29b-41d4-a716-446655440001',
        name: 'Documents',
        parentId: null,
        createdAt: new Date('2024-01-01T00:00:00.000Z'),
        updatedAt: new Date('2024-01-01T00:00:00.000Z'),
        deletedAt: null,
        hasChildren: true,
    },
    {
        id: '550e8400-e29b-41d4-a716-446655440002',
        name: 'Pictures',
        parentId: null,
        createdAt: new Date('2024-01-02T00:00:00.000Z'),
        updatedAt: new Date('2024-01-02T00:00:00.000Z'),
        deletedAt: null,
        hasChildren: false,
    },
]

const mockFindRoots = mock(() => Promise.resolve(mockFolders))
const mockFindChildren = mock(() => Promise.resolve(mockFolders))
const mockFindByName = mock(() => Promise.resolve(mockFolders))

beforeAll(async () => {
    mock.module('../../../modules/folder/folder.repository', () => ({
        default: {
            findRoots: mockFindRoots,
            findChildren: mockFindChildren,
            findByName: mockFindByName,
        },
    }))
})

let folderService: { getRoots: Function; getChildren: Function; search: Function }

beforeAll(async () => {
    const mod = await import('../../../modules/folder/folder.service')
    folderService = mod.default
})

describe('folderService.getRoots', () => {
    test('returns paginated root folders', async () => {
        const result = await folderService.getRoots()
        expect(result.data).toHaveLength(2)
        expect(result.meta.hasMore).toBe(false)
        expect(result.meta.nextCursor).toBeNull()
        expect(mockFindRoots).toHaveBeenCalled()
    })

    test('passes limit and cursor to repository', async () => {
        mockFindRoots.mockClear()
        const cursor = '2024-01-01T00:00:00.000Z_550e8400-e29b-41d4-a716-446655440001'
        await folderService.getRoots(10, cursor)
        expect(mockFindRoots).toHaveBeenCalledWith(10, {
            cursorDate: new Date('2024-01-01T00:00:00.000Z'),
            cursorId: '550e8400-e29b-41d4-a716-446655440001',
        })
    })

    test('computes nextCursor when there are more results', async () => {
        const manyFolders = Array.from({ length: 3 }, (_, i) => ({
            id: `550e8400-e29b-41d4-a716-44665544000${i + 1}`,
            name: `Folder ${i + 1}`,
            parentId: null,
            createdAt: new Date(`2024-01-0${i + 1}T00:00:00.000Z`),
            updatedAt: new Date(`2024-01-0${i + 1}T00:00:00.000Z`),
            deletedAt: null,
            hasChildren: false,
        }))

        mockFindRoots.mockImplementationOnce(() => Promise.resolve(manyFolders))

        const result = await folderService.getRoots(2)
        expect(result.data).toHaveLength(2)
        expect(result.meta.hasMore).toBe(true)
        expect(result.meta.nextCursor).toBe('2024-01-02T00:00:00.000Z_550e8400-e29b-41d4-a716-446655440002')
    })
})

describe('folderService.getChildren', () => {
    test('returns paginated children for given parentId', async () => {
        const result = await folderService.getChildren('parent-uuid')
        expect(result.data).toHaveLength(2)
        expect(mockFindChildren).toHaveBeenCalledWith('parent-uuid', 50, undefined)
    })

    test('passes cursor to repository', async () => {
        mockFindChildren.mockClear()
        const cursor = '2024-01-01T00:00:00.000Z_550e8400-e29b-41d4-a716-446655440001'
        await folderService.getChildren('parent-uuid', 10, cursor)
        expect(mockFindChildren).toHaveBeenCalledWith('parent-uuid', 10, {
            cursorDate: new Date('2024-01-01T00:00:00.000Z'),
            cursorId: '550e8400-e29b-41d4-a716-446655440001',
        })
    })
})

describe('folderService.search', () => {
    test('returns search results', async () => {
        const result = await folderService.search('Doc')
        expect(result.data).toHaveLength(2)
        expect(mockFindByName).toHaveBeenCalledWith('Doc', 50, undefined)
    })

    test('passes cursor to repository', async () => {
        mockFindByName.mockClear()
        const cursor = '2024-01-01T00:00:00.000Z_550e8400-e29b-41d4-a716-446655440001'
        await folderService.search('Pic', 5, cursor)
        expect(mockFindByName).toHaveBeenCalledWith('Pic', 5, {
            cursorDate: new Date('2024-01-01T00:00:00.000Z'),
            cursorId: '550e8400-e29b-41d4-a716-446655440001',
        })
    })
})
