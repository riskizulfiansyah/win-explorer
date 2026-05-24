import db from '../../db'
import { files } from '../../db/schema'
import { eq, and, isNull, gt, or, sql, getTableColumns } from 'drizzle-orm'
import type { File, NewFile } from '../../db/schema'
import type { CursorParams } from '../../common/pagination'
import { DEFAULT_LIMIT } from '../../common/pagination'

function cursorCondition(cursor: CursorParams) {
    return or(
        gt(files.createdAt, cursor.cursorDate),
        and(
            sql`${files.createdAt} = ${cursor.cursorDate}`,
            gt(files.id, cursor.cursorId),
        )
    )
}

const fileRepository = {
    findByFolderId(folderId: string, limit: number = DEFAULT_LIMIT, cursor?: CursorParams): Promise<File[]> {
        const where = cursor
            ? and(eq(files.folderId, folderId), isNull(files.deletedAt), cursorCondition(cursor))
            : and(eq(files.folderId, folderId), isNull(files.deletedAt))

        return db
            .select(getTableColumns(files))
            .from(files)
            .where(where)
            .orderBy(files.createdAt, files.id)
            .limit(limit + 1)
    },

    findById(id: string): Promise<File | undefined> {
        return db
            .select(getTableColumns(files))
            .from(files)
            .where(and(eq(files.id, id), isNull(files.deletedAt)))
            .limit(1)
            .then(r => r[0])
    },

    insert(data: NewFile): Promise<File> {
        return db
            .insert(files)
            .values(data)
            .returning()
            .then(r => r[0])
    },

    updateName(id: string, name: string): Promise<File | undefined> {
        return db
            .update(files)
            .set({ name })
            .where(and(eq(files.id, id), isNull(files.deletedAt)))
            .returning()
            .then(r => r[0])
    },

    softDelete(id: string): Promise<File | undefined> {
        return db
            .update(files)
            .set({ deletedAt: new Date() })
            .where(eq(files.id, id))
            .returning()
            .then(r => r[0])
    },
}

export default fileRepository
