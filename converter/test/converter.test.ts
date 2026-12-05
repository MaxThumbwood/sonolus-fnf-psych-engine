import assert from 'node:assert/strict'
import test from 'node:test'
import { EngineArchetypeName } from '@sonolus/core'
import { FnfArchetypeName, FnfDataName } from '../../shared/src/engine/data/archetypeNames.js'
import { convertPsychChartToLevelData } from '../src/convert.js'
import { PsychChartFile } from '../src/types.js'

test('preserves opponent alt animations and samples interrupted scroll tweens', () => {
    const chart: PsychChartFile = { song: { song: 'Test', bpm: 120, speed: 2, notes: [
        { mustHitSection: false, sectionNotes: [[1000, 0, 0, 'Alt Animation'], [1500, 1, 0]] },
    ], events: [
        [1000, [['Change Scroll Speed', '2', '0.2']]],
        [1100, [['Change Scroll Speed', '1', '0.1']]],
    ] } }
    const entities = convertPsychChartToLevelData(chart).entities
    const opp = entities.filter(e => e.archetype === FnfArchetypeName.OpponentNote)
    assert.deepEqual(opp.map(e => e.data.find(d => d.name === FnfDataName.Alternate)), [
        { name: FnfDataName.Alternate, value: 1 }, { name: FnfDataName.Alternate, value: 0 },
    ])
    const scale = entities.filter(e => e.archetype === EngineArchetypeName.TimeScaleChange)
    const pairs = scale.map(e => e.data.map(d => 'value' in d ? d.value : null))
    assert.deepEqual(pairs, [[0,1], [2.1,1.25], [2.3,1.25], [2.4,1]])
})
