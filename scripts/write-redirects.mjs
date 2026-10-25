import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const redirects = JSON.parse(
  await readFile(path.join(root, "src/content/redirects.json"), "utf8"),
);

const site = "https://cozycarefreecastle.com";

for (const entry of redirects) {
  const from = entry.from.replace(/^\//, "");
  const dir = path.join(root, "dist", from);
  await mkdir(dir, { recursive: true });
  const target = entry.to;
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Redirecting…</title>
<link rel="canonical" href="${site}${target}">
<meta http-equiv="refresh" content="0;url=${target}">
<script>location.replace("${target}")</script>
</head>
<body>
<p><a href="${target}">Continue</a></p>
</body>
</html>
`;
  await writeFile(path.join(dir, "index.html"), html);
}

console.log(`wrote ${redirects.length} redirect stubs`);
