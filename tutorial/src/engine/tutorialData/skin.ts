import { SkinSpriteName } from '@sonolus/core'

export const skin = defineSkin({
    sprites: {
        lane: SkinSpriteName.Lane,
        laneAlt: SkinSpriteName.LaneAlternative,
        judgmentLine: SkinSpriteName.JudgmentLine,
        noteSlot: SkinSpriteName.NoteSlot,
        stageLeftBorder: SkinSpriteName.StageLeftBorder,
        stageRightBorder: SkinSpriteName.StageRightBorder,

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

        connDown: SkinSpriteName.NoteConnectionCyanSeamless,
        tailDown: SkinSpriteName.NoteTailCyan,
    },
})
