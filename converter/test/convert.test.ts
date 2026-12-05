import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { EngineArchetypeDataName, EngineArchetypeName } from '@sonolus/core'
import { FnfArchetypeName, FnfDataName } from '../../shared/src/engine/data/archetypeNames.js'
import { convertPsychChartToLevelData } from '../src/convert.js'
import { PsychChartFile } from '../src/types.js'

const __dirname = dirname(fileURLToPath(import.meta.url))

test('converts sample Psych Engine chart with BPM changes, sustains, hurt notes, opponent notes, and events', () => {
    const raw = readFileSync(resolve(__dirname, '../samples/funky-test.json'), 'utf8')
    const chart = JSON.parse(raw) as PsychChartFile
    const levelData = convertPsychChartToLevelData(chart)

    assert.equal(levelData.bgmOffset, 0)

    const byArchetype = (name: string) => levelData.entities.filter((e) => e.archetype === name)

    // Initialization + Stage
    assert.equal(byArchetype(FnfArchetypeName.Initialization).length, 1)
    assert.equal(byArchetype(FnfArchetypeName.Stage).length, 1)

    // Two BPM changes: 128 BPM at beat 0, 144 BPM at beat 20 (9375ms @ 128 BPM)
    const bpmChanges = byArchetype(EngineArchetypeName.BpmChange)
    assert.equal(bpmChanges.length, 2)
    assert.deepEqual(bpmChanges[0].data, [
        { name: EngineArchetypeDataName.Beat, value: 0 },
        { name: EngineArchetypeDataName.Bpm, value: 128 },
    ])
    assert.deepEqual(bpmChanges[1].data, [
        { name: EngineArchetypeDataName.Beat, value: 20 },
        { name: EngineArchetypeDataName.Bpm, value: 144 },
    ])

    // Initial scroll speed + Change Scroll Speed event
    const timeScales = byArchetype(EngineArchetypeName.TimeScaleChange)
    assert.equal(timeScales.length, 2)

    // HoldHead / HoldTail paired with refs
    const holdHeads = byArchetype(FnfArchetypeName.HoldHead)
    const holdTails = byArchetype(FnfArchetypeName.HoldTail)
    assert.equal(holdHeads.length, 3)
    assert.equal(holdTails.length, 3)
    for (let i = 0; i < holdHeads.length; i++) {
        const headName = holdHeads[i].name
        assert.ok(headName)
        const refField = holdTails[i].data.find((d) => d.name === FnfDataName.Head)
        assert.ok(refField && 'ref' in refField && refField.ref === headName)
    }

    // Hurt Notes (2 in section 4)
    const hurtNotes = byArchetype(FnfArchetypeName.HurtNote)
    assert.equal(hurtNotes.length, 2)

    // Opponent Notes (section 1: 4, section 3: 6, section 5: 4 -> 14 total)
    const oppNotes = byArchetype(FnfArchetypeName.OpponentNote)
    assert.equal(oppNotes.length, 14)

    // Camera Zoom events (3)
    const camEvents = byArchetype(FnfArchetypeName.CameraZoomEvent)
    assert.equal(camEvents.length, 3)
})
