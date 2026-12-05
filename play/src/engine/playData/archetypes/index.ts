import { AkageOverlay } from './AkageOverlay.js'
import { AkageCharacters } from './AkageCharacters.js'
import { AkageBackground } from './AkageBackground.js'
import { AkageCue } from './AkageCue.js'
import { CameraZoomEvent } from './CameraZoomEvent.js'
import { HoldHead } from './HoldHead.js'
import { HoldTail } from './HoldTail.js'
import { HurtNote } from './HurtNote.js'
import { Initialization } from './Initialization.js'
import { OpponentNote } from './OpponentNote.js'
import { Stage } from './Stage.js'
import { TapNote } from './TapNote.js'

export const archetypes = defineArchetypes({
    Initialization,
    Stage,
    TapNote,
    HoldHead,
    HoldTail,
    HurtNote,
    OpponentNote,
    CameraZoomEvent,
    AkageCue,
    AkageOverlay,
    AkageCharacters,
    AkageBackground,
})
