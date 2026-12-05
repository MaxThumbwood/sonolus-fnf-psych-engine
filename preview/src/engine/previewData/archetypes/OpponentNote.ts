import { EngineArchetypeDataName } from '@sonolus/core'
import { FnfDataName } from '../../../../../shared/src/engine/data/archetypeNames.js'
import { drawPreviewArrow, drawPreviewSustain, previewState } from '../panel.js'

export class OpponentNote extends Archetype {
    import = this.defineImport({
        beat: { name: EngineArchetypeDataName.Beat, type: Number },
        lane: { name: FnfDataName.Lane, type: Number },
        endBeat: { name: FnfDataName.EndBeat, type: Number },
    })

    preprocess() {
        const endBeat = Math.max(this.import.beat, this.import.endBeat)
        const endTime = bpmChanges.at(endBeat).time
        previewState.lastTime = Math.max(previewState.lastTime, endTime)
    }

    render() {
        const t = bpmChanges.at(this.import.beat).time
        const endBeat = Math.max(this.import.beat, this.import.endBeat)
        const endTime = bpmChanges.at(endBeat).time

        if (endTime > t + 0.01) {
            drawPreviewSustain(t, endTime, false, this.import.lane, 7, 0.72)
        }
        drawPreviewArrow(t, false, this.import.lane, 9, 0.85)
    }
}
