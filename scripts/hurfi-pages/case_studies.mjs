#!/usr/bin/env node
/**
 * Case-study pages, one per client, in both languages.
 *   content/case-studies.mjs  ->  projects/<slug>/index.html      (English, served at /en/projects/<slug>/)
 *                             ->  zh/projects/<slug>/index.html   (Chinese, hand-written, served at /projects/<slug>/)
 * zh_mirror.mjs lists every case in HANDMADE and keeps the Chinese file as it is; scripts/site/build.mjs
 * publishes it and adds the case cards to /projects/ (from the same content file).
 * Header, footer and head scripts come from the Projects page, so the pages match the rest of the site.
 * Images: assets/img/cases/<slug>/ (cover, phone screenshots, brand sheet; from the client case-study folder).
 * Videos: assets/videos/cases/<slug>.mp4 (720p, preload="none", own server: no YouTube, works in China).
 * Styles: hurfi-pages.css (hx-, sc- and cs- classes).
 *
 *   node scripts/hurfi-pages/case_studies.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CASES, PUBLISHED } from "./content/case-studies.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..", "..");
const SITE = "https://hurfi.com";
const rd = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8").replace(/\r\n/g, "\n");
const has = (rel) => fs.existsSync(path.join(ROOT, rel));
const E = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const HX_VER = "20261219a";

const UI = {
  en: {
    tplFile: "projects/index.html", html: "en", locale: "en_US", inLang: "en",
    home: "Home", hub: "Projects", crumbs: "Breadcrumb", visit: "Visit", book: "Book a free consultation", contact: "Contact us",
    inShort: "In short", glance: "At a glance", client: "About the client", challenge: "The challenge", challengeLead: "Three problems the project had to solve.",
    did: "What we did", gallery: "The work", galleryLead: "Screens from the live site and the brand system behind it.",
    phone: (n, i) => `${n} website on a phone, screen ${i}`, brand: (n) => `${n} brand guidelines: logo, colours and type`,
    brandCap: (n) => `${n} brand guidelines.`, video: (n) => `${n} case study video`, videoCap: "Case study video (about 50 seconds).",
    results: "Results", delivered: "What was delivered", takeaways: "What Chinese manufacturers can take from this",
    takeLead: "The same lessons apply when you sell your own products to overseas buyers.",
    faqKicker: "Questions", faqTitle: "Frequently asked questions", sources: "Sources",
    more: "More case studies", all: "All projects", endTitle: "Want a website overseas buyers trust?",
    endText: "A first consultation is free. We look at your website and tell you what would help international buyers find you and send inquiries.",
    squooExtra: { banners: "Store banners", social: "Seasonal social posts", bannerAlt: "Squoobee store banner", socialAlt: (i) => `Squoobee Christmas social post ${i}` },
    published: "Published",
  },
  zh: {
    tplFile: "zh/projects/index.html", html: "zh-Hans", locale: "zh_CN", inLang: "zh-CN",
    home: "首页", hub: "项目案例", crumbs: "面包屑导航", visit: "访问", book: "预约免费咨询", contact: "联系我们",
    inShort: "要点速览", glance: "项目信息", client: "客户介绍", challenge: "项目难点", challengeLead: "这个项目要解决的三个问题。",
    did: "我们做了什么", gallery: "项目展示", galleryLead: "上线网站的页面截图，以及背后的品牌规范。",
    phone: (n, i) => `${n} 网站手机端截图 ${i}`, brand: (n) => `${n} 品牌规范：标志、色彩与字体`,
    brandCap: (n) => `${n} 品牌规范。`, video: (n) => `${n} 案例视频`, videoCap: "案例视频（约50秒）。",
    results: "项目成果", delivered: "交付内容", takeaways: "对中国制造企业的启发",
    takeLead: "把自己的产品卖给海外买家时，这些经验同样适用。",
    faqKicker: "问题", faqTitle: "常见问题", sources: "资料来源",
    more: "更多项目案例", all: "全部项目", endTitle: "想要一个让海外买家信任的网站？",
    endText: "首次咨询免费。我们会看看您的网站，告诉您怎样让海外买家更容易找到您、主动发来询盘。",
    squooExtra: { banners: "店铺横幅", social: "节日社媒图文", bannerAlt: "Squoobee 店铺横幅", socialAlt: (i) => `Squoobee 圣诞节社媒图文 ${i}` },
    published: "发布",
  },
};

/** site link in the source tree: the English page uses /x/, the Chinese twin /zh/x/ */
const local = (u, k) => (k === "zh" && u.startsWith("/") && !u.startsWith("/zh/") ? "/zh" + u : u);
const pageUrl = (c, k) => `${SITE}${k === "zh" ? "/zh" : ""}/projects/${c.slug}/`;
const IMG = (c, f) => `/assets/img/cases/${c.slug}/${f}`;
const VIDEO = (c) => `/assets/videos/cases/${c.slug}.mp4`;

function imgSize(rel) {
  const b = fs.readFileSync(path.join(ROOT, rel));
  if (b.toString("ascii", 0, 4) === "RIFF") { // WebP
    const t = b.toString("ascii", 12, 16);
    if (t === "VP8X") return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
    if (t === "VP8 ") return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
    if (t === "VP8L") { const n = b.readUInt32LE(21); return [1 + (n & 0x3fff), 1 + ((n >> 14) & 0x3fff)]; }
  }
  for (let i = 2; i < b.length;) { // JPEG
    if (b[i] !== 0xff) break;
    const m = b[i + 1], len = b.readUInt16BE(i + 2);
    if (m >= 0xc0 && m <= 0xc3) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    i += 2 + len;
  }
  return [0, 0];
}
const img = (src, alt, cls = "", lazy = true, extra = "") => {
  const [w, h] = imgSize(src.slice(1));
  return `<img src="${src}"${extra} width="${w}" height="${h}" alt="${E(alt)}"${cls ? ` class="${cls}"` : ""}${lazy ? ' loading="lazy" decoding="async"' : ' fetchpriority="high" decoding="async"'}>`;
};

function build(c, k) {
  const X = c[k], U = UI[k], zh = k === "zh", url = pageUrl(c, k);
  const tpl = rd(U.tplFile);
  const ld = (o) => `  <script type="application/ld+json">${JSON.stringify(o)}</script>\n`;
  const org = tpl.match(/  <script type="application\/ld\+json">\{"@context":"https:\/\/schema.org","@type":"Organization"[^\n]*\n/)[0];
  const abs = (p) => SITE + p;
  const shots = [1, 2, 3, 4].map((i) => IMG(c, `shot-${i}.webp`)).filter(has);
  const brand = has(IMG(c, "brand-1400.webp").slice(1)) ? IMG(c, "brand-1400.webp") : null;
  const video = c.video && has(VIDEO(c).slice(1)) ? VIDEO(c) : null;
  const poster = IMG(c, "poster.webp");
  const crumbs = [[U.home, zh ? "/zh/" : "/"], [U.hub, local("/projects/", k)], [c.name, null]];
  const images = [IMG(c, "cover-1200.webp"), IMG(c, "og-1200.jpg"), ...shots.slice(0, 2)].map(abs);

  const jsonld = [
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: crumbs.map(([name, u], i) => ({ "@type": "ListItem", position: i + 1, name, item: u ? SITE + u : url })) },
    { "@context": "https://schema.org", "@type": "Article", "@id": url + "#article", headline: X.h1, description: X.desc, inLanguage: U.inLang,
      articleSection: zh ? "项目案例" : "Case study", mainEntityOfPage: { "@type": "WebPage", "@id": url }, url, datePublished: PUBLISHED, dateModified: PUBLISHED,
      image: images, author: { "@id": SITE + "/#organization" }, publisher: { "@id": SITE + "/#organization" },
      isPartOf: { "@type": "WebSite", name: "Hurfi Global", url: SITE + "/" },
      about: { "@type": "Organization", name: c.name, url: c.site },
      keywords: X.tags.join(", ") },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: X.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
  ];
  if (video) jsonld.push({ "@context": "https://schema.org", "@type": "VideoObject", name: U.video(c.name), description: X.card, inLanguage: U.inLang,
    thumbnailUrl: abs(poster), contentUrl: abs(video), uploadDate: PUBLISHED + "T09:00:00+08:00", publisher: { "@id": SITE + "/#organization" } });

  const headStart = tpl.slice(0, tpl.indexOf("  <title>")).replace(/<!-- Generated by scripts\/hurfi-pages\/zh_mirror\.mjs[^\n]*-->\n?/,
    "<!-- Written by scripts/hurfi-pages/case_studies.mjs (hand-made Chinese twin, kept as is by zh_mirror.mjs). Edit content/case-studies.mjs and rerun; do not edit this file. -->\n");
  let cssLinks = tpl.slice(tpl.indexOf("  <meta name=\"description\""), tpl.indexOf("  <link rel=\"canonical\"")).replace(/^  <meta name="(description|keywords)"[^\n]*\n/gm, "");
  if (!cssLinks.includes("hurfi-pages.css")) cssLinks = cssLinks.replace(/(  <link rel="stylesheet" href="\/assets\/css\/style\.css[^\n]*\n)/, `$1  <link rel="stylesheet" href="/assets/css/hurfi-pages.css?v=${HX_VER}">\n`);
  const og = IMG(c, "og-1200.jpg");
  const head = `${headStart}  <title>${E(X.title)}</title>
  <meta name="description" content="${E(X.desc)}">
${cssLinks}  <link rel="canonical" href="${url}">
  <!-- hurfi:gen:hreflang:start -->
  <link rel="alternate" hreflang="en" href="${pageUrl(c, "en")}">
  <link rel="alternate" hreflang="zh-Hans" href="${pageUrl(c, "zh")}">
  <link rel="alternate" hreflang="x-default" href="${pageUrl(c, "en")}">
  <!-- hurfi:gen:hreflang:end -->
  <meta name="robots" content="index, follow, max-image-preview:large">
  <meta property="og:site_name" content="Hurfi Global">
  <meta property="og:type" content="article">
  <meta property="og:title" content="${E(X.title)}">
  <meta property="og:description" content="${E(X.desc)}">
  <meta property="og:url" content="${url}">
  <meta property="og:locale" content="${U.locale}">
  <meta property="og:image" content="${abs(og)}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${E(X.h1)}">
  <meta property="article:published_time" content="${PUBLISHED}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${E(X.title)}">
  <meta name="twitter:description" content="${E(X.desc)}">
  <meta name="twitter:image" content="${abs(og)}">
${org}${jsonld.map(ld).join("")}`;
  const body = tpl.slice(tpl.indexOf("</head>"), tpl.indexOf("  <main>"));
  const tail = tpl.slice(tpl.indexOf("  </main>") + "  </main>\n".length);

  /* ---------- sections */
  const facts = X.facts.map(([a, b]) => `<div><dt>${E(a)}</dt><dd>${E(b)}</dd></div>`).join("");
  const hero = `    <header class="about-hero hx-hero sc-hero cs-hero">
      <div class="container sc-hero-grid">
        <div class="sc-hero-copy">
          <p class="about-kicker">${E(X.kicker)}</p>
          <h1>${E(X.h1)}</h1>
          <p class="about-hero-lead">${E(X.lead)}</p>
          <ul class="cs-tags">${X.tags.map((t) => `<li>${E(t)}</li>`).join("")}</ul>
          <div class="cta-row hx-cta-row"><a class="btn" href="${local("/book-consultation/", k)}#book-form">${U.book}</a><a class="btn btn-outline" href="${c.site}" target="_blank" rel="noopener">${U.visit} ${E(c.siteLabel)} <span aria-hidden="true">↗</span></a></div>
        </div>
        <figure class="sc-media sc-hero-media cs-cover">${img(IMG(c, "cover-1200.webp"), X.h1, "", false, ` srcset="${IMG(c, "cover-640.webp")} 640w, ${IMG(c, "cover-1200.webp")} 1200w" sizes="(max-width: 960px) 100vw, 560px"`)}</figure>
      </div>
    </header>
    <nav class="hx-crumbs" aria-label="${U.crumbs}"><ol>${crumbs.map(([n, u]) => u ? `<li><a href="${u}">${E(n)}</a></li>` : `<li><span aria-current="page">${E(n)}</span></li>`).join("")}</ol></nav>
`;
  const summary = `    <section class="brief sc-split sc-split--panel cs-summary" aria-labelledby="cs-short">
      <div class="hx-keypoints cs-short">
        <h2 id="cs-short">${U.inShort}</h2>
        <dl>${X.short.map(([a, b]) => `<div><dt>${E(a)}</dt><dd>${E(b)}</dd></div>`).join("")}</dl>
      </div>
      <div class="sc-panel cs-facts">
        <h2>${U.glance}</h2>
        <dl>${facts}</dl>
      </div>
    </section>
`;
  const clientSec = `    <section class="brief sc-split${brand ? "" : " cs-single"}" aria-labelledby="cs-client">
      <div class="sc-split-copy">
        <h2 id="cs-client">${U.client}</h2>
${X.client.map((p) => `        <p>${E(p)}</p>\n`).join("")}${X.context ? `        <p class="cs-context">${E(X.context)}</p>\n` : ""}      </div>
${brand ? `      <figure class="sc-media">${img(brand, U.brand(c.name))}<figcaption>${E(U.brandCap(c.name))}</figcaption></figure>\n` : ""}    </section>
`;
  const challenge = `    <section class="brief sc-features" aria-labelledby="cs-challenge">
      <h2 id="cs-challenge">${U.challenge}</h2>
      <p>${U.challengeLead}</p>
      <div class="sc-grid sc-grid--3">
${X.challenges.map(([h, p], i) => `        <article class="sc-card"><span class="cs-num" aria-hidden="true">0${i + 1}</span><h3>${E(h)}</h3><p>${E(p)}</p></article>\n`).join("")}      </div>
    </section>
`;
  const steps = `    <section class="brief sc-features" aria-labelledby="cs-did">
      <h2 id="cs-did">${U.did}</h2>
      <ol class="sc-steps cs-steps">
${X.steps.map(([h, p], i) => `        <li class="sc-step"><span class="sc-step-n" aria-hidden="true">${i + 1}</span><h3>${E(h)}</h3><p>${E(p)}</p></li>\n`).join("")}      </ol>
    </section>
`;
  // gallery: phone screens (or Squoobee's banners and posts), then the video
  let shotsHtml = "";
  if (shots.length) shotsHtml = `      <ul class="cs-phones">${shots.map((s, i) => `<li>${img(s, U.phone(c.name, i + 1))}</li>`).join("")}</ul>\n`;
  else if (c.slug === "squoobee") {
    const Q = U.squooExtra;
    shotsHtml = `      <div class="cs-banners">${["banner-hero.webp", "banner-2.webp"].map((f) => `<figure class="sc-media">${img(IMG(c, f), Q.bannerAlt)}</figure>`).join("")}</div>
      <h3 class="cs-subhead">${Q.social}</h3>
      <ul class="cs-posts">${[1, 2, 3].map((i) => `<li>${img(IMG(c, `social-${i}.webp`), Q.socialAlt(i))}</li>`).join("")}</ul>
`;
  }
  const videoHtml = video ? `      <figure class="cs-video"><video controls preload="none" playsinline poster="${poster}" width="1280" height="720" aria-label="${E(U.video(c.name))}"><source src="${video}" type="video/mp4"></video><figcaption>${U.videoCap}</figcaption></figure>\n` : "";
  const gallery = `    <section class="brief sc-features cs-gallery" aria-labelledby="cs-gallery">
      <h2 id="cs-gallery">${U.gallery}</h2>
      <p>${U.galleryLead}</p>
${videoHtml}${shotsHtml}    </section>
`;
  const stats = X.stats.length ? `      ${X.statsLabel ? `<p class="cs-stats-label">${E(X.statsLabel)}</p>\n      ` : ""}<div class="sc-stats cs-stats cs-stats--${Math.min(X.stats.length, 4)}">${X.stats.map(([n, l]) => `<div class="sc-stat"><strong>${E(n)}</strong><span>${E(l)}</span></div>`).join("")}</div>\n` : "";
  const results = `    <section class="brief sc-features cs-results" aria-labelledby="cs-results">
      <h2 id="cs-results">${U.results}</h2>
${stats}      <div class="sc-panel cs-delivered">
        <h3>${U.delivered}</h3>
        <ul class="sc-check">${X.delivered.map((d) => `<li>${E(d)}</li>`).join("")}</ul>
      </div>
      <p class="hx-src-note">${E(X.note)}</p>
    </section>
`;
  const take = `    <section class="brief sc-features" aria-labelledby="cs-take">
      <h2 id="cs-take">${U.takeaways}</h2>
      <p>${U.takeLead}</p>
      <div class="sc-grid sc-grid--3">
${X.takeaways.map(([h, p]) => `        <article class="sc-card"><h3>${E(h)}</h3><p>${E(p)}</p></article>\n`).join("")}      </div>
    </section>
`;
  const faq = `    <section class="rk-faq rk-faq-split hx-faq" aria-labelledby="rk-faq-title">
      <div class="rk-faq-grid">
        <div class="rk-faq-copy">
          <p class="rk-kicker">${U.faqKicker}</p>
          <h2 id="rk-faq-title">${U.faqTitle}</h2>
          <div class="rk-faq-list">
${X.faq.map(([q, a], i) => `            <details${i ? "" : " open"}>
              <summary><span>${E(q)}</span><span class="rk-faq-icon" aria-hidden="true"></span></summary>
              <p>${E(a)}</p>
            </details>
`).join("")}          </div>
        </div>
      </div>
    </section>
`;
  const sources = `    <section class="brief hx-sources cs-sources" aria-labelledby="cs-sources">
      <h2 id="cs-sources">${U.sources}</h2>
      <ul class="hx-src-list">${X.sources.map(([t, u]) => `<li><a href="${E(u)}" target="_blank" rel="noopener nofollow">${E(t)}</a></li>`).join("")}</ul>
      <p class="hx-meta">${U.published}${zh ? "：" : ": "}<time datetime="${PUBLISHED}">${zh ? PUBLISHED.replace(/^(\d+)-(\d+)-(\d+)$/, (m, y, mo, d) => `${y}年${+mo}月${+d}日`) : new Date(PUBLISHED + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}</time></p>
    </section>
`;
  // three other cases: the next ones in the list, wrapping around
  const i0 = CASES.indexOf(c);
  const others = [1, 2, 3].map((d) => CASES[(i0 + d) % CASES.length]);
  const more = `    <section class="brief sc-features cs-more" aria-labelledby="cs-more">
      <h2 id="cs-more">${U.more}</h2>
      <ul class="cs-cards cs-cards--3">
${others.map((o) => `        <li class="cs-card"><a href="${local(`/projects/${o.slug}/`, k)}">${img(IMG(o, "cover-640.webp"), o[k].h1)}<span class="cs-card-body"><span class="cs-card-kicker">${E(o[k].tags.join(" · "))}</span><strong>${E(o.name)}</strong><span>${E(o[k].card)}</span></span></a></li>\n`).join("")}      </ul>
      <p class="cs-all"><a class="hx-case-link" href="${local("/projects/", k)}">${U.all} <span aria-hidden="true">→</span></a></p>
    </section>
`;
  const end = `    <section class="brief hx-cta-band" aria-labelledby="endcta-title">
      <h2 id="endcta-title">${E(U.endTitle)}</h2>
      <p>${E(U.endText)}</p>
      <div class="cta-row hx-cta-row"><a class="btn" href="${local("/book-consultation/", k)}#book-form">${U.book}</a><a class="btn btn-outline" href="${local("/contact/", k)}">${U.contact}</a></div>
    </section>
`;
  const main = `  <main>\n${hero}${summary}${clientSec}${challenge}${steps}${gallery}${results}${take}${faq}${sources}${more}${end}  </main>\n`;
  const html = (head + body.replace(/data-page="[^"]*"/, 'data-page="projects"') + main + tail).replace(/<html lang="[^"]*"/, `<html lang="${U.html}"`);
  const rel = `${zh ? "zh/" : ""}projects/${c.slug}/index.html`;
  const file = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const out = html.replace(/\n/g, "\r\n");
  const old = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "";
  if (old !== out) { fs.writeFileSync(file, out); console.log("written:", rel); }
}

for (const c of CASES) { build(c, "en"); build(c, "zh"); }

// llms.txt (English source; build.mjs maps the URLs to /en/): one "## Case studies" section
{
  const sec = "## Case studies\n" + CASES.map((c) => `- [${c.en.title}](${SITE}/projects/${c.slug}/): ${c.en.desc}`).join("\n") + "\n\n";
  const file = path.join(ROOT, "llms.txt");
  const raw = fs.readFileSync(file, "utf8"), crlf = raw.includes("\r\n");
  let s = raw.replace(/\r\n/g, "\n");
  s = /## Case studies\n/.test(s) ? s.replace(/## Case studies\n[\s\S]*?\n\n(?=## )/, sec) : s.replace(/## Guides, city pages and Chinese pages\n/, (m) => sec + m);
  if (crlf) s = s.replace(/\n/g, "\r\n");
  if (s !== raw) { fs.writeFileSync(file, s); console.log("written: llms.txt"); }
}
