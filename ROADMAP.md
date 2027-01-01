# Roadmap

**All phases are done as of 1.0.0 (2026-12-31).** What is left is in [docs/ENHANCEMENTS.md](docs/ENHANCEMENTS.md).

Phases run in order; each ends with a check that can fail.

| Phase | What it adds | State |
|---|---|---|
| P0 | Repo skeleton: VERSION, CHANGELOG, LICENSE, ASSETS.json, tests, CI | done |
| P1 | The equation engine and audio-kit behind it: 12 scales, oscillator voices, Fourier timbre, lookahead transport | done |
| P2 | Music theory: chords under the melody, the function graph beside the roll | done |
| P3 | Arrangement: sections, scenes, a pattern editor, per-track automation | done |
| P4 | Output: WAV and MIDI export, stems, a patch that saves and loads | done |
| P5 | Shell and access: theme, EN/HI/GU, offline PWA, form controls, syntax highlighting, a collapsible maths keyboard, a beginner mode | in progress |
| P6 | Learning: notation staff, a printable sheet, spaced repetition of equations | done |
| P7 | Packaging: one-file build, Windows EXE and Android APK, gate-kit CI | planned |

## P2 — music theory

- [x] A chord per span, chosen from the span's mean and its sign changes, through `AudioKit.music.chord`
- [x] A bass voice derived from the same value stream, not a fixed root
- [x] A graph of the sampled function beside the piano roll (drawn on canvas: diagram-kit renders flow, mindmap, er and sequence diagrams, not plots)
- [x] Chord names on the roll, as musicgen draws them

## P3 — arrangement

- [x] Two sections (A/B) and a scene list: snapshots of the grid, loaded back on click
- [x] Pattern editor: click a note in the roll to mute that step, a mask kept apart from the equation
- [x] Automation lanes for level and pan, one value per bar, clicked in a lane under the roll

## P4 — output

- [x] Offline render to WAV (`OfflineAudioContext`), then `Export.blob`
- [x] MIDI file from the note list, one track per Equastic track (0.9.0)
- [x] Stems, one file per track, zipped
- [x] Patch save and load: one JSON file, cleaned by `normalisePatch` before it is trusted

## P5 — shell and access

- [x] EN/HI/GU strings in one table, with a parity test (a missing or empty key fails the build)
- [x] Storage: the arrangement and the training deck survive a reload, through web-kit's `Loom.storage`
- [x] Light and dark themes, canvases included, remembered in storage
- [x] Offline: a service worker caching the app shell, plus a manifest
- [x] Syntax highlighting in the equation field (our own tokeniser, not code-kit: the field is maths, not code)
- [x] `form-kit` controls: considered and declined — 34 KB for controls that are 30 lines here and already drive the live repaint (revisit if a second app shares them)
- [x] A collapsible maths keyboard: 30 keys (digits, ÷ × + − ( ) ^, π e i x n, sin( cos( tan(
      exp( log( √ abs() that insert at the caret of the equation field, folded away by default
- [x] A beginner mode: a four-step "how to use it" panel with example chips, and plain-language
      hints under the modifiers and above every equation field

## P6 — learning

- [x] Staff notation through `AudioKit.notation.layout`, drawn on a canvas under the roll
- [x] A printable sheet: a print stylesheet (Print-kit itself needs the typst binary, which a browser tab does not have)
- [x] `srs-kit` deck: hear the equation, name the function, scheduled by SM-2

## P7 — packaging

- [x] One-file build: `tools/build.mjs` inlines the nine scripts into `dist/equastic.html` (KILN, the fleet's compiler, has its own spec; this is 40 lines and does the job)
- [x] `app-builder`: the EXE and APK steps inlined into the workflow; first run built both and published them on `app-latest`
- [x] gate-kit in CI: links, meta, claims, docs, assets — all five pass
