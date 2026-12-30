/* The encoders: a WAV header and a MIDI chunk, checked byte for byte. */
var H = require("./harness.js").make("export");
var X = require("../docs/play/js/eq-export.js");

function str(bytes, at, n) {
  var s = "";
  for (var i = 0; i < n; i++) s += String.fromCharCode(bytes[at + i]);
  return s;
}
function u32(bytes, at) {
  return (bytes[at] << 24 | bytes[at + 1] << 16 | bytes[at + 2] << 8 | bytes[at + 3]) >>> 0;
}
function le32(bytes, at) {
  return (bytes[at] | bytes[at + 1] << 8 | bytes[at + 2] << 16 | bytes[at + 3] << 24) >>> 0;
}

/* ---- WAV ---- */
var frames = 1000, rate = 44100;
var left = new Float32Array(frames), right = new Float32Array(frames);
for (var i = 0; i < frames; i++) { left[i] = Math.sin(i / 10); right[i] = -left[i]; }
var wav = X.encodeWav([left, right], rate);

H.ok("RIFF header", str(wav, 0, 4) === "RIFF" && str(wav, 8, 4) === "WAVE");
H.ok("the size in the header matches the bytes", le32(wav, 4) === wav.length - 8, le32(wav, 4) + " vs " + (wav.length - 8));
H.ok("fmt says PCM, stereo, 16-bit", wav[20] === 1 && wav[22] === 2 && wav[34] === 16);
H.ok("the sample rate is written", (wav[24] | wav[25] << 8 | wav[26] << 16 | wav[27] << 24) === rate);
H.ok("data chunk length is frames x channels x 2", le32(wav, 40) === frames * 2 * 2, le32(wav, 40));
H.ok("the whole file is 44 bytes of header plus the samples", wav.length === 44 + frames * 4);

var dv = new DataView(wav.buffer);
H.ok("the first sample is the sine's first value", Math.abs(dv.getInt16(44, true) - 0) <= 1, dv.getInt16(44, true));
H.ok("the second channel is inverted", dv.getInt16(44 + 2, true) === -dv.getInt16(44, true) || Math.abs(dv.getInt16(44 + 2, true) + dv.getInt16(44, true)) <= 1);
H.ok("a sample of 1 is full scale, not wrapped", (function () {
  var one = X.encodeWav([new Float32Array([1, -1])], 8000);
  var d = new DataView(one.buffer);
  return d.getInt16(44, true) === 32767 && d.getInt16(46, true) === -32768;
})());
H.ok("a NaN sample becomes silence", (function () {
  var nan = X.encodeWav([new Float32Array([NaN])], 8000);
  return new DataView(nan.buffer).getInt16(44, true) === 0;
})());

/* ---- MIDI ---- */
var mid = X.midiFile({
  bpm: 120,
  tracks: [
    { name: "Track 1", notes: [{ t: 0, dur: 0.5, midi: 60, vel: 0.8 }, { t: 1, dur: 0.5, midi: 64, vel: 1 }] },
    { name: "Track 2", notes: [{ t: 0, dur: 1, midi: 48, vel: 0.5 }] }
  ]
});

H.ok("MThd header", str(mid, 0, 4) === "MThd" && u32(mid, 4) === 6);
H.ok("format 1, three tracks (tempo + two), 480 ticks per beat",
  mid[8] === 0 && mid[9] === 1 && mid[10] === 0 && mid[11] === 3 && mid[12] === 1 && mid[13] === 0xe0,
  [mid[9], mid[11], mid[12], mid[13]].join(","));
H.ok("the tempo chunk follows the header", str(mid, 14, 4) === "MTrk");
H.ok("120 bpm is 500000 microseconds per beat",
  mid[23] === 0xff && mid[24] === 0x51 && (mid[26] << 16 | mid[27] << 8 | mid[28]) === 500000,
  [mid[23], mid[24], mid[26], mid[27], mid[28]].join(","));
H.ok("the file ends with an end-of-track marker", mid[mid.length - 3] === 0xff && mid[mid.length - 2] === 0x2f);

var body = "";
for (var k = 0; k < mid.length; k++) body += String.fromCharCode(mid[k]);
H.ok("track names are in the file", body.indexOf("Track 1") > 0 && body.indexOf("Track 2") > 0);
H.ok("two note-ons for track 1 and one for track 2", (body.match(/\x90/g) || []).length === 2 && (body.match(/\x91/g) || []).length === 1);
H.ok("every note-on has a note-off", (body.match(/\x80/g) || []).length === 2 && (body.match(/\x81/g) || []).length === 1);
H.ok("the note numbers are there", body.indexOf("\x90\x3c") > 0 && body.indexOf("\x90\x40") > 0);

module.exports = H.done();
