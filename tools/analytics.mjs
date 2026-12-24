// Adds the GoatCounter visitor-statistics snippet to every page of the site.
//   node tools/analytics.mjs
// Safe to run any number of times: the snippet lives between <!-- analytics:start -->
// and <!-- analytics:end --> and is rewritten in place. publish.mjs (and so publish.bat
// and the GitHub build) runs this automatically, so new posts are counted too.
// Statistics: https://emilypeng.goatcounter.com
import fs from "node:fs";
import path from "node:path";

const SNIPPET =
  '<script data-goatcounter="https://emilypeng.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>';
const SKIP = new Set([".git", ".github", "_private", "source-archive", "node_modules", "tools", "public", "source", "themes"]);
const root = process.cwd();

let updated = 0;
let total = 0;
for (const file of htmlFiles(root)) {
  const before = fs.readFileSync(file, "utf8");
  if (!/<\/head>/i.test(before)) continue; // not a full page (e.g. a fragment)
  total += 1;
  const nl = before.includes("\r\n") ? "\r\n" : "\n";
  // Remove any existing block, then insert it right after the opening <head> tag,
  // so it never trades places with the share tags that seo-meta.mjs appends at the end.
  const clean = before.replace(/[ \t]*<!-- analytics:start -->[\s\S]*?<!-- analytics:end -->[ \t]*\r?\n?/g, "");
  const open = clean.match(/<head[^>]*>[ \t]*\r?\n?/i);
  if (!open) continue;
  const at = open.index + open[0].length;
  const block = `  <!-- analytics:start -->${nl}  ${SNIPPET}${nl}  <!-- analytics:end -->${nl}`;
  const after = clean.slice(0, at) + (open[0].endsWith("\n") ? "" : nl) + block + clean.slice(at);
  if (after !== before) {
    fs.writeFileSync(file, after, "utf8");
    updated += 1;
  }
}
console.log(`analytics: ${total} page(s) checked, ${updated} updated.`);

function* htmlFiles(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* htmlFiles(full);
    else if (entry.name.endsWith(".html")) yield full;
  }
}
