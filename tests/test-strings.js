/* The string table: three languages, one set of keys, nothing empty. */
var H = require("./harness.js").make("strings");
var T = require("../docs/play/js/eq-strings.js");

var en = Object.keys(T.table.en);
H.ok("there are three languages", T.langs.join(",") === "en,hi,gu");
H.ok("English has the keys", en.length >= 30, en.length);

["hi", "gu"].forEach(function (code) {
  var keys = Object.keys(T.table[code]);
  var missing = en.filter(function (k) { return keys.indexOf(k) < 0; });
  var extra = keys.filter(function (k) { return en.indexOf(k) < 0; });
  H.ok(code + " has every English key", missing.length === 0, missing.join(","));
  H.ok(code + " has no stray key", extra.length === 0, extra.join(","));
  H.ok(code + " has no empty string", keys.every(function (k) { return typeof T.table[code][k] === "string" && T.table[code][k].length > 0; }));
  H.ok(code + " is not just English copied", keys.some(function (k) { return T.table[code][k] !== T.table.en[k]; }));
});

T.setLang("hi");
H.ok("t() reads the current language", T.t("play") === T.table.hi.play);
T.setLang("gu");
H.ok("switching reads Gujarati", T.t("stop") === T.table.gu.stop);
T.setLang("xx");
H.ok("an unknown language is ignored, the current one stays", T.t("play") === T.table.gu.play);
H.ok("an unknown key returns the key", T.t("nope") === "nope");
T.setLang("en");

module.exports = H.done();
