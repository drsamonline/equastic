/* Symmetry: an even function makes a palindrome, an odd one a mirror. */
var H = require("./harness.js").make("symmetry");
var EM = require("../docs/play/js/eq-core.js");
var g = { baseHz: 220, scale: "majorPentatonic", octaves: 2, clamp: 4 };

H.ok("cos is even", EM.symmetry(EM.parse("cos(x)")) === "even");
H.ok("sin is odd", EM.symmetry(EM.parse("sin(x)")) === "odd");
H.ok("x^3 is odd and x^2 even", EM.symmetry(EM.parse("x^3")) === "odd" && EM.symmetry(EM.parse("x^2")) === "even");
H.ok("x^2 + x is neither", EM.symmetry(EM.parse("x^2 + x")) === "none");

var evenPts = EM.symmetryPoints(EM.parse("cos(x)"), 0, 3.1416, 16);
H.ok("the contour is two halves", evenPts.length === 16);
H.ok("the even contour comes home", Math.abs(evenPts[0].re - evenPts[15].re) < 1e-12);
H.ok("the even path is the first half reversed", (function () {
  for (var i = 0; i < 8; i++) if (Math.abs(evenPts[i].re - evenPts[15 - i].re) > 1e-9) return false;
  return true;
})());

var oddPts = EM.symmetryPoints(EM.parse("sin(x)"), 0, 3.1416, 16);
H.ok("the odd contour mirrors the domain", Math.abs(oddPts[8].re + 3.1416) < 1e-9 && Math.abs(oddPts[15].re) < 1e-9);

var cosSeq = EM.buildSeq({ expr: "cos(x)", contour: "sym", from: 0, to: 3.1416, steps: 16, map: "pitch" }, g);
var degs = cosSeq.notes.map(function (n) { return n.deg; });
H.ok("the even tune is a palindrome", degs.join() === degs.slice().reverse().join(), degs.join(" "));

var sinSeq = EM.buildSeq({ expr: "sin(x)", contour: "sym", from: 0, to: 3.1416, steps: 16, map: "pitch" }, g);
var sd = sinSeq.notes.map(function (n) { return n.deg; });
var max = Math.max.apply(null, sd);
H.ok("the odd tune mirrors about the middle", (function () {
  for (var i = 0; i < 8; i++) if (Math.abs((sd[i] + sd[15 - i]) - max) > 3) return false;
  return true;
})(), sd.join(" "));

module.exports = H.done();
