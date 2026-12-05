import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { gzipSync } from 'node:zlib'
import { convertPsychChartToLevelData } from './convert.js'
import { PsychChartFile } from './types.js'

const printUsage = () => {
    console.log(`Usage: npm run convert -- <psych-chart.json> [output-file] [options]

Options:
  --gzip               Gzip-compress output (Sonolus LevelData binary format)
  --offset <seconds>   Set bgmOffset in seconds (default: 0)
  --no-opponent        Exclude opponent strumline notes
  --no-hurt            Exclude Psych Engine Hurt Notes / Mines
  --no-camera          Exclude Camera Zoom events
`)
}

const main = () => {
    const args = process.argv.slice(2)
    if (args.length === 0 || args.includes('-h') || args.includes('--help')) {
        printUsage()
        process.exit(args.length === 0 ? 1 : 0)
    }

    const positional: string[] = []
    let useGzip = false
    let bgmOffset = 0
    let includeOpponent = true
    let includeHurtNotes = true
    let includeCameraEvents = true

    for (let i = 0; i < args.length; i++) {
        const arg = args[i]
        if (arg === '--gzip') {
            useGzip = true
        } else if (arg === '--offset' && i + 1 < args.length) {
            bgmOffset = Number.parseFloat(args[++i]) || 0
        } else if (arg === '--no-opponent') {
            includeOpponent = false
        } else if (arg === '--no-hurt') {
            includeHurtNotes = false
        } else if (arg === '--no-camera') {
            includeCameraEvents = false
        } else if (!arg.startsWith('--')) {
            positional.push(arg)
        }
    }

    const inputPath = resolve(positional[0])
    const outputPath = resolve(
        positional[1] ?? (useGzip ? `${positional[0]}.LevelData` : `${positional[0]}.sonolus.json`),
    )

    const raw = readFileSync(inputPath, 'utf8')
    const chart = JSON.parse(raw) as PsychChartFile
    const levelData = convertPsychChartToLevelData(chart, {
        bgmOffset,
        includeOpponent,
        includeHurtNotes,
        includeCameraEvents,
    })

    const json = JSON.stringify(levelData, null, useGzip ? 0 : 2)
    if (useGzip) {
        writeFileSync(outputPath, gzipSync(Buffer.from(json, 'utf8')))
    } else {
        writeFileSync(outputPath, json, 'utf8')
    }

    console.log(
        `Converted ${inputPath} -> ${outputPath} (${levelData.entities.length} entities${useGzip ? ', gzipped' : ''})`,
    )
}

main()
