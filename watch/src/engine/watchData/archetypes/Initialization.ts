import {
    holdReleaseWindows,
    psychWindows,
} from '../../../../../shared/src/engine/data/windows.js'
import { buckets } from '../buckets.js'
import { isDownscroll } from '../layout.js'
import { watchState } from '../sharedState.js'

export class Initialization extends Archetype {
    preprocess() {
        watchState.bopScale = 1
        watchState.extraZoom = 0
        watchState.lastBeat = -1
        watchState.akActive = false
        watchState.akCenterFactor = 1
        watchState.akOppAlpha = 1
        watchState.akHudAlpha = 1
        watchState.akHealthAlpha = 1
        watchState.akHudAngle = 0
        watchState.akHudY = 0
        watchState.akZoom = 0.8
        watchState.akReedStart = -100
        watchState.akLyricIndex = -1
        watchState.akFlashStart = -100
        watchState.akBlackFlashStart = -100
        watchState.akFocusFrom = -0.08
        watchState.akFocusTo = -0.08

        for (let i = 0; i < 4; i++) {
            watchState.playerFlash.set(i, -10)
            watchState.opponentFlash.set(i, -10)
            watchState.opponentAlternate.set(i, false)
        }

        life.initial = 500
        life.max = 1000

        score.base.perfect = 1
        score.base.great = 0.75
        score.base.good = 0.4
        score.consecutive.perfect.multiplier = 0.01
        score.consecutive.perfect.step = 10
        score.consecutive.perfect.cap = 100

        const noteBucket = {
            perfect: Range.one.mul(psychWindows.sick * 1000),
            great: Range.one.mul(psychWindows.good * 1000),
            good: Range.one.mul(psychWindows.shit * 1000),
        }
        buckets.tapNote.set(noteBucket)
        buckets.holdHead.set(noteBucket)
        buckets.holdTail.set({
            perfect: Range.one.mul(holdReleaseWindows.perfect * 1000),
            great: Range.one.mul(holdReleaseWindows.great * 1000),
            good: Range.one.mul(holdReleaseWindows.good * 1000),
        })

        const down = isDownscroll()

        ui.menu.set({
            anchor: safeArea.rect.lt.add(new Vec(0.05, -0.05)),
            pivot: { x: 0, y: 1 },
            size: new Vec(0.15, 0.15).mul(ui.configuration.menu.scale),
            rotation: 0,
            alpha: ui.configuration.menu.alpha,
            horizontalAlign: HorizontalAlign.Center,
            background: true,
        })

        ui.metric.primary.bar.set({
            anchor: safeArea.rect.rt.add(new Vec(-0.05, -0.05)),
            pivot: { x: 1, y: 1 },
            size: new Vec(0.55, 0.12).mul(ui.configuration.metric.primary.scale),
            rotation: 0,
            alpha: ui.configuration.metric.primary.alpha,
            horizontalAlign: HorizontalAlign.Left,
            background: true,
        })
        ui.metric.primary.value.set({
            anchor: safeArea.rect.rt.add(new Vec(-0.08, -0.07)),
            pivot: { x: 1, y: 1 },
            size: new Vec(0.45, 0.08).mul(ui.configuration.metric.primary.scale),
            rotation: 0,
            alpha: ui.configuration.metric.primary.alpha,
            horizontalAlign: HorizontalAlign.Right,
            background: false,
        })

        ui.metric.secondary.bar.set({
            anchor: safeArea.rect.lt.add(new Vec(0.24, -0.05)),
            pivot: { x: 0, y: 1 },
            size: new Vec(0.45, 0.12).mul(ui.configuration.metric.secondary.scale),
            rotation: 0,
            alpha: ui.configuration.metric.secondary.alpha,
            horizontalAlign: HorizontalAlign.Left,
            background: true,
        })
        ui.metric.secondary.value.set({
            anchor: safeArea.rect.lt.add(new Vec(0.27, -0.07)),
            pivot: { x: 0, y: 1 },
            size: new Vec(0.35, 0.08).mul(ui.configuration.metric.secondary.scale),
            rotation: 0,
            alpha: ui.configuration.metric.secondary.alpha,
            horizontalAlign: HorizontalAlign.Right,
            background: false,
        })

        ui.judgment.set({
            anchor: { x: 0, y: down ? 0.12 : -0.08 },
            pivot: { x: 0.5, y: 0.5 },
            size: new Vec(0, 0.11).mul(ui.configuration.judgment.scale),
            rotation: 0,
            alpha: ui.configuration.judgment.alpha,
            horizontalAlign: HorizontalAlign.Center,
            background: false,
        })

        ui.combo.value.set({
            anchor: { x: 0, y: down ? 0.3 : -0.26 },
            pivot: { x: 0.5, y: 0.5 },
            size: new Vec(0, 0.16).mul(ui.configuration.combo.scale),
            rotation: 0,
            alpha: ui.configuration.combo.alpha,
            horizontalAlign: HorizontalAlign.Center,
            background: false,
        })
        ui.combo.text.set({
            anchor: { x: 0, y: down ? 0.41 : -0.37 },
            pivot: { x: 0.5, y: 0.5 },
            size: new Vec(0, 0.06).mul(ui.configuration.combo.scale),
            rotation: 0,
            alpha: ui.configuration.combo.alpha,
            horizontalAlign: HorizontalAlign.Center,
            background: false,
        })

        ui.progress.bar.set({
            anchor: safeArea.rect.lb.add(new Vec(0.05, 0.05)),
            pivot: { x: 0, y: 0 },
            size: { x: safeArea.rect.w - 0.1, y: 0.12 * ui.configuration.progress.scale },
            rotation: 0,
            alpha: ui.configuration.progress.alpha,
            horizontalAlign: HorizontalAlign.Center,
            background: true,
        })
    }
}
