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

const real = ["404.html", "index.html", "interior/index.html", "exterior/index.html", "area/index.html", "seasons/index.html", "stay/index.html", "faq/index.html"];
for (const rel of real) {
  const html = await text(rel);
  if (html.replace(/<script[\s\S]*?<\/script>/gi, "").includes("$")) errors.push(`dollar amount in ${rel}`);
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

const weekday = /\b(?:mon|tues|wednes|thurs|fri|satur|sun)days?\b/i;
const trash = /\btrash\b|\bpick(?:ed|s)?[- ]?up\b/i;
const tenantOnly = [/password/i, /passcode/i, /\bSSID\b/i, /door\s+code/i, /keypad\s+code/i];

/** Visible text plus alt, title and meta content, cut into sentences and blocks. */
function sentences(html) {
  const attributes = [...html.matchAll(/\b(?:alt|title|content)="([^"]*)"/gi)].map((match) => match[1]);
  const visible = html
    .replace(/\s+/g, " ")
    .replace(/<\/?(?:p|li|h[1-6]|div|ul|ol|article|section|title|br|tr)\b[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, " ");
  return [...visible.split("\n"), ...attributes].flatMap((block) => block.split(/(?<=[.!?])\s+/));
}

const built = (await readdir(dist, { recursive: true }))
  .filter((rel) => rel.endsWith(".html") && !stubRels.has(rel));
for (const rel of built) {
  const html = await text(rel);
  for (const pattern of tenantOnly) {
    if (pattern.test(html)) errors.push(`tenant-only detail ${pattern} in ${rel}`);
  }
  for (const sentence of sentences(html)) {
    if (trash.test(sentence) && weekday.test(sentence)) errors.push(`trash pickup day in ${rel}: ${sentence.trim()}`);
  }
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`routes ok (${redirects.length} redirects)`);
