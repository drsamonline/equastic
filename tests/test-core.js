/* The equation engine: parser, complex arithmetic, contours, the mapping. */
var H = require("./harness.js").make("eq-core");
var EM = require("../docs/play/js/eq-core.js");
var CX = EM.CX;

function ev(s, env) { return EM.evalNode(EM.parse(s), env || { x: CX(0, 0), n: CX(1, 0) }); }
function near(a, b, eps) { return Math.abs(a - b) < (eps || 1e-9); }

H.ok("sin(0) = 0", near(ev("sin(0)").re, 0));
H.ok("Euler's identity", near(ev("e^(i*pi)+1").re, 0, 1e-12) && near(ev("e^(i*pi)+1").im, 0, 1e-12));
H.ok("implicit multiplication 2x", near(ev("2x", { x: CX(3, 0) }).re, 6));
H.ok("implicit multiplication 2sin", near(ev("2sin(pi/2)").re, 2));
H.ok("-x^2 binds the power first", near(ev("-x^2", { x: CX(2, 0) }).re, -4));
H.ok("powers are right-associative", near(ev("2^3^2").re, 512));
H.ok("negative base, integer power", near(ev("(-1)^(3)").re, -1));
H.ok("tan(pi/4) = 1", near(ev("tan(pi/4)").re, 1));
H.ok("1/0 is infinite, not a number", !isFinite(ev("1/x", { x: CX(0, 0) }).re));
H.ok("sqrt(-4) = 2i", near(ev("sqrt(-4)").im, 2, 1e-12));
H.ok("the tokenizer reads the maths keys", near(ev("6÷2").re, 3) && near(ev("√(4)").re, 2) && near(ev("3×4").re, 12) && near(ev("5−2").re, 3) && near(ev("2π").re, 2 * Math.PI));

var hlSin = EM.highlight("sin(x)");
H.ok("the highlighter marks a function", hlSin.indexOf('<span class="f">sin</span>') === 0, hlSin);
H.ok("the highlighter marks a variable", hlSin.indexOf('<span class="v">x</span>') > 0);
H.ok("the highlighter marks a number and an operator", EM.highlight("2*3").indexOf('<span class="n">2</span><span class="o">*</span><span class="n">3</span>') === 0);
H.ok("the highlighter marks a constant", EM.highlight("pi").indexOf('<span class="c">pi</span>') === 0);
H.ok("the highlighter escapes markup", EM.highlight("<x>").indexOf("&lt;") === 0 && EM.highlight("<x>").indexOf("<x>") < 0);
H.ok("the highlighter leaves an empty field empty", EM.highlight("") === "");

H.ok("space toggles playback", EM.keyAction(" ") === "toggle");
H.ok("1 to 4 pick a track", EM.keyAction("1") === "track1" && EM.keyAction("4") === "track4");
H.ok("plus and minus change the tempo", EM.keyAction("+") === "faster" && EM.keyAction("=") === "faster" && EM.keyAction("-") === "slower");
H.ok("any other key does nothing", EM.keyAction("q") === null && EM.keyAction("9") === null);

H.ok("an unclosed bracket throws", (function () { try { EM.parse("sin("); return false; } catch (e) { return true; } })());
H.ok("an unknown name throws", (function () { try { ev("q+1"); return false; } catch (e) { return true; } })());

H.ok("real contour is linear", EM.contourPoints("real", 0, 2, 3, 1).map(function (p) { return p.re; }).join(",") === "0,1,2");
H.ok("integer contour counts from 1", EM.contourPoints("int", 0, 0, 4, 1).map(function (p) { return p.re; }).join(",") === "1,2,3,4");
H.ok("circle contour keeps the radius", near(EM.cabs(EM.contourPoints("circle", 2, 2, 5, 1)[2]), 2));

var g = { baseHz: 220, scale: "majorPentatonic", octaves: 2, clamp: 4 };

var tanSeq = EM.buildSeq({ expr: "tan(x)", contour: "real", from: -2, to: 2, steps: 48, map: "pitch" }, g);
var tanDegs = tanSeq.notes.map(function (n) { return n.deg; });
H.ok("tan has one note per sample", tanSeq.notes.length === 48 && tanSeq.notes.every(function (n) { return n.freq !== null; }));
H.ok("tan climbs to the top then drops at the pole", tanDegs[4] > tanDegs[0] && tanDegs[6] < tanDegs[4] && tanDegs[6] <= 2, tanDegs.slice(0, 8).join(" "));
H.ok("tan holds a plateau at the clip", tanDegs.filter(function (d) { return d === Math.max.apply(null, tanDegs); }).length >= 2);
H.ok("every tan frequency is inside the root's range", Math.min.apply(null, tanSeq.notes.map(function (n) { return n.freq; })) >= 219 &&
  Math.max.apply(null, tanSeq.notes.map(function (n) { return n.freq; })) <= 220 * 4);

var sq = EM.buildSeq({ expr: "sin(n*pi/2)*4/(n*pi)", map: "timbre", steps: 24 }, g);
H.ok("square wave keeps the odd partials only", near(sq.partials.real[2], 0, 1e-6) && near(sq.partials.real[1], 4 / Math.PI, 1e-6) && near(sq.partials.real[3], -4 / (3 * Math.PI), 1e-6));
H.ok("a timbre track is one note", sq.notes.length === 1 && sq.notes[0].freq === 220);

var saw = EM.buildSeq({ expr: "2*(-1)^(n+1)/(n*pi)", map: "timbre", steps: 24 }, g);
H.ok("sawtooth keeps every partial", near(saw.partials.real[1], 2 / Math.PI, 1e-6) && near(saw.partials.real[2], -1 / Math.PI, 1e-6));

var eu = EM.buildSeq({ expr: "e^(i*pi*x)", contour: "real", from: 0, to: 2, steps: 32, map: "pitch" }, g);
H.ok("a complex output is detected", eu.complexOut === true);
H.ok("the phase drives the pitch", eu.notes[0].deg !== eu.notes[16].deg);

var rec = EM.buildSeq({ expr: "1/x", contour: "real", from: -2, to: 2, steps: 49, map: "pitch" }, g);
H.ok("a pole is a rest", rec.notes.filter(function (n) { return n.freq === null; }).length === 1);

var h = EM.buildSeq({ expr: "-13.6/n^2", contour: "int", steps: 8, map: "pitch" }, g);
H.ok("hydrogen levels all sound", h.notes.length === 8 && h.notes.every(function (n) { return n.freq !== null; }));
H.ok("hydrogen levels converge", h.notes[7].deg - h.notes[6].deg <= h.notes[1].deg - h.notes[0].deg);

H.ok("buildSeq returns the samples it mapped", tanSeq.vals.length === 48 && tanSeq.vals.every(function (v) { return v >= 0 && v <= 1; }));
H.ok("a rest keeps its slot in the samples", rec.vals.length === rec.notes.length && rec.vals.indexOf(null) === rec.notes.findIndex(function (n) { return n.freq === null; }));

H.ok("quantise stays inside the range", EM.quantise(0, "majorPentatonic", 2) === 0 && EM.quantise(1, "majorPentatonic", 2) === 21);
H.ok("a bad expression is reported, not thrown past buildSeq", (function () {
  try { EM.buildSeq({ expr: "nope(", map: "pitch", contour: "real", from: 0, to: 1, steps: 4 }, g); return false; } catch (e) { return true; }
})());

/* The dual voice: the same equation on the other axis is a different tune. */
var realSeq = EM.buildSeq({ expr: "sin(x)", contour: "real", from: 0, to: 2, steps: 8, map: "pitch" }, g);
var imagSeq = EM.buildSeq({ expr: "sin(x)", contour: "imag", from: 0, to: 2, steps: 8, map: "pitch" }, g);
H.ok("the imaginary axis is a different sequence", realSeq.notes.map(function (n) { return n.deg; }).join() !==
  imagSeq.notes.map(function (n) { return n.deg; }).join());
H.ok("sin on the imaginary axis is sinh, so it runs up and clips",
  imagSeq.notes[7].deg >= imagSeq.notes[0].deg, imagSeq.notes.map(function (n) { return n.deg; }).join(" "));

/* Per-step probability: a deterministic coin, not Math.random. */
var kept = 0, k;
for (k = 0; k < 400; k++) if (EM.keepStep(2, k, 0.5, 1)) kept++;
H.ok("half of the steps survive at 50%", kept > 150 && kept < 250, kept);
H.ok("certainty and impossibility", EM.keepStep(0, 0, 1, 0) === true && EM.keepStep(0, 0, 0, 0) === false);
H.ok("the coin is repeatable", EM.keepStep(5, 7, 0.5, 2) === EM.keepStep(5, 7, 0.5, 2));
H.ok("different bars flip the coin", (function () {
  var a = [], b = [];
  for (var i = 0; i < 40; i++) { a.push(EM.keepStep(1, i, 0.5, 1)); b.push(EM.keepStep(2, i, 0.5, 1)); }
  return a.join() !== b.join();
})());

/* The imaginary part as stereo position. */
var panSeq = EM.buildSeq({ expr: "e^(i*pi*x)", contour: "real", from: 0, to: 2, steps: 8, map: "pitch" },
  { baseHz: 220, scale: "majorPentatonic", octaves: 2, clamp: 4, imagPan: true });
H.ok("every note carries a pan", panSeq.notes.every(function (n) { return typeof n.pan === "number"; }));
H.ok("the pan stays in -1..1", panSeq.notes.every(function (n) { return n.pan >= -1 && n.pan <= 1; }));
H.ok("it swings both ways", panSeq.notes.some(function (n) { return n.pan > 0.5; }) &&
  panSeq.notes.some(function (n) { return n.pan < -0.5; }));
H.ok("no pan when the mapping is off", realSeq.notes.every(function (n) { return n.pan === undefined; }));

module.exports = H.done();
