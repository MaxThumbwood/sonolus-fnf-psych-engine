import {
    holdReleaseWindows,
    psychWindows,
} from '../../../../../shared/src/engine/data/windows.js'
import { buckets } from '../buckets.js'
import { isDownscroll } from '../layout.js'
import { stageState } from '../sharedState.js'

export class Initialization extends Archetype {
    preprocess() {
        // Psych Engine starts at 50% health (500 / 1000)
        stageState.health = 500
        stageState.bopScale = 1
        stageState.extraZoom = 0
        stageState.lastBeat = -1
        stageState.akActive = false
        stageState.akCenterFactor = 1
        stageState.akOppAlpha = 1
        stageState.akHudAlpha = 1
        stageState.akHealthAlpha = 1
        stageState.akHudAngle = 0
        stageState.akHudY = 0
        stageState.akZoom = 0.8
        stageState.akReedStart = -100
        stageState.akLyricIndex = -1
        stageState.akFlashStart = -100
        stageState.akBlackFlashStart = -100
        stageState.akFocusFrom = -0.08
        stageState.akFocusTo = -0.08

        for (let i = 0; i < 4; i++) {
            stageState.playerFlash.set(i, -10)
            stageState.opponentFlash.set(i, -10)
            stageState.opponentAlternate.set(i, false)
            stageState.playerHeld.set(i, false)
            stageState.laneConsumedFrame.set(i, -1)
        }

        // Configure global life & score (Psych Engine weights: 50% start health)
        life.initial = 500
        life.max = 1000

        score.base.perfect = 1
        score.base.great = 0.75
        score.base.good = 0.4
        score.consecutive.perfect.multiplier = 0.01
        score.consecutive.perfect.step = 10
        score.consecutive.perfect.cap = 100

        // Configure timing buckets (in milliseconds)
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

        // UI Layout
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
    }

    spawnOrder() {
        return 0
    }

    updateSequential() {
        this.despawn = true
    }
}
