import type { Folder, PaginatedResponse } from '@/domain/folder/folder.entity'
import type { IFolderRepository, FolderContentResponse } from '@/domain/folder/folder.repository'
import { ApiClient } from '../api.client'

export class FolderRepositoryImpl implements IFolderRepository {
  async getRoots(): Promise<PaginatedResponse<Folder>> {
    return ApiClient.get<PaginatedResponse<Folder>>('/api/v1/folders')
  }

  async getChildren(parentId: string): Promise<PaginatedResponse<Folder>> {
    return ApiClient.get<PaginatedResponse<Folder>>(`/api/v1/folders/${parentId}/children`)
  }

  async getFolderContents(id: string): Promise<FolderContentResponse> {
    return ApiClient.get<FolderContentResponse>(`/api/v1/folders/${id}`)
  }
}
