import { isAkage } from './akage.js'
import { options } from '../configuration/options.js'
import { watchState } from './sharedState.js'
import { skin } from './skin.js'

// Optional named skin sprites. When absent, Sonolus keeps its chosen background.
// The stage bops independently of the strumline, so touch positions stay stable.
export const drawCharacterStage = (bop: number, beat: number) => {
    if (isAkage()) return
    const zoom = options.cameraBop ? bop : 1
    const half = screen.w * 0.5
    if (skin.sprites.fnfStage.exists) {
        skin.sprites.fnfStage.draw(new Rect({ l: -half * zoom, r: half * zoom, b: -zoom, t: zoom }), [-100], 1)
    }
    const gfId = beat % 2 === 0 && skin.sprites.fnfGfB.exists ? skin.sprites.fnfGfB.id : skin.sprites.fnfGfA.id
    if (skin.sprites.exists(gfId)) {
        skin.sprites.draw(gfId, Rect.one.scale(0.46 * zoom, 0.65 * zoom).translate(0, 0.02 * zoom), [-90], 1)
    }
    let pl = -1
    let op = -1
    let pt = -10
    let ot = -10
    for (let i = 0; i < 4; i++) {
        const p = watchState.playerFlash.get(i)
        const o = watchState.opponentFlash.get(i)
        if (p > pt && p <= time.now && time.now - p < 0.18) { pl = i; pt = p }
        if (o > ot && o <= time.now && time.now - o < 0.18) { op = i; ot = o }
    }
    const bf = pl === 0 ? skin.sprites.fnfBfLeft.id : pl === 1 ? skin.sprites.fnfBfDown.id : pl === 2 ? skin.sprites.fnfBfUp.id : pl === 3 ? skin.sprites.fnfBfRight.id : skin.sprites.fnfBfIdle.id
    const dad = op === 0 ? skin.sprites.fnfDadLeft.id : op === 1 ? skin.sprites.fnfDadDown.id : op === 2 ? skin.sprites.fnfDadUp.id : op === 3 ? skin.sprites.fnfDadRight.id : skin.sprites.fnfDadIdle.id
    const bfId = skin.sprites.exists(bf) ? bf : skin.sprites.fnfBfIdle.id
    const dadId = skin.sprites.exists(dad) ? dad : skin.sprites.fnfDadIdle.id
    const sideX = Math.min(0.91, half * 0.57) * zoom
    const sideW = Math.min(0.52, half * 0.34) * zoom
    if (skin.sprites.exists(dadId)) skin.sprites.draw(dadId, Rect.one.scale(sideW, 0.72 * zoom).translate(-sideX, -0.18 * zoom), [-80], 1)
    if (skin.sprites.exists(bfId)) skin.sprites.draw(bfId, Rect.one.scale(sideW, 0.72 * zoom).translate(sideX, -0.18 * zoom), [-70], 1)
}
