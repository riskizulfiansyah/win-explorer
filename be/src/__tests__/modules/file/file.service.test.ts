import { describe, expect, test, beforeAll, mock, afterEach } from 'bun:test'
import type { PaginatedResponse } from '../../../common/pagination'

const mockFile = {
    id: '550e8400-e29b-41d4-a716-446655440001',
    name: 'report.pdf',
    mimeType: 'application/pdf',
    size: 2048,
    folderId: '660e8400-e29b-41d4-a716-446655440000',
    storagePath: 'folder-uuid/report.pdf',
    createdAt: new Date('2024-01-01T00:00:00.000Z'),
    updatedAt: new Date('2024-01-01T00:00:00.000Z'),
    deletedAt: null,
}

const mockFindByFolderId = mock(() => Promise.resolve([mockFile]))
const mockFindById = mock(() => Promise.resolve(mockFile))
const mockInsert = mock(() => Promise.resolve(mockFile))
const mockUpdateName = mock(() => Promise.resolve(mockFile))
const mockSoftDelete = mock(() => Promise.resolve(mockFile))
const mockUploadFile = mock(() => Promise.resolve())
const mockDeleteFile = mock(() => Promise.resolve())
const mockGetPresignedDownloadUrl = mock(() => Promise.resolve('https://cdn.example.com/download-url'))

beforeAll(() => {
    mock.module('../../../modules/file/file.repository', () => ({
        default: {
            findByFolderId: mockFindByFolderId,
            findById: mockFindById,
            insert: mockInsert,
            updateName: mockUpdateName,
            softDelete: mockSoftDelete,
        },
    }))

    mock.module('../../../storage/s3', () => ({
        uploadFile: mockUploadFile,
        deleteFile: mockDeleteFile,
        getPresignedDownloadUrl: mockGetPresignedDownloadUrl,
    }))
})

let fileService: Record<string, Function>

beforeAll(async () => {
    const mod = await import('../../../modules/file/file.service')
    fileService = mod.default
})

afterEach(() => {
    mockFindByFolderId.mockClear()
    mockFindById.mockClear()
    mockInsert.mockClear()
    mockUpdateName.mockClear()
    mockSoftDelete.mockClear()
    mockUploadFile.mockClear()
    mockDeleteFile.mockClear()
    mockGetPresignedDownloadUrl.mockClear()
})

describe('fileService.getByFolderId', () => {
    test('returns paginated files for a folder', async () => {
        const result = await fileService.getByFolderId('folder-1')
        expect(result.data).toHaveLength(1)
        expect(result.data[0].name).toBe('report.pdf')
        expect(result.meta.hasMore).toBe(false)
        expect(result.meta.nextCursor).toBeNull()
        expect(mockFindByFolderId).toHaveBeenCalledWith('folder-1', 50, undefined)
    })

    test('passes limit and cursor to repository', async () => {
        const cursor = '2024-01-01T00:00:00.000Z_some-id'
        await fileService.getByFolderId('folder-1', 10, cursor)
        expect(mockFindByFolderId).toHaveBeenCalledWith('folder-1', 10, {
            cursorDate: new Date('2024-01-01T00:00:00.000Z'),
            cursorId: 'some-id',
        })
    })

    test('computes nextCursor when there are more results', async () => {
        const manyFiles = Array.from({ length: 3 }, (_, i) => ({
            ...mockFile,
            id: `file-${i}`,
            name: `file-${i}.txt`,
            createdAt: new Date(`2024-01-0${i + 1}T00:00:00.000Z`),
        }))
        mockFindByFolderId.mockImplementationOnce(() => Promise.resolve(manyFiles))

        const result = await fileService.getByFolderId('folder-1', 2)
        expect(result.data).toHaveLength(2)
        expect(result.meta.hasMore).toBe(true)
        expect(result.meta.nextCursor).toBe('2024-01-02T00:00:00.000Z_file-1')
    })
})

describe('fileService.create', () => {
    test('uploads file and inserts record', async () => {
        const file = new File(['dummy content'], 'photo.jpg', { type: 'image/jpeg' })

        const result = await fileService.create('folder-1', file)

        expect(mockUploadFile).toHaveBeenCalledWith(
            expect.stringMatching(/^folder-1\//),
            expect.any(Buffer),
            'image/jpeg',
        )
        expect(mockInsert).toHaveBeenCalledWith({
            name: 'photo.jpg',
            mimeType: 'image/jpeg',
            size: expect.any(Number),
            folderId: 'folder-1',
            storagePath: expect.stringMatching(/^folder-1\//),
        })
        expect(result.name).toBe('report.pdf')
    })
})

describe('fileService.getById', () => {
    test('returns file when found', async () => {
        const result = await fileService.getById('file-1')
        expect(result).not.toBeNull()
        expect(result.name).toBe('report.pdf')
        expect(mockFindById).toHaveBeenCalledWith('file-1')
    })

    test('returns null when not found', async () => {
        mockFindById.mockImplementationOnce(() => Promise.resolve(undefined))
        const result = await fileService.getById('nonexistent')
        expect(result).toBeNull()
    })
})

describe('fileService.rename', () => {
    test('renames file and returns updated record', async () => {
        const result = await fileService.rename('file-1', 'new-name.pdf')
        expect(result).not.toBeNull()
        expect(mockUpdateName).toHaveBeenCalledWith('file-1', 'new-name.pdf')
    })

    test('returns null when file not found', async () => {
        mockUpdateName.mockImplementationOnce(() => Promise.resolve(undefined))
        const result = await fileService.rename('nonexistent', 'name')
        expect(result).toBeNull()
    })
})

describe('fileService.remove', () => {
    test('deletes from S3 and soft-deletes record', async () => {
        const result = await fileService.remove('file-1')
        expect(result).toBe(true)
        expect(mockFindById).toHaveBeenCalledWith('file-1')
        expect(mockDeleteFile).toHaveBeenCalledWith(mockFile.storagePath)
        expect(mockSoftDelete).toHaveBeenCalledWith('file-1')
    })

    test('returns false when file not found', async () => {
        mockFindById.mockImplementationOnce(() => Promise.resolve(undefined))
        const result = await fileService.remove('nonexistent')
        expect(result).toBe(false)
        expect(mockDeleteFile).not.toHaveBeenCalled()
        expect(mockSoftDelete).not.toHaveBeenCalled()
    })
})

describe('fileService.getDownloadUrl', () => {
    test('returns presigned URL when file found', async () => {
        const result = await fileService.getDownloadUrl('file-1')
        expect(result).not.toBeNull()
        expect(result!.url).toBe('https://cdn.example.com/download-url')
        expect(result!.expiresAt).toBeDefined()
        expect(mockGetPresignedDownloadUrl).toHaveBeenCalledWith(mockFile.storagePath, 3600)
    })

    test('returns null when file not found', async () => {
        mockFindById.mockImplementationOnce(() => Promise.resolve(undefined))
        const result = await fileService.getDownloadUrl('nonexistent')
        expect(result).toBeNull()
    })
})
