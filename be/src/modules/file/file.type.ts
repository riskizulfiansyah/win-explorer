import { t, type Static } from 'elysia'
import type { File } from '../../db/schema'
import { getPublicUrl } from '../../storage/s3'

// schemas
export const GetFilesSchema = {
    params: t.Object({
        id: t.String({ format: 'uuid' }),
    }),
    query: t.Object({
        cursor: t.Optional(t.String()),
        limit: t.Optional(t.Number({ minimum: 1, maximum: 100, default: 50 })),
    }),
}

export const CreateFileSchema = {
    params: t.Object({
        id: t.String({ format: 'uuid' }),
    }),
    body: t.Object({
        file: t.File(),
    }),
}

export const GetFileSchema = {
    params: t.Object({
        id: t.String({ format: 'uuid' }),
    }),
}

export const RenameFileSchema = {
    params: t.Object({
        id: t.String({ format: 'uuid' }),
    }),
    body: t.Object({
        name: t.String({ minLength: 1, maxLength: 255 }),
    }),
}

export const DeleteFileSchema = {
    params: t.Object({
        id: t.String({ format: 'uuid' }),
    }),
}

export const DownloadFileSchema = {
    params: t.Object({
        id: t.String({ format: 'uuid' }),
    }),
}

export type GetFilesParams = Static<typeof GetFilesSchema.params>
export type GetFilesQuery = Static<typeof GetFilesSchema.query>
export type CreateFileParams = Static<typeof CreateFileSchema.params>
export type GetFileParams = Static<typeof GetFileSchema.params>
export type RenameFileParams = Static<typeof RenameFileSchema.params>
export type RenameFileBody = Static<typeof RenameFileSchema.body>
export type DeleteFileParams = Static<typeof DeleteFileSchema.params>
export type DownloadFileParams = Static<typeof DownloadFileSchema.params>

// response
export type FileResponse = {
    id: string
    name: string
    mimeType: string | null
    size: number | null
    ext?: string
    folderId: string
    storagePath: string
    url: string
    createdAt: string
    updatedAt: string
}

export type DownloadResponse = {
    url: string
    expiresAt: string
}

// transformers
export function toFileResponse(file: File): FileResponse {
    const ext = file.name.split('.').pop()?.toLowerCase()
    return {
        id: file.id,
        name: file.name,
        mimeType: file.mimeType ?? null,
        size: file.size ?? null,
        ext,
        folderId: file.folderId,
        storagePath: file.storagePath,
        url: getPublicUrl(file.storagePath),
        createdAt: file.createdAt.toISOString(),
        updatedAt: file.updatedAt.toISOString(),
    }
}
