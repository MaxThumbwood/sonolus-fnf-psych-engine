import { EngineArchetypeDataName } from '@sonolus/core'
import { FnfDataName } from '../../../../../shared/src/engine/data/archetypeNames.js'
import { stageState } from '../sharedState.js'

export class CameraZoomEvent extends Archetype {
    import = this.defineImport({
        beat: { name: EngineArchetypeDataName.Beat, type: Number },
        intensity: { name: FnfDataName.Intensity, type: Number },
    })

    targetTime = this.entityMemory(Number)

    preprocess() {
        this.targetTime = bpmChanges.at(this.import.beat).time
    }

    spawnOrder() {
        return 1000 + this.targetTime
    }

    shouldSpawn() {
        return time.now >= this.targetTime
    }

    updateSequential() {
        const boost = this.import.intensity > 0 ? this.import.intensity : 0.035
        stageState.extraZoom = Math.min(0.16, stageState.extraZoom + boost)
        this.despawn = true
    }
}
