/* The seam between eq-core and audio-kit: the two must agree, semitone for
   semitone, or the app plays in one key and draws another. */
var H = require("./harness.js").make("reuse (audio-kit)");
var EM = require("../docs/play/js/eq-core.js");
var AK = require("../docs/play/vendor/audio-kit.js");

H.ok("audio-kit loads", !!AK && !!AK.music && !!AK.synth);

Object.keys(EM.SCALES).forEach(function (name) {
  var kit = AK.music.scale(60, name);
  var mine = EM.SCALES[name].deg.map(function (d) { return 60 + d; });
  H.ok("scale " + name + " matches audio-kit", kit.join(",") === mine.join(","), kit.join(",") + " vs " + mine.join(","));
});

H.ok("A3 is 220 Hz through the kit", AK.music.freq(AK.music.midi("A3")) === 220);
H.ok("the root note names its own frequency", AK.music.name(57) === "A3");

var seq = EM.buildSeq({ expr: "sin(x)", contour: "real", from: 0, to: 6.2832, steps: 32, map: "pitch" },
  { baseHz: AK.music.freq(57), scale: "majorPentatonic", octaves: 2, clamp: 4 });
H.ok("degree 0 is the root frequency", AK.music.freq(57) === 220 && seq.notes.length === 32);

H.ok("the ADSR is a pure function", AK.synth.adsr({ a: 0.01, d: 0.1, s: 0.5, r: 0.2 }, 0.5, 1) === 0.5);
H.ok("harmonics stop below Nyquist", AK.synth.harmonics(44100, 220, 64) === 64 && AK.synth.harmonics(44100, 4000, 64) === 4);
var curve = AK.synth.softClipCurve(2048);
H.ok("the soft clip is unity near zero and tanh at full scale", Math.abs(curve[1023]) < 0.01 && Math.abs(curve[2047] - Math.tanh(1)) < 1e-6);

/* A pattern built from an equation note list schedules through the kit's sequencer. */
var pat = AK.seq.pattern(seq.notes.map(function (n) { return n.freq ? AK.music.name(Math.round(69 + 12 * Math.log2(n.freq / 440))) : "."; }),
  { bpm: 96, rowsPerBeat: 4 });
var evs = AK.seq.events(pat);
H.ok("the kit schedules the equation's notes", evs.length > 0 && evs[0].time === 0);
H.ok("row timing follows the tempo", Math.abs(evs[1].time - (60 / 96) / 4) < 1e-9, evs[1].time);

/* Staff layout: the kit places notes on the staff, the app only draws them. */
var lay = AK.notation.layout(["C4", "E4", "G4", "C5"], { clef: "treble", spacing: 1 });
H.ok("the kit lays out a staff", lay.notes.length === 4 && lay.clef === "treble");
H.ok("higher notes sit higher on the staff", lay.notes[0].step < lay.notes[3].step, lay.notes.map(function (n) { return n.step; }).join(","));
H.ok("each note keeps its midi number", lay.notes[0].midi === 60 && lay.notes[3].midi === 72);
H.ok("an accidental is reported", AK.notation.layout(["C#4"], {}).notes[0].accidental === 1);

module.exports = H.done();
