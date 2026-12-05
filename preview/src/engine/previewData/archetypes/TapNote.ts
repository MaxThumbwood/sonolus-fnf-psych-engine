import { EngineArchetypeDataName } from '@sonolus/core'
import { FnfDataName } from '../../../../../shared/src/engine/data/archetypeNames.js'
import { drawPreviewArrow, previewState } from '../panel.js'

export class TapNote extends Archetype {
    import = this.defineImport({
        beat: { name: EngineArchetypeDataName.Beat, type: Number },
        lane: { name: FnfDataName.Lane, type: Number },
    })

    preprocess() {
        const t = bpmChanges.at(this.import.beat).time
        previewState.lastTime = Math.max(previewState.lastTime, t)
    }

    render() {
        const t = bpmChanges.at(this.import.beat).time
        drawPreviewArrow(t, true, this.import.lane, 10, 1)
    }
}
