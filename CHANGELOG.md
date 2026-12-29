# Changelog

## 0.2.0 — 2026-12-29

Rebuilt on the fleet's kits and split into modules.

- `js/eq-core.js`: the equation engine, now a module of its own, with audio-kit's twelve scale names
- `js/eq-audio.js`: audio-kit's oscillator voice and ADSR, its soft-clip master curve, its
  harmonics-under-Nyquist guard and its lookahead scheduler with a watchdog replace the
  hand-written synth; a Fourier `PeriodicWave` and an FM pair stay, since the kit has neither
- the transport now schedules one bar ahead instead of a whole eight-bar loop
- root note chosen by name (`A3`, `C4`, …) through `AudioKit.music`, with its frequency shown
- `tests/`: 50 assertions, including a semitone cross-check against audio-kit's scales
- published as `drsamonline/equastic`: the repository and the app are named Equastic

## 0.1.0 — 2026-12-29

First version: one HTML file.

- complex parser, five contours, value → pitch and series → timbre
- 21 presets across maths, physics, chemistry and quantum
- four tracks, loop / track / one-shot modes, an 8-bar grid, tempo, root, clip, swing
