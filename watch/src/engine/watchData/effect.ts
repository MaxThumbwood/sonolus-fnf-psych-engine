import { EffectClipName } from '@sonolus/core'

export const effect = defineEffect({
    clips: {
        perfect: EffectClipName.Perfect,
        great: EffectClipName.Great,
        good: EffectClipName.Good,
        miss: EffectClipName.Miss,
        hold: EffectClipName.Hold,
        stage: EffectClipName.Stage,
    },
})
