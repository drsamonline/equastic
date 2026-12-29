# What the fleet already has

Audit of the drsamonline repositories against what Equeastic needs, read from each repo's file
tree and README on 2026-12-29. Verdict is one of **in use**, **planned**, **rejected**.

## Audio

| Repo | What it holds | Verdict |
|---|---|---|
| audio-kit 1.2.0 | `synth.voice` (oscillator → filter → gain, ADSR), `synth.softClip`, `synth.harmonics` (partials under Nyquist), `sched` (lookahead scheduler with a watchdog), `music.scale/chord/freq/midi/name` (12 scales, 11 chords), `seq.pattern/events/play`, `notation.layout`, `master.rms/peak/matchGain/limit`, `time.seeded/humane`, `voices` (stealing), 7 `textures` | **in use** — vendored at `vendor/audio-kit.js`, unmodified |
| musicgen | a song as a pure function of (presets, seed); every note checked against the key and the chord under it; piano roll with chord labels; PWA; axe-clean a11y | **planned** P3/P5 |
| neonboom | pad grid, arrangement timeline, mixer with sends, master FX, automation, scenes, WAV/stem export, MIDI note + CC learn | **planned** P3/P4 |
| APEX, Hellgate | WebAudio synthesiser with zero samples: limiter, positional pan, occlusion, drone beds | **rejected** — audio-kit covers the same ground with a tested API |
| Veldra | mood → track chosen by a pure function, tested without an audio device; headless audio discipline | **planned** P4 test pattern |
| ambient-sound-studio, lofi-studio-pro | 25/9 synthesised ambience layers, tape chain, WAV/Opus export | **planned** P4 (export chain) |
| dance-fight | a beat grid read from a track, driving events | reference only |

## The app shell

| Repo | What it holds | Verdict |
|---|---|---|
| web-kit | `Loom.storage`, `Loom.i18n` (EN/HI/GU + a key-extracting CI check), `Loom.csv`, `Loom.theme`, `Loom.a11y`, `Loom.pwa`, `Loom.seo` | **planned** P5 |
| export-kit | `Export.text/json/csv/blob/saveZip` | **planned** P4 |
| sw-kit | service worker registration and caching | **planned** P5 |
| ui-kit, form-kit, widgets-kit, motion-kit, art-kit | signals and routing, 24 form controls, components, springs and easings, palette and canvas helpers | **planned** P5 |
| code-kit | syntax highlighting | **planned** P5 (the equation field) |
| diagram-kit | graph layout | **planned** P2 (the function graph) |
| i18n-kit | gettext pipeline over the string table | **planned** P5 |
| NIDHI | every user-visible string in one `src/strings.js`, parity checked across three languages | **planned** P5 pattern |
| Eldervale | `SaveSystem`: versioned, coercing, self-healing save | **planned** P4 (patch file) |
| test-kit | repository assertion harness | **considered** — a 20-line `tests/harness.js` covers the need at this size |
| gate-kit | links, meta, claims, docs, assets, live checks | **planned** P7 |
| KILN | deterministic one-file build | **planned** P7 |
| app-builder | static web app → Windows EXE and Android APK | **planned** P7 |
| forge, control-panel | CI templates and the workflow inventory | **planned** P7 |

## Left out

| Repo | Why |
|---|---|
| collection1 | 56 upstream sources (typst, polars, ripgrep, kwant, …); none is a music or DSP library. kwant is the one worth a look for physics presets |
| All4ONE, GENTOOL, trestle, Terminal, TTB | Windows tooling and tool bundlers; no web audio |
| Samhati, NEO, abhilekh, Ekagra, clinic-os | unrelated domains |
| corpus-extendum | public-domain texts; a possible source for the P6 reading list |

## What this app adds that the fleet does not have

`js/eq-core.js`: a complex-number expression parser, contour sampling and the value → pitch
mapping. audio-kit has `sonify` (file bytes → notes) but nothing that reads mathematics as
written or maps a complex function's phase to a pitch.
