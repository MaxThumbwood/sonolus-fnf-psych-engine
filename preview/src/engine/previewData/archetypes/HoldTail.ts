import { EngineArchetypeDataName } from '@sonolus/core'
import { FnfDataName } from '../../../../../shared/src/engine/data/archetypeNames.js'
import { drawPreviewSustain, previewState } from '../panel.js'

export class HoldTail extends Archetype {
    import = this.defineImport({
        beat: { name: EngineArchetypeDataName.Beat, type: Number },
        lane: { name: FnfDataName.Lane, type: Number },
        headRef: { name: FnfDataName.Head, type: Number },
    })

    sharedMemory = this.defineSharedMemory({
        targetTime: Number,
    })

    get head() {
        return this.sharedMemory.get(this.import.headRef)
    }

    preprocess() {
        const t = bpmChanges.at(this.import.beat).time
        previewState.lastTime = Math.max(previewState.lastTime, t)
    }

    render() {
        const t = bpmChanges.at(this.import.beat).time
        drawPreviewSustain(this.head.targetTime, t, true, this.import.lane, 8, 0.9)
    }
}
