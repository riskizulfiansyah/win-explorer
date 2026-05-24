import db from './index'
import { folders, files } from './schema'
import { uploadFile, ensureBucket } from '../storage/s3'

const FILE_TEMPLATES = [
    { name: 'readme.md',       mime: 'text/markdown' },
    { name: 'index.ts',        mime: 'text/typescript' },
    { name: 'style.css',       mime: 'text/css' },
    { name: 'page.html',       mime: 'text/html' },
    { name: 'data.json',       mime: 'application/json' },
    { name: 'notes.txt',       mime: 'text/plain' },
    { name: 'photo.jpg',       mime: 'image/jpeg' },
    { name: 'image.png',       mime: 'image/png' },
    { name: 'icon.svg',        mime: 'image/svg+xml' },
    { name: 'report.pdf',      mime: 'application/pdf' },
    { name: 'data.csv',        mime: 'text/csv' },
    { name: 'config.yaml',     mime: 'text/yaml' },
    { name: 'script.js',       mime: 'text/javascript' },
    { name: 'draft.docx',      mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
    { name: 'spreadsheet.xlsx', mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
]

function random(min: number, max: number) {
    return Math.floor(Math.random() * (max - min + 1)) + min
}

function pickTemplates(count: number) {
    return [...FILE_TEMPLATES]
        .sort(() => Math.random() - 0.5)
        .slice(0, count)
}

async function seed() {
    console.log('🌱 seeding files into MinIO + DB...')

    await ensureBucket()
    await db.delete(files)

    const allFolders = await db.select().from(folders)

    for (const folder of allFolders) {
        const count = random(3, 5)
        const templates = pickTemplates(count)

        for (const template of templates) {
            const key = `${folder.id}/${crypto.randomUUID()}-${template.name}`
            const content = Buffer.from('x')

            await uploadFile(key, content, template.mime)

            await db.insert(files).values({
                name: template.name,
                mimeType: template.mime,
                size: content.length,
                folderId: folder.id,
                storagePath: key,
            })
        }

        console.log(`📄 ${count} files in ${folder.name}`)
    }

    console.log('✅ done!')
}

seed()
    .catch(console.error)
    .finally(() => process.exit(0))
