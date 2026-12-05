# AKAGE Sonolus port — work in progress

Source: AKAGE(FANMOD) hotfix, https://gamebanana.com/mods/578842. Credits in the source mod: composer SmilyBruh; artist/director iHasa; artist/programmer netuki; charter/programmer skitty; code helper Oren. Cinematic-bars source script credits RamenDominoes.

The test build contains the original chart and audio, Teto/BF/Miku/Chimera animation frames, alternate opponent animations, generated lyric cards, stripe/get-down/drop/cutscene sprites, character swaps, flash and WBG cues, camera zoom and approximate smooth follow, cinematic bars, note centering, HUD fade/vertical beat movement and sampled linear scroll-speed changes. Flashing can be disabled in engine options. Cue timestamps come from the original chart or its 195 BPM step timeline.

**Not verified as a faithful port:** the scene is adapted to Sonolus rather than running Psych Lua. Camera framing, stage layering and sprite positions need app comparison; note-spin and the small HUD rotation/shake are not fully reproduced; Sonolus's built-in UI does not follow every source fade; other Psych effects and edge cases may differ. No Sonolus client/device test has been performed. Do not label this complete.

## Local build (requires original mod assets)

Place the extracted `AKAGE` directory somewhere local. Prepare the audio and cover in a private draft directory as `level/akage.mp3` and `level/cover.png`; convert `songs/AKAGE/Inst.ogg` to MP3 without adding offsets. Then run:

```sh
npm ci
npm run convert -- /path/to/AKAGE/data/AKAGE/AKAGE.json /path/to/draft/level/akage.LevelData --gzip
python3 scripts/build-akage-cues.py /path/to/AKAGE/data/AKAGE/AKAGE.json /path/to/draft/level/akage.LevelData
python3 scripts/build-akage-skin.py /path/to/AKAGE /path/to/draft/skin
python3 scripts/generate-akage-scene.py /path/to/AKAGE/data/AKAGE/AKAGE.json
python3 scripts/test-akage-port.py /path/to/draft /path/to/AKAGE
npm run check-type && npm test && npm run build
AKAGE_DRAFT_DIR=/path/to/draft npm run build-server
npm run pack
```

The generator needs Pillow and Liberation Mono Bold. It generates `akageSprites.ts` from the atlas order: run it before compiling. The dedicated skin is selected by the level; other levels do not receive Akage cues. The bundled assets and generated files under `docs/` contain mod assets. Ensure distribution rights are appropriate for the deployment. A built collection still needs actual Sonolus client testing.

The renderer is split into independent background, character and overlay archetypes to keep builds tractable. The CLI configurations use low optimization; runtime performance has not been benchmarked.
