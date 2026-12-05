import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, readFileSync, rmSync } from 'node:fs'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const distDir = join(root, 'dist')
const docsDir = join(root, 'docs')
const sonolusDir = join(docsDir, 'sonolus')
const outFile = join(distDir, 'sonolus-fnf-psych-engine.scp')

if (!existsSync(join(sonolusDir, 'package'))) {
    console.error('Missing docs/sonolus/package. Run "npm run build-server" first.')
    process.exit(1)
}

// Package the official sonolus-generate-static output (sonolus/*) into a valid .scp ZIP archive.
// Every .scp requires sonolus/package + uncompressed JSON endpoints + sonolus/repository/* binaries.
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
            arc = os.path.join('sonolus', os.path.relpath(full, src))
            zf.write(full, arc)
`,
        sonolusDir,
        outFile,
    ],
    { stdio: 'inherit' },
)

cpSync(outFile, join(docsDir, 'sonolus-fnf-psych-engine.scp'))

const sha = createHash('sha256').update(readFileSync(outFile)).digest('hex').slice(0, 12)
console.log(`Packed valid Sonolus Collection Package: ${outFile} (sha256: ${sha}...)`)
