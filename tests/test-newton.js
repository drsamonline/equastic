/* The solve contour: Newton's method as a path of notes. */
var H = require("./harness.js").make("newton");
var EM = require("../docs/play/js/eq-core.js");

var ast = EM.parse("x^3 - 1");
var zs = EM.newtonPoints(ast, EM.CX(2, 0), 10);
H.ok("one point per step", zs.length === 10);
H.ok("the start point is the first note", Math.abs(zs[0].re - 2) < 1e-12);
H.ok("it converges to the root 1", Math.abs(zs[9].re - 1) < 1e-6, zs[9].re);
H.ok("the steps shrink", Math.abs(zs[4].re - 1) < Math.abs(zs[1].re - 1));

var complexStart = EM.newtonPoints(EM.parse("x^2 + 1"), EM.CX(0.4, 1.3), 12);
H.ok("a complex start stays complex", complexStart.some(function (p) { return Math.abs(p.im) > 1e-6; }));
H.ok("x^2+1 converges to i or -i", Math.abs(Math.abs(complexStart[11].im) - 1) < 1e-6, complexStart[11].im);

/* a function with no derivative: f(x) = 0 everywhere except a step */
var flat = EM.newtonPoints(EM.parse("5"), EM.CX(1, 0), 4);
H.ok("a zero derivative gives a rest, not a crash", !isFinite(flat[1].re) && flat.length === 4);

var g = { baseHz: 220, scale: "majorPentatonic", octaves: 2, clamp: 4 };
var seq = EM.buildSeq({ expr: "x^3 - 1", contour: "newton", from: 2, to: 0, steps: 10, map: "pitch" }, g);
var degs = seq.notes.map(function (n) { return n.deg; });
H.ok("the tune descends to the root", degs[0] > degs[1] && degs[1] > degs[2] && degs[2] >= degs[9], degs.join(" "));
H.ok("it settles on the bottom note", degs[9] === 0, degs[9]);

module.exports = H.done();
