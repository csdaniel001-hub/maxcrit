// Builds _site/assets/css/rd.css: the font faces in front of src/assets/css/rd.css, minified. The name never changes, so a style
// change uploads one file; .htaccess makes browsers ask for a newer copy on every page view.
import fs from "node:fs";
import { transform } from "lightningcss";
import postcss from "postcss";

// Hover styles only for devices that hover: on phones a tapped headline would stay orange (2026-12-29)
function hoverOnly(css) {
  const root = postcss.parse(css);
  const all = []; root.walkRules((r) => { all.push(r); });
  all.forEach((r) => {
    const h = r.selectors.filter((s) => s.includes(":hover")); if (!h.length) return;
    const rest = r.selectors.filter((s) => !s.includes(":hover")), m = postcss.atRule({ name: "media", params: "(hover:hover)" });
    m.append(r.clone({ selectors: h })); r.after(m); if (rest.length) r.selectors = rest; else r.remove();
  });
  return root.toString();
}

export async function buildCss(outDir) {
  const src = "src/assets", raw = fs.readFileSync(`${src}/css/rd.css`);
  const fonts = fs.readFileSync(`${src}/fonts/fonts.css`, "utf8").replace(/url\(\.\//g, "url(../fonts/").replace(/@font-face\s*\{[^}]*(JetBrains|Chakra|Poppins|Archivo)[^}]*\}/g, "");
  const { code } = transform({ filename: "rd.css", code: Buffer.from(fonts + "\n" + hoverOnly(raw.toString())), minify: true, targets: { chrome: 100 << 16, safari: 15 << 16, firefox: 100 << 16 } });
  fs.mkdirSync(`${outDir}/assets/css`, { recursive: true });
  fs.writeFileSync(`${outDir}/assets/css/rd.css`, code);
  return { before: raw.length, after: code.length };
}
