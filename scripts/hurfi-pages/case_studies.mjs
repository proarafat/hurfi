#!/usr/bin/env node
/**
 * Case-study pages, one per client, in both languages.
 *   content/case-studies.mjs  ->  projects/<slug>/index.html      (English, served at /en/projects/<slug>/)
 *                             ->  zh/projects/<slug>/index.html   (Chinese, hand-written, served at /projects/<slug>/)
 * zh_mirror.mjs lists every case in HANDMADE and keeps the Chinese file as it is; scripts/site/build.mjs
 * publishes it and adds the case cards to /projects/ (from the same content file).
 * Header, footer and head scripts come from the Projects page, so the pages match the rest of the site.
 * Images: assets/img/cases/<slug>/ (cover, phone screenshots, brand sheet; from the client case-study folder).
 *   The redesign (Dec 2026) adds AVIF + WebP sets made by the asset script from the Drive folder: the full desktop
 *   page (page-*), the phone home page (mobile-*), gallery screens and images (g-*, x-*), the video poster (thumb-*),
 *   the brand sheet (brandsheet-*) and the logo. content/case-media.json lists them with their sizes;
 *   content/case-brand.mjs holds each client's palette from its brand guideline.
 * Videos: assets/videos/cases/<slug>.mp4 (720p, the VideoObject contentUrl) plus <slug>-1080/-720 .mp4 (H.264) and
 *   .webm (VP9), preview/<slug>.* (6 s muted loops for /projects/) and loops/* (Squoobee's ads). Own server only:
 *   no YouTube, no Google, works in China. preload="none": nothing loads until play.
 * Styles: hurfi-pages.css (hx-, sc- and cs- classes) + case-study.css (cx-, these pages only).
 * Script: assets/js/case-study.js (reveal, parallax, auto-scrolling screenshots, lightbox, player, counters).
 *
 *   node scripts/hurfi-pages/case_studies.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CASES, PUBLISHED } from "./content/case-studies.mjs";
import { BRAND } from "./content/case-brand.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..", "..");
const SITE = "https://hurfi.com";
const rd = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8").replace(/\r\n/g, "\n");
const has = (rel) => fs.existsSync(path.join(ROOT, rel));
const E = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const HX_VER = "20261219a";
// the pages were redesigned on this date (layout, media); the facts are unchanged since PUBLISHED
const MODIFIED = "2026-12-21";
// video lengths (ISO 8601), measured from assets/videos/cases/<slug>.mp4
const DURATION = {"zaiax":"PT48S","squoobee":"PT52S","cendria-health":"PT50S","bwba":"PT49S","rabby-slo":"PT48S","ieye-magnet":"PT50S","real-sign":"PT50S","get-a-drip-manila":"PT50S"};
const MEDIA = JSON.parse(fs.readFileSync(path.join(HERE, "content", "case-media.json"), "utf8"));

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
    result: "Result", watch: "Watch the case study", showKicker: "The live site", show: "The website, top to bottom",
    showLead: "The full home page as it is live today. It scrolls by itself; click or drag it to look around.",
    desktopAlt: (n) => `${n} website: full home page on a desktop screen`, mobileAlt: (n) => `${n} website: home page on a phone`,
    open: (n) => `Open the full ${n} home page`, url: "Address bar",
    galleryKicker: "Gallery", close: "Close the video", mqPause: "Pause the sliding screens", mqPlay: "Play the sliding screens", screens: (n) => `${n} on a phone`, products: "Products",
    screenAlt: (n, l) => `${n} website on a phone: ${l}`, imgAlt: (n, t) => `${n}: ${t}`, loopAlt: (n) => `${n} social video ad (muted loop)`, sheetAlt: (n) => `${n} brand guideline sheet: logo versions, colour palette and typography`,
    videoKicker: "Video", videoTitle: "Watch the case study", play: (n) => `Play the ${n} case study video`,
    brandKicker: "Brand", brandTitle: "Brand palette", brandLead: (n) => `${n}'s logo and colours, from its brand guideline.`, logoAlt: (n) => `${n} logo`,
    prev: "Previous case", next: "Next case", pnLabel: "More projects",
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
    result: "结果", watch: "观看案例视频", showKicker: "上线网站", show: "网站全貌，从上到下",
    showLead: "上线网站的完整首页。页面会自动滚动；点击或拖动即可自行查看。",
    desktopAlt: (n) => `${n} 网站电脑端完整首页截图`, mobileAlt: (n) => `${n} 网站手机端首页截图`,
    open: (n) => `查看 ${n} 完整首页大图`, url: "地址栏",
    galleryKicker: "图集", close: "关闭视频", mqPause: "暂停滚动截图", mqPlay: "继续滚动截图", screens: (n) => `${n} 手机端页面`, products: "产品图",
    screenAlt: (n, l) => `${n} 网站手机端截图：${l}`, imgAlt: (n, t) => `${n}：${t}`, loopAlt: (n) => `${n} 社媒视频广告（静音循环）`, sheetAlt: (n) => `${n} 品牌规范图：标志版本、色彩与字体`,
    videoKicker: "视频", videoTitle: "观看案例视频", play: (n) => `播放 ${n} 案例视频`,
    brandKicker: "品牌", brandTitle: "品牌色彩", brandLead: (n) => `${n} 的标志与品牌色，来自其品牌规范。`, logoAlt: (n) => `${n} 标志`,
    prev: "上一个案例", next: "下一个案例", pnLabel: "更多项目",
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

/** <picture> with AVIF + WebP width sets from the manifest: base-<w>.avif / .webp */
const pic = (c, base, sizes, alt, sizesAttr, { lazy = true, cls = "", style = "" } = {}) => {
  const set = (ext) => sizes.map(([w]) => `${IMG(c, `${base}-${w}.${ext}`)} ${w}w`).join(", ");
  const [w, h] = sizes[sizes.length - 1];
  return `<picture><source type="image/avif" srcset="${set("avif")}" sizes="${sizesAttr}"><img src="${IMG(c, `${base}-${sizes[sizes.length - 1][0]}.webp`)}" srcset="${set("webp")}" sizes="${sizesAttr}" width="${w}" height="${h}" alt="${E(alt)}"${cls ? ` class="${cls}"` : ""}${style ? ` style="${style}"` : ""}${lazy ? ' loading="lazy" decoding="async"' : ' fetchpriority="high" decoding="async"'}></picture>`;
};
const big = (c, base, sizes) => IMG(c, `${base}-${sizes[sizes.length - 1][0]}.webp`);

// screen names the asset script does not know (ZAIAX's collections)
const LABEL_FIX = { "g-chapter-one": ["Chapter One page", "《Chapter One》页面"], "g-polo-shirt": ["polo shirt collection", "Polo衫系列"], "g-winter": ["winter collection", "冬季系列"], "g-trouser": ["trouser collection", "裤装系列"],
  "g-product-olive-trouser": ["product page", "商品详情页"], "g-elite": ["Elite collection", "Elite 系列"] };
// Squoobee's images (file name -> group and labels)
const SQUOO = {
  "x-web-banner-1": ["banners", "store banner 1", "店铺横幅 1"], "x-web-banner-2": ["banners", "store banner 2", "店铺横幅 2"], "x-web-banner-3": ["banners", "store banner 3", "店铺横幅 3"],
  "x-cute-christmas-limited-offer-banner": ["social", "Christmas limited-offer post", "圣诞限时优惠图文"], "x-festive-christmas-squishy-toy-collection": ["social", "Christmas squishy collection post", "圣诞捏捏玩具系列图文"],
  "x-festive-christmas-squishy-toy-sale": ["social", "Christmas squishy sale post", "圣诞捏捏玩具促销图文"], "x-festive-squoobee-holiday-display": ["social", "holiday display post", "节日陈列图文"],
  "x-squobee-holiday-gift-promo": ["social", "holiday gift promotion post", "节日礼物促销图文"], "x-squoobee-christmas-snack-wonderland": ["social", "Christmas snack wonderland post", "圣诞零食主题图文"],
  "x-squoobee-christmas-toy-sale": ["social", "Christmas toy sale post", "圣诞玩具促销图文"], "x-squoobee-holiday-hot-products": ["social", "holiday best-sellers post", "节日热销产品图文"],
  "x-squoobee-limited-offer-plush-banner": ["social", "limited-offer plush post", "限时优惠毛绒玩具图文"],
  "x-rainbow-dumpling-squishy-plush": ["products", "Rainbow Dumpling squishy plush", "彩虹饺子捏捏毛绒玩具"], "x-raw-potato": ["products", "Raw Potato squishy", "土豆捏捏玩具"],
  "x-lemonate": ["products", "Lemonate squishy", "Lemonate 捏捏玩具"], "x-product-8": ["products", "product photo", "产品图"],
};
// "What we did" icons, picked from the English step title
const ICONS = [
  [/position|brand|strateg|name|story|identity|voice|message/i, "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 4a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 4a1 1 0 1 0 0 2 1 1 0 0 0 0-2z"],
  [/structure|catalog|menu|navigat|architect|organis|organiz|sitemap|categor/i, "M4 5h16M4 12h10M4 19h6M17 15l3 3-3 3"],
  [/check|pay|order|basket|cart|book|price|bundle|shipping/i, "M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6M10 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2zm8 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2z"],
  [/social|content|reel|instagram|facebook|video|photo|post|ai /i, "M4 7h3l2-3h6l2 3h3v13H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"],
  [/seo|search|google|keyword/i, "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5"],
  [/ads|promot|paid|campaign|launch/i, "M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1zM16 8a5 5 0 0 1 0 8M19 5a9 9 0 0 1 0 14"],
  [/pos|system|integrat|inventor|automat|crm|lead|form|track/i, "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"],
  [/trust|policy|legal|secur|privacy|compliance|disclaim|care/i, "M12 3 4 6v6c0 5 3.4 8.5 8 9 4.6-.5 8-4 8-9V6zM9 12l2 2 4-4"],
  [/design|build|website|site|page|layout|develop|theme|mobile/i, "M3 5h18v12H3zM8 21h8M12 17v4"],
  [/support|handover|train|maint|care|whatsapp|language|transl/i, "M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"],
];
const icon = (title, text) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${(ICONS.find(([re]) => re.test(title)) || ICONS.find(([re]) => re.test(text)) || [0, "M12 3l2.6 5.6L20 9.4l-4 4 1 5.6-5-2.8-5 2.8 1-5.6-4-4 5.4-.8z"])[1]}"/></svg>`;
const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 5v14l11-7z"/></svg>';
const FULL = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';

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
      articleSection: zh ? "项目案例" : "Case study", mainEntityOfPage: { "@type": "WebPage", "@id": url }, url, datePublished: PUBLISHED, dateModified: MODIFIED,
      image: images, author: { "@id": SITE + "/#organization" }, publisher: { "@id": SITE + "/#organization" },
      isPartOf: { "@type": "WebSite", name: "Hurfi Global", url: SITE + "/" },
      about: { "@type": "Organization", name: c.name, url: c.site },
      keywords: X.tags.join(", "), ...(video ? { video: { "@id": url + "#video" } } : {}) },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: X.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
  ];
  if (video) jsonld.push({ "@context": "https://schema.org", "@type": "VideoObject", "@id": url + "#video", name: U.video(c.name), description: X.card, inLanguage: U.inLang,
    thumbnailUrl: [abs(poster), ...(has(IMG(c, "thumb-1280.webp").slice(1)) ? [abs(IMG(c, "thumb-1280.webp"))] : [])], contentUrl: abs(video),
    ...(DURATION[c.slug] ? { duration: DURATION[c.slug] } : {}), uploadDate: PUBLISHED + "T09:00:00+08:00", publisher: { "@id": SITE + "/#organization" } });

  const headStart = tpl.slice(0, tpl.indexOf("  <title>")).replace(/<!-- Generated by scripts\/hurfi-pages\/zh_mirror\.mjs[^\n]*-->\n?/,
    "<!-- Written by scripts/hurfi-pages/case_studies.mjs (hand-made Chinese twin, kept as is by zh_mirror.mjs). Edit content/case-studies.mjs and rerun; do not edit this file. -->\n");
  let cssLinks = tpl.slice(tpl.indexOf("  <meta name=\"description\""), tpl.indexOf("  <link rel=\"canonical\"")).replace(/^  <meta name="(description|keywords)"[^\n]*\n/gm, "");
  if (!cssLinks.includes("hurfi-pages.css")) cssLinks = cssLinks.replace(/(  <link rel="stylesheet" href="\/assets\/css\/style\.css[^\n]*\n)/, `$1  <link rel="stylesheet" href="/assets/css/hurfi-pages.css?v=${HX_VER}">\n`);
  if (!cssLinks.includes("case-study.css")) cssLinks = cssLinks.replace(/(  <link rel="stylesheet" href="\/assets\/css\/hurfi-pages\.css[^\n]*\n)/, `$1  <link rel="stylesheet" href="/assets/css/case-study.css?v=${HX_VER}">\n`);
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
  const M = MEDIA[c.slug] || {}, B = BRAND[c.slug];
  const resultLine = (X.short.find(([a]) => a === "Result" || a === "结果") || [0, X.card])[1];
  const LS = M.logo && imgSize(IMG(c, "logo.webp").slice(1)); // real file size (the manifest can lag a replaced logo)
  const logo = (h) => M.logo ? `<span class="cx-logo${B.logoBg === "dark" ? " cx-logo--dark" : ""}"><img src="${IMG(c, "logo.webp")}" width="${LS[0]}" height="${LS[1]}" alt="${E(U.logoAlt(c.name))}"${h ? "" : ' loading="lazy"'} decoding="async"></span>` : "";
  // every case with its video file gets the player; the re-encoded 1080p/720p files are added once they exist
  const hasVideo = !!video;
  const hero = `    <header class="about-hero hx-hero sc-hero cs-hero cx-hero">
      <div class="container sc-hero-grid">
        <div class="sc-hero-copy">
          ${logo(true)}
          <p class="about-kicker">${E(X.kicker)}</p>
          <h1>${E(X.h1)}</h1>
          <p class="cx-result"><span class="sr-only">${U.result}: </span>${E(resultLine)}</p>
          <p class="about-hero-lead">${E(X.lead)}</p>
          <ul class="cs-tags">${X.tags.map((t) => `<li>${E(t)}</li>`).join("")}</ul>
          <div class="cta-row hx-cta-row"><a class="btn" href="${local("/book-consultation/", k)}#book-form">${U.book}</a><a class="btn btn-outline" href="${c.site}" target="_blank" rel="noopener">${U.visit} ${E(c.siteLabel)} <span aria-hidden="true">↗</span></a></div>
        </div>
        <figure class="sc-media sc-hero-media cs-cover cx-hero-media"><div class="cx-hero-frame" data-parallax>${img(IMG(c, "cover-1200.webp"), X.h1, "", false, ` srcset="${IMG(c, "cover-640.webp")} 640w, ${IMG(c, "cover-1200.webp")} 1200w" sizes="(max-width: 960px) 100vw, 560px"`)}</div>${hasVideo ? `<a class="cx-watch" href="#cx-video" data-vopen aria-haspopup="dialog"><span class="cx-watch-dot">${PLAY}</span>${U.watch}</a>` : ""}</figure>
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
  const clientSec = `    <section class="brief sc-split cs-single cx-client" aria-labelledby="cs-client">
      <div class="sc-split-copy">
        <h2 id="cs-client">${U.client}</h2>
${X.client.map((p) => `        <p>${E(p)}</p>\n`).join("")}${X.context ? `        <p class="cs-context">${E(X.context)}</p>\n` : ""}      </div>
    </section>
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
      <ol class="cx-steps" style="--cols:${X.steps.length % 4 === 0 ? 4 : X.steps.length < 3 ? X.steps.length : 3}">
${X.steps.map(([h, p], i) => `        <li class="cx-step" data-reveal style="--d:${(i % 3) * 90}ms"><span class="cx-step-icon">${icon(c.en.steps[i][0], c.en.steps[i][1])}</span><span class="cx-step-n" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span><h3>${E(h)}</h3><p>${E(p)}</p></li>\n`).join("")}      </ol>
    </section>
`;
  // showcase: the full desktop home page in a browser frame and the phone home page, both scrolling by themselves
  const showcase = M.page ? `    <section class="brief sc-features cx-sec" aria-labelledby="cx-show">
      <span class="cx-kicker">${U.showKicker}</span>
      <h2 id="cx-show">${U.show}</h2>
      <p class="cx-lead">${U.showLead}</p>
      <div class="cx-show cx-show--solo" data-reveal>
        <div class="cx-browser">
          <div class="cx-bar"><span class="cx-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="cx-url" aria-label="${U.url}">https://<b>${E(c.siteLabel)}</b>/</span><button class="cx-full" type="button" data-lb="${big(c, "page", M.page)}" data-lb-fit="no" data-lb-alt="${E(U.desktopAlt(c.name))}" aria-label="${E(U.open(c.name))}">${FULL}</button></div>
          <div class="cx-screen" data-autoscroll data-speed="${Math.round(Math.min(160, Math.max(60, M.page[0][1] / 50)))}" tabindex="0" role="region" aria-label="${E(U.desktopAlt(c.name))}">${pic(c, "page", M.page, U.desktopAlt(c.name), "(max-width: 1200px) 94vw, 1120px")}</div>
        </div>
      </div>
    </section>
` : "";
  // gallery: rows of screens that slide sideways, each row its own direction and speed (paused on hover, on focus,
  // by the button, off screen and under reduced motion). Each row holds its items, repeated until half a track is
  // wider than a wide screen, then that half again, so the loop has no seam. Only the first copy of an item is
  // in the tab order and the accessibility tree; the copies are aria-hidden and data-dup.
  // ROW_H: row height in px on desktop for each kind (CSS sets the same heights); used to size the halves
  const ROW_H = { phone: 304, wide: 200, sq: 208, banner: 160 }, HALF_MIN = 1900, GAP = 16;
  const mqItem = (x, real) => x.video
    ? `<li class="cx-tile cx-mq-item" style="--a:${x.a}"${real ? "" : ' aria-hidden="true"'}>${x.video}</li>`
    : `<li class="cx-tile cx-mq-item" style="--a:${x.a}"${real ? "" : ' aria-hidden="true"'}><button type="button" data-lb="${x.lb}"${x.g ? ` data-lb-group="${x.g}"` : ""}${x.fit ? ` data-lb-fit="${x.fit}"` : ""}${real ? "" : ' data-dup tabindex="-1"'}>${x.inner}</button><span class="cx-tile-cap" aria-hidden="true">${E(x.cap)}</span></li>`;
  const mqRow = (kind, items, dir, speed, head = "") => {
    if (!items.length) return "";
    const half = [];
    let w = 0;
    while (w < HALF_MIN) for (const it of items) { half.push(it); w += it.a * ROW_H[kind] + GAP; }
    const seen = new Set();
    // only the first half is in the HTML; case-study.js appends the second copy just before the row comes into view
    // (a smaller page at load; without JS the rows do not move, so no second copy is needed)
    const html = half.map((it) => { const real = !seen.has(it); seen.add(it); return mqItem(it, real); }).join("");
    return `${head ? `      <h3 class="cx-group">${head}</h3>\n` : ""}      <div class="cx-row cx-row--${kind}${dir === "r" ? " cx-row--rev" : ""}" style="--dur:${Math.round(w / speed)}s" data-reveal><ul class="cx-track">${html}</ul></div>\n`;
  };
  let galleryInner = "";
  if (c.slug === "squoobee") {
    const Q = U.squooExtra, items = (M.gallery || []).filter((g) => SQUOO[g.base]);
    const lab = (x) => SQUOO[x.base][zh ? 2 : 1];
    const it = (x, g, sizes) => ({ a: +(x.sizes[0][0] / x.sizes[0][1]).toFixed(3), lb: big(c, x.base, x.sizes), g, cap: lab(x), inner: pic(c, x.base, x.sizes, U.imgAlt(c.name, lab(x)), sizes) });
    const byG = (g) => items.filter((x) => SQUOO[x.base][0] === g);
    const banners = byG("banners").map((x) => it(x, "b", "(max-width: 640px) 70vw, 400px"));
    const social = byG("social").map((x) => it(x, "s", "(max-width: 640px) 40vw, 220px"));
    const loops = (M.loops || []).map((l) => ({ a: +(l.size[0] / l.size[1]).toFixed(3), video: `<video data-loop muted loop playsinline preload="none" poster="${IMG(c, l.poster)}" width="${l.size[0]}" height="${l.size[1]}" aria-label="${E(U.loopAlt(c.name))}"><source data-src="/assets/videos/cases/loops/${l.key}.webm" type="video/webm"><source data-src="/assets/videos/cases/loops/${l.key}.mp4" type="video/mp4"></video>` }));
    // the two promo loops sit among the social posts
    loops.forEach((l, i) => social.splice(Math.min(social.length, 1 + i * 4), 0, l));
    const products = byG("products").map((x) => it(x, "p", "(max-width: 640px) 40vw, 220px"));
    galleryInner = mqRow("banner", banners, "l", 34, Q.banners) + mqRow("sq", social, "r", 46, Q.social) + mqRow("sq", products, "l", 28, U.products);
  } else if (M.gallery && M.gallery.length) {
    const label = (g) => (LABEL_FIX[g.base] || [g.en, g.zh])[zh ? 1 : 0];
    const phones = M.gallery.filter((g) => g.kind === "phone").map((g) => ({ a: +(g.sizes[0][0] / g.sizes[0][1]).toFixed(3), lb: big(c, g.base, g.sizes), g: "g", cap: label(g),
      inner: pic(c, g.base, g.sizes, U.screenAlt(c.name, label(g)), "(max-width: 640px) 34vw, 160px") }));
    // slices of the full desktop page, top to bottom (more for longer pages); each opens the whole page
    const [pw, ph] = M.page[0], n = Math.max(2, Math.min(6, Math.round(ph / pw / 1.4)));
    const crops = Array.from({ length: n }, (_, i) => Math.round(4 + (i * 92) / (n - 1))).map((y) => ({ a: 1.6, lb: big(c, "page", M.page), fit: "no", cap: U.desktopAlt(c.name),
      inner: pic(c, "page", M.page, U.desktopAlt(c.name), "(max-width: 640px) 60vw, 320px", { style: `object-position:50% ${y}%` }) }));
    // six or more phone screens: split over two rows, the desktop slices between them
    const cut = phones.length >= 6 ? Math.ceil(phones.length / 2) : phones.length;
    galleryInner = mqRow("phone", phones.slice(0, cut), "l", 30) + mqRow("wide", crops, "r", 44) + mqRow("phone", phones.slice(cut), "l", 22);
  }
  const gallery = galleryInner ? `    <section class="brief sc-features cs-gallery cx-sec cx-mq" data-mq aria-labelledby="cs-gallery">
      <span class="cx-kicker">${U.galleryKicker}</span>
      <h2 id="cs-gallery">${U.gallery}</h2>
      <p class="cx-lead">${U.galleryLead}</p>
      <button class="cx-mq-toggle" type="button" data-mq-toggle aria-pressed="false" data-pause="${U.mqPause}" data-play="${U.mqPlay}"><svg class="cx-i-pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg><svg class="cx-i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z" fill="currentColor"/></svg><span>${U.mqPause}</span></button>
${galleryInner}    </section>
` : "";
  // the video: a light player on the native <video>; nothing loads before play
  // wide screens: 1080p WebM, then 1080p MP4; others: 720p WebM, then the 720p MP4 (also the VideoObject's contentUrl)
  const V = (f) => `/assets/videos/cases/${f}`, wide = ' media="(min-width: 1500px), (min-width: 900px) and (min-resolution: 1.5dppx)"'; // 1080p only where the popup is wider than ~1280 device px; 720p starts faster elsewhere
  const vsrc = !M.video ? "" : `<source src="${V(c.slug + "-1080.webm")}" type="video/webm"${wide}><source src="${V(c.slug + "-1080.mp4")}" type="video/mp4"${wide}><source src="${V(c.slug + "-720.webm")}" type="video/webm">`;
  const vposter = M.thumb ? pic(c, "thumb", M.thumb, U.video(c.name), "(max-width: 960px) 100vw, 960px") : img(poster, U.video(c.name));
  const videoSec = hasVideo ? `    <section class="brief sc-features cx-sec" id="cx-video" aria-labelledby="cx-video-h">
      <span class="cx-kicker">${U.videoKicker}</span>
      <h2 id="cx-video-h">${U.videoTitle}</h2>
      <a class="cx-vcard" href="${video}" data-vopen aria-haspopup="dialog" data-reveal>${vposter}<span class="cx-play" aria-hidden="true">${PLAY}</span><span class="cx-sr">${E(U.play(c.name))}</span></a>
      <p class="cx-video-cap">${U.videoCap}</p>
      <dialog class="cx-vmodal" aria-labelledby="cx-video-h">
        <div class="cx-vbar"><p class="cx-vtitle">${E(U.video(c.name))}</p><button class="cx-vclose" type="button" data-vclose aria-label="${U.close}">×</button></div>
        <div class="cx-player" data-player tabindex="-1">
          <video controls preload="none" playsinline width="1280" height="720" aria-label="${E(U.video(c.name))}">${vsrc}<source src="${video}" type="video/mp4"></video>
          <div class="cx-poster">${vposter}</div>
          <button class="cx-play" type="button" aria-label="${E(U.play(c.name))}">${PLAY}</button>
        </div>
      </dialog>
    </section>
` : "";
  const brandSec = B ? `    <section class="brief sc-features cx-sec" aria-labelledby="cx-brand">
      <span class="cx-kicker">${U.brandKicker}</span>
      <h2 id="cx-brand">${U.brandTitle}</h2>
      <p class="cx-lead">${E(U.brandLead(c.name))}</p>
      <div class="cx-brand" data-reveal>
        ${logo(false)}
        <ul class="cx-swatches" style="--cols:${B.colors.length <= 6 ? B.colors.length : Math.ceil(B.colors.length / 2)};--cols-m:${B.colors.length <= 4 ? B.colors.length : B.colors.length % 4 === 0 ? 4 : 3}">${B.colors.map(([n, h], i) => `<li class="cx-swatch"><span class="cx-chip" style="--c:${h}"></span>${zh ? "" : `<span>${E(n)}</span>`}<code>${h}</code></li>`).join("")}</ul>
      </div>
${M.brand ? `      <figure class="cx-brand-sheet" data-reveal><button type="button" data-lb="${big(c, "brandsheet", M.brand)}" data-lb-fit="yes">${pic(c, "brandsheet", M.brand, U.sheetAlt(c.name), "(max-width: 960px) 100vw, 960px")}</button>${brand ? `<figcaption>${E(U.brandCap(c.name))}</figcaption>` : ""}</figure>\n`
    : brand ? `      <figure class="cx-brand-sheet" data-reveal>${img(brand, U.brand(c.name))}<figcaption>${E(U.brandCap(c.name))}</figcaption></figure>\n` : ""}    </section>
` : "";
  const stats = X.stats.length ? `      ${X.statsLabel ? `<p class="cs-stats-label">${E(X.statsLabel)}</p>\n      ` : ""}<div class="sc-stats cs-stats cs-stats--${Math.min(X.stats.length, 4)}" data-reveal>${X.stats.map(([n, l]) => `<div class="sc-stat cx-stat"><strong${/^\D*?(\d{1,3}(,\d{3})+|\d+)\D*$/.test(n) ? " data-count" : ""}>${E(n)}</strong><span>${E(l)}</span></div>`).join("")}</div>\n` : "";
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
  const prevC = CASES[(i0 - 1 + CASES.length) % CASES.length], nextC = CASES[(i0 + 1) % CASES.length];
  const pnLink = (o, cls, lab) => `<a class="${cls}" href="${local(`/projects/${o.slug}/`, k)}" rel="${cls === "cx-pn-next" ? "next" : "prev"}">${img(IMG(o, "cover-640.webp"), o[k].h1)}<span class="cx-pn-txt"><span class="cx-pn-lab">${lab}</span><strong>${E(o.name)}</strong></span></a>`;
  const pn = `    <nav class="brief cx-pn" aria-label="${U.pnLabel}" data-reveal>${pnLink(prevC, "cx-pn-prev", U.prev)}${pnLink(nextC, "cx-pn-next", U.next)}</nav>
`;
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
  const style = B ? ` style="--cx-a:${B.a};--cx-b:${B.b}"` : "";
  const main = `  <main class="cx-page"${style}>\n${hero}${videoSec}${showcase}${summary}${clientSec}${challenge}${steps}${results}${brandSec}${gallery}${take}${faq}${sources}${pn}${more}${end}  </main>\n`;
  const tailJs = tail.includes("case-study.js") ? tail : tail.replace(/<\/body>/, `  <script src="/assets/js/case-study.js?v=${HX_VER}" defer></script>\n</body>`);
  const html = (head + body.replace(/data-page="[^"]*"/, 'data-page="projects"') + main + tailJs).replace(/<html lang="[^"]*"/, `<html lang="${U.html}"`);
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
