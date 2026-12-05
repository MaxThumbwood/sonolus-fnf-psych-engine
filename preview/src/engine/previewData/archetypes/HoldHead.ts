import { EngineArchetypeDataName } from '@sonolus/core'
import { FnfDataName } from '../../../../../shared/src/engine/data/archetypeNames.js'
import { drawPreviewArrow, previewState } from '../panel.js'

export class HoldHead extends Archetype {
    import = this.defineImport({
        beat: { name: EngineArchetypeDataName.Beat, type: Number },
        lane: { name: FnfDataName.Lane, type: Number },
    })

    sharedMemory = this.defineSharedMemory({
        targetTime: Number,
    })

    preprocess() {
        const t = bpmChanges.at(this.import.beat).time
        this.sharedMemory.targetTime = t
        previewState.lastTime = Math.max(previewState.lastTime, t)
    }

    render() {
        drawPreviewArrow(this.sharedMemory.targetTime, true, this.import.lane, 10, 1)
    }
}
