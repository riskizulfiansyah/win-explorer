export interface FileItemData {
  id: string
  name: string
  folderId: string
  type: 'file'
  ext?: string
  mimeType: string | null
  size: number | null
  url: string
  createdAt: string
  updatedAt: string
}

export type FolderContentItem = {
  id: string
  name: string
  parentId: string | null
  type: 'folder'
  hasChildren: boolean
  createdAt: string
  updatedAt: string
} | FileItemData
