import { akagePlayerCenter, akageOpponentAlpha, akageHudAlpha, akageHudQuad, akageHealthAlpha, updateAkageHud } from '../akage.js'
import { options } from '../../configuration/options.js'
import { bopScale, laneWidth, receptorY, rotatedQuad } from '../layout.js'
import { watchState } from '../sharedState.js'
import { arrowSpriteId, skin } from '../skin.js'
import { drawCharacterStage } from '../scene.js'

export class Stage extends Archetype {
    w = this.entityMemory(Number)
    rY = this.entityMemory(Number)
    playerCenter = this.entityMemory(Number)
    oppCenter = this.entityMemory(Number)
    baseR = this.entityMemory(Number)

    preprocess() {
        this.w = laneWidth()
        this.rY = receptorY()
        this.playerCenter = options.middlescroll ? 0 : Math.min(screen.w * 0.26, 0.82)
        this.oppCenter = -Math.min(screen.w * 0.26, 0.82)
        this.baseR = this.w * 0.44 * options.noteSize
    }

    spawnTime() {
        return -999999
    }

    despawnTime() {
        return 999999
    }

    updateSequential() {
        updateAkageHud()
        if (time.skip) {
            watchState.lastBeat = -1
            watchState.extraZoom = 0
        }

        const nextBeat = watchState.lastBeat + 1
        if (time.now >= bpmChanges.at(nextBeat).time) {
            watchState.lastBeat = nextBeat
            const beatImpulse = nextBeat % 4 === 0 ? 0.035 : 0.014
            watchState.extraZoom = Math.min(0.12, watchState.extraZoom + beatImpulse)
        }
        watchState.extraZoom = Math.max(0, watchState.extraZoom * Math.exp(-time.delta * 9))
        watchState.bopScale = 1 + watchState.extraZoom
    }

    updateParallel() {
        const scale = bopScale()
        const alpha = options.stageAlpha * akageHudAlpha()

        if (options.showScene) drawCharacterStage(watchState.bopScale, watchState.lastBeat)

        if (options.showOpponent && !options.middlescroll) {
            this.drawGroup(this.oppCenter, false, scale, alpha * 0.85 * akageOpponentAlpha())
        }
        this.drawGroup(akagePlayerCenter(this.playerCenter), true, scale, alpha)
    }

    drawGroup(groupCenter: number, isPlayer: boolean, scale: number, alpha: number) {
        const half = this.w * 0.5
        const minX = (groupCenter - 2 * this.w) * scale
        const maxX = (groupCenter + 2 * this.w) * scale
        const cy = this.rY * scale
        const rr = this.baseR * scale
        const borderW = 0.025 * scale

        // Backdrop, borders, and judgment line
        if (options.laneBackground) {
            skin.sprites.lane.draw(new Rect({ l: minX, r: maxX, b: -scale, t: scale }), [0], alpha * 0.35)
            skin.sprites.stageLeftBorder.draw(
                new Rect({ l: minX - borderW, r: minX, b: -scale, t: scale }),
                [0, 8],
                alpha,
            )
            skin.sprites.stageRightBorder.draw(
                new Rect({ l: maxX, r: maxX + borderW, b: -scale, t: scale }),
                [0, 8],
                alpha,
            )
            skin.sprites.judgmentLine.draw(
                new Rect({ l: minX, r: maxX, b: cy - 0.012 * scale, t: cy + 0.012 * scale }),
                [0, 9],
                alpha * 0.55,
            )

            // 4 FNF receptors
        }

        for (let lane = 0; lane < 4; lane++) {
            const vl = options.mirror ? 3 - lane : lane
            const cx = (groupCenter + (vl - 1.5) * this.w) * scale
            const flashTime = isPlayer
                ? watchState.playerFlash.get(lane)
                : watchState.opponentFlash.get(lane)
            const since = time.now - flashTime
            const active = since >= 0 && since < 0.12

            if (options.laneBackground && lane % 2 === 1) {
                skin.sprites.laneAlt.draw(
                    new Rect({ l: cx - half * scale, r: cx + half * scale, b: -scale, t: scale }),
                    [0, 1],
                    alpha * 0.25,
                )
            }

            if (active && options.laneBackground) {
                skin.sprites.lane.draw(
                    new Rect({ l: cx - half * scale, r: cx + half * scale, b: -scale, t: scale }),
                    [0, 5],
                    0.26,
                )
            }

            const slotR = active ? rr * 1.12 : rr
            skin.sprites.noteSlot.draw(akageHudQuad(Rect.one.scale(slotR, slotR).translate(cx, cy).toQuad()), [1], alpha)

            const c = vl === 2 ? 1 : vl === 1 ? -1 : 0
            const s = vl === 0 ? 1 : vl === 3 ? -1 : 0
            const spriteId = active ? arrowSpriteId(vl) : skin.sprites.arrowNeutral.id
            skin.sprites.draw(
                spriteId,
                rotatedQuad(cx, cy, slotR, c, s),
                [1, 2],
                active ? akageHudAlpha() * (isPlayer ? 1 : akageOpponentAlpha()) : alpha * 0.9,
            )
        }
    }
}
