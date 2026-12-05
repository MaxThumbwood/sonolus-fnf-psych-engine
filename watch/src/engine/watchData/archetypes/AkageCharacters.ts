import { drawAkageCharacters, isAkage } from '../akage.js'
import { options } from '../../configuration/options.js'
import { watchState } from '../sharedState.js'

export class AkageCharacters extends Archetype {
    spawnTime() { return -999999 }
    despawnTime() { return 999999 }
    updateParallel() { if (options.showScene && isAkage()) drawAkageCharacters(watchState.bopScale) }
}
