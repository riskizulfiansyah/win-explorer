import folderRepository from './folder.repository'
import { toFolderResponse, toFolderContentItem, toFileContentItem } from './folder.type'
import type { FolderResponse, FolderContentResponse } from './folder.type'
import type { PaginatedResponse } from '../../common/pagination'
import { paginate, DEFAULT_LIMIT, decodeCursor, encodeCursor } from '../../common/pagination'
import fileRepository from '../file/file.repository'
import { folders } from '../../db/schema'
import db from '../../db'
import { eq } from 'drizzle-orm'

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

    async getFolderContents(id: string, limit = DEFAULT_LIMIT, cursor?: string): Promise<FolderContentResponse> {
        const decoded = cursor ? decodeCursor(cursor) : undefined

        const [folderRow, childFolders, childFiles] = await Promise.all([
            db.select().from(folders).where(eq(folders.id, id)).limit(1).then(r => r[0] ?? null),
            folderRepository.findChildren(id, limit, decoded),
            fileRepository.findByFolderId(id, limit, decoded),
        ])

        const folder = folderRow ? toFolderResponse({
            ...folderRow,
            hasChildren: childFolders.length > 0,
        }) : null

        const folderItems = childFolders.map(toFolderContentItem)
        const fileItems = childFiles.map(toFileContentItem)

        const all = [...folderItems, ...fileItems]
            .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())

        const { items, hasMore } = paginate(all, limit)

        return {
            folder,
            data: items,
            meta: {
                nextCursor: hasMore ? `${items[items.length - 1].createdAt}_${items[items.length - 1].id}` : null,
                hasMore,
            },
        }
    },
}

export default folderService