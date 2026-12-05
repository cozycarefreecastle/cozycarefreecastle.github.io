import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const dist = path.join(root, "dist");
const zillow = "https://www.zillow.com/homes/126-Carefree-Pl-Pagosa-Springs,-CO-81147_rb";
const pages = ["index.html", "interior/index.html", "exterior/index.html", "area/index.html", "seasons/index.html", "stay/index.html", "faq/index.html", "404.html"];
const errors = [];

async function text(rel) {
  try {
    return await readFile(path.join(dist, rel), "utf8");
  } catch {
    errors.push(`missing dist/${rel}`);
    return "";
  }
}

for (const rel of pages) await text(rel);

const redirects = JSON.parse(await readFile(path.join(root, "src/content/redirects.json"), "utf8"));
const stubRels = new Set();
for (const entry of redirects) {
  const rel = `${entry.from.replace(/^\//, "")}/index.html`;
  stubRels.add(rel);
  const html = await text(rel);
  const refresh = `url=${entry.to}`;
  if (!html.includes(refresh) || !html.includes(`location.replace("${entry.to}")`)) {
    errors.push(`redirect ${entry.from} does not target ${entry.to}`);
  }
}

const real = ["index.html", "interior/index.html", "exterior/index.html", "area/index.html", "seasons/index.html", "stay/index.html", "faq/index.html"];
for (const rel of real) {
  const html = await text(rel);
  if (html.includes("$")) errors.push(`dollar amount in ${rel}`);
  const anchors = [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)];
  for (const match of anchors) {
    const attrs = match[1];
    const visible = match[2].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
    if (visible.toLowerCase() !== "book") continue;
    const href = attrs.match(/href="([^"]*)"/)?.[1];
    if (href !== zillow) errors.push(`Book href ${href} in ${rel}`);
  }
}

const stay = await text("stay/index.html");
if (!/when the property is listed/i.test(stay)) errors.push("stay page missing listing sentence");
if (/available now|vacant|for rent now/i.test(stay)) errors.push("stay page claims a vacancy");

const weekday = "(?:mon|tues|wednes|thurs|fri|satur|sun)days?";
const trash = "(?:trash|pick[- ]?up)";
const gap = "\\W+(?:\\w+\\W+){0,3}?";
const tenantOnly = [
  /password/i,
  /passcode/i,
  /\bSSID\b/i,
  /door\s+code/i,
  /keypad\s+code/i,
  new RegExp(`\\b${trash}\\b${gap}${weekday}\\b`, "i"),
  new RegExp(`\\b${weekday}\\b${gap}${trash}\\b`, "i"),
];
const built = (await readdir(dist, { recursive: true }))
  .filter((rel) => rel.endsWith(".html") && !stubRels.has(rel));
for (const rel of built) {
  const html = await text(rel);
  const visible = html.replace(/<[^>]+>/g, " ");
  for (const pattern of tenantOnly) {
    if (pattern.test(html) || pattern.test(visible)) errors.push(`tenant-only detail ${pattern} in ${rel}`);
  }
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`routes ok (${redirects.length} redirects)`);
