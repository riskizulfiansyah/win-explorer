import fileRepository from './file.repository'
import { toFileResponse } from './file.type'
import type { FileResponse, DownloadResponse } from './file.type'
import type { PaginatedResponse } from '../../common/pagination'
import { paginate, DEFAULT_LIMIT, decodeCursor, encodeCursor } from '../../common/pagination'
import { uploadFile, deleteFile, getPresignedDownloadUrl } from '../../storage/s3'

const fileService = {
    async getByFolderId(folderId: string, limit = DEFAULT_LIMIT, cursor?: string): Promise<PaginatedResponse<FileResponse>> {
        const decoded = cursor ? decodeCursor(cursor) : undefined
        const rows = await fileRepository.findByFolderId(folderId, limit, decoded)
        const { items, hasMore } = paginate(rows, limit)

        return {
            data: items.map(toFileResponse),
            meta: {
                nextCursor: hasMore ? encodeCursor(items[items.length - 1]) : null,
                hasMore,
            },
        }
    },

    async create(folderId: string, file: File): Promise<FileResponse> {
        const buffer = Buffer.from(await file.arrayBuffer())
        const key = `${folderId}/${crypto.randomUUID()}-${file.name}`

        await uploadFile(key, buffer, file.type)

        const row = await fileRepository.insert({
            name: file.name,
            mimeType: file.type,
            size: file.size,
            folderId,
            storagePath: key,
        })

        return toFileResponse(row)
    },

    async getById(id: string): Promise<FileResponse | null> {
        const row = await fileRepository.findById(id)
        return row ? toFileResponse(row) : null
    },

    async rename(id: string, name: string): Promise<FileResponse | null> {
        const row = await fileRepository.updateName(id, name)
        return row ? toFileResponse(row) : null
    },

    async remove(id: string): Promise<boolean> {
        const row = await fileRepository.findById(id)
        if (!row) return false

        await Promise.all([
            deleteFile(row.storagePath),
            fileRepository.softDelete(id),
        ])

        return true
    },

    async getDownloadUrl(id: string): Promise<DownloadResponse | null> {
        const row = await fileRepository.findById(id)
        if (!row) return null

        const expiresIn = 3600
        const url = await getPresignedDownloadUrl(row.storagePath, expiresIn)
        const expiresAt = new Date(Date.now() + expiresIn * 1000).toISOString()

        return { url, expiresAt }
    },
}

export default fileService
