# Preset review — 2027-01-02

All 32 presets were built through `EquasticCore.buildSeq` and measured: steps, distinct pitches,
range in semitones, rests. Nothing is silent, nothing is flat and nothing clips above 4 kHz.

| observation | presets | verdict |
|---|---|---|
| one note, one pitch | Fourier · square, sawtooth, triangle | by design: these are timbres, not tunes — the series is the partials of a single note |
| 4 pitches over 8–12 steps | Hydrogen levels, Newton · x³ − 1 | by design: the levels converge and Newton's iterates settle, so the tune narrows to the root |
| 48 steps per bar | Tangent, Reciprocal 1/x, Complex square, Damped pendulum, Wave packet, Benzene ring | about 19 notes a second at 96 bpm. Kept: each has detail a coarser sample loses — a pole, a spiral, a six-fold ring. Probability cloud was cut to 32 steps: a smooth wave packet loses nothing |
| narrowest non-converging tune | 8 pitches over 32 steps | the pentatonic scale has 10 degrees over two octaves, so 8 of 10 is a full tune |

One preset changed: Probability cloud, 48 steps → 32.
