import { EngineArchetypeDataName } from '@sonolus/core'
import { FnfDataName } from '../../../../../shared/src/engine/data/archetypeNames.js'
import { psychWindows } from '../../../../../shared/src/engine/data/windows.js'
import { options } from '../../configuration/options.js'
import { buckets } from '../buckets.js'
import { effect } from '../effect.js'
import {
    bopScale,
    drawFnfArrow,
    isTouchInPlayerLane,
    noteDuration,
    noteRadius,
    noteY,
    playerLaneX,
    receptorY,
} from '../layout.js'
import { particle, tapParticleId } from '../particle.js'
import { clampHealth, isTouchUsed, markTouchUsed, stageState } from '../sharedState.js'

export class HoldHead extends Archetype {
    hasInput = true

    import = this.defineImport({
        beat: { name: EngineArchetypeDataName.Beat, type: Number },
        lane: { name: FnfDataName.Lane, type: Number },
    })

    sharedMemory = this.defineSharedMemory({
        targetTime: Number,
        targetScaledTime: Number,
        spawnTime: Number,
        isHit: Boolean,
        isEnded: Boolean,
    })

    preprocess() {
        this.sharedMemory.targetTime = bpmChanges.at(this.import.beat).time
        this.sharedMemory.targetScaledTime = timeScaleChanges.at(
            this.sharedMemory.targetTime,
        ).scaledTime
        this.sharedMemory.spawnTime = this.sharedMemory.targetTime - noteDuration() * 1.4
        this.sharedMemory.isHit = false
        this.sharedMemory.isEnded = false

        this.result.accuracy = psychWindows.shit
    }

    spawnOrder() {
        return 1000 + this.sharedMemory.spawnTime
    }

    shouldSpawn() {
        return time.now >= this.sharedMemory.spawnTime
    }

    initialize() {
        this.result.bucket.index = buckets.holdHead.index
    }

    touch() {
        if (time.now < this.sharedMemory.targetTime - psychWindows.shit) return

        for (const touch of touches) {
            if (!touch.started) continue
            if (Math.abs(touch.startTime - this.sharedMemory.targetTime) > psychWindows.shit) continue
            if (isTouchUsed(touch)) continue
            if (!isTouchInPlayerLane(touch.position.x, this.import.lane)) continue

            markTouchUsed(touch)
            this.complete(touch.startTime)
            return
        }
    }

    updateSequential() {
        if (time.now > this.sharedMemory.targetTime + psychWindows.shit) {
            this.miss()
        }
    }

    updateParallel() {
        if (this.despawn) return

        const nowScaled = timeScaleChanges.at(time.now).scaledTime
        const y = noteY(this.sharedMemory.targetScaledTime - nowScaled)
        if (y < -1.25 || y > 1.25) return

        drawFnfArrow(this.import.lane, playerLaneX(this.import.lane), y, noteRadius(), 10.5, 1)
    }

    complete(hitTime: number) {
        const diff = hitTime - this.sharedMemory.targetTime
        const absDiff = Math.abs(diff)

        if (absDiff <= psychWindows.sick) {
            this.result.judgment = Judgment.Perfect
            stageState.health = clampHealth(stageState.health + 23)
            if (options.sfxEnabled) effect.clips.perfect.play(0.02)
        } else if (absDiff <= psychWindows.good) {
            this.result.judgment = Judgment.Great
            stageState.health = clampHealth(stageState.health + 10)
            if (options.sfxEnabled) effect.clips.great.play(0.02)
        } else {
            this.result.judgment = Judgment.Good
            if (options.sfxEnabled) effect.clips.good.play(0.02)
        }

        this.result.accuracy = diff
        this.result.bucket.index = buckets.holdHead.index
        this.result.bucket.value = diff * 1000

        this.sharedMemory.isHit = true
        this.sharedMemory.isEnded = true

        const x = playerLaneX(this.import.lane) * bopScale()
        const y = receptorY() * bopScale()
        const r = noteRadius() * 1.4
        particle.effects.spawn(
            tapParticleId(this.import.lane),
            Rect.one.scale(r, r).translate(x, y),
            0.3,
            false,
        )
        stageState.playerFlash.set(this.import.lane, time.now)

        this.despawn = true
    }

    miss() {
        this.result.judgment = Judgment.Miss
        this.result.accuracy = psychWindows.shit
        this.sharedMemory.isHit = false
        this.sharedMemory.isEnded = true
        stageState.health = clampHealth(stageState.health - 47)
        if (options.sfxEnabled) effect.clips.miss.play(0.02)
        this.despawn = true
    }
}
