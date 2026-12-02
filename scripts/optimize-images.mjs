// Shrinks images in place so the repo only holds web-ready files:
// long edge capped at 2400px, EXIF orientation baked in, metadata (incl. GPS) stripped.
// Files keep their names, so Markdown references stay valid. Safe to re-run.
//
// Usage: npm run optimize-images [-- dir ...]   (default: src/assets/uploads)
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, extname } from "node:path";
import sharp from "sharp";

const MAX_EDGE = 2400;
const dirs = process.argv.slice(2);
if (dirs.length === 0) dirs.push("src/assets/uploads");

const encoders = {
  ".jpg": (img) => img.jpeg({ quality: 80, mozjpeg: true }),
  ".jpeg": (img) => img.jpeg({ quality: 80, mozjpeg: true }),
  ".png": (img) => img.png({ compressionLevel: 9 }),
  ".webp": (img) => img.webp({ quality: 80 }),
};

let saved = 0;
for (const dir of dirs) {
  for (const name of await readdir(dir)) {
    const encode = encoders[extname(name).toLowerCase()];
    if (!encode) continue;
    const file = join(dir, name);
    const input = await readFile(file);
    // Skip files this script already produced (small, metadata stripped): re-encoding a JPEG loses quality each pass.
    const meta = await sharp(input).metadata();
    if (Math.max(meta.width, meta.height) <= MAX_EDGE && !meta.exif) continue;
    const img = sharp(input).rotate().resize({
      width: MAX_EDGE,
      height: MAX_EDGE,
      fit: "inside",
      withoutEnlargement: true,
    });
    const output = await encode(img).toBuffer();
    // Already-optimized files can come out larger on re-encode; leave those alone.
    if (output.length >= input.length) continue;
    await writeFile(file, output);
    saved += input.length - output.length;
    console.log(`${file}: ${(input.length / 1e6).toFixed(1)} MB -> ${(output.length / 1e6).toFixed(2)} MB`);
  }
}
console.log(`Saved ${(saved / 1e6).toFixed(1)} MB`);
