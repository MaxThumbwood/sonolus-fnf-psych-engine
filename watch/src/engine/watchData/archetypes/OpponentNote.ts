import { akageOpponentAlpha } from '../akage.js'
import { EngineArchetypeDataName } from '@sonolus/core'
import { FnfDataName } from '../../../../../shared/src/engine/data/archetypeNames.js'
import { options } from '../../configuration/options.js'
import {
    bopScale,
    drawFnfArrow,
    drawSustain,
    noteDuration,
    noteRadius,
    noteY,
    opponentLaneX,
    receptorY,
} from '../layout.js'
import { particle, tapParticleId } from '../particle.js'
import { watchState } from '../sharedState.js'

export class OpponentNote extends Archetype {
    import = this.defineImport({
        beat: { name: EngineArchetypeDataName.Beat, type: Number },
        lane: { name: FnfDataName.Lane, type: Number },
        endBeat: { name: FnfDataName.EndBeat, type: Number },
        alternate: { name: FnfDataName.Alternate, type: Number },
    })

    targetTime = this.entityMemory(Number)
    targetScaledTime = this.entityMemory(Number)
    endTime = this.entityMemory(Number)
    endScaledTime = this.entityMemory(Number)

    preprocess() {
        this.targetTime = bpmChanges.at(this.import.beat).time
        this.targetScaledTime = timeScaleChanges.at(this.targetTime).scaledTime
        const endBeat = Math.max(this.import.beat, this.import.endBeat)
        this.endTime = bpmChanges.at(endBeat).time
        this.endScaledTime = timeScaleChanges.at(this.endTime).scaledTime
    }

    spawnTime() {
        return this.targetTime - noteDuration() * 1.4
    }

    despawnTime() {
        return this.endTime
    }

    updateSequential() {
        if (time.now >= this.targetTime) {
            watchState.opponentFlash.set(this.import.lane, time.now)
            watchState.opponentAlternate.set(this.import.lane, this.import.alternate !== 0)
        }
    }

    updateParallel() {
        if (!options.showOpponent || options.middlescroll) return

        const nowScaled = timeScaleChanges.at(time.now).scaledTime
        const x = opponentLaneX(this.import.lane)

        if (this.endTime > this.targetTime + 0.01) {
            const yHead =
                time.now >= this.targetTime
                    ? receptorY()
                    : noteY(this.targetScaledTime - nowScaled)
            const yTail = noteY(this.endScaledTime - nowScaled)
            drawSustain(this.import.lane, x, yHead, yTail, 7, 0.78 * akageOpponentAlpha())
        }

        if (time.now < this.targetTime) {
            const y = noteY(this.targetScaledTime - nowScaled)
            if (y >= -1.25 && y <= 1.25) {
                drawFnfArrow(this.import.lane, x, y, noteRadius(), 9, 0.9 * akageOpponentAlpha())
            }
        }
    }

    terminate() {
        if (time.skip || !options.showOpponent || options.middlescroll || akageOpponentAlpha() < 0.01) return
        const x = opponentLaneX(this.import.lane) * bopScale()
        const y = receptorY() * bopScale()
        const r = noteRadius() * 1.2
        particle.effects.spawn(
            tapParticleId(this.import.lane),
            Rect.one.scale(r, r).translate(x, y),
            0.25,
            false,
        )
    }
}
