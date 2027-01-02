/* The vendored kits: unchanged from upstream, licensed, and free of dynamic
   code or network calls. A hash mismatch means the file was edited here or the
   upstream moved — either way the change should be deliberate. */
var H = require("./harness.js").make("vendor");
var fs = require("fs");
var path = require("path");
var crypto = require("crypto");
var root = path.join(__dirname, "..");

var EXPECTED = {
  "audio-kit.js": "5267ce08d90bf9b434adc6267c0aa2bdfce64bd6e1b9d7d7bec913cf275fd7ee",
  "export-kit.js": "6846a20141697f223063d4fa575f7a8f05abf619681be0d9fa61ce14c9f68e15",
  "srs-kit.js": "8eaa961785c06d52c31b4883d025d15f70dc9718984f9a548914b381735022c0",
  "web-kit.js": "8db69c6a47ba1ccc34fe642151f79528ad3e2661822a882dc366ea72e5fa4c54"
};

Object.keys(EXPECTED).forEach(function (name) {
  var file = path.join(root, "docs", "play", "vendor", name);
  var text = fs.readFileSync(file, "utf8");
  var sum = crypto.createHash("sha256").update(text).digest("hex");
  H.ok(name + " matches its recorded hash", sum === EXPECTED[name], sum.slice(0, 12));
  H.ok(name + " carries its licence line", /PolyForm Noncommercial/i.test(text));
  H.ok(name + " has no dynamic code", !/\beval\s*\(|new Function|document\.write/.test(text));
  H.ok(name + " makes no network call", !/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon/.test(text));
});

/* web-kit's only innerHTML is the el({html}) prop, which this app never passes. */
var web = fs.readFileSync(path.join(root, "docs", "play", "vendor", "web-kit.js"), "utf8");
H.ok("web-kit's single innerHTML is the html prop", (web.match(/innerHTML/g) || []).length === 1);
var app = fs.readFileSync(path.join(root, "docs", "play", "js", "eq-app.js"), "utf8");
H.ok("the app never passes html to Loom", !/Loom\.el|\.el\(\{[^}]*html/.test(app));

module.exports = H.done();
