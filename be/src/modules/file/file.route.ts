import Elysia from 'elysia'
import fileHandler from './file.handler'
import {
    GetFilesSchema,
    CreateFileSchema,
    GetFileSchema,
    RenameFileSchema,
    DeleteFileSchema,
    DownloadFileSchema,
} from './file.type'

const fileRoute = new Elysia()
    .get('/folders/:id/files', fileHandler.list, GetFilesSchema)
    .post('/folders/:id/files', fileHandler.upload, CreateFileSchema)
    .get('/files/:id', fileHandler.get, GetFileSchema)
    .patch('/files/:id', fileHandler.rename, RenameFileSchema)
    .delete('/files/:id', fileHandler.remove, DeleteFileSchema)
    .get('/files/:id/download', fileHandler.download, DownloadFileSchema)

export default fileRoute
