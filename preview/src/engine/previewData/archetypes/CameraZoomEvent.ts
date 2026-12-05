import { EngineArchetypeDataName } from '@sonolus/core'
import { FnfDataName } from '../../../../../shared/src/engine/data/archetypeNames.js'
import { panel, panelCenterX, panelIndex, panelY } from '../panel.js'
import { skin } from '../skin.js'

export class CameraZoomEvent extends Archetype {
    import = this.defineImport({
        beat: { name: EngineArchetypeDataName.Beat, type: Number },
        intensity: { name: FnfDataName.Intensity, type: Number },
    })

    render() {
        const t = bpmChanges.at(this.import.beat).time
        const cx = panelCenterX(panelIndex(t))
        const y = panelY(t)
        const half = panel.gap * 0.5 + 4 * panel.laneW

        skin.sprites.gridYellow.draw(
            new Rect({ l: cx - half, r: cx + half, b: y - 0.006, t: y + 0.006 }),
            [3],
            0.75,
        )
    }
}
