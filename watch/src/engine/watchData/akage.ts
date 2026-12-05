// Generated from AKAGE(FANMOD) chart and Lua. Approximation; see README limitations.
import { options } from '../configuration/options.js'
import { watchState } from './sharedState.js'
import { skin } from './skin.js'
export const isAkage = () => skin.sprites.ak_marker.exists && watchState.akActive
export const akagePlayerCenter = (normal: number) => normal * watchState.akCenterFactor
export const akageOpponentAlpha = () => watchState.akOppAlpha
export const akageHudAlpha = () => watchState.akHudAlpha
export const akageHealthAlpha = () => watchState.akHealthAlpha
export const akageHudQuad = (quad: Quad) => quad.translate(0,watchState.akHudY)
export const updateAkageHud = () => {
    watchState.akCenterFactor = 1; watchState.akOppAlpha = 1; watchState.akHudAlpha = 1; watchState.akHealthAlpha = 1; watchState.akHudAngle = 0; watchState.akHudY = 0
    if (!isAkage()) return
    const t = time.now; const b = t * 195 / 60
    if (!options.middlescroll) {
        const enter = Math.clamp((t - 79.230769) / 0.6,0,1); const exit = Math.clamp((t - 114.153846) / 0.6,0,1)
        const e = enter < 0.5 ? 8 * Math.pow(enter,4) : 1 - 8 * Math.pow(1-enter,4)
        const x = exit < 0.5 ? 8 * Math.pow(exit,4) : 1 - 8 * Math.pow(1-exit,4)
        watchState.akCenterFactor = 1 - e + x
        watchState.akOppAlpha = Math.clamp(1 - Math.clamp((t - 79.230769) / 0.4,0,1) + Math.clamp((t - 114.153846) / 0.4,0,1),0,1)
    }
    let hud = 1
    if ((b >= 96 && b < 100) || (b >= 163 && b < 164) || (b >= 403 && b < 406)) hud = 0
    else if (b >= 100 && b < 103.25) hud = Math.clamp((b-100) * 60 / 195,0,1)
    else if (b >= 164 && b < 167.25) hud = Math.clamp((b-164) * 60 / 195,0,1)
    else if (b >= 406 && b < 406.65) hud = Math.clamp((b-406) * 60 / 195 / 0.2,0,1)
    else if (b >= 439) hud = Math.clamp(1-(b-439) * 60 / 195,0,1)
    watchState.akHudAlpha = hud
    let group = 1
    if (b < 36 || (b >= 180 && b < 181) || (b >= 194 && b < 232) || (b >= 260 && b < 284) || (b >= 356 && b < 371) || b >= 435) group = 0
    if (b >= 36 && b < 39.25) group = Math.clamp((b-36) * 60 / 195,0,1)
    if (b >= 232 && b < 235.25) group = Math.clamp((b-232) * 60 / 195,0,1)
    if (b >= 284 && b < 287.25) group = Math.clamp((b-284) * 60 / 195,0,1)
    if (b >= 371 && b < 374.25) group = Math.clamp((b-371) * 60 / 195,0,1)
    if (b >= 260 && b < 263.25) group = Math.clamp(1-(b-260) * 60 / 195,0,1)
    if (b >= 356 && b < 359.25) group = Math.clamp(1-(b-356) * 60 / 195,0,1)
    if (b >= 435 && b < 438.25) group = Math.clamp(1-(b-435) * 60 / 195,0,1)
    if (b >= 307.75 && b < 371) group *= Math.clamp(1 - (b - 307.75) * 60 / 195 / 3,0,1)
    if (options.flashingEffects && t >= 124 && t < 126.457693) group = 0
    watchState.akHealthAlpha = group * hud
    const rotating = (b >= 100 && b < 163) || (b >= 371 && b < 403) || (b >= 411 && b < 439)
    const phase = (b % 1) * 60 / 195; const strength = rotating ? Math.clamp(1-phase/0.2,0,1) : 0
    const direction = Math.floor(b) % 2 === 0 ? 1 : -1
    watchState.akHudAngle = direction * strength * 0.004363323; watchState.akHudY = strength * 0.03056
}
export const drawAkageBackground = (bop: number) => {
    const t = time.now
    const step = t * 13
    const full = new Rect({ l: -screen.w / 2, r: screen.w / 2, b: -1, t: 1 })
    let background = skin.sprites.ak_marker.id
    if ((step >= 400 && step < 654) || (step >= 1484 && step < 1612) || (step >= 1645 && step < 1763)) background = skin.sprites.ak_white.id
    if (step >= 784 && step < 908) background = skin.sprites.ak_black.id
    if (step >= 1040 && step < 1484) background = skin.sprites.ak_aqua.id
    if (step >= 1231 && step < 1484) background = skin.sprites.ak_miku_bg.id
    let color = 0
    if ((step >= 1 && step < 144) || (options.flashingEffects && t >= 124 && t < 124.461538) || (options.flashingEffects && t >= 124.923077 && t < 125.076923)) color = 1
    if (options.flashingEffects && ((t >= 124.461538 && t < 124.923077) || (t >= 125.076923 && t < 126.457693))) color = 2
    if (options.flashingEffects && t >= 124 && t < 126.457693) background = color === 1 ? skin.sprites.ak_wine.id : skin.sprites.ak_black.id
    skin.sprites.draw(background, full, [-100], 1)
    let zoom = watchState.akZoom
    let beatBop = 0
    if ((t >= 30.769231 && t < 50.153846) || (t >= 114.153846 && t < 124) || (t >= 126.384615 && t < 133.538462)) beatBop = 0.025 * Math.exp(-((t * 195 / 60) % 1) * 8)
    zoom = zoom / 0.8 * (options.cameraBop ? bop + beatBop : 1)
    const shake = step >= 784 && step < 908 ? 0.012 * Math.sin(t * 89) : 0
    const focus = watchState.akFocusTo + (watchState.akFocusFrom - watchState.akFocusTo) * Math.exp(-3.6 * Math.max(0,t-watchState.akFocusStart))
    let reedStart = watchState.akReedStart
    if (step >= 1484 && step < 1763) reedStart = t - ((t * 195 / 60) % 1) * 60 / 195
    if ((step >= 400 && step < 654) || (step >= 1484 && step < 1612) || (step >= 1645 && step < 1763)) {
        const rf = Math.min(7, Math.max(0, Math.floor((t - reedStart) * 30)))
        const reed = (skin.sprites.ak_reed_0.id + rf) as SkinSpriteId
        skin.sprites.draw(reed, Rect.one.scale(Math.min(1.3,screen.w * 0.48) * zoom, 1.1 * zoom).translate(focus + shake,0), [-95], 1)
    }
    if (options.flashingEffects && ((t >= 125.076923 && t < 125.230769) || (t >= 125.384615 && t < 125.538462) || (t >= 125.692308 && t < 125.846154) || (t >= 126 && t < 126.153846))) skin.sprites.ak_cicada.draw(Rect.one.scale(0.7,0.42), [-90], 1)
    if (step >= 844 && step < 857) {
        const getId = step < 848 ? skin.sprites.ak_getdown_0.id : skin.sprites.ak_getdown_1.id
        const ga = step < 850 ? 1 : Math.clamp(1 - (step - 850) / 6.5, 0, 1)
        skin.sprites.draw(getId, Rect.one.scale(Math.min(1.3,screen.w*0.46),0.9).translate(0,0), [-85], ga)
    }
}
export const drawAkageCharacters = (bop: number) => {
    const t = time.now
    const step = t * 13
    const full = new Rect({ l: -screen.w / 2, r: screen.w / 2, b: -1, t: 1 })
    let color = 0
    if ((step >= 1 && step < 144) || (options.flashingEffects && t >= 124 && t < 124.461538) || (options.flashingEffects && t >= 124.923077 && t < 125.076923)) color = 1
    if (options.flashingEffects && ((t >= 124.461538 && t < 124.923077) || (t >= 125.076923 && t < 126.457693))) color = 2
    let zoom = watchState.akZoom
    let beatBop = 0
    if ((t >= 30.769231 && t < 50.153846) || (t >= 114.153846 && t < 124) || (t >= 126.384615 && t < 133.538462)) beatBop = 0.025 * Math.exp(-((t * 195 / 60) % 1) * 8)
    zoom = zoom / 0.8 * (options.cameraBop ? bop + beatBop : 1)
    let pLane = -1; let oLane = -1; let pt = -10; let ot = -10; let alt = false
    for (let i = 0; i < 4; i++) {
        const p = watchState.playerFlash.get(i); const o = watchState.opponentFlash.get(i)
        if (p > pt && p <= t && t - p < 0.47) { pt = p; pLane = i }
        if (o > ot && o <= t && t - o < 0.47) { ot = o; oLane = i; alt = watchState.opponentAlternate.get(i) }
    }
    const shake = step >= 784 && step < 908 ? 0.012 * Math.sin(t * 89) : 0
    const focus = watchState.akFocusTo + (watchState.akFocusFrom - watchState.akFocusTo) * Math.exp(-3.6 * Math.max(0,t-watchState.akFocusStart))
    const sideX = Math.min(0.91, screen.w * 0.285) * zoom
    const sideW = Math.min(0.58, screen.w * 0.19) * zoom
    const bfFrame = pLane < 0 ? Math.floor(Math.max(0,t)*2)%2 : Math.min(1, Math.floor(Math.max(0,t-pt)*12))
    const bfPose = pLane + 1
    const bf = (skin.sprites.ak_bf_idle_0.id + (bfPose * 2 + bfFrame) * 3 + color) as SkinSpriteId
    const of = oLane < 0 ? Math.floor(Math.max(0,t)*2)%2 : Math.min(1, Math.floor(Math.max(0,t-ot)*12))
    const tetoPose = oLane < 0 ? 0 : oLane + (alt ? 5 : 1)
    let opponent = (skin.sprites.ak_teto_idle_0.id + (tetoPose * 2 + of) * 3 + color) as SkinSpriteId
    if (t >= 60.230769 && t < 69.846154) {
        opponent = (skin.sprites.ak_chimera_idle_0.id + Math.floor(t*2)%2) as SkinSpriteId
    }
    if (t >= 80 && t < 114.153846) {
        const mf = oLane < 0 ? Math.min(13, Math.floor(((t * 195 / 60) % 2) * 60 / 195 * 24)) : Math.min(13, Math.floor(Math.max(0,t-ot)*24))
        const mikuPose = oLane < 0 ? 0 : oLane === 0 ? 4 : oLane === 3 ? 1 : oLane + 1
        opponent = (skin.sprites.ak_miku_idle_0.id + mikuPose * 14 + mf) as SkinSpriteId
    }
    skin.sprites.draw(opponent, Rect.one.scale(sideW,0.82*zoom).translate(-sideX+focus+shake,-0.14*zoom), [-80], 1)
    if (!((step >= 784 && step < 908) || (step >= 1040 && step < 1484))) skin.sprites.draw(bf, Rect.one.scale(sideW,0.82*zoom).translate(sideX+focus+shake,-0.14*zoom), [-70], 1)
}
export const drawAkageOverlay = (bop: number) => {
    const t = time.now
    const step = t * 13
    const full = new Rect({ l: -screen.w / 2, r: screen.w / 2, b: -1, t: 1 })
    if ((step >= 384 && step < 400) || (step >= 720 && step < 726)) skin.sprites.ak_marker.draw(full, [-60], 1)
    if ((step >= 524 && step < 528) || (step >= 780 && step < 784) || (step >= 1480 && step < 1484)) skin.sprites.ak_dropit.draw(Rect.one.scale(Math.min(1.5,screen.w*0.5),0.9), [-55], 1)
    if (step >= 384 && step < 400) skin.sprites.ak_ahhh.draw(Rect.one.scale(Math.min(1.1,screen.w*0.4),0.65), [30], 1)
    if (step >= 720 && step < 726) skin.sprites.ak_pearto.draw(Rect.one.scale(0.48,0.48), [30], 1)
    if (step >= 652 && step < 656) skin.sprites.ak_yu.draw(full, [30], 1)
    let darkness = 0
    if (t >= 50.153846 && t < 50.461538) darkness = 1
    if (t >= 67.307692 && t < 69.538462) darkness = Math.clamp(t - 67.307692,0,1)
    if (t >= 135.692308) darkness = 1
    if (darkness > 0) skin.sprites.ak_black.draw(full, [-40], darkness)
    const flash = watchState.akFlashDuration > 0 ? Math.clamp(1 - (t - watchState.akFlashStart) / watchState.akFlashDuration,0,1) : 0
    const blackFlash = watchState.akBlackFlashDuration > 0 ? Math.clamp(1 - (t - watchState.akBlackFlashStart) / watchState.akBlackFlashDuration,0,1) : 0
    if (options.flashingEffects && flash > 0) skin.sprites.ak_white.draw(full, [-30], flash)
    if (options.flashingEffects && blackFlash > 0) skin.sprites.ak_black.draw(full, [-29], blackFlash)
    if (step >= 1763) {
        skin.sprites.ak_white.draw(full, [32], 1)
        skin.sprites.ak_title.draw(Rect.one.scale(Math.min(1.5,screen.w*0.5),0.8), [33], 1)
    }
    const barsActive = step >= 4 && step < 384 || step >= 400 && step < 652 || step >= 656 && step < 1612 || step >= 1644 && step < 1760
    if (barsActive) {
        const h = 0.25 * Math.clamp((t-0.307692),0,1)
        skin.sprites.ak_white.draw(new Rect({l:-screen.w/2,r:screen.w/2,b:1-h,t:1}), [20], 1)
        skin.sprites.ak_white.draw(new Rect({l:-screen.w/2,r:screen.w/2,b:-1,t:-1+h}), [20], 1)
    }
    if (t >= 80 && t < 113.846154) {
        const lyric = (skin.sprites.ak_lyric_0.id + Math.max(0,watchState.akLyricIndex)) as SkinSpriteId
        const fade = t < 110.769231 ? 1 : Math.clamp(1 - (t-110.769231)/3,0,1)
        skin.sprites.draw(lyric, Rect.one.scale(Math.min(1.45,screen.w*0.48),0.45).translate(0,-0.38), [31], fade)
    }
}
