/* Harmony: the chord a span of the tune gets, and the voicing the kit gives it. */
var H = require("./harness.js").make("harmony");
var EM = require("../docs/play/js/eq-core.js");
var AK = require("../docs/play/vendor/audio-kit.js");

var g = { baseHz: 220, scale: "majorPentatonic", octaves: 2, clamp: 4 };
function seqOf(expr, extra) {
  var t = { expr: expr, contour: "real", from: 0, to: 6.2832, steps: 32, map: "pitch" };
  for (var k in extra) t[k] = extra[k];
  return EM.buildSeq(t, g).notes;
}

/* A hand-made tune: eight rising steps, eight falling, eight that cross the
   middle twice, eight silent. */
function synthetic() {
  var out = [], i;
  for (i = 0; i < 8; i++) out.push({ u: 0.1 + i * 0.1, amp: 1, deg: 0, freq: 220 });
  for (i = 0; i < 8; i++) out.push({ u: 0.9 - i * 0.1, amp: 1, deg: 0, freq: 220 });
  out.push({ u: 0.3, amp: 1, deg: 0, freq: 220 }, { u: 0.7, amp: 1, deg: 0, freq: 220 },
           { u: 0.3, amp: 1, deg: 0, freq: 220 }, { u: 0.7, amp: 1, deg: 0, freq: 220 },
           { u: 0.3, amp: 1, deg: 0, freq: 220 }, { u: 0.7, amp: 1, deg: 0, freq: 220 },
           { u: 0.3, amp: 1, deg: 0, freq: 220 }, { u: 0.7, amp: 1, deg: 0, freq: 220 });
  for (i = 0; i < 8; i++) out.push({ u: null, amp: 0, deg: null, freq: null });
  return out;
}

var ch = EM.harmony(synthetic(), { every: 8, scale: "majorPentatonic", octaves: 2 });
H.ok("one chord per span of eight", ch.length === 4 && ch[0].span === 8 && ch[1].start === 8, ch.length);
H.ok("a rising span is major", ch[0].quality === "major", ch[0].quality);
H.ok("a falling span is minor", ch[1].quality === "minor", ch[1].quality);
H.ok("a span that crosses the middle twice is dim", ch[2].quality === "dim" && ch[2].changes >= 2, ch[2].quality + " " + ch[2].changes);
H.ok("a span of rests has no chord", ch[3] === null);
H.ok("the root is the quantised mean", ch[0].root === EM.quantise(0.45, "majorPentatonic", 2), ch[0].root + " vs " + EM.quantise(0.45, "majorPentatonic", 2));
H.ok("the bass is the root an octave down", ch[0].bass === ch[0].root - 12);

var sin = EM.harmony(seqOf("sin(x)"), { every: 8, scale: "majorPentatonic", octaves: 2 });
H.ok("sin gets a chord in every span", sin.length === 4 && sin.every(Boolean));
H.ok("sin's first chord sits above its third", sin[0].root > sin[2].root, sin[0].root + " > " + sin[2].root);
H.ok("chords stay inside the scale", sin.every(function (c) { return c.root >= 0 && c.root <= 21; }));

var tan = EM.harmony(seqOf("tan(x)", { from: -2, to: 2, steps: 48 }), { every: 8, scale: "majorPentatonic", octaves: 2 });
H.ok("tan's chords survive its poles", tan.length === 6 && tan.every(function (c) { return c === null || (isFinite(c.root) && c.quality); }));

var rec = EM.harmony(seqOf("1/x", { from: -2, to: 2, steps: 49 }), { every: 8, scale: "majorPentatonic", octaves: 2 });
H.ok("a chord never lands on a rest", rec.every(function (c) { return c === null || c.root !== null; }));

var midis = AK.music.chord(57 + sin[0].root, sin[0].quality);
H.ok("audio-kit voices the chord", midis.length === 3 && midis.every(function (m) { return m > 0; }), midis.join(","));
H.ok("the bass note is a real frequency", AK.music.freq(57 + sin[0].bass) > 20);
H.ok("chord names come from the kit", /^[A-G][#b]?\d$/.test(AK.music.name(57 + sin[0].root)));

module.exports = H.done();
