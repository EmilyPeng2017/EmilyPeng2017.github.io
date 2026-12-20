// Adds a description, share-preview (Open Graph / Twitter) tags, a canonical link
// and a favicon to the main pages and to every blog post.
//   node tools/seo-meta.mjs
// Safe to run any number of times: the tags live between <!-- seo:start --> and
// <!-- seo:end --> and are rewritten in place. Old, broken tags left by the Hexo
// theme (og:url pointing at github.com, "In the Shell", etc.) are removed.
// publish.mjs runs this automatically.
import fs from "node:fs";
import path from "node:path";

const SITE = "https://emilypeng2017.github.io/";
const NAME = "Sai (Emily) Peng";
const DEFAULT_IMAGE = `${SITE}img/og_image.png`;
const root = process.cwd();

const MAIN_PAGES = {
  "index.html": {
    url: SITE,
    title: `${NAME} | Ph.D. Researcher, KU Leuven`,
    description: "Sai (Emily) Peng is a Ph.D. researcher at KU Leuven working on embedded systems, wearable devices, smart sensors and soft robotics for healthcare and rehabilitation.",
    type: "profile",
  },
  "publications.html": {
    title: `Publications | ${NAME}`,
    description: "Peer-reviewed journal and conference papers by Sai (Emily) Peng on 3D-printed piezoresistive sensors, wearable health monitoring and low-power embedded systems.",
  },
  "awards.html": {
    title: `Awards & Honors | ${NAME}`,
    description: "Awards, grants and scholarships received by Sai (Emily) Peng, including an FWO long-term abroad grant and an EWSN student grant.",
  },
  "service.html": {
    title: `Service | ${NAME}`,
    description: "Student supervision and teaching by Sai (Emily) Peng at KU Leuven, spanning embedded systems, wearable health and intelligent sensor design.",
  },
  "blogs.html": {
    title: `Blog | ${NAME}`,
    description: "Blog by Sai (Emily) Peng: seminar notes, paper reading notes, embedded-systems debugging, books, running and life in Belgium.",
  },
};

let updated = 0;

for (const [file, info] of Object.entries(MAIN_PAGES)) {
  const full = path.join(root, file);
  if (!fs.existsSync(full)) continue;
  const html = fs.readFileSync(full, "utf8").replace(/^\uFEFF/, "");
  const url = info.url || SITE + file;
  writeIfChanged(full, applyMeta(html, {
    url,
    title: info.title,
    description: info.description,
    type: info.type || "website",
    image: DEFAULT_IMAGE,
    iconHref: "img/favicon.svg",
  }));
}

for (const file of findPosts()) {
  const rel = path.relative(root, file).split(path.sep);
  const url = SITE + rel.slice(0, -1).map(encodeURIComponent).join("/") + "/";
  const raw = fs.readFileSync(file, "utf8");
  const bom = raw.startsWith("\uFEFF") ? "\uFEFF" : "";
  const html = raw.slice(bom.length);
  const body = mainArticle(html.slice(html.search(/<\/head>/i)));
  const title = postTitle(html);
  const description = firstParagraph(body) || `${title}: a blog post by ${NAME}.`;
  const image = firstImage(body, url);
  writeIfChanged(file, bom + applyMeta(html, {
    url,
    title,
    description,
    type: "article",
    image: image || DEFAULT_IMAGE,
    largeImage: Boolean(image),
    iconHref: "../../../../img/favicon.svg",
  }));
}

console.log(`seo-meta: updated ${updated} page(s).`);

function writeIfChanged(file, html) {
  const before = fs.readFileSync(file, "utf8");
  // Keep Windows (CRLF) line endings if the file already uses them.
  if (before.includes("\r\n")) html = html.replace(/\r?\n/g, "\r\n");
  if (before !== html) {
    fs.writeFileSync(file, html, "utf8");
    updated += 1;
  }
}

function findPosts() {
  const out = [];
  for (const y of list(root).filter((d) => /^\d{4}$/.test(d))) {
    for (const m of list(path.join(root, y)).filter((d) => /^\d{2}$/.test(d))) {
      for (const d of list(path.join(root, y, m)).filter((x) => /^\d{2}$/.test(x))) {
        for (const slug of list(path.join(root, y, m, d))) {
          const f = path.join(root, y, m, d, slug, "index.html");
          if (fs.existsSync(f)) out.push(f);
        }
      }
    }
  }
  return out;
}

function list(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
}

function applyMeta(html, meta) {
  const headEnd = html.search(/<\/head>/i);
  if (headEnd === -1) return html;
  let head = html.slice(0, headEnd);
  const rest = html.slice(headEnd);

  head = head.replace(/\s*<!-- seo:start -->[\s\S]*?<!-- seo:end -->/, "");
  // Drop tags that the block below replaces (mostly broken leftovers from the Hexo theme).
  head = head.replace(/\s*<meta\s+name="description"[^>]*>/gi, "");
  head = head.replace(/\s*<meta\s+property="(?:og:(?:type|title|url|site_name|description|locale|image)|twitter:(?:card|image|image:src|title|description))"[^>]*>/gi, "");
  head = head.replace(/\s*<link\s+rel="canonical"[^>]*>/gi, "");
  // Old theme name -> real name.
  head = head.replace(/ - In the Shell<\/title>/, ` - ${NAME}</title>`);
  head = head.replace(/(content|title)="In the Shell"/g, `$1="${NAME}"`);

  const hasIcon = /<link\s+rel="(?:shortcut )?icon"/i.test(head);
  const tags = [
    `<meta name="description" content="${attr(meta.description)}">`,
    `<link rel="canonical" href="${attr(meta.url)}">`,
    hasIcon ? "" : `<link rel="icon" href="${attr(meta.iconHref)}" type="image/svg+xml">`,
    `<meta property="og:type" content="${meta.type}">`,
    `<meta property="og:site_name" content="${attr(NAME)}">`,
    `<meta property="og:title" content="${attr(meta.title)}">`,
    `<meta property="og:description" content="${attr(meta.description)}">`,
    `<meta property="og:url" content="${attr(meta.url)}">`,
    `<meta property="og:image" content="${attr(meta.image)}">`,
    `<meta name="twitter:card" content="${meta.largeImage ? "summary_large_image" : "summary"}">`,
  ].filter(Boolean);

  return `${head.replace(/\s*$/, "")}\n  <!-- seo:start -->\n  ${tags.join("\n  ")}\n  <!-- seo:end -->\n${rest}`;
}

// Just the post itself: from the first <article> to its </article>, so pictures
// and text from the old theme's sidebar ("Recents" etc.) are never picked up.
function mainArticle(body) {
  const start = body.search(/<article/i);
  if (start === -1) return body;
  const end = body.indexOf("</article>", start);
  return body.slice(start, end === -1 ? undefined : end);
}

function postTitle(html) {
  const m = html.match(/<title>([\s\S]*?)<\/title>/i);
  const t = m ? decode(m[1]).trim() : "";
  return t.replace(/\s+-\s+(?:In the Shell|Sai \(Emily\) Peng)\s*$/, "") || NAME;
}

function firstParagraph(body) {
  // Skip the header/nav; look inside the article if there is one.
  const start = Math.max(0, body.search(/<article|class="post-content"|class="content"/i));
  const re = /<p[^>]*>([\s\S]*?)<\/p>/gi;
  re.lastIndex = start;
  let m;
  while ((m = re.exec(body))) {
    const text = decode(m[1].replace(/<[^>]+>/g, " "))
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1") // leftover markdown links
      .replace(/\s+/g, " ")
      .trim();
    if (/^https?:\/\/\S+$/.test(text)) continue;
    const cjk = (text.match(/[\u3400-\u9fff]/g) || []).length;
    if (text.length >= 60 || cjk >= 20) return clip(text, cjk > text.length / 3 ? 90 : 160);
  }
  return "";
}

function firstImage(body, pageUrl) {
  const start = Math.max(0, body.search(/<article|class="post-content"/i));
  // Skip the donation QR code that the old theme put on every post.
  const m = [...body.slice(start).matchAll(/<img[^>]+src="([^"]+)"/gi)]
    .find((x) => !x[1].startsWith("data:") && !/revolut|donat|qr[-_.]|avatar|logo/i.test(x[1]));
  if (!m) return "";
  try {
    const u = new URL(decode(m[1]), pageUrl);
    return /\.(png|jpe?g|webp|gif)$/i.test(u.pathname) ? u.href : "";
  } catch {
    return "";
  }
}

function clip(text, max) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");
  return (space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,.;:–—-]+$/, "") + "…";
}

function decode(s) {
  return s
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&amp;/g, "&");
}

function attr(s) {
  return String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
