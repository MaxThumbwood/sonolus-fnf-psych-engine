import { EngineArchetypeDataName } from '@sonolus/core'
import { FnfDataName } from '../../../../../shared/src/engine/data/archetypeNames.js'
import { watchState } from '../sharedState.js'

export class AkageCue extends Archetype {
    import = this.defineImport({
        beat: { name: EngineArchetypeDataName.Beat, type: Number },
        endBeat: { name: FnfDataName.EndBeat, type: Number },
        kind: { name: FnfDataName.CueKind, type: Number },
        value1: { name: FnfDataName.CueValue1, type: Number },
        value2: { name: FnfDataName.CueValue2, type: Number },
    })
    targetTime = this.entityMemory(Number)
    preprocess() { this.targetTime = bpmChanges.at(this.import.beat).time }
    spawnTime() { return this.targetTime }
    despawnTime() { return bpmChanges.at(this.import.endBeat).time }
    updateSequential() {
        if (this.import.kind === 1) { watchState.akActive = true; watchState.akZoom = this.import.value1 }
        else if (this.import.kind === 2) watchState.akReedStart = this.import.value1
        else if (this.import.kind === 3) watchState.akLyricIndex = this.import.value1
        else if (this.import.kind === 4) { watchState.akFlashStart = this.import.value1; watchState.akFlashDuration = this.import.value2 }
        else if (this.import.kind === 5) { watchState.akBlackFlashStart = this.import.value1; watchState.akBlackFlashDuration = this.import.value2 }
        else if (this.import.kind === 6) { watchState.akFocusStart = this.targetTime; watchState.akFocusFrom = this.import.value1; watchState.akFocusTo = this.import.value2 }
    }
}
