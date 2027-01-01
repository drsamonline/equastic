
<!-- visual:start -->
<p align="center">
  <img src="assets/readme/card.svg" alt="equastic: An equation becomes a melody, a timbre, or a whole track. It reads the mathematics as written, samples it through the complex plane, quantises the result to a scale, and a sequencer places it." width="100%">
</p>
<!-- visual:end -->
<!-- shot:start -->

![Equastic — an equation becomes a melody](docs/screenshot.png)

<!-- shot:end -->

<h1 align="center">Equastic</h1>

<p align="center"><strong>An equation becomes a melody, a timbre, or a whole track.</strong><br>
It reads the mathematics as written, samples it through the complex plane, quantises the result
to a scale, and a sequencer places it.</p>

<p align="center">
  <a href="https://drsamonline.github.io/equastic/"><strong>Landing page</strong></a>
  &nbsp;·&nbsp;
  <a href="https://drsamonline.github.io/equastic/play/"><strong>Open the app</strong></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/drsamonline/equastic">Source</a>
  &nbsp;·&nbsp;
  <a href="ROADMAP.md">Roadmap</a>
</p>

<p align="center">
  <img alt="version" src="https://img.shields.io/badge/version-0.3.0-176b55">
  <img alt="no dependencies at runtime" src="https://img.shields.io/badge/runtime%20deps-0-176b55">
  <img alt="no network calls" src="https://img.shields.io/badge/network%20calls-0-176b55">
  <img alt="tests" src="https://img.shields.io/badge/tests-228%20passing-176b55">
  <img alt="audio" src="https://img.shields.io/badge/audio-WebAudio%2C%20no%20samples-176b55">
  <img alt="licence" src="https://img.shields.io/badge/licence-PolyForm%20Noncommercial%201.0.0-176b55">
</p>

---

## What it does

Type an expression the way it is written on paper — `tan(x)`, `e^(i*pi*x)`, `-13.6/n^2`,
`2*(-1)^(n+1)/(n*pi)` — and Equastic turns it into notes, a synthesised timbre, or a whole track.

| | |
|---|---|
| **Parse** | A recursive-descent parser over complex numbers: implicit multiplication, right-associative powers, `pi`, `e`, `i`, eighteen functions. No `eval`. |
| **Sample** | A contour: the real axis, the imaginary axis, a circle, a spiral, the integers 1…n, Newton's method stepping from a starting point, steepest descent walking the slope down, or the symmetry contour that comes home. Each point is one step of the pattern. |
| **Map** | The value is clipped, normalised across the span it actually covers, and quantised to one of twelve scales. A complex value swaps the roles: the phase is the pitch, the modulus is the loudness. A series in `n` becomes a Fourier timbre instead. |
| **Keys** | Space plays and stops, 1–4 pick a track, + and − move the tempo, Ctrl+Z undoes. |
| **Light or dark** | A theme button switches the interface and the canvases together; the choice is remembered. |
| **Come back to it** | The arrangement and the ear-training deck are saved in the browser and restored on load; Reset forgets them. |
| **Read it in three languages** | English, Hindi and Gujarati from one string table, with a parity test; a service worker keeps the app working offline. |
| **Learn it** | Ear training plays a preset and offers four names; srs-kit schedules the cards. |
| **Read it** | A staff under the roll, laid out by audio-kit's notation module, and a Print sheet button that turns the arrangement into a page. |
| **Share it** | Copy link puts the whole arrangement in the URL fragment; the link is the patch. |
| **Keep it** | Save patch writes the whole arrangement to one JSON file; Load patch reads it back. Stems renders one WAV per track into a zip. |
| **Take it away** | Export WAV (rendered offline through `OfflineAudioContext`) and MIDI (one track per part, chords and bass included), both handed to export-kit's `Export.blob`. |
| **Start easy** | A collapsible maths keyboard inserts π, √, sin( and the rest at the caret; Beginner mode opens a four-step tour and plain-language hints. |
| **Automate it** | A lane under the roll holds the level, the pan or the cutoff of each bar; `Auto` on a track picks off, level, pan or cutoff. |
| **See it** | A graph above the piano roll: the sampled value as a curve, the scale degree each sample became as a staircase beneath it. |
| **Harmonise** | Every span of the tune gets a chord from the same value stream: the mean picks the root, the shape picks the quality. Voiced by audio-kit's chord table, with the bass an octave under the root. |
| **Place** | Five tracks, each loop (one bar), track (eight bars) or one shot, on an eight-bar grid split into sections A and B. Scenes snapshot the grid; clicking a note in the roll mutes that step without touching the equation. |
| **Sound** | Oscillator voices, ADSR, a soft-clipped master and a lookahead scheduler from [audio-kit](https://github.com/drsamonline/audio-kit); a Fourier `PeriodicWave` built from the series itself. |

## What it looks like

![Equastic on a phone](docs/screenshot-mobile.png)

The app is one page: the equation library on the left, five track cards, the sequencer grid, and a
piano roll of whatever the equation produced.

## How a function becomes a tune

| Step | What happens |
|---|---|
| `sin(x)` on the real axis, 32 steps | the curve is sampled at 32 points |
| each value clipped to ±4, then normalised to 0…1 | `sin` fills the range, `tan` plateaus at the clip |
| 0…1 quantised to a pentatonic scale over two octaves | `0, 2, 4, 7, 9, 12, 14, 16, 19, 21` semitones above the root |
| the root note, chosen by name | `A3` is 220 Hz, `C4` is 261.6 Hz, through audio-kit |
| one note per step, on the grid | tempo, swing and the sequencer cells decide when |

A complex output takes the other road: `e^(i*pi*x)` turns the phase, so the pitch sweeps and mirrors.
A pole — `1/x` at zero — is a rest.

## Equations to start from

| Equation | What it sounds like |
|---|---|
| `sin(x)` | A pendulum: held notes at the top and bottom, a quick run through the middle |
| `tan(x)` | An accelerating climb that plateaus, then drops an octave at the pole |
| `e^(i*pi*x)` | The phase turns the note: a half-sweep that mirrors back on itself |
| `sin(n*pi/2)*4/(n*pi)` | The Fourier series of a square wave, as one note's timbre — odd partials only |
| `2*(-1)^(n+1)/(n*pi)` | The sawtooth series: every partial, each a little quieter |
| `-13.6/n^2` | The hydrogen energy levels: gaps that shrink until the tune settles into a drone |
| `n + 0.5` | The quantum harmonic oscillator: equally spaced, so it lands on a scale |
| `cos(6*x)` | Six-fold symmetry: a figure that repeats every six notes |

Twenty-one presets ship in the app, across maths, physics, chemistry and quantum.

## Download

| | |
|---|---|
| Windows | [`equastic-portable.exe`](https://github.com/drsamonline/equastic/releases/latest/download/equastic-portable.exe) — one file, no install, opens in the browser |
| Android | [`equastic.apk`](https://github.com/drsamonline/equastic/releases/latest/download/equastic.apk) — a WebView wrapper of the same app |
| One HTML file | [`dist/equastic.html`](dist/equastic.html) — 172 KB, opens anywhere |

The EXE and APK come from `.github/workflows/build-apps.yml`, which inlines app-builder's steps;
the rolling `app-latest` release is a pre-release, so a tagged version keeps the "latest" slot.

## Run it

Open `docs/play/index.html`. Nothing to install; the scripts load from the folder.

For one file that needs nothing beside it:

```sh
node tools/build.mjs        # writes dist/equastic.html
```

## Tests

```sh
node test-node.js
```

The suite prints 228 passed across 12 suites: the parser and the complex arithmetic, the mapping (tangent plateau, Fourier
coefficients, poles, hydrogen levels), and a cross-check that the twelve scales here are the twelve
scales in audio-kit, semitone for semitone.

## Files

```
docs/index.html        the landing page
docs/play/index.html   the app
docs/play/js/          eq-core.js, eq-audio.js, eq-export.js, eq-strings.js, eq-app.js
docs/play/sw.js       service worker and manifest.webmanifest
dist/equastic.html     the one-file build
tools/build.mjs       the build
docs/play/vendor/      audio-kit 1.2.0, export-kit 2.0.0, srs-kit 0.2.0, web-kit, unmodified
tests/                 node tests
docs/                  plan, architecture, reuse audit, enhancements
PAGES.json             which file is the landing page and which is the app
```

## Support

| | |
|---|---|
| UPI (India) | `drsohilboi@ybl` — payee Dr Sohil Momin, open amount, or scan [the QR](docs/upi-qr.svg) |
| GitHub Sponsors | [github.com/sponsors/drsamonline](https://github.com/sponsors/drsamonline) |
| Ko-fi | [ko-fi.com/matneo](https://ko-fi.com/matneo) |
| PayPal | [paypal.me/drsohilmomin](https://paypal.me/drsohilmomin?locale.x=en_GB&country.x=IN) |
| My books | [Amazon author store](https://www.amazon.com/stores/author/B08ZT331LY/allbooks?ccs_id=aed72b9f-71d9-41dc-adee-e9368a317acc) |
| More apps | [drsamonline.github.io](https://drsamonline.github.io/) |
| Email | [sohilmomin2000@gmail.com](mailto:sohilmomin2000@gmail.com) |

Sponsorship pays for the time, not for features: nothing here becomes paid-only,
and the source stays under the same licence either way.

## Licence

PolyForm Noncommercial 1.0.0, in [LICENSE](LICENSE). (c) 2026 Dr Sohil Momin.