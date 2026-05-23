import { t, type Static } from 'elysia'
import type { Folder } from '../../db/schema'

// schemas (for route validation)
export const GetFoldersSchema = {
    query: t.Object({
        search: t.Optional(t.String()),
    })
}

export const GetChildrenSchema = {
    params: t.Object({
        id: t.String({ format: 'uuid' }),
    })
}

// response
export type FolderResponse = {
    id: string
    name: string
    parentId: string | null
    createdAt: string
    updatedAt: string
}

export function toFolderResponse(folder: Folder): FolderResponse {
    return {
        id: folder.id,
        name: folder.name,
        parentId: folder.parentId ?? null,
        createdAt: folder.createdAt.toISOString(),
        updatedAt: folder.updatedAt.toISOString(),
    }
}