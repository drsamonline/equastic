## Equastic 1.19.3

An audit release. The app itself is unchanged in what it does; the fixes are in how it survives
being used.

### Fixed

- **stop, then play** — the voice pool kept slots from the previous audio context, so the second
  play coalesced nearly every note: 254 oscillators on the first play, 84 on the second. The pool
  now goes with the context.
- **a shared link** was re-applied on every reload, so edits made after opening one were lost.
  The hash is cleared once it has been read.
- **the service worker's cache name** was pinned at v0.13.0 with a cache-first fetch, so a
  returning visitor kept the old app. The name follows `VERSION` now, and a test fails if it drifts.
- **an offline render that failed** left the live audio context swapped out. It restores on both
  paths now.

### Added

- text alternatives on the four canvases (role="img", live aria-label on the roll, the staff and
  the lane), closing the last finding of the audit.
- `docs/AUDIT-2027-01-01.md`, `docs/VENDOR.md` and `docs/PRESET-REVIEW.md`: the audit, the four
  vendored kits with pinned hashes, and a measurement of all 32 presets.

### Verified

250 assertions across 13 suites, gate-kit's five self-checks, the one-file build, and the EXE and
APK rebuilt from the tagged commit.

**Downloads:** `equastic-portable.exe` (Windows, one file) and `equastic.apk` (Android) on this
release, and always on the rolling `app-latest` pre-release.
