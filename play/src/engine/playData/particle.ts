import { ParticleEffectName } from '@sonolus/core'

export const particle = defineParticle({
    effects: {
        tapLeft: ParticleEffectName.NoteCircularTapPurple,
        tapDown: ParticleEffectName.NoteCircularTapCyan,
        tapUp: ParticleEffectName.NoteCircularTapGreen,
        tapRight: ParticleEffectName.NoteCircularTapRed,

        holdLeft: ParticleEffectName.NoteCircularHoldPurple,
        holdDown: ParticleEffectName.NoteCircularHoldCyan,
        holdUp: ParticleEffectName.NoteCircularHoldGreen,
        holdRight: ParticleEffectName.NoteCircularHoldRed,

        hurtHit: ParticleEffectName.NoteCircularAlternativeRed,
        slotGlow: ParticleEffectName.SlotCircular,
    },
})

export const tapParticleId = (lane: number): ParticleEffectId =>
    lane === 0
        ? particle.effects.tapLeft.id
        : lane === 1
          ? particle.effects.tapDown.id
          : lane === 2
            ? particle.effects.tapUp.id
            : particle.effects.tapRight.id

export const holdParticleId = (lane: number): ParticleEffectId =>
    lane === 0
        ? particle.effects.holdLeft.id
        : lane === 1
          ? particle.effects.holdDown.id
          : lane === 2
            ? particle.effects.holdUp.id
            : particle.effects.holdRight.id
