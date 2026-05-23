import db from './index'
import { folders } from './schema'

const ROOT_FOLDERS = ['Documents', 'Projects', 'Media']

const FOLDER_NAMES = [
    'Archives', 'Backup', 'Config', 'Data', 'Exports',
    'Imports', 'Logs', 'Reports', 'Resources', 'Scripts',
    'Templates', 'Uploads', 'Work', 'Personal', 'Shared',
    'Finance', 'Marketing', 'Design', 'Development', 'Research',
]

function random(min: number, max: number) {
    return Math.floor(Math.random() * (max - min + 1)) + min
}

function pickNames(count: number, exclude: string[] = []): string[] {
    return FOLDER_NAMES
        .filter(n => !exclude.includes(n))
        .sort(() => Math.random() - 0.5)
        .slice(0, count)
}

async function seedChildren(
    parentId: string,
    depth: number,
    maxDepth: number,
    usedNames: string[] = []
) {
    if (depth > maxDepth) return

    const names = pickNames(random(2, 4), usedNames)

    for (const name of names) {
        const [folder] = await db
            .insert(folders)
            .values({ name, parentId })
            .returning()

        await seedChildren(folder.id, depth + 1, maxDepth, names)
    }
}

async function seed() {
    console.log('🌱 seeding folders...')

    await db.delete(folders)

    for (const name of ROOT_FOLDERS) {
        const [root] = await db
            .insert(folders)
            .values({ name, parentId: null })
            .returning()

        console.log(`📁 seeding ${name}...`)
        await seedChildren(root.id, 1, random(3, 5), [name])
    }

    console.log('✅ done!')
}

seed()
    .catch(console.error)
    .finally(() => process.exit(0))