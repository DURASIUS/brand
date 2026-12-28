/** Builds everything in `package/` from `source/shapes.json` and `package/brand.json`. */
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { zipSync } from "fflate";
import sharp from "sharp";

const out = new URL("./package/", import.meta.url);
const read = (path) => readFileSync(new URL(path, out));
const write = (path, data) => writeFileSync(new URL(path, out), data);
const list = () =>
  readdirSync(out, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => `${entry.parentPath}/${entry.name}`.replaceAll("//", "/").slice(out.pathname.length))
    .sort();

const brand = JSON.parse(read("brand.json"));
const { icon, wordmark, facets } = JSON.parse(readFileSync(new URL("./source/shapes.json", import.meta.url)));
const c = brand.colors;

// ---- tokens.css
write(
  "tokens.css",
  `/* Durasius brand ${brand.version}. Generated, do not edit: change it in the brand repository. */
@font-face { font-family: Archivo; src: url("./fonts/archivo-latin-ext-wght-normal.woff2") format("woff2"); font-weight: 100 900; font-display: swap; unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1E00-1E9F, U+20A0-20AB, U+20AD-20C0; }
@font-face { font-family: Archivo; src: url("./fonts/archivo-latin-wght-normal.woff2") format("woff2"); font-weight: 100 900; font-display: swap; unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122; }
:root {
${Object.entries(c).map(([name, hex]) => `  --${name}: ${hex};`).join("\n")}
  --font: ${brand.font.family}, ${brand.font.fallback};
  --ease: ${brand.motion.ease};
  --quick: ${brand.motion.quick};
  --calm: ${brand.motion.calm};
}
`,
);

// ---- logos
const [w, h] = icon.box;
const svg = (width, height, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${body}</svg>\n`;
const mark = (fill) => `<path fill="${fill}" fill-rule="evenodd" d="${icon.path}"/>`;
const silver =
  `<clipPath id="durasius"><path clip-rule="evenodd" d="${icon.path}"/></clipPath><g clip-path="url(#durasius)">` +
  facets.map(([points, fill]) => `<polygon points="${points}" fill="${fill}" stroke="${fill}"/>`).join("") +
  "</g>";
const place = (x, y, scale, body) => `<g transform="translate(${x} ${y}) scale(${scale})">${body}</g>`;

const word = (fill) => `<path fill="${fill}" d="${wordmark.path}"/>`;
const wordWidth = wordmark.right - wordmark.left;

const files = { "logo/icon-silver.svg": svg(w, h, silver) };
for (const [name, fill] of [["white", c.white], ["black", c.black], ["gold", c.gold]]) {
  files[`logo/icon-${name}.svg`] = svg(w, h, mark(fill));
}
for (const [name, fill] of [["white", c.white], ["black", c.black]]) {
  files[`logo/wordmark-${name}.svg`] = svg(Math.ceil(wordWidth), 104, place(-wordmark.left, 2, 1, word(fill)));
  // Side by side: letters are 0.42 of the icon, one clear space apart.
  const s = 2.15;
  files[`logo/logo-${name}.svg`] = svg(
    Math.ceil(w + 128 + wordWidth * s), h,
    mark(fill) + place(w + 128 - wordmark.left * s, (h - 100 * s) / 2, s, word(fill)),
  );
  const t = 1.35;
  const wide = Math.ceil(wordWidth * t);
  files[`logo/logo-stacked-${name}.svg`] = svg(
    wide, h + 128 + 140,
    place((wide - w) / 2, 0, 1, mark(fill)) + place(-wordmark.left * t, h + 128, t, word(fill)),
  );
}
const square = (size, body) =>
  svg(512, 512, `<path fill="${c.black}" d="M0 0h512v512H0z"/>${place((512 - w * size) / 2, (512 - h * size) / 2, size, body)}`);
files["logo/favicon.svg"] = square(0.9, mark(c.white));
files["logo/avatar.svg"] = square(0.62, silver);
for (const [path, data] of Object.entries(files)) write(path, data);

// ---- PNG
for (const [name, width] of [
  ["icon-white", 1024], ["icon-black", 1024], ["icon-silver", 1024], ["icon-gold", 1024],
  ["logo-white", 2048], ["logo-black", 2048], ["avatar", 1024],
]) {
  await sharp(Buffer.from(files[`logo/${name}.svg`]), { density: 300 }).resize({ width }).png().toFile(new URL(`png/${name}.png`, out).pathname);
}
await sharp(Buffer.from(files["logo/favicon.svg"])).resize(180, 180).png().toFile(new URL("png/apple-touch-icon.png", out).pathname);

// ---- download and manifest
rmSync(new URL("durasius-brand.zip", out), { force: true });
const generated = ["manifest.json", "sync.mjs"];
const bundle = Object.fromEntries(list().filter((path) => !generated.includes(path)).map((path) => [`durasius-brand/${path}`, new Uint8Array(read(path))]));
bundle["durasius-brand/README.md"] = new Uint8Array(readFileSync(new URL("./README.md", import.meta.url)));
write("durasius-brand.zip", zipSync(bundle, { mtime: new Date("2026-01-01T00:00:00Z") }));

const hashes = Object.fromEntries(
  list().filter((path) => path !== "manifest.json").map((path) => [path, createHash("sha256").update(read(path)).digest("hex")]),
);
write("manifest.json", `${JSON.stringify({ version: brand.version, files: hashes }, null, 2)}\n`);
console.log(`Durasius brand ${brand.version}: ${Object.keys(hashes).length} files`);
