# Architecture

Three modules, one direction: core → audio → app.

```
eq-core.js      pure arithmetic, no DOM, no AudioContext   (tested in Node)
    ↓ note lists, partials, degrees
eq-audio.js     audio-kit + WebAudio, no DOM                (browser only)
    ↓ sound
eq-app.js       DOM, canvas, state                          (browser only)
```

## eq-core.js

| Export | Does |
|---|---|
| `parse(src)`, `evalNode(ast, env)` | recursive-descent parser over complex numbers; `env` is `{x, n, t}` |
| `contourPoints(kind, from, to, steps, loops)` | real, imag, circle, spiral, int |
| `buildSeq(track, g)` | one track → `{notes:[{freq, amp, deg, u}], partials, timbre, complexOut}` |
| `quantise(u, scaleId, octaves)` | a normalised value to semitones above the root |
| `maskNotes(notes, mask)`, `inSection(sec, bar, bars)`, `autoAt(lane, bar, dflt)` | the arrangement: a step mask, the A/B halves, one bar of an automation lane |
| `harmony(notes, opts)` | one chord per span: `{start, span, root, quality, bass}` — mean picks the root, the span's shape picks major / minor / dim |
| `SCALES` | the twelve scales, by audio-kit's names |

A value is soft-limited to `g.clamp`, then normalised across the span the samples actually
cover — so `sin(x)` fills the scale and `tan(x)` plateaus at the clip before it drops.
A complex output swaps the roles: `carg` is the pitch, `cabs` is the loudness.

## eq-audio.js

- `ensure()` builds the context, the master gain, `AudioKit.synth.softClip` and a compressor
- `note(track, note, t, dur)` — the voice is `AudioKit.synth.voice`; FM is two of them, one
  feeding the other's frequency; the timbre voice is a `PeriodicWave` cut to
  `AudioKit.synth.harmonics(sampleRate, freq, want)`
- `start(getState)` — `AudioKit.sched` ticks every 30 ms and schedules one bar ahead, so an
  edit lands on the next bar and a throttled tab cannot stop the piece
- `position(state)` — the bar and beat sounding now, from the marks it has scheduled

## eq-export.js

`encodeWav(channels, sampleRate)` writes 16-bit PCM; `midiFile({bpm, tracks})` writes a
type-1 MIDI file with a tempo track and one track per part. Both are pure, so the tests check the
RIFF header and the MThd chunk byte for byte.

## eq-app.js

`state` holds the four tracks, the 8×4 grid, and the modifiers. Every edit calls `recompute`,
which rebuilds one track's note list and repaints the track cards, the grid and the roll.
