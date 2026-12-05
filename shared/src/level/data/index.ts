import { EngineArchetypeDataName, EngineArchetypeName, LevelData } from '@sonolus/core'
import { FnfArchetypeName, FnfDataName } from '../../engine/data/archetypeNames.js'

const tap = (beat: number, lane: number) => ({
    archetype: FnfArchetypeName.TapNote,
    data: [
        { name: EngineArchetypeDataName.Beat, value: beat },
        { name: FnfDataName.Lane, value: lane },
    ],
})

const hold = (name: string, beat: number, endBeat: number, lane: number) => [
    {
        name,
        archetype: FnfArchetypeName.HoldHead,
        data: [
            { name: EngineArchetypeDataName.Beat, value: beat },
            { name: FnfDataName.Lane, value: lane },
        ],
    },
    {
        archetype: FnfArchetypeName.HoldTail,
        data: [
            { name: EngineArchetypeDataName.Beat, value: endBeat },
            { name: FnfDataName.Lane, value: lane },
            { name: FnfDataName.Head, ref: name },
        ],
    },
]

const hurt = (beat: number, lane: number) => ({
    archetype: FnfArchetypeName.HurtNote,
    data: [
        { name: EngineArchetypeDataName.Beat, value: beat },
        { name: FnfDataName.Lane, value: lane },
    ],
})

const opp = (beat: number, lane: number, endBeat = beat) => ({
    archetype: FnfArchetypeName.OpponentNote,
    data: [
        { name: EngineArchetypeDataName.Beat, value: beat },
        { name: FnfDataName.Lane, value: lane },
        { name: FnfDataName.EndBeat, value: endBeat },
    ],
})

const camZoom = (beat: number, intensity = 0.04) => ({
    archetype: FnfArchetypeName.CameraZoomEvent,
    data: [
        { name: EngineArchetypeDataName.Beat, value: beat },
        { name: FnfDataName.Intensity, value: intensity },
    ],
})

export const data: LevelData = {
    bgmOffset: 0,
    entities: [
        {
            archetype: FnfArchetypeName.Initialization,
            data: [],
        },
        {
            archetype: FnfArchetypeName.Stage,
            data: [],
        },
        // 128 BPM opening, shifting to 144 BPM at beat 20
        {
            archetype: EngineArchetypeName.BpmChange,
            data: [
                { name: EngineArchetypeDataName.Beat, value: 0 },
                { name: EngineArchetypeDataName.Bpm, value: 128 },
            ],
        },
        {
            archetype: EngineArchetypeName.BpmChange,
            data: [
                { name: EngineArchetypeDataName.Beat, value: 20 },
                { name: EngineArchetypeDataName.Bpm, value: 144 },
            ],
        },
        // Native Psych scroll speed (2.4 -> 1.2x), bumping up at beat 20
        {
            archetype: EngineArchetypeName.TimeScaleChange,
            data: [
                { name: EngineArchetypeDataName.Beat, value: 0 },
                { name: EngineArchetypeDataName.TimeScale, value: 1.2 },
            ],
        },
        {
            archetype: EngineArchetypeName.TimeScaleChange,
            data: [
                { name: EngineArchetypeDataName.Beat, value: 20 },
                { name: EngineArchetypeDataName.TimeScale, value: 1.38 },
            ],
        },

        // Section 1 (beats 4..8): Opponent phrase
        opp(4, 0),
        opp(5, 1),
        opp(6, 2),
        opp(7, 3, 8),

        // Section 2 (beats 8..12): Player response
        camZoom(8, 0.045),
        tap(8, 0),
        tap(9, 1),
        tap(10, 2),
        ...hold('hold_0', 11, 12, 3),

        // Section 3 (beats 12..16): Opponent faster groove
        opp(12, 2),
        opp(12.5, 3),
        opp(13, 1),
        opp(13.5, 0),
        opp(14, 2, 15),
        opp(15, 1),

        // Section 4 (beats 16..20): Player groove + Hurt Notes (Mines)
        camZoom(16, 0.05),
        tap(16, 2),
        tap(16.5, 3),
        tap(17, 1),
        hurt(17, 3),
        tap(17.5, 0),
        ...hold('hold_1', 18, 19, 2),
        tap(19, 1),
        hurt(19, 0),

        // Section 5 (beats 20..24, 144 BPM): Duet climax
        camZoom(20, 0.06),
        opp(20, 0),
        tap(20, 0),
        opp(20.5, 1),
        tap(20.5, 1),
        opp(21, 2),
        tap(21, 2),
        opp(21.5, 3, 22.5),
        ...hold('hold_2', 21.5, 22.5, 3),
        tap(23, 0),
        tap(23, 3),
    ],
}
