import { drawAkageBackground, isAkage } from '../akage.js'
import { options } from '../../configuration/options.js'
import { watchState } from '../sharedState.js'

export class AkageBackground extends Archetype {
    spawnTime() { return -999999 }
    despawnTime() { return 999999 }
    updateParallel() { if (options.showScene && isAkage()) drawAkageBackground(watchState.bopScale) }
}
