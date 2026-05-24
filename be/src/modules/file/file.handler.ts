import type { Context } from 'elysia'
import fileService from './file.service'
import type { GetFilesParams, GetFilesQuery, CreateFileParams, GetFileParams, RenameFileParams, RenameFileBody, DeleteFileParams, DownloadFileParams } from './file.type'
import { DEFAULT_LIMIT } from '../../common/pagination'

type ListCtx = Context<{ params: GetFilesParams; query: GetFilesQuery }>
type UploadCtx = Context<{ params: CreateFileParams; body: { file: File } }>
type GetCtx = Context<{ params: GetFileParams }>
type RenameCtx = Context<{ params: RenameFileParams; body: RenameFileBody }>
type DeleteCtx = Context<{ params: DeleteFileParams }>
type DownloadCtx = Context<{ params: DownloadFileParams }>

const fileHandler = {
    async list({ params, query, status }: ListCtx) {
        try {
            const limit = Number(query.limit) || DEFAULT_LIMIT
            const cursor = query.cursor
            return fileService.getByFolderId(params.id, limit, cursor)
        } catch {
            return status(500, { message: 'Internal server error' })
        }
    },

    async upload({ params, body, status }: UploadCtx) {
        try {
            const result = await fileService.create(params.id, body.file)
            return result
        } catch {
            return status(500, { message: 'Internal server error' })
        }
    },

    async get({ params, status }: GetCtx) {
        try {
            const result = await fileService.getById(params.id)
            if (!result) return status(404, { message: 'File not found' })
            return result
        } catch {
            return status(500, { message: 'Internal server error' })
        }
    },

    async rename({ params, body, status }: RenameCtx) {
        try {
            const result = await fileService.rename(params.id, body.name)
            if (!result) return status(404, { message: 'File not found' })
            return result
        } catch {
            return status(500, { message: 'Internal server error' })
        }
    },

    async remove({ params, status }: DeleteCtx) {
        try {
            const deleted = await fileService.remove(params.id)
            if (!deleted) return status(404, { message: 'File not found' })
            return { message: 'File deleted' }
        } catch {
            return status(500, { message: 'Internal server error' })
        }
    },

    async download({ params, status }: DownloadCtx) {
        try {
            const result = await fileService.getDownloadUrl(params.id)
            if (!result) return status(404, { message: 'File not found' })
            return result
        } catch {
            return status(500, { message: 'Internal server error' })
        }
    },
}

export default fileHandler
