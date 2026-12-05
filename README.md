<p align="center">
  <img src="assets/bannerYT1.png" alt="SebasN09 — Explore. Create. Experiment." width="100%">
</p>

<h1 align="center">SebasN09 Studio</h1>

<p align="center"><strong>Explore. Create. Experiment.</strong></p>

<p align="center">
  A local, code-driven audiovisual experimentation studio powered by Remotion, Python and AI-assisted development.
</p>

<p align="center">
  <img alt="Remotion" src="https://img.shields.io/badge/Remotion-4.0.548-ED0016?style=flat-square">
  <img alt="React" src="https://img.shields.io/badge/React-19-242424?style=flat-square">
  <img alt="Three.js" src="https://img.shields.io/badge/Three.js-0.187-242424?style=flat-square">
  <img alt="Python" src="https://img.shields.io/badge/Python-3.14%20%2B%20NumPy-242424?style=flat-square">
  <img alt="Output" src="https://img.shields.io/badge/output-1080p30%20H.264%20%2B%20AAC-ED0016?style=flat-square">
</p>

---

## Table of contents

- [Project overview](#project-overview)
- [Objectives](#objectives)
- [Technology stack](#technology-stack)
- [Architecture](#architecture)
- [Installation and setup](#installation-and-setup)
- [Available commands](#available-commands)
- [Experiment 001: The Evolution of Intelligence](#experiment-001-the-evolution-of-intelligence)
- [Technical specifications](#technical-specifications)
- [Actual validation results](#actual-validation-results)
- [Screenshots](#screenshots)
- [Lessons learned](#lessons-learned)
- [Future experiments](#future-experiments)
- [AI-assisted development](#ai-assisted-development)
- [License](#license)

---

## Project overview

**SebasN09 Studio** is a personal lab for exploring how far audiovisual content can be pushed
**using only code**. Each experiment is a reproducible project: visuals are React components rendered
frame-by-frame with [Remotion](https://www.remotion.dev), and sound is synthesized procedurally in
Python. There are no stock footage, sample packs, commercial music, paid APIs or cloud services —
everything runs locally and deterministically.

The first piece, **Experiment 001 — *The Evolution of Intelligence***, is a 15-second cinematic short
that travels from traditional computing to artificial intelligence and an abstract vision of the
future, ending on the SebasN09 brand identity.

## Objectives

- **Code as the medium.** Generate motion graphics, 3D, particles and lighting entirely from code.
- **Procedural sound design.** Compose an original score and SFX from oscillators, noise and DSP — no samples.
- **Frame-accurate sync.** Audio and picture driven by a single shared timeline.
- **Determinism and reproducibility.** Every render is bit-for-bit reproducible from source.
- **Brand fidelity.** Use the original SebasN09 logo and banner without altering their geometry.
- **Transparent AI collaboration.** Document openly how AI coding assistants were used.

## Technology stack

| Layer | Technology | Role |
|---|---|---|
| Video framework | **Remotion 4.0.548** (`remotion`, `@remotion/cli`, `@remotion/bundler`, `@remotion/renderer`) | Composition, Studio preview, headless rendering |
| UI / animation | **React 19**, TypeScript 5.9, SVG, CSS 3D transforms | Scenes and reusable effect components |
| 3D | **Three.js 0.187**, `@react-three/fiber` 9, `@remotion/three` | WebGL climax scene |
| Media | `@remotion/media` | Audio track in the composition |
| Audio synthesis | **Python 3.14 + NumPy 2.5.5** | Procedural score, SFX, convolution reverb, mastering |
| Validation | **FFmpeg / FFprobe 9.1** | Stream inspection, decode test, EBU R128 loudness |
| Runtime | Node.js 26 LTS, Chrome Headless Shell (auto-downloaded by Remotion) | Bundling and rendering |
| Tooling | ESLint (`@remotion/eslint-config-flat`), Prettier | Code quality |

## Architecture

```mermaid
flowchart LR
    TL["src/timeline.json<br/>single source of truth<br/>(scenes + cue frames)"]
    PY["audio/generate_soundtrack.py<br/>NumPy synthesis + DSP"]
    WAV["public/soundtrack.wav<br/>(generated)"]
    SC["src/scenes/*<br/>5 scene components"]
    CO["src/components/*<br/>reusable effects"]
    EXP["src/Experiment001.tsx<br/>overlapping scenes + global layers"]
    R["Remotion renderer<br/>headless Chrome + ANGLE"]
    MP4["output/sebasn09_experiment_001.mp4"]
    QA["FFprobe / FFmpeg<br/>validation"]

    TL --> PY --> WAV --> EXP
    TL --> SC --> EXP
    CO --> SC
    EXP --> R --> MP4 --> QA
```

**Key design decisions**

- **Shared timeline.** [`src/timeline.json`](src/timeline.json) defines scene boundaries and every cue
  (pulses, power-on, clock ticks, neural waves, kicks, riser, climax, convergence, impact, glint). Both the
  React scenes and the Python synthesizer read it, so moving a cue keeps picture and sound aligned to the frame.
- **Overlapping scenes, no hard cuts.** Each scene `Sequence` starts 12 frames early and ends 12 frames late;
  `SceneShell` applies per-scene entrance/exit moves (zoom-in, zoom-out, implode) so scenes blend.
- **Global continuity layers.** A pseudo-3D particle field (whose speed is *integrated* over time so
  velocity changes never cause jumps), light flashes, camera shake, vignette, film grain and scanlines run
  across the whole piece.
- **Determinism.** Animation depends only on `useCurrentFrame()` and Remotion's seeded `random()`.
  No CSS transitions, no `Math.random()`, no `useFrame()` in Three.js. The audio uses a fixed NumPy seed.

### Repository layout

```
sebasn09-studio/
├── assets/                      Original brand files (never modified)
│   ├── bannerYT1.png
│   └── logo1.png
├── audio/
│   ├── generate_soundtrack.py   Procedural score + SFX (NumPy)
│   └── requirements.txt
├── docs/
│   ├── screenshots/             Scene frames + contact sheet from the final render
│   └── validation/              FFprobe JSON/summary, waveform, spectrogram
├── output/                      Render target (video files are git-ignored)
├── public/                      Static files served to Remotion
│   ├── banner.png               Byte-identical copy of assets/bannerYT1.png
│   └── logo.png                 Byte-identical copy of assets/logo1.png
├── scripts/
│   ├── audio.mjs                Runs the synthesizer with the local .venv
│   └── stills.mjs               Renders key frames for quick visual QA
├── src/
│   ├── index.ts / Root.tsx      Entry + composition registry (full video + each scene)
│   ├── Experiment001.tsx        Main montage
│   ├── timeline.json            Shared cue sheet
│   ├── lib/                     Palette, timing constants, deterministic animation helpers
│   ├── components/              ParticleField, EnergyLines, PulseRings, VolumetricGlow,
│   │                            CircuitBoard, BinaryStream, NeuralNetwork, FutureStructure,
│   │                            ChapterTag, SceneShell, FilmOverlay
│   └── scenes/                  Awakening, Computation, ArtificialIntelligence,
│                                TheFuture, SebasN09Reveal
├── remotion.config.ts           H.264 / yuv420p / PNG frames / ANGLE GL
└── package.json
```

## Installation and setup

**Prerequisites**

- [Node.js](https://nodejs.org) 20.19+, 22.13+ or ≥ 24 (developed on 26.14 LTS)
- [Python](https://www.python.org) 3.10+ (developed on 3.14)
- [FFmpeg/FFprobe](https://ffmpeg.org) on `PATH` — optional, only for validation (Remotion bundles its own FFmpeg for rendering)
- Git

**Setup**

```bash
git clone https://github.com/sebasn09/sebasn09-studio.git
cd sebasn09-studio

# JavaScript dependencies (Remotion downloads Chrome Headless Shell on first render)
npm install

# Python virtual environment for the audio synthesizer
python -m venv .venv
# Windows
.venv\Scripts\python.exe -m pip install -r audio/requirements.txt
# macOS / Linux
.venv/bin/python -m pip install -r audio/requirements.txt

# Generate the soundtrack (required before preview/render)
npm run audio
```

## Available commands

| Command | Description |
|---|---|
| `npm run audio` | Synthesizes `public/soundtrack.wav` from `src/timeline.json` (deterministic). |
| `npm run dev` | Opens **Remotion Studio** at `http://localhost:3000` (full video + each scene under *Scenes*). |
| `npm run render` | Renders `output/sebasn09_experiment_001.mp4` (H.264 CRF 16, yuv420p, AAC 320 kb/s, ANGLE GL). |
| `npm run stills` | Renders key frames as JPEG into `output/stills/` for quick review. |
| `npm run lint` | ESLint + TypeScript type-check. |
| `npm run build` | Bundles the Remotion project. |
| `npm run upgrade` | Upgrades Remotion packages. |

## Experiment 001: The Evolution of Intelligence

A conceptual journey in five movements — from the first spark of computation to AI and beyond.

| # | Time | Scene | Visuals | Sound |
|---|---|---|---|---|
| 1 | 0–3 s | **The Awakening** | Total darkness → ignition spark → red shockwaves → angular energy lines converge → the original **SN** logo powers on with flicker and a scan-line reveal, then flies past the camera. | Sub-bass heartbeats on each shockwave, rising electronic power-on with crackles, metallic FM ping on logo lock. |
| 2 | 3–6 s | **Computation** | Simulated camera flight over a procedural circuit board; data pulses race along traces; the **SN-09 · CORE** processor beats with a clock; binary streams at three parallax depths; the camera dives into the core. | Clock ticks, bass ostinato, pentatonic data bleeps and processing hiss bursts. |
| 3 | 6–9 s | **Artificial Intelligence** | The core blooms into a rotating 3D neural network (5 layers, 51 nodes). Activation waves travel layer by layer, connections strengthen or fade as it "learns", and a HUD tracks epochs and a falling loss curve. | FM arpeggios that sweep across the stereo field with each wave, granular texture. |
| 4 | 9–12 s | **The Future** *(climax)* | Three.js: wireframe geodesic core, orbiting rings, a 3,800-particle spiral galaxy and a warp tunnel; climax shockwave at 11 s, warp-speed streaks, implosion. | Four-on-the-floor kicks, off-beat hats, Shepard-style riser, climax hit (kick, sub boom, crash, chord stab). |
| 5 | 12–15 s | **SebasN09** | Everything converges to a horizon line → impact flash at 12.6 s → the original banner appears complete with a gentle dolly-out that lands exactly at 1.0 scale → light glint across *Explore. Create. Experiment.* | Reverse swell, cinematic impact with sub drop, resolving A-major chord, sparkle chimes. |

**Palette:** `#000000` · `#FFFFFF` · `#ED0016` · `#242424`

**Brand assets:** `assets/logo1.png` and `assets/bannerYT1.png` are used as-is (byte-identical copies in
`public/`). The logo is composited with `mix-blend-mode: screen` so its black background merges with
the scene. The banner (2172 × 724) is shown at 1920 × 640 with its exact aspect ratio; only its
top and bottom background edges are softly feathered (6 %).

**Sound design highlights** ([`audio/generate_soundtrack.py`](audio/generate_soundtrack.py)): additive
A-minor drone whose brightness opens scene by scene, FM bells, saw-based bass and chords, moving
band-pass noise whooshes (STFT), FFT convolution reverb, 28 Hz high-pass, `tanh` soft saturation (no hard
clipping) and peak normalization to −1.5 dBFS.

## Technical specifications

| Property | Target | Delivered |
|---|---|---|
| Framework | Remotion | Remotion 4.0.548 |
| Resolution | 1920 × 1080 | 1920 × 1080 |
| Aspect ratio | 16:9 | 16:9 |
| Frame rate | 30 fps | 30/1 |
| Duration | 15 s | 15.000000 s (video stream) |
| Frames | 450 | 450 |
| Container | MP4 | MP4 |
| Video codec | H.264 | H.264 High, yuv420p, CRF 16 |
| Audio | AAC, 48 kHz | AAC-LC, 48 kHz, stereo, ~317 kb/s |
| Output | `output/sebasn09_experiment_001.mp4` | ✔ |

## Actual validation results

Measured on the final render with FFprobe/FFmpeg 9.1. Full evidence:
[`docs/validation/ffprobe-summary.txt`](docs/validation/ffprobe-summary.txt) ·
[`docs/validation/ffprobe.json`](docs/validation/ffprobe.json).

| Check | Result |
|---|---|
| Video stream | `h264` (High), 1920×1080, `yuv420p`, `r_frame_rate=30/1`, `duration=15.000000`, `nb_frames=450` |
| Decoded frame count (`-count_frames`) | **450** |
| Audio stream | `aac` (LC), 48000 Hz, 2 ch (stereo), `bit_rate=317368` |
| Audio duration | 15.019 s — standard AAC end padding (last 1024-sample frame) |
| Container | `mov,mp4,m4a,3gp,3g2,mj2`, 55,079,621 bytes, ~29.3 Mb/s |
| Full decode (`ffmpeg -v error -i … -f null -`) | **0 errors** |
| Integrated loudness (EBU R128) | **−15.3 LUFS**, LRA 8.5 LU |
| True peak | **−1.5 dBFS** (no clipping) |
| Audio determinism | Two consecutive `npm run audio` runs produced byte-identical WAVs (same MD5) |
| Code quality | `npm run lint` (ESLint + `tsc`) passes with no warnings |
| Render time | ~60 s for 450 frames (PNG frames → H.264) on the development machine |

<p align="center">
  <img src="docs/validation/waveform.png" alt="Waveform of the final soundtrack (L/R)" width="100%"><br>
  <sub>Waveform (L/R): restrained opening, build-up, climax at 11 s and final impact at 12.6 s.</sub>
</p>

<p align="center">
  <img src="docs/validation/spectrogram.jpg" alt="Spectrogram of the final soundtrack" width="100%"><br>
  <sub>Spectrogram: power-on chirp, transition whooshes at 3/6/9 s, riser into the climax, impact tail.</sub>
</p>

## Screenshots

| | |
|---|---|
| **01 · The Awakening** — logo power-on<br><img src="docs/screenshots/scene-01-awakening.jpg" alt="Scene 1 — The Awakening"> | **02 · Computation** — diving into the SN-09 core<br><img src="docs/screenshots/scene-02-computation.jpg" alt="Scene 2 — Computation"> |
| **03 · Artificial Intelligence** — the network learns<br><img src="docs/screenshots/scene-03-artificial-intelligence.jpg" alt="Scene 3 — Artificial Intelligence"> | **04 · The Future** — climax shockwave<br><img src="docs/screenshots/scene-04-the-future.jpg" alt="Scene 4 — The Future"> |
| **05 · SebasN09** — brand reveal<br><img src="docs/screenshots/scene-05-sebasn09.jpg" alt="Scene 5 — SebasN09"> | **Contact sheet** — one frame per second<br><img src="docs/screenshots/contact-sheet.jpg" alt="Contact sheet, one frame per second"> |

> The rendered MP4 (~55 MB) is published in the [v0.1.0 release](https://github.com/sebasn09/sebasn09-studio/releases/tag/v0.1.0) rather than committed; it can also be reproduced with
> `npm run audio && npm run render`.

## Lessons learned

- **A shared cue sheet is the backbone of A/V sync.** Driving both React and Python from one JSON file
  made frame-accurate sound design trivial and refactor-safe.
- **Integrate, don't multiply.** Particle positions computed as `speed × frame` jump whenever speed
  changes; accumulating speed over frames gives smooth acceleration into the warp.
- **Intermediate frame format matters.** JPEG frames produced a full-range `yuvj420p` stream; switching
  Remotion to PNG frames yielded standard `yuv420p` for maximum player compatibility.
- **WebGL needs a real GL backend headless.** Three.js scenes render reliably with `--gl=angle`.
- **Mix with your eyes too.** The first mix had the opening heartbeats louder than the climax; a waveform
  and spectrogram review made the problem obvious and guided the rebalance.
- **AAC adds padding.** An audio stream reporting ~15.02 s in a 15.000 s video is expected encoder
  framing, not a sync error.
- **Windows tooling gotchas.** PowerShell 5.1 `Set-Content -Encoding utf8` writes a BOM, which broke
  config parsing in a Node tool; `create-video` requires an empty folder, so the project was scaffolded
  in a subfolder and moved.
- **Overlap beats cuts.** Overlapping scenes with bespoke entrance/exit moves felt cinematic, whereas
  straight crossfades read like a slideshow.

## Future experiments

- **Experiment 002** — audio-reactive visuals driven by spectral analysis of the procedural score.
- Shader-based post-processing (bloom, chromatic aberration, motion blur) for the 3D scenes.
- Parametric compositions (Zod schemas) to generate variations: colors, durations, seeds.
- Vertical 9:16 and square 1:1 cuts for short-form platforms from the same source.
- Generative music system with tempo/key driven by the timeline file.
- Automated CI checks: lint, a render smoke test and FFprobe assertions on every push.

## AI-assisted development

This project was built with AI assistance, and I want to be transparent about it:

- **Claude Code (Anthropic)** — wrote the vast majority of the implementation from my creative brief:
  project scaffolding, Remotion scenes and components, the Three.js climax, the NumPy sound
  synthesizer, rendering, FFprobe validation and documentation. It also inspected rendered frames and audio
  analyses to iterate on the visuals and the mix.
- **ChatGPT (OpenAI)** — used as a supporting assistant during the creative and planning process.

**My role (SebasN09):** concept and creative direction, brand identity and original assets
(logo and banner), the storyboard and technical requirements, reviewing the results, and approving
every tool installation and publishing step.

All visual effects and audio are generated by code in this repository. No external generative media services,
paid APIs, stock assets or copyrighted music were used.

## License

No open-source license has been selected yet, so **all rights are reserved** by default. The SebasN09
name, logo and banner are part of the author's personal brand.

Remotion is free for individuals and teams of up to 3 people; larger organizations need a company
license — see the [Remotion license terms](https://www.remotion.dev/docs/license).

---

<p align="center"><sub>SebasN09 Studio · Explore. Create. Experiment.</sub></p>
