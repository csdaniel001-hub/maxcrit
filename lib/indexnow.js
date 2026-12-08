#!/usr/bin/env node
// Tells IndexNow (Bing and the other engines that share it; not Google) which pages changed in this deploy.
// Usage: node lib/indexnow.js [<previous-commit-sha>] [--all] [--dry-run]
//   with a previous commit: pages whose source file changed since then, plus the home and news pages
//   without one:            pages whose sitemap lastmod is within the last 24 hours
//   --all:                  every URL in the sitemap (first-time submission)
// Never fails the deploy: any problem is logged and the script exits 0.
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import site from "../src/_data/site.js";

const args = process.argv.slice(2);
const dry = args.includes("--dry-run");
const all = args.includes("--all");
const before = args.find((a) => /^[0-9a-f]{7,40}$/.test(a) && !/^0+$/.test(a));

function sitemap() {
  const xml = fs.readFileSync("_site/sitemap.xml", "utf8");
  return [...xml.matchAll(/<url><loc>([^<]+)<\/loc>(?:<lastmod>([^<]+)<\/lastmod>)?/g)].map((m) => ({ loc: m[1], lastmod: m[2] }));
}

function changedSlugs() {
  const out = execFileSync("git", ["diff", "--name-only", "--diff-filter=AM", before, "HEAD", "--", "src/content"], { encoding: "utf8" });
  return out.split("\n").filter((f) => f.endsWith(".md")).map((f) => f.split("/").pop().replace(/\.md$/, ""));
}

async function main() {
  const host = new URL(site.url).host;
  const entries = sitemap();
  let urls;
  let how;
  if (all) {
    urls = entries.map((e) => e.loc);
    how = "every sitemap URL";
  } else {
    let slugs = null;
    if (before) {
      try { slugs = new Set(changedSlugs()); } catch (e) { console.log("indexnow: git diff failed (" + String(e.message).split("\n")[0] + "), using sitemap dates"); }
    }
    if (slugs) {
      urls = entries.filter((e) => slugs.has(e.loc.split("/").pop())).map((e) => e.loc);
      how = "pages changed since " + before.slice(0, 7);
    } else {
      const cutoff = Date.now() - 24 * 3600 * 1000;
      urls = entries.filter((e) => e.lastmod && Date.parse(e.lastmod) >= cutoff).map((e) => e.loc);
      how = "pages modified in the last 24 hours";
    }
    if (urls.length) urls.unshift(site.url + "/", site.url + "/news");
    urls = [...new Set(urls)];
  }
  if (!urls.length) { console.log("indexnow: nothing to submit (" + how + ")"); return; }
  const body = { host, key: site.indexnowKey, keyLocation: site.url + "/" + site.indexnowKey + ".txt", urlList: urls.slice(0, 10000) };
  console.log("indexnow: " + body.urlList.length + " URL(s), " + how);
  body.urlList.slice(0, 12).forEach((u) => console.log("  " + u));
  if (dry) { console.log("indexnow: dry run, nothing sent"); return; }
  const res = await fetch("https://api.indexnow.org/indexnow", { method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" }, body: JSON.stringify(body) });
  console.log("indexnow: response " + res.status + " " + res.statusText);
}

main().catch((e) => console.log("indexnow: skipped (" + e.message + ")"));
