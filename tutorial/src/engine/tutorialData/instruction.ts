import { InstructionIconName, Text } from '@sonolus/core'

export const instruction = defineInstruction({
    texts: {
        tap: Text.Tap,
        hold: Text.TapHold,
        avoid: 'Avoid Hurt Notes (Do NOT tap!)',
    },
    icons: {
        hand: InstructionIconName.Hand,
    },
})
