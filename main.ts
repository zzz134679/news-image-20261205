// Entry program for the news-image-20261205 bounty.
// Copies the finished front page (entry.png) into the output directory,
// after checking it meets the bounty limits: a whole PNG, at most 1 MiB,
// at most 1024 by 1024 pixels. No network, same bytes on every run.
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 1024 * 1024;
const MAX_SIDE = 1024;

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "entry.png");
if (!existsSync(source)) {
  throw new Error("entry.png is missing from this directory");
}

const data = readFileSync(source);
if (data.length > MAX_BYTES) {
  throw new Error(`entry.png is ${data.length} bytes, over the 1 MiB limit`);
}

const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (!data.subarray(0, 8).equals(pngSignature)) {
  throw new Error("entry.png is not a PNG file");
}

const width = data.readUInt32BE(16);
const height = data.readUInt32BE(20);
if (width > MAX_SIDE || height > MAX_SIDE) {
  throw new Error(`entry.png is ${width}x${height}, over the 1024x1024 limit`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const target = join(outDir, "entry.png");
copyFileSync(source, target);

const size = statSync(target).size;
console.log(`wrote ${target} (${width}x${height}, ${size} bytes)`);
