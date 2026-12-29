// Builds _site/assets/css/site-<build>.css (the name changes only when src/_data/styleVersion.js is raised, so pages already online keep their old styles while such a deploy uploads): fonts + gz + mc + mc-light + fx + mc-fix joined in cascade order,
// unused selectors removed (checked against every built page and site.js), then minified.
import site from "../../src/_data/site.js";
import fs from "node:fs";
import path from "node:path";
import { PurgeCSS } from "purgecss";
import { transform } from "lightningcss";

// Glacier palette (2026-12-13): the base stylesheets were written for a pink/cyan/indigo theme.
// Every saturated pink becomes the one ember orange, cyans become a muted ice blue, indigos become steel blue.
// Neutral greys, gold and image colours are untouched. glacier.css then layers the redesign on top.
const EMBER = [239, 84, 45];
function hls(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx === mn) return [0, l, 0];
  const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  let h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h / 6, l, s];
}
function rgb(h, l, s) {
  if (!s) return [l, l, l].map((v) => Math.round(v * 255));
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const f = (t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  return [f(h + 1 / 3), f(h), f(h - 1 / 3)].map((v) => Math.round(v * 255));
}
function glacierColour(r, g, b) {
  const [h, l, s] = hls(r, g, b), hd = h * 360;
  if (s < 0.12) return [r, g, b];
  if ((hd >= 285 && hd < 350) || ((hd >= 350 || hd < 36) && s > 0.6)) { if (l >= 0.34 && l <= 0.78) return EMBER; }
  if (hd >= 285 && hd < 350) return rgb(12 / 360, l, Math.min(s, 0.86));
  if (hd >= 215 && hd < 285) return rgb(207 / 360, l, Math.min(s * 0.5, 0.45));
  if (hd >= 165 && hd < 215) return rgb(203 / 360, l, Math.min(s * 0.55, 0.5));
  return [r, g, b];
}
const hex2 = (n) => n.toString(16).padStart(2, "0");
function glacierCss(css) {
  const body = (t) => t
    .replace(/#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![0-9a-zA-Z_-])/g, (m, x) => {
      if (x.length <= 4) x = [...x].map((c) => c + c).join("");
      const a = x.length === 8 ? x.slice(6) : "";
      const [r, g, b] = glacierColour(parseInt(x.slice(0, 2), 16), parseInt(x.slice(2, 4), 16), parseInt(x.slice(4, 6), 16));
      return "#" + hex2(r) + hex2(g) + hex2(b) + a;
    })
    .replace(/(rgba?)\(([^()]*)\)/g, (m, fn, args) => {
      const p = args.split(",").map((v) => v.trim());
      if (p.length < 3 || p.slice(0, 3).some((v) => !/^[\d.]+$/.test(v))) return m;
      const [r, g, b] = glacierColour(...p.slice(0, 3).map((v) => Math.round(+v)));
      return `${fn}(${[r, g, b, ...p.slice(3)].join(",")})`;
    });
  // one type family: the monospace and Poppins labels use the site's Barlow faces (font files themselves are left alone)
  return css.split(/(@font-face\s*\{[^}]*\})/).map((part) => part.startsWith("@font-face") ? part : part
    .replace(/\{([^{}]*)\}/g, (m, t) => "{" + body(t) + "}")
    .replace(/--mono:\s*['"]JetBrains Mono['"]\s*,\s*ui-monospace\s*,\s*monospace/g, '--mono:"Barlow Semi Condensed","Barlow",sans-serif')
    .replace(/font-family:JetBrains Mono/g, 'font-family:"Barlow Semi Condensed","Barlow",sans-serif')
    .replace(/(font:[^;}]*?)['"]?JetBrains Mono['"]?/g, '$1"Barlow Semi Condensed"')
    .replace(/['"]?Poppins['"]?/g, "Barlow")).join("");
}
export { glacierCss };

export async function buildCss(outDir) {
  const src = "src/assets";
  const fonts = fs.readFileSync(`${src}/fonts/fonts.css`, "utf8").replace(/url\(\.\//g, "url(../fonts/");
  const base = [fonts, ...["gz.css", "mc.css", "mc-light.css", "fx.css", "mc-fix.css"].map((f) => fs.readFileSync(`${src}/css/${f}`, "utf8")).map((c) => c.replace(/(border(?:-top|-bottom|-left|-right)?(?:-color)?:[^;}]*?)#243066/g, "$1rgba(225,232,255,.22)")).map((c) => c.replace(/kit\/bg1(-m)?\.webp/g, `kit/bg-${process.env.MC_BG || "ice"}$1.webp`))].join("\n");
  const joined = (glacierCss(base) + "\n" + fs.readFileSync(`${src}/css/glacier.css`, "utf8")).replace(/#3f8dbd/gi, "#62a5d1").replace(/#ef4a23/gi, "#ef542d") + "\n" + fs.readFileSync(`${src}/css/cockpit.css`, "utf8") + "\n" + fs.readFileSync(`${src}/css/header.css`, "utf8") + "\n" + fs.readFileSync(`${src}/css/tables.css`, "utf8");
  // page-specific stylesheets copied as-is get the same palette
  for (const f of ["genshin-banner-hub.css", "genshin-wish-v4.css"]) {
    const out = `${outDir}/assets/css/${f}`;
    if (fs.existsSync(out)) fs.writeFileSync(out, glacierCss(fs.readFileSync(out, "utf8")));
  }
  const html = [];
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p); else if (p.endsWith(".html")) html.push(p);
  });
  walk(outDir);
  const [res] = await new PurgeCSS().purge({
    content: [...html, `${src}/js/site.js`, `${src}/js/cockpit.js`],
    css: [{ raw: joined }],
    // classes switched on by scripts or browser state
    safelist: { standard: [/^kx-/, /^on$/, /^out/, /^in-up$/, /^hidden$/, /^open$/, /^is-/, /^show$/, /^soon$/, /^hot$/, /^sh$/, /^js$/, /^hv$/, /^dn$/, /^up$/], greedy: [/\[href/, /\[aria-/, /\[data-(?!gz)/, /\[hidden/] },
    variables: false,
  });
  const { code } = transform({ filename: "site.css", code: Buffer.from(res.css), minify: true, targets: { chrome: 100 << 16, safari: 15 << 16, firefox: 100 << 16 } });
  fs.mkdirSync(`${outDir}/assets/css`, { recursive: true });
  fs.writeFileSync(`${outDir}/assets/css/site-${site.build}.css`, code);
  return { before: Buffer.byteLength(joined), after: code.length };
}
