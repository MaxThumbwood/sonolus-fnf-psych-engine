import { ParticleEffectName } from '@sonolus/core'

export const particle = defineParticle({
    effects: {
        tapUp: ParticleEffectName.NoteCircularTapGreen,
        tapDown: ParticleEffectName.NoteCircularTapCyan,
        holdDown: ParticleEffectName.NoteCircularHoldCyan,
        slotGlow: ParticleEffectName.SlotCircular,
    },
})
