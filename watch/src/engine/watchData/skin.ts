import { SkinSpriteName } from '@sonolus/core'

export const skin = defineSkin({
    sprites: {
        lane: SkinSpriteName.Lane,
        laneAlt: SkinSpriteName.LaneAlternative,
        judgmentLine: SkinSpriteName.JudgmentLine,
        noteSlot: SkinSpriteName.NoteSlot,
        stageMiddle: SkinSpriteName.StageMiddle,
        stageLeftBorder: SkinSpriteName.StageLeftBorder,
        stageRightBorder: SkinSpriteName.StageRightBorder,
        gridGreen: SkinSpriteName.GridGreen,
        gridRed: SkinSpriteName.GridRed,

        headLeft: SkinSpriteName.NoteHeadPurple,
        headDown: SkinSpriteName.NoteHeadCyan,
        headUp: SkinSpriteName.NoteHeadGreen,
        headRight: SkinSpriteName.NoteHeadRed,
        headHurt: SkinSpriteName.NoteHeadNeutral,

        arrowNeutral: SkinSpriteName.DirectionalMarkerNeutral,
        arrowLeft: SkinSpriteName.DirectionalMarkerPurple,
        arrowDown: SkinSpriteName.DirectionalMarkerCyan,
        arrowUp: SkinSpriteName.DirectionalMarkerGreen,
        arrowRight: SkinSpriteName.DirectionalMarkerRed,
        hurtMarker: SkinSpriteName.SimultaneousMarkerRed,

        connLeft: SkinSpriteName.NoteConnectionPurpleSeamless,
        connDown: SkinSpriteName.NoteConnectionCyanSeamless,
        connUp: SkinSpriteName.NoteConnectionGreenSeamless,
        connRight: SkinSpriteName.NoteConnectionRedSeamless,

        tailLeft: SkinSpriteName.NoteTailPurple,
        tailDown: SkinSpriteName.NoteTailCyan,
        tailUp: SkinSpriteName.NoteTailGreen,
        tailRight: SkinSpriteName.NoteTailRed,
    },
})

export const headSpriteId = (lane: number): SkinSpriteId =>
    lane === 0
        ? skin.sprites.headLeft.id
        : lane === 1
          ? skin.sprites.headDown.id
          : lane === 2
            ? skin.sprites.headUp.id
            : skin.sprites.headRight.id

export const arrowSpriteId = (lane: number): SkinSpriteId =>
    lane === 0
        ? skin.sprites.arrowLeft.id
        : lane === 1
          ? skin.sprites.arrowDown.id
          : lane === 2
            ? skin.sprites.arrowUp.id
            : skin.sprites.arrowRight.id

export const connSpriteId = (lane: number): SkinSpriteId =>
    lane === 0
        ? skin.sprites.connLeft.id
        : lane === 1
          ? skin.sprites.connDown.id
          : lane === 2
            ? skin.sprites.connUp.id
            : skin.sprites.connRight.id

export const tailSpriteId = (lane: number): SkinSpriteId =>
    lane === 0
        ? skin.sprites.tailLeft.id
        : lane === 1
          ? skin.sprites.tailDown.id
          : lane === 2
            ? skin.sprites.tailUp.id
            : skin.sprites.tailRight.id
