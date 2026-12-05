import { akageHudAlpha, akageHudQuad, akagePlayerCenter } from './akage.js'
import { baseNoteDuration } from '../../../../shared/src/engine/data/windows.js'
import { options } from '../configuration/options.js'
import { stageState } from './sharedState.js'
import { arrowSpriteId, connSpriteId, headSpriteId, skin, tailSpriteId } from './skin.js'

export const laneWidth = () => {
    const maxPlayfield = Math.min(screen.w * 0.44, 1.32)
    return options.middlescroll ? Math.min(screen.w * 0.22, 0.34) : maxPlayfield / 4
}

export const visualLane = (lane: number) => (options.mirror ? 3 - lane : lane)

export const laneCos = (vl: number) => (vl === 2 ? 1 : vl === 1 ? -1 : 0)
export const laneSin = (vl: number) => (vl === 0 ? 1 : vl === 3 ? -1 : 0)

export const playerLaneX = (lane: number) => {
    const w = laneWidth()
    const l = visualLane(lane)
    if (options.middlescroll) {
        return (l - 1.5) * w
    }
    const groupCenter = Math.min(screen.w * 0.26, 0.82)
    return akagePlayerCenter(groupCenter) + (l - 1.5) * w
}

export const opponentLaneX = (lane: number) => {
    const w = laneWidth()
    const l = visualLane(lane)
    const groupCenter = -Math.min(screen.w * 0.26, 0.82)
    return groupCenter + (l - 1.5) * w
}

export const isDownscroll = () => options.scrollDirection === 1

export const receptorY = () => (isDownscroll() ? -0.68 : 0.68)

export const scrollSpan = 1.65

export const noteDuration = () => baseNoteDuration / options.speed

export const noteY = (scaledTimeDelta: number) => {
    const progress = scaledTimeDelta / noteDuration()
    const dir = isDownscroll() ? 1 : -1
    return receptorY() + dir * progress * scrollSpan
}

// Camera beat zoom belongs to the stage, not the touch lanes or note positions.
export const bopScale = () => 1

export const noteRadius = () => laneWidth() * 0.44 * options.noteSize * bopScale()

export const isTouchInPlayerLane = (touchX: number, lane: number) => {
    const vl = visualLane(lane)
    if (options.inputLayout === 0) {
        const colW = screen.w * 0.25
        const left = -screen.w * 0.5 + vl * colW
        return touchX >= left && touchX <= left + colW
    }
    const x = playerLaneX(lane)
    const half = laneWidth() * 0.55
    return touchX >= x - half && touchX <= x + half
}

export const rotatedQuad = (cx: number, cy: number, r: number, c: number, s: number) => {
    const dx = r * c
    const dy = r * s
    return akageHudQuad(new Quad({
        x1: cx - dx + dy,
        y1: cy - dy - dx,
        x2: cx - dx - dy,
        y2: cy - dy + dx,
        x3: cx + dx - dy,
        y3: cy + dy + dx,
        x4: cx + dx + dy,
        y4: cy + dy - dx,
    }))
}

export const drawArrowAt = (
    hId: SkinSpriteId,
    _aId: SkinSpriteId,
    x: number,
    y: number,
    radius: number,
    _c: number,
    _s: number,
    z: number,
    alpha: number,
) => {
    const scale = bopScale()
    const cx = x * scale
    const cy = y * scale
    skin.sprites.draw(hId, akageHudQuad(Rect.one.scale(radius, radius).translate(cx, cy).toQuad()), [z], alpha * akageHudAlpha())
}

export const drawHurtAt = (
    x: number,
    y: number,
    radius: number,
    c: number,
    s: number,
    z: number,
    alpha: number,
) => {
    const scale = bopScale()
    const pulse = 1 + 0.08 * Math.sin(time.now * 16)
    const r = radius * pulse
    const cx = x * scale
    const cy = y * scale

    skin.sprites.headHurt.draw(akageHudQuad(Rect.one.scale(r, r).translate(cx, cy).toQuad()), [z], alpha * akageHudAlpha())
    skin.sprites.hurtMarker.draw(rotatedQuad(cx, cy, r * 0.92, c, s), [z, 1], alpha * akageHudAlpha())
}

export const drawSustainAt = (
    cId: SkinSpriteId,
    tId: SkinSpriteId,
    x: number,
    yHead: number,
    yTail: number,
    z: number,
    alpha: number,
) => {
    const scale = bopScale()
    const cx = x * scale
    const y1 = yHead * scale
    const y2 = yTail * scale
    const halfW = laneWidth() * 0.18 * options.noteSize * scale

    const bottom = Math.min(y1, y2)
    const top = Math.max(y1, y2)

    if (top - bottom > 0.005) {
        skin.sprites.draw(
            cId,
            akageHudQuad(new Rect({ l: cx - halfW, r: cx + halfW, b: bottom, t: top }).toQuad()),
            [z],
            alpha * 0.82 * akageHudAlpha(),
        )
    }

    const capH = halfW * 1.15
    skin.sprites.draw(
        tId,
        akageHudQuad(new Rect({ l: cx - halfW, r: cx + halfW, b: y2 - capH, t: y2 + capH }).toQuad()),
        [z, 1],
        alpha * 0.9 * akageHudAlpha(),
    )
}

export const drawFnfArrow = (
    lane: number,
    x: number,
    y: number,
    radius: number,
    z: number,
    alpha: number,
) => {
    const vl = visualLane(lane)
    drawArrowAt(
        headSpriteId(vl),
        arrowSpriteId(vl),
        x,
        y,
        radius,
        laneCos(vl),
        laneSin(vl),
        z,
        alpha,
    )
}

export const drawHurtArrow = (
    lane: number,
    x: number,
    y: number,
    radius: number,
    z: number,
    alpha: number,
) => {
    const vl = visualLane(lane)
    drawHurtAt(x, y, radius, laneCos(vl), laneSin(vl), z, alpha)
}

export const drawSustain = (
    lane: number,
    x: number,
    yHead: number,
    yTail: number,
    z: number,
    alpha: number,
) => {
    const vl = visualLane(lane)
    drawSustainAt(connSpriteId(vl), tailSpriteId(vl), x, yHead, yTail, z, alpha)
}
