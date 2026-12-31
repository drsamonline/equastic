/* A patch in a URL fragment: encode, decode, and the ways it can go wrong. */
var H = require("./harness.js").make("patch link");
var EM = require("../docs/play/js/eq-core.js");

var patch = { version: 1, bpm: 132, root: 60, scale: "dorian", tracks: [{ name: "ट्रैक 1", expr: "cos(2*x)" }] };
var enc = EM.encodePatch(patch);
H.ok("the encoding is url safe", /^[A-Za-z0-9_-]+$/.test(enc), enc.slice(0, 40));
H.ok("it round trips", JSON.stringify(EM.decodePatch(enc)) === JSON.stringify(patch));
H.ok("unicode survives", EM.decodePatch(enc).tracks[0].name === "ट्रैक 1");
var bytes = unescape(encodeURIComponent(JSON.stringify(patch))).length;
H.ok("base64 costs about a third of the bytes, and no more", enc.length <= Math.ceil(bytes * 4 / 3), enc.length + " vs " + bytes + " bytes");

H.ok("garbage is rejected", (function () { try { EM.decodePatch("not-a-patch!!"); return false; } catch (e) { return true; } })());
H.ok("valid base64 of nonsense is rejected by the json parse", (function () {
  try { EM.decodePatch(btoa("hello")); return false; } catch (e) { return true; }
})());
H.ok("a patch decoded from a link still passes normalisePatch", (function () {
  var p = EM.normalisePatch(EM.decodePatch(enc));
  return p.bpm === 132 && p.scale === "dorian" && p.tracks[0].expr === "cos(2*x)";
})());

module.exports = H.done();
