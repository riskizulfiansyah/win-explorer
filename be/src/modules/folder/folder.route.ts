import Elysia from 'elysia'
import folderHandler from './folder.handler'
import { GetFoldersSchema, GetChildrenSchema } from './folder.type'

const folderRoute = new Elysia({ prefix: '/folders' })
    .get('/', folderHandler.getRoots, GetFoldersSchema)
    .get('/:id/children', folderHandler.getChildren, GetChildrenSchema)

export default folderRoute