/**
 * Standard Friday Night Funkin' / Psych Engine (v0.5 - v1.0) chart JSON structures.
 */

/**
 * A single note tuple in Psych Engine:
 * [strumTimeMs, noteData, sustainLengthMs, noteType?]
 *
 * noteData (0..7):
 *   When section.mustHitSection === true:
 *     0..3 = Player (Left, Down, Up, Right)
 *     4..7 = Opponent (Left, Down, Up, Right)
 *   When section.mustHitSection === false:
 *     0..3 = Opponent (Left, Down, Up, Right)
 *     4..7 = Player (Left, Down, Up, Right)
 */
export type PsychSectionNote = [
    strumTimeMs: number,
    noteData: number,
    sustainLengthMs: number,
    noteType?: string | number | boolean,
]

export interface PsychSection {
    sectionNotes: PsychSectionNote[]
    mustHitSection?: boolean
    gfSection?: boolean
    bpm?: number
    changeBPM?: boolean
    lengthInSteps?: number
    sectionBeats?: number
    altAnim?: boolean
}

/**
 * Psych Engine event tuple: [eventName, value1, value2]
 */
export type PsychEventEntry = [eventName: string, value1: string, value2: string]

/**
 * Psych Engine event group at a given timestamp: [timeMs, PsychEventEntry[]]
 */
export type PsychEventGroup = [timeMs: number, events: PsychEventEntry[]]

export interface PsychSongData {
    song: string
    bpm: number
    speed?: number
    needsVoices?: boolean
    player1?: string
    player2?: string
    gfVersion?: string
    stage?: string
    notes: PsychSection[]
    events?: PsychEventGroup[]
    format?: string
}

/**
 * Root Psych Engine JSON file (either wrapped in `{ song: PsychSongData }` or flat Psych v1.0).
 */
export type PsychChartFile =
    | {
          song: PsychSongData
      }
    | PsychSongData

export interface ConvertOptions {
    /** Audio offset in seconds (default: 0) */
    bgmOffset?: number
    /** Minimum sustain length in ms to be treated as a HoldNote (default: 40) */
    minSustainMs?: number
    /** Include opponent strumline notes (default: true) */
    includeOpponent?: boolean
    /** Include Psych Engine Hurt Notes / Mines (default: true) */
    includeHurtNotes?: boolean
    /** Include Psych Engine Camera Zoom events (default: true) */
    includeCameraEvents?: boolean
}
