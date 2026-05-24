import { describe, expect, test, beforeAll } from 'bun:test'

let getPublicUrl: (key: string) => string

beforeAll(async () => {
    process.env.S3_ENDPOINT = 'http://localhost:9000'
    process.env.S3_ACCESS_KEY = 'test'
    process.env.S3_SECRET_KEY = 'test'
    process.env.S3_BUCKET = 'test'
    process.env.S3_PUBLIC_DOMAIN = 'https://cdn.example.com'

    const mod = await import('../../storage/s3')
    getPublicUrl = mod.getPublicUrl
})

describe('getPublicUrl', () => {
    test('returns public URL for given key', () => {
        const url = getPublicUrl('folder/file.txt')
        expect(url).toBe('https://cdn.example.com/folder/file.txt')
    })

    test('handles nested path keys', () => {
        const url = getPublicUrl('a/b/c/document.pdf')
        expect(url).toBe('https://cdn.example.com/a/b/c/document.pdf')
    })
})
