import { t, type Static } from 'elysia'
import type { Folder, File } from '../../db/schema'
import type { CursorParams } from '../../common/pagination'
import { getPublicUrl } from '../../storage/s3'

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

export const GetFolderByIdSchema = {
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
export type GetFolderParams = Static<typeof GetFolderByIdSchema.params>
export type GetFolderContentsQuery = Static<typeof GetFolderByIdSchema.query>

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
export type FolderContentItem = {
    id: string
    name: string
    parentId: string | null
    type: 'folder'
    hasChildren: boolean
    createdAt: string
    updatedAt: string
} | {
    id: string
    name: string
    folderId: string
    type: 'file'
    ext?: string
    mimeType: string | null
    size: number | null
    url: string
    createdAt: string
    updatedAt: string
}

export type FolderContentResponse = {
    folder: FolderResponse | null
    data: FolderContentItem[]
    meta: {
        nextCursor: string | null
        hasMore: boolean
    }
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

export function toFolderContentItem(folder: Folder & { hasChildren: boolean }): FolderContentItem {
    return {
        id: folder.id,
        name: folder.name,
        parentId: folder.parentId ?? null,
        type: 'folder',
        hasChildren: folder.hasChildren,
        createdAt: folder.createdAt.toISOString(),
        updatedAt: folder.updatedAt.toISOString(),
    }
}

export function toFileContentItem(file: File): FolderContentItem {
    const ext = file.name.split('.').pop()?.toLowerCase()
    return {
        id: file.id,
        name: file.name,
        folderId: file.folderId,
        type: 'file',
        ext,
        mimeType: file.mimeType ?? null,
        size: file.size ?? null,
        url: getPublicUrl(file.storagePath),
        createdAt: file.createdAt.toISOString(),
        updatedAt: file.updatedAt.toISOString(),
    }
}
