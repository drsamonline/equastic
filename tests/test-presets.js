/* The preset library: every entry must build, and each one must be distinct. */
var H = require("./harness.js").make("presets");
var P = require("../docs/play/js/eq-presets.js");
var EM = require("../docs/play/js/eq-core.js");

var g = { baseHz: 220, scale: "majorPentatonic", octaves: 2, clamp: 4 };
var names = {}, cats = {};
var built = 0, failed = [];

P.forEach(function (p) {
  names[p.name] = (names[p.name] || 0) + 1;
  cats[p.cat] = (cats[p.cat] || 0) + 1;
  try {
    var seq = EM.buildSeq({
      expr: p.expr, map: p.map || "pitch", contour: p.contour || "real",
      from: p.from === undefined ? 0 : p.from, to: p.to === undefined ? 6.2832 : p.to,
      steps: p.steps || 32
    }, { baseHz: g.baseHz, scale: g.scale, octaves: g.octaves, clamp: p.clip || g.clamp });
    if (seq.notes.length) built++; else failed.push(p.name + " (no notes)");
  } catch (e) {
    failed.push(p.name + ": " + e.message);
  }
});

H.ok("every preset builds", failed.length === 0, failed.join("; "));
H.ok("the library has the four categories", Object.keys(cats).sort().join(",") === "Chemistry,Math,Physics,Quantum", Object.keys(cats).join(","));
H.ok("no two presets share a name", Object.keys(names).every(function (n) { return names[n] === 1; }));
H.ok("the Taylor series are in the library", ["Taylor sin · 3 terms", "Taylor sin · 5 terms", "Taylor cos · 4 terms", "Taylor exp · 4 terms", "Geometric series"]
  .every(function (n) { return !!names[n]; }));
H.ok("every preset names an equation", P.every(function (p) { return typeof p.expr === "string" && p.expr.length > 0; }));
H.ok("every preset has a voice", P.every(function (p) { return typeof (p.voice || "sine") === "string"; }));

module.exports = H.done();
