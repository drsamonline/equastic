/* Equastic audio — the WebAudio side, built on audio-kit.
 *
 * audio-kit (vendor/audio-kit.js, v1.2.0) supplies the oscillator voice and its
 * ADSR, the soft-clip master curve, the harmonics-under-Nyquist guard and the
 * lookahead scheduler with a watchdog. This file supplies only what the kit
 * does not have: the equation timbre (a PeriodicWave built from a Fourier
 * series) and the bar-by-bar transport that places note lists on a grid.
 *
 * PolyForm Noncommercial 1.0.0. (c) 2026 Dr Sohil Momin.
 */
(function (root) {
  "use strict";

  var AK = root.AudioKit;
  if (!AK) throw new Error("equastic: audio-kit.js must load first");

  var T = {
    ctx: null, master: null, comp: null, sched: null,
    next: 0, bar: 0, playing: false, marks: []
  };

  var VOICE = {
    sine: "sine", saw: "sawtooth", square: "square", triangle: "triangle",
    pluck: "triangle", fm: "sine", timbre: "sine"
  };
  var ENV = { a: 0.012, d: 0.18, s: 0.35, r: 0.08 };
  var PLUCK = { a: 0.004, d: 0.09, s: 0.04, r: 0.05 };

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  function autoAt(lane, bar, dflt) {
    if (!lane || lane[bar] === undefined || lane[bar] === null) return dflt;
    return lane[bar];
  }

  function keepStep(bar, step, prob, salt) {
    if (prob == null || prob >= 1) return true;
    if (prob <= 0) return false;
    var x = Math.sin((bar + 1) * 12.9898 + (step + 1) * 78.233 + (salt || 0) * 37.719) * 43758.5453;
    return (x - Math.floor(x)) < prob;
  }

  function inSection(sec, bar, bars) {
    var half = bars / 2;
    if (sec === "A") return bar < half;
    if (sec === "B") return bar >= half;
    return true;
  }

  /* The context, the master chain and the soft clip are made on the first
     gesture: a browser will not start audio before one. */
  function ensure() {
    if (!T.ctx) {
      var Ctor = root.AudioContext || root.webkitAudioContext;
      T.ctx = new Ctor();
      /* A new context starts its clock at zero; the old pool's slots carry the
         last context's times and would coalesce or refuse every note. */
      POOL = null;
      T.master = T.ctx.createGain();
      T.master.gain.value = 0.8;
      var soft = AK.synth.softClip(T.ctx, true);
      T.comp = T.ctx.createDynamicsCompressor();
      T.comp.threshold.value = -12;
      T.comp.ratio.value = 6;
      T.master.connect(soft);
      soft.connect(T.comp);
      T.comp.connect(T.ctx.destination);
    }
    if (T.ctx.state === "suspended") T.ctx.resume();
    return T.ctx;
  }

  function setMaster(v) { if (T.master) T.master.gain.value = clamp(v, 0, 1); }

  /* One note. The voice comes from the kit; this only wires the per-note gain
     and pan, and picks the timbre. */
  var POOL = null;

  function note(tr, nt, t0, dur, gainMul, panAt, cutAt) {
    if (!nt || nt.freq == null || !isFinite(nt.freq) || nt.freq <= 0) return;
    var ctx = T.ctx;
    var t = Math.max(t0, ctx.currentTime + 0.005);
    var end = t + Math.max(0.06, Math.min(dur, 3));

    /* A ceiling on polyphony, from audio-kit's voices pool: a dense arrangement
       drops the note it cannot afford rather than piling oscillators up. */
    if (!POOL) POOL = AK.voices({ limit: 256 });
    POOL.expire(ctx.currentTime);
    if (!POOL.request({ name: tr.name, priority: 5, time: t, duration: end - t }).ok) return;

    var amp = clamp(nt.amp * tr.gain * (gainMul == null ? 1 : gainMul), 0.0005, 1.4);

    var g = ctx.createGain();
    g.gain.value = amp;
    if (ctx.createStereoPanner) {
      var p = ctx.createStereoPanner();
      /* the note's own pan comes from the imaginary part, when the mapping asked */
      var base = panAt == null ? tr.pan : panAt;
      p.pan.value = clamp(base + (nt.pan == null ? 0 : nt.pan), -1, 1);
      g.connect(p);
      p.connect(T.master);
    } else {
      g.connect(T.master);
    }

    if (tr.voice === "timbre" && tr.seq && tr.seq.partials) {
      if (tr.waveId !== tr.seqId || !tr.wave) {
        var want = tr.seq.partials.real.length - 1;
        var n = AK.synth.harmonics(ctx.sampleRate, nt.freq, want);
        tr.wave = ctx.createPeriodicWave(
          tr.seq.partials.real.subarray(0, n + 1),
          tr.seq.partials.imag.subarray(0, n + 1)
        );
        tr.waveId = tr.seqId;
      }
      var tv = AK.synth.voice(ctx, { type: "sine", freq: nt.freq, dest: g });
      tv.osc.setPeriodicWave(tr.wave);
      tv.play(t, end - t, { a: 0.02, d: 0.2, s: 0.8, r: 0.25 });
      return;
    }

    if (tr.voice === "fm") {
      var carrier = AK.synth.voice(ctx, { type: "sine", freq: nt.freq, dest: g });
      var mg = ctx.createGain();
      mg.gain.value = nt.freq * 1.5;
      var mod = AK.synth.voice(ctx, { type: "sine", freq: nt.freq * 2, dest: mg });
      mg.connect(carrier.osc.frequency);
      carrier.play(t, end - t, ENV);
      mod.play(t, end - t, ENV);
      return;
    }

    var v = AK.synth.voice(ctx, {
      type: VOICE[tr.voice] || "sine",
      freq: nt.freq,
      dest: g,
      filter: tr.filter || null,
      cutoff: cutAt == null ? (tr.cutoff || 1200) : cutAt
    });
    v.play(t, end - t, tr.voice === "pluck" ? PLUCK : ENV);
  }

  var PAD = { a: 0.06, d: 0.25, s: 0.55, r: 0.35 };

  /* One voice of a chord: a soft sine through a low-pass, no envelope of its
     own beyond the slow attack the harmony wants. */
  function pad(freq, amp, t0, dur, type) {
    if (!isFinite(freq) || freq <= 0) return;
    var ctx = T.ctx;
    var t = Math.max(t0, ctx.currentTime + 0.005);
    var g = ctx.createGain();
    g.gain.value = clamp(amp, 0.0005, 1);
    g.connect(T.master);
    var v = AK.synth.voice(ctx, {
      type: type || "sine", freq: freq, dest: g,
      filter: "lowpass", cutoff: Math.min(2400, freq * 5)
    });
    v.play(t, Math.max(0.18, dur), PAD);
  }

  /* A chord from audio-kit's own table, with the bass an octave under its root. */
  function chordPad(st, tr, chord, t0, dur, gainMul) {
    var gm = gainMul == null ? 1 : gainMul;
    var midis = AK.music.chord(st.root + chord.root, chord.quality);
    var i;
    for (i = 0; i < midis.length; i++) pad(AK.music.freq(midis[i]), 0.15 * tr.gain * gm, t0, dur, "sine");
    pad(AK.music.freq(st.root + chord.bass), 0.3 * tr.gain * gm, t0, dur, "triangle");
  }

  function swingAt(i, stepDur, swing) {
    return (swing > 0 && i % 2 === 1) ? swing * stepDur * 0.5 : 0;
  }

  /* Every chord of a track, placed on the same grid as its notes. */
  function chordsAt(st, tr, t0, stepDur, gainMul) {
    if (!tr.harm || !tr.harmony) return;
    for (var c = 0; c < tr.harmony.length; c++) {
      var ch = tr.harmony[c];
      if (!ch) continue;
      chordPad(st, tr, ch, t0 + ch.start * stepDur, ch.span * stepDur, gainMul);
    }
  }

  /* One bar of the arrangement. Loop tracks play their pattern in every bar
     whose cell is lit; track-mode tracks lay their whole sequence across the
     loop and start on its first bar. */
  function scheduleBar(st, barIndex, t0, barDur) {
    var bi = barIndex % st.bars;

    /* The bed is one texture per loop, from audio-kit's own palette. */
    if (bi === 0 && st.bed) {
      try {
        AK.texture(T.ctx, T.master, {
          kind: st.bed, dur: barDur * st.bars, when: t0, seed: 7
        });
      } catch (e) { /* a missing texture must not stop the music */ }
    }

    for (var ti = 0; ti < st.tracks.length; ti++) {
      var tr = st.tracks[ti];
      if (!tr.on || !tr.seq) continue;
      var notes = tr.play || tr.seq.notes;
      if (!notes.length) continue;
      var i;
      var gm = autoAt(tr.autoGain, bi, 1);
      var panAt = clamp(tr.pan + autoAt(tr.autoPan, bi, 0), -1, 1);
      var cutAt = tr.autoCut ? autoAt(tr.autoCut, bi, tr.cutoff || 1200) : null;
      /* A dual track plays a second contour beside the first: same equation,
         the other axis, quieter and a little to the left. */
      var layers = [{ notes: notes, gm: gm, pan: panAt }];
      if (tr.seq2 && tr.seq2.notes && tr.seq2.notes.length) {
        layers.push({ notes: tr.seq2.notes, gm: gm * 0.6, pan: clamp(panAt - 0.35, -1, 1) });
      }

      if (tr.mode === "track") {
        if (bi !== 0 || !st.grid[ti][0]) continue;
        var loop = barDur * st.bars;
        for (var L = 0; L < layers.length; L++) {
          var ln = layers[L].notes;
          var sd = loop / ln.length;
          for (i = 0; i < ln.length; i++) {
            if (!keepStep(0, i, tr.prob, ti)) continue;
            note(tr, ln[i], t0 + i * sd, sd * 0.95, layers[L].gm, layers[L].pan, cutAt);
          }
        }
        chordsAt(st, tr, t0, loop / notes.length, gm);
      } else if (tr.mode === "loop") {
        if (!inSection(tr.sec, bi, st.bars)) continue;
        if (!st.grid[ti][bi]) continue;
        var rng = st.humanise ? AK.time.seeded(1000 + barIndex) : null;
        for (var L2 = 0; L2 < layers.length; L2++) {
          var ln2 = layers[L2].notes;
          var s = barDur / ln2.length;
          for (i = 0; i < ln2.length; i++) {
            if (!keepStep(barIndex, i, tr.prob, ti)) continue;
            var jitter = rng ? AK.time.humane(rng, st.bpm) * st.humanise : 0;
            note(tr, ln2[i], Math.max(0, t0 + i * s + swingAt(i, s, st.swing) + jitter), s * 0.9, layers[L2].gm, layers[L2].pan, cutAt);
          }
        }
        chordsAt(st, tr, t0, barDur / notes.length, gm);
      }
    }
  }

  function start(getState) {
    var ctx = ensure();
    if (T.playing) return;
    T.playing = true;
    T.next = ctx.currentTime + 0.12;
    T.bar = 0;
    T.marks = [];
    T.sched = AK.sched(ctx, {
      horizon: 0.6,
      interval: 0.03,
      onTick: function (now) {
        var st = getState();
        var bar = (60 / st.bpm) * 4;
        var guard = 0;
        while (T.next < now + 0.4 + bar && guard++ < 16) {
          T.marks.push({ t: T.next, bar: T.bar });
          scheduleBar(st, T.bar, T.next, bar);
          T.next += bar;
          T.bar++;
        }
        while (T.marks.length > 2 && T.marks[1].t <= now) T.marks.shift();
      }
    });
    T.sched.start();
  }

  function stop() {
    T.playing = false;
    if (T.sched) { T.sched.stop(); T.sched = null; }
    if (T.ctx) { T.ctx.close(); T.ctx = null; T.master = null; }
    POOL = null;
    T.marks = [];
  }

  /* The bar and beat sounding right now, or null when stopped. */
  function position(st) {
    if (!T.playing || !T.ctx || !T.marks.length) return null;
    var now = T.ctx.currentTime;
    var m = T.marks[0];
    for (var i = 0; i < T.marks.length; i++) if (T.marks[i].t <= now) m = T.marks[i];
    var barDur = (60 / st.bpm) * 4;
    var frac = clamp((now - m.t) / barDur, 0, 1);
    return { bar: m.bar % st.bars, beat: Math.min(4, Math.floor(frac * 4) + 1), frac: frac };
  }

  /* Play one track once, from now, over a single bar. */
  function fireOnce(st, ti) {
    var ctx = ensure();
    var tr = st.tracks[ti];
    if (!tr.seq) return;
    var notes = tr.seq.notes;
    var bar = (60 / st.bpm) * 4;
    var sd = bar / notes.length;
    var t0 = ctx.currentTime + 0.06;
    for (var i = 0; i < notes.length; i++) note(tr, notes[i], t0 + i * sd, sd * 0.9);
  }

  /* Render the whole loop offline: the same scheduling as playback, into an
     OfflineAudioContext, so the WAV is the arrangement and not a recording. */
  function renderLoop(st, bars, only) {
    var Ctor = root.OfflineAudioContext || root.webkitOfflineAudioContext;
    if (!Ctor) return Promise.reject(new Error("no OfflineAudioContext in this browser"));
    var sr = 44100;
    var bar = (60 / st.bpm) * 4;
    var seconds = bar * bars + 0.6;
    var off = new Ctor(2, Math.ceil(sr * seconds), sr);

    var saved = { ctx: T.ctx, master: T.master, comp: T.comp };
    T.ctx = off;
    T.master = off.createGain();
    T.master.gain.value = st.master;
    var soft = AK.synth.softClip(off, true);
    var comp = off.createDynamicsCompressor();
    comp.threshold.value = -12;
    comp.ratio.value = 6;
    T.master.connect(soft);
    soft.connect(comp);
    comp.connect(off.destination);

    var sched = st;
    if (only != null) {
      sched = {};
      for (var key in st) sched[key] = st[key];
      sched.tracks = st.tracks.map(function (t, idx) {
        if (idx === only) return t;
        var copy = {};
        for (var k in t) copy[k] = t[k];
        copy.on = false;
        return copy;
      });
    }
    for (var i = 0; i < bars; i++) scheduleBar(sched, i, i * bar, bar);

    function restore() {
      T.ctx = saved.ctx;
      T.master = saved.master;
      T.comp = saved.comp;
      POOL = null;
      for (var k = 0; k < st.tracks.length; k++) {
        st.tracks[k].wave = null;
        st.tracks[k].waveId = -1;
      }
    }
    return off.startRendering().then(function (buf) { restore(); return buf; },
      function (err) { restore(); throw err; });
  }

  function voiceStats() { return POOL ? POOL.stats() : null; }

  root.EquasticAudio = {
    ensure: ensure, setMaster: setMaster, start: start, stop: stop,
    position: position, fireOnce: fireOnce, note: note, renderLoop: renderLoop, voiceStats: voiceStats, isPlaying: function () { return T.playing; }
  };
}(typeof self !== "undefined" ? self : this));
