import { EngineArchetypeDataName } from '@sonolus/core'
import { FnfDataName } from '../../../../../shared/src/engine/data/archetypeNames.js'
import { watchState } from '../sharedState.js'

export class CameraZoomEvent extends Archetype {
    import = this.defineImport({
        beat: { name: EngineArchetypeDataName.Beat, type: Number },
        intensity: { name: FnfDataName.Intensity, type: Number },
    })

    targetTime = this.entityMemory(Number)
    triggered = this.entityMemory(Boolean)

    preprocess() {
        this.targetTime = bpmChanges.at(this.import.beat).time
    }

    spawnTime() {
        return this.targetTime
    }

    despawnTime() {
        return this.targetTime + 0.05
    }

    initialize() {
        this.triggered = false
    }

    updateSequential() {
        if (this.triggered || time.skip) return
        this.triggered = true
        const boost = this.import.intensity > 0 ? this.import.intensity : 0.035
        watchState.extraZoom = Math.min(0.16, watchState.extraZoom + boost)
    }
}
