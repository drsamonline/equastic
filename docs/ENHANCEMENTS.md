# Enhancements

Backlog, newest first. Phase tags match ROADMAP.md.

## Mapping

- [x] A contour that follows the function's own derivative (steepest descent) (1.17.0)
- [x] Two contours at once: the other axis as a second voice, ghosted on the roll (done in 1.11.0)
- [x] A "solve" contour: Newton's method from a starting point, each iteration a note (done in 1.10.0)
- [x] Map the imaginary part to stereo position rather than loudness (1.18.0)
- [x] Presets for series: Taylor terms of sin, e^x, 1/(1-x) (done in 1.9.0)

## Theory

- [x] Chord per span from the mean and the sign changes (P2)
- [x] Mode chosen from the equation's symmetry: even → symmetric, odd → mirrored (1.19.0)
- [x] The key shown on the roll legend (1.15.0)

## Sequencer

- [x] Sections A/B and scenes (0.6.0)
- [x] Per-step probability, a deterministic coin per bar and step (1.16.0)
- [x] Automation lanes for gain and pan (0.7.0), and a cutoff lane (1.8.0)
- [x] Undo/redo over every edit (done in 1.6.0)

## Sound

- [x] A filter per track, through `AudioKit.synth.voice({filter, cutoff})` (done in 1.4.0), and a cutoff lane that moves it bar by bar (1.8.0)
- [x] `AudioKit.texture` beds under the loop: rain, wind, fire, vinyl, ocean, stream, hum (done in 1.5.0)
- [x] `AudioKit.time.humane` for a humanised, seeded jitter (done in 1.7.0)
- [x] `AudioKit.voices` caps polyphony at 256 voices; 259 played, 0 refused in a full arrangement (1.15.0)

## Output

- [x] WAV render via `OfflineAudioContext` (0.9.0)
- [x] MIDI file, one track per Equastic track (0.9.0)
- [x] Stems (0.10.0)
- [x] Patch file save and load (0.10.0)
- [x] A link that carries the patch in the URL fragment (done in 1.3.0)

## Shell and learning

- [x] EN/HI/GU strings with parity checked in CI (0.13.0)
- [x] Offline service worker (0.13.0)
- [x] Staff notation and a printable worksheet (done: the staff view and the Print sheet; the sheet now names the bed, the humanise amount, the filter and the section)
- [x] An srs-kit deck: hear the equation, name the function (0.12.0)

## Known gaps

- ~~The piano roll has no playhead inside it~~ — done in 1.2.0.
- `oneshot` tracks fire from the card's button only, never from the transport.
- A tempo change mid-play moves the bar marks, so the playhead can jump once.
