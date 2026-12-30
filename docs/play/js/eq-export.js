/* Equastic export — the encoders. Pure: bytes in, bytes out, no DOM and no
 * audio context, so the WAV header and the MIDI chunk can be checked in Node.
 *
 * PolyForm Noncommercial 1.0.0. (c) 2026 Dr Sohil Momin.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.EquasticExport = factory();
}(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  /* ------------------------------------------------------------- WAV */

  function writeStr(dv, off, str) {
    for (var i = 0; i < str.length; i++) dv.setUint8(off + i, str.charCodeAt(i));
  }

  /* 16-bit PCM, interleaved. channels is an array of Float32Array, all the
     same length: one for mono, two for stereo. */
  function encodeWav(channels, sampleRate) {
    var ch = channels.length;
    var frames = channels[0].length;
    var dataBytes = frames * ch * 2;
    var out = new Uint8Array(44 + dataBytes);
    var dv = new DataView(out.buffer);

    writeStr(dv, 0, "RIFF");
    dv.setUint32(4, 36 + dataBytes, true);
    writeStr(dv, 8, "WAVE");
    writeStr(dv, 12, "fmt ");
    dv.setUint32(16, 16, true);
    dv.setUint16(20, 1, true);                 // PCM
    dv.setUint16(22, ch, true);
    dv.setUint32(24, sampleRate, true);
    dv.setUint32(28, sampleRate * ch * 2, true);
    dv.setUint16(32, ch * 2, true);
    dv.setUint16(34, 16, true);
    writeStr(dv, 36, "data");
    dv.setUint32(40, dataBytes, true);

    var off = 44;
    for (var i = 0; i < frames; i++) {
      for (var c = 0; c < ch; c++) {
        var s = channels[c][i];
        if (!isFinite(s)) s = 0;
        s = s < -1 ? -1 : (s > 1 ? 1 : s);
        dv.setInt16(off, s < 0 ? s * 0x8000 : s * 0x7fff, true);
        off += 2;
      }
    }
    return out;
  }

  /* ------------------------------------------------------------ MIDI */

  var DIVISION = 480;   // ticks per quarter note

  function vlq(n) {
    var bytes = [n & 0x7f];
    n >>= 7;
    while (n > 0) { bytes.unshift((n & 0x7f) | 0x80); n >>= 7; }
    return bytes;
  }

  function u32(n) {
    return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
  }

  function u16(n) {
    return [(n >>> 8) & 255, n & 255];
  }

  function chunk(id, body) {
    var out = [];
    for (var i = 0; i < 4; i++) out.push(id.charCodeAt(i));
    return out.concat(u32(body.length), body);
  }

  function nameMeta(name) {
    var bytes = [];
    for (var i = 0; i < name.length; i++) {
      var c = name.charCodeAt(i);
      if (c < 128) bytes.push(c);
    }
    return [0xff, 0x03, bytes.length].concat(bytes);
  }

  /* A type-1 file: one tempo track, then one track per part.
     opts = { bpm, tracks: [{ name, notes: [{ t, dur, midi, vel }] }] }
     t and dur are seconds from the start; midi is a note number; vel is 0..1. */
  function midiFile(opts) {
    opts = opts || {};
    var bpm = opts.bpm || 120;
    var tracks = opts.tracks || [];
    var ticksPerSecond = DIVISION * bpm / 60;

    var tempo = Math.round(60000000 / bpm);
    var tempoTrack = chunk("MTrk", [].concat(
      vlq(0), [0xff, 0x51, 0x03], u32(tempo).slice(1),   // 3 bytes of microseconds
      vlq(0), [0xff, 0x2f, 0x00]
    ));

    var body = chunk("MThd", [].concat(u16(1), u16(tracks.length + 1), u16(DIVISION)));
    body = body.concat(tempoTrack);

    tracks.forEach(function (tr, ti) {
      var events = [];
      var ch = ti % 16;
      events.push({ tick: 0, order: 0, bytes: nameMeta(tr.name || ("track " + (ti + 1))) });

      (tr.notes || []).forEach(function (n) {
        if (n.midi == null || !isFinite(n.midi)) return;
        var on = Math.max(0, Math.round((n.t || 0) * ticksPerSecond));
        var len = Math.max(1, Math.round((n.dur || 0.1) * ticksPerSecond));
        var vel = Math.max(1, Math.min(127, Math.round((n.vel == null ? 0.8 : n.vel) * 127)));
        events.push({ tick: on, order: 1, bytes: [0x90 | ch, Math.round(n.midi) & 127, vel] });
        events.push({ tick: on + len, order: 0, bytes: [0x80 | ch, Math.round(n.midi) & 127, 0] });
      });

      events.sort(function (a, b) { return a.tick - b.tick || a.order - b.order; });

      var bytes = [], last = 0;
      events.forEach(function (e) {
        bytes = bytes.concat(vlq(e.tick - last), e.bytes);
        last = e.tick;
      });
      bytes = bytes.concat(vlq(0), [0xff, 0x2f, 0x00]);
      body = body.concat(chunk("MTrk", bytes));
    });

    return new Uint8Array(body);
  }

  return { encodeWav: encodeWav, midiFile: midiFile, DIVISION: DIVISION };
}));
