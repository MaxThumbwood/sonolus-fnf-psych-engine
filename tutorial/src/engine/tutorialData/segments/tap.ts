import { tutLaneW, tutLaneX, tutReceptorY, tutRotatedQuad } from '../components/stage.js'
import { effect } from '../effect.js'
import { instruction } from '../instruction.js'
import { particle } from '../particle.js'
import { segment } from '../segment.js'
import { skin } from '../skin.js'

const lane = 2 // Green Up arrow
const x = tutLaneX(lane)
const r = tutLaneW * 0.44

const drawTap = (y: number, scale: number) => {
    const rr = r * scale
    skin.sprites.headUp.draw(Rect.one.scale(rr, rr).translate(x, y), [10], 1)
    skin.sprites.arrowUp.draw(tutRotatedQuad(x, y, rr * 0.78, lane), [10, 1], 1)
}

export const tapIntro = {
    update() {
        const s = Math.lerp(0, 1, Math.min(1, segment.time * 2))
        drawTap(0, s * 1.4)
    },
}

export const tapFall = {
    update() {
        const y = Math.lerp(-0.9, tutReceptorY, Math.min(1, segment.time / 2))
        drawTap(y, 1)
    },
}

export const tapFrozen = {
    enter() {
        instruction.texts.tap.show()
    },
    update() {
        drawTap(tutReceptorY, 1)
        const handY = tutReceptorY - 0.12 - Math.abs(Math.sin(segment.time * 4)) * 0.08
        instruction.icons.hand.paint(new Vec(x, handY), 0.25, 0, 100, 1)
    },
    exit() {
        instruction.texts.clear()
    },
}

export const tapHit = {
    enter() {
        effect.clips.perfect.play(0)
        particle.effects.tapUp.spawn(Rect.one.scale(r * 1.5, r * 1.5).translate(x, tutReceptorY), 0.4, false)
    },
    update() {},
}
