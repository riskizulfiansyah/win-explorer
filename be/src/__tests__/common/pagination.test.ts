import { describe, expect, test } from 'bun:test'
import { paginate, DEFAULT_LIMIT, encodeCursor, decodeCursor } from '../../common/pagination'

describe('paginate', () => {
    test('returns empty when rows is empty', () => {
        const result = paginate([], DEFAULT_LIMIT)
        expect(result.items).toEqual([])
        expect(result.hasMore).toBe(false)
    })

    test('returns all items when rows count equals limit', () => {
        const rows = Array.from({ length: DEFAULT_LIMIT }, (_, i) => ({ id: i }))
        const result = paginate(rows, DEFAULT_LIMIT)
        expect(result.items).toHaveLength(DEFAULT_LIMIT)
        expect(result.hasMore).toBe(false)
    })

    test('returns all items when rows count is less than limit', () => {
        const rows = Array.from({ length: 3 }, (_, i) => ({ id: i }))
        const result = paginate(rows, 10)
        expect(result.items).toHaveLength(3)
        expect(result.hasMore).toBe(false)
    })

    test('slices items and sets hasMore when rows exceed limit', () => {
        const rows = Array.from({ length: 5 }, (_, i) => ({ id: i }))
        const result = paginate(rows, 3)
        expect(result.items).toHaveLength(3)
        expect(result.items.map(r => r.id)).toEqual([0, 1, 2])
        expect(result.hasMore).toBe(true)
    })

    test('works with custom limit', () => {
        const rows = Array.from({ length: 5 }, (_, i) => ({ id: i }))
        const result = paginate(rows, 1)
        expect(result.items).toHaveLength(1)
        expect(result.items[0].id).toBe(0)
        expect(result.hasMore).toBe(true)
    })
})

describe('encodeCursor', () => {
    test('encodes createdAt ISO string and id separated by underscore', () => {
        const result = encodeCursor({ createdAt: new Date('2024-01-15T10:30:00.000Z'), id: 'abc-123' })
        expect(result).toBe('2024-01-15T10:30:00.000Z_abc-123')
    })
})

describe('decodeCursor', () => {
    test('decodes cursor string into cursorDate and cursorId', () => {
        const result = decodeCursor('2024-01-15T10:30:00.000Z_abc-123')
        expect(result.cursorDate).toEqual(new Date('2024-01-15T10:30:00.000Z'))
        expect(result.cursorId).toBe('abc-123')
    })
})

describe('encodeCursor / decodeCursor roundtrip', () => {
    test('roundtrips correctly', () => {
        const encoded = encodeCursor({ createdAt: new Date('2024-06-01T12:00:00.000Z'), id: 'uuid-here' })
        const decoded = decodeCursor(encoded)
        expect(decoded.cursorDate.getTime()).toBe(new Date('2024-06-01T12:00:00.000Z').getTime())
        expect(decoded.cursorId).toBe('uuid-here')
    })
})
