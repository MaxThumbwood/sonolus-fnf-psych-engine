import { EngineArchetypeDataName } from '@sonolus/core'
import { FnfDataName } from '../../../../../shared/src/engine/data/archetypeNames.js'
import { hurtWindow } from '../../../../../shared/src/engine/data/windows.js'
import { options } from '../../configuration/options.js'
import { effect } from '../effect.js'
import {
    bopScale,
    drawHurtArrow,
    noteDuration,
    noteRadius,
    noteY,
    playerLaneX,
    receptorY,
} from '../layout.js'
import { particle } from '../particle.js'

export class HurtNote extends Archetype {
    hasInput = true

    import = this.defineImport({
        beat: { name: EngineArchetypeDataName.Beat, type: Number },
        lane: { name: FnfDataName.Lane, type: Number },
        judgment: { name: EngineArchetypeDataName.Judgment, type: DataType<Judgment> },
        accuracy: { name: EngineArchetypeDataName.Accuracy, type: Number },
    })

    targetTime = this.entityMemory(Number)
    targetScaledTime = this.entityMemory(Number)
    hitHurt = this.entityMemory(Boolean)

    preprocess() {
        this.targetTime = bpmChanges.at(this.import.beat).time
        this.targetScaledTime = timeScaleChanges.at(this.targetTime).scaledTime
        this.hitHurt = replay.isReplay ? this.import.judgment === Judgment.Miss : false

        this.result.time = this.hitHurt
            ? this.targetTime + this.import.accuracy
            : this.targetTime + hurtWindow

        if (this.hitHurt && options.sfxEnabled) {
            effect.clips.miss.schedule(this.result.time, 0.02)
        }
    }

    spawnTime() {
        return this.targetTime - noteDuration() * 1.4
    }

    despawnTime() {
        return this.result.time
    }

    updateParallel() {
        const nowScaled = timeScaleChanges.at(time.now).scaledTime
        const y = noteY(this.targetScaledTime - nowScaled)
        if (y < -1.25 || y > 1.25) return

        drawHurtArrow(this.import.lane, playerLaneX(this.import.lane), y, noteRadius(), 11, 1)
    }

    terminate() {
        if (time.skip || !this.hitHurt) return

        const x = playerLaneX(this.import.lane) * bopScale()
        const y = receptorY() * bopScale()
        const r = noteRadius() * 1.8
        particle.effects.hurtHit.spawn(Rect.one.scale(r, r).translate(x, y), 0.4, false)
    }
}
