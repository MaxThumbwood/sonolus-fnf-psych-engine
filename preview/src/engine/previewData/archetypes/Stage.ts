import { laneOffsetX, panel, panelCenterX, previewState } from '../panel.js'
import { skin } from '../skin.js'

export class Stage extends Archetype {
    preprocessOrder = 1

    preprocess() {
        const count = Math.max(1, Math.ceil(previewState.lastTime / panel.duration) + 1)
        canvas.set({
            scroll: Scroll.LeftToRight,
            size: Math.max(screen.w, count * panel.spacing),
        })
    }

    render() {
        const count = Math.max(1, Math.ceil(previewState.lastTime / panel.duration) + 1)
        const halfLane = panel.laneW * 0.5
        const totalHalf = panel.gap * 0.5 + 4 * panel.laneW

        for (let idx = 0; idx < count; idx++) {
            const cx = panelCenterX(idx)

            // Opponent 4 lanes (left half of panel, subtle)
            for (let lane = 0; lane < 4; lane++) {
                const lx = cx + laneOffsetX(false, lane)
                skin.sprites.draw(
                    lane % 2 === 1 ? skin.sprites.laneAlt.id : skin.sprites.lane.id,
                    new Rect({ l: lx - halfLane, r: lx + halfLane, b: -0.82, t: 0.82 }),
                    [0],
                    0.35,
                )
            }

            // Player 4 lanes (right half of panel, brighter)
            for (let lane = 0; lane < 4; lane++) {
                const lx = cx + laneOffsetX(true, lane)
                skin.sprites.draw(
                    lane % 2 === 1 ? skin.sprites.laneAlt.id : skin.sprites.lane.id,
                    new Rect({ l: lx - halfLane, r: lx + halfLane, b: -0.82, t: 0.82 }),
                    [0],
                    0.55,
                )
            }

            // Panel borders
            skin.sprites.stageLeftBorder.draw(
                new Rect({ l: cx - totalHalf - 0.015, r: cx - totalHalf, b: -0.82, t: 0.82 }),
                [1],
                0.8,
            )
            skin.sprites.stageRightBorder.draw(
                new Rect({ l: cx + totalHalf, r: cx + totalHalf + 0.015, b: -0.82, t: 0.82 }),
                [1],
                0.8,
            )

            // Horizontal second grid lines
            skin.sprites.gridNeutral.draw(
                new Rect({ l: cx - totalHalf, r: cx + totalHalf, b: -0.825, t: -0.815 }),
                [2],
                0.7,
            )
            skin.sprites.gridNeutral.draw(
                new Rect({ l: cx - totalHalf, r: cx + totalHalf, b: -0.005, t: 0.005 }),
                [2],
                0.45,
            )

            // Timestamp label at bottom of each panel
            canvas.print({
                value: idx * panel.duration,
                format: PrintFormat.Time,
                decimalPlaces: 0,
                anchor: { x: cx, y: -0.9 },
                pivot: { x: 0.5, y: 0.5 },
                size: { x: 0.3, y: 0.08 },
                rotation: 0,
                color: PrintColor.Neutral,
                alpha: 0.9,
                horizontalAlign: HorizontalAlign.Center,
                background: false,
            })
        }
    }
}
