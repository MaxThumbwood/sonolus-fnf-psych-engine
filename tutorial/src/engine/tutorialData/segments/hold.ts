import { tutLaneW, tutLaneX, tutReceptorY, tutRotatedQuad } from '../components/stage.js'
import { effect } from '../effect.js'
import { instruction } from '../instruction.js'
import { particle } from '../particle.js'
import { segment } from '../segment.js'
import { skin } from '../skin.js'

const lane = 1 // Cyan Down arrow
const x = tutLaneX(lane)
const r = tutLaneW * 0.44
const halfW = tutLaneW * 0.18

const drawHold = (yHead: number, yTail: number) => {
    const bottom = Math.min(yHead, yTail)
    const top = Math.max(yHead, yTail)
    if (top - bottom > 0.01) {
        skin.sprites.connDown.draw(
            new Rect({ l: x - halfW, r: x + halfW, b: bottom, t: top }),
            [8],
            0.85,
        )
    }
    skin.sprites.tailDown.draw(
        new Rect({ l: x - halfW, r: x + halfW, b: yTail - halfW, t: yTail + halfW }),
        [8, 1],
        0.9,
    )
    skin.sprites.headDown.draw(Rect.one.scale(r, r).translate(x, yHead), [10], 1)
    skin.sprites.arrowDown.draw(tutRotatedQuad(x, yHead, r * 0.78, lane), [10, 1], 1)
}

export const holdIntro = {
    update() {
        const s = Math.min(1, segment.time * 2)
        drawHold(0.25 * s, -0.35 * s)
    },
}

export const holdFall = {
    update() {
        const yHead = Math.lerp(-0.5, tutReceptorY, Math.min(1, segment.time / 2))
        drawHold(yHead, yHead - 0.65)
    },
}

export const holdFrozen = {
    enter() {
        instruction.texts.hold.show()
    },
    update() {
        const progress = Math.min(1, segment.time / 4)
        const yTail = Math.lerp(tutReceptorY - 0.65, tutReceptorY, progress)
        drawHold(tutReceptorY, yTail)
        instruction.icons.hand.paint(new Vec(x, tutReceptorY - 0.14), 0.25, 0, 100, 1)
    },
    exit() {
        instruction.texts.clear()
    },
}

export const holdHit = {
    enter() {
        effect.clips.perfect.play(0)
        particle.effects.tapDown.spawn(
            Rect.one.scale(r * 1.5, r * 1.5).translate(x, tutReceptorY),
            0.4,
            false,
        )
    },
    update() {},
}
