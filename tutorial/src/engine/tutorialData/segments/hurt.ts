import { tutLaneW, tutLaneX, tutReceptorY, tutRotatedQuad } from '../components/stage.js'
import { effect } from '../effect.js'
import { instruction } from '../instruction.js'
import { segment } from '../segment.js'
import { skin } from '../skin.js'

const lane = 3 // Red Right lane
const x = tutLaneX(lane)
const r = tutLaneW * 0.46

const drawHurt = (y: number, scale: number) => {
    const pulse = 1 + 0.08 * Math.sin(time.now * 16)
    const rr = r * scale * pulse
    skin.sprites.headHurt.draw(Rect.one.scale(rr, rr).translate(x, y), [10], 1)
    skin.sprites.hurtMarker.draw(tutRotatedQuad(x, y, rr * 0.92, lane), [10, 1], 1)
}

export const hurtIntro = {
    update() {
        const s = Math.min(1, segment.time * 2)
        drawHurt(0, s * 1.35)
    },
}

export const hurtFall = {
    update() {
        const y = Math.lerp(-0.9, tutReceptorY, Math.min(1, segment.time / 2))
        drawHurt(y, 1)
    },
}

export const hurtFrozen = {
    enter() {
        instruction.texts.avoid.show()
    },
    update() {
        drawHurt(tutReceptorY, 1)
    },
    exit() {
        instruction.texts.clear()
    },
}

export const hurtHit = {
    enter() {
        effect.clips.perfect.play(0)
    },
    update() {
        const y = Math.lerp(tutReceptorY, 1.15, Math.min(1, segment.time / 1.2))
        drawHurt(y, 1)
    },
}
