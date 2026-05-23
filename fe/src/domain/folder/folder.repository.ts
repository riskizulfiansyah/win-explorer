import type { Folder, PaginatedResponse } from './folder.entity'

export interface IFolderRepository {
  getRoots(): Promise<PaginatedResponse<Folder>>
  getChildren(parentId: string): Promise<PaginatedResponse<Folder>>
}
