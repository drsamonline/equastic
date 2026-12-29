# Plan

## Where it stands

P0 and P1 are done: the repository exists in the fleet's shape, the equation engine is a module
with its own tests, and the sound comes from audio-kit rather than a hand-written synth.

## The order of work

1. **P2 music theory.** The value stream should choose a chord as well as a note. Sign changes of
   the sampled function are a natural bar boundary; `AudioKit.music.chord(root, quality)` gives
   the voicing. A second voice reads the same samples one octave down. `diagram-kit` draws the
   function under the roll so the shape and the tune are seen together.
2. **P3 arrangement.** Two sections per track and a scene list, the neonboom arrangement model.
   A pattern editor lets one cell of a generated pattern be changed without touching the
   equation; the equation stays the source of truth and the edit is a modifier on top.
3. **P4 output.** `OfflineAudioContext` renders the loop faster than real time; `Export.blob`
   hands over the WAV; a MIDI file writes one track per Equeastic track. A patch is JSON with a
   version field, loaded the way Eldervale loads a save.
4. **P5 shell.** web-kit's storage, theme and i18n, sw-kit's service worker, code-kit's
   highlighter in the equation field.
5. **P6 learning.** The staff from `AudioKit.notation.layout`, a Print-kit worksheet, an
   srs-kit deck.
6. **P7 packaging.** KILN one file, app-builder EXE and APK, gate-kit in CI.

## Decisions

- **The parser is ours.** sandbox-kit and `eval` would be shorter, but a saved patch must be
  safe to open and a note list must be testable without a browser. 18 functions, no globals.
- **Scale names are audio-kit's.** Two tables would drift; a test compares them semitone for
  semitone, so a change to one fails the build.
- **No audio assets.** Every sound is a voice, a wave or a partial list. That is the rule
  audio-kit states and the reason the app is 40 KB.
- **The clip slider is part of the mapping, not a guard.** It is what turns `tan(x)`'s infinite
  climb into a held top note, so it is a musical control with a musical name.
