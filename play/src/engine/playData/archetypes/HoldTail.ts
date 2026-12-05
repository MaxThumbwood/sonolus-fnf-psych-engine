import { EngineArchetypeDataName } from '@sonolus/core'
import { FnfDataName } from '../../../../../shared/src/engine/data/archetypeNames.js'
import { holdReleaseWindows } from '../../../../../shared/src/engine/data/windows.js'
import { options } from '../../configuration/options.js'
import { buckets } from '../buckets.js'
import { effect } from '../effect.js'
import {
    bopScale,
    drawSustain,
    noteRadius,
    noteY,
    playerLaneX,
    receptorY,
} from '../layout.js'
import { holdParticleId, particle } from '../particle.js'
import { clampHealth, stageState } from '../sharedState.js'

export class HoldTail extends Archetype {
    hasInput = true

    import = this.defineImport({
        beat: { name: EngineArchetypeDataName.Beat, type: Number },
        lane: { name: FnfDataName.Lane, type: Number },
        headRef: { name: FnfDataName.Head, type: Number },
    })

    // Matches HoldHead.sharedMemory layout so we can read it via headRef without circular imports
    sharedMemory = this.defineSharedMemory({
        targetTime: Number,
        targetScaledTime: Number,
        spawnTime: Number,
        isHit: Boolean,
        isEnded: Boolean,
    })

    targetTime = this.entityMemory(Number)
    targetScaledTime = this.entityMemory(Number)
    particleId = this.entityMemory(ParticleEffectInstanceId)
    wasHeld = this.entityMemory(Boolean)

    get head() {
        return this.sharedMemory.get(this.import.headRef)
    }

    preprocess() {
        this.targetTime = bpmChanges.at(this.import.beat).time
        this.targetScaledTime = timeScaleChanges.at(this.targetTime).scaledTime
        this.wasHeld = false
        this.result.accuracy = holdReleaseWindows.good
    }

    spawnOrder() {
        return 1000 + this.head.spawnTime
    }

    shouldSpawn() {
        return time.now >= this.head.spawnTime
    }

    initialize() {
        this.result.bucket.index = buckets.holdTail.index
    }

    updateSequential() {
        // If head was missed, fail the tail cleanly as soon as head ends
        if (this.head.isEnded && !this.head.isHit) {
            this.result.judgment = Judgment.Miss
            this.result.accuracy = holdReleaseWindows.good
            this.destroyParticle()
            this.despawn = true
            return
        }

        if (!this.head.isHit) return

        const held = stageState.playerHeld.get(this.import.lane)
        if (held) {
            this.wasHeld = true
            stageState.playerFlash.set(this.import.lane, time.now)
            // Psych Engine gentle continuous health gain while holding sustains
            stageState.health = clampHealth(stageState.health + time.delta * 35)
            this.ensureParticle()

            // Auto-complete at targetTime if still held (Psych Engine standard behavior!)
            if (time.now >= this.targetTime) {
                this.complete(0)
            }
        } else {
            // Released! Check release timing
            this.destroyParticle()
            const diff = time.now - this.targetTime
            if (Math.abs(diff) <= holdReleaseWindows.good) {
                this.complete(diff)
            } else if (this.wasHeld) {
                // Early release
                this.result.judgment = Judgment.Miss
                this.result.accuracy = diff
                stageState.health = clampHealth(stageState.health - 25)
                if (options.sfxEnabled) effect.clips.miss.play(0.02)
                this.despawn = true
            }
        }
    }

    updateParallel() {
        const nowScaled = timeScaleChanges.at(time.now).scaledTime
        const headScaled = this.head.isHit
            ? Math.max(this.head.targetScaledTime, nowScaled)
            : this.head.targetScaledTime

        const yHead = this.head.isHit ? receptorY() : noteY(headScaled - nowScaled)
        const yTail = noteY(this.targetScaledTime - nowScaled)

        const alpha = this.head.isEnded && !this.head.isHit ? 0.35 : 0.92
        drawSustain(this.import.lane, playerLaneX(this.import.lane), yHead, yTail, 8, alpha)
    }

    complete(diff: number) {
        const absDiff = Math.abs(diff)
        if (absDiff <= holdReleaseWindows.perfect) {
            this.result.judgment = Judgment.Perfect
            if (options.sfxEnabled) effect.clips.perfect.play(0.02)
        } else if (absDiff <= holdReleaseWindows.great) {
            this.result.judgment = Judgment.Great
            if (options.sfxEnabled) effect.clips.great.play(0.02)
        } else {
            this.result.judgment = Judgment.Good
            if (options.sfxEnabled) effect.clips.good.play(0.02)
        }

        this.result.accuracy = diff
        this.result.bucket.index = buckets.holdTail.index
        this.result.bucket.value = diff * 1000
        stageState.health = clampHealth(stageState.health + 15)
        this.destroyParticle()
        this.despawn = true
    }

    ensureParticle() {
        if (this.particleId) return
        const x = playerLaneX(this.import.lane) * bopScale()
        const y = receptorY() * bopScale()
        const r = noteRadius() * 1.45
        this.particleId = particle.effects.spawn(
            holdParticleId(this.import.lane),
            Rect.one.scale(r, r).translate(x, y),
            0.6,
            true,
        )
    }

    destroyParticle() {
        if (!this.particleId) return
        particle.effects.destroy(this.particleId)
        this.particleId = 0 as ParticleEffectInstanceId
    }
}
