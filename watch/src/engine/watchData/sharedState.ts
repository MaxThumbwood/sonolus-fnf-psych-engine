export const watchState = levelMemory({
    bopScale: Number,
    extraZoom: Number,
    lastBeat: Number,
    playerFlash: Tuple(4, Number),
    opponentFlash: Tuple(4, Number),
})
