# Enhancements

Backlog, newest first. Phase tags match ROADMAP.md.

## Mapping

- [ ] A contour that follows the function's own derivative (steepest descent) (P2)
- [x] Two contours at once: the other axis as a second voice, ghosted on the roll (done in 1.11.0)
- [x] A "solve" contour: Newton's method from a starting point, each iteration a note (done in 1.10.0)
- [ ] Map the imaginary part to stereo position rather than loudness (P2)
- [x] Presets for series: Taylor terms of sin, e^x, 1/(1-x) (done in 1.9.0)

## Theory

- [x] Chord per span from the mean and the sign changes (P2)
- [ ] Mode chosen from the equation's symmetry: even → symmetric, odd → mirrored (P2)
- [ ] A key signature shown on the roll (P2)

## Sequencer

- [ ] Sections A/B and scenes (P3)
- [ ] Per-cell probability, as musicgen's random table does (P3)
- [ ] Automation lanes for gain and pan (P3)
- [x] Undo/redo over every edit (done in 1.6.0)

## Sound

- [x] A filter per track, through `AudioKit.synth.voice({filter, cutoff})` (done in 1.4.0), and a cutoff lane that moves it bar by bar (1.8.0)
- [x] `AudioKit.texture` beds under the loop: rain, wind, fire, vinyl, ocean, stream, hum (done in 1.5.0)
- [x] `AudioKit.time.humane` for a humanised, seeded jitter (done in 1.7.0)
- [ ] `AudioKit.voices` to cap polyphony when several tracks are dense (P3)

## Output

- [ ] WAV render via `OfflineAudioContext` (P4)
- [ ] MIDI file, one track per Equastic track (P4)
- [ ] Stems (P4)
- [ ] Patch file save and load (P4)
- [x] A link that carries the patch in the URL fragment (done in 1.3.0)

## Shell and learning

- [ ] EN/HI/GU strings with parity checked in CI (P5)
- [ ] Offline service worker (P5)
- [x] Staff notation and a printable worksheet (done: the staff view and the Print sheet; the sheet now names the bed, the humanise amount, the filter and the section)
- [ ] An srs-kit deck: hear the equation, name the function (P6)

## Known gaps

- ~~The piano roll has no playhead inside it~~ — done in 1.2.0.
- `oneshot` tracks fire from the card's button only, never from the transport.
- A tempo change mid-play moves the bar marks, so the playhead can jump once.
