import { EngineArchetypeDataName } from '@sonolus/core'
import { FnfDataName } from '../../../../../shared/src/engine/data/archetypeNames.js'
import { stageState } from '../sharedState.js'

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
    spawnOrder() { return 1000 + this.targetTime }
    shouldSpawn() { return time.now >= this.targetTime }
    updateSequential() {
        if (this.import.kind === 1) { stageState.akActive = true; stageState.akZoom = this.import.value1 }
        else if (this.import.kind === 2) stageState.akReedStart = this.import.value1
        else if (this.import.kind === 3) stageState.akLyricIndex = this.import.value1
        else if (this.import.kind === 4) { stageState.akFlashStart = this.import.value1; stageState.akFlashDuration = this.import.value2 }
        else if (this.import.kind === 5) { stageState.akBlackFlashStart = this.import.value1; stageState.akBlackFlashDuration = this.import.value2 }
        else if (this.import.kind === 6) { stageState.akFocusStart = this.targetTime; stageState.akFocusFrom = this.import.value1; stageState.akFocusTo = this.import.value2 }
        this.despawn = true
    }
}
