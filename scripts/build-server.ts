import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { hash } from '@sonolus/core'

const root = resolve(import.meta.dirname, '..')
const distDir = join(root, 'dist')
const packDir = join(root, 'pack')
const docsDir = join(root, 'docs')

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

// Copy all free-pack repository files into pack/repository
cpSync(freeRepoDir, join(packDir, 'repository'), { recursive: true })

const addRepoFile = (buffer: Buffer) => {
    const h = hash(buffer)
    writeFileSync(join(packDir, 'repository', h), buffer)
    return { hash: h, url: `/sonolus/repository/${h}` }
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

const defaultSkin = freeDb.skins[0]
const defaultBg = freeDb.backgrounds[0]
const defaultEffect = freeDb.effects[0]
const defaultParticle = freeDb.particles.find((p: { name: string }) => p.name === 'pixel') ?? freeDb.particles[0]

const engineItem = {
    name: 'fnf-psych-engine',
    version: 13,
    title: { en: 'FNF / Psych Engine' },
    subtitle: { en: '4K Friday Night Funkin\' Engine' },
    author: { en: 'MaxThumbwood' },
    tags: [{ title: { en: '4K' } }, { title: { en: 'FNF' } }, { title: { en: 'Psych' } }],
    description: {
        en: 'Custom Friday Night Funkin\' / Psych Engine for Sonolus.\n\nFeatures:\n- 4K FNF arrows (Left/Down/Up/Right) with Sick/Good/Bad/Miss judgments\n- Upscroll & Downscroll, Middlescroll, Opponent Strumline, Ghost Tapping\n- Hold / Sustain notes, Hurt Notes (Mines), BPM & Scroll Speed changes\n- Camera Beat Bop, Add Camera Zoom events, and Psych Health Bar\n- Play, Watch, Preview, and Tutorial modes',
    },
    skin: defaultSkin.name,
    background: defaultBg.name,
    effect: defaultEffect.name,
    particle: defaultParticle.name,
    thumbnail: defaultSkin.thumbnail,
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
    engine: engineItem.name,
    useSkin: { useDefault: true },
    useBackground: { useDefault: true },
    useEffect: { useDefault: true },
    useParticle: { useDefault: true },
    title: { en: 'Funky Beat Demo' },
    artists: { en: 'FNF / Psych Engine Demo (128 -> 144 BPM)' },
    author: { en: 'MaxThumbwood' },
    tags: [{ title: { en: 'Demo' } }, { title: { en: '4K' } }, { title: { en: 'Psych' } }],
    description: {
        en: 'Playable FNF / Psych Engine showcase level!\nIncludes opponent call-and-response, sustain holds, Hurt Notes (avoid red arrows!), a mid-song 128 -> 144 BPM shift, scroll speed change, and Camera Zoom events.',
    },
    cover: defaultSkin.thumbnail,
    bgm: bgmSrl,
    data: levelDataSrl,
}

const db = {
    info: {
        title: { en: 'FNF / Psych Engine Server' },
        description: {
            en: 'Custom Friday Night Funkin\' / Psych Engine server for Sonolus! Play the demo level, test the tutorial, or watch replays.',
        },
        banner: defaultBg.thumbnail,
    },
    posts: [
        {
            name: 'welcome',
            version: 1,
            title: { en: 'Welcome to FNF / Psych Engine!' },
            time: Date.now(),
            author: { en: 'MaxThumbwood' },
            tags: [{ title: { en: 'Info' } }],
            description: {
                en: 'Open Levels -> Funky Beat Demo to play immediately, or try Engines -> FNF / Psych Engine -> Tutorial to learn Tap, Hold, and Hurt Notes!',
            },
            thumbnail: defaultSkin.thumbnail,
        },
    ],
    playlists: [],
    levels: [levelItem],
    skins: freeDb.skins,
    backgrounds: freeDb.backgrounds,
    effects: freeDb.effects,
    particles: freeDb.particles,
    engines: [engineItem],
    replays: [],
}

writeFileSync(join(packDir, 'db.json'), JSON.stringify(db, null, 2), 'utf8')

// 2. Generate official static Sonolus server into docs/ using @sonolus/generate-static
rmSync(docsDir, { recursive: true, force: true })
execFileSync(
    'npx',
    ['sonolus-generate-static', '-i', packDir, '-o', docsDir, '-a', SERVER_SOURCE],
    { cwd: root, stdio: 'inherit' },
)

// 2b. Make all /sonolus/repository/ SRL URLs full absolute HTTPS URLs so every Sonolus client version resolves them unambiguously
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
rewriteUrls(join(docsDir, 'sonolus'))

// 3. Add .nojekyll so GitHub Pages serves extensionless Sonolus endpoints cleanly
writeFileSync(join(docsDir, '.nojekyll'), '', 'utf8')

// 4. Copy .scp package into docs/ if built
const scpSrc = join(distDir, 'sonolus-fnf-psych-engine.scp')
if (existsSync(scpSrc)) {
    cpSync(scpSrc, join(docsDir, 'sonolus-fnf-psych-engine.scp'))
}

// 5. Write landing page docs/index.html with direct "Open in Sonolus" button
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
      Connect directly from the <strong>Sonolus</strong> app to play the custom 4K Friday Night Funkin' / Psych Engine with Play, Watch, Preview, and Tutorial modes.
    </p>
    <div>
      <a class="btn" href="${deepLink}">Open Directly in Sonolus App</a>
      <a class="btn secondary" href="./sonolus-fnf-psych-engine.scp">Download .scp Package</a>
    </div>
    <p style="margin: 14px 0 4px; font-weight: 600;">Custom Server URL (paste in Sonolus → Custom Servers → Add):</p>
    <div class="url-box">${SERVER_ADDRESS}</div>
    <p style="margin: 0 0 6px; font-weight: 600;">Included Features:</p>
    <ul>
      <li>Psych Engine timing windows (Sick / Good / Bad / Miss) &amp; Ghost Tapping toggle</li>
      <li>Upscroll, Downscroll, Middlescroll, Opponent Strumline &amp; Psych Health Bar</li>
      <li>Sustain Holds, Hurt Notes (Mines), BPM changes &amp; Camera Beat Bop</li>
      <li>Built-in <strong>Funky Beat Demo</strong> chart + 3-lesson interactive Tutorial</li>
    </ul>
  </main>
</body>
</html>
`

writeFileSync(join(docsDir, 'index.html'), html, 'utf8')
console.log(`Static Sonolus server generated in ${docsDir} for ${SERVER_ADDRESS}`)
