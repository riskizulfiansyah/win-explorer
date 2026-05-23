import db from '../../db'
import { folders } from '../../db/schema'
import { eq, isNull, ilike } from 'drizzle-orm'
import type { Folder } from '../../db/schema'

const folderRepository = {
    findRoots(): Promise<Folder[]> {
        return db
            .select()
            .from(folders)
            .where(isNull(folders.parentId))
    },

    findChildren(parentId: string): Promise<Folder[]> {
        return db
            .select()
            .from(folders)
            .where(eq(folders.parentId, parentId))
    },

    findByName(name: string): Promise<Folder[]> {
        return db
            .select()
            .from(folders)
            .where(ilike(folders.name, `%${name}%`))
    },
}

export default folderRepository