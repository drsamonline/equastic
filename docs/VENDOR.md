# Vendored kits

Four kits from the drsamonline fleet are copied unmodified into `docs/play/vendor/`. This is the
record of which version, from where, under what licence, and what the app actually calls.

| file | version | upstream | licence | what the app uses |
|---|---|---|---|---|
| `audio-kit.js` | 1.2.0 | [drsamonline/audio-kit](https://github.com/drsamonline/audio-kit) | PolyForm Noncommercial 1.0.0 | `synth.voice`, `synth.softClip`, `synth.harmonics`, `sched`, `music.scale/chord/name/freq`, `time.seeded/humane`, `texture`, `voices` |
| `export-kit.js` | 2.0.0 | [drsamonline/export-kit](https://github.com/drsamonline/export-kit) | PolyForm Noncommercial 1.0.0 | `blob` (WAV, MIDI), `json` (patch), `saveZip` (stems) |
| `srs-kit.js` | 0.2.0 | [drsamonline/srs-kit](https://github.com/drsamonline/srs-kit) | PolyForm Noncommercial 1.0.0 | `newCard`, `review`, `isDue` for the ear-training deck |
| `web-kit.js` | 1.1.0 | [drsamonline/web-kit](https://github.com/drsamonline/web-kit) | PolyForm Noncommercial 1.0.0 | `Loom.storage` only |

## Audit, 2027-01-02

- **Byte-identical to upstream main.** All four files were diffed against the repositories'
  current `*.js` on 2027-01-02: no local edits. `tests/test-vendor.js` pins the SHA-256 of each,
  so an upstream move or a local edit shows up as a failing test rather than as silent drift.
- **No dynamic code.** No `eval`, `new Function` or `document.write` in any of the four.
- **No network calls.** No `fetch`, `XMLHttpRequest`, `WebSocket` or `sendBeacon`: the kits are
  pure functions over a context the app passes in.
- **One `innerHTML`**, in web-kit's `el()` helper when an `html` prop is given. The app never
  passes one — it calls `Loom.storage` and nothing else. A test asserts the count stays at one.
- **Licence line present** in every file, and all four are the same licence as this repository.
- **Version note**: srs-kit's own `version` field reads 0.2.0 while the repository's `VERSION`
  file reads 1.0.0. The vendored code matches the code, not the file; noted here so the
  discrepancy is not mistaken for a stale copy.
- **Memory**: `audio-kit.synth.noiseBuffer(ctx, 3)` allocates a three-second noise buffer per
  ambience texture call, once per loop — deliberate, and the only allocation of its kind.

## Updating a kit

1. copy the new `*.js` over the vendored file,
2. run `node test-node.js` — the hash test fails on purpose,
3. read the new file's diff for `eval`, network calls and `innerHTML`,
4. update the hash in `tests/test-vendor.js` and the version in this table.
