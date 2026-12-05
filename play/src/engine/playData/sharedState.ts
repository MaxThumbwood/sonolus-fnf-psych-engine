export const stageState = levelMemory({
    bopScale: Number,
    extraZoom: Number,
    lastBeat: Number,
    akActive: Boolean,
    akCenterFactor: Number,
    akOppAlpha: Number,
    akHudAlpha: Number,
    akHealthAlpha: Number,
    akHudAngle: Number,
    akHudY: Number,
    akZoom: Number,
    akReedStart: Number,
    akLyricIndex: Number,
    akFlashStart: Number,
    akFlashDuration: Number,
    akBlackFlashStart: Number,
    akBlackFlashDuration: Number,
    akFocusStart: Number,
    akFocusFrom: Number,
    akFocusTo: Number,
    health: Number,
    playerFlash: Tuple(4, Number),
    opponentFlash: Tuple(4, Number),
    opponentAlternate: Tuple(4, Boolean),
    playerHeld: Tuple(4, Boolean),
    usedTouchIds: Collection(16, TouchId),
    laneConsumedFrame: Tuple(4, Number),
})

export const clampHealth = (value: number) => Math.clamp(value, 0, 1000)

export const isTouchUsed = (touch: Touch) => stageState.usedTouchIds.has(touch.id)

export const markTouchUsed = (touch: Touch) => {
    stageState.usedTouchIds.add(touch.id)
}
