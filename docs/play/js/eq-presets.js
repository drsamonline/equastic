/* Equastic presets — the equation library, in one list.
 * A preset is a track: the equation, how it is sampled, and how it sounds.
 *
 * PolyForm Noncommercial 1.0.0. (c) 2026 Dr Sohil Momin.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.EquasticPresets = factory();
}(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  return [
    { cat: "Math", name: "Sine wave", expr: "sin(x)", contour: "real", from: 0, to: 6.2832, steps: 32, mode: "loop", voice: "sine" },
    { cat: "Math", name: "Tangent", expr: "tan(x)", contour: "real", from: -2, to: 2, steps: 48, mode: "loop", voice: "saw", clip: 4 },
    { cat: "Math", name: "Euler rotation", expr: "e^(i*pi*x)", contour: "real", from: 0, to: 2, steps: 32, mode: "loop", voice: "sine" },
    { cat: "Math", name: "Parabola", expr: "x^2", contour: "real", from: -2, to: 2, steps: 32, mode: "track", voice: "triangle" },
    { cat: "Math", name: "Reciprocal 1/x", expr: "1/x", contour: "real", from: -2, to: 2, steps: 48, mode: "loop", voice: "sine" },
    { cat: "Math", name: "Complex square z²", expr: "x^2", contour: "circle", from: 1, to: 1, steps: 48, mode: "loop", voice: "sine" },
    { cat: "Math", name: "Fourier · square", expr: "sin(n*pi/2)*4/(n*pi)", map: "timbre", steps: 24, mode: "loop", voice: "timbre" },
    { cat: "Math", name: "Fourier · sawtooth", expr: "2*(-1)^(n+1)/(n*pi)", map: "timbre", steps: 24, mode: "loop", voice: "timbre" },
    { cat: "Math", name: "Fourier · triangle", expr: "8*sin(n*pi/2)/(n*n*pi*pi)", map: "timbre", steps: 24, mode: "loop", voice: "timbre" },

    { cat: "Physics", name: "Hydrogen levels", expr: "-13.6/n^2", contour: "int", steps: 8, mode: "loop", voice: "sine", clip: 14 },
    { cat: "Physics", name: "Harmonic oscillator", expr: "n + 0.5", contour: "int", steps: 8, mode: "loop", voice: "sine", clip: 9 },
    { cat: "Physics", name: "Infinite well", expr: "n^2", contour: "int", steps: 8, mode: "loop", voice: "triangle", clip: 64 },
    { cat: "Physics", name: "Damped pendulum", expr: "sin(x)*e^(-0.1*x)", contour: "real", from: 0, to: 24, steps: 48, mode: "track", voice: "sine" },
    { cat: "Physics", name: "Wave packet", expr: "sin(3*x)*e^(-x^2/8)", contour: "real", from: -6, to: 6, steps: 48, mode: "loop", voice: "sine" },

    { cat: "Chemistry", name: "Arrhenius rate", expr: "e^(-1/x)", contour: "real", from: 0.1, to: 4, steps: 32, mode: "loop", voice: "sine" },
    { cat: "Chemistry", name: "Benzene ring", expr: "cos(6*x)", contour: "real", from: 0, to: 6.2832, steps: 48, mode: "loop", voice: "sine" },
    { cat: "Chemistry", name: "Morse well", expr: "(1-e^(-x))^2 - 1", contour: "real", from: 0, to: 5, steps: 32, mode: "loop", voice: "triangle" },
    { cat: "Chemistry", name: "pH curve", expr: "-log(x)", contour: "real", from: 0.001, to: 1, steps: 32, mode: "loop", voice: "sine" },

    { cat: "Quantum", name: "Tunnelling", expr: "e^(-x^2)", contour: "real", from: -3, to: 3, steps: 32, mode: "loop", voice: "sine" },
    { cat: "Quantum", name: "Spin flip", expr: "sin(x)^2", contour: "real", from: 0, to: 3.1416, steps: 32, mode: "loop", voice: "sine" },
    { cat: "Quantum", name: "Probability cloud", expr: "e^(-x^2/2)*cos(4*x)", contour: "real", from: -4, to: 4, steps: 32, mode: "loop", voice: "sine" },
    { cat: "Math", name: "Taylor sin · 3 terms", expr: "x - x^3/6", contour: "real", from: -3.1416, to: 3.1416, steps: 32, mode: "loop", voice: "sine" },
    { cat: "Math", name: "Taylor sin · 5 terms", expr: "x - x^3/6 + x^5/120", contour: "real", from: -3.1416, to: 3.1416, steps: 32, mode: "loop", voice: "sine" },
    { cat: "Math", name: "Taylor cos · 4 terms", expr: "1 - x^2/2 + x^4/24", contour: "real", from: -3.1416, to: 3.1416, steps: 32, mode: "loop", voice: "sine" },
    { cat: "Math", name: "Taylor exp · 4 terms", expr: "1 + x + x^2/2 + x^3/6", contour: "real", from: 0, to: 3, steps: 32, mode: "loop", voice: "sine" },
    { cat: "Math", name: "Geometric series", expr: "1 + x + x^2 + x^3", contour: "real", from: -1, to: 1, steps: 32, mode: "loop", voice: "sine" },
    { cat: "Math", name: "Newton · x^3 - 1 (start 2)", expr: "x^3 - 1", contour: "newton", from: 2, to: 0, steps: 12, mode: "loop", voice: "triangle" },
    { cat: "Math", name: "Newton · x^2 + 1 (complex start)", expr: "x^2 + 1", contour: "newton", from: 0.4, to: 1.3, steps: 12, mode: "loop", voice: "triangle" },
    { cat: "Math", name: "Descent · x^2 (start 3)", expr: "x^2", contour: "grad", from: 3, to: 0, steps: 12, mode: "loop", voice: "sine" },
    { cat: "Math", name: "Descent · sin(x) (start 1.2)", expr: "sin(x)", contour: "grad", from: 1.2, to: 0, steps: 12, mode: "loop", voice: "sine" },
    { cat: "Math", name: "Symmetric · cos(x)", expr: "cos(x)", contour: "sym", from: 0, to: 3.1416, steps: 16, mode: "loop", voice: "sine" },
    { cat: "Math", name: "Mirrored · sin(x)", expr: "sin(x)", contour: "sym", from: 0, to: 3.1416, steps: 16, mode: "loop", voice: "sine" },
  ];
}));
