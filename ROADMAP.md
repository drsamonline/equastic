# Roadmap

Phases run in order; each ends with a check that can fail.

| Phase | What it adds | State |
|---|---|---|
| P0 | Repo skeleton: VERSION, CHANGELOG, LICENSE, ASSETS.json, tests, CI | done |
| P1 | The equation engine and audio-kit behind it: 12 scales, oscillator voices, Fourier timbre, lookahead transport | done |
| P2 | Music theory: chords under the melody, the function graph beside the roll | done |
| P3 | Arrangement: sections, scenes, a pattern editor, per-track automation | done |
| P4 | Output: WAV and MIDI export, stems, a shareable patch as a link | planned |
| P5 | Shell and access: theme, EN/HI/GU, offline PWA, form controls, syntax highlighting, a collapsible maths keyboard, a beginner mode | next |
| P6 | Learning: notation staff, a printable sheet, spaced repetition of equations | planned |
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

- [ ] Offline render to WAV (`OfflineAudioContext`), then `Export.blob`
- [ ] MIDI file from the note list, one track per Equastic track
- [ ] Stems, one file per track
- [ ] Patch save and load, versioned the way Eldervale's save system is

## P5 — shell and access

- [ ] `web-kit`: theme, storage, EN/HI/GU strings in one file with parity checked
- [ ] `sw-kit`: offline service worker
- [ ] `code-kit`: syntax highlighting in the equation field
- [ ] `form-kit` controls in place of hand-built inputs
- [ ] A collapsible maths keyboard: a strip of π, √, ^, ∫, Σ, ≤, θ, ħ, ∂, ², ⁻ that inserts at the
      caret of the equation field, one tap per symbol, folded away by default on a phone
- [ ] A beginner mode: plain-language labels beside every control, a short first-run tour that
      names the four steps, and example chips in place of an empty equation field

## P6 — learning

- [ ] Staff notation through `AudioKit.notation.layout`
- [ ] Printable worksheet through `Print-kit`
- [ ] `srs-kit` deck: hear the equation, name the function

## P7 — packaging

- [ ] KILN one-file build
- [ ] `app-builder` EXE and APK
- [ ] gate-kit in CI: links, meta, claims, docs, assets
