export const DEFAULT_LIMIT = 50

export function paginate<T>(rows: T[], limit: number): { items: T[]; hasMore: boolean } {
    const hasMore = rows.length > limit
    return { items: hasMore ? rows.slice(0, limit) : rows, hasMore }
}