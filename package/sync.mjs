#!/usr/bin/env node
/**
 * Keeps a project's copy of the Durasius brand identical to the brand repository.
 *
 *   node sync.mjs                    update this folder from GitHub
 *   node sync.mjs --from ../brand    update it from a local checkout
 *   node sync.mjs --check            fail if any brand file here was changed
 *   node sync.mjs --lint app css     fail on colours that are not in the brand
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const REMOTE = "https://raw.githubusercontent.com/DURASIUS/brand/main/package/";
const here = dirname(fileURLToPath(import.meta.url));
const [flag, ...rest] = process.argv.slice(2);
const sha = (data) => createHash("sha256").update(data).digest("hex");
const fail = (lines) => {
  console.error(["Durasius brand:", ...lines].join("\n  "));
  process.exit(1);
};
const local = () => JSON.parse(readFileSync(join(here, "manifest.json"), "utf8"));

function check() {
  const { version, files } = local();
  const wrong = Object.entries(files)
    .filter(([path, hash]) => !existsSync(join(here, path)) || sha(readFileSync(join(here, path))) !== hash)
    .map(([path]) => path);
  if (wrong.length) fail(["these files differ from the brand package. Run the sync, never edit them here.", ...wrong]);
  console.log(`Durasius brand ${version}: all files match`);
}

function lint(paths) {
  const allowed = new Set(Object.values(JSON.parse(readFileSync(join(here, "brand.json"), "utf8")).colors));
  const found = [];
  const walk = (path) => {
    if (statSync(path).isDirectory()) return readdirSync(path).forEach((name) => walk(join(path, name)));
    if (!/\.(css|html|[jt]sx?)$/.test(path)) return;
    readFileSync(path, "utf8").split("\n").forEach((line, index) => {
      for (const [hex] of line.matchAll(/(?<![\w&])#(?:[\da-f]{8}|[\da-f]{6}|[\da-f]{3,4})\b/gi)) {
        if (!allowed.has(hex.toLowerCase())) found.push(`${path}:${index + 1} ${hex}`);
      }
    });
  };
  paths.forEach(walk);
  if (found.length) fail(["these colours are not in the brand palette.", ...found]);
  console.log("Durasius brand: only brand colours used");
}

async function sync(from) {
  const load = async (path) => {
    if (from) return readFileSync(resolve(from, "package", path));
    const response = await fetch(REMOTE + path);
    if (!response.ok) fail([`${response.status} for ${path}. Is the brand repository reachable?`]);
    return Buffer.from(await response.arrayBuffer());
  };
  const text = await load("manifest.json");
  const next = JSON.parse(text);
  // Load and verify everything first, so a failed download changes nothing.
  const files = await Promise.all(
    Object.entries(next.files).map(async ([path, hash]) => {
      if (!join(here, path).startsWith(join(here, "/"))) fail([`unsafe path ${path}`]);
      const data = await load(path);
      if (sha(data) !== hash) fail([`${path} does not match the manifest`]);
      return [path, data];
    }),
  );
  const before = existsSync(join(here, "manifest.json")) ? Object.keys(local().files) : [];
  for (const path of before) {
    if (!(path in next.files) && join(here, path).startsWith(join(here, "/"))) rmSync(join(here, path), { force: true });
  }
  for (const [path, data] of files) {
    mkdirSync(dirname(join(here, path)), { recursive: true });
    writeFileSync(join(here, path), data);
  }
  writeFileSync(join(here, "manifest.json"), text);
  console.log(`Durasius brand ${next.version}: ${files.length} files up to date`);
}

if (flag === "--check") check();
else if (flag === "--lint") lint(rest);
else if (flag === "--from" && rest[0]) await sync(rest[0]);
else if (!flag) await sync();
else fail([`unknown option ${process.argv.slice(2).join(" ")}`]);
