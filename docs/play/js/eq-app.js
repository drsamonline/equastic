/* Equastic app — the interface: library, four tracks, the sequencer grid and
 * the piano roll. Audio and theory come from audio-kit, the equation mapping
 * from eq-core, the transport from eq-audio.
 *
 * PolyForm Noncommercial 1.0.0. (c) 2026 Dr Sohil Momin.
 */
(function () {
  "use strict";

  var EM = window.EquasticCore;
  var AK = window.AudioKit;
  var AU = window.EquasticAudio;
  var EX = window.EquasticExport;
  var ST = window.EquasticStrings;
  function T(k) { return ST ? ST.t(k) : k; }

  var PRESETS = window.EquasticPresets;

  var BARS = 8;

  var state = {
    bpm: 96, root: 57, scale: "majorPentatonic", octaves: 2, clamp: 4, swing: 0, master: 0.8, chordEvery: 8, bed: null, humanise: 0,
    bars: BARS, playing: false, sel: 0, grid: [], tracks: [], beginner: false
  };
  for (var gi = 0; gi < EM.TRACKS; gi++) {
    var row = [];
    for (var bj = 0; bj < BARS; bj++) row.push(gi === 3 ? bj % 2 === 0 : true);
    state.grid.push(row);
  }

  state.scenes = [{ name: "Scene 1", grid: state.grid.map(function (r) { return r.slice(); }) }];
  state.scene = 0;

  function baseHz() { return AK.music.freq(state.root); }


  function makeTrack(p, name) {
    return {
      name: name, expr: p.expr, map: p.map || "pitch",
      contour: p.contour || "real", from: p.from === undefined ? 0 : p.from,
      to: p.to === undefined ? 6.2832 : p.to, steps: p.steps || 32, loops: 1,
      voice: p.voice || "sine", gain: 0.75, pan: 0, mode: p.mode || "loop",
      filter: null, cutoff: 1200,
      harm: true, harmony: null, dual: false, imagPan: false, seq2: null, sec: "AB", mask: null, play: null, prob: 1,
      auto: "off", autoGain: null, autoPan: null, autoCut: null,
      on: true, seq: null, err: "", seqId: 0, wave: null, waveId: -1
    };
  }

  state.tracks = [
    makeTrack(PRESETS[0], "Track 1"),
    makeTrack(PRESETS[1], "Track 2"),
    makeTrack(PRESETS[7], "Track 3"),
    makeTrack(PRESETS[9], "Track 4"),
    makeTrack(PRESETS[14], "Track 5")
  ];
  state.tracks[4].on = false;   /* the fifth starts silent: room to add one */

  /* ------------------------------------------------------------ compute */

  function recompute(ti) {
    saveSoon();
    var tr = state.tracks[ti];
    tr.err = "";
    tr.seq = null;
    tr.harmony = null;
    try {
      tr.seq = EM.buildSeq(tr, {
        baseHz: baseHz(), scale: state.scale, octaves: state.octaves, clamp: state.clamp
      });
      tr.seqId++;
      if (!tr.seq.timbre) {
        tr.harmony = EM.harmony(tr.seq.notes, {
          every: state.chordEvery, scale: state.scale, octaves: state.octaves
        });
      }
      if (tr.mask && tr.mask.length !== tr.seq.notes.length) tr.mask = null;
      tr.play = tr.mask ? EM.maskNotes(tr.seq.notes, tr.mask) : null;

      /* The dual voice: the same equation on the other axis. */
      tr.seq2 = null;
      if (tr.dual && !tr.seq.timbre) {
        tr.seq2 = EM.buildSeq({
          expr: tr.expr, map: tr.map, contour: tr.contour === "imag" ? "real" : "imag",
          from: tr.from, to: tr.to, steps: tr.steps, loops: tr.loops || 1
        }, { baseHz: baseHz(), scale: state.scale, octaves: state.octaves, clamp: state.clamp });
      }
    } catch (e) {
      tr.err = e.message || String(e);
    }
  }

  function recomputeAll() {
    for (var i = 0; i < state.tracks.length; i++) recompute(i);
    paintTracks(); paintSeq(); drawRoll();
  }

  /* -------------------------------------------------------- modifiers */

  function rootOptions() {
    var out = [];
    for (var m = 48; m <= 72; m++) out.push([m, AK.music.name(m) + " · " + AK.music.freq(m).toFixed(0) + " Hz"]);
    return out;
  }

  var MODS = [
    { key: "bpm", label: "tempo", min: 40, max: 200, step: 1, fmt: function (v) { return v + " bpm"; } },
    { key: "octaves", label: "octaves", min: 1, max: 4, step: 1, fmt: function (v) { return v + " oct"; } },
    { key: "clamp", label: "clipValue", min: 0.5, max: 64, step: 0.5, fmt: function (v) { return "±" + v; } },
    { key: "chordEvery", label: "chordEvery", min: 4, max: 32, step: 4, fmt: function (v) { return v + " steps"; } },
    { key: "swing", label: "swing", min: 0, max: 0.6, step: 0.05, fmt: function (v) { return Math.round(v * 100) + "%"; } },
    { key: "humanise", label: "humanise", min: 0, max: 1, step: 0.1, fmt: function (v) { return Math.round(v * 100) + "%"; } },
    { key: "master", label: "master", min: 0, max: 1, step: 0.05, fmt: function (v) { return Math.round(v * 100) + "%"; } }
  ];

  function selectCtl(label, options, value, onChange) {
    var d = document.createElement("div");
    d.className = "ctl";
    var lab = document.createElement("label");
    lab.textContent = label;
    var sel = document.createElement("select");
    options.forEach(function (o) {
      var op = document.createElement("option");
      op.value = o[0]; op.textContent = o[1];
      if (String(o[0]) === String(value)) op.selected = true;
      sel.appendChild(op);
    });
    sel.addEventListener("change", function () { onChange(sel.value); });
    d.appendChild(lab); d.appendChild(sel);
    return d;
  }

  function paintMods() {
    var host = document.getElementById("mods");
    host.innerHTML = "";
    MODS.forEach(function (m) {
      var d = document.createElement("div");
      d.className = "ctl";
      var lab = document.createElement("label");
      lab.innerHTML = T(m.label) + " <span class=\"val\">" + m.fmt(state[m.key]) + "</span>";
      var inp = document.createElement("input");
      inp.type = "range";
      inp.min = m.min; inp.max = m.max; inp.step = m.step; inp.value = state[m.key];
      inp.addEventListener("input", function () {
        state[m.key] = parseFloat(inp.value);
        lab.querySelector(".val").textContent = m.fmt(state[m.key]);
        if (m.key === "master") AU.setMaster(state.master);
        if (m.key === "bpm" || m.key === "swing") paintSeq();
        else recomputeAll();
      });
      d.appendChild(lab);
      d.appendChild(inp);
      host.appendChild(d);
    });

    host.appendChild(selectCtl(T("rootNote"), rootOptions(), state.root, function (v) {
      state.root = parseInt(v, 10);
      recomputeAll();
    }));

    var scales = Object.keys(EM.SCALES).map(function (k) { return [k, EM.SCALES[k].name]; });
    host.appendChild(selectCtl(T("scale"), scales, state.scale, function (v) {
      state.scale = v;
      recomputeAll();
    }));

    host.appendChild(selectCtl(T("bed"), [["", "off"], ["rain", "rain"], ["wind", "wind"], ["fire", "fire"],
      ["vinyl", "vinyl"], ["ocean", "ocean"], ["stream", "stream"], ["hum", "hum"]], state.bed || "", function (v) {
      state.bed = v || null;
      saveSoon();
    }));

    var mhint = document.createElement("div");
    mhint.className = "bhint";
    mhint.textContent = "Tempo is how fast the loop plays. Root note is the pitch everything is measured from. Scale picks the notes the equation is allowed to land on. Clip stops a value running away (it is what holds tan(x) at the top).";
    host.appendChild(mhint);
  }

  /* --------------------------------------------------------- library */

  function applyPreset(p) {
    var tr = state.tracks[state.sel];
    tr.expr = p.expr;
    tr.map = p.map || "pitch";
    tr.contour = p.contour || "real";
    tr.from = p.from === undefined ? 0 : p.from;
    tr.to = p.to === undefined ? 6.2832 : p.to;
    tr.steps = p.steps || 32;
    tr.mode = p.mode || "loop";
    tr.voice = p.voice || "sine";
    if (p.clip) { state.clamp = p.clip; paintMods(); }
    recompute(state.sel);
    paintTracks(); paintSeq(); drawRoll();
  }

  function paintLibrary() {
    var host = document.getElementById("library");
    host.innerHTML = "<h2>" + T("equations") + "</h2><div class=\"hint\">" + T("tapOne") + "</div>";
    var cats = [];
    PRESETS.forEach(function (p) { if (cats.indexOf(p.cat) < 0) cats.push(p.cat); });
    cats.forEach(function (cat) {
      var h = document.createElement("div");
      h.className = "cat";
      h.textContent = cat;
      host.appendChild(h);
      PRESETS.forEach(function (p) {
        if (p.cat !== cat) return;
        var btn = document.createElement("button");
        btn.className = "preset";
        btn.innerHTML = p.name + "<small>" + p.expr.replace(/</g, "&lt;") + "</small>";
        btn.addEventListener("click", function () { applyPreset(p); });
        host.appendChild(btn);
      });
    });
  }

  /* ---------------------------------------------------------- tracks */

  function opts(pairs, cur) {
    return pairs.map(function (o) {
      return "<option value=\"" + o[0] + "\"" + (o[0] === cur ? " selected" : "") + ">" + o[1] + "</option>";
    }).join("");
  }

  function paintTracks() {
    var host = document.getElementById("tracks");
    host.innerHTML = "";
    state.tracks.forEach(function (tr, ti) {
      var card = document.createElement("div");
      card.className = "track" + (ti === state.sel ? " sel" : "");

      var top = document.createElement("div");
      top.className = "top";
      var name = document.createElement("span");
      name.className = "name";
      name.textContent = tr.name;
      name.title = "select this track";
      name.addEventListener("click", function () { state.sel = ti; paintTracks(); drawRoll(); });
      top.appendChild(name);

      var onBtn = document.createElement("button");
      onBtn.className = "btn" + (tr.on ? " on" : "");
      onBtn.textContent = tr.on ? "on" : "off";
      onBtn.addEventListener("click", function () { tr.on = !tr.on; paintTracks(); paintSeq(); });
      top.appendChild(onBtn);

      var tag = document.createElement("span");
      tag.className = "tag";
      tag.textContent = tr.mode + " · " + (tr.map === "timbre" ? "timbre" : tr.contour);
      top.appendChild(tag);

      var fireBtn = document.createElement("button");
      fireBtn.className = "btn";
      fireBtn.textContent = "▶ fire once";
      fireBtn.title = "play this track once, right now";
      fireBtn.addEventListener("click", function () { AU.fireOnce(state, ti); });
      top.appendChild(fireBtn);

      card.appendChild(top);

      var eqwrap = document.createElement("div");
      eqwrap.className = "eqwrap";
      var hl = document.createElement("pre");
      hl.className = "hl";
      hl.setAttribute("aria-hidden", "true");
      var eq = document.createElement("input");
      eq.type = "text";
      eq.value = tr.expr;
      eq.spellcheck = false;
      eq.placeholder = "e.g. sin(x) or tan(x)";
      var deb = null;

      function syncHl() {
        hl.innerHTML = EM.highlight(eq.value) + "&nbsp;";
        hl.scrollLeft = eq.scrollLeft;
      }
      syncHl();

      eq.addEventListener("focus", function () { activeInput = eq; });
      eq.addEventListener("scroll", syncHl);
      eq.addEventListener("input", function () {
        tr.expr = eq.value;
        syncHl();
        if (deb) clearTimeout(deb);
        deb = setTimeout(function () {
          recompute(ti); paintSeq(); drawRoll();
          var e = card.querySelector(".err");
          if (e) { e.textContent = tr.err; e.style.display = tr.err ? "block" : "none"; }
        }, 250);
      });
      var ehint = document.createElement("div");
      ehint.className = "bhint";
      ehint.textContent = "Type an equation like sin(x) or tan(x); it becomes the notes. The maths keys button above helps.";
      card.appendChild(ehint);
      eqwrap.appendChild(hl);
      eqwrap.appendChild(eq);
      card.appendChild(eqwrap);

      var g2 = document.createElement("div");
      g2.className = "grid2";

      function addSel(label, pairs, value, onChange) {
        var d = document.createElement("div");
        d.className = "ctl";
        d.innerHTML = "<label>" + label + "</label><select>" + opts(pairs, value) + "</select>";
        d.querySelector("select").addEventListener("change", function (e) { onChange(e.target.value); });
        g2.appendChild(d);
      }

      addSel(T("map"), [["pitch", "pitch"], ["timbre", "timbre"]], tr.map, function (v) {
        tr.map = v; recompute(ti); paintTracks(); paintSeq(); drawRoll();
      });
      addSel(T("contour"), [["real", "real axis"], ["imag", "imaginary axis"], ["circle", "circle"], ["spiral", "spiral"], ["int", "integers n"], ["newton", "newton solve"], ["grad", "steepest descent"], ["sym", "symmetry"]], tr.contour, function (v) {
        tr.contour = v; recompute(ti); paintTracks(); paintSeq(); drawRoll();
      });
      addSel(T("voice"), [["sine", "sine"], ["saw", "saw"], ["square", "square"], ["triangle", "triangle"], ["fm", "fm"], ["pluck", "pluck"], ["timbre", "fourier wave"]], tr.voice, function (v) {
        tr.voice = v; paintTracks();
      });
      addSel(T("mode"), [["loop", "loop · 1 bar"], ["track", "track · 8 bars"], ["oneshot", "one shot"]], tr.mode, function (v) {
        tr.mode = v; paintTracks(); paintSeq();
      });
      addSel("Imaginary", [["off", "loudness"], ["pan", "stereo pan"]], tr.imagPan ? "pan" : "off", function (v) {
        tr.imagPan = v === "pan"; recompute(ti); paintTracks(); drawRoll(); saveSoon();
      });
      addSel("Dual", [["off", "off"], ["on", "other axis"]], tr.dual ? "on" : "off", function (v) {
        tr.dual = v === "on"; recompute(ti); paintTracks(); drawRoll(); saveSoon();
      });
      addSel(T("harmony"), [["on", "chord pad"], ["off", "off"]], tr.harm ? "on" : "off", function (v) {
        tr.harm = v === "on"; paintTracks(); drawRoll();
      });
      addSel(T("sections"), [["AB", "A + B"], ["A", "A only"], ["B", "B only"]], tr.sec, function (v) {
        tr.sec = v; paintTracks(); paintSeq();
      });
      addSel(T("filter"), [["", "off"], ["lowpass", "low pass"], ["highpass", "high pass"], ["bandpass", "band pass"]], tr.filter || "", function (v) {
        tr.filter = v || null; paintTracks(); saveSoon();
      });
      addSel(T("auto"), [["off", "off"], ["level", "level"], ["pan", "pan"], ["cutoff", "cutoff"]], tr.auto, function (v) {
        tr.auto = v;
        if (v === "level" && !tr.autoGain) tr.autoGain = new Array(BARS).fill(1);
        if (v === "pan" && !tr.autoPan) tr.autoPan = new Array(BARS).fill(0);
        if (v === "cutoff" && !tr.autoCut) tr.autoCut = new Array(BARS).fill(tr.cutoff || 1200);
        if (v === "off") { tr.autoGain = null; tr.autoPan = null; tr.autoCut = null; }
        paintTracks(); drawLane(); saveSoon();
      });

      [["from", "from", 0.01], ["to", "to", 0.01], ["steps", "steps", 1]].forEach(function (spec) {
        var key = spec[0];
        var d = document.createElement("div");
        d.className = "ctl";
        d.innerHTML = "<label>" + T(spec[1]) + "</label><input type=\"number\" value=\"" + tr[key] + "\" step=\"" + spec[2] + "\">";
        d.querySelector("input").addEventListener("change", function (e) {
          var v = parseFloat(e.target.value);
          if (!isFinite(v)) return;
          tr[key] = key === "steps" ? EM.clamp(Math.round(v), 2, 64) : v;
          recompute(ti); paintSeq(); drawRoll();
        });
        g2.appendChild(d);
      });

      [["cutoff", "cutoff", 100, 12000, 50], ["gain", "gain", 0, 1, 0.05], ["pan", "pan", -1, 1, 0.05], ["prob", "prob", 0, 1, 0.05]].forEach(function (spec) {
        var key = spec[0];
        var d = document.createElement("div");
        d.className = "ctl";
        d.innerHTML = "<label>" + T(spec[1]) + " <span class=\"val\">" + (key === "cutoff" ? Math.round(tr[key]) + " Hz" : key === "prob" ? Math.round(tr[key] * 100) + "%" : tr[key].toFixed(2)) + "</span></label><input type=\"range\" min=\"" + spec[2] + "\" max=\"" + spec[3] + "\" step=\"" + spec[4] + "\" value=\"" + tr[key] + "\">";
        d.querySelector("input").addEventListener("input", function (e) {
          tr[key] = parseFloat(e.target.value);
          d.querySelector(".val").textContent = key === "cutoff" ? Math.round(tr[key]) + " Hz"
            : key === "prob" ? Math.round(tr[key] * 100) + "%" : tr[key].toFixed(2);
          saveSoon();
        });
        g2.appendChild(d);
      });

      card.appendChild(g2);

      var err = document.createElement("div");
      err.className = "err";
      err.style.display = tr.err ? "block" : "none";
      err.textContent = tr.err;
      card.appendChild(err);

      host.appendChild(card);
    });
  }

  /* -------------------------------------------------------- sequencer */

  function paintScenes() {
    var host = document.getElementById("scenes");
    if (!host) return;
    host.innerHTML = "";
    state.scenes.forEach(function (sc, i) {
      var btn = document.createElement("button");
      btn.className = "btn" + (i === state.scene ? " on" : "");
      btn.textContent = sc.name;
      btn.title = "load this scene";
      btn.addEventListener("click", function () {
        state.scene = i;
        state.grid = sc.grid.map(function (r) { return r.slice(); });
        paintSeq();
      });
      host.appendChild(btn);
    });
    var save = document.createElement("button");
    save.className = "btn";
    save.textContent = T("saveScene");
    save.title = "snapshot the grid as a new scene";
    save.addEventListener("click", function () {
      state.scenes.push({
        name: "Scene " + (state.scenes.length + 1),
        grid: state.grid.map(function (r) { return r.slice(); })
      });
      state.scene = state.scenes.length - 1;
      paintSeq();
    });
    host.appendChild(save);
  }

  function paintSeq() {
    var host = document.getElementById("seqGrid");
    host.innerHTML = "";
    var grid = document.createElement("div");
    grid.className = "seq";

    paintScenes();

    var corner = document.createElement("div");
    corner.className = "rname";
    corner.textContent = "track / bar";
    grid.appendChild(corner);
    for (var b = 0; b < BARS; b++) {
      var h = document.createElement("div");
      h.className = "h";
      h.innerHTML = String(b + 1) +
        (b === 0 ? ' <span style="color:var(--acc2)">A</span>' :
         b === BARS / 2 ? ' <span style="color:var(--acc2)">B</span>' : "");
      grid.appendChild(h);
    }

    state.tracks.forEach(function (tr, ti) {
      var nm = document.createElement("div");
      nm.className = "rname";
      nm.textContent = tr.name + " · " + tr.mode;
      nm.style.color = ti === state.sel ? "var(--acc)" : "";
      nm.addEventListener("click", function () { state.sel = ti; paintTracks(); paintSeq(); drawRoll(); });
      grid.appendChild(nm);

      for (var b2 = 0; b2 < BARS; b2++) {
        var c = document.createElement("div");
        c.className = "cell" + (state.grid[ti][b2] ? " on" : "") + (tr.mode === "track" && b2 > 0 ? " mute" : "");
        c.dataset.ti = ti;
        c.dataset.bi = b2;
        c.addEventListener("click", function (e) {
          var ti2 = +e.currentTarget.dataset.ti, bi = +e.currentTarget.dataset.bi;
          state.grid[ti2][bi] = !state.grid[ti2][bi];
          paintSeq();
        });
        grid.appendChild(c);
      }
    });

    host.appendChild(grid);
    saveSoon();
    document.getElementById("seqInfo").textContent =
      BARS + " bars · " + Math.round((60 / state.bpm) * 4 * BARS) + " s per loop";
  }

  var rollGeo = null;

  /* ------------------------------------------------------- function graph */

  /* The same samples the notes came from: the curve above, the quantised
     staircase below, both over the same steps. */
  function drawGraph() {
    var cv = document.getElementById("graph");
    if (!cv) return;
    var tr = state.tracks[state.sel];
    var dpr = window.devicePixelRatio || 1;
    var w = cv.clientWidth || 600, h = 104;
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    var ctx = cv.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = PAL.bg;
    ctx.fillRect(0, 0, w, h);

    if (!tr || !tr.seq || !tr.seq.vals || !tr.seq.vals.length) {
      ctx.fillStyle = PAL.dim;
      ctx.font = "11px ui-sans-serif,system-ui,sans-serif";
      ctx.fillText("no samples", 12, 24);
      return;
    }

    var vals = tr.seq.vals, notes = tr.seq.notes, n = vals.length;
    var padX = 10, bw = (w - padX * 2) / n;
    var top = 16, curveH = 34, base = h - 12, stepH = 32;

    ctx.strokeStyle = PAL.line;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padX, top + curveH / 2);
    ctx.lineTo(w - padX, top + curveH / 2);
    ctx.stroke();

    /* the sampled value, 0 at the bottom, 1 at the top */
    ctx.beginPath();
    var started = false;
    for (var i = 0; i < n; i++) {
      if (vals[i] === null || vals[i] === undefined) { started = false; continue; }
      var x = padX + (i + 0.5) * bw;
      var y = top + (1 - vals[i]) * curveH;
      if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = PAL.acc;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    for (var j = 0; j < n; j++) {
      if (vals[j] === null || vals[j] === undefined) continue;
      ctx.beginPath();
      ctx.arc(padX + (j + 0.5) * bw, top + (1 - vals[j]) * curveH, 1.5, 0, Math.PI * 2);
      ctx.fillStyle = PAL.acc;
      ctx.fill();
    }

    /* the scale degree each sample became */
    var degs = notes.filter(function (k) { return k.deg !== null && k.deg !== undefined; }).map(function (k) { return k.deg; });
    var lo = degs.length ? Math.min.apply(null, degs) : 0;
    var hi = degs.length ? Math.max.apply(null, degs) : 12;
    var span = (hi - lo) || 1;
    for (var m = 0; m < n; m++) {
      var nt = notes[m];
      if (!nt || nt.deg === null || nt.deg === undefined) continue;
      var gy = base - ((nt.deg - lo) / span) * stepH;
      ctx.fillStyle = "hsl(" + (165 + ((nt.deg - lo) / span) * 110) + " 70% 55%)";
      ctx.fillRect(padX + m * bw + 0.6, gy - 2, Math.max(1.5, bw - 1.2), 4);
    }

    ctx.fillStyle = PAL.dim;
    ctx.font = "9px ui-sans-serif,system-ui,sans-serif";
    ctx.fillText("sampled value", padX, 11);
    ctx.fillText("quantised degree", padX, base + 8);
  }

  /* -------------------------------------------------------- piano roll */

  function drawRoll() {
    drawGraph();
    drawStaff();
    drawLane();
    drawRollOnly(playheadAt());
  }

  /* Where the playhead sits in the roll, as a 0..1 fraction, or null when stopped. */
  function playheadAt() {
    if (!state.playing) return null;
    var p = AU.position(state);
    if (!p) return null;
    var tr = state.tracks[state.sel];
    if (tr && tr.mode === "track") return (p.bar + p.frac) / BARS;
    return p.frac;
  }

  function drawRollOnly(head) {
    var cv = document.getElementById("roll");
    var tr = state.tracks[state.sel];
    var dpr = window.devicePixelRatio || 1;
    var w = cv.clientWidth || 600, h = 132;
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    var ctx = cv.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = PAL.bg;
    ctx.fillRect(0, 0, w, h);

    if (!tr || !tr.seq || !tr.seq.notes.length) {
      ctx.fillStyle = PAL.dim;
      ctx.font = "12px ui-sans-serif,system-ui,sans-serif";
      ctx.fillText(tr && tr.err ? tr.err : "no notes", 12, 24);
      return;
    }
    var notes = tr.seq.notes;
    var n = notes.length;
    var degs = notes.filter(function (x) { return x.deg !== null && x.deg !== undefined; }).map(function (x) { return x.deg; });
    var alt = tr.seq2 && tr.seq2.notes ? tr.seq2.notes : null;
    if (alt) {
      degs = degs.concat(alt.filter(function (x) { return x.deg !== null && x.deg !== undefined; })
        .map(function (x) { return x.deg; }));
    }
    var lo = degs.length ? Math.min.apply(null, degs) : 0;
    var hi = degs.length ? Math.max.apply(null, degs) : 12;
    if (hi === lo) hi = lo + 1;
    var padX = 10;
    rollGeo = { padX: padX, bw: 0, n: n };
    var chords = (tr.harm && tr.harmony) ? tr.harmony : null;
    var top = chords ? 16 : 8;
    var bw = (w - padX * 2) / n;
    rollGeo.bw = bw;

    ctx.strokeStyle = PAL.line;
    ctx.lineWidth = 1;
    for (var k = 0; k <= 4; k++) {
      var x = padX + (w - padX * 2) * (k / 4);
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }

    /* the chord of each span, named where it starts */
    if (chords) {
      for (var c = 0; c < chords.length; c++) {
        var ch = chords[c];
        if (!ch) continue;
        var cx0 = padX + ch.start * bw;
        var cw = ch.span * bw;
        ctx.fillStyle = c % 2 ? "rgba(240,171,252,.06)" : "rgba(94,234,212,.05)";
        ctx.fillRect(cx0, 0, cw, 15);
        ctx.fillStyle = PAL.acc2;
        ctx.font = "9px ui-sans-serif,system-ui,sans-serif";
        var nm = AK.music.name(state.root + ch.root).replace(/-?\d+$/, "");
        ctx.fillText(nm + (ch.quality === "major" ? "" : ch.quality === "minor" ? "m" : "dim"), cx0 + 3, 11);
      }
    }

    /* the second voice, as ghost notes behind the first */
    if (alt) {
      for (var a2 = 0; a2 < alt.length; a2++) {
        var an = alt[a2];
        if (!an || an.deg === null || an.deg === undefined || !an.freq) continue;
        var ay = top + (1 - (an.deg - lo) / (hi - lo)) * (h - top - padX - 12);
        ctx.fillStyle = "rgba(240,171,252,.35)";
        ctx.fillRect(padX + a2 * bw + 0.6, ay, Math.max(1.5, bw - 1.2), 5);
      }
    }

    for (var i = 0; i < n; i++) {
      var nt = notes[i];
      if (nt.deg === null || nt.deg === undefined) continue;
      var y = top + (1 - (nt.deg - lo) / (hi - lo)) * (h - top - padX - 12);
      if (nt.muted) {
        ctx.strokeStyle = "rgba(139,152,176,.5)";
        ctx.lineWidth = 1;
        ctx.strokeRect(padX + i * bw + 0.6, y, Math.max(1.5, bw - 1.2), 6);
        continue;
      }
      if (nt.freq === null) continue;
      var bh = 6 + nt.amp * 10;
      var hue = 165 + ((nt.deg - lo) / (hi - lo)) * 110;
      ctx.fillStyle = "hsl(" + hue + " 70% " + (40 + nt.amp * 22) + "%)";
      var x0 = padX + i * bw + 0.6;
      var w0 = Math.max(1.5, bw - 1.2);
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x0, y, w0, bh, 2);
      else ctx.rect(x0, y, w0, bh);
      ctx.fill();
    }

    if (head !== null && head !== undefined) {
      var hx = padX + head * (w - padX * 2);
      ctx.strokeStyle = PAL.acc2;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(hx, 0);
      ctx.lineTo(hx, h);
      ctx.stroke();
    }

    ctx.fillStyle = PAL.dim;
    ctx.font = "10px ui-sans-serif,system-ui,sans-serif";
    cv.setAttribute("aria-label", "Piano roll of " + tr.name + ": " + n + " steps, " +
      AK.music.name(state.root).replace(/-?\d+$/, "") + " " + EM.SCALES[state.scale].name +
      (tr.harm && tr.harmony ? ", chords " + chordNames(tr).join(" ") : ""));

    ctx.fillText(
      tr.name + " · " + n + " steps · " +
      (tr.seq.timbre ? "fourier timbre" : (tr.seq.complexOut ? "complex → phase = pitch" : "value → pitch")) +
      " · " + AK.music.name(state.root).replace(/-?\d+$/, "") + " " + EM.SCALES[state.scale].name +
      (chords ? " · " + chords.filter(Boolean).length + " chords" : " · harmony off"),
      10, h - 6
    );
  }

  /* --------------------------------------------------------- staff view */

  /* The notes on a staff, laid out by audio-kit's notation module: it returns
     the diatonic step of each note, and this only draws what it returns. */
  function drawStaff() {
    var cv = document.getElementById("staff");
    if (!cv) return;
    var tr = state.tracks[state.sel];
    var dpr = window.devicePixelRatio || 1;
    var w = cv.clientWidth || 600, h = 118;
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    var ctx = cv.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = PAL.bg;
    ctx.fillRect(0, 0, w, h);

    cv.setAttribute("aria-label", "Staff notation of " + (tr ? tr.name : "") + ": " +
      (tr && tr.seq ? tr.seq.notes.length : 0) + " steps");

    var mid = h / 2;
    var gap = 8;

    ctx.strokeStyle = PAL.staff;
    ctx.lineWidth = 1;
    for (var l = -2; l <= 2; l++) {
      ctx.beginPath();
      ctx.moveTo(8, mid + l * gap);
      ctx.lineTo(w - 8, mid + l * gap);
      ctx.stroke();
    }

    var list = tr && tr.seq ? (tr.play || tr.seq.notes) : null;
    var names = [];
    if (list) {
      for (var i = 0; i < list.length; i++) {
        var n = list[i];
        if (!n || !n.freq || n.muted) continue;
        names.push(AK.music.name(midiOf(n.freq)));
      }
    }

    ctx.fillStyle = PAL.dim;
    ctx.font = "9px ui-sans-serif,system-ui,sans-serif";
    ctx.fillText("treble", 12, mid - gap * 2 - 6);

    if (!names.length) {
      ctx.fillText("no notes to write", 60, mid + 3);
      return;
    }

    var lay = AK.notation.layout(names, { clef: "treble", spacing: 1 });
    var padX = 46;
    var step = Math.max(6, (w - padX - 12) / lay.notes.length);

    for (var k = 0; k < lay.notes.length; k++) {
      var nn = lay.notes[k];
      var x = padX + k * step;
      var y = mid - nn.step * (gap / 2);

      /* ledger lines above and below the staff */
      ctx.strokeStyle = PAL.staff;
      if (nn.step > 5) {
        for (var up = 6; up <= nn.step; up += 2) {
          ctx.beginPath();
          ctx.moveTo(x - 7, mid - up * (gap / 2));
          ctx.lineTo(x + 7, mid - up * (gap / 2));
          ctx.stroke();
        }
      } else if (nn.step < -5) {
        for (var dn = -6; dn >= nn.step; dn -= 2) {
          ctx.beginPath();
          ctx.moveTo(x - 7, mid - dn * (gap / 2));
          ctx.lineTo(x + 7, mid - dn * (gap / 2));
          ctx.stroke();
        }
      }

      /* the note head */
      ctx.beginPath();
      ctx.ellipse(x, y, 4.2, 3, -0.3, 0, Math.PI * 2);
      ctx.fillStyle = PAL.acc;
      ctx.fill();

      /* its stem: up below the middle line, down above it */
      ctx.strokeStyle = PAL.acc;
      ctx.beginPath();
      if (nn.step < 0) {
        ctx.moveTo(x + 4, y);
        ctx.lineTo(x + 4, y - 22);
      } else {
        ctx.moveTo(x - 4, y);
        ctx.lineTo(x - 4, y + 22);
      }
      ctx.stroke();

      if (nn.accidental) {
        ctx.fillStyle = PAL.acc2;
        ctx.font = "11px ui-sans-serif,system-ui,sans-serif";
        ctx.fillText(nn.accidental === 1 ? "♯" : "♭", x - 12, y + 4);
      }
    }

    ctx.fillStyle = PAL.dim;
    ctx.font = "9px ui-sans-serif,system-ui,sans-serif";
    ctx.fillText(names.length + " notes · " + (tr ? tr.name : ""), 12, h - 5);
  }

  /* --------------------------------------------------------- automation */

  /* The cutoff lane is logarithmic: 100 Hz at the bottom, 12 kHz at the top,
     so the low end — where the filter is actually audible — gets the room. */
  function cutFrac(v) { return Math.log(Math.max(100, v) / 100) / Math.log(120); }

  /* One lane per selected track: the level or the pan of each of the eight
     bars. Click a column to set it. */
  function drawLane() {
    var cv = document.getElementById("lane");
    if (!cv) return;
    var tr = state.tracks[state.sel];
    var dpr = window.devicePixelRatio || 1;
    cv.setAttribute("aria-label", "Automation lane: " +
      (tr && tr.auto && tr.auto !== "off" ? tr.auto + " per bar" : "off"));

    var w = cv.clientWidth || 600, h = 62;
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    var ctx = cv.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = PAL.bg;
    ctx.fillRect(0, 0, w, h);

    var arr = !tr ? null : tr.auto === "level" ? tr.autoGain : tr.auto === "pan" ? tr.autoPan : tr.auto === "cutoff" ? tr.autoCut : null;
    ctx.font = "9px ui-sans-serif,system-ui,sans-serif";
    if (!arr) {
      ctx.fillStyle = PAL.dim;
      ctx.fillText("automation off — set Auto to level or pan on a track", 10, 34);
      return;
    }

    var pad = 8, top = 12, bot = h - 8;
    var bw = (w - pad * 2) / BARS;
    var mid = tr.auto === "pan" ? (top + bot) / 2 : bot;

    ctx.strokeStyle = PAL.line;
    ctx.beginPath();
    ctx.moveTo(pad, mid);
    ctx.lineTo(w - pad, mid);
    ctx.stroke();

    for (var b = 0; b < BARS; b++) {
      var v = arr[b];
      var y0, y1;
      if (tr.auto === "level") {
        y0 = bot - v * (bot - top);
        y1 = bot;
      } else if (tr.auto === "cutoff") {
        y0 = bot - cutFrac(v) * (bot - top);
        y1 = bot;
      } else {
        y0 = mid - v * (mid - top);
        y1 = mid;
      }
      ctx.fillStyle = b % 4 === 3 ? "rgba(240,171,252,.5)" : "rgba(94,234,212,.55)";
      var x = pad + b * bw + 2;
      ctx.fillRect(x, Math.min(y0, y1), Math.max(3, bw - 4), Math.abs(y1 - y0) || 1);
      ctx.fillStyle = PAL.dim;
      ctx.fillText(String(b + 1), x + 1, 10);
    }
    ctx.fillStyle = PAL.dim;
    ctx.fillText(tr.auto === "level" ? "level per bar" : tr.auto === "cutoff" ? "cutoff per bar (100 Hz – 12 kHz)" : "pan per bar", pad, h - 1);
  }

  /* --------------------------------------------------------- transport */

  var rafId = 0;

  function play() {
    AU.ensure();
    AU.setMaster(state.master);
    state.playing = true;
    AU.start(function () { return state; });
    document.getElementById("playBtn").classList.add("on");
    rafId = requestAnimationFrame(drawPlayhead);
  }

  function stop() {
    state.playing = false;
    AU.stop();
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    document.getElementById("playBtn").classList.remove("on");
    document.getElementById("pos").textContent = "stopped";
    paintSeq();
  }

  function drawPlayhead() {
    if (!state.playing) return;
    var p = AU.position(state);
    if (p) {
      var cells = document.querySelectorAll(".cell");
      for (var i = 0; i < cells.length; i++) {
        cells[i].classList.toggle("cur", +cells[i].dataset.bi === p.bar);
      }
      document.getElementById("pos").textContent = "bar " + (p.bar + 1) + " · beat " + p.beat;
      drawRollOnly(playheadAt());
    }
    rafId = requestAnimationFrame(drawPlayhead);
  }

  /* ---------------------------------------------------- maths keyboard */

  var KEYS = [
    ["7", "7"], ["8", "8"], ["9", "9"], ["÷", "/"], ["×", "*"], ["π", "pi"], ["^", "^"],
    ["4", "4"], ["5", "5"], ["6", "6"], ["+", "+"], ["−", "-"], ["(", "("], [")", ")"],
    ["1", "1"], ["2", "2"], ["3", "3"], ["x", "x"], ["n", "n"], ["e", "e"], ["i", "i"],
    ["0", "0"], [".", "."], ["sin(", "sin("], ["cos(", "cos("], ["tan(", "tan("],
    ["√", "sqrt("], ["exp(", "exp("], ["log(", "log("], ["abs(", "abs("]
  ];

  var activeInput = null;

  /* One tap inserts at the caret of the equation field last touched. */
  function insertAt(text) {
    var el = activeInput || document.querySelector("#tracks input[type=text]");
    if (!el) return;
    el.focus();
    var a = el.selectionStart == null ? el.value.length : el.selectionStart;
    var b = el.selectionEnd == null ? a : el.selectionEnd;
    el.value = el.value.slice(0, a) + text + el.value.slice(b);
    var pos = a + text.length;
    try { el.setSelectionRange(pos, pos); } catch (err) { /* ignore */ }
    el.dispatchEvent(new Event("input", { bubbles: true }));
  }

  function buildKeyboard() {
    var host = document.getElementById("keys");
    if (!host) return;
    KEYS.forEach(function (k) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = k[0];
      btn.title = "insert " + k[1];
      btn.addEventListener("click", function () { insertAt(k[1]); });
      host.appendChild(btn);
    });
  }

  function buildIntroChips() {
    var host = document.getElementById("introChips");
    if (!host) return;
    ["Sine wave", "Tangent", "Fourier · sawtooth", "Hydrogen levels"].forEach(function (name) {
      var p = null;
      for (var i = 0; i < PRESETS.length; i++) if (PRESETS[i].name === name) p = PRESETS[i];
      if (!p) return;
      var btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = "try " + p.name;
      btn.addEventListener("click", function () { applyPreset(p); });
      host.appendChild(btn);
    });
  }

  /* --------------------------------------------------------- ear training */

  var deck = {};
  var quiz = null;
  var asked = 0, right = 0;

  function presetByName(name) {
    for (var i = 0; i < PRESETS.length; i++) if (PRESETS[i].name === name) return PRESETS[i];
    return null;
  }

  function cardFor(name) {
    if (!deck[name]) deck[name] = window.Srs.newCard({ id: name, front: name });
    return deck[name];
  }

  /* Play one preset once, on a track of its own, without touching the arrangement. */
  function playPresetOnce(p) {
    var ctx = AU.ensure();
    var tr = {
      expr: p.expr, map: p.map || "pitch", contour: p.contour || "real",
      from: p.from === undefined ? 0 : p.from, to: p.to === undefined ? 6.2832 : p.to,
      steps: p.steps || 32, loops: 1, voice: p.voice || "sine",
      gain: 0.85, pan: 0, wave: null, waveId: -1, seqId: 1
    };
    tr.seq = EM.buildSeq(tr, {
      baseHz: baseHz(), scale: state.scale, octaves: state.octaves, clamp: p.clip || state.clamp
    });
    var bar = (60 / state.bpm) * 4;
    var notes = tr.seq.notes;
    var sd = bar / notes.length;
    var t0 = ctx.currentTime + 0.12;
    for (var i = 0; i < notes.length; i++) AU.note(tr, notes[i], t0 + i * sd, sd * 0.9);
  }

  function renderQuiz() {
    var host = document.getElementById("trainOpts");
    host.innerHTML = "";
    quiz.options.forEach(function (name) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = name;
      btn.addEventListener("click", function () { answer(name, btn); });
      host.appendChild(btn);
    });
    document.getElementById("trainQ").textContent = T("whichEquation");
    document.getElementById("trainScore").textContent = right + " " + T("right") + " " + asked + " " + T("rightWord");
  }

  function answer(name, btn) {
    if (!quiz || quiz.done) return;
    quiz.done = true;
    asked++;
    var ok = name === quiz.name;
    if (ok) right++;
    var card = cardFor(quiz.name);
    deck[quiz.name] = window.Srs.review(card, ok ? 4 : 1, Date.now());
    saveSoon();
    btn.classList.add(ok ? "right" : "wrong");
    document.getElementById("trainQ").textContent = ok
      ? "Yes — " + quiz.name
      : "It was " + quiz.name;
    document.getElementById("trainScore").textContent = right + " " + T("right") + " " + asked + " " + T("rightWord");
    setTimeout(nextQuestion, 1400);
  }

  function nextQuestion() {
    if (document.getElementById("train").hidden) return;
    var names = PRESETS.map(function (p) { return p.name; });
    var due = names.filter(function (n) { return window.Srs.isDue(cardFor(n), Date.now()); });
    var pool = due.length ? due : names;
    var pick = pool[Math.floor(Math.random() * pool.length)];

    var others = names.filter(function (n) { return n !== pick; });
    var opts = [pick];
    while (opts.length < 4 && others.length) {
      opts.push(others.splice(Math.floor(Math.random() * others.length), 1)[0]);
    }
    opts.sort(function () { return Math.random() - 0.5; });

    quiz = { name: pick, options: opts, done: false };
    renderQuiz();
    playPresetOnce(presetByName(pick));
  }

  /* -------------------------------------------------------- print sheet */

  function escHtml(t) {
    return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function chordNames(tr) {
    var out = [];
    if (!tr.harmony) return out;
    for (var i = 0; i < tr.harmony.length; i++) {
      var c = tr.harmony[i];
      if (!c) continue;
      var nm = AK.music.name(state.root + c.root).replace(/-?\d+$/, "");
      out.push(nm + (c.quality === "major" ? "" : c.quality === "minor" ? "m" : "dim"));
    }
    return out;
  }

  function buildSheet() {
    var host = document.getElementById("sheet");
    if (!host) return;
    var html = "<h1>Equastic sheet</h1>";
    html += "<p class='meta'>" + state.bpm + " bpm · root " + AK.music.name(state.root) +
            " · " + EM.SCALES[state.scale].name + " · " + state.octaves + " octaves · " + BARS + " bars" +
            (state.bed ? " · bed: " + state.bed : "") +
            (state.humanise ? " · humanise " + Math.round(state.humanise * 100) + "%" : "") + "</p>";
    state.tracks.forEach(function (tr) {
      html += "<div class='shtrack'><h2>" + escHtml(tr.name) + " — <code>" + escHtml(tr.expr) + "</code></h2>";
      html += "<p class='meta'>" + tr.mode + " · " + (tr.seq ? tr.seq.notes.length : 0) + " steps · " +
              (tr.map === "timbre" ? "Fourier timbre" : tr.contour + " contour") +
              (tr.dual ? " · dual voice" : "") +
              (tr.filter ? " · " + tr.filter + " " + Math.round(tr.cutoff) + " Hz" : "") +
              (tr.sec !== "AB" ? " · section " + tr.sec : "") +
              (tr.on ? "" : " · off") +
              (tr.harm ? " · chords: " + (chordNames(tr).join(" ") || "none") : "") + "</p></div>";
    });
    host.innerHTML = html;
  }

  function printSheet() {
    buildSheet();
    window.print();
  }

  /* ------------------------------------------------------------ export */

  function midiOf(freq) { return Math.round(69 + 12 * Math.log2(freq / 440)); }

  /* The notes one track contributes to the MIDI file, over the whole loop. */
  function midiEvents(tr, ti) {
    var bar = (60 / state.bpm) * 4;
    var out = [];
    if (!tr.on || !tr.seq) return out;
    var list = tr.play || tr.seq.notes;
    var loop = bar * BARS;

    for (var b = 0; b < BARS; b++) {
      if (tr.mode === "loop") {
        if (!EM.inSection(tr.sec, b, BARS) || !state.grid[ti][b]) continue;
        var sd = bar / list.length;
        var gm = EM.autoAt(tr.autoGain, b, 1);
        for (var i = 0; i < list.length; i++) {
          var n = list[i];
          if (!n || !n.freq) continue;
          if (!EM.keepStep(b, i, tr.prob, ti)) continue;
          out.push({ t: b * bar + i * sd, dur: sd * 0.9, midi: midiOf(n.freq), vel: n.amp * gm });
        }
        if (tr.harm && tr.harmony) {
          for (var c = 0; c < tr.harmony.length; c++) {
            var ch = tr.harmony[c];
            if (!ch) continue;
            var midis = AK.music.chord(state.root + ch.root, ch.quality);
            for (var m = 0; m < midis.length; m++) {
              out.push({ t: b * bar + ch.start * sd, dur: ch.span * sd, midi: midis[m], vel: 0.3 * gm });
            }
            out.push({ t: b * bar + ch.start * sd, dur: ch.span * sd, midi: state.root + ch.bass, vel: 0.45 * gm });
          }
        }
      } else if (tr.mode === "track" && b === 0 && state.grid[ti][0]) {
        var s2 = loop / list.length;
        for (var j = 0; j < list.length; j++) {
          var n2 = list[j];
          if (!n2 || !n2.freq) continue;
          out.push({ t: j * s2, dur: s2 * 0.95, midi: midiOf(n2.freq), vel: n2.amp });
        }
      }
    }
    return out;
  }

  function exportMidi() {
    var tracks = state.tracks.map(function (tr, ti) {
      return { name: tr.name, notes: midiEvents(tr, ti) };
    });
    var bytes = EX.midiFile({ bpm: state.bpm, tracks: tracks });
    window.Export.blob("equastic-loop.mid", bytes, "audio/midi");
  }

  function exportWav() {
    var btn = document.getElementById("wavBtn");
    if (!window.Export || !EX) return;
    btn.disabled = true;
    btn.textContent = "Rendering…";
    AU.renderLoop(state, BARS).then(function (buf) {
      var wav = EX.encodeWav([buf.getChannelData(0), buf.getChannelData(1)], buf.sampleRate);
      window.Export.blob("equastic-loop.wav", wav, "audio/wav");
      btn.disabled = false;
      btn.textContent = "Export WAV";
    }).catch(function (err) {
      btn.disabled = false;
      btn.textContent = "Export WAV";
      alert("Could not render the WAV: " + (err && err.message ? err.message : err));
    });
  }


  /* ------------------------------------------------------------- patch */

  function snapshot() {
    return {
      version: 1,
      bpm: state.bpm, root: state.root, scale: state.scale, octaves: state.octaves,
      clamp: state.clamp, swing: state.swing, master: state.master, chordEvery: state.chordEvery,
      bed: state.bed, humanise: state.humanise,
      grid: state.grid, scenes: state.scenes, scene: state.scene,
      tracks: state.tracks.map(function (tr) {
        return {
          name: tr.name, expr: tr.expr, map: tr.map, contour: tr.contour, from: tr.from, to: tr.to,
          steps: tr.steps, mode: tr.mode, voice: tr.voice, gain: tr.gain, pan: tr.pan,
          harm: tr.harm, dual: tr.dual, imagPan: tr.imagPan, prob: tr.prob, filter: tr.filter, cutoff: tr.cutoff,
          sec: tr.sec, auto: tr.auto, autoGain: tr.autoGain, autoPan: tr.autoPan, autoCut: tr.autoCut,
          mask: tr.mask, on: tr.on
        };
      })
    };
  }

  function applyPatch(raw) {
    var p = EM.normalisePatch(raw);
    state.bpm = p.bpm; state.root = p.root; state.scale = p.scale; state.octaves = p.octaves;
    state.clamp = p.clamp; state.swing = p.swing; state.master = p.master;
    state.chordEvery = p.chordEvery;
    state.bed = p.bed;
    state.humanise = p.humanise;
    state.grid = p.grid;
    state.scenes = p.scenes.length ? p.scenes : [{ name: "Scene 1", grid: p.grid.map(function (r) { return r.slice(); }) }];
    state.scene = p.scene;
    state.tracks = p.tracks.map(function (t) {
      var tr = makeTrack({ expr: t.expr }, t.name);
      for (var k in t) if (k !== "name") tr[k] = t[k];
      tr.seq = null; tr.err = ""; tr.seqId = 0; tr.wave = null; tr.waveId = -1;
      return tr;
    });
    recomputeAll();
    paintMods();
    paintTracks();
    paintSeq();
    drawRoll();
  }

  function savePatch() {
    window.Export.json("equastic-patch.json", snapshot());
  }

  function loadPatchFile(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        applyPatch(JSON.parse(String(reader.result)));
      } catch (err) {
        alert("That file is not an Equastic patch: " + (err && err.message ? err.message : err));
      }
    };
    reader.onerror = function () { alert("Could not read that file."); };
    reader.readAsText(file);
  }

  /* One WAV per track, zipped, so the mix can be finished somewhere else. */
  function exportStems() {
    var btn = document.getElementById("stemsBtn");
    btn.disabled = true;
    btn.textContent = "Rendering…";
    var files = [];
    var chain = Promise.resolve();
    state.tracks.forEach(function (tr, i) {
      chain = chain.then(function () {
        return AU.renderLoop(state, BARS, i).then(function (buf) {
          files.push({
            name: "track-" + (i + 1) + ".wav",
            data: EX.encodeWav([buf.getChannelData(0), buf.getChannelData(1)], buf.sampleRate)
          });
        });
      });
    });
    chain.then(function () {
      window.Export.saveZip("equastic-stems.zip", files);
      btn.disabled = false;
      btn.textContent = "Stems";
    }).catch(function (err) {
      btn.disabled = false;
      btn.textContent = "Stems";
      alert("Could not render the stems: " + (err && err.message ? err.message : err));
    });
  }

  /* ------------------------------------------------------------ language */

  function applyStatic() {
    var els = document.querySelectorAll("[data-i18n]");
    for (var i = 0; i < els.length; i++) {
      els[i].textContent = T(els[i].getAttribute("data-i18n"));
    }
  }

  function buildLangSel() {
    var sel = document.getElementById("langSel");
    if (!sel || !ST) return;
    ST.langs.forEach(function (code) {
      var o = document.createElement("option");
      o.value = code;
      o.textContent = ST.names[code];
      if (code === ST.current()) o.selected = true;
      sel.appendChild(o);
    });
    sel.addEventListener("change", function () {
      ST.setLang(sel.value);
      applyStatic();
      paintMods();
      paintLibrary();
      paintTracks();
      paintSeq();
      drawRoll();
    });
  }

  /* ------------------------------------------------------------ storage */

  var STORE = (window.Loom && window.Loom.storage) ? window.Loom.storage : null;
  var saveTimer = null;

  function saveNow() {
    historyRecord();
    if (!STORE) return;
    STORE.set("patch", snapshot());
    STORE.set("deck", deck);
  }

  function saveSoon() {
    if (!STORE) return;
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 400);
  }

  /* What was on the desk last time: the arrangement and the ear-training deck. */
  function restore() {
    if (!STORE) return false;
    try {
      var d = STORE.get("deck");
      if (d && typeof d === "object") deck = d;
      var p = STORE.get("patch");
      if (p && typeof p === "object") { applyPatch(p); return true; }
    } catch (e) { /* a bad save is ignored, not fatal */ }
    return false;
  }

  /* --------------------------------------------------------------- theme */

  var THEMES = {
    dark:  { bg: "#0e1420", line: "#1c2537", staff: "#2a3650", acc: "#5eead4", acc2: "#f0abfc", dim: "#8b98b0" },
    light: { bg: "#f8fafc", line: "#dbe3ee", staff: "#b6c2d2", acc: "#0d9488", acc2: "#a21caf", dim: "#5b6b80" }
  };
  var PAL = THEMES.dark;
  var themeName = "dark";

  function setTheme(name) {
    themeName = THEMES[name] ? name : "dark";
    PAL = THEMES[themeName];
    document.documentElement.setAttribute("data-theme", themeName);
    var btn = document.getElementById("themeBtn");
    if (btn) btn.textContent = themeName === "dark" ? "Light theme" : "Dark theme";
    if (STORE) STORE.set("theme", themeName);
    drawRoll();
  }

  /* ---------------------------------------------------------- shortcuts */

  function setBpm(v) {
    state.bpm = EM.clamp(Math.round(v), 40, 200);
    paintMods();
    paintSeq();
    saveSoon();
  }

  document.addEventListener("keydown", function (e) {
    var t = e.target;
    if (t && (t.tagName === "INPUT" || t.tagName === "SELECT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
    if ((e.ctrlKey || e.metaKey) && !e.altKey) {
      var k = (e.key || "").toLowerCase();
      if (k === "z") { e.preventDefault(); if (e.shiftKey) redo(); else undo(); }
      else if (k === "y") { e.preventDefault(); redo(); }
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var act = EM.keyAction(e.key);
    if (!act) return;
    if (act === "toggle") {
      e.preventDefault();
      if (state.playing) stop(); else play();
    } else if (act.indexOf("track") === 0) {
      state.sel = parseInt(act.slice(5), 10) - 1;
      paintTracks(); paintSeq(); drawRoll();
    } else if (act === "faster") {
      setBpm(state.bpm + 2);
    } else if (act === "slower") {
      setBpm(state.bpm - 2);
    }
  });

  /* ----------------------------------------------------------- link */

  /* A link is the patch: the same JSON, base64url in the fragment. */
  function shareLink() {
    var hash = "p=" + EM.encodePatch(snapshot());
    location.hash = hash;
    var url = location.href;
    var btn = document.getElementById("linkBtn");
    function done() {
      if (!btn) return;
      btn.textContent = "Copied";
      setTimeout(function () { btn.textContent = "Copy link"; }, 1500);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done, done);
    } else {
      done();
    }
    return url;
  }

  function patchFromHash() {
    var h = location.hash || "";
    if (h.indexOf("#p=") !== 0) return false;
    try {
      applyPatch(EM.decodePatch(h.slice(3)));
      /* the link has been read: drop it, or a reload would put the shared
         arrangement back over whatever the reader changes next */
      if (history.replaceState) history.replaceState(null, "", location.pathname + location.search);
      return true;
    } catch (e) {
      return false;
    }
  }

  /* ------------------------------------------------------------ history */

  var HIST = { past: [], future: [], current: null };

  function histButtons() {
    var u = document.getElementById("undoBtn"), r = document.getElementById("redoBtn");
    if (u) u.disabled = !HIST.past.length;
    if (r) r.disabled = !HIST.future.length;
  }

  /* One entry per settled change: the debounced save is the moment a change
     has stopped moving, so a burst of typing is one undo step. */
  function historyRecord() {
    var cur = JSON.stringify(snapshot());
    if (cur === HIST.current) return;
    if (HIST.current) {
      HIST.past.push(HIST.current);
      if (HIST.past.length > 60) HIST.past.shift();
    }
    HIST.future.length = 0;
    HIST.current = cur;
    histButtons();
  }

  function undo() {
    if (!HIST.past.length) return;
    HIST.future.push(HIST.current);
    HIST.current = HIST.past.pop();
    applyPatch(JSON.parse(HIST.current));
    histButtons();
    saveSoon();
  }

  function redo() {
    if (!HIST.future.length) return;
    HIST.past.push(HIST.current);
    HIST.current = HIST.future.pop();
    applyPatch(JSON.parse(HIST.current));
    histButtons();
    saveSoon();
  }

  /* -------------------------------------------------------------- boot */

  document.getElementById("stamp").textContent =
    "Build 29/12/2026 · v" + (window.EQUASTIC_VERSION || "1.19.3") + " · audio-kit " + AK.version;
  document.getElementById("roll").addEventListener("click", function (e) {
    var tr = state.tracks[state.sel];
    if (!tr || !tr.seq || !rollGeo || !rollGeo.bw) return;
    var x = e.clientX - e.currentTarget.getBoundingClientRect().left;
    var i = Math.floor((x - rollGeo.padX) / rollGeo.bw);
    if (i < 0 || i >= rollGeo.n) return;
    if (!tr.mask) {
      tr.mask = [];
      for (var k = 0; k < rollGeo.n; k++) tr.mask.push(1);
    }
    tr.mask[i] = tr.mask[i] ? 0 : 1;
    tr.play = EM.maskNotes(tr.seq.notes, tr.mask);
    saveSoon();
    drawRoll();
  });
  document.getElementById("lane").addEventListener("click", function (e) {
    var tr = state.tracks[state.sel];
    if (!tr) return;
    var arr = tr.auto === "level" ? tr.autoGain : tr.auto === "pan" ? tr.autoPan : tr.auto === "cutoff" ? tr.autoCut : null;
    if (!arr) return;
    var rect = e.currentTarget.getBoundingClientRect();
    var x = e.clientX - rect.left, y = e.clientY - rect.top;
    var pad = 8, top = 12, bot = 54;
    var b = Math.floor((x - pad) / ((rect.width - pad * 2) / BARS));
    if (b < 0 || b >= BARS) return;
    var f = (bot - y) / (bot - top);
    arr[b] = tr.auto === "level" ? EM.clamp(f, 0, 1)
      : tr.auto === "cutoff" ? EM.clamp(100 * Math.pow(120, EM.clamp(f, 0, 1)), 100, 12000)
      : EM.clamp((f - 0.5) * 2, -1, 1);
    saveSoon();
    drawLane();
  });
  document.getElementById("keysBtn").addEventListener("click", function () {
    var host = document.getElementById("keys");
    host.hidden = !host.hidden;
    this.classList.toggle("on", !host.hidden);
  });
  document.getElementById("beginnerBtn").addEventListener("click", function () {
    state.beginner = !state.beginner;
    document.body.classList.toggle("beginner", state.beginner);
    document.getElementById("intro").hidden = !state.beginner;
    this.classList.toggle("on", state.beginner);
  });
  document.getElementById("wavBtn").addEventListener("click", exportWav);
  document.getElementById("stemsBtn").addEventListener("click", exportStems);
  document.getElementById("trainBtn").addEventListener("click", function () {
    var panel = document.getElementById("train");
    panel.hidden = !panel.hidden;
    this.classList.toggle("on", !panel.hidden);
    if (!panel.hidden) nextQuestion();
  });
  document.getElementById("trainPlay").addEventListener("click", function () {
    if (quiz) playPresetOnce(presetByName(quiz.name));
  });
  document.getElementById("resetBtn").addEventListener("click", function () {
    if (!STORE) return;
    if (!confirm("Forget the saved arrangement and the ear-training cards?")) return;
    STORE.remove("patch");
    STORE.remove("deck");
    location.reload();
  });
  document.getElementById("themeBtn").addEventListener("click", function () {
    setTheme(themeName === "dark" ? "light" : "dark");
  });
  document.getElementById("printBtn").addEventListener("click", printSheet);
  document.getElementById("undoBtn").addEventListener("click", undo);
  document.getElementById("redoBtn").addEventListener("click", redo);
  document.getElementById("linkBtn").addEventListener("click", shareLink);
  document.getElementById("saveBtn").addEventListener("click", savePatch);
  document.getElementById("loadBtn").addEventListener("click", function () {
    document.getElementById("patchFile").click();
  });
  document.getElementById("patchFile").addEventListener("change", function (e) {
    loadPatchFile(e.target.files && e.target.files[0]);
    e.target.value = "";
  });
  document.getElementById("midiBtn").addEventListener("click", exportMidi);
  document.getElementById("playBtn").addEventListener("click", play);
  document.getElementById("stopBtn").addEventListener("click", stop);
  window.addEventListener("resize", function () { drawRoll(); });

  buildKeyboard();
  buildIntroChips();
  buildLangSel();
  applyStatic();
  restore();
  patchFromHash();
  setTheme(STORE ? (STORE.get("theme") || "dark") : "dark");
  paintMods();
  paintLibrary();
  recomputeAll();
  paintTracks();
  paintSeq();
  drawRoll();
  HIST.current = JSON.stringify(snapshot());
  histButtons();

  if ("serviceWorker" in navigator && /^https?:/.test(location.protocol)) {
    navigator.serviceWorker.register("sw.js").catch(function () { /* offline is a bonus */ });
  }
})();
