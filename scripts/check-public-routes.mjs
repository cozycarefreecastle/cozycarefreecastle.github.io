import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const dist = path.join(root, "dist");
const zillow = "https://www.zillow.com/homes/126-Carefree-Pl-Pagosa-Springs,-CO-81147_rb";
const pages = ["index.html", "interior/index.html", "exterior/index.html", "nearby/index.html", "faq/index.html", "privacy/index.html", "404.html"];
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

const real = ["404.html", "index.html", "interior/index.html", "exterior/index.html", "nearby/index.html", "faq/index.html", "privacy/index.html"];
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

const home = await text("index.html");
if (!/listing may be absent when the house is not being offered for rent/i.test(home)) errors.push("home page Book block missing the listing sentence");
for (const rel of real) {
  if (/available now|vacant|for rent now/i.test(await text(rel))) errors.push(`${rel} claims a vacancy`);
}

const gtagUrl = /<script\b[^>]*src="https:\/\/www\.googletagmanager\.com\/gtag\/js\?id=([^"]*)"/gi;
for (const rel of real.filter((name) => name !== "404.html")) {
  const ids = [...(await text(rel)).matchAll(gtagUrl)].map((match) => match[1]);
  if (ids.length !== 1) errors.push(`${rel} loads the Google Analytics script ${ids.length} times, expected once`);
  else if (!/^G-[A-Z0-9]{6,}$/.test(ids[0])) errors.push(`${rel} has Google Analytics id "${ids[0]}", which is not a real measurement id`);
}
for (const rel of stubRels) {
  if (/googletagmanager/i.test(await text(rel))) errors.push(`redirect stub ${rel} loads Google Analytics`);
}

for (const rel of real.filter((name) => name !== "404.html")) {
  if (!/<footer\b[\s\S]*<a\b[^>]*href="\/privacy"/i.test(await text(rel))) errors.push(`${rel} footer has no link to /privacy`);
}
const privacy = await text("privacy/index.html");
if (!privacy.includes("https://tools.google.com/dlpage/gaoptout")) errors.push("privacy page is missing the Google Analytics opt-out link");
if (/REPLACE-ME/.test(privacy)) errors.push("privacy page still has a placeholder contact address");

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

const host = "https://cozycarefreecastle.com";

async function exists(file) {
  try {
    return (await stat(file)).isFile();
  } catch {
    return false;
  }
}

/** True when a local URL path points at a file GitHub Pages would serve. */
async function resolves(from, ref) {
  let pathname = decodeURIComponent(ref.split(/[?#]/)[0]);
  if (!pathname) return true;
  pathname = pathname.startsWith("/") ? pathname : path.posix.join(path.posix.dirname(`/${from}`), pathname);
  const target = path.join(dist, pathname);
  if (pathname.endsWith("/")) return exists(path.join(target, "index.html"));
  return (await exists(target)) || (await exists(path.join(target, "index.html")));
}

const references = /\b(href|src|srcset)="([^"]*)"/gi;
for (const rel of built) {
  const html = await text(rel);
  for (const [, attribute, value] of html.matchAll(references)) {
    const parts = attribute.toLowerCase() === "srcset" ? value.split(",").map((part) => part.trim().split(/\s+/)[0]) : [value];
    for (const part of parts) {
      if (!part || /^(?:#|mailto:|tel:|data:|javascript:)/i.test(part)) continue;
      if (/^https?:\/\/(?:localhost|127\.0\.0\.1|[^/]*\.github\.io)\b/i.test(part)) errors.push(`${part} in ${rel} points at a development or github.io address`);
      const local = part.startsWith(host) ? part.slice(host.length) || "/" : /^[a-z][a-z0-9+.-]*:|^\/\//i.test(part) ? undefined : part;
      if (local !== undefined && !(await resolves(rel, local))) errors.push(`broken local reference ${part} in ${rel}`);
    }
  }
  const canonical = html.match(/<link\b[^>]*rel="canonical"[^>]*href="([^"]*)"/i)?.[1];
  if (canonical !== undefined && !canonical.startsWith(`${host}/`)) errors.push(`canonical ${canonical} in ${rel} is not on ${host}`);
}

const cname = (await readFile(path.join(dist, "CNAME"), "utf8").catch(() => "")).trim();
if (cname !== "cozycarefreecastle.com") errors.push(`dist/CNAME is "${cname}", expected cozycarefreecastle.com`);
if (!(await exists(path.join(dist, ".nojekyll")))) errors.push("missing dist/.nojekyll");

for (const sitemap of (await readdir(dist)).filter((name) => /^sitemap.*\.xml$/.test(name))) {
  for (const [, loc] of (await text(sitemap)).matchAll(/<loc>([^<]*)<\/loc>/g)) {
    if (!loc.startsWith(`${host}/`)) errors.push(`${sitemap} lists ${loc}, which is not on ${host}`);
  }
}
if (!/^Sitemap: https:\/\/cozycarefreecastle\.com\/sitemap-index\.xml$/m.test(await text("robots.txt"))) errors.push("robots.txt does not name the sitemap");

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`routes ok (${redirects.length} redirects)`);
