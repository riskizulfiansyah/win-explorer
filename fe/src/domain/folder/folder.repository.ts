import type { Folder, PaginatedResponse } from './folder.entity'
import type { FolderContentItem } from '../file/file.entity'

export interface FolderContentResponse {
  folder: Folder | null
  data: FolderContentItem[]
  meta: {
    nextCursor: string | null
    hasMore: boolean
  }
}

export interface IFolderRepository {
  getRoots(): Promise<PaginatedResponse<Folder>>
  getChildren(parentId: string): Promise<PaginatedResponse<Folder>>
  getFolderContents(id: string): Promise<FolderContentResponse>
}
