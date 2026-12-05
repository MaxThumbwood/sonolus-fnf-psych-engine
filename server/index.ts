import { existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import express from 'express'
import { Sonolus } from '@sonolus/express'

const root = resolve(import.meta.dirname, '..')
const packDir = join(root, 'pack')

if (!existsSync(join(packDir, 'db.json'))) {
    console.error('Missing pack/db.json. Run "npm run build && npm run build-server" first.')
    process.exit(1)
}

const port = Number(process.env.PORT ?? 3000)
const app = express()
const sonolus = new Sonolus()

sonolus.load(packDir)
app.use(sonolus.router)

app.listen(port, () => {
    console.log(`Sonolus FNF / Psych Engine Express server listening on http://0.0.0.0:${port}`)
})
