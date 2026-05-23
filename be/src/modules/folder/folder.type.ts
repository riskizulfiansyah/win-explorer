import { t, type Static } from 'elysia'
import type { Folder } from '../../db/schema'

// schemas (for route validation)
export const GetFoldersSchema = {
    query: t.Object({
        search: t.Optional(t.String()),
        cursor: t.Optional(t.String()),
        limit: t.Optional(t.Number({ minimum: 1, maximum: 100, default: 50 })),
    })
}

export const GetChildrenSchema = {
    params: t.Object({
        id: t.String({ format: 'uuid' }),
    }),
    query: t.Object({
        cursor: t.Optional(t.String()),
        limit: t.Optional(t.Number({ minimum: 1, maximum: 100, default: 50 })),
    }),
}

export type GetFoldersQuery = Static<typeof GetFoldersSchema.query>
export type GetChildrenParams = Static<typeof GetChildrenSchema.params>
export type GetChildrenQuery = Static<typeof GetChildrenSchema.query>

// response
export type FolderResponse = {
    id: string
    name: string
    parentId: string | null
    hasChildren: boolean
    createdAt: string
    updatedAt: string
}

// response meta
export type PaginatedResponse<T> = {
    data: T[]
    meta: {
        nextCursor: string | null
        hasMore: boolean
    }
}

// cursor
export type CursorParams = {
    cursorDate: Date
    cursorId: string
}

export function encodeCursor(folder: Folder): string {
    return `${folder.createdAt.toISOString()}_${folder.id}`
}

export function decodeCursor(cursor: string): CursorParams {
    const sep = cursor.lastIndexOf('_')
    const cursorDate = new Date(cursor.slice(0, sep))
    const cursorId = cursor.slice(sep + 1)
    return { cursorDate, cursorId }
}

// transformers
export function toFolderResponse(folder: Folder & { hasChildren: boolean }): FolderResponse {
    return {
        id: folder.id,
        name: folder.name,
        parentId: folder.parentId ?? null,
        hasChildren: folder.hasChildren,
        createdAt: folder.createdAt.toISOString(),
        updatedAt: folder.updatedAt.toISOString(),
    }
}
