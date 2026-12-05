import { EngineArchetypeDataName } from '@sonolus/core'
import { FnfDataName } from '../../../../../shared/src/engine/data/archetypeNames.js'
import { options } from '../../configuration/options.js'
import { buckets } from '../buckets.js'
import { effect } from '../effect.js'
import { drawSustain, noteY, playerLaneX, receptorY } from '../layout.js'
import { watchState } from '../sharedState.js'

export class HoldTail extends Archetype {
    hasInput = true

    import = this.defineImport({
        beat: { name: EngineArchetypeDataName.Beat, type: Number },
        lane: { name: FnfDataName.Lane, type: Number },
        headRef: { name: FnfDataName.Head, type: Number },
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

    targetTime = this.entityMemory(Number)
    targetScaledTime = this.entityMemory(Number)
    endTime = this.entityMemory(Number)

    get head() {
        return this.sharedMemory.get(this.import.headRef)
    }

    preprocess() {
        this.targetTime = bpmChanges.at(this.import.beat).time
        this.targetScaledTime = timeScaleChanges.at(this.targetTime).scaledTime
        this.endTime = replay.isReplay
            ? this.targetTime + this.import.accuracy
            : this.targetTime

        this.result.time = this.endTime
        this.result.bucket.index = buckets.holdTail.index
        this.result.bucket.value = (this.endTime - this.targetTime) * 1000

        if (options.sfxEnabled && !this.head.missed) {
            if (!replay.isReplay || this.import.judgment !== Judgment.Miss) {
                effect.clips.perfect.schedule(this.endTime, 0.02)
            }
        }
    }

    spawnTime() {
        return this.head.spawnTime
    }

    despawnTime() {
        return Math.max(this.head.hitTime, this.endTime)
    }

    updateSequential() {
        if (!this.head.missed && time.now >= this.head.hitTime) {
            watchState.playerFlash.set(this.import.lane, time.now)
        }
    }

    updateParallel() {
        const nowScaled = timeScaleChanges.at(time.now).scaledTime
        const active = !this.head.missed && time.now >= this.head.hitTime

        const yHead = active ? receptorY() : noteY(this.head.targetScaledTime - nowScaled)
        const yTail = noteY(this.targetScaledTime - nowScaled)
        drawSustain(
            this.import.lane,
            playerLaneX(this.import.lane),
            yHead,
            yTail,
            8,
            this.head.missed ? 0.35 : 0.92,
        )
    }
}
