// Responsive WebP copies of article images: _site/assets/img/w/<name>-<width>.webp
// Cached in .cache/img so only new or changed images are encoded.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import crypto from "node:crypto";

// MC_PREVIEW=1 builds the Claude preview artifact, which has a 512-file cap: it keeps only the 960 px copies.
export const WIDTHS = process.env.MC_PREVIEW ? [960] : [480, 960, 1280, 1600];

export async function buildImages(outDir) {
  const src = "src/assets/img", cache = ".cache/img", out = `${outDir}/assets/img/w`;
  fs.mkdirSync(cache, { recursive: true }); fs.mkdirSync(out, { recursive: true });
  let made = 0;
  for (const f of fs.readdirSync(src).filter((x) => /\.(jpe?g|png)$/i.test(x))) {
    // Cache keyed by content hash (not mtime), so a fresh CI checkout can reuse the restored cache.
    const base = f.replace(/\.[^.]+$/, ""), h = crypto.createHash("md5").update(fs.readFileSync(`${src}/${f}`)).digest("hex").slice(0, 10);
    for (const w of WIDTHS) {
      const name = `${base}-${w}.webp`, c = `${cache}/${base}-${w}-${h}-q2.webp`; // q2: quality raised 2026-12-12 (soft images on large cards)
      if (!fs.existsSync(c)) {
        await sharp(`${src}/${f}`).resize({ width: w, withoutEnlargement: true }).webp({ quality: 82, smartSubsample: true }).toFile(c);
        made++;
      }
      fs.copyFileSync(c, `${out}/${name}`);
    }
  }
  return made;
}

// Small copies (240 and 640 px) for thumbnails: only for the pictures a built page asks for, so the site gets no files nobody uses.
export async function buildSmall(outDir) {
  const src = "src/assets/img", cache = ".cache/img", out = `${outDir}/assets/img/w`, want = new Set();
  if (process.env.MC_PREVIEW || !fs.existsSync(`${outDir}/index.html`)) return;
  for (const f of fs.readdirSync(outDir, { recursive: true })) if (f.endsWith(".html")) for (const m of fs.readFileSync(path.join(outDir, f), "utf8").matchAll(/assets\/img\/w\/([a-z0-9-]+)-(240|640)\.webp/g)) want.add(`${m[1]}|${m[2]}`);
  for (const x of want) {
    const [base, w] = x.split("|"), f = [".jpg", ".jpeg", ".png"].map((e) => `${src}/${base}${e}`).find((p) => fs.existsSync(p));
    if (!f) throw new Error(`thumbnail has no source image: ${base}`);
    const h = crypto.createHash("md5").update(fs.readFileSync(f)).digest("hex").slice(0, 10), c = `${cache}/${base}-${w}-${h}-s2.webp`;
    if (!fs.existsSync(c)) await sharp(f).resize({ width: +w, withoutEnlargement: true }).webp({ quality: 80, smartSubsample: true }).toFile(c);
    fs.copyFileSync(c, `${out}/${base}-${w}.webp`);
  }
}
