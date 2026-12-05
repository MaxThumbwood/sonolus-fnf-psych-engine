import { drawAkageCharacters, isAkage } from '../akage.js'
import { options } from '../../configuration/options.js'
import { stageState } from '../sharedState.js'

export class AkageCharacters extends Archetype {
    spawnOrder() { return 1 }
    shouldSpawn() { return entityInfos.get(0).state === EntityState.Despawned }
    updateParallel() { if (options.showScene && isAkage()) drawAkageCharacters(stageState.bopScale) }
}
