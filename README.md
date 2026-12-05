# FNF / Psych Engine for Sonolus (`sonolus-fnf-psych-engine`)

A custom **Friday Night Funkin' / Psych Engine** built with **Sonolus.js (TypeScript)** featuring all 4 Sonolus engine modes (**Play**, **Watch**, **Preview**, **Tutorial**), a **Psych Engine `.json` chart converter**, and a **`.scp` collection package builder**.

## Features

### Core 4K FNF / Psych Gameplay (`play/`)
- **4-Lane FNF Arrow System**: Purple (Left), Cyan (Down), Green (Up), Red (Right) with rotated directional arrows compatible with any standard Sonolus skin.
- **Psych Engine Judgments & Windows**:
  - **Sick!!** (`Perfect`): `±45ms` (`+23` health)
  - **Good!** (`Great`): `±90ms` (`+10` health)
  - **Bad / Shit** (`Good`): `±135ms` / `±166ms` (with live ms early/late error display)
  - **Miss**: `>166ms` (`-47` health)
- **Hold / Sustain Notes**: Linked `HoldHead` + `HoldTail` with dynamic sustain shortening, hold particles, continuous Psych health regen, and forgiving release timing.
- **Ghost Tapping Toggle**: Matches Psych Engine — when OFF, tapping an empty lane triggers miss SFX and health drain.
- **Upscroll & Downscroll**: Classic FNF Upscroll (default) or Psych Engine Downscroll.
- **Opponent Strumline & Middlescroll**: Full 4-lane opponent auto-play strumline on the left side, plus Psych Engine Middlescroll toggle.
- **Psych Engine Special Mechanics & Events**:
  - **Hurt Notes (Mines)**: Pulsing red hazard arrows — avoid tapping to pass safely, or take `-150` health damage + Miss if hit.
  - **BPM Changes (`#BPM_CHANGE`)** & **Scroll Speed Changes (`#TIMESCALE_CHANGE`)**.
  - **Camera Beat Bop & `Add Camera Zoom` Events**: Smooth exponential zoom pulse on every beat, stronger on measures, plus chart-driven zoom bursts.
  - **Psych Tug-of-War Health Bar**: Live red (opponent) vs green (player) health bar rendered directly on the HUD.

### Full Sonolus Engine Suite
- **Play Mode** (`play/`): Interactive 4K gameplay with all Psych options.
- **Watch Mode** (`watch/`): Replay viewer & Auto-Play viewer with scheduled SFX, particles, receptor flashes, and camera beat bop.
- **Preview Mode** (`preview/`): Multi-column chart preview showing Opponent + Player lanes, sustains, Hurt Notes, Camera Zoom markers, and timestamps.
- **Tutorial Mode** (`tutorial/`): Interactive 3-lesson tutorial teaching Tap Notes, Hold/Sustain Notes, and Hurt Notes (Mines).

### Psych Engine `.json` Chart Converter (`converter/`)
Converts standard Friday Night Funkin' / Psych Engine `.json` charts (including `mustHitSection`, mid-song `changeBPM`, sustains, `"Hurt Note"` / `"Mine"`, `"Add Camera Zoom"`, `"Change Scroll Speed"`, and `"Change BPM"` events) into Sonolus `LevelData`.

```bash
# Convert a Psych Engine chart to JSON LevelData
npm run convert -- path/to/song-hard.json output.sonolus.json

# Convert and gzip-compress directly to Sonolus binary LevelData
npm run convert -- path/to/song-hard.json LevelData --gzip
```

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Type-check all 6 TypeScript projects (shared, play, watch, preview, tutorial, converter)
npm run check-type

# 3. Run Psych chart converter tests
npm test

# 4. Build all 4 Sonolus engine binaries into dist/
npm run build

# 5. Bundle into an importable Sonolus Collection Package (.scp)
npm run pack
# -> dist/sonolus-fnf-psych-engine.scp
```

## Live Dev Server (Connect from Sonolus App)

```bash
npm run dev-play       # Play mode dev server
npm run dev-watch      # Watch mode dev server
npm run dev-preview    # Preview mode dev server
npm run dev-tutorial   # Tutorial mode dev server
```

Connect your Sonolus app to the dev server URL printed in the terminal (enable **Always Revalidate** under Cache and **Debug Mode** under Developer in Sonolus Settings).

## Project Structure

- `shared/` — Engine options, UI config, Psych timing windows, archetype names, and built-in demo level
- `play/` — Play mode engine (Stage, TapNote, HoldHead, HoldTail, HurtNote, OpponentNote, CameraZoomEvent)
- `watch/` — Watch & Replay mode engine
- `preview/` — Multi-column chart preview engine
- `tutorial/` — 3-lesson interactive tutorial engine
- `converter/` — Psych Engine `.json` -> Sonolus `LevelData` converter CLI, sample chart, and unit tests
- `scripts/pack-scp.ts` — Builds `dist/sonolus-fnf-psych-engine.scp`
