import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { gzipSync } from 'node:zlib'
import { hash } from '@sonolus/core'

const root = resolve(import.meta.dirname, '..')
const distDir = join(root, 'dist')
const tmpDir = join(distDir, '.scp-staging')
const outFile = join(distDir, 'sonolus-fnf-psych-engine.scp')

const requiredArtifacts = [
    'EngineConfiguration',
    'EnginePlayData',
    'EngineWatchData',
    'EnginePreviewData',
    'EngineTutorialData',
    'LevelData',
]

for (const file of requiredArtifacts) {
    if (!existsSync(join(distDir, file))) {
        console.error(`Missing compiled artifact dist/${file}. Run "npm run build" first.`)
        process.exit(1)
    }
}

rmSync(tmpDir, { recursive: true, force: true })
mkdirSync(join(tmpDir, 'sonolus', 'repository'), { recursive: true })
mkdirSync(join(tmpDir, 'sonolus', 'engines'), { recursive: true })
mkdirSync(join(tmpDir, 'sonolus', 'levels'), { recursive: true })
mkdirSync(join(tmpDir, 'sonolus', 'skins'), { recursive: true })
mkdirSync(join(tmpDir, 'sonolus', 'backgrounds'), { recursive: true })
mkdirSync(join(tmpDir, 'sonolus', 'effects'), { recursive: true })
mkdirSync(join(tmpDir, 'sonolus', 'particles'), { recursive: true })

const addRepoFile = (buffer: Buffer) => {
    const h = hash(buffer)
    writeFileSync(join(tmpDir, 'sonolus', 'repository', h), buffer)
    return { hash: h, url: `/sonolus/repository/${h}` }
}

const addJsonRepo = (obj: unknown) =>
    addRepoFile(gzipSync(Buffer.from(JSON.stringify(obj), 'utf8')))

// Pull default skin/background/effect/particle from @sonolus/free-pack
const freePackDir = join(root, 'node_modules', '@sonolus', 'free-pack', 'pack')
const freeRepoDir = join(freePackDir, 'repository')
const freeDb = JSON.parse(readFileSync(join(freePackDir, 'db.json'), 'utf8'))

const copySrl = (srl: { hash: string; url: string }) => {
    const src = join(freeRepoDir, srl.hash)
    if (existsSync(src)) {
        cpSync(src, join(tmpDir, 'sonolus', 'repository', srl.hash))
    }
    return { hash: srl.hash, url: `/sonolus/repository/${srl.hash}` }
}

const rawSkin = freeDb.skins[0]
const rawBg = freeDb.backgrounds[0]
const rawEffect = freeDb.effects[0]
const rawParticle = freeDb.particles[0]

const skinItem = {
    name: rawSkin.name,
    version: rawSkin.version,
    title: rawSkin.title.en ?? 'Pixel',
    subtitle: rawSkin.subtitle.en ?? 'Sonolus Free Pack',
    author: rawSkin.author.en ?? 'Sonolus',
    tags: [],
    thumbnail: copySrl(rawSkin.thumbnail),
    data: copySrl(rawSkin.data),
    texture: copySrl(rawSkin.texture),
}

const bgItem = {
    name: rawBg.name,
    version: rawBg.version,
    title: rawBg.title.en ?? 'Dark',
    subtitle: rawBg.subtitle.en ?? 'Sonolus Free Pack',
    author: rawBg.author.en ?? 'Sonolus',
    tags: [],
    thumbnail: copySrl(rawBg.thumbnail),
    data: copySrl(rawBg.data),
    image: copySrl(rawBg.image),
    configuration: copySrl(rawBg.configuration),
}

const effectItem = {
    name: rawEffect.name,
    version: rawEffect.version,
    title: rawEffect.title.en ?? '8-bit',
    subtitle: rawEffect.subtitle.en ?? 'Sonolus Free Pack',
    author: rawEffect.author.en ?? 'Sonolus',
    tags: [],
    thumbnail: copySrl(rawEffect.thumbnail),
    data: copySrl(rawEffect.data),
    audio: copySrl(rawEffect.audio),
}

const particleItem = {
    name: rawParticle.name,
    version: rawParticle.version,
    title: rawParticle.title.en ?? 'Pixel',
    subtitle: rawParticle.subtitle.en ?? 'Sonolus Free Pack',
    author: rawParticle.author.en ?? 'Sonolus',
    tags: [],
    thumbnail: copySrl(rawParticle.thumbnail),
    data: copySrl(rawParticle.data),
    texture: copySrl(rawParticle.texture),
}

const configSrl = addRepoFile(readFileSync(join(distDir, 'EngineConfiguration')))
const playDataSrl = addRepoFile(readFileSync(join(distDir, 'EnginePlayData')))
const watchDataSrl = addRepoFile(readFileSync(join(distDir, 'EngineWatchData')))
const previewDataSrl = addRepoFile(readFileSync(join(distDir, 'EnginePreviewData')))
const tutorialDataSrl = addRepoFile(readFileSync(join(distDir, 'EngineTutorialData')))
const levelDataSrl = addRepoFile(readFileSync(join(distDir, 'LevelData')))
const bgmPath = existsSync(join(root, 'assets', 'funky-demo.mp3'))
    ? join(root, 'assets', 'funky-demo.mp3')
    : join(root, 'node_modules', '@sonolus', 'sonolus.js', 'dist', 'res', 'silence.mp3')
const bgmSrl = addRepoFile(readFileSync(bgmPath))

const engineItem = {
    name: 'fnf-psych-engine',
    version: 13,
    title: 'FNF / Psych Engine',
    subtitle: '4K Friday Night Funkin\' Engine',
    author: 'MaxThumbwood',
    tags: [{ title: '4K' }, { title: 'FNF' }, { title: 'Psych' }],
    skin: skinItem,
    background: bgItem,
    effect: effectItem,
    particle: particleItem,
    thumbnail: skinItem.thumbnail,
    playData: playDataSrl,
    watchData: watchDataSrl,
    previewData: previewDataSrl,
    tutorialData: tutorialDataSrl,
    configuration: configSrl,
}

const levelItem = {
    name: 'fnf-psych-funky-demo',
    version: 1,
    rating: 12,
    engine: engineItem,
    useSkin: { useDefault: true },
    useBackground: { useDefault: true },
    useEffect: { useDefault: true },
    useParticle: { useDefault: true },
    title: 'Funky Beat Demo',
    artists: 'FNF / Psych Engine Demo',
    author: 'MaxThumbwood',
    tags: [{ title: 'Demo' }, { title: '128-144 BPM' }],
    cover: skinItem.thumbnail,
    bgm: bgmSrl,
    data: levelDataSrl,
}

const writeList = (folder: string, items: unknown[]) => {
    writeFileSync(
        join(tmpDir, 'sonolus', folder, 'list'),
        gzipSync(Buffer.from(JSON.stringify({ pageCount: 1, items }), 'utf8')),
    )
}

const writeItemDetail = (folder: string, name: string, item: unknown) => {
    writeFileSync(
        join(tmpDir, 'sonolus', folder, name),
        gzipSync(
            Buffer.from(
                JSON.stringify({
                    item,
                    description: 'Custom Friday Night Funkin\' / Psych Engine for Sonolus.',
                    actions: [],
                    hasCommunity: false,
                    leaderboards: [],
                    sections: [],
                }),
                'utf8',
            ),
        ),
    )
}

writeList('skins', [skinItem])
writeList('backgrounds', [bgItem])
writeList('effects', [effectItem])
writeList('particles', [particleItem])
writeList('engines', [engineItem])
writeList('levels', [levelItem])

writeItemDetail('skins', skinItem.name, skinItem)
writeItemDetail('backgrounds', bgItem.name, bgItem)
writeItemDetail('effects', effectItem.name, effectItem)
writeItemDetail('particles', particleItem.name, particleItem)
writeItemDetail('engines', engineItem.name, engineItem)
writeItemDetail('levels', levelItem.name, levelItem)

// Create .scp (standard ZIP archive) using Python's zipfile module
rmSync(outFile, { force: true })
execFileSync(
    'python3',
    [
        '-c',
        `import os, sys, zipfile
src, out = sys.argv[1], sys.argv[2]
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as zf:
    for root_dir, _, files in os.walk(src):
        for f in files:
            full = os.path.join(root_dir, f)
            zf.write(full, os.path.relpath(full, src))
`,
        tmpDir,
        outFile,
    ],
    { stdio: 'inherit' },
)

rmSync(tmpDir, { recursive: true, force: true })

const sha = createHash('sha256').update(readFileSync(outFile)).digest('hex').slice(0, 12)
console.log(`Packed Sonolus Collection Package: ${outFile} (sha256: ${sha}...)`)
