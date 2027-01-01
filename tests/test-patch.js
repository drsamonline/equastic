/* The patch: a whole arrangement in JSON, cleaned before it is trusted. */
var H = require("./harness.js").make("patch");
var EM = require("../docs/play/js/eq-core.js");

H.ok("an empty object is not a patch", (function () { try { EM.normalisePatch({}); return false; } catch (e) { return true; } })());
H.ok("null is not a patch", (function () { try { EM.normalisePatch(null); return false; } catch (e) { return true; } })());
H.ok("a string is not a patch", (function () { try { EM.normalisePatch("nope"); return false; } catch (e) { return true; } })());

var p = EM.normalisePatch({ tracks: [{ expr: "tan(x)" }] });
H.ok("a minimal patch fills five tracks", p.tracks.length === 5);
H.ok("the given track keeps its equation", p.tracks[0].expr === "tan(x)");
H.ok("the missing tracks get a default equation", p.tracks[3].expr === "sin(x)");
H.ok("defaults land on the modifiers", p.bpm === 96 && p.scale === "majorPentatonic" && p.octaves === 2 && p.chordEvery === 8);
H.ok("the grid is five rows of eight", p.grid.length === 5 && p.grid[0].length === 8 && p.grid[0][0] === true);

var wild = EM.normalisePatch({
  bpm: 9999, root: 400, scale: "made-up", octaves: 99, clamp: -5, swing: 9, master: 7, chordEvery: 1000,
  grid: [[1, 0], "no"],
  tracks: [{ expr: "x", mode: "wobble", voice: "kazoo", steps: 900, gain: 12, pan: -9,
             sec: "Z", auto: "level", autoGain: [5, -2], autoPan: [9], mask: [1, 0, "yes", 0] }],
  scenes: [{ name: "one", grid: [[true]] }]
});
H.ok("bpm is clamped to the slider's range", wild.bpm === 200);
H.ok("octaves, clamp, swing and master are clamped", wild.octaves === 4 && wild.clamp === 0.5 && wild.swing === 0.6 && wild.master === 1);
H.ok("an unknown scale falls back", wild.scale === "majorPentatonic");
H.ok("an unknown mode, voice and section fall back", wild.tracks[0].mode === "loop" && wild.tracks[0].voice === "sine" && wild.tracks[0].sec === "AB");
H.ok("steps, gain and pan are clamped", wild.tracks[0].steps === 64 && wild.tracks[0].gain === 1 && wild.tracks[0].pan === -1);
H.ok("a short lane is padded with its default", wild.tracks[0].autoGain.length === 8 && wild.tracks[0].autoGain[0] === 1 && wild.tracks[0].autoGain[1] === 0);
H.ok("a pan lane stays inside -1..1", wild.tracks[0].autoPan[0] === 1 && wild.tracks[0].autoPan[7] === 0);
H.ok("a mask becomes ones and zeros", wild.tracks[0].mask.join(",") === "1,0,1,0");
H.ok("a ragged grid is filled out", wild.grid.length === 5 && wild.grid[1].length === 8 && wild.grid[1][3] === true);
H.ok("scenes survive with a grid", wild.scenes.length === 1 && wild.scenes[0].grid.length === 5);

var round = EM.normalisePatch(JSON.parse(JSON.stringify(p)));
H.ok("a patch survives a JSON round trip", round.tracks[0].expr === p.tracks[0].expr && round.bpm === p.bpm && round.grid[0].join() === p.grid[0].join());
H.ok("the version is stamped", p.version === 1 && wild.version === 1);

var filt = EM.normalisePatch({ tracks: [{ expr: "sin(x)", filter: "lowpass", cutoff: 400 }, { expr: "x", filter: "nope", cutoff: 999999 }] });
H.ok("a filter survives a patch", filt.tracks[0].filter === "lowpass" && filt.tracks[0].cutoff === 400);
H.ok("an unknown filter falls back to none", filt.tracks[1].filter === null);
H.ok("a cutoff is clamped to 100..12000", filt.tracks[1].cutoff === 12000);
H.ok("no filter is the default", EM.normalisePatch({ tracks: [{ expr: "x" }] }).tracks[0].filter === null);

var bedp = EM.normalisePatch({ tracks: [{ expr: "sin(x)" }], bed: "rain" });
H.ok("a bed survives a patch", bedp.bed === "rain");
H.ok("an unknown bed falls back to none", EM.normalisePatch({ tracks: [{ expr: "x" }], bed: "volcano" }).bed === null);
H.ok("no bed is the default", EM.normalisePatch({ tracks: [{ expr: "x" }] }).bed === null);

H.ok("humanise survives a patch and is clamped", EM.normalisePatch({ tracks: [{ expr: "x" }], humanise: 0.4 }).humanise === 0.4 &&
  EM.normalisePatch({ tracks: [{ expr: "x" }], humanise: 9 }).humanise === 1 &&
  EM.normalisePatch({ tracks: [{ expr: "x" }] }).humanise === 0);

var cutp = EM.normalisePatch({ tracks: [{ expr: "sin(x)", auto: "cutoff", autoCut: [200, 5000, 99999] }] });
H.ok("a cutoff lane is padded to eight bars", cutp.tracks[0].autoCut.length === 8 && cutp.tracks[0].autoCut[0] === 200);
H.ok("a cutoff value is clamped to 100..12000", cutp.tracks[0].autoCut[2] === 12000 && cutp.tracks[0].autoCut[7] === 1200);
H.ok("cutoff is a known automation mode", cutp.tracks[0].auto === "cutoff");

H.ok("dual is off by default and survives a patch", EM.normalisePatch({ tracks: [{ expr: "x" }] }).tracks[0].dual === false &&
  EM.normalisePatch({ tracks: [{ expr: "x", dual: true }] }).tracks[0].dual === true);

H.ok("probability survives a patch and is clamped", EM.normalisePatch({ tracks: [{ expr: "x", prob: 0.4 }] }).tracks[0].prob === 0.4 &&
  EM.normalisePatch({ tracks: [{ expr: "x", prob: 9 }] }).tracks[0].prob === 1 &&
  EM.normalisePatch({ tracks: [{ expr: "x" }] }).tracks[0].prob === 1);

H.ok("the imaginary-to-pan switch survives a patch", EM.normalisePatch({ tracks: [{ expr: "x", imagPan: true }] }).tracks[0].imagPan === true &&
  EM.normalisePatch({ tracks: [{ expr: "x" }] }).tracks[0].imagPan === false);

module.exports = H.done();
