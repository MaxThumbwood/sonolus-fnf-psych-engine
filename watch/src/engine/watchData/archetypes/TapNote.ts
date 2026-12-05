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

export class TapNote extends Archetype {
    hasInput = true

    import = this.defineImport({
        beat: { name: EngineArchetypeDataName.Beat, type: Number },
        lane: { name: FnfDataName.Lane, type: Number },
        judgment: { name: EngineArchetypeDataName.Judgment, type: DataType<Judgment> },
        accuracy: { name: EngineArchetypeDataName.Accuracy, type: Number },
    })

    targetTime = this.entityMemory(Number)
    targetScaledTime = this.entityMemory(Number)
    hitTime = this.entityMemory(Number)

    preprocess() {
        this.targetTime = bpmChanges.at(this.import.beat).time
        this.targetScaledTime = timeScaleChanges.at(this.targetTime).scaledTime
        this.hitTime = replay.isReplay
            ? this.targetTime + this.import.accuracy
            : this.targetTime

        this.result.time = this.hitTime
        this.result.bucket.index = buckets.tapNote.index
        this.result.bucket.value = (this.hitTime - this.targetTime) * 1000

        if (options.sfxEnabled) {
            if (!replay.isReplay || this.import.judgment === Judgment.Perfect) {
                effect.clips.perfect.schedule(this.hitTime, 0.02)
            } else if (this.import.judgment === Judgment.Great) {
                effect.clips.great.schedule(this.hitTime, 0.02)
            } else if (this.import.judgment === Judgment.Good) {
                effect.clips.good.schedule(this.hitTime, 0.02)
            } else {
                effect.clips.miss.schedule(this.targetTime + psychWindows.shit, 0.02)
            }
        }
    }

    spawnTime() {
        return this.targetTime - noteDuration() * 1.4
    }

    despawnTime() {
        if (replay.isReplay && this.import.judgment === Judgment.Miss) {
            return this.targetTime + psychWindows.shit
        }
        return this.hitTime
    }

    updateSequential() {
        if (replay.isReplay && this.import.judgment === Judgment.Miss) return
        if (time.now >= this.hitTime - 0.03) {
            watchState.playerFlash.set(this.import.lane, this.hitTime)
        }
    }

    updateParallel() {
        const nowScaled = timeScaleChanges.at(time.now).scaledTime
        const y = noteY(this.targetScaledTime - nowScaled)
        if (y < -1.25 || y > 1.25) return

        drawFnfArrow(this.import.lane, playerLaneX(this.import.lane), y, noteRadius(), 10, 1)
    }

    terminate() {
        if (time.skip) return
        if (replay.isReplay && this.import.judgment === Judgment.Miss) return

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
