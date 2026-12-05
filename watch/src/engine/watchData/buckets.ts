import { skin } from './skin.js'

export const buckets = defineBuckets({
    tapNote: {
        sprites: [
            {
                id: skin.sprites.headUp.id,
                x: 0,
                y: 0,
                w: 2,
                h: 2,
                rotation: 0,
            },
        ],
    },
    holdHead: {
        sprites: [
            {
                id: skin.sprites.headDown.id,
                x: 0,
                y: 0,
                w: 2,
                h: 2,
                rotation: 0,
            },
        ],
    },
    holdTail: {
        sprites: [
            {
                id: skin.sprites.tailDown.id,
                x: 0,
                y: 0,
                w: 2,
                h: 2,
                rotation: 0,
            },
        ],
    },
})
