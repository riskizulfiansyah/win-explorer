import folderRepository from './folder.repository'
import { toFolderResponse, type FolderResponse } from './folder.type'

const folderService = {
    async getRoots(): Promise<FolderResponse[]> {
        const data = await folderRepository.findRoots()
        return data.map(toFolderResponse)
    },

    async getChildren(parentId: string): Promise<FolderResponse[]> {
        const data = await folderRepository.findChildren(parentId)
        return data.map(toFolderResponse)
    },

    async search(name: string): Promise<FolderResponse[]> {
        const data = await folderRepository.findByName(name)
        return data.map(toFolderResponse)
    },
}

export default folderService