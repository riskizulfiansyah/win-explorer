import type { Context } from 'elysia'
import folderService from './folder.service'

const folderHandler = {
    async getRoots({ query, status }: Context) {
        try {
            if (query.search) {
                const data = await folderService.search(query.search)
                return { data }
            }

            const data = await folderService.getRoots()
            return { data }
        } catch (e) {
            return status(500, { message: 'Internal server error' })
        }
    },

    async getChildren({ params, status }: Context) {
        try {
            const data = await folderService.getChildren(params.id)
            return { data }
        } catch (e) {
            return status(500, { message: 'Internal server error' })
        }
    },
}

export default folderHandler