/* Arrangement: the pattern mask and the A/B sections. */
var H = require("./harness.js").make("arrangement");
var EM = require("../docs/play/js/eq-core.js");

var g = { baseHz: 220, scale: "majorPentatonic", octaves: 2, clamp: 4 };
var seq = EM.buildSeq({ expr: "sin(x)", contour: "real", from: 0, to: 6.2832, steps: 32, map: "pitch" }, g);

var none = EM.maskNotes(seq.notes, null);
H.ok("no mask leaves the sequence alone", none.length === 32 && none[0] === seq.notes[0]);

var all = [];
for (var i = 0; i < 32; i++) all.push(1);
H.ok("a mask of ones changes nothing", EM.maskNotes(seq.notes, all).every(function (n, i) { return n.freq === seq.notes[i].freq; }));

var mask = all.slice();
mask[4] = 0; mask[5] = 0;
var masked = EM.maskNotes(seq.notes, mask);
H.ok("a zero mutes the step", masked[4].freq === null && masked[4].amp === 0 && masked[4].muted === true);
H.ok("a muted step keeps its degree and sample", masked[4].deg === seq.notes[4].deg && masked[4].u === seq.notes[4].u);
H.ok("the neighbours are untouched", masked[3].freq === seq.notes[3].freq && masked[6].freq === seq.notes[6].freq);
H.ok("the mask does not edit the source", seq.notes[4].freq !== null && !seq.notes[4].muted);
H.ok("a masked sequence is still 32 steps", masked.length === 32);

H.ok("section A is the first half", EM.inSection("A", 0, 8) && EM.inSection("A", 3, 8) && !EM.inSection("A", 4, 8));
H.ok("section B is the second half", EM.inSection("B", 4, 8) && EM.inSection("B", 7, 8) && !EM.inSection("B", 3, 8));
H.ok("A + B plays every bar", [0, 1, 2, 3, 4, 5, 6, 7].every(function (b) { return EM.inSection("AB", b, 8); }));
H.ok("the two halves cover the loop exactly once", [0, 1, 2, 3, 4, 5, 6, 7].filter(function (b) {
  return EM.inSection("A", b, 8) || EM.inSection("B", b, 8);
}).length === 8);

var h = EM.harmony(seq.notes, { every: 8, scale: "majorPentatonic", octaves: 2 });
H.ok("harmony still reads the unmasked samples", h.length === 4 && h.every(Boolean));

H.ok("an empty lane falls back to the default", EM.autoAt(null, 3, 1) === 1 && EM.autoAt([], 3, 0) === 0);
H.ok("a lane returns the bar it holds", EM.autoAt([1, 0.5, 0, 1, 1, 1, 1, 1], 1, 1) === 0.5);
H.ok("a lane that is too short falls back", EM.autoAt([0.2], 6, 1) === 1);

module.exports = H.done();
