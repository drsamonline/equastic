/* A two-line assertion harness: no framework, no dependencies. */
function make(name) {
  var pass = 0, fail = 0, lines = [];
  function ok(label, cond, extra) {
    if (cond) pass++;
    else { fail++; lines.push("FAIL " + label + (extra === undefined ? "" : "  [" + extra + "]")); }
  }
  function done() {
    lines.forEach(function (l) { console.log(l); });
    console.log((fail ? "FAIL" : "ok  ") + "  " + name + " — " + pass + " passed, " + fail + " failed");
    return { name: name, pass: pass, fail: fail };
  }
  return { ok: ok, done: done, get failed() { return fail; } };
}
module.exports = { make: make };
