import { pgTable, varchar, timestamp, AnyPgColumn, bigint, uuid, index } from 'drizzle-orm/pg-core'

export const folders = pgTable('folders', {
    id: uuid('id').primaryKey().defaultRandom(),
    name: varchar('name', { length: 255 }).notNull(),
    parentId: uuid('parent_id').references((): AnyPgColumn => folders.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull().$onUpdate(() => new Date()),
    deletedAt: timestamp('deleted_at', { withTimezone: true }),
}, (table) => [
    index('idx_folders_parent_id').on(table.parentId),
    index('idx_folders_name').on(table.name),
])

export const files = pgTable('files', {
    id: uuid('id').primaryKey().defaultRandom(),
    name: varchar('name', { length: 255 }).notNull(),
    mimeType: varchar('mime_type', { length: 127 }),
    size: bigint('size', { mode: 'number' }),
    folderId: uuid('folder_id').notNull().references(() => folders.id, { onDelete: 'cascade' }),
    storagePath: varchar('storage_path', { length: 1024 }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull().$onUpdate(() => new Date()),
    deletedAt: timestamp('deleted_at', { withTimezone: true }),
})

export type Folder = typeof folders.$inferSelect
export type NewFolder = typeof folders.$inferInsert
export type File = typeof files.$inferSelect
export type NewFile = typeof files.$inferInsert