#!/usr/bin/env node
/* Runs every suite under tests/ and exits non-zero if any assertion failed. */
var fs = require("fs");
var path = require("path");
var files = fs.readdirSync(path.join(__dirname, "tests")).filter(function (f) { return /^test-.*\.js$/.test(f); });
var pass = 0, fail = 0;
files.forEach(function (f) {
  var r = require(path.join(__dirname, "tests", f));
  pass += r.pass; fail += r.fail;
});
console.log("\n" + pass + " passed, " + fail + " failed across " + files.length + " suites");
process.exit(fail ? 1 : 0);
