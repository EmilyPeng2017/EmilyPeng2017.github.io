// Generates HTML for posts in source-archive/_posts that are new or edited
// since they were last published. Run from the repo root:
//   node tools/publish.mjs              -> new/edited posts only
//   node tools/publish.mjs my-post.md   -> also force this post (even a legacy one)
// Posts marked "legacy" in tools/published.json were built by the old Hexo
// setup; they are never regenerated automatically, so their look stays as is.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";

const root = process.cwd();
const postsDir = path.join(root, "source-archive", "_posts");
const stateFile = path.join(root, "tools", "published.json");
const forced = process.argv.slice(2).filter((a) => !a.startsWith("--")).map((a) => path.basename(a));

const state = fs.existsSync(stateFile) ? JSON.parse(fs.readFileSync(stateFile, "utf8")) : {};
// Line endings are ignored, so a post checked out on Windows (CRLF) and on GitHub (LF)
// counts as the same post.
const hash = (file) =>
  crypto.createHash("sha1").update(fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n")).digest("hex");
const files = fs.readdirSync(postsDir).filter((f) => f.endsWith(".md")).sort();
const save = () => fs.writeFileSync(stateFile, JSON.stringify(state, null, 2) + "\n");

const todo = [];
const skipped = [];
for (const name of files) {
  const h = hash(path.join(postsDir, name));
  const entry = state[name];
  const changed = !entry || entry.hash !== h;
  if (forced.includes(name)) todo.push([name, h]);
  else if (changed && entry && entry.legacy) skipped.push(name);
  else if (changed) todo.push([name, h]);
}

for (const name of skipped) {
  console.log(`! Skipped ${name}: it is an older post built with Hexo, so it is not regenerated automatically.`);
  console.log(`  To regenerate it anyway (its page will switch to the new layout): publish.bat ${name}`);
}

const runNode = (script) =>
  execFileSync(process.execPath, [path.join("tools", script)], { stdio: "inherit", cwd: root });

const makeThumbs = () => {
  // Optional: needs Python with Pillow (pip install pillow). Without it, the blog
  // list simply shows the full-size picture for new posts.
  for (const python of ["py", "python", "python3"]) {
    try {
      execFileSync(python, [path.join("tools", "make-thumbs.py")], { stdio: "inherit", cwd: root });
      return;
    } catch {
      // try the next name
    }
  }
  console.log("(Skipped thumbnails: Python with Pillow not found. The list will use full-size pictures.)");
};

const refreshSite = () => {
  // Description/share tags and visitor statistics on every page, then the static post list with pictures on blogs.html.
  runNode("seo-meta.mjs");
  runNode("analytics.mjs");
  runNode("build-blog-index.mjs");
  makeThumbs();
  runNode("build-blog-index.mjs");
};

if (todo.length === 0) {
  console.log("No new or edited posts to generate.");
  refreshSite();
  process.exit(0);
}

for (const [name, h] of todo) {
  console.log(`\n> ${name}`);
  execFileSync(process.execPath, [path.join("tools", "generate-static-post.mjs"), path.join("source-archive", "_posts", name)], { stdio: "inherit", cwd: root });
  state[name] = { hash: h };
  save();
}
console.log(`\nGenerated ${todo.length} post(s).`);
refreshSite();
