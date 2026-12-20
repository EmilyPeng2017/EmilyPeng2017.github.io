// The post list and timeline are written into blogs.html by tools/build-blog-index.mjs.
// This script only adds extras on top: search, category filters and the
// "you are here" highlight in the timeline. If the static list is ever missing,
// it falls back to drawing the list from window.BLOG_POSTS.
document.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("blog-list");
  const counter = document.getElementById("blog-count");
  const timeline = document.getElementById("blog-timeline");
  if (!container) return;

  if (!container.querySelector(".publication")) {
    renderFallback(container, timeline, counter);
  }

  const articles = Array.from(container.querySelectorAll(".publication"));
  if (!articles.length) {
    container.innerHTML = "<p>No posts found.</p>";
    return;
  }

  setupFilters(container, articles, counter, timeline);
  if (timeline) trackActiveMonth(timeline, articles);
});

function setupFilters(container, articles, counter, timeline) {
  const total = articles.length;
  const counts = {};
  articles.forEach((a) => {
    const c = a.dataset.category || "other";
    counts[c] = (counts[c] || 0) + 1;
  });
  const categories = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);

  const bar = document.createElement("div");
  bar.className = "blog-filters";
  bar.innerHTML = `
    <input type="search" class="blog-search" placeholder="Search posts…" aria-label="Search posts">
    <div class="blog-chips" role="group" aria-label="Filter by category">
      <button type="button" class="blog-chip is-active" data-category="">All <span>${total}</span></button>
      ${categories.map((c) => `<button type="button" class="blog-chip" data-category="${escapeHtml(c)}">${escapeHtml(c)} <span>${counts[c]}</span></button>`).join("")}
    </div>`;
  container.parentNode.insertBefore(bar, container);

  const input = bar.querySelector(".blog-search");
  const chips = Array.from(bar.querySelectorAll(".blog-chip"));
  const empty = document.createElement("p");
  empty.className = "blog-empty";
  empty.textContent = "No posts match.";
  empty.hidden = true;
  container.appendChild(empty);

  let category = "";
  const apply = () => {
    const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    let shown = 0;
    articles.forEach((a) => {
      const text = a.textContent.toLowerCase();
      const ok = (!category || a.dataset.category === category) && words.every((w) => text.includes(w));
      a.hidden = !ok;
      if (ok) shown += 1;
    });
    empty.hidden = shown > 0;
    if (counter) counter.textContent = shown === total ? `${total} posts` : `${shown} of ${total} posts`;
  };

  input.addEventListener("input", apply);
  chips.forEach((chip) => chip.addEventListener("click", () => {
    category = chip.dataset.category;
    chips.forEach((c) => c.classList.toggle("is-active", c === chip));
    apply();
  }));

  // Jumping to a month from the timeline clears any filter so the target is visible.
  if (timeline) {
    timeline.addEventListener("click", (event) => {
      if (!event.target.closest("a")) return;
      if (input.value || category) {
        input.value = "";
        category = "";
        chips.forEach((c, i) => c.classList.toggle("is-active", i === 0));
        apply();
      }
    });
  }
}

function trackActiveMonth(timeline, articles) {
  const links = Array.from(timeline.querySelectorAll("[data-month-link]"));
  if (!links.length || !("IntersectionObserver" in window)) return;

  const setActive = (month) => {
    links.forEach((link) => link.classList.toggle("is-active", link.dataset.monthLink === month));
  };

  const observer = new IntersectionObserver((entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
    if (visible) setActive(visible.target.dataset.month);
  }, { rootMargin: "-20% 0px -70% 0px", threshold: 0 });

  articles.forEach((a) => observer.observe(a));
  setActive(articles[0].dataset.month);
}

// ---- Fallback rendering (only used if blogs.html has no static list) ----

function renderFallback(container, timeline, counter) {
  const posts = (Array.isArray(window.BLOG_POSTS) ? window.BLOG_POSTS.slice() : [])
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));
  if (counter) counter.textContent = `${posts.length} posts`;

  const seen = new Set();
  container.innerHTML = posts.map((post) => {
    const month = /^\d{4}-\d{2}-\d{2}$/.test(String(post.date)) ? String(post.date).slice(0, 7) : "unknown";
    let id = `post-${slugify(post.date + "-" + post.title)}`;
    if (month !== "unknown" && !seen.has(month)) { seen.add(month); id = `month-${month}`; }
    const category = String(post.categories || "").split("/")[0].trim() || "other";
    const chip = post.categories ? `<span class="meta-chip">${escapeHtml(post.categories)}</span>` : "";
    const picture = post.thumb
      ? `<img src="${escapeHtml(post.thumb)}" alt="" loading="lazy" decoding="async">`
      : `<span class="post-thumb-icon">${escapeHtml(post.icon || "✏️")}</span>`;
    return `
      <article class="publication" id="${escapeHtml(id)}" data-month="${escapeHtml(month)}" data-category="${escapeHtml(category)}">
        <a class="post-thumb${post.thumb ? "" : " post-thumb--empty"}" href="${escapeHtml(post.url)}" tabindex="-1" aria-hidden="true">${picture}</a>
        <div class="post-info">
          <h3><a href="${escapeHtml(post.url)}">${escapeHtml(post.title)}</a></h3>
          <div class="archive-meta"><span class="meta-chip meta-date">${escapeHtml(post.date)}</span>${chip}</div>
        </div>
      </article>`;
  }).join("");

  if (!timeline || timeline.children.length) return;
  const fmt = new Intl.DateTimeFormat("en", { month: "short", timeZone: "UTC" });
  const years = {};
  posts.forEach((post) => {
    const m = String(post.date).slice(0, 7);
    if (!/^\d{4}-\d{2}$/.test(m)) return;
    const y = (years[m.slice(0, 4)] ||= { count: 0, months: {} });
    y.count += 1;
    y.months[m] = (y.months[m] || 0) + 1;
  });
  timeline.innerHTML = Object.keys(years).sort().reverse().map((year) => {
    const months = Object.keys(years[year].months).sort().reverse();
    return `
      <div class="timeline-year">
        <a class="timeline-year-link" href="#month-${months[0]}"><span>${year}</span><span class="timeline-count">${years[year].count}</span></a>
        <div class="timeline-months">${months.map((m) => `
          <a class="timeline-month" href="#month-${m}" data-month-link="${m}"><span>${fmt.format(new Date(m + "-01T00:00:00Z"))}</span><span class="timeline-count">${years[year].months[m]}</span></a>`).join("")}
        </div>
      </div>`;
  }).join("");
}

function slugify(value) {
  return String(value).trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "post";
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
