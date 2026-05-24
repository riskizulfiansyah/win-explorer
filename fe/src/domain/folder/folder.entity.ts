export interface Folder {
  id: string
  name: string
  parentId: string | null
  hasChildren: boolean
  type: 'folder'
  createdAt: string
  updatedAt: string
}

export interface PaginatedResponse<T> {
  data: T[]
  meta: {
    nextCursor: string | null
    hasMore: boolean
  }
}
