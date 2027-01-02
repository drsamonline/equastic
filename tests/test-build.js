/* The one-file build: run it, then read what it wrote. */
var H = require("./harness.js").make("build");
var cp = require("child_process");
var fs = require("fs");
var path = require("path");

var root = path.join(__dirname, "..");
var out = path.join(root, "dist", "equastic.html");

var res = cp.spawnSync(process.execPath, [path.join(root, "tools", "build.mjs")], { encoding: "utf8" });
H.ok("the build runs", res.status === 0, res.stderr || res.stdout);
H.ok("it says what it inlined", /scripts inlined, 0 external/.test(res.stdout || ""), res.stdout);

var html = fs.existsSync(out) ? fs.readFileSync(out, "utf8") : "";
H.ok("the file is written", html.length > 100000, html.length);
H.ok("no external script is left", (html.match(/<script src=/g) || []).length === 0);
H.ok("the page is one document", html.indexOf("<!doctype html>") === 0 && html.indexOf("</html>") > 0);
H.ok("the engine is inside", html.indexOf("EquasticCore") > 0 && html.indexOf("EquasticAudio") > 0);
H.ok("the kits are inside", html.indexOf("AudioKit") > 0 && html.indexOf("Export") > 0 && html.indexOf("Srs") > 0);
H.ok("the app itself is inside", html.indexOf("Ear training") > 0 && html.indexOf("PRESETS") > 0);
H.ok("the stylesheet is inside", html.indexOf("<style>") > 0 && html.indexOf("--acc:") > 0);

/* The service worker's cache name must follow VERSION, or a returning visitor
   keeps the old build: the fetch handler is cache-first. */
var version = fs.readFileSync(path.join(root, "VERSION"), "utf8").trim();
var sw = fs.readFileSync(path.join(root, "docs", "play", "sw.js"), "utf8");
var m = /var CACHE = "equastic-v([^"]+)"/.exec(sw);
H.ok("the service worker cache name matches VERSION", m && m[1] === version, (m && m[1]) + " vs " + version);
H.ok("every file the worker caches exists", (function () {
  var list = /var FILES = \[([\s\S]*?)\];/.exec(sw);
  if (!list) return false;
  var names = list[1].match(/"[^"]+"/g) || [];
  return names.every(function (n) {
    var rel = n.replace(/"/g, "");
    if (rel === "./") return true;
    return fs.existsSync(path.join(root, "docs", "play", rel));
  });
})());

/* Every canvas carries a text alternative: the audit's open finding. */
var page = fs.readFileSync(path.join(root, "docs", "play", "index.html"), "utf8");
var canvases = page.match(/<canvas[^>]*>/g) || [];
H.ok("there are four canvases", canvases.length === 4, canvases.length);
H.ok("each canvas has role img and an aria-label", canvases.every(function (c) {
  return /role="img"/.test(c) && /aria-label="[^"]+"/.test(c);
}), canvases.join(" | "));

module.exports = H.done();
