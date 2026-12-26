/**
 * Writes documentation/downloads-data.js: the version, the date and what is new in each file of the Downloads page.
 * The files themselves are made in the browser (documentation/files.js).
 *
 *   npm run build:downloads -- "What changed, in one sentence."
 *
 * Run it after a change to icons/library.json, media/illustrations-library, media/animations, the logo files or the tokens
 * in styles/foundations.css. It gives a new version only to the files that changed. Without the sentence it
 * only checks, and fails when something changed.
 */

import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import "../documentation/files.js";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const file = (name) => path.join(root, name);
const read = (name) => fs.readFileSync(file(name));
const sum = (...parts) => {
  const hash = createHash("sha256");
  parts.forEach((part) => hash.update(part));
  return hash.digest("hex").slice(0, 16);
};

const icons = JSON.parse(read("icons/library.json")).flatMap(([, items]) => items);
const pictures = fs.readdirSync(file("media/illustrations-library")).filter((name) => name.endsWith(".png")).map((name) => name.slice(0, -4)).sort();
const names = new Set(pictures);
const fronts = pictures.filter((name) => name.endsWith("-front"));
fronts.forEach((name) => {
  if (!names.has(name.replace(/-front$/, ""))) throw new Error(`${name}: the picture from an angle is missing`);
});
/* media/animations: one folder for each object, with its README and one folder for each platform. */
const clips = fs.readdirSync(file("media/animations"), { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile()).map((entry) => path.relative(file("media/animations"), path.join(entry.parentPath, entry.name)).split(path.sep).join("/")).sort();
const logo = ["type=full, color=brand.svg", "type=short, color=brand.svg", "type=app-icon, surface=white.svg"];
/* The versions of the logo and their colours: COLOURS and SURFACES in documentation/logo.js. */
const versions = read("documentation/logo.js").toString().match(/const (?:COLOURS|SURFACES) = \[[\s\S]*?\n  \];/g);
if (versions?.length !== 2) throw new Error("COLOURS and SURFACES are not in documentation/logo.js");

const now = {
  icons: { title: "Icons", count: icons.filter(globalThis.halaFiles.free).length, total: icons.length, sum: sum(read("icons/library.json"), read("icons/LICENSES.txt")) },
  illustrations: { title: "Illustrations", count: pictures.length - fronts.length, files: pictures, sum: sum(...pictures.flatMap((name) => [name, read(`media/illustrations-library/${name}.png`)])) },
  animations: { title: "Animations", count: clips.filter((name) => name.endsWith(".webm")).length, files: clips, sum: sum(...clips.flatMap((name) => [name, read(`media/animations/${name}`)])) },
  logo: { title: "Logo", sum: sum(...logo.map((name) => read(`media/${name}`)), ...versions) },
  tokens: { title: "Tokens", sum: sum(globalThis.halaFiles.tokensCss(read("styles/foundations.css").toString(), "")) },
};

const target = "documentation/downloads-data.js";
const before = fs.existsSync(file(target)) ? JSON.parse(read(target).toString().replace(/^[\s\S]*?window\.halaDownloads = /, "").replace(/;\s*$/, "")) : { news: [] };
const changed = Object.keys(now).filter((key) => before[key]?.sum !== now[key].sum);
const note = process.argv.slice(2).join(" ").trim();

if (!changed.length) {
  console.log("Nothing changed. Every file keeps its version.");
} else if (!note) {
  console.error(`Changed since the last version: ${changed.map((key) => now[key].title).join(", ")}.\nRun it again with one sentence about what is new:\n  npm run build:downloads -- "Ten new icons."`);
  process.exit(1);
} else {
  const date = new Date().toISOString().slice(0, 10);
  const data = {};
  Object.keys(now).forEach((key) => {
    const { title, sum: hash, ...rest } = now[key];
    const next = changed.includes(key) ? { version: (before[key]?.version || 0) + 1, date } : { version: before[key].version, date: before[key].date };
    data[key] = { title, ...next, ...rest, sum: hash };
  });
  const what = changed.length === Object.keys(now).length ? "All files" : changed.map((key) => `${data[key].title}, version ${data[key].version}`).join(". ");
  data.news = [[date, what, note], ...before.news];
  fs.writeFileSync(file(target), `/* Written by npm run build:downloads (scripts/downloads.mjs). Do not edit by hand. */\nwindow.halaDownloads = ${JSON.stringify(data, null, 2)};\n`);
  console.log(`New version: ${changed.map((key) => `${data[key].title} ${data[key].version}`).join(", ")}.`);
}
