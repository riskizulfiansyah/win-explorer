import folderRepository from './folder.repository'
import { decodeCursor, encodeCursor, toFolderResponse } from './folder.type'
import type { FolderResponse, PaginatedResponse } from './folder.type'
import { paginate, DEFAULT_LIMIT } from '../../common/pagination'

const folderService = {
    async getRoots(limit: number = DEFAULT_LIMIT, cursor?: string): Promise<PaginatedResponse<FolderResponse>> {
        const decoded = cursor ? decodeCursor(cursor) : undefined
        const rows = await folderRepository.findRoots(limit, decoded)
        const { items, hasMore } = paginate(rows, limit)

        return {
            data: items.map(toFolderResponse),
            meta: {
                nextCursor: hasMore ? encodeCursor(items[items.length - 1]) : null,
                hasMore,
            },
        }
    },

    async getChildren(parentId: string, limit = DEFAULT_LIMIT, cursor?: string): Promise<PaginatedResponse<FolderResponse>> {
        const decoded = cursor ? decodeCursor(cursor) : undefined
        const rows = await folderRepository.findChildren(parentId, limit, decoded)
        const { items, hasMore } = paginate(rows, limit)

        return {
            data: items.map(toFolderResponse),
            meta: {
                nextCursor: hasMore ? encodeCursor(items[items.length - 1]) : null,
                hasMore,
            },
        }
    },

    async search(name: string, limit = DEFAULT_LIMIT, cursor?: string): Promise<PaginatedResponse<FolderResponse>> {
        const decoded = cursor ? decodeCursor(cursor) : undefined
        const rows = await folderRepository.findByName(name, limit, decoded)
        const { items, hasMore } = paginate(rows, limit)

        return {
            data: items.map(toFolderResponse),
            meta: {
                nextCursor: hasMore ? encodeCursor(items[items.length - 1]) : null,
                hasMore,
            },
        }
    },
}

export default folderService