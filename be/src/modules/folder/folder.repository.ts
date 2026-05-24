import db from '../../db'
import { folders } from '../../db/schema'
import { eq, isNull, ilike, sql, or, and, gt, getTableColumns } from 'drizzle-orm'
import type { Folder } from '../../db/schema'
import type { CursorParams } from '../../common/pagination'
import { DEFAULT_LIMIT } from '../../common/pagination'

type FolderWithMeta = Folder & { hasChildren: boolean }

function cursorCondition(cursor: CursorParams) {
    return or(
        gt(folders.createdAt, cursor.cursorDate),
        and(
            sql`${folders.createdAt} = ${cursor.cursorDate}`,
            gt(folders.id, cursor.cursorId),
        )
    )
}

const folderSelect = {
    ...getTableColumns(folders),
    hasChildren: sql<boolean>`EXISTS (
    SELECT 1 FROM folders f2 WHERE f2.parent_id = folders.id
  )`,
}

const folderRepository = {
    findRoots(limit: number = DEFAULT_LIMIT, cursor?: CursorParams): Promise<FolderWithMeta[]> {
        const where = cursor
            ? and(isNull(folders.parentId), cursorCondition(cursor))
            : isNull(folders.parentId)

        return db
            .select(folderSelect)
            .from(folders)
            .where(where)
            .orderBy(folders.createdAt, folders.id)
            .limit(limit + 1)
    },

    findChildren(parentId: string, limit: number = DEFAULT_LIMIT, cursor?: CursorParams): Promise<FolderWithMeta[]> {
        const where = cursor
            ? and(eq(folders.parentId, parentId), cursorCondition(cursor))
            : eq(folders.parentId, parentId)

        return db
            .select(folderSelect)
            .from(folders)
            .where(where)
            .orderBy(folders.createdAt, folders.id)
            .limit(limit + 1)
    },

    findByName(name: string, limit: number = DEFAULT_LIMIT, cursor?: CursorParams): Promise<FolderWithMeta[]> {
        const where = cursor
            ? and(ilike(folders.name, `%${name}%`), cursorCondition(cursor))
            : ilike(folders.name, `%${name}%`)

        return db
            .select(folderSelect)
            .from(folders)
            .where(where)
            .orderBy(folders.createdAt, folders.id)
            .limit(limit + 1)
    },
}

export default folderRepository