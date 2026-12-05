import { EngineArchetypeDataName, EngineArchetypeName, LevelData, LevelDataEntity } from '@sonolus/core'
import { FnfArchetypeName, FnfDataName } from '../../shared/src/engine/data/archetypeNames.js'
import { ConvertOptions, PsychChartFile, PsychSongData } from './types.js'

interface BpmPoint {
    timeMs: number
    beat: number
    bpm: number
}

const normalizeSongData = (chart: PsychChartFile): PsychSongData => {
    if ('song' in chart && typeof chart.song === 'object' && chart.song !== null) {
        return chart.song
    }
    return chart as PsychSongData
}

const isHurtNoteType = (noteType: unknown): boolean => {
    if (typeof noteType !== 'string') return false
    const lower = noteType.trim().toLowerCase()
    return (
        lower === 'hurt note' ||
        lower === 'hurt' ||
        lower === 'mine' ||
        lower === 'mine note' ||
        lower === 'damage' ||
        lower === 'poison'
    )
}

/**
 * Build a piecewise-linear BPM timeline from section BPM changes and "Change BPM" events,
 * enabling accurate ms -> beat conversion across the entire chart.
 */
const buildBpmTimeline = (song: PsychSongData): BpmPoint[] => {
    const baseBpm = song.bpm > 0 ? song.bpm : 120
    const rawChanges: Array<{ timeMs: number; bpm: number }> = [{ timeMs: 0, bpm: baseBpm }]

    let cursorMs = 0
    let currentBpm = baseBpm

    for (const section of song.notes ?? []) {
        if (section.changeBPM && section.bpm && section.bpm > 0) {
            currentBpm = section.bpm
            rawChanges.push({ timeMs: cursorMs, bpm: currentBpm })
        }
        const sectionBeats =
            section.sectionBeats ?? (section.lengthInSteps ? section.lengthInSteps / 4 : 4)
        cursorMs += (sectionBeats * 60000) / currentBpm
    }

    for (const [timeMs, events] of song.events ?? []) {
        for (const [name, v1] of events) {
            if (name.toLowerCase() === 'change bpm') {
                const bpm = Number.parseFloat(v1)
                if (Number.isFinite(bpm) && bpm > 0) {
                    rawChanges.push({ timeMs: Math.max(0, timeMs), bpm })
                }
            }
        }
    }

    rawChanges.sort((a, b) => a.timeMs - b.timeMs)

    // Deduplicate identical timestamps (keep last BPM at same timestamp)
    const deduped: Array<{ timeMs: number; bpm: number }> = []
    for (const ch of rawChanges) {
        const last = deduped[deduped.length - 1]
        if (last && Math.abs(last.timeMs - ch.timeMs) < 0.5) {
            last.bpm = ch.bpm
        } else if (!last || Math.abs(last.bpm - ch.bpm) > 1e-6) {
            deduped.push({ ...ch })
        }
    }

    const timeline: BpmPoint[] = []
    let accBeat = 0
    let prevTimeMs = 0
    let prevBpm = deduped[0]?.bpm ?? baseBpm

    for (const ch of deduped) {
        if (ch.timeMs > prevTimeMs) {
            accBeat += ((ch.timeMs - prevTimeMs) * prevBpm) / 60000
        }
        timeline.push({
            timeMs: ch.timeMs,
            beat: accBeat,
            bpm: ch.bpm,
        })
        prevTimeMs = ch.timeMs
        prevBpm = ch.bpm
    }

    return timeline
}

const msToBeat = (timeMs: number, timeline: BpmPoint[]): number => {
    if (timeline.length === 0) return (timeMs * 120) / 60000
    let active = timeline[0]
    for (let i = 1; i < timeline.length; i++) {
        if (timeline[i].timeMs <= timeMs) {
            active = timeline[i]
        } else {
            break
        }
    }
    return active.beat + ((timeMs - active.timeMs) * active.bpm) / 60000
}

const roundBeat = (beat: number): number => Math.round(beat * 10000) / 10000

/**
 * Convert a Friday Night Funkin' / Psych Engine chart JSON into Sonolus LevelData.
 */
export const convertPsychChartToLevelData = (
    chart: PsychChartFile,
    options: ConvertOptions = {},
): LevelData => {
    const {
        bgmOffset = 0,
        minSustainMs = 40,
        includeOpponent = true,
        includeHurtNotes = true,
        includeCameraEvents = true,
    } = options

    const song = normalizeSongData(chart)
    const timeline = buildBpmTimeline(song)
    const baseSpeed = song.speed && song.speed > 0 ? song.speed : 2.0

    // Normalize Psych Engine's scroll speed (where ~2.0 is standard) onto Sonolus timeScale
    const baseTimeScale = Math.round((baseSpeed / 2.0) * 1000) / 1000

    const entities: LevelDataEntity[] = [
        {
            archetype: FnfArchetypeName.Initialization,
            data: [],
        },
        {
            archetype: FnfArchetypeName.Stage,
            data: [],
        },
    ]

    // Emit #BPM_CHANGE entities
    for (const point of timeline) {
        entities.push({
            archetype: EngineArchetypeName.BpmChange,
            data: [
                { name: EngineArchetypeDataName.Beat, value: roundBeat(point.beat) },
                { name: EngineArchetypeDataName.Bpm, value: point.bpm },
            ],
        })
    }

    // Emit initial #TIMESCALE_CHANGE for chart's native scroll speed
    entities.push({
        archetype: EngineArchetypeName.TimeScaleChange,
        data: [
            { name: EngineArchetypeDataName.Beat, value: 0 },
            { name: EngineArchetypeDataName.TimeScale, value: baseTimeScale },
        ],
    })

    // Convert notes from all sections
    let holdCounter = 0

    for (const section of song.notes ?? []) {
        const mustHit = Boolean(section.mustHitSection)

        for (const rawNote of section.sectionNotes ?? []) {
            if (!Array.isArray(rawNote) || rawNote.length < 2) continue

            const strumTimeMs = Number(rawNote[0])
            const noteData = Math.floor(Number(rawNote[1]))
            const sustainMs = Number(rawNote[2] ?? 0)
            const noteType = rawNote[3]

            // Skip event-column notes (noteData < 0) or invalid indices
            if (!Number.isFinite(strumTimeMs) || noteData < 0 || noteData > 7) continue

            const isFirstHalf = noteData < 4
            const isPlayer = mustHit ? isFirstHalf : !isFirstHalf
            const lane = noteData % 4

            const beat = roundBeat(msToBeat(strumTimeMs, timeline))
            const isHurt = isHurtNoteType(noteType)

            if (isPlayer) {
                if (isHurt) {
                    if (!includeHurtNotes) continue
                    entities.push({
                        archetype: FnfArchetypeName.HurtNote,
                        data: [
                            { name: EngineArchetypeDataName.Beat, value: beat },
                            { name: FnfDataName.Lane, value: lane },
                        ],
                    })
                } else if (sustainMs >= minSustainMs) {
                    const endBeat = roundBeat(msToBeat(strumTimeMs + sustainMs, timeline))
                    if (endBeat > beat) {
                        const headName = `hold_${holdCounter++}`
                        entities.push({
                            name: headName,
                            archetype: FnfArchetypeName.HoldHead,
                            data: [
                                { name: EngineArchetypeDataName.Beat, value: beat },
                                { name: FnfDataName.Lane, value: lane },
                            ],
                        })
                        entities.push({
                            archetype: FnfArchetypeName.HoldTail,
                            data: [
                                { name: EngineArchetypeDataName.Beat, value: endBeat },
                                { name: FnfDataName.Lane, value: lane },
                                { name: FnfDataName.Head, ref: headName },
                            ],
                        })
                    } else {
                        entities.push({
                            archetype: FnfArchetypeName.TapNote,
                            data: [
                                { name: EngineArchetypeDataName.Beat, value: beat },
                                { name: FnfDataName.Lane, value: lane },
                            ],
                        })
                    }
                } else {
                    entities.push({
                        archetype: FnfArchetypeName.TapNote,
                        data: [
                            { name: EngineArchetypeDataName.Beat, value: beat },
                            { name: FnfDataName.Lane, value: lane },
                        ],
                    })
                }
            } else if (includeOpponent && !isHurt) {
                const endBeat =
                    sustainMs >= minSustainMs
                        ? roundBeat(msToBeat(strumTimeMs + sustainMs, timeline))
                        : beat
                entities.push({
                    archetype: FnfArchetypeName.OpponentNote,
                    data: [
                        { name: EngineArchetypeDataName.Beat, value: beat },
                        { name: FnfDataName.Lane, value: lane },
                        { name: FnfDataName.EndBeat, value: Math.max(beat, endBeat) },
                        { name: FnfDataName.Alternate, value: (typeof noteType === 'string' && noteType.trim().toLowerCase() === 'alt animation') || section.altAnim ? 1 : 0 },
                    ],
                })
            }
        }
    }

    // Collect speed events separately so a new tween can interrupt an earlier one.
    const scrollEvents: Array<{ timeMs: number; target: number; durationMs: number }> = []

    // Convert Psych Engine events
    for (const [timeMs, events] of song.events ?? []) {
        const beat = roundBeat(msToBeat(timeMs, timeline))
        for (const [eventName, v1, v2] of events) {
            const lower = eventName.trim().toLowerCase()
            if (lower === 'add camera zoom' && includeCameraEvents) {
                const parsed = Number.parseFloat(v1)
                const intensity = Number.isFinite(parsed) && parsed > 0 ? parsed : 0.03
                entities.push({
                    archetype: FnfArchetypeName.CameraZoomEvent,
                    data: [
                        { name: EngineArchetypeDataName.Beat, value: beat },
                        { name: FnfDataName.Intensity, value: intensity },
                    ],
                })
            } else if (lower === 'change scroll speed') {
                const mult = Number.parseFloat(v1)
                if (Number.isFinite(mult) && mult > 0) {
                    const duration = Number.parseFloat(v2)
                    scrollEvents.push({
                        timeMs,
                        target: baseTimeScale * mult,
                        durationMs: Number.isFinite(duration) && duration > 0 ? duration * 1000 : 0,
                    })
                }
            }
        }
    }

    // Sonolus time scales are step changes. Sample Psych's linear speed tween at
    // 50 ms intervals, stopping at the next speed event to avoid stale samples.
    scrollEvents.sort((a, b) => a.timeMs - b.timeMs)
    let currentScale = baseTimeScale
    let tweenStart = 0, tweenEnd = 0, tweenFrom = currentScale, tweenTarget = currentScale
    for (let i = 0; i < scrollEvents.length; i++) {
        const e = scrollEvents[i]
        if (e.timeMs < tweenEnd && tweenEnd > tweenStart) {
            currentScale = tweenFrom + (tweenTarget - tweenFrom) *
                Math.max(0, Math.min(1, (e.timeMs - tweenStart) / (tweenEnd - tweenStart)))
        } else {
            currentScale = tweenTarget
        }
        tweenStart = e.timeMs
        tweenEnd = e.timeMs + e.durationMs
        tweenFrom = currentScale
        tweenTarget = e.target
        const nextTime = scrollEvents[i + 1]?.timeMs ?? Infinity
        const samples = e.durationMs > 0 ? Math.min(200, Math.ceil(e.durationMs / 50)) : 0
        if (samples === 0) {
            entities.push({ archetype: EngineArchetypeName.TimeScaleChange, data: [
                { name: EngineArchetypeDataName.Beat, value: roundBeat(msToBeat(e.timeMs, timeline)) },
                { name: EngineArchetypeDataName.TimeScale, value: Math.round(e.target * 10000) / 10000 },
            ] })
        } else {
            for (let j = 1; j <= samples; j++) {
                const at = e.timeMs + e.durationMs * j / samples
                if (at >= nextTime) break
                const value = tweenFrom + (e.target - tweenFrom) * j / samples
                entities.push({ archetype: EngineArchetypeName.TimeScaleChange, data: [
                    { name: EngineArchetypeDataName.Beat, value: roundBeat(msToBeat(at, timeline)) },
                    { name: EngineArchetypeDataName.TimeScale, value: Math.round(value * 10000) / 10000 },
                ] })
            }
        }
    }

    return {
        bgmOffset,
        entities,
    }
}
