import { build } from "esbuild";
import { mkdir, readFile, writeFile } from "node:fs/promises";

const fontRoot = import.meta.resolve("@fontsource-variable/fredoka/package.json");
const site = process.argv.includes("--site");
const output = site ? "../public/game/index.html" : "Pocket Flat.html";
const [source, css, font, html, ...licenses] = await Promise.all([
  build({
    entryPoints: ["game.js"],
    bundle: true,
    minify: true,
    format: "iife",
    target: "es2020",
    write: false,
    legalComments: "none",
  }),
  readFile("game.css", "utf8"),
  readFile(new URL("files/fredoka-latin-wght-normal.woff2", fontRoot), "base64"),
  readFile("index.html", "utf8"),
  readFile(new URL("../LICENSE", import.meta.resolve("three")), "utf8"),
  readFile(new URL("LICENSE", import.meta.resolve("lucide/package.json")), "utf8"),
  readFile(new URL("LICENSE", fontRoot), "utf8"),
]);
const page = html
  .replace("/*STYLE*/", () => css.replace("FONT_DATA", font))
  .replace("/*GAME*/", () => source.outputFiles[0].text.replace(/<\/script/gi, "<\\/script"));
if (site) await mkdir("../public/game", { recursive: true });
await writeFile(output, page + "\n<!--\n" + licenses.join("\n").replaceAll("--", "- -") + "\n-->\n");
console.log("Built " + output);
