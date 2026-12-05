import { EngineArchetypeDataName } from '@sonolus/core'
import { FnfDataName } from '../../../../../shared/src/engine/data/archetypeNames.js'
import { psychWindows } from '../../../../../shared/src/engine/data/windows.js'
import { options } from '../../configuration/options.js'
import { buckets } from '../buckets.js'
import { effect } from '../effect.js'
import {
    bopScale,
    drawFnfArrow,
    noteDuration,
    noteRadius,
    noteY,
    playerLaneX,
    receptorY,
} from '../layout.js'
import { particle, tapParticleId } from '../particle.js'
import { watchState } from '../sharedState.js'

export class HoldHead extends Archetype {
    hasInput = true

    import = this.defineImport({
        beat: { name: EngineArchetypeDataName.Beat, type: Number },
        lane: { name: FnfDataName.Lane, type: Number },
        judgment: { name: EngineArchetypeDataName.Judgment, type: DataType<Judgment> },
        accuracy: { name: EngineArchetypeDataName.Accuracy, type: Number },
    })

    sharedMemory = this.defineSharedMemory({
        targetTime: Number,
        targetScaledTime: Number,
        spawnTime: Number,
        hitTime: Number,
        missed: Boolean,
    })

    preprocess() {
        this.sharedMemory.targetTime = bpmChanges.at(this.import.beat).time
        this.sharedMemory.targetScaledTime = timeScaleChanges.at(
            this.sharedMemory.targetTime,
        ).scaledTime
        this.sharedMemory.spawnTime = this.sharedMemory.targetTime - noteDuration() * 1.4
        this.sharedMemory.missed = replay.isReplay
            ? this.import.judgment === Judgment.Miss
            : false
        this.sharedMemory.hitTime = replay.isReplay
            ? this.sharedMemory.targetTime + this.import.accuracy
            : this.sharedMemory.targetTime

        this.result.time = this.sharedMemory.hitTime
        this.result.bucket.index = buckets.holdHead.index
        this.result.bucket.value = (this.sharedMemory.hitTime - this.sharedMemory.targetTime) * 1000

        if (options.sfxEnabled) {
            if (!replay.isReplay || this.import.judgment === Judgment.Perfect) {
                effect.clips.perfect.schedule(this.sharedMemory.hitTime, 0.02)
            } else if (this.import.judgment === Judgment.Great) {
                effect.clips.great.schedule(this.sharedMemory.hitTime, 0.02)
            } else if (this.import.judgment === Judgment.Good) {
                effect.clips.good.schedule(this.sharedMemory.hitTime, 0.02)
            } else {
                effect.clips.miss.schedule(this.sharedMemory.targetTime + psychWindows.shit, 0.02)
            }
        }
    }

    spawnTime() {
        return this.sharedMemory.spawnTime
    }

    despawnTime() {
        if (this.sharedMemory.missed) {
            return this.sharedMemory.targetTime + psychWindows.shit
        }
        return this.sharedMemory.hitTime
    }

    updateSequential() {
        if (!this.sharedMemory.missed && time.now >= this.sharedMemory.hitTime - 0.03) {
            watchState.playerFlash.set(this.import.lane, this.sharedMemory.hitTime)
        }
    }

    updateParallel() {
        const nowScaled = timeScaleChanges.at(time.now).scaledTime
        const y = noteY(this.sharedMemory.targetScaledTime - nowScaled)
        if (y < -1.25 || y > 1.25) return

        drawFnfArrow(this.import.lane, playerLaneX(this.import.lane), y, noteRadius(), 10.5, 1)
    }

    terminate() {
        if (time.skip || this.sharedMemory.missed) return

        const x = playerLaneX(this.import.lane) * bopScale()
        const y = receptorY() * bopScale()
        const r = noteRadius() * 1.4
        particle.effects.spawn(
            tapParticleId(this.import.lane),
            Rect.one.scale(r, r).translate(x, y),
            0.3,
            false,
        )
    }
}
