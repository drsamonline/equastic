# Changelog

## 1.19.4 — 2027-01-02

Two last touches.

- Probability cloud cut from 48 to 32 steps; the other six 48-step presets kept for the detail a
  coarser sample would lose (a pole, a spiral, a six-fold ring) — the reasoning is in
  docs/PRESET-REVIEW.md
- the landing page has a "What's new" section: the last three releases, each a line, with a link
  to CHANGELOG.md

## 1.19.3 — 2027-01-02

The vendor kits audited the same way, and pinned.

- `docs/VENDOR.md`: which version of each kit, from where, under what licence, and what the app
  calls. All four are byte-identical to upstream main; no dynamic code, no network calls, one
  innerHTML in web-kit that the app never reaches
- `tests/test-vendor.js`: the SHA-256 of each vendored file, its licence line, and the two
  forbidden patterns; an upstream move now fails the build instead of drifting silently
- noted: srs-kit's own `version` field reads 0.2.0 while its repository VERSION reads 1.0.0 —
  the code matches the code
- 18 more assertions, 250 in the suite

## 1.19.2 — 2027-01-02

The audit's last open finding: text alternatives for the four canvases.

- each canvas has role="img" and an aria-label; the roll, the staff and the lane update their
  label as the selection changes ("Piano roll of Track 1: 32 steps, A Major pentatonic, chords
  C# C#m C#m C#")
- a test reads the page and fails if any canvas lacks one; 2 more assertions, 232 in the suite

## 1.19.1 — 2027-01-01

An audit pass, and the three faults it found fixed.

- the voice pool survived a stop: after stop then play every note coalesced against a slot from
  the previous context's clock — 254 oscillators on the first play, 84 on the second. The pool is
  dropped with the context; measured 254 and 254 again
- a shared link was re-applied on every reload, so edits made after opening one were lost. The
  hash is cleared once it has been read
- the service worker's cache name was pinned at v0.13.0 and the fetch handler is cache-first, so
  a returning visitor kept the old app. The name follows VERSION now, and a test fails if it drifts
- `renderLoop()` now restores the live context when `startRendering()` rejects
- `docs/AUDIT-2027-01-01.md`: findings, evidence, and what was checked and found clean

## 1.19.0 — 2027-01-01

The symmetry contour: even functions come home, odd ones come home mirrored.

- an eighth contour, `sym`: out along the real axis and back again. `EquasticCore.symmetry()`
  decides even, odd or neither from f(-x) against f(x); the path returns by the same route for
  an even function (a palindrome) or by the negated route for an odd one (a mirror about the
  middle)
- two presets: Symmetric · cos(x) and Mirrored · sin(x)
- 10 more assertions, 228 in the suite

## 1.18.0 — 2027-01-01

The imaginary part can be the stereo position.

- an Imaginary select on every track: loudness (the default) or stereo pan. With pan, a complex
  result puts its imaginary part on the stereo image — `e^(i*pi*x)` over 0..2 swings
  0, +0.8, +1, +0.45, −0.45, −1, −0.8, 0
- the pan is added to the track's own pan and its automation lane
- the switch travels in the patch and through a link
- 5 more assertions, 218 in the suite

## 1.17.0 — 2027-01-01

The steepest-descent contour.

- a seventh contour, `grad`: z -> z - 0.1 * conj(f'(z)). Where Newton finds roots, this walks
  downhill and finds minima — `x^2` from 3 goes 3, 2.4, 1.92, 1.54, ... to 0
- two presets: `x^2` from 3 and `sin(x)` from 1.2, which settles at the trough of the wave
- `EquasticCore.gradientPoints()`; 6 more assertions, 213 in the suite

## 1.16.0 — 2027-01-01

Per-step probability.

- a Prob slider on every track card: the chance that any one step sounds. It is a deterministic
  coin from `EquasticCore.keepStep(bar, step, prob, salt)`, so a patch plays the same way every
  time and a WAV render matches what was heard
- the same coin thins the MIDI export, so the file and the playback agree
- the amount travels in the patch and through a link
- 5 more assertions, 207 in the suite

## 1.15.0 — 2026-12-31

A polyphony ceiling, the key on the roll, and the list tidied.

- `AudioKit.voices({ limit: 256 })` now gates every note: a dense arrangement drops what it
  cannot afford instead of piling oscillators up. Measured on a full five-track arrangement:
  259 played, 0 refused, 186 active at the peak
- the roll legend names the key (root and scale) beside the steps and the chords
- docs/ENHANCEMENTS.md: eleven items ticked with the version they shipped in; four are open

## 1.14.0 — 2026-12-31

The landing page says where the code lives.

- a "Where the code lives" section: this repository, audio-kit, and the three kits the app also
  uses, each with a link; a Source link in the nav
- no overflow at 390 px; gate-kit's link check still passes (17 checked)

## 1.13.0 — 2026-12-31

The print sheet says more.

- the sheet's header now carries the bed and the humanise amount when they are set
- each track line adds the dual voice, the filter and its cutoff, the section and whether the
  track is on
- no new assertions; 202 in the suite (checked in the browser: the sheet printed
  "bed: rain · humanise 50%")

## 1.12.0 — 2026-12-31

A fifth track.

- the grid is five rows of eight and the patch fills five tracks; the fifth starts off, with the
  Arrhenius rate loaded, so there is room to add one without changing what plays
- `EquasticCore.TRACKS` is the one number both the core and the app read
- 4 patch assertions updated for five rows and five tracks; 202 in the suite

## 1.11.0 — 2026-12-31

A dual track: the same equation on both axes at once.

- a Dual select on every track: off, or the other axis as a second voice, quieter and a little
  to the left; the roll draws it as ghost notes behind the first
- the second voice is built by the same `buildSeq`, on the contour the track is not using
- dual travels in the patch and through a link
- 3 more assertions, 202 in the suite

## 1.10.0 — 2026-12-31

The solve contour: Newton's method as notes.

- a sixth contour, `newton`: z -> z - f(z)/f'(z) with a numeric derivative, one step per note.
  From and To are the start point in the complex plane, so `x^3 - 1` from 2+0i walks
  2, 1.417, 1.110, 1.011, 1.000 and the tune settles on the root
- two presets: `x^3 - 1` from 2, and `x^2 + 1` from a complex start
- `EquasticCore.newtonPoints()`; 9 more assertions, 199 in the suite

## 1.9.0 — 2026-12-31

Taylor series, and the preset library as a module of its own.

- five new presets: Taylor sin (3 and 5 terms), Taylor cos (4 terms), Taylor exp (4 terms) and
  the geometric series — the same curve, closer and closer, as the terms go in
- `js/eq-presets.js`: the library moved out of the app so the tests can read it; 26 presets
- `tests/test-presets.js`: every preset builds, the categories are the four, no two names clash
- 6 more assertions, 190 in the suite

## 1.8.0 — 2026-12-31

A cutoff lane: the filter moves bar by bar.

- Auto now offers a fourth mode, cutoff: eight values in Hz, clicked in the same lane under the
  roll, drawn on a logarithmic scale so the low end gets the room
- the value for the bar is passed to audio-kit's voice as its cutoff; the lane travels in the
  patch and through a link
- 3 more assertions, 184 in the suite

## 1.7.0 — 2026-12-31

Humanised timing.

- a Humanise slider in the modifiers: every note in a loop is nudged by `AudioKit.time.humane`,
  seeded per bar, so the same bar always drifts the same way and a WAV render matches playback
- the amount travels in the patch and through a link
- four new labels — Humanise, Bed, Filter, Cutoff — in the three languages
- 4 more assertions, 181 in the suite

## 1.6.0 — 2026-12-31

Undo and redo.

- Undo and Redo buttons beside Copy link, and Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z, Ctrl+Y
- a step is recorded when a change settles — the same debounce that saves the patch — so a
  burst of typing is one step; sixty steps are kept
- undo applies the previous snapshot through `applyPatch`, so tracks, grid, scenes, masks,
  automation, filter and bed all come back together
- no new assertions; 177 in the suite (checked in the browser: two changes, two undos, one redo)

## 1.5.0 — 2026-12-31

An ambience bed under the loop.

- a Bed select in the modifiers: off, rain, wind, fire, vinyl, ocean, stream, hum — one
  `AudioKit.texture` per loop, from the kit's own palette, so a WAV export carries it too
- the bed travels in the patch and through a link
- 3 more assertions, 177 in the suite

## 1.4.0 — 2026-12-31

A filter per track.

- a Filter select on every track card (low pass, high pass, band pass, or off) and a cutoff
  slider from 100 Hz to 12 kHz; both go to audio-kit's voice, which already takes a filter
- the choice travels in the patch and through a shared link, clamped by normalisePatch
- 4 more assertions, 174 in the suite

## 1.3.0 — 2026-12-31

A link is the patch.

- Copy link puts the whole arrangement in the URL fragment as base64url JSON; opening the link
  loads it, after the saved copy and over it
- `EquasticCore.encodePatch()` and `decodePatch()`, pure, with unicode round-trip and the two
  failure cases tested
- 7 more assertions, 170 in the suite

## 1.2.0 — 2026-12-31

A playhead inside the piano roll.

- `EquasticAudio.position()` now returns the fraction of the bar; the roll draws a line at that
  point and follows it while the loop plays
- the roll is repainted on its own during playback, so the graph, the staff and the lane are
  not redrawn sixty times a second
- in track mode the line runs across the whole eight-bar sequence

## 1.1.0 — 2026-12-31

Keyboard shortcuts, and a decision about form-kit.

- Space plays and stops, 1–4 pick a track, + and − move the tempo by 2; the keys are ignored
  while the cursor is in a field
- `EquasticCore.keyAction()` maps a key to an action, so the mapping is tested without a DOM
- the toolbar carries the shortcut line: Space play · 1–4 track · + − tempo
- form-kit: considered and declined. It is 34 KB, a fifth of the 172 KB single file, and its
  controls bring their own classes and stylesheet; the hand-built controls are 30 lines and
  already drive the live repaint
- 4 more assertions, 163 in the suite

## 1.0.0 — 2026-12-31

First versioned release. Everything on the roadmap is done.

- the equation engine: complex parser, five contours, value to pitch, series to Fourier timbre
- four tracks, loop / track / one-shot, sections A and B, scenes, a click-to-mute pattern editor,
  level and pan automation, chords and bass from the same value stream
- sound from audio-kit (voice, ADSR, soft clip, watchdog scheduler), the Fourier wave, the
  lookahead transport, offline WAV render, MIDI, stems
- patches that save and load, storage that survives a reload, EN/HI/GU, offline service worker,
  a collapsible maths keyboard, a beginner mode, syntax highlighting, a light theme
- a staff view, a printable sheet, an ear-training deck scheduled by srs-kit
- one-file build, gate-kit in CI, a portable EXE and an APK on every push
- 159 assertions across 8 suites; the workflow attaches the same binaries to a version tag

## 0.22.0 — 2026-12-31

A download band on the landing page.

- `docs/index.html`: a "Take it with you" section with the three builds — the portable EXE, the
  APK and the one-file HTML — and a Download link in the nav
- the two binaries link to `releases/latest/download/...`, so they always point at the newest build
- no overflow at 390 px; gate-kit's five checks still pass

## 0.21.0 — 2026-12-31

The EXE and the APK are built and published.

- `.github/workflows/build-apps.yml` now carries the build itself: app-builder's steps inlined,
  same pinned actions, same release logic. The reusable call is gone
- first run: Portable EXE (Windows) green, Android APK green, release green
- `app-latest` (marked pre-release, so it never takes the "latest version" slot) holds
  `equastic-portable.exe` (6.4 MB) and `equastic.apk` (751 KB)
- `pack/build-apps.yml`, the parked caller, is deleted

## 0.20.0 — 2026-12-31

The app-builder call is parked, not shipped.

- `.github/workflows/build-apps.yml` failed at startup on every push: `startup_failure`, one
  second, zero jobs, no annotation. Three caller shapes were tried (with and without a caller
  concurrency group, with and without `paths-ignore`, and the plainest one-job call with the
  three inputs the reusable workflow declares), and all three failed the same way
- the file is kept at `pack/build-apps.yml` with the finding written at the top, so a push no
  longer leaves a red run; moving it back into `.github/workflows/` enables it in one step
- the `test` workflow stays green: 159 assertions, the build, and gate-kit's five checks

## 0.19.0 — 2026-12-31

Phase 7 finished: the app-builder workflow.

- `.github/workflows/build-apps.yml` calls drsamonline/app-builder's reusable workflow with
  `app_name: equastic`, `app_src: docs/play` and no Pages deploy (Pages is set by hand here,
  per PAGES.json); a push to main builds `equastic-portable.exe` and `equastic.apk` and
  attaches them to the `app-latest` release
- the workflow skips a commit that touches only root docs and meta files
- not run from here: the EXE job needs windows-latest and the APK job the Android SDK, so
  the first build is the first push that runs it

## 0.18.0 — 2026-12-31

Phase 7: gate-kit in CI.

- `tools/gate-kit.js`, the fleet's six self-checks, vendored; CI runs links, meta, claims, docs
  and assets after the tests and the build
- it found three real faults and they are fixed: the one-file build kept a manifest link that
  pointed at nothing beside it, the README stated a count in words the check could not read,
  and five assets were undeclared in ASSETS.json
- the build now strips the manifest link, the README says "159 passed", ASSETS.json lists the
  card, the three screenshots and the UPI QR

## 0.17.0 — 2026-12-30

Phase 7, first slice: one file.

- `tools/build.mjs` inlines the nine scripts into `dist/equastic.html` (172 KB), so the whole app
  opens from a USB stick with no server and no folder beside it
- the build refuses to run if a script is missing, if a body contains `</script`, or if any
  external `<script src>` survives
- CI runs the build after the tests; `tests/test-build.js` reads what it wrote
- 9 more assertions, 159 in the suite

## 0.16.0 — 2026-12-30

A light theme.

- a Light theme button in the toolbar switches the whole interface, canvases included: the
  graph, the roll, the staff and the lane read their colours from the palette
- the choice is kept in storage and restored on load
- no new assertions; 150 in the suite

## 0.15.0 — 2026-12-30

Syntax highlighting in the equation field.

- `EqueasticCore.highlight()` colours an equation for the strip behind the caret: numbers,
  functions, constants, variables and operators, with markup escaped
- the field keeps its own input behaviour: a `<pre>` sits behind it, the text is transparent
  and the caret takes the accent colour
- 6 more assertions, 150 in the suite

## 0.14.0 — 2026-12-30

What was on the desk last time is still there on the next visit.

- the arrangement (through `normalisePatch`) and the ear-training deck are saved to
  localStorage through web-kit's `Loom.storage`, debounced, and restored on load
- a Reset button forgets both and reloads
- `vendor/web-kit.js`, for the storage only; the theme and the i18n table are still local
- no new assertions; 144 in the suite

## 0.13.0 — 2026-12-30

Phase 5, second slice: three languages and offline.

- `js/eq-strings.js`: one table, English, Hindi and Gujarati, 36 keys; a language select in the
  toolbar repaints the whole interface, and a test fails if a language misses a key or leaves
  one empty
- `docs/play/sw.js`: a service worker that caches the ten files of the app shell and serves
  them offline; registered only over http(s), so a file:// copy is unaffected
- `docs/play/manifest.webmanifest` and a theme colour, so the app installs
- 14 more assertions, 144 in the suite

## 0.12.0 — 2026-12-30

Phase 6 finished: the ear-training deck.

- Ear training: a question plays one preset and offers four names; the answer is scored and
  scheduled by srs-kit's SM-2 (a right answer comes back tomorrow, a lapse sooner)
- the deck is the preset list itself, so every equation in the library is a card
- `vendor/srs-kit.js` 0.2.0; 4 more assertions, 130 in the suite

## 0.11.0 — 2026-12-30

Phase 6, first half: notation and paper.

- a staff view under the piano roll: the selected track's notes on five lines, with stems,
  ledger lines and accidentals, laid out by `AudioKit.notation.layout` and drawn on canvas
- Print sheet: a print stylesheet that swaps the interface for a page of the arrangement —
  tempo, root, scale, and every track with its equation, mode, contour and chord names
- 4 more assertions in the reuse suite; 126 in all

## 0.10.0 — 2026-12-30

Phase 4 finished: stems and patches.

- Stems: each track rendered on its own through the same offline path, four WAVs zipped by
  export-kit's `Export.saveZip`
- Save patch: the whole arrangement — tracks, grid, scenes, masks, automation, modifiers — as
  one JSON file; Load patch reads it back through a file picker
- `EqueasticCore.normalisePatch()` cleans whatever arrives: clamped numbers, known
  enumerations, a 4x8 grid, padded lanes, ones and zeros for a mask — an old or hand-edited
  file cannot break the page
- 20 more assertions, 122 in the suite

## 0.9.0 — 2026-12-30

Phase 4, first half: the files leave the browser.

- Export WAV: the eight bars are rendered through an `OfflineAudioContext` with the same
  scheduling as playback, encoded to 16-bit stereo PCM by `js/eq-export.js`, and handed to
  `Export.blob` from the vendored export-kit
- Export MIDI: a type-1 file, one track per Equeastic track, with the notes, the chord pad,
  the bass and the level automation written as events
- `js/eq-export.js`: `encodeWav()` and `midiFile()`, pure functions with no DOM or audio
  context, so the RIFF header and the MThd chunk are checked in Node
- `vendor/export-kit.js` 2.0.0; 19 more assertions, 102 in the suite

## 0.8.0 — 2026-12-30

Phase 5, first slice: a maths keyboard and a beginner mode.

- a collapsible maths keyboard: 30 keys — digits, ÷ × + − ( ) ^, π e i x n, sin( cos( tan( exp( log(
  √ abs( — inserted at the caret of the equation field last touched
- the tokenizer now reads ÷ as well as ×, −, π and √, so every key the strip offers parses
- Beginner mode: a four-step "how to use it" panel with four example chips, and plain-language
  hints under the modifiers and above every equation field
- the page title is spelled Equastic in the header too

## 0.7.0 — 2026-12-30

Phase 3 finished: automation.

- an automation lane under the piano roll: the level or the pan of each of the eight bars, set
  by clicking a column; `Auto` on a track picks off, level or pan
- the lane is applied per bar to the notes, the chord pad and the bass
- `EqueasticCore.autoAt()` with a default for an empty or short lane; 3 more assertions, 82 in the suite

## 0.6.0 — 2026-12-30

Phase 3, first half: the arrangement.

- the eight-bar loop is two sections, A (bars 1–4) and B (bars 5–8); each track has a
  Sections control — A + B, A only, B only
- scenes: named snapshots of the grid. Save one, click one to load it back; a scene is a
  snapshot, so editing the grid never rewrites a saved scene
- the pattern editor: click a note in the piano roll to mute that step. The mask is kept apart
  from the equation, so the equation stays the source of truth and a muted step still shows
  its sample on the graph
- `EqueasticCore.maskNotes()` and `EqueasticCore.inSection()`; 12 more assertions, 79 in the suite

## 0.5.0 — 2026-12-29

Phase 2 finished: the function beside the notes.

- `buildSeq` now returns the samples it mapped (`vals`), so the app can draw them
- a graph above the piano roll: the sampled value as a curve, the scale degree each sample
  became as a staircase under it, both over the same steps
- the tangent's two cliffs and the sine's arch are visible at a glance
- 2 more assertions; 67 in the suite

## 0.4.0 — 2026-12-29

Phase 2: harmony.

- `EqueasticCore.harmony()` — a chord for every span of the tune: the span's mean value picks the
  root, its shape picks the quality (rising → major, falling → minor, crossing the middle twice → dim)
- the chord is voiced by `AudioKit.music.chord` and played as a soft pad, with the bass an octave
  under the root, from the same value stream that made the melody
- a "Chord every" slider (4–32 steps) and a per-track harmony switch
- chord names drawn on the piano roll, one per span
- `tests/test-harmony.js`: 15 assertions; 65 in the suite

## 0.3.0 — 2026-12-29

A landing page, a separate app page, and the repository laid out like the rest of the fleet.

- the app moved to `docs/play/`, the landing page to `docs/index.html`, recorded in `PAGES.json`
- `docs/index.html`: a hero that draws a sine curve and its quantised notes, the four-step mapping,
  a table of equations, screenshots and the support block
- `docs/screenshot.png`, `docs/screenshot-mobile.png`, `docs/screenshot-landing.png`
- `docs/404.html`, `docs/robots.txt`, `docs/sitemap.xml`, `docs/upi-qr.svg`
- README with badges, screenshots and the support block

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
