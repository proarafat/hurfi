#!/usr/bin/env node
/**
 * Bilingual opinion piece "What if China had never become the world's factory?" by Yasir Arafat.
 *   content/china-factory.en.md  ->  insights/what-if-china-never-became-worlds-factory/index.html     (English)
 *   content/china-factory.zh.md  ->  zh/insights/what-if-china-never-became-worlds-factory/index.html  (Chinese, hand-written)
 * zh_mirror.mjs lists the page in HANDMADE and keeps the Chinese file as it is; scripts/site/build.mjs
 * then publishes the Chinese page at / and the English one at /en/.
 * The header, footer and head scripts are copied from the CBAM insight page, so the page matches the other guides.
 * Images (assets/img/opt/wf-*): photos under the Unsplash License, chart by Our World in Data (CC BY 4.0).
 * The credits are kept in the captions: do not remove them.
 *
 * Markdown subset in the content files: "## heading", "- item", "**bold**", "[text](url)",
 * "!fig key | caption", and "**Question?** answer" paragraphs after the FAQ heading.
 *
 *   node scripts/hurfi-pages/insight_china_factory.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..", "..");
const SITE = "https://hurfi.com";
const SLUG = "what-if-china-never-became-worlds-factory";
const PUBLISHED = "2026-12-11";
const rd = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8").replace(/\r\n/g, "\n");
const E = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const FIGS = {
  shenzhen: { src: "/assets/img/opt/wf-shenzhen-1600.webp", small: "/assets/img/opt/wf-shenzhen-800.webp", w: 1600, h: 1068,
    alt: { en: "Shenzhen's Houhai skyline in Nanshan District, seen across the water", zh: "深圳南山区后海天际线" } },
  containers: { src: "/assets/img/opt/wf-containers-1200.webp", small: "/assets/img/opt/wf-containers-800.webp", w: 1200, h: 800,
    alt: { en: "Cranes loading colorful shipping containers at a port", zh: "港口起重机装卸彩色集装箱" } },
  solar: { src: "/assets/img/opt/wf-solar-prices-850.webp", w: 850, h: 600,
    alt: { en: "Line chart showing solar module prices falling from about $128 per watt in 1975 to $0.26 in 2024", zh: "光伏组件价格从1975年每瓦约128美元降至2024年0.26美元的折线图" } },
};

const LANG = {
  en: {
    file: `insights/${SLUG}/index.html`, url: `${SITE}/insights/${SLUG}/`, tpl: "insights/cbam-for-chinese-exporters/index.html",
    md: "content/china-factory.en.md", html: "en", locale: "en_US", inLang: "en",
    title: "What If China Had Never Become the World's Factory? | Hurfi Global",
    h1: "What if China had never become the world's factory?",
    description: "China makes about 28% of the world's manufacturing value. What cheaper solar, phones and EVs from China meant for developing countries, with data.",
    lead: "China makes about 28% of the world's manufacturing value. What did cheaper solar panels, phones and electric cars from China mean for the rest of the world, and above all for developing countries? A look at the data, including the costs.",
    byline: "By Yasir Arafat, founder of Hurfi Global", date: "11 December 2026",
    kicker: "Insights", home: "Home", hub: "Insights", crumbsLabel: "Breadcrumb", toc: "On this page", related: "Related reading",
    faqKicker: "Questions", faqTitle: "Frequently asked questions", book: "Book a Consultation", contact: "Contact us", work: "See our work",
    endTitle: "Want overseas buyers to find your factory?", endText: "A first consultation is free. We will look at your website and tell you what would help international buyers find you and send inquiries.",
    thumb: "/assets/img/opt/wf-thumb-en-1200.jpg", thumbAlt: "What if China had never become the world's factory? Shenzhen skyline at dusk",
    rel: [["/insights/china-export-markets-2025/", "Where Chinese manufacturing exports grew and fell in 2025"], ["/insights/market-pages-for-asean-middle-east-africa/", "Market pages for buyers in ASEAN, the Middle East and Africa"], ["/insights/cbam-for-chinese-exporters/", "CBAM for Chinese exporters"], ["/insights/", "All insights"]],
    svc: [["/services/website-development/", "Website Development"], ["/services/seo/", "SEO"], ["/services/digital-marketing/", "Digital Marketing"]],
    svcTitle: "Services",
  },
  zh: {
    file: `zh/insights/${SLUG}/index.html`, url: `${SITE}/zh/insights/${SLUG}/`, tpl: "zh/insights/cbam-for-chinese-exporters/index.html",
    md: "content/china-factory.zh.md", html: "zh-Hans", locale: "zh_CN", inLang: "zh-CN",
    title: "如果中国从未成为“世界工厂”，世界会是什么样？ | Hurfi Global",
    h1: "如果中国从未成为“世界工厂”，世界会是什么样？",
    description: "中国制造约占全球制造业增加值的28%。便宜的光伏、手机和电动汽车，对发展中国家意味着什么？用数据说话。",
    lead: "中国制造约占全球制造业增加值的28%。便宜的光伏、手机和电动汽车，对世界其他地方、尤其是发展中国家意味着什么？用数据说话，也不回避代价。",
    byline: "作者：Yasir Arafat，Hurfi Global 创始人", date: "2026年12月11日",
    kicker: "洞察", home: "首页", hub: "洞察", crumbsLabel: "面包屑导航", toc: "本页内容", related: "延伸阅读",
    faqKicker: "问题", faqTitle: "常见问题", book: "预约咨询", contact: "联系我们", work: "查看我们的作品",
    endTitle: "想让海外买家找到您的工厂？", endText: "首次咨询免费。我们会看看您的网站，告诉您怎样让海外买家更容易找到您、主动发来询盘。",
    thumb: "/assets/img/opt/wf-thumb-zh-1200.jpg", thumbAlt: "如果中国从未成为“世界工厂”？黄昏时的深圳天际线",
    keywords: "中国制造,世界工厂,全球化,光伏,新能源汽车,外贸,制造业增加值,发展中国家",
    rel: [["/insights/china-export-markets-2025/", "2025年中国出口市场"], ["/insights/market-pages-for-asean-middle-east-africa/", "如何为东盟、中东和非洲市场打造专属页面"], ["/insights/cbam-for-chinese-exporters/", "CBAM与中国出口企业"], ["/insights/", "全部洞察"]],
    svc: [["/services/website-development/", "外贸网站建设"], ["/services/seo/", "SEO优化"], ["/services/digital-marketing/", "数字营销"]],
    svcTitle: "服务",
  },
};

/** site link in the source tree: the English page uses /x/, the Chinese twin /zh/x/ */
function siteHref(u, k) {
  let p = u.replace(/^https:\/\/hurfi\.com/, "");
  if (k === "en") p = p.replace(/^\/en(\/|$)/, "/");
  if (p === "") p = "/";
  return k === "zh" && !p.startsWith("/zh/") ? "/zh" + p : p;
}
const local = (u, k) => (u.startsWith("/") ? siteHref(u, k) : u);

function inline(s, k) {
  return E(s)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, a, u) => {
      u = u.replace(/&amp;/g, "&");
      if (/^https:\/\/hurfi\.com/.test(u)) return `<a href="${E(siteHref(u, k))}">${a}</a>`;
      return `<a href="${E(u)}" target="_blank" rel="noopener">${a}</a>`;
    });
}
const plainText = (s) => s.replace(/\*\*(.+?)\*\*/g, "$1").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");

function figure(key, caption, k, hero) {
  const f = FIGS[key];
  const srcset = f.small ? ` srcset="${f.small} ${f.small.match(/-(\d+)\.webp$/)[1]}w, ${f.src} ${f.w}w" sizes="(max-width: 860px) 100vw, 760px"` : "";
  const load = hero ? ' fetchpriority="high" decoding="async"' : ' loading="lazy" decoding="async"';
  return `      <figure class="hx-figure">
        <img src="${f.src}"${srcset} width="${f.w}" height="${f.h}" alt="${E(f.alt[k])}"${load}>
        <figcaption>${inline(caption, k)}</figcaption>
      </figure>
`;
}

/** section ids come from the English headings, so both languages share the same anchors */
function parse(k, ids = []) {
  const blocks = rd(path.join("scripts/hurfi-pages", LANG[k].md)).trim().split(/\n{2,}/);
  const out = { secs: [], faq: [], hero: null, intro: [] };
  let cur = null, inFaq = false, n = 0;
  for (const b of blocks) {
    const lines = b.split("\n");
    if (b.startsWith("## ")) {
      const h = b.slice(3).trim();
      if (/^(Frequently asked questions|常见问题)$/.test(h)) { inFaq = true; continue; }
      cur = { h, id: ids[n++] || h.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40), body: [] }; out.secs.push(cur); continue;
    }
    if (inFaq) { const m = /^\*\*(.+?)\*\*\s*(.+)$/s.exec(b); if (m) out.faq.push([m[1].trim(), m[2].trim()]); continue; }
    let html;
    if (b.startsWith("!fig ")) {
      const m = /^!fig (\w+) \| (.+)$/s.exec(b);
      if (!cur && !out.hero) { out.hero = [m[1], m[2]]; continue; }
      html = figure(m[1], m[2], k, false);
    } else if (lines.every((l) => l.startsWith("- "))) {
      html = `      <ul class="hx-list">\n${lines.map((l) => `        <li>${inline(l.slice(2), k)}</li>\n`).join("")}      </ul>\n`;
    } else {
      html = `      <p>${inline(b.replace(/\n/g, " "), k)}</p>\n`;
    }
    (cur ? cur.body : out.intro).push(html);
  }
  return out;
}

function build(k) {
  const X = LANG[k], zh = k === "zh", P = parse(k, zh ? parse("en").secs.map((s) => s.id) : []);
  const tpl = rd(X.tpl);
  const ld = (o) => `  <script type="application/ld+json">${JSON.stringify(o)}</script>\n`;
  const org = tpl.match(/  <script type="application\/ld\+json">\{"@context":"https:\/\/schema.org","@type":"Organization"[^\n]*\n/)[0];
  const img = (p) => SITE + p;
  const crumbs = [[X.home, zh ? "/zh/" : "/"], [X.hub, local("/insights/", k)], [X.h1, null]];
  const jsonld = [
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: crumbs.map(([name, u], i) => ({ "@type": "ListItem", position: i + 1, name, item: u ? SITE + u : X.url })) },
    { "@context": "https://schema.org", "@type": "Article", "@id": X.url + "#article", headline: X.h1, description: X.description, inLanguage: X.inLang,
      mainEntityOfPage: { "@type": "WebPage", "@id": X.url }, url: X.url, datePublished: PUBLISHED, dateModified: PUBLISHED,
      image: [img(X.thumb), img(FIGS.shenzhen.src), img(FIGS.containers.src), img(FIGS.solar.src)],
      author: { "@type": "Person", name: "Yasir Arafat", jobTitle: zh ? "创始人" : "Founder", worksFor: { "@id": SITE + "/#organization" }, url: SITE + "/about/" },
      publisher: { "@id": SITE + "/#organization" }, isPartOf: { "@type": "WebSite", name: "Hurfi Global", url: SITE + "/" },
      about: zh ? ["中国制造", "世界工厂", "全球化", "光伏", "新能源汽车"] : ["Manufacturing in China", "Globalization", "Solar photovoltaics", "Electric vehicles", "Developing countries"] },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: P.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: plainText(a) } })) },
  ];
  const headStart = tpl.slice(0, tpl.indexOf("  <title>")).replace(/<!-- Generated by scripts\/hurfi-pages\/zh_mirror\.mjs[^\n]*-->/,
    "<!-- Written by scripts/hurfi-pages/insight_china_factory.mjs (hand-made Chinese twin, kept as is by zh_mirror.mjs). Edit content/china-factory.zh.md and rerun; do not edit this file. -->");
  const cssLinks = tpl.slice(tpl.indexOf("  <meta name=\"description\""), tpl.indexOf("  <link rel=\"canonical\"")).replace(/^  <meta name="(description|keywords)"[^\n]*\n/gm, "");
  const head = `${headStart}  <title>${E(X.title)}</title>
  <meta name="description" content="${E(X.description)}">
  <meta name="author" content="Yasir Arafat">
${cssLinks}  <link rel="canonical" href="${X.url}">
  <!-- hurfi:gen:hreflang:start -->
  <link rel="alternate" hreflang="en" href="${LANG.en.url}">
  <link rel="alternate" hreflang="zh-Hans" href="${LANG.zh.url}">
  <link rel="alternate" hreflang="x-default" href="${LANG.en.url}">
  <!-- hurfi:gen:hreflang:end -->
  <meta name="robots" content="index, follow, max-image-preview:large">
  <meta property="og:site_name" content="Hurfi Global">
  <meta property="og:type" content="article">
  <meta property="og:title" content="${E(X.h1)}">
  <meta property="og:description" content="${E(X.description)}">
  <meta property="og:url" content="${X.url}">
  <meta property="og:locale" content="${X.locale}">
  <meta property="og:image" content="${img(X.thumb)}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${E(X.thumbAlt)}">
  <meta property="article:published_time" content="${PUBLISHED}">
  <meta property="article:author" content="Yasir Arafat">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${E(X.h1)}">
  <meta name="twitter:description" content="${E(X.description)}">
  <meta name="twitter:image" content="${img(X.thumb)}">
  <meta name="twitter:image:alt" content="${E(X.thumbAlt)}">
${org}${jsonld.map(ld).join("")}`;
  const body = tpl.slice(tpl.indexOf("</head>"), tpl.indexOf("  <main>"));
  const tail = tpl.slice(tpl.indexOf("  </main>") + "  </main>\n".length);

  const [intro1, ...introRest] = P.intro; // the "In short" label comes first, then its list
  const keyBox = `      <section class="hx-keypoints" aria-label="${zh ? "要点速览" : "In short"}">\n${intro1}${introRest[0]}      </section>\n`;
  const secs = P.secs.map((s) => `    <section class="hx-article-sec" aria-labelledby="${s.id}">
      <h2 id="${s.id}">${E(s.h)}</h2>
${s.body.join("")}    </section>
`).join("");
  const main = `  <main>
    <header class="about-hero hx-hero">
      <div class="container">
        <p class="about-kicker">${X.kicker}</p>
        <h1>${E(X.h1)}</h1>
        <p class="about-hero-lead">${E(X.lead)}</p>
        <p class="hx-meta">${E(X.byline)} · <time datetime="${PUBLISHED}">${X.date}</time></p>
        <div class="cta-row hx-cta-row"><a class="btn" href="${local("/book-consultation/", k)}#book-form">${X.book}</a><a class="btn btn-outline" href="${local("/projects/", k)}">${X.work}</a></div>
      </div>
    </header>
    <nav class="hx-crumbs" aria-label="${X.crumbsLabel}"><ol>${crumbs.map(([n, u]) => u ? `<li><a href="${u}">${E(n)}</a></li>` : `<li><span aria-current="page">${E(n)}</span></li>`).join("")}</ol></nav>
    <div class="hx-article">
      <nav class="hx-toc" aria-label="${X.toc}"><p class="hx-toc-title">${X.toc}</p><ol>${P.secs.map((s) => `<li><a href="#${s.id}">${E(s.h)}</a></li>`).join("")}</ol></nav>
      <article class="hx-article-body">
${figure(P.hero[0], P.hero[1], k, true)}${keyBox}    <section class="hx-article-sec">
${introRest.slice(1).join("")}    </section>
${secs}      </article>
      <aside class="hx-related" aria-label="${X.related}">
        <p class="hx-toc-title">${X.related}</p>
        <ul>${X.rel.map(([u, n]) => `<li><a href="${local(u, k)}">${E(n)}</a></li>`).join("")}</ul>
        <p class="hx-toc-title">${X.svcTitle}</p>
        <ul>${X.svc.map(([u, n]) => `<li><a href="${local(u, k)}">${E(n)}</a></li>`).join("")}</ul>
        <p><a class="svc-cta" href="${local("/book-consultation/", k)}#book-form">${X.book} <span aria-hidden="true">→</span></a></p>
      </aside>
    </div>
    <section class="rk-faq rk-faq-split hx-faq" aria-labelledby="rk-faq-title">
      <div class="rk-faq-grid">
        <div class="rk-faq-copy">
          <p class="rk-kicker">${X.faqKicker}</p>
          <h2 id="rk-faq-title">${X.faqTitle}</h2>
          <div class="rk-faq-list">
${P.faq.map(([q, a], i) => `            <details${i ? "" : " open"}>
              <summary><span>${E(q)}</span><span class="rk-faq-icon" aria-hidden="true"></span></summary>
              <p>${inline(a, k)}</p>
            </details>
`).join("")}          </div>
        </div>
      </div>
    </section>
    <section class="brief hx-cta-band" aria-labelledby="endcta-title">
      <h2 id="endcta-title">${E(X.endTitle)}</h2>
      <p>${E(X.endText)}</p>
      <div class="cta-row hx-cta-row"><a class="btn" href="${local("/book-consultation/", k)}#book-form">${X.book}</a><a class="btn btn-outline" href="${local("/contact/", k)}">${X.contact}</a></div>
    </section>
  </main>
`;
  const html = (head + body + main + tail).replace(/<html lang="[^"]*"/, `<html lang="${X.html}"`);
  const file = path.join(ROOT, X.file);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const out = html.replace(/\n/g, "\r\n");
  const old = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "";
  if (old !== out) { fs.writeFileSync(file, out); console.log("written:", X.file); }
}

build("en");
build("zh");
