import { execFileSync } from 'node:child_process'
import {
    cpSync,
    existsSync,
    mkdirSync,
    readdirSync,
    readFileSync,
    renameSync,
    rmSync,
    writeFileSync,
} from 'node:fs'
import { join, resolve } from 'node:path'
import { hash } from '@sonolus/core'

const root = resolve(import.meta.dirname, '..')
const distDir = join(root, 'dist')
const packDir = join(root, 'pack')
const docsDir = join(root, 'docs')
const stagingDocsDir = join(root, '.docs-build')

const SERVER_ADDRESS = (
    process.env.SONOLUS_SERVER_ADDRESS ?? 'https://maxthumbwood.github.io/sonolus-fnf-psych-engine'
).replace(/\/+$/, '')
const SERVER_SOURCE = `${SERVER_ADDRESS}/`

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

// 1. Prepare clean pack/ directory (db.json + repository/)
rmSync(packDir, { recursive: true, force: true })
mkdirSync(join(packDir, 'repository'), { recursive: true })

const freePackDir = join(root, 'node_modules', '@sonolus', 'free-pack', 'pack')
const freeRepoDir = join(freePackDir, 'repository')
const freeDb = JSON.parse(readFileSync(join(freePackDir, 'db.json'), 'utf8'))

cpSync(freeRepoDir, join(packDir, 'repository'), { recursive: true })

const addRepoFile = (buffer: Buffer) => {
    const h = hash(buffer)
    writeFileSync(join(packDir, 'repository', h), buffer)
    return { hash: h, url: `/sonolus/repository/${h}` }
}

// Engine compiled binaries
const configSrl = addRepoFile(readFileSync(join(distDir, 'EngineConfiguration')))
const playDataSrl = addRepoFile(readFileSync(join(distDir, 'EnginePlayData')))
const watchDataSrl = addRepoFile(readFileSync(join(distDir, 'EngineWatchData')))
const previewDataSrl = addRepoFile(readFileSync(join(distDir, 'EnginePreviewData')))
const tutorialDataSrl = addRepoFile(readFileSync(join(distDir, 'EngineTutorialData')))
const demoLevelDataSrl = addRepoFile(readFileSync(join(distDir, 'LevelData')))

// Custom FNF Classic Skin (original FNF arrows, grey receptors, glowing confirm, sustains, hurt notes)
const fnfSkinThumbSrl = addRepoFile(readFileSync(join(root, 'assets', 'skin', 'fnf-classic-thumb.png')))
// Optional locally supplied stage skin. The engine stays usable with the base skin.
// Only publish generated server/collection assets when you have distribution rights.
const stageSkinDir = process.env.FNF_STAGE_SKIN_DIR
const fnfSkinDataPath = stageSkinDir ? join(stageSkinDir, 'fnf-stage-data.gz') : join(root, 'assets', 'skin', 'fnf-classic-data.gz')
const fnfSkinTexturePath = stageSkinDir ? join(stageSkinDir, 'fnf-stage-texture.png') : join(root, 'assets', 'skin', 'fnf-classic-texture.png')
if (!existsSync(fnfSkinDataPath) || !existsSync(fnfSkinTexturePath)) {
    throw new Error('Stage skin data or texture missing; run scripts/build-stage-skin.py first.')
}
const fnfSkinDataSrl = addRepoFile(readFileSync(fnfSkinDataPath))
const fnfSkinTexSrl = addRepoFile(readFileSync(fnfSkinTexturePath))

const fnfSkinItem = {
    name: 'fnf-classic',
    version: 4,
    title: { en: 'FNF Classic Arrows' },
    subtitle: { en: 'Original Friday Night Funkin\' Notes' },
    author: { en: 'MaxThumbwood' },
    tags: [{ title: { en: 'FNF' } }, { title: { en: 'Arrows' } }],
    description: {
        en: 'Original Friday Night Funkin\' 4K arrows, grey idle receptors, glowing confirm arrows, sustain beams, Hurt Notes, and Psych Health Bar.',
    },
    thumbnail: fnfSkinThumbSrl,
    data: fnfSkinDataSrl,
    texture: fnfSkinTexSrl,
}

// Custom FNF / Psych Engine Effect pack (hitsound, missnote, stage)
const fnfEffectDataSrl = addRepoFile(
    readFileSync(join(root, 'assets', 'effect', 'fnf-classic-data.gz')),
)
const fnfEffectAudioSrl = addRepoFile(
    readFileSync(join(root, 'assets', 'effect', 'fnf-classic-audio.zip')),
)

const fnfEffectItem = {
    name: 'fnf-classic',
    version: 5,
    title: { en: 'FNF / Psych SFX' },
    subtitle: { en: 'Original Hitsound & Miss Effects' },
    author: { en: 'MaxThumbwood' },
    tags: [{ title: { en: 'FNF' } }, { title: { en: 'Psych' } }],
    description: {
        en: 'Psych Engine hit sound, original Friday Night Funkin\' missnote buzz, and menu tick SFX.',
    },
    thumbnail: fnfSkinThumbSrl,
    data: fnfEffectDataSrl,
    audio: fnfEffectAudioSrl,
}

const defaultBg = freeDb.backgrounds[0]
const defaultParticle =
    freeDb.particles.find((p: { name: string }) => p.name === 'pixel') ?? freeDb.particles[0]

const engineItem = {
    name: 'fnf-psych-engine',
    version: 13,
    title: { en: 'FNF / Psych Engine' },
    subtitle: { en: '4K Friday Night Funkin\' Engine' },
    author: { en: 'MaxThumbwood' },
    tags: [{ title: { en: '4K' } }, { title: { en: 'FNF' } }, { title: { en: 'Psych' } }],
    description: {
        en: 'Custom Friday Night Funkin\' / Psych Engine for Sonolus.\n\nFeatures:\n- Original FNF arrows, confirm glow, sustains, and Psych SFX\n- 4-Lane Full Screen touch control (or On Strumline in Options)\n- FNF-style transparent lanes; optional downloadable character-stage skin\n- Upscroll & Downscroll, Middlescroll, Opponent Strumline, Ghost Tapping\n- Hurt Notes (Mines), BPM & Scroll Speed changes, Camera Beat Bop, Psych Health Bar\n- Play, Watch, Preview, and Tutorial modes',
    },
    skin: fnfSkinItem.name,
    background: defaultBg.name,
    effect: fnfEffectItem.name,
    particle: defaultParticle.name,
    thumbnail: fnfSkinThumbSrl,
    playData: playDataSrl,
    watchData: watchDataSrl,
    previewData: previewDataSrl,
    tutorialData: tutorialDataSrl,
    configuration: configSrl,
}

// Level 1 (Featured): Blammed (Hard) — Official Psych Engine Chart + Audio
const blammedBgmSrl = addRepoFile(readFileSync(join(root, 'assets', 'levels', 'blammed.mp3')))
const blammedDataSrl = addRepoFile(
    readFileSync(join(root, 'assets', 'levels', 'blammed-hard.LevelData')),
)

const blammedLevelItem = {
    name: 'fnf-psych-blammed-hard',
    version: 1,
    rating: 18,
    engine: engineItem.name,
    useSkin: { useDefault: true },
    useBackground: { useDefault: true },
    useEffect: { useDefault: true },
    useParticle: { useDefault: true },
    title: { en: 'Blammed (Hard)' },
    artists: { en: 'Kawai Sprite (Week 3 - Pico)' },
    author: { en: 'FNF / Psych Engine' },
    tags: [{ title: { en: 'Hard' } }, { title: { en: 'Week 3' } }, { title: { en: '165 BPM' } }],
    description: {
        en: 'Blammed (Hard) from Friday Night Funkin\' Week 3! 165 BPM, full Pico vs Boyfriend call-and-response with sustains. Play with 4-Lane Full Screen touch controls or switch to On Strumline in Options.',
    },
    cover: fnfSkinThumbSrl,
    bgm: blammedBgmSrl,
    data: blammedDataSrl,
}

// Level 2: Funky Beat Demo
const demoBgmPath = existsSync(join(root, 'assets', 'funky-demo.mp3'))
    ? join(root, 'assets', 'funky-demo.mp3')
    : join(root, 'node_modules', '@sonolus', 'sonolus.js', 'dist', 'res', 'silence.mp3')
const demoBgmSrl = addRepoFile(readFileSync(demoBgmPath))

const demoLevelItem = {
    name: 'fnf-psych-funky-demo',
    version: 1,
    rating: 12,
    engine: engineItem.name,
    useSkin: { useDefault: true },
    useBackground: { useDefault: true },
    useEffect: { useDefault: true },
    useParticle: { useDefault: true },
    title: { en: 'Funky Beat Demo' },
    artists: { en: 'FNF / Psych Engine Demo (128 -> 144 BPM)' },
    author: { en: 'MaxThumbwood' },
    tags: [{ title: { en: 'Demo' } }, { title: { en: 'Hurt Notes' } }, { title: { en: 'Psych' } }],
    description: {
        en: 'Playable FNF / Psych Engine showcase level! Includes opponent call-and-response, sustain holds, Hurt Notes (avoid red arrows!), a 128 -> 144 BPM shift, scroll speed change, and Camera Zoom events.',
    },
    cover: fnfSkinThumbSrl,
    bgm: demoBgmSrl,
    data: demoLevelDataSrl,
}

// The bundled test level is a work in progress, not a complete Psych script port.
const akageDir = process.env.AKAGE_DRAFT_DIR ?? join(root, 'assets', 'akage')
let akageSkinItem: typeof fnfSkinItem | undefined
let akageLevelItem: typeof demoLevelItem | undefined
if (akageDir) {
    const file = (part: string) => addRepoFile(readFileSync(join(akageDir, part)))
    const cover = file('level/cover.png')
    akageSkinItem = {
        ...fnfSkinItem,
        name: 'fnf-akage-preview',
        title: { en: 'AKAGE Preview Skin' },
        subtitle: { en: 'Directional poses and stage' },
        author: { en: 'iHasa, netuki and AKAGE team' },
        description: { en: 'Preview stage and character poses based on AKAGE(FANMOD). This does not reproduce all source animations or effects.' },
        thumbnail: cover,
        data: file('skin/fnf-stage-data.gz'),
        texture: file('skin/fnf-stage-texture.png'),
    }
    akageLevelItem = {
        ...demoLevelItem,
        name: 'fnf-akage-preview',
        title: { en: 'AKAGE (Preview)' },
        artists: { en: 'SmilyBruh' },
        author: { en: 'iHasa, netuki, skitty, Oren' },
        tags: [{ title: { en: 'Preview' } }, { title: { en: '195 BPM' } }],
        description: { en: 'Work in progress: original chart and music, animated character swaps, timed lyrics, stage sprites, flashes, camera cues, note-centering and HUD fades. Rendering and scripted behavior are approximations and require Sonolus app testing.' },
        useSkin: { useDefault: false, item: akageSkinItem.name } as any,
        cover,
        bgm: file('level/akage.mp3'),
        data: file('level/akage.LevelData'),
    }
}

const db = {
    info: {
        title: { en: 'FNF / Psych Engine Server' },
        description: {
            en: 'Custom Friday Night Funkin\' / Psych Engine server for Sonolus! Features Blammed (Hard), original FNF arrows & SFX, and 4-Lane Full Screen touch controls.',
        },
        banner: fnfSkinThumbSrl,
    },
    posts: [
        {
            name: 'welcome',
            version: 1,
            title: { en: 'Blammed (Hard) + Original FNF Arrows & 4-Lane Touch!' },
            time: Date.now(),
            author: { en: 'MaxThumbwood' },
            tags: [{ title: { en: 'Update' } }],
            description: {
                en: 'Now live: Blammed (Hard) with full audio, original FNF Classic arrows & Psych SFX, and 4-Lane Full Screen touch controls (tap anywhere in the 4 screen columns, or switch to On Strumline in Engine Options).',
            },
            thumbnail: fnfSkinThumbSrl,
        },
    ],
    playlists: [],
    levels: [blammedLevelItem, demoLevelItem, ...(akageLevelItem ? [akageLevelItem] : [])],
    skins: [fnfSkinItem, ...(akageSkinItem ? [akageSkinItem] : []), ...freeDb.skins],
    backgrounds: freeDb.backgrounds,
    effects: [fnfEffectItem, ...freeDb.effects],
    particles: freeDb.particles,
    engines: [engineItem],
    replays: [],
}

writeFileSync(join(packDir, 'db.json'), JSON.stringify(db, null, 2), 'utf8')

// 2. Generate official static Sonolus server into docs/ using @sonolus/generate-static
rmSync(stagingDocsDir, { recursive: true, force: true })
execFileSync(
    'npx',
    ['sonolus-generate-static', '-i', packDir, '-o', stagingDocsDir, '-a', SERVER_SOURCE],
    { cwd: root, stdio: 'inherit' },
)

// 2b. Make all /sonolus/repository/ SRL URLs full absolute HTTPS URLs
const rewriteUrls = (dir: string) => {
    const entries = readdirSync(dir, { withFileTypes: true })
    for (const entry of entries) {
        const full = join(dir, entry.name)
        if (entry.isDirectory()) {
            if (entry.name === 'repository') continue
            rewriteUrls(full)
        } else {
            const text = readFileSync(full, 'utf8')
            if (text.includes('"/sonolus/repository/')) {
                writeFileSync(
                    full,
                    text.replaceAll('"/sonolus/repository/', `"${SERVER_ADDRESS}/sonolus/repository/`),
                    'utf8',
                )
            }
        }
    }
}
if (!existsSync(join(stagingDocsDir, 'sonolus', 'package'))) {
    throw new Error('Static generation failed; existing docs were left unchanged.')
}
rewriteUrls(join(stagingDocsDir, 'sonolus'))

// 3. Add .nojekyll so GitHub Pages serves extensionless Sonolus endpoints cleanly
writeFileSync(join(stagingDocsDir, '.nojekyll'), '', 'utf8')

// 4. Write landing page docs/index.html
const stripped = SERVER_ADDRESS.replace(/^https?:\/\//, '')
const deepLink = `https://open.sonolus.com/${stripped}`

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>FNF / Psych Engine — Sonolus Custom Server</title>
  <style>
    :root { color-scheme: dark; }
    body {
      margin: 0; font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
      background: radial-gradient(circle at top, #1f1438, #0c0a14 70%);
      color: #f4f2ff; min-height: 100vh; display: grid; place-items: center; padding: 24px;
    }
    .card {
      max-width: 620px; width: 100%; background: rgba(24, 20, 40, 0.9);
      border: 1px solid rgba(168, 132, 255, 0.25); border-radius: 20px;
      padding: 32px; box-shadow: 0 24px 64px rgba(0, 0, 0, 0.5);
    }
    h1 { margin: 0 0 8px; font-size: 1.9rem; }
    .sub { color: #b8aed6; margin: 0 0 24px; line-height: 1.5; }
    .arrows { display: flex; gap: 10px; margin-bottom: 20px; font-weight: 700; font-size: 0.9rem; }
    .pill { padding: 6px 12px; border-radius: 999px; }
    .p { background: rgba(194, 75, 153, 0.22); color: #f48fd0; border: 1px solid #c24b99; }
    .c { background: rgba(0, 255, 255, 0.16); color: #7ef9ff; border: 1px solid #00d2ff; }
    .g { background: rgba(18, 250, 5, 0.16); color: #7dff78; border: 1px solid #12fa05; }
    .r { background: rgba(249, 57, 63, 0.18); color: #ff8085; border: 1px solid #f9393f; }
    .btn {
      display: inline-block; text-decoration: none; font-weight: 700;
      padding: 14px 22px; border-radius: 12px; margin: 0 10px 12px 0;
      background: linear-gradient(135deg, #8b5cf6, #ec4899); color: #fff;
    }
    .btn.secondary { background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.18); }
    .url-box {
      background: rgba(0,0,0,0.35); border: 1px solid rgba(255,255,255,0.15);
      border-radius: 10px; padding: 12px 14px; font-family: ui-monospace, monospace;
      font-size: 0.9rem; word-break: break-all; margin: 12px 0 20px; user-select: all;
    }
    ul { color: #d6d0ea; line-height: 1.7; padding-left: 20px; margin: 8px 0 0; }
  </style>
</head>
<body>
  <main class="card">
    <div class="arrows">
      <span class="pill p">← LEFT</span>
      <span class="pill c">↓ DOWN</span>
      <span class="pill g">↑ UP</span>
      <span class="pill r">→ RIGHT</span>
    </div>
    <h1>FNF / Psych Engine for Sonolus</h1>
    <p class="sub">
      Play <strong>Blammed (Hard)</strong>, <strong>Funky Beat Demo</strong>, and <strong>AKAGE (Preview)</strong> directly in Sonolus with original FNF arrows, Psych SFX, and 4-Lane Full Screen touch controls.
    </p>
    <div>
      <a class="btn" href="${deepLink}">Open Directly in Sonolus App</a>
      <a class="btn secondary" href="./sonolus-fnf-psych-engine.scp">Download .scp Package</a>
    </div>
    <p style="margin: 14px 0 4px; font-weight: 600;">Custom Server URL (paste in Sonolus → Custom Servers → Add):</p>
    <div class="url-box">${SERVER_ADDRESS}</div>
    <p style="margin: 0 0 6px; font-weight: 600;">What's Included:</p>
    <ul>
      <li><strong>Blammed (Hard)</strong> — Week 3 Pico vs BF, 165 BPM, full song audio</li>
      <li><strong>AKAGE (Preview)</strong> — work-in-progress test level; effects are approximate</li>
      <li><strong>Original FNF Classic Arrows &amp; Psych SFX</strong> (hitsound + missnote buzz)</li>
      <li><strong>4-Lane Full Screen Touch Control</strong> option (or switch to On Strumline)</li>
      <li>Upscroll/Downscroll, Middlescroll, Ghost Tapping, Hurt Notes &amp; Camera Beat Bop</li>
    </ul>
  </main>
</body>
</html>
`

writeFileSync(join(stagingDocsDir, 'index.html'), html, 'utf8')
// Replace the deployed directory only after generation and validation succeed.
rmSync(docsDir, { recursive: true, force: true })
renameSync(stagingDocsDir, docsDir)
console.log(`Static Sonolus server generated in ${docsDir} for ${SERVER_ADDRESS}`)
