import { EngineArchetypeDataName } from '@sonolus/core'
import { FnfDataName } from '../../../../../shared/src/engine/data/archetypeNames.js'
import { hurtWindow } from '../../../../../shared/src/engine/data/windows.js'
import { options } from '../../configuration/options.js'
import { effect } from '../effect.js'
import {
    bopScale,
    drawHurtArrow,
    isTouchInPlayerLane,
    noteDuration,
    noteRadius,
    noteY,
    playerLaneX,
    receptorY,
} from '../layout.js'
import { particle } from '../particle.js'
import { clampHealth, isTouchUsed, markTouchUsed, stageState } from '../sharedState.js'

/**
 * Psych Engine Hurt Note (Mine):
 * - Avoid tapping it to pass safely.
 * - Tapping it within ±110ms deals heavy Psych health damage (-150) and registers a Miss!
 */
export class HurtNote extends Archetype {
    hasInput = true

    import = this.defineImport({
        beat: { name: EngineArchetypeDataName.Beat, type: Number },
        lane: { name: FnfDataName.Lane, type: Number },
    })

    targetTime = this.entityMemory(Number)
    targetScaledTime = this.entityMemory(Number)
    spawnTime = this.entityMemory(Number)

    preprocess() {
        this.targetTime = bpmChanges.at(this.import.beat).time
        this.targetScaledTime = timeScaleChanges.at(this.targetTime).scaledTime
        this.spawnTime = this.targetTime - noteDuration() * 1.4

        // Default to Perfect if avoided (does not break combo when skipped)
        this.result.judgment = Judgment.Perfect
        this.result.accuracy = 0
    }

    spawnOrder() {
        return 1000 + this.spawnTime
    }

    shouldSpawn() {
        return time.now >= this.spawnTime
    }

    touch() {
        if (Math.abs(time.now - this.targetTime) > hurtWindow) return

        for (const touch of touches) {
            if (!touch.started) continue
            if (isTouchUsed(touch)) continue
            if (!isTouchInPlayerLane(touch.position.x, this.import.lane)) continue

            markTouchUsed(touch)
            this.triggerHurt(touch.startTime - this.targetTime)
            return
        }
    }

    updateSequential() {
        if (time.now > this.targetTime + hurtWindow) {
            // Safely avoided!
            this.result.judgment = Judgment.Perfect
            this.result.accuracy = 0
            this.despawn = true
        }
    }

    updateParallel() {
        if (this.despawn) return

        const nowScaled = timeScaleChanges.at(time.now).scaledTime
        const y = noteY(this.targetScaledTime - nowScaled)
        if (y < -1.25 || y > 1.25) return

        drawHurtArrow(this.import.lane, playerLaneX(this.import.lane), y, noteRadius(), 11, 1)
    }

    triggerHurt(diff: number) {
        this.result.judgment = Judgment.Miss
        this.result.accuracy = diff
        stageState.health = clampHealth(stageState.health - 150)
        life.addScheduled(-150, time.now)
        stageState.extraZoom = Math.min(0.16, stageState.extraZoom + 0.05)

        if (options.sfxEnabled) effect.clips.miss.play(0.02)

        const x = playerLaneX(this.import.lane) * bopScale()
        const y = receptorY() * bopScale()
        const r = noteRadius() * 1.8
        particle.effects.hurtHit.spawn(Rect.one.scale(r, r).translate(x, y), 0.4, false)

        this.despawn = true
    }
}
