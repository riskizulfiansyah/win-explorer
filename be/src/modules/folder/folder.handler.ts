import type { Context } from 'elysia'
import folderService from './folder.service'
import type { GetFoldersQuery, GetChildrenQuery, GetChildrenParams, GetFolderParams, GetFolderContentsQuery } from './folder.type'
import { DEFAULT_LIMIT } from '../../common/pagination'

type RootsCtx = Context<{ query: GetFoldersQuery }>
type ChildrenCtx = Context<{ params: GetChildrenParams; query: GetChildrenQuery }>
type FolderCtx = Context<{ params: GetFolderParams; query: GetFolderContentsQuery }>

const folderHandler = {
    async getRoots({ query, status }: RootsCtx) {
        try {
            const limit: number = Number(query.limit) || DEFAULT_LIMIT
            const cursor: string | undefined = query.cursor
            const data = query.search
                ? await folderService.search(query.search, limit, cursor)
                : await folderService.getRoots(limit, cursor)
            return data
        } catch (e) {
            return status(500, { message: 'Internal server error' })
        }
    },

    async getChildren({ params, query, status }: ChildrenCtx) {
        try {
            const limit: number = Number(query.limit) || DEFAULT_LIMIT
            const cursor: string | undefined = query.cursor
            const data = await folderService.getChildren(params.id, limit, cursor)
            return data
        } catch (e) {
            return status(500, { message: 'Internal server error' })
        }
    },

    async getFolder({ params, query, status }: FolderCtx) {
        try {
            const limit: number = Number(query.limit) || DEFAULT_LIMIT
            const cursor: string | undefined = query.cursor
            const data = await folderService.getFolderContents(params.id, limit, cursor)
            return data
        } catch (e) {
            return status(500, { message: 'Internal server error' })
        }
    },
}

export default folderHandler