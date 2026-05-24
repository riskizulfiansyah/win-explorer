import Elysia from 'elysia'
import folderHandler from './folder.handler'
import { GetFoldersSchema, GetChildrenSchema, GetFolderByIdSchema } from './folder.type'

const folderRoute = new Elysia({ prefix: '/folders' })
    .get('/', folderHandler.getRoots, GetFoldersSchema)
    .get('/:id', folderHandler.getFolder, GetFolderByIdSchema)
    .get('/:id/children', folderHandler.getChildren, GetChildrenSchema)

export default folderRoute