#!/usr/bin/env python3
"""Generate deterministic AKAGE scene timing from the original chart."""
import json,sys,math
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]; chart=json.loads(Path(sys.argv[1]).read_text())['song']
events=[(t/1000,e) for t,es in chart['events'] for e in es]
lyrics=[(t,e) for t,e in events if e[0]=='Lyrics']
zooms=[(t,float(e[1])) for t,e in events if e[0]=='Set Cam Zoom' and e[1]]
# Step callbacks that change default zoom, with chart events taking precedence at equal times.
zooms.extend([(1040*60/195/4,0.9),(1484*60/195/4,0.7)])
zooms.sort()
focus=[]
beats=0.0; last=None; start_time=0.0; focus_start=-0.08; target=-0.08
for section in chart['notes']:
    now=beats*60/chart['bpm']; new_target=-0.08 if section.get('mustHitSection') else 0.08
    if last is None:
        focus_start=new_target; target=new_target; start_time=now; last=new_target
        focus.append((now,focus_start,target))
    elif new_target != last:
        focus_start=target+(focus_start-target)*math.exp(-3.6*(now-start_time))
        target=new_target; start_time=now; last=new_target
        focus.append((now,focus_start,target))
    beats+=section.get('sectionBeats',section.get('lengthInSteps',16)/4)
fucs=[t for t,e in events if e[0]=='fuc']; flash=[(t,float(e[1])) for t,e in events if e[0]=='Flash Camera']; blackflash=[(t,float(e[1])) for t,e in events if e[0]=='Flash Camera Black']
for mode,state in [('play/src/engine/playData','stageState'),('watch/src/engine/watchData','watchState')]:
 lines=[]
 def a(x=''): lines.append(x)
 a('// Generated from AKAGE(FANMOD) chart and Lua. Approximation; see README limitations.')
 a("import { options } from '../configuration/options.js'")
 a(f"import {{ {state} }} from './sharedState.js'")
 a("import { skin } from './skin.js'")
 a(f'export const isAkage = () => skin.sprites.ak_marker.exists && {state}.akActive')
 a(f'export const akagePlayerCenter = (normal: number) => normal * {state}.akCenterFactor')
 a(f'export const akageOpponentAlpha = () => {state}.akOppAlpha')
 a(f'export const akageHudAlpha = () => {state}.akHudAlpha')
 a(f'export const akageHealthAlpha = () => {state}.akHealthAlpha')
 a(f'export const akageHudQuad = (quad: Quad) => quad.translate(0,{state}.akHudY)')
 a('export const updateAkageHud = () => {')
 a(f'    {state}.akCenterFactor = 1; {state}.akOppAlpha = 1; {state}.akHudAlpha = 1; {state}.akHealthAlpha = 1; {state}.akHudAngle = 0; {state}.akHudY = 0')
 a('    if (!isAkage()) return')
 a('    const t = time.now; const b = t * 195 / 60')
 a('    if (!options.middlescroll) {')
 a('        const enter = Math.clamp((t - 79.230769) / 0.6,0,1); const exit = Math.clamp((t - 114.153846) / 0.6,0,1)')
 a('        const e = enter < 0.5 ? 8 * Math.pow(enter,4) : 1 - 8 * Math.pow(1-enter,4)')
 a('        const x = exit < 0.5 ? 8 * Math.pow(exit,4) : 1 - 8 * Math.pow(1-exit,4)')
 a(f'        {state}.akCenterFactor = 1 - e + x')
 a(f'        {state}.akOppAlpha = Math.clamp(1 - Math.clamp((t - 79.230769) / 0.4,0,1) + Math.clamp((t - 114.153846) / 0.4,0,1),0,1)')
 a('    }')
 a('    let hud = 1')
 a('    if ((b >= 96 && b < 100) || (b >= 163 && b < 164) || (b >= 403 && b < 406)) hud = 0')
 a('    else if (b >= 100 && b < 103.25) hud = Math.clamp((b-100) * 60 / 195,0,1)')
 a('    else if (b >= 164 && b < 167.25) hud = Math.clamp((b-164) * 60 / 195,0,1)')
 a('    else if (b >= 406 && b < 406.65) hud = Math.clamp((b-406) * 60 / 195 / 0.2,0,1)')
 a('    else if (b >= 439) hud = Math.clamp(1-(b-439) * 60 / 195,0,1)')
 a(f'    {state}.akHudAlpha = hud')
 a('    let group = 1')
 a('    if (b < 36 || (b >= 180 && b < 181) || (b >= 194 && b < 232) || (b >= 260 && b < 284) || (b >= 356 && b < 371) || b >= 435) group = 0')
 for start in [36,232,284,371]: a(f'    if (b >= {start} && b < {start+3.25}) group = Math.clamp((b-{start}) * 60 / 195,0,1)')
 for start in [260,356,435]: a(f'    if (b >= {start} && b < {start+3.25}) group = Math.clamp(1-(b-{start}) * 60 / 195,0,1)')
 a('    if (b >= 307.75 && b < 371) group *= Math.clamp(1 - (b - 307.75) * 60 / 195 / 3,0,1)')
 a('    if (options.flashingEffects && t >= 124 && t < 126.457693) group = 0')
 a(f'    {state}.akHealthAlpha = group * hud')
 a('    const rotating = (b >= 100 && b < 163) || (b >= 371 && b < 403) || (b >= 411 && b < 439)')
 a('    const phase = (b % 1) * 60 / 195; const strength = rotating ? Math.clamp(1-phase/0.2,0,1) : 0')
 a('    const direction = Math.floor(b) % 2 === 0 ? 1 : -1')
 a(f'    {state}.akHudAngle = direction * strength * 0.004363323; {state}.akHudY = strength * 0.03056')
 a('}')
 a('export const drawAkage = (bop: number) => {')
 a('    const t = time.now')
 a('    const step = t * 13') # 195*4/60 =13
 a('    const full = new Rect({ l: -screen.w / 2, r: screen.w / 2, b: -1, t: 1 })')
 a('    let background = skin.sprites.ak_marker.id')
 a('    if ((step >= 400 && step < 654) || (step >= 1484 && step < 1612) || (step >= 1645 && step < 1763)) background = skin.sprites.ak_white.id')
 a('    if (step >= 784 && step < 908) background = skin.sprites.ak_black.id')
 a('    if (step >= 1040 && step < 1484) background = skin.sprites.ak_aqua.id')
 a('    if (step >= 1231 && step < 1484) background = skin.sprites.ak_miku_bg.id')
 a('    let color = 0')
 a('    if ((step >= 1 && step < 144) || (options.flashingEffects && t >= 124 && t < 124.461538) || (options.flashingEffects && t >= 124.923077 && t < 125.076923)) color = 1')
 a('    if (options.flashingEffects && ((t >= 124.461538 && t < 124.923077) || (t >= 125.076923 && t < 126.457693))) color = 2')
 a('    if (options.flashingEffects && t >= 124 && t < 126.457693) background = color === 1 ? skin.sprites.ak_wine.id : skin.sprites.ak_black.id')
 a('    skin.sprites.draw(background, full, [-100], 1)')
 a(f'    let zoom = {state}.akZoom')
 a('    let beatBop = 0')
 a('    if ((t >= 30.769231 && t < 50.153846) || (t >= 114.153846 && t < 124) || (t >= 126.384615 && t < 133.538462)) beatBop = 0.025 * Math.exp(-((t * 195 / 60) % 1) * 8)')
 a('    zoom = zoom / 0.8 * (options.cameraBop ? bop + beatBop : 1)')
 a('    let pLane = -1; let oLane = -1; let pt = -10; let ot = -10; let alt = false')
 a('    for (let i = 0; i < 4; i++) {')
 a(f'        const p = {state}.playerFlash.get(i); const o = {state}.opponentFlash.get(i)')
 a('        if (p > pt && p <= t && t - p < 0.47) { pt = p; pLane = i }')
 a(f'        if (o > ot && o <= t && t - o < 0.47) {{ ot = o; oLane = i; alt = {state}.opponentAlternate.get(i) }}')
 a('    }')
 a('    const shake = step >= 784 && step < 908 ? 0.012 * Math.sin(t * 89) : 0')
 a(f'    const focus = {state}.akFocusTo + ({state}.akFocusFrom - {state}.akFocusTo) * Math.exp(-3.6 * Math.max(0,t-{state}.akFocusStart))')
 a('    const sideX = Math.min(0.91, screen.w * 0.285) * zoom')
 a('    const sideW = Math.min(0.58, screen.w * 0.19) * zoom')
 # reed animation, latest triggering fuc
 a(f'    let reedStart = {state}.akReedStart')
 a('    if (step >= 1484 && step < 1763) reedStart = t - ((t * 195 / 60) % 1) * 60 / 195')
 a('    if ((step >= 400 && step < 654) || (step >= 1484 && step < 1612) || (step >= 1645 && step < 1763)) {')
 a('        const rf = Math.min(7, Math.max(0, Math.floor((t - reedStart) * 30)))')
 a('        const reed = (skin.sprites.ak_reed_0.id + rf) as SkinSpriteId')
 a('        skin.sprites.draw(reed, Rect.one.scale(Math.min(1.3,screen.w * 0.48) * zoom, 1.1 * zoom).translate(focus + shake,0), [-95], 1)')
 a('    }')
 # cicada on odd half-intervals during 8 toggle cues
 a('    if (options.flashingEffects && ((t >= 125.076923 && t < 125.230769) || (t >= 125.384615 && t < 125.538462) || (t >= 125.692308 && t < 125.846154) || (t >= 126 && t < 126.153846))) skin.sprites.ak_cicada.draw(Rect.one.scale(0.7,0.42), [-90], 1)')
 # get/down behind actors
 a('    if (step >= 844 && step < 857) {')
 a('        const getId = step < 848 ? skin.sprites.ak_getdown_0.id : skin.sprites.ak_getdown_1.id')
 a('        const ga = step < 850 ? 1 : Math.clamp(1 - (step - 850) / 6.5, 0, 1)')
 a('        skin.sprites.draw(getId, Rect.one.scale(Math.min(1.3,screen.w*0.46),0.9).translate(0,0), [-85], ga)')
 a('    }')
 a('    const bfFrame = pLane < 0 ? Math.floor(Math.max(0,t)*2)%2 : Math.min(1, Math.floor(Math.max(0,t-pt)*12))')
 a('    const bfPose = pLane + 1')
 a('    const bf = (skin.sprites.ak_bf_idle_0.id + (bfPose * 2 + bfFrame) * 3 + color) as SkinSpriteId')
 a('    const of = oLane < 0 ? Math.floor(Math.max(0,t)*2)%2 : Math.min(1, Math.floor(Math.max(0,t-ot)*12))')
 a('    const tetoPose = oLane < 0 ? 0 : oLane + (alt ? 5 : 1)')
 a('    let opponent = (skin.sprites.ak_teto_idle_0.id + (tetoPose * 2 + of) * 3 + color) as SkinSpriteId')
 a('    if (t >= 60.230769 && t < 69.846154) {')
 a('        opponent = (skin.sprites.ak_chimera_idle_0.id + Math.floor(t*2)%2) as SkinSpriteId')
 a('    }')
 a('    if (t >= 80 && t < 114.153846) {')
 a('        const mf = oLane < 0 ? Math.min(13, Math.floor(((t * 195 / 60) % 2) * 60 / 195 * 24)) : Math.min(13, Math.floor(Math.max(0,t-ot)*24))')
 a('        const mikuPose = oLane < 0 ? 0 : oLane === 0 ? 4 : oLane === 3 ? 1 : oLane + 1')
 a('        opponent = (skin.sprites.ak_miku_idle_0.id + mikuPose * 14 + mf) as SkinSpriteId')
 a('    }')
 a('    skin.sprites.draw(opponent, Rect.one.scale(sideW,0.82*zoom).translate(-sideX+focus+shake,-0.14*zoom), [-80], 1)')
 a('    if (!((step >= 784 && step < 908) || (step >= 1040 && step < 1484))) skin.sprites.draw(bf, Rect.one.scale(sideW,0.82*zoom).translate(sideX+focus+shake,-0.14*zoom), [-70], 1)')
 # Cut overlays in source layer order; draw full red after actors when cut is active.
 a('    if ((step >= 384 && step < 400) || (step >= 720 && step < 726)) skin.sprites.ak_marker.draw(full, [-60], 1)')
 a('    if ((step >= 524 && step < 528) || (step >= 780 && step < 784) || (step >= 1480 && step < 1484)) skin.sprites.ak_dropit.draw(Rect.one.scale(Math.min(1.5,screen.w*0.5),0.9), [-55], 1)')
 a('    if (step >= 384 && step < 400) skin.sprites.ak_ahhh.draw(Rect.one.scale(Math.min(1.1,screen.w*0.4),0.65), [30], 1)')
 a('    if (step >= 720 && step < 726) skin.sprites.ak_pearto.draw(Rect.one.scale(0.48,0.48), [30], 1)')
 a('    if (step >= 652 && step < 656) skin.sprites.ak_yu.draw(full, [30], 1)')
 # CamGame fading: black substitute for hidden camera.
 a('    let darkness = 0')
 a('    if (t >= 50.153846 && t < 50.461538) darkness = 1')
 a('    if (t >= 67.307692 && t < 69.538462) darkness = Math.clamp(t - 67.307692,0,1)')
 a('    if (t >= 135.692308) darkness = 1')
 a('    if (darkness > 0) skin.sprites.ak_black.draw(full, [-40], darkness)')
 a(f'    const flash = {state}.akFlashDuration > 0 ? Math.clamp(1 - (t - {state}.akFlashStart) / {state}.akFlashDuration,0,1) : 0')
 a(f'    const blackFlash = {state}.akBlackFlashDuration > 0 ? Math.clamp(1 - (t - {state}.akBlackFlashStart) / {state}.akBlackFlashDuration,0,1) : 0')
 a('    if (options.flashingEffects && flash > 0) skin.sprites.ak_white.draw(full, [-30], flash)')
 a('    if (options.flashingEffects && blackFlash > 0) skin.sprites.ak_black.draw(full, [-29], blackFlash)')
 # White ending with AKAGE (use generated lyric card next iteration if needed)
 a('    if (step >= 1763) {')
 a('        skin.sprites.ak_white.draw(full, [32], 1)')
 a('        skin.sprites.ak_title.draw(Rect.one.scale(Math.min(1.5,screen.w*0.5),0.8), [33], 1)')
 a('    }')
 # cinematic bars based on sorry.lua camHUD flags
 a('    const barsActive = step >= 4 && step < 384 || step >= 400 && step < 652 || step >= 656 && step < 1612 || step >= 1644 && step < 1760')
 a('    if (barsActive) {')
 a('        const h = 0.25 * Math.clamp((t-0.307692),0,1)')
 a('        skin.sprites.ak_white.draw(new Rect({l:-screen.w/2,r:screen.w/2,b:1-h,t:1}), [20], 1)')
 a('        skin.sprites.ak_white.draw(new Rect({l:-screen.w/2,r:screen.w/2,b:-1,t:-1+h}), [20], 1)')
 a('    }')
 a('    if (t >= 80 && t < 113.846154) {')
 a(f'        const lyric = (skin.sprites.ak_lyric_0.id + Math.max(0,{state}.akLyricIndex)) as SkinSpriteId')
 a('        const fade = t < 110.769231 ? 1 : Math.clamp(1 - (t-110.769231)/3,0,1)')
 a('        skin.sprites.draw(lyric, Rect.one.scale(Math.min(1.45,screen.w*0.48),0.45).translate(0,-0.38), [31], fade)')
 a('    }')
 a('}')
 # Split the large scene into independent callbacks to limit Sonolus compiler expression growth.
 src='\n'.join(lines)+'\n'
 pre, body = src.split('export const drawAkage = (bop: number) => {\n',1)
 body=body.rsplit('}\n',1)[0]
 def segment(start,end): return body[body.index(start):body.index(end)]
 common='    const t = time.now\n    const step = t * 13\n    const full = new Rect({ l: -screen.w / 2, r: screen.w / 2, b: -1, t: 1 })\n'
 colors=segment('    let color = 0','    if (options.flashingEffects && t >= 124 && t < 126.457693) background')
 zoom=segment('    let zoom =','    let pLane =')
 shake=segment('    const shake =','    const sideX =')
 bg=segment('    let background =','    let zoom =') + zoom + shake + segment('    let reedStart =','    const bfFrame =')
 chars=colors + zoom + segment('    let pLane =','    let reedStart =') + segment('    const bfFrame =','    if ((step >= 384')
 overlay=body[body.index('    if ((step >= 384'):]
 result=pre
 for name,code in [('drawAkageBackground',bg),('drawAkageCharacters',chars),('drawAkageOverlay',overlay)]:
  result+=f'export const {name} = (bop: number) => {{\n'+common+code+'}\n'
 (ROOT/mode/'akage.ts').write_text(result)

 print(mode,'scene lines',len(lines))
