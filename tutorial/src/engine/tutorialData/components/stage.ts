import { skin } from '../skin.js'

export const tutLaneW = 0.28
export const tutReceptorY = 0.62
export const tutLaneX = (lane: number) => (lane - 1.5) * tutLaneW

export const tutRotatedQuad = (cx: number, cy: number, r: number, lane: number) => {
    const c = lane === 2 ? 1 : lane === 1 ? -1 : 0
    const s = lane === 0 ? 1 : lane === 3 ? -1 : 0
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

export const stage = {
    update() {
        const half = tutLaneW * 0.5
        const rr = tutLaneW * 0.44

        for (let lane = 0; lane < 4; lane++) {
            const x = tutLaneX(lane)
            skin.sprites.draw(
                lane % 2 === 1 ? skin.sprites.laneAlt.id : skin.sprites.lane.id,
                new Rect({ l: x - half, r: x + half, b: -1, t: 1 }),
                [0],
                0.45,
            )
            skin.sprites.noteSlot.draw(
                Rect.one.scale(rr, rr).translate(x, tutReceptorY),
                [1],
                0.9,
            )
            skin.sprites.arrowNeutral.draw(
                tutRotatedQuad(x, tutReceptorY, rr * 0.78, lane),
                [1, 1],
                0.75,
            )
        }

        const minX = tutLaneX(0) - half
        const maxX = tutLaneX(3) + half
        skin.sprites.stageLeftBorder.draw(
            new Rect({ l: minX - 0.025, r: minX, b: -1, t: 1 }),
            [0, 8],
            0.85,
        )
        skin.sprites.stageRightBorder.draw(
            new Rect({ l: maxX, r: maxX + 0.025, b: -1, t: 1 }),
            [0, 8],
            0.85,
        )
        skin.sprites.judgmentLine.draw(
            new Rect({ l: minX, r: maxX, b: tutReceptorY - 0.012, t: tutReceptorY + 0.012 }),
            [0, 9],
            0.6,
        )
    },
}
