import { akagePlayerCenter, akageOpponentAlpha, akageHudAlpha, akageHudQuad, akageHealthAlpha, updateAkageHud } from '../akage.js'
import { options } from '../../configuration/options.js'
import { effect } from '../effect.js'
import { bopScale, isDownscroll, laneWidth, receptorY, rotatedQuad } from '../layout.js'
import { clampHealth, isTouchUsed, stageState } from '../sharedState.js'
import { arrowSpriteId, skin } from '../skin.js'
import { drawCharacterStage } from '../scene.js'

export class Stage extends Archetype {
    w = this.entityMemory(Number)
    rY = this.entityMemory(Number)
    playerCenter = this.entityMemory(Number)
    oppCenter = this.entityMemory(Number)
    baseR = this.entityMemory(Number)
    healthBarY = this.entityMemory(Number)
    healthHalfW = this.entityMemory(Number)

    preprocess() {
        this.w = laneWidth()
        this.rY = receptorY()
        this.playerCenter = options.middlescroll ? 0 : Math.min(screen.w * 0.26, 0.82)
        this.oppCenter = -Math.min(screen.w * 0.26, 0.82)
        this.baseR = this.w * 0.44 * options.noteSize
        this.healthBarY = isDownscroll() ? 0.86 : -0.86
        this.healthHalfW = Math.min(screen.w * 0.32, 0.72)
    }

    spawnOrder() {
        return 1
    }

    shouldSpawn() {
        return entityInfos.get(0).state === EntityState.Despawned
    }

    touchLane(touchX: number) {
        if (options.inputLayout === 0) {
            const colW = screen.w * 0.25
            const raw = Math.floor((touchX + screen.w * 0.5) / colW)
            const clamped = Math.clamp(raw, 0, 3)
            return options.mirror ? 3 - clamped : clamped
        }
        const leftEdge = akagePlayerCenter(this.playerCenter) - 2 * this.w
        const raw = Math.floor((touchX - leftEdge) / this.w)
        if (raw < 0 || raw > 3) return -1
        return options.mirror ? 3 - raw : raw
    }

    touch() {
        stageState.usedTouchIds.clear()
        stageState.playerHeld.set(0, false)
        stageState.playerHeld.set(1, false)
        stageState.playerHeld.set(2, false)
        stageState.playerHeld.set(3, false)

        for (const touch of touches) {
            const lane = this.touchLane(touch.position.x)
            if (lane < 0) continue
            stageState.playerHeld.set(lane, true)
            if (touch.started) {
                stageState.playerFlash.set(lane, time.now)
            }
        }
    }

    updateSequential() {
        updateAkageHud()
        const nextBeat = stageState.lastBeat + 1
        if (time.now >= bpmChanges.at(nextBeat).time) {
            stageState.lastBeat = nextBeat
            const beatImpulse = nextBeat % 4 === 0 ? 0.035 : 0.014
            stageState.extraZoom = Math.min(0.12, stageState.extraZoom + beatImpulse)
        }

        stageState.extraZoom = Math.max(0, stageState.extraZoom * Math.exp(-time.delta * 9))
        stageState.bopScale = 1 + stageState.extraZoom

        if (!options.ghostTapping) {
            for (const touch of touches) {
                if (!touch.started || isTouchUsed(touch)) continue
                const lane = this.touchLane(touch.position.x)
                if (lane >= 0) {
                    if (options.sfxEnabled) effect.clips.miss.play(0.02)
                    stageState.health = clampHealth(stageState.health - 25)
                    life.addScheduled(-25, time.now)
                }
            }
        }
    }

    updateParallel() {
        const scale = bopScale()
        const alpha = options.stageAlpha * akageHudAlpha()

        if (options.showScene) drawCharacterStage(stageState.bopScale, stageState.lastBeat)

        // Draw subtle 4-column full-screen touch zone feedback when in 4-Lane Full Screen mode
        if (options.inputLayout === 0 && options.laneBackground) {
            const colW = screen.w * 0.25
            const halfScreen = screen.w * 0.5
            for (let lane = 0; lane < 4; lane++) {
                const vl = options.mirror ? 3 - lane : lane
                const l = -halfScreen + vl * colW
                const r = l + colW
                if (vl > 0) {
                    skin.sprites.stageLeftBorder.draw(
                        new Rect({ l: l - 0.004, r: l + 0.004, b: -1, t: 1 }),
                        [-2],
                        alpha * 0.22,
                    )
                }
                const held = stageState.playerHeld.get(lane)
                if (held) {
                    skin.sprites.laneAlt.draw(
                        new Rect({ l, r, b: -1, t: 1 }),
                        [-1],
                        0.18,
                    )
                }
            }
        }

        if (options.showOpponent && !options.middlescroll) {
            this.drawGroup(this.oppCenter, false, scale, alpha * 0.85 * akageOpponentAlpha())
        }
        this.drawGroup(akagePlayerCenter(this.playerCenter), true, scale, alpha)

        if (options.showHealthBar) {
            this.drawHealthBar(scale)
        }
    }

    drawGroup(groupCenter: number, isPlayer: boolean, scale: number, alpha: number) {
        const half = this.w * 0.5
        const minX = (groupCenter - 2 * this.w) * scale
        const maxX = (groupCenter + 2 * this.w) * scale
        const cy = this.rY * scale
        const rr = this.baseR * scale
        const borderW = 0.025 * scale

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
        }

        for (let lane = 0; lane < 4; lane++) {
            const vl = options.mirror ? 3 - lane : lane
            const cx = (groupCenter + (vl - 1.5) * this.w) * scale
            const flashTime = isPlayer
                ? stageState.playerFlash.get(lane)
                : stageState.opponentFlash.get(lane)
            const since = time.now - flashTime
            const held = isPlayer && stageState.playerHeld.get(lane)
            const active = held || (since >= 0 && since < 0.12)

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

    drawHealthBar(scale: number) {
        const barY = this.healthBarY
        const halfW = this.healthHalfW
        const halfH = 0.028
        const pad = 0.01
        const healthAlpha = akageHealthAlpha()

        skin.sprites.stageMiddle.draw(
            akageHudQuad(new Rect({
                l: -halfW - pad,
                r: halfW + pad,
                b: barY - halfH - pad,
                t: barY + halfH + pad,
            }).toQuad()),
            [20],
            0.85 * healthAlpha,
        )

        const ratio = Math.clamp(stageState.health / 1000, 0, 1)
        const splitX = Math.lerp(halfW, -halfW, ratio)

        skin.sprites.gridRed.draw(
            akageHudQuad(new Rect({ l: -halfW, r: splitX, b: barY - halfH, t: barY + halfH }).toQuad()),
            [21],
            0.95 * healthAlpha,
        )
        skin.sprites.gridGreen.draw(
            akageHudQuad(new Rect({ l: splitX, r: halfW, b: barY - halfH, t: barY + halfH }).toQuad()),
            [21],
            0.95 * healthAlpha,
        )

        const markerSize = 0.055 * scale
        skin.sprites.noteSlot.draw(
            akageHudQuad(Rect.one.scale(markerSize, markerSize).translate(splitX, barY).toQuad()),
            [22],
            healthAlpha,
        )
    }
}
