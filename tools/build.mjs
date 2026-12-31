#!/usr/bin/env node
/* Equastic build — inline every script into one HTML file.
 *
 *   node tools/build.mjs
 *
 * Reads docs/play/index.html, replaces each <script src="..."> with the file
 * it points at, and writes dist/equastic.html. Nothing else changes: the page
 * stays the same page, and the result opens from a USB stick with no server.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = path.join(root, "docs", "play");
const outDir = path.join(root, "dist");
const outFile = path.join(outDir, "equastic.html");

let html = fs.readFileSync(path.join(srcDir, "index.html"), "utf8");

/* A single file has no manifest beside it, so the link goes. */
html = html.replace(/<link rel="manifest"[^>]*>\s*/g, "");
const scriptTag = /<script src="([^"]+)"><\/script>/g;

let inlined = 0;
const body = html.replace(scriptTag, function (whole, rel) {
  const file = path.join(srcDir, rel);
  if (!fs.existsSync(file)) throw new Error("build: missing script " + rel);
  const code = fs.readFileSync(file, "utf8");
  if (code.indexOf("</script") >= 0) throw new Error("build: " + rel + " contains </script");
  inlined++;
  return "<script>\n/* " + rel + " */\n" + code + "\n</script>";
});

if (!inlined) throw new Error("build: no scripts were inlined");

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(outFile, body, "utf8");

const left = (body.match(/<script src=/g) || []).length;
if (left) throw new Error("build: " + left + " external scripts remain");

const kb = (Buffer.byteLength(body, "utf8") / 1024).toFixed(1);
console.log("dist/equastic.html  " + kb + " KB  " + inlined + " scripts inlined, 0 external");
