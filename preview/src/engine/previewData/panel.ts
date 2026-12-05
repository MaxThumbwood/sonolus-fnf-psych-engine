import { options } from '../configuration/options.js'
import { arrowSpriteId, connSpriteId, headSpriteId, skin, tailSpriteId } from './skin.js'

export const panel = {
    h: 2,
    duration: 2,
    laneW: 0.11,
    gap: 0.08,
    spacing: 1.25,
}

export const previewState = previewData({
    lastTime: Number,
    panelCount: Number,
})

export const visualLane = (lane: number) => (options.mirror ? 3 - lane : lane)

export const panelIndex = (t: number) => Math.floor(Math.max(0, t) / panel.duration)

export const panelCenterX = (index: number) => index * panel.spacing

export const panelY = (t: number) => {
    const local = Math.mod(Math.max(0, t), panel.duration) / panel.duration
    return Math.lerp(-0.82, 0.82, local)
}

export const laneOffsetX = (isPlayer: boolean, lane: number) => {
    const l = visualLane(lane)
    const sideOffset = isPlayer ? panel.gap * 0.5 + 2 * panel.laneW : -(panel.gap * 0.5 + 2 * panel.laneW)
    return sideOffset + (l - 1.5) * panel.laneW
}

const previewRotatedQuad = (cx: number, cy: number, r: number, vl: number) => {
    const c = vl === 2 ? 1 : vl === 1 ? -1 : 0
    const s = vl === 0 ? 1 : vl === 3 ? -1 : 0
    const dx = r * c
    const dy = r * s
    return new Quad({
        x1: cx - dx + dy,
        y1: cy - dy - dx,
        x2: cx - dx - dy,
        y2: cy - dy + dx,
        x3: cx + dx - dy,
        y3: cy + dy + dx,
        x4: cx + dx + dy,
        y4: cy + dy - dx,
    })
}

export const drawPreviewArrow = (
    t: number,
    isPlayer: boolean,
    lane: number,
    z: number,
    alpha: number,
) => {
    const idx = panelIndex(t)
    const cx = panelCenterX(idx) + laneOffsetX(isPlayer, lane)
    const cy = panelY(t)
    const r = panel.laneW * 0.45

    skin.sprites.draw(headSpriteId(lane), Rect.one.scale(r, r).translate(cx, cy), [z], alpha)
    skin.sprites.draw(
        arrowSpriteId(lane),
        previewRotatedQuad(cx, cy, r * 0.78, visualLane(lane)),
        [z, 1],
        alpha,
    )
}

export const drawPreviewHurt = (t: number, lane: number, z: number) => {
    const idx = panelIndex(t)
    const cx = panelCenterX(idx) + laneOffsetX(true, lane)
    const cy = panelY(t)
    const r = panel.laneW * 0.48

    skin.sprites.headHurt.draw(Rect.one.scale(r, r).translate(cx, cy), [z], 1)
    skin.sprites.hurtMarker.draw(
        previewRotatedQuad(cx, cy, r * 0.9, visualLane(lane)),
        [z, 1],
        1,
    )
}

export const drawPreviewSustain = (
    startTime: number,
    endTime: number,
    isPlayer: boolean,
    lane: number,
    z: number,
    alpha: number,
) => {
    const startIdx = panelIndex(startTime)
    const endIdx = panelIndex(endTime)
    const halfW = panel.laneW * 0.2
    const xOff = laneOffsetX(isPlayer, lane)

    for (let idx = startIdx; idx <= endIdx; idx++) {
        const cx = panelCenterX(idx) + xOff
        const yB = idx === startIdx ? panelY(startTime) : -0.82
        const yT = idx === endIdx ? panelY(endTime) : 0.82
        skin.sprites.draw(
            connSpriteId(lane),
            new Rect({ l: cx - halfW, r: cx + halfW, b: yB, t: yT }),
            [z],
            alpha * 0.8,
        )
    }

    const endCx = panelCenterX(endIdx) + xOff
    const endY = panelY(endTime)
    skin.sprites.draw(
        tailSpriteId(lane),
        new Rect({
            l: endCx - halfW,
            r: endCx + halfW,
            b: endY - halfW,
            t: endY + halfW,
        }),
        [z, 1],
        alpha * 0.9,
    )
}
