export const DEFAULT_LIMIT = 50

export function paginate<T>(rows: T[], limit: number): { items: T[]; hasMore: boolean } {
    const hasMore = rows.length > limit
    return { items: hasMore ? rows.slice(0, limit) : rows, hasMore }
}

export type CursorParams = {
    cursorDate: Date
    cursorId: string
}

export function encodeCursor(row: { createdAt: Date; id: string }): string {
    return `${row.createdAt.toISOString()}_${row.id}`
}

export function decodeCursor(cursor: string): CursorParams {
    const sep = cursor.lastIndexOf('_')
    const cursorDate = new Date(cursor.slice(0, sep))
    const cursorId = cursor.slice(sep + 1)
    return { cursorDate, cursorId }
}

export type PaginatedResponse<T> = {
    data: T[]
    meta: {
        nextCursor: string | null
        hasMore: boolean
    }
}