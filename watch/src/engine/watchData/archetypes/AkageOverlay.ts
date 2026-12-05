import { drawAkageOverlay, isAkage } from '../akage.js'
import { options } from '../../configuration/options.js'
import { watchState } from '../sharedState.js'

export class AkageOverlay extends Archetype {
    spawnTime() { return -999999 }
    despawnTime() { return 999999 }
    updateParallel() { if (options.showScene && isAkage()) drawAkageOverlay(watchState.bopScale) }
}
