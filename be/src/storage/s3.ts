import 'dotenv/config'
import {
    S3Client,
    PutObjectCommand,
    GetObjectCommand,
    DeleteObjectCommand,
    ListObjectsV2Command,
    CreateBucketCommand,
} from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

const endpoint = process.env.S3_ENDPOINT
const region = process.env.S3_REGION || 'us-east-1'
const accessKeyId = process.env.S3_ACCESS_KEY
const secretAccessKey = process.env.S3_SECRET_KEY
const bucket = process.env.S3_BUCKET
const publicDomain = process.env.S3_PUBLIC_DOMAIN

if (!endpoint) throw new Error('S3_ENDPOINT is required')
if (!accessKeyId) throw new Error('S3_ACCESS_KEY is required')
if (!secretAccessKey) throw new Error('S3_SECRET_KEY is required')
if (!bucket) throw new Error('S3_BUCKET is required')
if (!publicDomain) throw new Error('S3_PUBLIC_DOMAIN is required')

const s3Client = new S3Client({
    endpoint,
    region,
    credentials: { accessKeyId, secretAccessKey },
    forcePathStyle: true,
})

export async function uploadFile(key: string, buffer: Buffer, mimeType: string) {
    const command = new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: buffer,
        ContentType: mimeType,
    })
    return s3Client.send(command)
}

export async function deleteFile(key: string) {
    const command = new DeleteObjectCommand({
        Bucket: bucket,
        Key: key,
    })
    return s3Client.send(command)
}

export async function getPresignedDownloadUrl(key: string, expiresIn = 3600): Promise<string> {
    const command = new GetObjectCommand({
        Bucket: bucket,
        Key: key,
    })
    return getSignedUrl(s3Client, command, { expiresIn })
}

export async function getPresignedUploadUrl(key: string, expiresIn = 3600): Promise<string> {
    const command = new PutObjectCommand({
        Bucket: bucket,
        Key: key,
    })
    return getSignedUrl(s3Client, command, { expiresIn })
}

export function getPublicUrl(key: string): string {
    return `${publicDomain}/${key}`
}

export async function ensureBucket(): Promise<void> {
    try {
        await s3Client.send(new CreateBucketCommand({ Bucket: bucket }))
    } catch (e: unknown) {
        if (e instanceof Error && e.name === 'BucketAlreadyOwnedByYou') return
        throw e
    }
}

export async function testConnection(): Promise<boolean> {
    try {
        const command = new ListObjectsV2Command({
            Bucket: bucket,
            MaxKeys: 1,
        })
        await s3Client.send(command)
        return true
    } catch {
        return false
    }
}
