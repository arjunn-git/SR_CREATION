import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { test } from "node:test";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root));

test("Legacy icon URLs use the Shri Radha Creation monogram", async () => {
  const [brand, legacySvg, ico] = await Promise.all([
    read("public/favicons/home.svg"),
    read("public/icon.svg"),
    read("public/favicon.ico"),
  ]);
  assert.match(brand.toString(), /fill="#461224"/);
  assert.deepEqual(legacySvg, brand);
  assert.equal(ico.readUInt16LE(2), 1);
  assert.equal(ico.readUInt16LE(4), 3);
});

test("Next.js has no automatic tab icon files to compete with the storefront tab icon", async () => {
  const appFiles = await readdir(new URL("src/app/", root));
  const automaticTabIcons = appFiles.filter((name) => /^(?:favicon|icon\d*)\.[^.]+$/.test(name));
  assert.deepEqual(automaticTabIcons, []);
});

test("Home screen icons are valid and have matching declared sizes", async () => {
  const sizes = [
    ["public/apple-touch-icon.png", 180],
    ["public/favicons/shri-radha-192.png", 192],
    ["public/favicons/shri-radha-512.png", 512],
  ];
  for (const [path, size] of sizes) {
    const png = await read(path);
    assert.equal(png.toString("ascii", 1, 4), "PNG");
    assert.equal(png.readUInt32BE(16), size);
    assert.equal(png.readUInt32BE(20), size);
  }
});
