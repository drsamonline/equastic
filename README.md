# Equeastic

An equation becomes a melody, a timbre or a whole track — and a sequencer places it.

Equeastic reads an expression as written mathematics (`tan(x)`, `e^(i*pi*x)`, `-13.6/n^2`,
`2*(-1)^(n+1)/(n*pi)`), samples it along a contour through the complex plane, and turns the
result into notes quantised to a scale, or into the partials of one synthesised tone.

No samples, no server, no dependencies beyond the two kits it is built on.

## What it does

| Step | What happens |
|---|---|
| Parse | `js/eq-core.js` — a recursive-descent parser over complex numbers: implicit multiplication, `^` right-associative, `pi`, `e`, `i`, 18 functions |
| Sample | a contour: the real axis, the imaginary axis, a circle, a spiral, or the integers 1..n |
| Map | value → pitch (clipped, normalised, quantised to a 12-note scale family); a complex value → modulus is loudness, phase is pitch; a series in n → a Fourier timbre |
| Place | four tracks, each loop (1 bar), track (8 bars) or one shot, on an 8-bar grid |
| Sound | `js/eq-audio.js` on audio-kit: oscillator voice + ADSR, soft-clipped master, a Fourier `PeriodicWave`, a lookahead scheduler |

## Run it

Open `index.html`. Nothing to install; the four scripts load from the folder.

## Tests

```sh
node test-node.js
```

50 assertions: the parser and the complex arithmetic, the mapping (tangent plateau, Fourier
coefficients, poles, hydrogen levels), and a cross-check that the twelve scales here are the
twelve scales in audio-kit, semitone for semitone.

## Files

```
index.html          the app shell
js/eq-core.js       complex maths, parser, contours, the mapping
js/eq-audio.js      WebAudio on audio-kit: voices, timbre, transport
js/eq-app.js        library, tracks, sequencer grid, piano roll
vendor/audio-kit.js audio-kit 1.2.0, unmodified
tests/              node tests
docs/               plan, architecture, reuse, enhancements
```

## Licence

PolyForm Noncommercial 1.0.0. (c) 2026 Dr Sohil Momin.
