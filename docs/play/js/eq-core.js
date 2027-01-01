/* Equastic core — complex arithmetic, an expression parser, a contour sampler
 * and the value-to-pitch quantiser. No dependencies, no audio context: the
 * whole mapping from an equation to a list of notes is pure arithmetic, so it
 * runs in Node for the tests and in the browser for the app.
 *
 * PolyForm Noncommercial 1.0.0. (c) 2026 Dr Sohil Momin.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.EquasticCore = factory();
}(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  /* ---------------------------------------------------------- complex */

  function CX(re, im) { return { re: re, im: im || 0 }; }
  function cabs(a) { return Math.hypot(a.re, a.im); }
  function carg(a) { return Math.atan2(a.im, a.re); }
  function cAdd(a, b) { return CX(a.re + b.re, a.im + b.im); }
  function cSub(a, b) { return CX(a.re - b.re, a.im - b.im); }
  function cMul(a, b) { return CX(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re); }
  function cDiv(a, b) {
    var d = b.re * b.re + b.im * b.im;
    if (d === 0) return CX(NaN, NaN);
    return CX((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d);
  }
  function cExp(a) { var r = Math.exp(a.re); return CX(r * Math.cos(a.im), r * Math.sin(a.im)); }
  function cLog(a) { return CX(Math.log(cabs(a)), carg(a)); }
  function cSqrt(a) {
    if (a.im === 0 && a.re >= 0) return CX(Math.sqrt(a.re), 0);
    var r = Math.sqrt(cabs(a)), th = carg(a) / 2;
    return CX(r * Math.cos(th), r * Math.sin(th));
  }
  function cPow(a, b) {
    if (b.im === 0) {
      var e = b.re;
      if (Math.floor(e) === e && Math.abs(e) <= 64) {
        var neg = e < 0, n = Math.abs(e), r = CX(1, 0), base = a;
        while (n > 0) { if (n & 1) r = cMul(r, base); base = cMul(base, base); n >>= 1; }
        if (neg) {
          var d = cabs(r);
          if (d === 0) return CX(NaN, NaN);
          r = CX(r.re / (d * d), -r.im / (d * d));
        }
        return r;
      }
      if (a.im === 0 && a.re > 0) return CX(Math.pow(a.re, e), 0);
      if (a.im === 0 && a.re === 0) return CX(e === 0 ? 1 : 0, 0);
    }
    if (cabs(a) === 0) return CX(0, 0);
    return cExp(cMul(b, cLog(a)));
  }
  function cSin(a) { return CX(Math.sin(a.re) * Math.cosh(a.im), Math.cos(a.re) * Math.sinh(a.im)); }
  function cCos(a) { return CX(Math.cos(a.re) * Math.cosh(a.im), -Math.sin(a.re) * Math.sinh(a.im)); }
  function cTan(a) { return cDiv(cSin(a), cCos(a)); }
  var I = CX(0, 1);

  var FUNCS = {
    sin: 1, cos: 1, tan: 1, exp: 1, log: 1, ln: 1, sqrt: 1, abs: 1,
    asin: 1, acos: 1, atan: 1, sinh: 1, cosh: 1, tanh: 1,
    floor: 1, ceil: 1, round: 1, sign: 1
  };

  function applyFunc(name, a) {
    switch (name) {
      case 'sin': return cSin(a);
      case 'cos': return cCos(a);
      case 'tan': return cTan(a);
      case 'exp': return cExp(a);
      case 'log': case 'ln': return cLog(a);
      case 'sqrt': return cSqrt(a);
      case 'abs': return CX(cabs(a), 0);
      case 'asin':
        if (a.im === 0) return CX(Math.asin(a.re), 0);
        return cMul(CX(0, -1), cLog(cAdd(cMul(I, a), cSqrt(cSub(CX(1, 0), cMul(a, a))))));
      case 'acos':
        if (a.im === 0) return CX(Math.acos(a.re), 0);
        return cMul(CX(0, -1), cLog(cAdd(a, cMul(I, cSqrt(cSub(CX(1, 0), cMul(a, a)))))));
      case 'atan':
        if (a.im === 0) return CX(Math.atan(a.re), 0);
        return cMul(CX(0, 0.5), cLog(cDiv(cAdd(I, a), cSub(I, a))));
      case 'sinh': return CX(Math.sinh(a.re) * Math.cos(a.im), Math.cosh(a.re) * Math.sin(a.im));
      case 'cosh': return CX(Math.cosh(a.re) * Math.cos(a.im), Math.sinh(a.re) * Math.sin(a.im));
      case 'tanh': return cDiv(applyFunc('sinh', a), applyFunc('cosh', a));
      case 'floor': return CX(Math.floor(a.re), Math.floor(a.im));
      case 'ceil': return CX(Math.ceil(a.re), Math.ceil(a.im));
      case 'round': return CX(Math.round(a.re), Math.round(a.im));
      case 'sign': return CX(Math.sign(a.re), 0);
    }
    throw new Error('Unknown function ' + name);
  }

  /* ------------------------------------------------- tokeniser, parser */

  function tokenize(src) {
    var s = String(src)
      .replace(/[\u00d7\u00b7]/g, '*')
      .replace(/\u2212/g, '-')
      .replace(/\u03c0/g, 'pi')
      .replace(/\u00f7/g, '/')
      .replace(/\u221a/g, 'sqrt');
    var out = [], i = 0, n = s.length;
    while (i < n) {
      var c = s[i];
      if (c === ' ' || c === '\t' || c === '\n' || c === '\r') { i++; continue; }
      if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(s[i + 1] || ''))) {
        var j = i;
        while (j < n && /[0-9]/.test(s[j])) j++;
        if (s[j] === '.') { j++; while (j < n && /[0-9]/.test(s[j])) j++; }
        if ((s[j] === 'e' || s[j] === 'E') &&
            (/[0-9]/.test(s[j + 1] || '') || ((s[j + 1] === '+' || s[j + 1] === '-') && /[0-9]/.test(s[j + 2] || '')))) {
          j++;
          if (s[j] === '+' || s[j] === '-') j++;
          while (j < n && /[0-9]/.test(s[j])) j++;
        }
        out.push({ k: 'num', v: parseFloat(s.slice(i, j)) });
        i = j;
        continue;
      }
      if (/[a-zA-Z_]/.test(c)) {
        var j2 = i;
        while (j2 < n && /[a-zA-Z_0-9]/.test(s[j2])) j2++;
        out.push({ k: 'id', v: s.slice(i, j2).toLowerCase() });
        i = j2;
        continue;
      }
      if (c === '(') { out.push({ k: 'lp', v: '(' }); i++; continue; }
      if (c === ')') { out.push({ k: 'rp', v: ')' }); i++; continue; }
      if ('+-*/^'.indexOf(c) >= 0) { out.push({ k: 'op', v: c }); i++; continue; }
      throw new Error('Unexpected character "' + c + '"');
    }
    return out;
  }

  function parse(src) {
    var toks = tokenize(src);
    if (!toks.length) throw new Error('Empty equation');
    var p = 0;
    function peek() { return toks[p]; }
    function next() { return toks[p++]; }

    function parseExpr() {
      var a = parseTerm();
      for (;;) {
        var t = peek();
        if (t && t.k === 'op' && (t.v === '+' || t.v === '-')) {
          next();
          a = { t: 'bin', op: t.v, a: a, b: parseTerm() };
        } else break;
      }
      return a;
    }
    function parseTerm() {
      var a = parseUnary();
      for (;;) {
        var t = peek();
        if (!t) break;
        if (t.k === 'op' && (t.v === '*' || t.v === '/')) {
          next();
          a = { t: 'bin', op: t.v, a: a, b: parseUnary() };
        } else if (t.k === 'num' || t.k === 'id' || t.k === 'lp') {
          a = { t: 'bin', op: '*', a: a, b: parseUnary() };
        } else break;
      }
      return a;
    }
    function parseUnary() {
      var t = peek();
      if (t && t.k === 'op' && (t.v === '-' || t.v === '+')) {
        next();
        var a = parseUnary();
        return t.v === '-' ? { t: 'neg', a: a } : a;
      }
      return parsePow();
    }
    function parsePow() {
      var base = parsePrimary();
      var t = peek();
      if (t && t.k === 'op' && t.v === '^') {
        next();
        return { t: 'bin', op: '^', a: base, b: parseUnary() };
      }
      return base;
    }
    function parsePrimary() {
      var t = next();
      if (!t) throw new Error('Unexpected end of equation');
      if (t.k === 'num') return { t: 'num', v: t.v };
      if (t.k === 'id') {
        if (FUNCS[t.v]) {
          var nxt = peek();
          if (nxt && nxt.k === 'lp') {
            next();
            var arg = parseExpr();
            var cl = next();
            if (!cl || cl.k !== 'rp') throw new Error('Missing ) after ' + t.v);
            return { t: 'call', name: t.v, arg: arg };
          }
          throw new Error('Expected ( after ' + t.v);
        }
        return { t: 'var', name: t.v };
      }
      if (t.k === 'lp') {
        var e = parseExpr();
        var cl2 = next();
        if (!cl2 || cl2.k !== 'rp') throw new Error('Missing )');
        return e;
      }
      throw new Error('Unexpected "' + t.v + '"');
    }

    var ast = parseExpr();
    if (p < toks.length) throw new Error('Unexpected "' + toks[p].v + '"');
    return ast;
  }

  function evalNode(node, env) {
    switch (node.t) {
      case 'num': return CX(node.v, 0);
      case 'var': {
        var nm = node.name;
        if (nm === 'i') return I;
        if (nm === 'pi') return CX(Math.PI, 0);
        if (nm === 'tau') return CX(Math.PI * 2, 0);
        if (nm === 'e') return CX(Math.E, 0);
        if (Object.prototype.hasOwnProperty.call(env, nm)) return env[nm];
        throw new Error('Unknown name "' + nm + '"');
      }
      case 'neg': { var a = evalNode(node.a, env); return CX(-a.re, -a.im); }
      case 'bin': {
        var x = evalNode(node.a, env), y = evalNode(node.b, env);
        switch (node.op) {
          case '+': return cAdd(x, y);
          case '-': return cSub(x, y);
          case '*': return cMul(x, y);
          case '/': return cDiv(x, y);
          case '^': return cPow(x, y);
        }
        break;
      }
      case 'call': return applyFunc(node.name, evalNode(node.arg, env));
    }
    throw new Error('Bad expression node');
  }

  /* ------------------------------------------------------- music theory */

  /* Scale ids and degree sets are audio-kit's (AudioKit.music.scales): the app
     hands the same names to the kit for note names and frequencies, and the
     cross-check test proves the two tables agree semitone for semitone. */
  var SCALES = {
    major: { name: 'Major', deg: [0, 2, 4, 5, 7, 9, 11] },
    naturalMinor: { name: 'Natural minor', deg: [0, 2, 3, 5, 7, 8, 10] },
    harmonicMinor: { name: 'Harmonic minor', deg: [0, 2, 3, 5, 7, 8, 11] },
    melodicMinor: { name: 'Melodic minor', deg: [0, 2, 3, 5, 7, 9, 11] },
    dorian: { name: 'Dorian', deg: [0, 2, 3, 5, 7, 9, 10] },
    phrygian: { name: 'Phrygian', deg: [0, 1, 3, 5, 7, 8, 10] },
    lydian: { name: 'Lydian', deg: [0, 2, 4, 6, 7, 9, 11] },
    mixolydian: { name: 'Mixolydian', deg: [0, 2, 4, 5, 7, 9, 10] },
    majorPentatonic: { name: 'Major pentatonic', deg: [0, 2, 4, 7, 9] },
    minorPentatonic: { name: 'Minor pentatonic', deg: [0, 3, 5, 7, 10] },
    blues: { name: 'Blues', deg: [0, 3, 5, 6, 7, 10] },
    wholeTone: { name: 'Whole tone', deg: [0, 2, 4, 6, 8, 10] }
  };

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  /* A normalised value u in [0,1] to semitones above the root, inside `octaves`. */
  function quantise(u, scaleId, octaves) {
    var sc = SCALES[scaleId] || SCALES.majorPentatonic;
    var total = sc.deg.length * Math.max(1, octaves);
    var idx = Math.round(clamp(u, 0, 1) * (total - 1));
    var o = Math.floor(idx / sc.deg.length);
    var s = sc.deg[idx % sc.deg.length];
    return o * 12 + s;
  }

  /* ---------------------------------------------------------- contours */

  function contourPoints(kind, from, to, steps, loops) {
    var pts = [], n = Math.max(2, steps | 0);
    for (var k = 0; k < n; k++) {
      var u = k / (n - 1);
      if (kind === 'int') pts.push(CX(k + 1, 0));
      else if (kind === 'real') pts.push(CX(from + (to - from) * u, 0));
      else if (kind === 'imag') pts.push(CX(0, from + (to - from) * u));
      else if (kind === 'circle') {
        var th = 2 * Math.PI * (loops || 1) * u;
        pts.push(CX(from * Math.cos(th), from * Math.sin(th)));
      } else if (kind === 'spiral') {
        var th2 = 2 * Math.PI * (loops || 1) * u;
        var r = from + (to - from) * u;
        pts.push(CX(r * Math.cos(th2), r * Math.sin(th2)));
      }
    }
    return pts;
  }

  /* --------------------------------------------------- the solve contour */

  /* Newton's method as a path: z -> z - f(z)/f'(z), one step per note, with a
     numeric derivative. The start point is (from, to) in the complex plane. */
  function newtonPoints(ast, z0, steps) {
    var pts = [], z = z0, h = 1e-6, k;
    var dh = CX(2 * h, 0);
    for (k = 0; k < steps; k++) {
      pts.push(z);
      if (!isFinite(z.re) || !isFinite(z.im)) { z = CX(NaN, NaN); continue; }
      var env = function (zz) { return { x: zz, n: CX(k + 1, 0), t: CX(k + 1, 0) }; };
      var f = evalNode(ast, env(z));
      var f1 = evalNode(ast, env(cAdd(z, CX(h, 0))));
      var f2 = evalNode(ast, env(cSub(z, CX(h, 0))));
      var d = cDiv(cSub(f1, f2), dh);
      if (!isFinite(d.re) || !isFinite(d.im) || cabs(d) < 1e-14) { z = CX(NaN, NaN); continue; }
      z = cSub(z, cDiv(f, d));
    }
    return pts;
  }

  /* Steepest descent on the function itself: z -> z - eta * conj(f'(z)),
     the slope walked downhill. Unlike Newton this finds minima, not roots. */
  function gradientPoints(ast, z0, steps, eta) {
    var pts = [], z = z0, h = 1e-6, k;
    var dh = CX(2 * h, 0);
    eta = eta == null ? 0.1 : eta;
    for (k = 0; k < steps; k++) {
      pts.push(z);
      if (!isFinite(z.re) || !isFinite(z.im)) { z = CX(NaN, NaN); continue; }
      var env = function (zz) { return { x: zz, n: CX(k + 1, 0), t: CX(k + 1, 0) }; };
      var f1 = evalNode(ast, env(cAdd(z, CX(h, 0))));
      var f2 = evalNode(ast, env(cSub(z, CX(h, 0))));
      var d = cDiv(cSub(f1, f2), dh);
      if (!isFinite(d.re) || !isFinite(d.im)) { z = CX(NaN, NaN); continue; }
      z = CX(z.re - eta * d.re, z.im + eta * d.im);
    }
    return pts;
  }

  /* --------------------------------------------------------- symmetry */

  /* Even, odd or neither, decided from the function itself: f(-x) = f(x) is
     symmetric, f(-x) = -f(x) is a mirror about the middle. */
  function symmetry(ast) {
    var xs = [0.7, 1.3, 2.1, -0.9], i;
    var even = true, odd = true;
    for (i = 0; i < xs.length; i++) {
      var env = function (v) { return { x: CX(v, 0), n: CX(1, 0), t: CX(1, 0) }; };
      var a = evalNode(ast, env(xs[i]));
      var b = evalNode(ast, env(-xs[i]));
      if (!isFinite(a.re) || !isFinite(b.re)) continue;
      var tol = 1e-9 * (1 + cabs(a) + cabs(b));
      if (cabs(cSub(a, b)) > tol) even = false;
      if (cabs(cAdd(a, b)) > tol) odd = false;
    }
    return even ? "even" : odd ? "odd" : "none";
  }

  /* The symmetry contour: out and back. An even function comes home to the
     same notes (a palindrome), an odd one comes home mirrored. */
  function symmetryPoints(ast, from, to, steps) {
    var sym = symmetry(ast);
    var half = Math.max(2, Math.round((steps | 0) / 2));
    var pts = [], k, u;
    for (k = 0; k < half; k++) { u = k / (half - 1); pts.push(CX(from + (to - from) * u, 0)); }
    var start = sym === "odd" ? -to : to;
    var end = sym === "odd" ? -from : from;
    for (k = 0; k < half; k++) { u = k / (half - 1); pts.push(CX(start + (end - start) * u, 0)); }
    return pts;
  }

  /* ------------------------------------------------------- the mapping */

  /* Build the note sequence for one track.
     g = { baseHz, scale, octaves, clamp }  (baseHz is the root note's frequency)
     A track is { expr, map:'pitch'|'timbre', contour, from, to, steps, loops }. */
  function buildSeq(tr, g) {
    var ast = parse(tr.expr);

    if (tr.map === 'timbre') {
      var N = clamp(tr.steps | 0, 2, 64);
      var real = new Float32Array(N + 1), imag = new Float32Array(N + 1);
      var any = false;
      for (var n = 1; n <= N; n++) {
        var v = evalNode(ast, { x: CX(0, 0), n: CX(n, 0), t: CX(0, 0) });
        if (!isFinite(v.re) || !isFinite(v.im)) continue;
        real[n] = v.re; imag[n] = v.im;
        if (Math.abs(v.re) > 1e-9 || Math.abs(v.im) > 1e-9) any = true;
      }
      if (!any) throw new Error('Every partial came out zero');
      return {
        notes: [{ freq: g.baseHz, amp: 0.9, deg: 0, u: 0.5 }],
        partials: { real: real, imag: imag },
        timbre: true
      };
    }

    var pts = tr.contour === "newton"
      ? newtonPoints(ast, CX(tr.from, tr.to), Math.max(2, tr.steps | 0))
      : tr.contour === "grad"
        ? gradientPoints(ast, CX(tr.from, tr.to), Math.max(2, tr.steps | 0), 0.1)
        : tr.contour === "sym"
          ? symmetryPoints(ast, tr.from, tr.to, Math.max(4, tr.steps | 0))
          : contourPoints(tr.contour, tr.from, tr.to, tr.steps, tr.loops || 1);
    var lim = Math.max(0.01, g.clamp);
    var raw = [], k;
    for (k = 0; k < pts.length; k++) {
      raw.push(evalNode(ast, { x: pts[k], n: CX(k + 1, 0), t: CX(k + 1, 0) }));
    }
    var complexOut = false;
    for (k = 0; k < raw.length; k++) if (Math.abs(raw[k].im) > 1e-9) { complexOut = true; break; }

    // pass 1: soft-limit the values, then find the span they actually cover
    var vals = [], mn = Infinity, mx = -Infinity, absMax = 0;
    for (k = 0; k < raw.length; k++) {
      var vv = raw[k];
      if (!isFinite(vv.re) || !isFinite(vv.im)) { vals.push(null); continue; }
      if (complexOut) {
        var mm = cabs(vv);
        if (!isFinite(mm)) { vals.push(null); continue; }
        vals.push(mm);
        if (mm > absMax) absMax = mm;
      } else {
        var c = clamp(vv.re, -lim, lim);
        vals.push(c);
        if (c < mn) mn = c;
        if (c > mx) mx = c;
        if (Math.abs(c) > absMax) absMax = Math.abs(c);
      }
    }
    if (absMax === 0) absMax = 1;

    // the imaginary part, for the stereo mapping
    var imMax = 0;
    if (g.imagPan && complexOut) {
      for (k = 0; k < raw.length; k++) if (isFinite(raw[k].im) && Math.abs(raw[k].im) > imMax) imMax = Math.abs(raw[k].im);
      if (imMax === 0) imMax = 1;
    }

    // pass 2: map to the scale
    var notes = [];
    for (k = 0; k < raw.length; k++) {
      if (vals[k] === null) { notes.push({ freq: null, amp: 0, deg: null, u: null }); continue; }
      var u, amp;
      if (complexOut) {
        u = (carg(raw[k]) + Math.PI) / (2 * Math.PI);
        amp = clamp(vals[k] / absMax, 0.15, 1);
      } else {
        u = (mx - mn) < 1e-12 ? 0.5 : (vals[k] - mn) / (mx - mn);
        amp = clamp(Math.abs(vals[k]) / absMax, 0.15, 1);
      }
      var deg = quantise(u, g.scale, g.octaves);
      var freq = Math.min(8000, g.baseHz * Math.pow(2, deg / 12));
      var nt = { freq: freq, amp: amp, deg: deg, u: u };
      if (g.imagPan && complexOut) nt.pan = clamp(raw[k].im / imMax, -1, 1);
      notes.push(nt);
    }
    return { notes: notes, partials: null, timbre: false, complexOut: complexOut, vals: notes.map(function (n) { return n.u; }) };
  }

  /* ---------------------------------------------------------- harmony */

  /* A chord for every span of the tune, chosen from the same value stream
     that made the notes: the span's mean value picks the root, its shape
     picks the quality. Deterministic, so a patch is still a recording. */
  function harmony(notes, opts) {
    opts = opts || {};
    var every = Math.max(2, opts.every || 8);
    var scale = opts.scale || "majorPentatonic";
    var octaves = opts.octaves || 2;
    var out = [], s, k;

    for (s = 0; s < notes.length; s += every) {
      var seg = notes.slice(s, s + every);
      var vals = [];
      for (k = 0; k < seg.length; k++) if (seg[k] && seg[k].u !== null && seg[k].u !== undefined) vals.push(seg[k].u);
      if (!vals.length) { out.push(null); continue; }

      var sum = 0;
      for (k = 0; k < vals.length; k++) sum += vals[k];
      var mean = sum / vals.length;

      var changes = 0;
      for (k = 1; k < vals.length; k++) {
        if ((vals[k] - 0.5) * (vals[k - 1] - 0.5) < 0) changes++;
      }
      var rising = vals[vals.length - 1] > vals[0];
      var quality = changes >= 2 ? "dim" : (rising ? "major" : "minor");
      var root = quantise(mean, scale, octaves);

      out.push({
        start: s, span: seg.length, root: root, quality: quality,
        bass: root - 12, changes: changes
      });
    }
    return out;
  }

  /* ------------------------------------------------------- arrangement */

  /* The pattern editor: a mask over a generated sequence. A 0 mutes that step
     without touching the equation, and the sample is kept so the graph and the
     roll still show where the note would have been. */
  function maskNotes(notes, mask) {
    if (!mask) return notes.slice();
    return notes.map(function (n, i) {
      if (mask[i] !== 0) return n;
      return { freq: null, amp: 0, deg: n.deg, u: n.u, muted: true };
    });
  }

  /* The value of an automation lane at one bar, or the default when the lane
     is empty or short. */
  function autoAt(lane, bar, dflt) {
    if (!lane || lane[bar] === undefined || lane[bar] === null) return dflt;
    return lane[bar];
  }

  /* Two sections: the first half of the loop is A, the second half is B. */
  function inSection(sec, bar, bars) {
    var half = bars / 2;
    if (sec === "A") return bar < half;
    if (sec === "B") return bar >= half;
    return true;
  }

  /* -------------------------------------------------------- patch link */

  /* A patch in a URL fragment: JSON, UTF-8, base64url. Pure, so a link can be
     built and read back in a test without a browser. */
  function toBase64Url(str) {
    var bytes = unescape(encodeURIComponent(str));
    return btoa(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function fromBase64Url(s) {
    s = String(s).replace(/-/g, "+").replace(/_/g, "/");
    while (s.length % 4) s += "=";
    return decodeURIComponent(escape(atob(s)));
  }

  function encodePatch(patch) {
    return toBase64Url(JSON.stringify(patch));
  }

  function decodePatch(text) {
    return JSON.parse(fromBase64Url(text));
  }

  /* ------------------------------------------------------- probability */

  /* A deterministic coin for one step of one bar: the same (bar, step, salt)
     always gives the same answer, so a patch plays the same way every time and
     a WAV render matches what was heard. */
  function keepStep(bar, step, prob, salt) {
    if (prob == null || prob >= 1) return true;
    if (prob <= 0) return false;
    var x = Math.sin((bar + 1) * 12.9898 + (step + 1) * 78.233 + (salt || 0) * 37.719) * 43758.5453;
    return (x - Math.floor(x)) < prob;
  }

  /* --------------------------------------------------------- shortcuts */

  /* The keyboard, as a pure function of the key: the app decides what to do
     with the answer, and the tests can check the mapping without a DOM. */
  function keyAction(key) {
    if (key === " " || key === "Spacebar") return "toggle";
    if (key >= "1" && key <= "4") return "track" + key;
    if (key === "+" || key === "=") return "faster";
    if (key === "-" || key === "_") return "slower";
    return null;
  }

  /* ------------------------------------------------------------ patch */

  var BARS = 8;
  var TRACKS = 5;

  function num(v, dflt) { return (typeof v === "number" && isFinite(v)) ? v : dflt; }
  function bool(v, dflt) { return typeof v === "boolean" ? v : dflt; }
  function str(v, dflt) { return typeof v === "string" && v.length ? v : dflt; }
  function oneOf(v, list, dflt) { return list.indexOf(v) >= 0 ? v : dflt; }

  function cleanGrid(g) {
    var out = [], r, c;
    for (r = 0; r < TRACKS; r++) {
      var row = [];
      for (c = 0; c < BARS; c++) row.push(g && g[r] && typeof g[r][c] === "boolean" ? g[r][c] : true);
      out.push(row);
    }
    return out;
  }

  function cleanLane(arr, len, lo, hi, dflt) {
    if (!Array.isArray(arr)) return null;
    var out = [];
    for (var i = 0; i < len; i++) out.push(clamp(num(arr[i], dflt), lo, hi));
    return out;
  }

  /* A patch is plain JSON: the whole arrangement in one object. This keeps only
     the fields the app knows and fills every default, so an old or hand-edited
     file cannot break the page. */
  function normalisePatch(p) {
    if (!p || typeof p !== "object" || typeof p.tracks === "undefined") throw new Error("not an Equastic patch");

    var tracks = [];
    for (var i = 0; i < TRACKS; i++) {
      var t = (p.tracks && p.tracks[i]) || {};
      tracks.push({
        name: str(t.name, "Track " + (i + 1)),
        expr: str(t.expr, "sin(x)"),
        map: oneOf(t.map, ["pitch", "timbre"], "pitch"),
        contour: oneOf(t.contour, ["real", "imag", "circle", "spiral", "int", "newton", "grad", "sym"], "real"),
        from: num(t.from, 0),
        to: num(t.to, 6.2832),
        steps: clamp(Math.round(num(t.steps, 32)), 2, 64),
        mode: oneOf(t.mode, ["loop", "track", "oneshot"], "loop"),
        voice: oneOf(t.voice, ["sine", "saw", "square", "triangle", "fm", "pluck", "timbre"], "sine"),
        gain: clamp(num(t.gain, 0.75), 0, 1),
        pan: clamp(num(t.pan, 0), -1, 1),
        harm: bool(t.harm, true),
        dual: bool(t.dual, false),
        imagPan: bool(t.imagPan, false),
        prob: clamp(num(t.prob, 1), 0, 1),
        filter: oneOf(t.filter, ["lowpass", "highpass", "bandpass"], null),
        cutoff: clamp(num(t.cutoff, 1200), 100, 12000),
        sec: oneOf(t.sec, ["AB", "A", "B"], "AB"),
        auto: oneOf(t.auto, ["off", "level", "pan", "cutoff"], "off"),
        autoGain: cleanLane(t.autoGain, BARS, 0, 1, 1),
        autoPan: cleanLane(t.autoPan, BARS, -1, 1, 0),
        autoCut: cleanLane(t.autoCut, BARS, 100, 12000, 1200),
        mask: Array.isArray(t.mask) ? t.mask.map(function (v) { return v ? 1 : 0; }) : null,
        on: bool(t.on, true)
      });
    }

    var scenes = [];
    if (Array.isArray(p.scenes)) {
      for (var s = 0; s < p.scenes.length && s < 12; s++) {
        scenes.push({ name: str(p.scenes[s] && p.scenes[s].name, "Scene " + (s + 1)), grid: cleanGrid(p.scenes[s] && p.scenes[s].grid) });
      }
    }

    return {
      version: 1,
      bpm: clamp(num(p.bpm, 96), 40, 200),
      root: clamp(Math.round(num(p.root, 57)), 0, 127),
      scale: SCALES[p.scale] ? p.scale : "majorPentatonic",
      octaves: clamp(Math.round(num(p.octaves, 2)), 1, 4),
      clamp: clamp(num(p.clamp, 4), 0.5, 64),
      swing: clamp(num(p.swing, 0), 0, 0.6),
      master: clamp(num(p.master, 0.8), 0, 1),
      chordEvery: clamp(Math.round(num(p.chordEvery, 8)), 4, 32),
      bed: oneOf(p.bed, ["rain", "wind", "fire", "vinyl", "ocean", "stream", "hum"], null),
      humanise: clamp(num(p.humanise, 0), 0, 1),
      bars: BARS,
      grid: cleanGrid(p.grid),
      scenes: scenes,
      scene: clamp(Math.round(num(p.scene, 0)), 0, Math.max(0, scenes.length - 1)),
      tracks: tracks
    };
  }

  /* --------------------------------------------------------- highlighting */

  function escHtml(t) {
    return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  /* Colour an equation for the field behind the caret: the same token
     classes the parser sees, as spans. Pure string in, string out. */
  var HL_TOKEN = /(\d+\.?\d*(?:e[+-]?\d+)?)|([a-zA-Z_][a-zA-Z_0-9]*)|([+\-*/^])|(\s+)|([\s\S])/g;

  function highlight(src) {
    var out = "", m;
    HL_TOKEN.lastIndex = 0;
    while ((m = HL_TOKEN.exec(String(src))) !== null) {
      var t = m[0], cls = "";
      if (m[1]) cls = "n";
      else if (m[2]) {
        var w = m[2].toLowerCase();
        if (FUNCS[w]) cls = "f";
        else if (w === "pi" || w === "e" || w === "i" || w === "tau") cls = "c";
        else cls = "v";
      } else if (m[3]) cls = "o";
      out += cls ? '<span class="' + cls + '">' + escHtml(t) + "</span>" : escHtml(t);
    }
    return out;
  }

  return {
    CX: CX, cabs: cabs, carg: carg, parse: parse, evalNode: evalNode, tokenize: tokenize,
    applyFunc: applyFunc, SCALES: SCALES, quantise: quantise, contourPoints: contourPoints,
    buildSeq: buildSeq, newtonPoints: newtonPoints, gradientPoints: gradientPoints, symmetry: symmetry, symmetryPoints: symmetryPoints, harmony: harmony, maskNotes: maskNotes, inSection: inSection, autoAt: autoAt, normalisePatch: normalisePatch, highlight: highlight, keyAction: keyAction, keepStep: keepStep, TRACKS: TRACKS,
    encodePatch: encodePatch, decodePatch: decodePatch, clamp: clamp
  };
}));
