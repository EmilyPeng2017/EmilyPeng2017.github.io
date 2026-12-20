// Rebuilds the post list on blogs.html from assets/js/blogs-data.js.
//   node tools/build-blog-index.mjs
// - sorts blogs-data.js newest first, so publishing an older post never jumps the queue
// - writes the list and the year/month timeline straight into blogs.html,
//   so Google, link previews and readers without JavaScript see every post
// - posts without a photo get an icon tile; set "icon": "🎻" on a post in
//   blogs-data.js to choose its icon yourself
// - picks a picture for every post (the post's share image, i.e. its first photo)
//   and uses the small copy in img/thumbs/ when tools/make-thumbs.py has made one
// publish.mjs runs this automatically; you only need it by hand after editing blogs-data.js.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const SITE = "https://emilypeng2017.github.io/";
const DEFAULT_IMAGE = "img/og_image.png";

const root = process.cwd();
const dataPath = path.join(root, "assets", "js", "blogs-data.js");
const pagePath = path.join(root, "blogs.html");

const posts = sortPosts(loadPosts(dataPath)).map(withImage);
fs.writeFileSync(dataPath, `window.BLOG_POSTS = ${JSON.stringify(posts, null, 2)};\n`, "utf8");

let page = fs.readFileSync(pagePath, "utf8").replace(/^\uFEFF/, "");
page = replaceBetween(page, "BLOG-LIST", renderList(posts));
page = replaceBetween(page, "BLOG-TIMELINE", renderTimeline(posts));
page = replaceBetween(page, "BLOG-COUNT", `${posts.length} posts`);
fs.writeFileSync(pagePath, page, "utf8");

console.log(`blogs.html: listed ${posts.length} posts, newest first.`);

export function loadPosts(file) {
  const text = fs.readFileSync(file, "utf8");
  const match = text.match(/window\.BLOG_POSTS\s*=\s*(\[[\s\S]*\]);?\s*$/);
  if (!match) throw new Error(`Could not parse ${file}`);
  return JSON.parse(match[1]);
}

export function sortPosts(list) {
  // Newest first; posts on the same day keep their current relative order.
  return list
    .map((post, index) => ({ post, index }))
    .sort((a, b) => String(b.post.date).localeCompare(String(a.post.date)) || a.index - b.index)
    .map(({ post }) => post);
}

// Adds post.image (site-relative path of the post's picture, "" if none)
// and post.thumb (the small copy to show in the list, "" if none).
function withImage(post) {
  const out = { ...post };
  delete out.image;
  delete out.thumb;
  let image = "";
  try {
    const file = path.join(root, ...decodeURI(post.url).split("/").filter(Boolean), "index.html");
    const html = fs.readFileSync(file, "utf8");
    const m = html.match(/<meta property="og:image" content="([^"]+)"/);
    if (m && m[1].startsWith(SITE)) image = m[1].slice(SITE.length);
  } catch {
    // Post page missing: leave it without a picture.
  }
  if (image === DEFAULT_IMAGE) image = "";
  out.image = image;
  const thumb = image ? `img/thumbs/${thumbName(image)}.jpg` : "";
  out.thumb = thumb && fs.existsSync(path.join(root, thumb)) ? thumb : image;
  return out;
}

// Named after the source picture, so a new picture gets a new thumbnail
// (must match thumb_name() in make-thumbs.py).
function thumbName(image) {
  return crypto.createHash("sha1").update(String(image)).digest("hex").slice(0, 12);
}

function replaceBetween(html, name, content) {
  const re = new RegExp(`(<!-- ${name}:START -->)[\\s\\S]*?(<!-- ${name}:END -->)`);
  if (!re.test(html)) throw new Error(`blogs.html is missing the <!-- ${name}:START --> / <!-- ${name}:END --> markers`);
  return html.replace(re, (_, start, end) => `${start}${content}${end}`);
}

function monthKey(date) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(date)) ? String(date).slice(0, 7) : "unknown";
}

function topCategory(categories) {
  return String(categories || "").split("/")[0].trim() || "other";
}

function renderList(list) {
  const seen = new Set();
  const items = list.map((post) => {
    const month = monthKey(post.date);
    let id = `post-${slugify(post.date + "-" + post.title)}`;
    if (month !== "unknown" && !seen.has(month)) {
      seen.add(month);
      id = `month-${month}`;
    }
    const chip = post.categories ? `<span class="meta-chip">${esc(post.categories)}</span>` : "";
    const category = topCategory(post.categories);
    const picture = post.thumb
      ? `<img src="${esc(post.thumb)}" alt="" loading="lazy" decoding="async">`
      : `<span class="post-thumb-icon">${esc(post.icon || placeholderIcon(post.categories))}</span>`;
    return `
        <article class="publication" id="${esc(id)}" data-month="${esc(month)}" data-category="${esc(category)}">
          <a class="post-thumb${post.thumb ? "" : " post-thumb--empty"}" href="${esc(post.url)}" tabindex="-1" aria-hidden="true">${picture}</a>
          <div class="post-info">
            <h3><a href="${esc(post.url)}">${esc(post.title)}</a></h3>
            <div class="archive-meta"><span class="meta-chip meta-date">${esc(post.date)}</span>${chip}</div>
          </div>
        </article>`;
  });
  return items.join("") + "\n        ";
}

function placeholderIcon(categories) {
  const c = String(categories || "").toLowerCase();
  if (c.includes("run")) return "🏃";
  if (c.includes("seminar") || c.includes("workshop")) return "🎤";
  if (c.includes("embedded")) return "🔧";
  if (c.includes("reading") || c.includes("book") || c.includes("paper")) return "📚";
  if (c.includes("literature") || c.includes("research")) return "🔬";
  if (c.includes("life")) return "🌿";
  return "✏️";
}

function renderTimeline(list) {
  const years = new Map();
  for (const post of list) {
    const month = monthKey(post.date);
    if (month === "unknown") continue;
    const year = month.slice(0, 4);
    if (!years.has(year)) years.set(year, { count: 0, months: new Map() });
    const y = years.get(year);
    y.count += 1;
    y.months.set(month, (y.months.get(month) || 0) + 1);
  }
  const fmt = new Intl.DateTimeFormat("en", { month: "short", timeZone: "UTC" });
  const out = [...years.entries()]
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([year, y]) => {
      const months = [...y.months.entries()].sort(([a], [b]) => b.localeCompare(a));
      const monthLinks = months.map(([m, count]) => {
        const label = fmt.format(new Date(`${m}-01T00:00:00Z`));
        return `
            <a class="timeline-month" href="#month-${m}" data-month-link="${m}"><span>${label}</span><span class="timeline-count">${count}</span></a>`;
      }).join("");
      return `
          <div class="timeline-year">
            <a class="timeline-year-link" href="#month-${months[0][0]}"><span>${year}</span><span class="timeline-count">${y.count}</span></a>
            <div class="timeline-months">${monthLinks}
            </div>
          </div>`;
    });
  return out.join("") + "\n        ";
}

function slugify(value) {
  return String(value).trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "post";
}

function esc(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
