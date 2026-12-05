// Shakshuka for One — a one-egg breakfast plate for One Egg, One Legendary
// Breakfast (Node 22, standard library only).
//
// The picture is entry.png beside this file: a hand-built SVG scene
// (page.html) rendered with headless Chromium and palette-quantized by
// render.sh. This program copies it byte-for-byte to entry.png in the
// output directory (/output in the grader, MAKEFUN_OUTPUT_DIR elsewhere)
// and writes nothing anywhere else, so running it twice from any folder
// produces the same bytes and leaves the working directory untouched.
//
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(new URL(".", import.meta.url));
const png = readFileSync(join(here, "entry.png"));

// The gate: entry.png must be a whole PNG of at most 1 MiB (1,048,576
// bytes) and 1024 by 1024 pixels. Check the PNG signature and the IHDR
// dimensions here rather than hand the scorer a refused entry.
const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
if (png.length < 24 || signature.some((byte, i) => png[i] !== byte)) {
  throw new Error("entry.png is not a PNG file");
}
const width = png.readUInt32BE(16);
const height = png.readUInt32BE(20);
if (width < 1 || width > 1024 || height < 1 || height > 1024) {
  throw new Error(`entry.png must be at most 1024x1024 pixels, got ${width}x${height}`);
}
if (png.length > 1048576) {
  throw new Error(`entry.png must be at most 1048576 bytes, got ${png.length}`);
}
// A whole PNG ends with the IEND chunk; a truncated file is refused.
const iend = png.subarray(png.length - 12);
if (iend.toString("latin1", 4, 8) !== "IEND") {
  throw new Error("entry.png is truncated: no IEND chunk at the end");
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.png"), png);
