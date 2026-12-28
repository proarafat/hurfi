#!/usr/bin/env node
/**
 * Assembles the published site in dist/ (what goes into public_html on Hostinger):
 *   - Simplified Chinese (zh-CN) is the default at /, from the zh/ twins zh_mirror.mjs builds.
 *   - English moves to /en/, from the English source pages at the repo root.
 *   - Old /zh/* URLs 301 to /*. No language redirect by IP or browser language.
 * and writes the shared content from config.mjs into every page of both languages (server-rendered,
 * so crawlers and visitors without JavaScript see it): header language links, footer, consultation
 * form (posts to api/inquiry.php), stats, trust lines, pricing, comparison, case study, client feedback,
 * self-hosted fonts, Baidu Tongji switch, hreflang / canonical / Open Graph / JSON-LD, sitemap, llms.txt.
 *
 *   node scripts/hurfi-pages/zh_mirror.mjs && node scripts/site/build.mjs   (or: npm run build)
 * The last step adds the Hostinger files (.htaccess, api/, Markdown copies): scripts/site/hostinger.mjs.
 */
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";
import * as C from "./config.mjs";
import { INDUSTRY, INSIGHT, CITY_SERVICE } from "./trust-lines.mjs";
import { LOCALES } from "./locales.mjs";
import { applySafe, findBanned } from "./adlaw.mjs";
import { ZH_KEYWORDS } from "./zh-keywords.mjs";
import { baiduTitle, titleWidth, MAX_WIDTH } from "./zh-titles.mjs";
import { pageKey } from "./page-key.mjs";
import * as CSS from "./css.mjs";
import { CASES, GROUPS as CASE_GROUPS } from "../hurfi-pages/content/case-studies.mjs";
import { hostingerize } from "./hostinger.mjs";
import { homeBlocks } from "./home-blocks.mjs";
import { servicesBlocks, SERVICES } from "./services-blocks.mjs";
import { aboutBlocks, aboutLd } from "./about-blocks.mjs";
import { servicesFaq, servicesLd } from "./services-faq.mjs";
import { BRAND } from "../hurfi-pages/content/case-brand.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..", "..");
const DIST = path.join(ROOT, "dist");
const SITE = C.SITE;
const ZH = LOCALES.find((l) => l.key === "zh"), EN = LOCALES.find((l) => l.key === "en");
const SKIP = new Set([".git", ".github", "node_modules", "dist", "scripts", "assets", "data", "zh"]);
const rd = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8").replace(/\r\n/g, "\n");
const E = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const T = (o, L) => (o && typeof o === "object" ? o[L.key] ?? o.en : o);
const warn = [];

/* ------------------------------------------------------------ pages */
const pages = [];
(function walk(dir, rel) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) { if (!(rel === "" && (SKIP.has(e.name) || e.name.startsWith(".")))) walk(path.join(dir, e.name), rel + e.name + "/"); continue; }
    if (e.name === "index.html") pages.push("/" + rel);
  }
})(ROOT, "");
pages.sort();
const fileOf = (url, L) => (L.key === "zh" ? "zh" + url : url.slice(1)) + "index.html";
const HAS_ZH = new Set(pages.filter((u) => fs.existsSync(path.join(ROOT, fileOf(u, ZH)))));
// noindex pages without a twin (thank-you) get a Chinese version from ZH_PAGE_TEXT below.
const ZH_PAGE_TEXT = {
  "/thank-you/": [["Thank You | Hurfi Global", "提交成功 | Hurfi Global"], ["Hurfi Global has your inquiry and will follow up.", "我们已收到您的需求，会按您选择的方式尽快联系您。"], ["Inquiry sent", "已提交"],
    ["Hurfi Global has your inquiry.", "我们已收到您的需求。"], ["Your note is on its way. We follow up by WeChat, email, or WhatsApp, using the method you chose.", "您的需求已经发出。我们会按您选择的方式，通过微信、邮件或 WhatsApp 联系您。"],
    ["We read the note first.", "我们会先认真读完您的需求。"], ["The reply comes from Yasir, or from Shahruk when the work is on the China side.", "回复来自 Yasir；涉及中国区的工作，由 Shahruk 跟进。"],
    ["Nothing starts until the brief is clear.", "需求明确之前，不会开始任何工作。"], ["Scope, timing, and the way we talk are agreed before the work begins.", "工作范围、时间安排和沟通方式，都会在开工前确认。"],
    ["Back home", "返回首页"], ["Explore services", "了解服务"],
    // inquiry receipt (thank-you page); longer strings first
    ["A confirmation is on its way to your inbox. We reply on the channel you chose.", "确认邮件正在发送到您的邮箱。我们会通过您选择的方式回复您。"],
    ["A confirmation is on its way to ", "确认邮件正在发送到 "], [". We reply on the channel you chose.", "。我们会通过您选择的方式回复您。"],
    ["Want to add something? Reply to the confirmation email, or write to ", "如需补充信息，可直接回复确认邮件，或发送邮件至 "],
    ["Read by</dt><dd>Yasir Arafat, or Shahruk Karim Simanto for China-side work", "负责人</dt><dd>Yasir Arafat；涉及中国区的工作由 Shahruk Karim Simanto 跟进"],
    ["Where your inquiry is now", "需求当前进度"], ["Inquiry received", "需求已收到"], ["Inquiry receipt", "需求回执"],
    ['<span class="ty-hello">Thank you.</span> Your inquiry is with us.', '<span class="ty-hello">感谢您。</span>我们已收到您的需求。'],
    ["Back to home", "返回首页"], ["Read export insights", "阅读出海洞察"],
    ["<span>Reference</span>", "<span>编号</span>"], ["<dt>Received</dt>", "<dt>提交时间</dt>"], ["<dt>Service</dt>", "<dt>服务</dt>"], ["<dt>Reply by</dt>", "<dt>回复方式</dt>"],
    ["<strong>Sent</strong><span>From the form on hurfi.com</span>", "<strong>已发送</strong><span>来自 hurfi.com 表单</span>"],
    ["<strong>Received</strong><span>Safely saved on our side</span>", "<strong>已收到</strong><span>已安全保存</span>"],
    ["<strong>Read</strong><span>Our team reads the whole note first</span>", "<strong>阅读</strong><span>我们会先读完您的需求</span>"],
    ['Reply</strong><span>On the channel you chose</span>', '回复</strong><span>通过您选择的方式</span>']],
};

/* ------------------------------------------------------------ URL mapping */
const isPagePath = (p) => p.startsWith("/") && !p.startsWith("//") && !/^\/(assets|en|mcp)(\/|$)/.test(p) && !/\.[a-z0-9]+$/i.test(p.split(/[?#]/)[0]);
const norm = (p) => { const b = p.split(/[?#]/)[0]; return b.endsWith("/") ? b : b + "/"; };
/** Map a site-relative path for a page in language L. */
function mapPath(p, L) {
  if (/^\/zh(\/|$)/.test(p)) return p.replace(/^\/zh/, "") || "/"; // explicit Chinese links stay Chinese
  if (!isPagePath(p)) return p;
  if (L.key === "en") return "/en" + p;
  return HAS_ZH.has(norm(p)) || ZH_PAGE_TEXT[norm(p)] || norm(p) === "/" ? p : "/en" + p; // no Chinese twin -> English
}
function mapUrl(u, L) {
  if (u.startsWith(SITE + "/")) return SITE + mapPath(u.slice(SITE.length), L);
  if (u === SITE) return SITE + mapPath("/", L);
  return u.startsWith("/") ? mapPath(u, L) : u;
}
const hrefOf = (p, L) => mapPath(p, L);

/* ------------------------------------------------------------ small HTML helpers */
function blockRange(html, openRe, tag) {
  const m = openRe.exec(html);
  if (!m) return null;
  const re = new RegExp(`<${tag}\\b|</${tag}>`, "g");
  re.lastIndex = m.index + 1;
  let depth = 1, x;
  while ((x = re.exec(html))) { depth += x[0][1] === "/" ? -1 : 1; if (!depth) return [m.index, x.index + x[0].length]; }
  return null;
}
function replaceBlock(html, openRe, tag, by) { const r = blockRange(html, openRe, tag); return r ? html.slice(0, r[0]) + by + html.slice(r[1]) : html; }
const ICON = {
  shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
  share: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="m8.2 10.9 7.6-3.8M8.2 13.1l7.6 3.8"/>',
};
const icon = (n) => `<span class="sc-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICON[n]}</svg></span>`;
const WX = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M9.5 4C5.4 4 2 6.9 2 10.4c0 2 1.1 3.8 2.9 5l-.7 2.6 2.8-1.4c.8.2 1.6.4 2.5.4.3 0 .6 0 .9-.1-.2-.6-.3-1.2-.3-1.8 0-3.3 3.1-6 6.9-6 .2 0 .5 0 .7.1C16.8 6.1 13.4 4 9.5 4zm-2 3.2a.9.9 0 1 1 0 1.8.9.9 0 0 1 0-1.8zm4.2 0a.9.9 0 1 1 0 1.8.9.9 0 0 1 0-1.8zM17 9.2c-3.2 0-5.8 2.2-5.8 5s2.6 5 5.8 5c.6 0 1.2-.1 1.7-.2l2.3 1.2-.6-2.1c1.4-.9 2.4-2.3 2.4-3.9 0-2.8-2.6-5-5.8-5zm-1.7 2.3a.7.7 0 1 1 0 1.4.7.7 0 0 1 0-1.4zm3.4 0a.7.7 0 1 1 0 1.4.7.7 0 0 1 0-1.4z"/></svg>';

/* ------------------------------------------------------------ shared blocks */
const S = {
  more: { en: "Learn more", zh: "了解详情" }, feature: { en: "Feature", zh: "对比项" }, visit: { en: "Visit", zh: "访问" },
};

function trustBlock(text, L, close) {
  const btn = close ? `\n        <a class="btn" href="${hrefOf("/book-consultation/", L)}#book-form">${E(T(C.OFFER.button, L))}</a>` : "";
  return `    <section class="hx-trust${close ? " hx-trust--close" : ""}" aria-label="${E(T(C.UI.trustLabel, L))}">
      <div class="hx-trust-card">${icon("shield")}<p>${E(text)}</p>${btn}
      </div>
    </section>
`;
}

function statsBlock(L) {
  const li = C.STATS.map((s) => { const n = parseInt(s.n, 10); return `  <li> <strong><span data-count="${n}">${n}</span>+</strong> <span>${E(s[L.key])}</span> </li>`; }).join("\n");
  return `<ul class="rk-meter" aria-label="${E(T(C.UI.statsLabel, L))}">\n${li}\n  </ul>\n  <p class="rk-meter-note">${E(T(C.STATS_NOTE, L))}</p>`;
}

function logosHead(L) {
  return `<div class="logos-head"><h2 class="logos-title">${E(T(C.LOGOS.title, L))}</h2><p>${E(T(C.LOGOS.sub, L))}</p></div>\n`;
}

function pricingBlock(L, current, compact) {
  const P = C.PRICING;
  const cards = P.items.map((it) => {
    const t = it[L.key];
    return `        <article class="hx-price-card${it.key === current ? " is-current" : ""}">${icon(it.icon)}<h3>${E(t.name)}</h3><p class="hx-price">${E(t.unit)}</p>${compact ? "" : `<p>${E(t.note)}</p>`}<a href="${hrefOf(`/services/${it.key}/`, L)}">${E(T(S.more, L))} <span aria-hidden="true">→</span></a></article>\n`;
  }).join("");
  const terms = T(P.terms, L).map((x) => `<li>${E(x)}</li>`).join("");
  return `    <section class="brief hx-pricing${compact ? " hx-pricing--compact" : ""}" aria-labelledby="pricing-title">
      <h2 id="pricing-title">${E(T(P.title, L))}</h2>
      <p>${E(T(P.lead, L))}</p>
      <div class="hx-price-grid">
${cards}      </div>
      <ul class="hx-price-terms" aria-label="${E(T(C.UI.termsLabel, L))}">${terms}</ul>
      <p class="hx-price-pos">${E(T(P.positioning, L))}</p>
      <p class="hx-price-cta"><a class="btn" href="${hrefOf("/book-consultation/", L)}#book-form">${E(T(C.OFFER.button, L))}</a></p>
    </section>
`;
}

function compareBlock(L) {
  const X = C.COMPARE;
  const head = T(X.cols, L).map((c, i) => `<th scope="col"${i === 0 ? ' class="is-us"' : ""}>${E(c)}</th>`).join("");
  const rows = X.rows.map((r) => `          <tr><th scope="row">${E(r[L.key])}</th>${r.v.map((v, i) => `<td class="is-${v}${i === 0 ? " is-us" : ""}">${E(T(X.val[v], L))}</td>`).join("")}</tr>\n`).join("");
  return `    <section class="brief hx-compare" aria-labelledby="cmp-title">
      <h2 id="cmp-title">${E(T(X.title, L))}</h2>
      <p>${E(T(X.lead, L))}</p>
      <div class="hx-compare-scroll" role="region" tabindex="0" aria-labelledby="cmp-title">
        <table class="hx-compare-table">
          <thead><tr><th scope="col"><span class="sr-only">${E(T(S.feature, L))}</span></th>${head}</tr></thead>
          <tbody>
${rows}          </tbody>
        </table>
      </div>
    </section>
`;
}

const CASE_IMG = fs.existsSync(path.join(ROOT, C.CASE.img.slice(1)));
function caseBlock(L, card) {
  const K = C.CASE;
  const fig = CASE_IMG ? `<figure class="hx-case-media"><img src="${K.img}" alt="${E(T(K.alt, L))}" width="${K.w}" height="${K.h}" loading="lazy" decoding="async"></figure>` : "";
  return `    <section class="brief hx-case${card ? " hx-case--card" : ""}" aria-labelledby="case-title">
      <div class="hx-case-grid">${fig}
        <div class="hx-case-copy">
          <p class="hx-case-kicker">${E(T(K.kicker, L))}</p>
          <h2 id="case-title">${E(T(K.title, L))}</h2>
          <p>${E(T(K.text, L))}</p>
          <p><a class="hx-case-link" href="${hrefOf(K.page, L)}">${E(T(K.link, L))} <span aria-hidden="true">→</span></a></p>
        </div>
      </div>
    </section>
`;
}

// Case studies on /projects/: two groups of cards from scripts/hurfi-pages/content/case-studies.mjs
// (each card links to its page, written by scripts/hurfi-pages/case_studies.mjs)
const CASE_HUB = {
  kicker: { en: "Case studies", zh: "项目案例" },
  title: { en: "Case studies: the work in detail", zh: "项目案例详解" },
  lead: { en: "Each case explains the client's problem, what we did, what was delivered and what a Chinese manufacturer can take from it. Results are shown only where the client's own numbers back them.",
    zh: "每个案例都说明客户遇到的问题、我们做了什么、交付了什么，以及中国制造企业可以借鉴的经验。只有客户自己的数据能支撑时，才展示结果数字。" },
};
function caseHub(L) {
  const k = L.key;
  // the cover plays a 6 s muted preview while the pointer is over the card (assets/js/case-study.js; files from the case asset script)
  const prev = (c) => fs.existsSync(path.join(ROOT, `assets/videos/cases/preview/${c.slug}.mp4`)) ? ` data-preview="/assets/videos/cases/preview/${c.slug}"` : "";
  const card = (c) => `<li class="cs-card"><a href="${hrefOf(`/projects/${c.slug}/`, L)}"><span class="cx-card-media"${prev(c)}><img src="/assets/img/cases/${c.slug}/cover-640.webp" width="640" height="360" alt="${E(c[k].h1)}" loading="lazy" decoding="async"></span><span class="cs-card-body"><span class="cs-card-kicker">${E(c[k].tags.join(" · "))}</span><strong>${E(c.name)}</strong><span>${E(c[k].card)}</span></span></a></li>`;
  return `    <section class="brief cs-hub" aria-labelledby="cs-hub-title">
      <p class="hx-case-kicker">${E(T(CASE_HUB.kicker, L))}</p>
      <h2 id="cs-hub-title">${E(T(CASE_HUB.title, L))}</h2>
      <p>${E(T(CASE_HUB.lead, L))}</p>
${CASE_GROUPS.map((g) => `      <div class="cs-group">
        <h3>${E(g[k])}</h3>
        <p>${E(g.lead[k])}</p>
        <ul class="cs-cards">${CASES.filter((c) => c.group === g.id).map(card).join("")}</ul>
      </div>
`).join("")}    </section>
`;
}

// Client feedback: screenshots in assets/testimonials/ with captions in captions.json. Hidden when empty.
const FEED_DIR = path.join(ROOT, "assets", "testimonials");
const FEED = (() => {
  if (!fs.existsSync(FEED_DIR)) return [];
  let caps = {};
  try { caps = JSON.parse(fs.readFileSync(path.join(FEED_DIR, "captions.json"), "utf8")); } catch {}
  // only image files that really exist in the folder are shown; a captions.json entry without its file
  // (like the example entry) is ignored, so the section stays hidden until a real screenshot is added
  return fs.readdirSync(FEED_DIR).filter((f) => /\.(webp|png|jpe?g)$/i.test(f)).sort()
    .map((f) => ({ f, cap: caps[f] || {}, size: imgSize(path.join(FEED_DIR, f)) }));
})();
/** width/height from a PNG, JPEG or WebP header (null if unknown) */
function imgSize(file) {
  try {
    const b = fs.readFileSync(file);
    if (b.readUInt32BE(0) === 0x89504e47) return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
    if (b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") {
      const k = b.toString("ascii", 12, 16);
      if (k === "VP8X") return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
      if (k === "VP8L") { const n = b.readUInt32LE(21); return { w: 1 + (n & 0x3fff), h: 1 + ((n >> 14) & 0x3fff) }; }
      if (k === "VP8 ") return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
    }
    if (b[0] === 0xff && b[1] === 0xd8) {
      for (let i = 2; i < b.length - 9;) {
        if (b[i] !== 0xff) { i++; continue; }
        const m = b[i + 1], len = b.readUInt16BE(i + 2);
        if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return { w: b.readUInt16BE(i + 7), h: b.readUInt16BE(i + 5) };
        i += 2 + len;
      }
    }
  } catch {}
  return null;
}
function feedbackBlock(L) {
  if (!FEED.length) return "";
  // captions.json: { "file.webp": { "en": "…", "zh": "…" } } — the caption is also the image's alt text
  const figs = FEED.map(({ f, cap, size }) => {
    const c = typeof cap[L.key] === "string" ? cap[L.key] : typeof cap.en === "string" ? cap.en : "";
    return `        <figure class="hx-feedback-shot"><img src="/assets/testimonials/${f}" alt="${E(c || T(C.FEEDBACK.lead, L))}"${size ? ` width="${size.w}" height="${size.h}"` : ""} loading="lazy" decoding="async">${c ? `<figcaption>${E(c)}</figcaption>` : ""}</figure>\n`;
  }).join("");
  return `    <section class="brief hx-feedback" aria-labelledby="feedback-title">
      <h2 id="feedback-title">${E(T(C.FEEDBACK.title, L))}</h2>
      <p>${E(T(C.FEEDBACK.lead, L))}</p>
      <div class="hx-feedback-grid">
${figs}      </div>
    </section>
`;
}

/* ------------------------------------------------------------ consultation section (form → api/inquiry.php) */
const F = {
  h2a: { en: "Your Business Deserves", zh: "您的工厂，" }, h2b: { en: "What's Next.", zh: "值得被海外买家看见。" },
  benefits: { en: ["A free US Buyer Audit of your website and listings", "3 fixes you can make yourself", "A clear plan and RMB quote, with no obligation"],
    zh: ["免费美国买家视角诊断（网站 + 店铺）", "3条您可以马上自己改进的建议", "清晰的方案与人民币报价，没有任何义务"] },
  role: { en: "Head of Strategy & Consulting, Hurfi Global", zh: "Hurfi Global 策略与咨询负责人" }, note: { en: "Let's discuss your goals and build a clear path forward.", zh: "一起梳理目标，规划清晰的出海路径。" },
  wxY: { en: "Connect with Yasir on WeChat", zh: "添加 Yasir 的微信" }, miniRole: { en: "China Client Relations Coordinator", zh: "中国客户关系协调" },
  chinaContact: { en: "China contact:", zh: "中国联系电话：" }, wxS: { en: "Connect on WeChat", zh: "添加微信" },
  formH: { en: "Tell Us About Your Project", zh: "告诉我们您的项目" }, formLead: { en: "Share your requirements and get your free US Buyer Audit.", zh: "填写需求，即可获得免费的美国买家视角诊断。" },
  honey: { en: "Don’t fill this out:", zh: "请勿填写：" },
  name: { en: "Full Name", zh: "姓名" }, nameP: { en: "Your full name", zh: "您的姓名" }, nameE: { en: "Enter your full name.", zh: "请填写您的姓名。" },
  email: { en: "Business Email", zh: "企业邮箱" }, emailE: { en: "Enter a valid business email.", zh: "请填写有效的企业邮箱。" },
  wa: { en: "WhatsApp Number", zh: "WhatsApp 号码" }, waP: { en: "+86 or +880", zh: "+86 或 +880" },
  wc: { en: "WeChat ID", zh: "微信号" }, wcP: { en: "Your WeChat ID", zh: "您的微信号" },
  co: { en: "Company / Brand Name", zh: "公司 / 品牌名称" }, coP: { en: "Your company name", zh: "公司名称" },
  svc: { en: "Service Interested In", zh: "感兴趣的服务" }, svcP: { en: "Select a service", zh: "请选择服务" }, svcE: { en: "Choose a service.", zh: "请选择一项服务。" },
  svcs: [["Business consulting", "业务咨询"], ["Website Development", "外贸网站建设"], ["SEO", "谷歌SEO"], ["Digital Marketing", "谷歌广告与数字营销"], ["Social Media Management", "海外社媒运营"], ["Green Export Marketing", "绿色出海营销"], ["Other / Not sure", "其他 / 暂不确定"]],
  budget: { en: "Project Budget", zh: "项目预算" },
  budgets: { en: ["Under ¥8,000", "¥8,000 – ¥20,000", "¥20,000 – ¥40,000", "¥40,000 – ¥80,000", "Above ¥80,000", "Not Sure Yet"],
    zh: ["¥8,000 以下", "¥8,000 – ¥20,000", "¥20,000 – ¥40,000", "¥40,000 – ¥80,000", "¥80,000 以上", "暂不确定"] },
  details: { en: "Project Details", zh: "项目详情" }, detailsP: { en: "Tell us about your business, your goals, and what you need help with...", zh: "请介绍您的业务、目标，以及需要我们协助的内容……" },
  detailsE: { en: "Tell us about the project.", zh: "请简单介绍一下您的项目。" },
  method: { en: "Preferred Contact Method", zh: "希望的联系方式" },
  fail: { en: "We could not send this inquiry. Email yasir@hurfi.com and try again.", zh: "提交未成功，请发邮件至 yasir@hurfi.com，或添加微信联系我们。" },
  send: { en: "Send Your Inquiry", zh: "提交需求" }, wait: { en: "Sending…", zh: "正在提交…" },
  done: { en: "Inquiry received", zh: "已收到您的需求" }, doneP: { en: "Hurfi Global has your project details and will follow up.", zh: "我们已收到您的项目信息，会尽快与您联系。" },
  close: { en: "Close", zh: "关闭" }, scan: { en: "Scan using WeChat to connect directly.", zh: "使用微信扫码，直接添加。" },
  qrAlt: { en: "WeChat QR code for", zh: "微信二维码：" },
  contactLine: { en: "Fastest reply: WhatsApp or email. WeChat works too.", zh: "建议优先通过微信联系，也可以致电或发邮件。" },
};
const WA_SVG = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.7-1.2A9 9 0 1 0 12 3zm0 1.6a7.4 7.4 0 0 1 6.3 11.3l-.2.4.7 2.6-2.7-.7-.4.2A7.4 7.4 0 1 1 12 4.6z"/></svg>';
const MAIL_SVG = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm9 7.2L4.2 7h15.6L12 12.2z"/></svg>';

function contactButtons(L) {
  // Chinese pages: WeChat first, then phone, then email. English pages: WhatsApp and email first, WeChat second.
  const wx = `<button class="hx-contact-btn" type="button" data-open-modal="yasir-wechat">${WX}<span>${L.key === "zh" ? "微信" : "WeChat"}</span></button>`;
  const ph = `<a class="hx-contact-btn" href="${C.CONTACT.phoneCNHref}"><span>${C.CONTACT.phoneCN}</span></a>`;
  const em = `<a class="hx-contact-btn" href="mailto:${C.CONTACT.email}">${MAIL_SVG}<span>${C.CONTACT.email}</span></a>`;
  const wa = `<a class="hx-contact-btn" href="${C.CONTACT.whatsapp}" target="_blank" rel="noopener">${WA_SVG}<span>WhatsApp</span></a>`;
  return `<p class="hx-contact-line">${E(T(F.contactLine, L))}</p><div class="hx-contact-row">${L.key === "zh" ? wx + ph + em : wa + em + wx}</div>`;
}

function dialogs(L) {
  return C.CONTACT.wechat.map((w) => `      <dialog class="rk-consult-modal" id="${w.id}" aria-labelledby="${w.id}-title">
        <div class="rk-consult-modal-card">
          <button class="rk-consult-close" type="button" data-close-modal aria-label="${E(T(F.close, L))}">×</button>
          <h3 id="${w.id}-title">${E(T(w.name, L))}</h3>
          <p>${E(T(w.role, L))}</p>
          <img src="${w.qr}" alt="${E(T(F.qrAlt, L) + " " + T(w.name, L))}" width="720" height="960" loading="lazy" decoding="async">
          <p>${E(T(F.scan, L))}</p>
        </div>
      </dialog>
`).join("");
}

function consultBlock(L, url) {
  const own = C.CONSULT_BY_PAGE[url] || {}, pick = (k) => T(own[k] || F[k], L);
  const t = (k) => E(pick(k));
  const svcs = own.extraService ? F.svcs.flatMap((s) => (s[0] === "Green Export Marketing" ? [s, own.extraService] : [s])) : F.svcs;
  const opts = svcs.map(([en, zh]) => `                <option value="${E(en)}">${E(L.key === "zh" ? zh : en)}</option>\n`).join("");
  const budgets = pick("budgets").map((b) => `                <label><input type="radio" name="budget" value="${E(b)}"><span>${E(b)}</span></label>\n`).join("");
  const methods = (L.key === "zh" ? [["WeChat", "微信", WX], ["WhatsApp", "WhatsApp", WA_SVG], ["Email", "邮箱", MAIL_SVG]] : [["WhatsApp", "WhatsApp", WA_SVG], ["Email", "Email", MAIL_SVG], ["WeChat", "WeChat", WX]])
    .map(([v, l, svg], i) => `                <label><input type="radio" name="contact_method" value="${v}"${i === 0 ? " checked" : ""}><span>${svg}${E(l)}</span></label>\n`).join("");
  const benefits = pick("benefits").map((b) => `            <li>${E(b)}</li>\n`).join("");
  return `    <section class="rk-consult" aria-labelledby="rk-consult-title">
      <div class="rk-consult-card">
        <div class="rk-consult-intro">
          <p class="rk-consult-badge">${E(T(own.badge || C.OFFER.title, L))}</p>
          <h2 id="rk-consult-title">
            <span>${t("h2a")}</span>
            <em>${t("h2b")}</em>
          </h2>
          <p class="rk-consult-lead">${E(T(own.lead || C.OFFER.text, L))}</p>
          <ul class="rk-consult-benefits">
${benefits}          </ul>
          ${contactButtons(L)}
          <article class="rk-consult-person">
            <figure class="rk-consult-portrait"><img src="/assets/team/yasir.webp" alt="${L.key === "zh" ? "Hurfi Global 策略与咨询负责人 Yasir Arafat" : "Yasir Arafat, Head of Strategy and Consulting at Hurfi Global"}" width="200" height="200" loading="lazy" decoding="async"></figure>
            <div>
              <h3>Yasir Arafat</h3>
              <p class="rk-consult-role">${t("role")}</p>
              <p class="rk-consult-note">${t("note")}</p>
              <button class="rk-consult-wechat" type="button" data-open-modal="yasir-wechat">${WX}${t("wxY")} <span aria-hidden="true">→</span></button>
            </div>
          </article>
          <article class="rk-consult-mini">
            <img src="/assets/team/sharuk.webp" alt="${L.key === "zh" ? "Hurfi Global 中国客户关系协调 Shahruk Karim Simanto" : "Shahruk Karim Simanto, China Client Relations Coordinator at Hurfi Global"}" width="104" height="104" loading="lazy" decoding="async">
            <div>
              <h3>Shahruk Karim Simanto</h3>
              <p>${t("miniRole")}</p>
              <p>${t("chinaContact")} <a href="${C.CONTACT.phoneCNHref}">${C.CONTACT.phoneCN}</a></p>
              <button class="rk-consult-mini-link" type="button" data-open-modal="shahruk-wechat">${WX}${t("wxS")} <span aria-hidden="true">↗</span></button>
            </div>
          </article>
        </div>

        <div class="rk-consult-form-wrap" id="book-form">
          <h3>${t("formH")}</h3>
          <p class="rk-consult-form-lead">${t("formLead")}</p>
          <form class="rk-consult-form" name="project-inquiry" toolname="request_consultation" tooldescription="Send a project inquiry to Hurfi Global: websites, SEO, Google Ads, social media or Green Export Marketing for Chinese manufacturers. Needs name, email, service and project details; Hurfi Global replies by email." method="POST" action="${hrefOf("/thank-you/", L)}" novalidate>
            <input type="hidden" name="form-name" value="project-inquiry">
            <input type="hidden" name="page" value="${E((L.prefix || "") + url)}">
            <input type="hidden" name="language" value="${L.code}">
            <p class="rk-consult-honey"><label>${t("honey")} <input name="bot-field" tabindex="-1" autocomplete="off"></label></p>
            <label class="rk-consult-field">${t("name")}
              <input type="text" name="name" required autocomplete="name" placeholder="${t("nameP")}" aria-describedby="consult-err-name">
              <span class="rk-consult-error" id="consult-err-name" hidden>${t("nameE")}</span>
            </label>
            <label class="rk-consult-field">${t("email")}
              <input type="email" name="email" required autocomplete="email" placeholder="you@company.com" aria-describedby="consult-err-email">
              <span class="rk-consult-error" id="consult-err-email" hidden>${t("emailE")}</span>
            </label>
            <label class="rk-consult-field">${L.key === "zh" ? t("wc") : t("wa")}
              ${L.key === "zh" ? `<input type="text" name="wechat" placeholder="${t("wcP")}" autocomplete="off">` : `<input type="tel" name="whatsapp" autocomplete="tel" inputmode="tel" placeholder="${t("waP")}">`}
            </label>
            <label class="rk-consult-field">${L.key === "zh" ? t("wa") : t("wc")}
              ${L.key === "zh" ? `<input type="tel" name="whatsapp" autocomplete="tel" inputmode="tel" placeholder="${t("waP")}">` : `<input type="text" name="wechat" placeholder="${t("wcP")}" autocomplete="off">`}
            </label>
            <label class="rk-consult-field rk-consult-span">${t("co")}
              <input type="text" name="company" autocomplete="organization" placeholder="${t("coP")}">
            </label>
            <label class="rk-consult-field">${t("svc")}
              <select name="service" required aria-describedby="consult-err-service">
                <option value="">${t("svcP")}</option>
${opts}              </select>
              <span class="rk-consult-error" id="consult-err-service" hidden>${t("svcE")}</span>
            </label>
            <fieldset class="rk-consult-choice">
              <legend>${t("budget")}</legend>
              <div class="rk-consult-pills">
${budgets}              </div>
            </fieldset>
            <label class="rk-consult-field">${t("details")}
              <textarea name="details" required rows="4" placeholder="${t("detailsP")}" aria-describedby="consult-err-details"></textarea>
              <span class="rk-consult-error" id="consult-err-details" hidden>${t("detailsE")}</span>
            </label>
            <fieldset class="rk-consult-choice">
              <legend>${t("method")}</legend>
              <div class="rk-consult-pills">
${methods}              </div>
            </fieldset>
            <p class="rk-consult-fail" hidden role="alert">${t("fail")}</p>
            <button class="rk-consult-submit" type="submit">
              <span class="rk-consult-send-label">${t("send")}</span>
              <span class="rk-consult-send-wait" hidden>${t("wait")}</span>
              <span aria-hidden="true">→</span>
            </button>
          </form>
          <div class="rk-consult-done" hidden>
            <h3>${t("done")}</h3>
            <p>${t("doneP")}</p>
          </div>
        </div>
      </div>

${dialogs(L)}    </section>
`;
}

/* ------------------------------------------------------------ footer */
const FT = {
  nav: { en: "Navigation", zh: "导航" }, res: { en: "Resources", zh: "资源" }, city: { en: "City guides", zh: "城市指南" }, loc: { en: "Locations", zh: "办公地点" },
  contact: { en: "Contact", zh: "联系方式" }, legal: { en: "Legal", zh: "法律条款" },
  links: {
    nav: [["/", "Home", "首页"], ["/about/", "About", "关于我们"], ["/services/", "Services", "服务"], ["/projects/", "Projects", "项目案例"], ["/industries/", "Industries", "行业"], ["/locations/", "Locations", "地区"], ["/contact/", "Contact", "联系我们"], ["/brand-guidelines/", "Brand Guidelines", "品牌规范"]],
    res: [["/insights/", "Insights", "出海洞察"], ["/insights/manufacturer-website-rfq-checklist/", "RFQ website checklist", "询盘网站清单"], ["/insights/international-seo-checklist-for-exporters/", "International SEO checklist", "国际SEO清单"], ["/insights/industrial-product-page-seo/", "Industrial product page SEO", "工业产品页SEO"], ["/locations/china/", "China directory", "中国城市目录"]],
    city: [["/locations/china/shenzhen/", "Shenzhen", "深圳"], ["/locations/china/guangzhou/", "Guangzhou", "广州"], ["/locations/china/shanghai/", "Shanghai", "上海"], ["/locations/china/suzhou/", "Suzhou", "苏州"], ["/locations/china/ningbo/", "Ningbo", "宁波"], ["/locations/china/xian/", "Xi'an", "西安"], ["/locations/#city-guides", "All city guides", "全部城市指南"]],
    legal: [["/privacy-policy/", "Privacy Policy", "隐私政策"], ["/terms/", "Terms & Conditions", "条款与条件"], ["/refund-policy/", "Refund & Return Policy", "退款政策"]],
  },
  china: { en: "China", zh: "中国" }, bd: { en: "Bangladesh", zh: "孟加拉国" },
  googleKicker: { en: "Find us on", zh: "查看我们的" }, googleName: { en: "Google", zh: "Google 商家资料" },
  googleAria: { en: "Hurfi Global on Google (opens in a new tab)", zh: "Hurfi Global 的 Google 商家资料（在新标签页打开）" },
  partner: { en: "Official Hostinger® Agency Partner", zh: "Hostinger® 官方合作伙伴机构" }, partnerSub: { en: "Websites we build are hosted with priority Hostinger support.", zh: "我们建设的网站可托管在 Hostinger，并享有优先技术支持。" },
  rights: { en: "All rights reserved.", zh: "保留所有权利。" }, top: { en: "Back to top", zh: "返回顶部" }, bogura: { en: "Bogura", zh: "博格拉" }, xian: { en: "Xi'an", zh: "西安" },
};
function footerBlock(L) {
  const z = L.key === "zh";
  const list = (items) => items.map(([p, en, zh]) => { const [b, h] = p.split("#"); return `<li><a href="${hrefOf(b, L)}${h ? "#" + h : ""}">${E(z ? zh : en)}</a></li>`; }).join("");
  const wx = (w) => `<li><button type="button" class="footer-link-btn" data-open-modal="${w.id}">${z ? "微信" : "WeChat"}：${E(T(w.name, L))}</button></li>`;
  const contact = z
    ? wx(C.CONTACT.wechat[0]) + wx(C.CONTACT.wechat[1]) + `<li><a href="${C.CONTACT.phoneCNHref}">${C.CONTACT.phoneCN}</a></li><li><a href="mailto:${C.CONTACT.email}">${C.CONTACT.email}</a></li><li><a href="${C.CONTACT.whatsapp}" target="_blank" rel="noopener noreferrer">WhatsApp</a></li>`
    : `<li><a href="${C.CONTACT.whatsapp}" target="_blank" rel="noopener noreferrer">WhatsApp</a></li><li><a href="mailto:${C.CONTACT.email}">${C.CONTACT.email}</a></li>` + wx(C.CONTACT.wechat[0]).replace("：", ": ") + `<li><a href="${C.CONTACT.phoneCNHref}">${C.CONTACT.phoneCN}</a></li>`;
  const social = `<li><a href="${C.CONTACT.linkedin}" target="_blank" rel="noopener noreferrer">LinkedIn</a></li><li><a href="${C.CONTACT.instagram}" target="_blank" rel="noopener noreferrer">Instagram</a></li><li><a href="${C.CONTACT.rednote}" target="_blank" rel="noopener noreferrer">${z ? "小红书" : "RedNote"}</a></li><li><a href="${C.CONTACT.zhihu}" target="_blank" rel="noopener noreferrer">${z ? "知乎" : "Zhihu"}</a></li>`;
  return `<footer class="site-footer"><div class="footer-card"><div class="footer-top footer-top--6">` +
    `<nav aria-label="${E(T(FT.nav, L))}"><p class="footer-kicker">${E(T(FT.nav, L))}</p><ul class="footer-list">${list(FT.links.nav)}<li><a href="${hrefOf("/book-consultation/", L)}#book-form">${E(T(C.OFFER.button, L))}</a></li></ul></nav>` +
    `<nav aria-label="${E(T(FT.res, L))}"><p class="footer-kicker">${E(T(FT.res, L))}</p><ul class="footer-list">${list(FT.links.res)}</ul></nav>` +
    `<nav aria-label="${E(T(FT.city, L))}"><p class="footer-kicker">${E(T(FT.city, L))}</p><ul class="footer-list">${list(FT.links.city)}</ul></nav>` +
    `<div><p class="footer-kicker">${E(T(FT.loc, L))}</p>` +
    `<div class="footer-place"><p class="footer-place-name">${E(T(FT.china, L))}</p><p class="footer-address">${E(T(C.ADDRESS.cn, L))}</p><a class="footer-phone" href="${C.CONTACT.phoneCNHref}">${C.CONTACT.phoneCN}</a></div>` +
    `<div class="footer-place"><p class="footer-place-name">${E(T(FT.bd, L))}</p><p class="footer-address">${E(T(C.ADDRESS.bd, L))}</p><a class="footer-phone" href="${C.CONTACT.phoneBDHref}">${C.CONTACT.phoneBD}</a></div></div>` +
    `<nav aria-label="${E(T(FT.contact, L))}"><p class="footer-kicker">${E(T(FT.contact, L))}</p><ul class="footer-list">${contact}${social}</ul></nav>` +
    `<nav aria-label="${E(T(FT.legal, L))}"><p class="footer-kicker">${E(T(FT.legal, L))}</p><ul class="footer-list">${list(FT.links.legal)}<li><button type="button" class="footer-link-btn" data-cookie-settings>${z ? "Cookie 设置" : "Cookie settings"}</button></li></ul></nav></div>` +
    `<div class="footer-partner"><a class="footer-partner-badge" href="https://www.hostinger.com?REFERRALCODE=DSZYASIRA579" target="_blank" rel="sponsored noopener"><img src="/assets/img/partners/hostinger-partner-brand-dark.svg" alt="${E(T(FT.partner, L))}" width="120" height="45" loading="lazy" decoding="async"></a>` +
    `<p class="footer-partner-text"><strong>${E(T(FT.partner, L))}</strong> <span>${E(T(FT.partnerSub, L))}</span></p>` +
    `<div class="footer-badges">` +
    // Google Business Profile (share link from the owner). No rating shown: we only state what the link proves.
    `<a class="footer-google-badge" href="https://share.google/3tYm5Cbxq2da5Xukm" target="_blank" rel="noopener" aria-label="${E(T(FT.googleAria, L))}">` +
    `<svg viewBox="0 0 48 48" width="24" height="24" aria-hidden="true" focusable="false"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>` +
    `<span><small>${E(T(FT.googleKicker, L))}</small><strong>${E(T(FT.googleName, L))}</strong></span></a>` +
    // TechBehemoths company verification: their checker looks for this followed link on the home page.
    `<a class="footer-verified-badge" href="https://techbehemoths.com/company/hurfi" target="_blank" rel="noopener" data-techbehemoths-verification><img src="https://cdn.techbehemoths.com/public/static/validation/tb-verified-logo.svg" alt="TechBehemoths Verification" width="123" height="40" loading="lazy" decoding="async"></a></div></div>` +
    `<div class="footer-meta"><p>© <span id="year">${new Date().getFullYear()}</span> Hurfi Global. <span>${E(T(FT.rights, L))}</span></p>` +
    `<div class="footer-clocks"><p><span>${E(T(FT.xian, L))}</span> <span aria-hidden="true">→</span> <time data-tz="Asia/Shanghai">--:--:--</time></p><p><span>${E(T(FT.bogura, L))}</span> <span aria-hidden="true">→</span> <time data-tz="Asia/Dhaka">--:--:--</time></p></div>` +
    `<button type="button" class="footer-top-btn">${E(T(FT.top, L))}</button></div><p class="footer-mark" aria-hidden="true">Hurfi Global</p></div></footer>`;
}

/* ------------------------------------------------------------ trust line for a page */
const DICT = (() => {
  // Chinese names of industries (from the two industries hubs) for the location lines.
  const en = rd("industries/index.html"), zh = fs.existsSync(path.join(ROOT, "zh/industries/index.html")) ? rd("zh/industries/index.html") : "";
  const pick = (s) => Object.fromEntries([...s.matchAll(/<a class="ind-card" href="(?:\/zh)?\/industries\/([a-z0-9-]+)\/"><h3>([^<]+)<\/h3>/g)].map((m) => [m[1], m[2].replace(/&amp;/g, "&")]));
  return { en: pick(en), zh: pick(zh) };
})();
const LOC_T = [
  { en: (p, a, b) => `${p} has many ${a} and ${b} factories chasing the same orders. US & Western buyers choose the one whose website answers their questions first.`,
    zh: (p, a, b) => `${p}有众多${a}与${b}工厂在争取同一批订单，欧美买家会选择网站能先回答他们问题的那一家。` },
  { en: (p, a, b) => `Buyers looking at ${p}'s ${a} and ${b} suppliers see dozens of similar factories, and they contact the one whose website answers their questions first.`,
    zh: (p, a, b) => `欧美买家在${p}的${a}和${b}供应商中会看到大量同类工厂，他们会联系网站率先把问题讲清楚的那一家。` },
  { en: (p, a, b) => `In ${p}, ${a} and ${b} makers sit side by side. US & Western buyers pick the factory whose website answers their questions before the others do.`,
    zh: (p, a, b) => `在${p}，${a}和${b}企业比邻而居，欧美买家会挑选网站抢先解答他们疑问的工厂。` },
];
const locIndex = {};
function locationLine(url, enHtml, zhHtml) {
  const crumb = (h) => ((h || "").match(/<span aria-current="page">([^<]+)<\/span>/) || [])[1];
  const main = enHtml.slice(enHtml.indexOf("<main"), enHtml.indexOf("</main>"));
  const inds = [...new Set([...main.matchAll(/href="\/industries\/([a-z0-9-]+)\/"/g)].map((m) => m[1]))].filter((s) => DICT.en[s] && DICT.zh[s]).slice(0, 2);
  const pEn = (crumb(enHtml) || "").replace(/&#x27;|&#39;/g, "'"), pZh = crumb(zhHtml) || pEn;
  if (!pEn || inds.length < 2) return null;
  const i = (locIndex.n = (locIndex.n || 0) + 1) % LOC_T.length;
  const lc = (s) => s.replace(/\b([A-Z])([a-z])/g, (m, a, b) => a.toLowerCase() + b).replace(/\bEv\b/i, "EV").replace(/\bcnc\b/i, "CNC").replace(/\boem\b/i, "OEM").replace(/\bodm\b/i, "ODM").replace(/\bhvac\b/i, "HVAC");
  return { en: LOC_T[i].en(pEn, lc(DICT.en[inds[0]]), lc(DICT.en[inds[1]])), zh: LOC_T[i].zh(pZh, DICT.zh[inds[0]], DICT.zh[inds[1]]) };
}
function trustFor(url, enHtml, zhHtml) {
  if (C.TRUST[url]) return { line: C.TRUST[url], where: "top" };
  if (CITY_SERVICE[url]) return { line: CITY_SERVICE[url], where: "top" };
  let m = url.match(/^\/industries\/([a-z0-9-]+)\/$/);
  if (m && INDUSTRY[m[1]]) return { line: INDUSTRY[m[1]], where: "top" };
  m = url.match(/^\/insights\/([a-z0-9-]+)\/$/);
  if (m && INSIGHT[m[1]]) return { line: INSIGHT[m[1]], where: "close" };
  if (/^\/locations\/china\/[a-z-]+\/$/.test(url)) { const l = locationLine(url, enHtml, zhHtml); if (l) return { line: l, where: "top" }; }
  return null;
}

/* ------------------------------------------------------------ assets versioning */
const ver = (rel) => crypto.createHash("sha1").update(fs.readFileSync(path.join(ROOT, rel))).digest("hex").slice(0, 10);
const FONTS_CSS = `<link rel="stylesheet" href="/assets/css/fonts.css?v=${ver("assets/css/fonts.css")}">`;
const SHARED_CSS = `<link rel="stylesheet" href="/assets/css/site-shared.css?v=${ver("assets/css/site-shared.css")}">`;
// Analytics (Baidu Tongji, GA4, GTM, Clarity) set cookies, so they load only after the visitor accepts in the cookie
// bar (initCookieBar in assets/js/site.js). The choice is kept in localStorage for 12 months, then asked again.
const CONSENT_OK = 'function ok(){try{var c=JSON.parse(localStorage.getItem("hurfi-consent"));return !!c&&c.v==="yes"&&Date.now()-c.t<31536e6}catch(e){return false}}';
const BAIDU = C.BAIDU_TONGJI_ID
  ? `<script>var _hmt=_hmt||[];(function(){var h=location.hostname;if(h!=="hurfi.com"&&h!=="www.hurfi.com")return;function go(){var hm=document.createElement("script");hm.async=true;hm.src="https://hm.baidu.com/hm.js?${C.BAIDU_TONGJI_ID}";var s=document.getElementsByTagName("script")[0];s.parentNode.insertBefore(hm,s);}${CONSENT_OK}if(ok())go();else addEventListener("hurfi-consent",go,{once:true});})();</script>\n`
  : "";

/* ------------------------------------------------------------ JSON-LD */
const SHARED_ID = /#(organization|website|professionalservice)$/;
function rewriteLd(json, L) {
  let o;
  try { o = JSON.parse(json); } catch { return json; }
  const walk = (n, shared) => {
    if (Array.isArray(n)) return n.map((x) => walk(x, shared));
    if (!n || typeof n !== "object") return n;
    shared = shared || SHARED_ID.test(n["@id"] || "") || ["Organization", "WebSite", "ProfessionalService"].includes(n["@type"]);
    const out = {};
    for (const [k, v] of Object.entries(n)) {
      if (typeof v === "string") {
        if (k === "inLanguage") out[k] = L.code;
        else if (!shared && ["@id", "url", "item", "mainEntityOfPage"].includes(k) && (v.startsWith(SITE + "/") || v === SITE)) {
          const [base, frag] = v.split("#"); out[k] = mapUrl(base, L) + (frag !== undefined ? "#" + frag : "");
        } else out[k] = v;
      } else out[k] = walk(v, shared);
    }
    // the one Organization node carries the new address (config.mjs)
    if (n["@type"] === "Organization" && Array.isArray(out.address)) out.address = [{ "@type": "PostalAddress", ...C.ADDRESS.cn.ld }, { "@type": "PostalAddress", ...C.ADDRESS.bd.ld }];
    return out;
  };
  return JSON.stringify(walk(o, false)).replace(/<\//g, "<\\/");
}

/* ------------------------------------------------------------ images (WebP variants, srcset, lazy, LCP) */
// scripts/site/images.json maps a heavy original to its WebP variants (made by the image script, ≤ 150 KB each).
const IMG_MAP = fs.existsSync(path.join(HERE, "images.json")) ? JSON.parse(fs.readFileSync(path.join(HERE, "images.json"), "utf8")) : {};
const IMG_SIZES = [[/\/proof\//, "(max-width: 700px) 92vw, 380px"], [/\/box-img\//, "(max-width: 700px) 92vw, 560px"], [/\/client-logo\//, "160px"], [/./, "(max-width: 960px) 92vw, 600px"]];
function images(body) {
  // the first hero block keeps its images eager; its main image is the LCP candidate
  let heroStart = -1, heroEnd = -1;
  const hm = /<(section|header) class="(?:[^"]*\s)?(rk-hero|about-hero)(?:\s[^"]*)?"[^>]*>/.exec(body);
  if (hm) { const r = blockRange(body, /<(?:section|header) class="(?:[^"]*\s)?(?:rk-hero|about-hero)(?:\s[^"]*)?"[^>]*>/, hm[1]); if (r) [heroStart, heroEnd] = r; }
  const mainStart = body.indexOf("<main");
  let hasHigh = /fetchpriority="high"/.test(body);
  return body.replace(/<img\b[^>]*>/g, (tag, off) => {
    let t = tag;
    const src = ((t.match(/\ssrc="([^"]+)"/) || [])[1] || "").split("?")[0];
    const v = IMG_MAP[src];
    if (v && v.length) {
      t = t.replace(/\ssrc="[^"]+"/, ` src="${v[v.length - 1].src}"`);
      if (v.length > 1 && !/\ssrcset=/.test(t)) t = t.replace(/^<img/, `<img srcset="${v.map((x) => x.src + " " + x.w + "w").join(", ")}" sizes="${IMG_SIZES.find(([re]) => re.test(src))[1]}"`);
    }
    const inHero = off > heroStart && off < heroEnd, inMain = mainStart >= 0 && off > mainStart;
    if (!/\sloading=/.test(t) && inMain && !inHero) t = t.replace(/^<img/, '<img loading="lazy"');
    if (inHero && !/data-keep-lazy/.test(t)) t = t.replace(/\sloading="lazy"/, ""); // first-screen images load straight away
    if (!/\sdecoding=/.test(t)) t = t.replace(/^<img/, '<img decoding="async"');
    if (!hasHigh && inHero && !/client-logo|partners|hostinger|\.svg$/.test(src) && !/loading="lazy"/.test(t)) { t = t.replace(/^<img/, '<img fetchpriority="high"'); hasHigh = true; }
    return t;
  });
}

/* ------------------------------------------------------------ Baidu time factor */
const unent = (s) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
// "2026-12-11T09:00:00+06:00" -> "2026-12-11T11:00:00" (Beijing time, the format Baidu's 时间因子规范 asks for)
function beijing(s) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s + "T00:00:00";
  const d = new Date(s);
  return isNaN(d) ? null : new Date(d.getTime() + 8 * 3600e3).toISOString().slice(0, 19);
}
// Articles (JSON-LD with datePublished) get Baidu's cambrian block: pubDate / upDate in Beijing time.
function baiduTime(head, selfUrl, title) {
  const pub = (head.match(/"datePublished":"([^"]+)"/) || [])[1];
  if (!pub) return "";
  const mods = [...head.matchAll(/"dateModified":"([^"]+)"/g)].map((m) => beijing(m[1])).filter(Boolean).sort();
  const pubDate = beijing(pub);
  if (!pubDate) return "";
  const upDate = mods.length && mods[mods.length - 1] > pubDate ? mods[mods.length - 1] : pubDate;
  const desc = (head.match(/<meta name="description" content="([^"]*)"/) || [])[1];
  const img = (head.match(/<meta property="og:image" content="([^"]*)"/) || [])[1];
  const o = { "@context": "https://ziyuan.baidu.com/contexts/cambrian.jsonld", "@id": selfUrl, title: unent(title) };
  if (img) o.images = [unent(img)];
  if (desc) o.description = unent(desc);
  o.pubDate = pubDate;
  o.upDate = upDate;
  return `  <script type="application/ld+json">${JSON.stringify(o).replace(/<\//g, "<\\/")}</script>\n`;
}

/* ------------------------------------------------------------ home page (scroll-animated blocks) */
const MEDIA = JSON.parse(rd("scripts/hurfi-pages/content/case-media.json"));
const HOME = homeBlocks({ E, T, hrefOf, CASES, BRAND, MEDIA, CTA: C.OFFER.button });
// services hub: replaces <div data-services-page></div> in services/index.html
const SERVICES_PAGE = servicesBlocks({ E, T, hrefOf, CASES, MEDIA, STATS: C.STATS, STATS_NOTE: C.STATS_NOTE, PRICING: C.PRICING, CTA: C.OFFER.button });
// about page: replaces <div data-about-top></div> and <div data-about-end></div> in about/index.html
const ABOUT = aboutBlocks({ E, T, hrefOf, CASES, STATS: C.STATS, STATS_NOTE: C.STATS_NOTE, ADDRESS: C.ADDRESS, CTA: C.OFFER.button, readFile: (p) => fs.readFileSync(path.join(ROOT, p)) }), ABOUT_LD = aboutLd({ SITE, hrefOf });
const SERVICES_FAQ = servicesFaq({ E, hrefOf }), SERVICES_LD = servicesLd({ SERVICES, PRICING: C.PRICING, SITE, hrefOf });

/* ------------------------------------------------------------ page transform */
const BANNED = /最|第一|唯一|顶级|首选|国家级|极致|100%/;
function transform(html, url, L, enHtml, zhHtml) {
  const other = L.key === "zh" ? EN : ZH;
  const hasZh = HAS_ZH.has(url) || !!ZH_PAGE_TEXT[url];
  const selfUrl = SITE + (L.prefix || "") + url, zhUrl = SITE + url, enUrl = SITE + "/en" + url;
  const noindex = /<meta name="robots" content="[^"]*noindex/i.test(html);
  const [headPart, bodyPart] = [html.slice(0, html.indexOf("<body")), html.slice(html.indexOf("<body"))];
  let h = headPart;
  // <html lang>
  h = h.replace(/<html[^>]*>/, `<html lang="${L.code}" data-static-lang="${L.key}">`);
  // Google Fonts out, self-hosted fonts + shared CSS in
  h = h.replace(/[ \t]*<link[^>]*fonts\.(googleapis|gstatic)\.com[^>]*>\n?/g, "").replace(/[ \t]*<noscript>\s*<\/noscript>\n?/g, "");
  h = h.replace(/(<link rel="stylesheet" href="\/assets\/css\/style\.css\?v=[^"]+">)/, `${FONTS_CSS}\n  $1\n  ${SHARED_CSS}`);
  if (!h.includes("fonts.css")) h = h.replace("</head>", `  ${FONTS_CSS}\n  ${SHARED_CSS}\n</head>`);
  // /favicon.ico (16/32/48 px) next to the SVG icon: Google's crawler and older browsers ask for it (it used to 404)
  if (!h.includes('href="/favicon.ico"')) h = h.replace(/([ \t]*)(<link rel="icon" href="\/assets\/img\/hurfi-icon\.svg")/, '$1<link rel="icon" href="/favicon.ico" sizes="48x48">\n$1$2');
  // canonical + hreflang
  h = h.replace(/[ \t]*<!-- hurfi:gen:hreflang:(start|end) -->\n/g, "").replace(/[ \t]*<link rel="alternate" hreflang="[^"]*" href="[^"]*">\n/g, "");
  const alts = hasZh && !noindex
    ? `  <link rel="alternate" hreflang="${ZH.hreflang}" href="${zhUrl}">\n  <link rel="alternate" hreflang="${EN.hreflang}" href="${enUrl}">\n  <link rel="alternate" hreflang="x-default" href="${zhUrl}">\n`
    : "";
  if (/<link rel="canonical"[^>]*>/.test(h)) h = h.replace(/[ \t]*<link rel="canonical"[^>]*>\n?/, `  <link rel="canonical" href="${selfUrl}">\n${alts}`);
  else h = h.replace("</head>", `  <link rel="canonical" href="${selfUrl}">\n${alts}</head>`);
  // Open Graph
  h = h.replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${selfUrl}">`);
  h = h.replace(/[ \t]*<meta property="og:locale:alternate"[^>]*>\n/g, "");
  h = h.replace(/<meta property="og:locale" content="[^"]*">/, `<meta property="og:locale" content="${L.og}">${hasZh ? `\n  <meta property="og:locale:alternate" content="${other.og}">` : ""}`);
  // JSON-LD
  h = h.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g, (m, a, j, b) => a + rewriteLd(j, L) + b);
  if (BAIDU) h = h.replace("</head>", BAIDU + "</head>");
  // Baidu site verification: only from config, only on the Chinese home page
  h = h.replace(/[ \t]*<meta name="baidu-site-verification"[^>]*>\n?/g, "");
  if (C.BAIDU_SITE_VERIFICATION && L.key === "zh" && url === "/") h = h.replace("</head>", `  <meta name="baidu-site-verification" content="${E(C.BAIDU_SITE_VERIFICATION)}">\n</head>`);
  // Chinese keywords meta (Baidu): one source, scripts/site/zh-keywords.mjs; replaces any keywords tag the page had
  if (L.key === "zh") {
    h = h.replace(/[ \t]*<meta name="keywords"[^>]*>\n?/g, "");
    const kw = ZH_KEYWORDS[url];
    if (kw && kw.length) h = h.replace(/(<meta name="description"[^>]*>\n?)/, (x) => x + `  <meta name="keywords" content="${E(kw.join(","))}">\n`);
    else if (!noindex && url !== "/404/") console.warn(`keywords: no Chinese keywords for ${url} (add them to scripts/site/zh-keywords.mjs)`);
    // Baidu title format (scripts/site/zh-titles.mjs): one separator, Hurfi Global last
    let zTitle = null;
    h = h.replace(/<title>([^<]*)<\/title>/, (m, t) => { zTitle = baiduTitle(url, t.trim()); return `<title>${zTitle}</title>`; });
    for (const [attr, name] of [["property", "og:title"], ["name", "twitter:title"]]) {
      h = h.replace(new RegExp(`(<meta ${attr}="${name}" content=")([^"]*)(")`), (m, a, t, z) => a + baiduTitle(url, t.trim()) + z);
    }
    if (zTitle && !noindex && titleWidth(unent(zTitle)) > MAX_WIDTH) console.warn(`title: ${titleWidth(unent(zTitle))} wide (max ${MAX_WIDTH}) on ${url}: ${zTitle} (shorten it, or add one to ZH_TITLE in scripts/site/zh-titles.mjs)`);
    // Baidu time factor (百度时间因子): publish and update time of articles, in Beijing time
    if (zTitle && !noindex) h = h.replace("</head>", baiduTime(h, selfUrl, zTitle) + "</head>");
  }

  // home: its own spacing and scroll animations
  if (url === "/") h = h.replace("</head>", '  <link rel="stylesheet" href="/assets/css/home.css?v=1">\n</head>');
  if (url === "/about/") h = h.replace("</head>", () => `  <link rel="stylesheet" href="/assets/css/about.css?v=1">\n  <script type="application/ld+json">${JSON.stringify(ABOUT_LD(L)).replace(/<\//g, "<\\/")}</script>\n</head>`);
  if (url === "/services/") h = h.replace("</head>", () => '  <link rel="stylesheet" href="/assets/css/services.css?v=1">\n' + SERVICES_LD(L).map((o) => `  <script type="application/ld+json">${JSON.stringify(o).replace(/<\//g, "<\\/")}</script>\n`).join("") + "</head>");
  // /projects/: the case cards use the case-study styles and script (hover previews)
  if (url === "/projects/" && !h.includes("case-study.css")) h = h.replace("</head>", '  <link rel="stylesheet" href="/assets/css/case-study.css?v=1">\n</head>');
  let b = bodyPart;
  if (url === "/projects/" && !b.includes("case-study.js")) b = b.replace(/<\/body>/, '  <script src="/assets/js/case-study.js?v=1" defer></script>\n</body>');
  if (url === "/") b = b.replace(/<\/body>/, '  <script src="/assets/js/home-motion.js?v=1" defer></script>\n</body>');
  if (url === "/about/") b = b.replace(/<\/body>/, '  <script src="/assets/js/about-motion.js?v=1" defer></script>\n</body>');
  if (url === "/services/") b = b.replace(/<\/body>/, '  <script src="/assets/js/services-motion.js?v=1" defer></script>\n</body>');
  // links
  b = b.replace(/(\shref=")([^"]+)(")/g, (m, a, u, z) => a + (u.startsWith(SITE) || u.startsWith("/") ? mapUrl(u, L) : u) + z);
  // header: 中文 / EN links that keep the visitor on the same page
  const sw = `<div class="lang-switch lang-links" role="group" aria-label="${E(T(C.UI.language, L))}"><a href="${hasZh ? url : "/en" + url}" hreflang="${ZH.hreflang}" lang="${ZH.code}"${L.key === "zh" ? ' aria-current="true"' : ""}>${ZH.label}</a><a href="/en${url}" hreflang="${EN.hreflang}" lang="${EN.code}"${L.key === "en" ? ' aria-current="true"' : ""}>${EN.label}</a></div>`;
  if (/<div class="lang-switch"/.test(b)) b = replaceBlock(b, /<div class="lang-switch"[^>]*>/, "div", sw);
  else b = b.replace(/(<nav[^>]*data-site-nav)/, (x) => sw + x);
  b = b.replace(/<span class="badge badge-hot" aria-label="[^"]*">/g, `<span class="badge badge-hot" aria-label="${E(T(C.UI.hot, L))}">`);
  // footer (static, per language)
  b = replaceBlock(b, /<footer class="site-footer"[^>]*>/, "footer", footerBlock(L));
  const page = (b.match(/<body[^>]*data-page="([^"]*)"/) || [])[1] || "";
  const inMain = (fn) => { const s = b.indexOf("<main"), e = b.indexOf("</main>"); if (s < 0 || e < 0) return; b = b.slice(0, s) + fn(b.slice(s, e)) + b.slice(e); };
  // home + projects: stats, logos heading, no unverifiable ratings or quotes
  inMain((m) => {
    if (/<ul class="rk-meter"/.test(m)) {
      m = replaceBlock(m, /<ul class="rk-platforms"[^>]*>/, "ul", "");
      m = replaceBlock(m, /<ul class="rk-meter"[^>]*>/, "ul", statsBlock(L));
    }
    if (/<div class="rk-hero-logos"/.test(m) && !m.includes("logos-head")) m = m.replace(/(<div class="rk-hero-logos")/, (x) => logosHead(L) + x);
    if (/<section class="rk-voice"/.test(m)) m = replaceBlock(m, /<section class="rk-voice"[^>]*>/, "section", feedbackBlock(L));
    if (/<section class="rk-cmp"/.test(m)) m = replaceBlock(m, /<section class="rk-cmp"[^>]*>/, "section", compareBlock(L));
    // contact page: cards in the language's contact order (zh: WeChat/China first; en: WhatsApp and email first)
    if (url === "/contact/") {
      const r = blockRange(m, /<div class="desk-grid"[^>]*>/, "div");
      if (r) {
        const grid = m.slice(r[0], r[1]), open = grid.match(/^<div[^>]*>/)[0];
        let rest = grid.slice(open.length, -"</div>".length); const cards = [];
        let k;
        while ((k = blockRange(rest, /<article class="desk-card"[^>]*>/, "article"))) { cards.push(rest.slice(k[0], k[1])); rest = rest.slice(k[1]); }
        if (cards.length === 4) {
          const order = L.key === "zh" ? [1, 3, 0, 2] : [3, 0, 1, 2]; // 0 email, 1 China/WeChat, 2 Bangladesh, 3 WhatsApp + WeChat
          m = m.slice(0, r[0]) + open + "\n        " + order.map((i) => cards[i]).join("\n        ") + "\n      </div>" + m.slice(r[1]);
        }
      }
    }
    // existing consultation markup (home) is replaced by the shared one below
    m = replaceBlock(m, /<section class="rk-consult"[^>]*>/, "section", "");
    // Squoobee case study and feedback (projects), cards on home and website development
    if (url === "/projects/") {
      m = m.replace(/(<section class="proof-band")/, (x) => caseHub(L) + x);
      if (FEED.length && !m.includes('class="brief hx-feedback"')) m = m.replace(/(<section class="proof-band")/, (x) => feedbackBlock(L) + x);
    }
    if (url === "/") {
      m = m.replace(/(<section class="rk-services")/, (x) => HOME.workBlock(L) + x);
      // growth timeline + its animated picture side by side
      const tlr = blockRange(m, /<div class="rk-timeline"[^>]*>/, "div");
      if (tlr) m = m.slice(0, tlr[0]) + `<div class="hm-growth-grid">\n        ${HOME.stageBlock(L)}\n        ` + m.slice(...tlr) + "\n        </div>" + m.slice(tlr[1]);
      // film card: client phone screens above the text
      const fr = blockRange(m, /<div class="rk-film-copy"[^>]*>/, "div");
      if (fr) { const f = m.slice(...fr); m = m.slice(0, fr[0]) + f.replace(/^<div class="rk-film-copy"[^>]*>/, (x) => x + HOME.phonesBlock() + '<div class="hm-film-text">').replace(/<\/div>$/, "</div></div>") + m.slice(fr[1]); }
    }
    if (url === "/services/") {
      if (!m.includes("data-services-page")) throw new Error("services/index.html lost its <div data-services-page></div>");
      m = m.replace(/[ \t]*<div data-services-page><\/div>\n?/, () => SERVICES_PAGE(L));
      if (!m.includes("data-services-faq")) throw new Error("services/index.html lost its <div data-services-faq></div>");
      m = m.replace("<div data-services-faq></div>", () => SERVICES_FAQ(L));
    }
    if (url === "/about/") for (const k of ["top", "end"]) {
      if (!m.includes(`data-about-${k}`)) throw new Error(`about/index.html lost its <div data-about-${k}></div>`);
      m = m.replace(new RegExp(`[ \\t]*<div data-about-${k}></div>\\n?`), () => ABOUT[k](L));
    }
    if (url === "/services/website-development/") m = m.replace(/(<section class="proof-band")/, (x) => caseBlock(L, true) + x);
    // pricing: services hub, each service page, summary on home
    const svc = (url.match(/^\/services\/([a-z-]+)\/$/) || [])[1];
    // (a page with its own cost section, marked data-own-pricing, skips the shared pricing block)
    if ((url === "/services/" || svc) && !m.includes("data-own-pricing")) m = /<section class="rk-faq/.test(m) ? m.replace(/(<section class="rk-faq)/, (x) => pricingBlock(L, svc, false) + x) : m + pricingBlock(L, svc, false);
    if (url === "/") m = m.replace(/(<section class="rk-faq)/, (x) => pricingBlock(L, null, true) + x);
    // the page-specific trust line
    const tr = trustFor(url, enHtml, zhHtml);
    if (tr) {
      const block = trustBlock(T(tr.line, L), L, tr.where === "close");
      if (tr.where === "close") m = /<section class="brief hx-related-block"/.test(m) ? m.replace(/(    <section class="brief hx-related-block")/, (x) => block + x) : m + block;
      else if (url === "/") m = m.replace(/(<section class="rk-system")/, (x) => HOME.sayBlock(T(tr.line, L), T(C.UI.trustLabel, L)) + x);
      else if (/<nav class="hx-crumbs"/.test(m)) m = m.replace(/(<nav class="hx-crumbs"[\s\S]*?<\/nav>\n?)/, (x) => x + block);
      else if (/<\/header>/.test(m)) m = m.replace(/(<\/header>\n?)/, (x) => x + block);
      else m = m.replace(/(<main[^>]*>\n?)/, (x) => x + block);
    }
    // consultation form on every page except 404 / thank-you
    if (page !== "404" && page !== "thanks") m = m.includes("data-consult-slot") ? m.replace(/(<[^>]*data-consult-slot[^>]*>)/, (x) => x + "\n" + consultBlock(L, url)) : m + consultBlock(L, url);
    // other inquiry forms (China directory): the site's own form handler instead of formsubmit.co
    m = m.replace(/<form class="rk-consult-form" name="([^"]+)" method="POST" action="https:\/\/formsubmit\.co\/[^"]*"([^>]*)>/g,
      (x, name, rest) => `<form class="rk-consult-form" name="${name}" toolname="request_consultation" tooldescription="Send a project inquiry to Hurfi Global: websites, SEO, Google Ads, social media or Green Export Marketing for Chinese manufacturers. Needs name, email, service and project details; Hurfi Global replies by email." method="POST" action="${hrefOf("/thank-you/", L)}"${rest}>\n            <input type="hidden" name="page" value="${E((L.prefix || "") + url)}">`);
    m = m.replace(/[ \t]*<input type="hidden" name="_(subject|template|captcha|cc|next)" value="[^"]*">\n/g, "");
    return m;
  });
  // CTA wording: the free consultation
  b = L.key === "zh" ? b.replace(/>(\s*)预约咨询/g, ">$1预约免费咨询") : b.replace(/>(\s*)Book a Consultation/gi, ">$1Book a free consultation");
  // Chinese pages: a small "View this page in English" bar for visitors whose browser language is not Chinese.
  // A link only (no redirect); closing it is remembered in localStorage when storage is available.
  if (L.key === "zh") b = b.replace(/<\/body>/, `<script>
  (function () {
    var key = "hurfi-en-bar-closed";
    try { if (localStorage.getItem(key) === "1") return; } catch (e) {}
    var lang = (navigator.languages && navigator.languages[0]) || navigator.language || "";
    if (!lang || /^zh\\b/i.test(lang)) return;
    var bar = document.createElement("div");
    bar.className = "en-bar"; bar.lang = "en"; bar.setAttribute("role", "region"); bar.setAttribute("aria-label", "Language");
    bar.innerHTML = '<a class="en-bar-link" href="/en${url}" hreflang="en">View this page in English \\u2192</a><button class="en-bar-close" type="button" aria-label="Dismiss">\\u00d7</button>';
    bar.querySelector("button").addEventListener("click", function () {
      bar.parentNode.removeChild(bar);
      try { localStorage.setItem(key, "1"); } catch (e) {}
    });
    document.body.appendChild(bar);
  })();
</script>
</body>`);
  return h + images(b);
}

/* ------------------------------------------------------------ build */
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
const out = (rel, s) => { const p = path.join(DIST, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };
const report = { pages: 0, zh: 0, en: 0, fallback: [], rewrites: {} };
const adlawFail = [];
for (const url of pages) {
  const enHtml = rd(fileOf(url, EN));
  let zhHtml = HAS_ZH.has(url) ? rd(fileOf(url, ZH)) : null;
  if (!zhHtml && ZH_PAGE_TEXT[url]) {
    zhHtml = enHtml;
    for (const [a, z] of ZH_PAGE_TEXT[url]) zhHtml = zhHtml.split(a).join(z);
    // Chinese header from a Chinese page
    const zhHead = rd("zh/contact/index.html"), r = blockRange(zhHead, /<header class="site-header"[^>]*>/, "header");
    if (r) zhHtml = replaceBlock(zhHtml, /<header class="site-header"[^>]*>/, "header", zhHead.slice(r[0], r[1]));
  }
  out("en" + url + "index.html", transform(enHtml, url, EN, enHtml, zhHtml));
  report.en++;
  if (zhHtml) {
    // China Advertising Law: safe rewrites, then a hard check on the rendered page (adlaw.mjs)
    const safe = applySafe(transform(zhHtml, url, ZH, enHtml, zhHtml));
    if (safe.n) report.rewrites[url] = safe.n;
    for (const s of findBanned(safe.html)) adlawFail.push(`${url}  →  ${s}`);
    out(url.slice(1) + "index.html", safe.html);
    report.zh++;
  } else report.fallback.push(url);
  report.pages++;
}
// 404: Chinese first, with the English line
{
  let n = rd("404.html");
  const zh404 = [["This page drifted off.", "页面不存在"], ["The link does not match a Hurfi Global page. Head home, or contact us and say what you were looking for.", "该链接没有对应的页面。请返回首页，或联系我们告诉您要找的内容。（English: <a href=\"/en/\">hurfi.com/en/</a>）"], ["Back home", "返回首页"], ["Contact Hurfi Global", "联系我们"]];
  let z = n; for (const [a, b] of zh404) z = z.split(a).join(b);
  const fix404 = (s) => s.replace(/<link rel="canonical"[^>]*>\n?/, "").split('href="/en/404/"').join('href="/en/"').split('href="/404/"').join('href="/"');
  const z404 = applySafe(fix404(transform(z, "/404/", ZH, n, z))).html;
  for (const s of findBanned(z404)) adlawFail.push(`/404.html  →  ${s}`);
  out("404.html", z404);
  out("en/404.html", fix404(transform(n, "/404/", EN, n, z)));
}
// copy static files
const copyDir = (src, dst) => fs.cpSync(path.join(ROOT, src), path.join(DIST, dst), { recursive: true });
copyDir("assets", "assets");
for (const f of fs.readdirSync(ROOT)) {
  if (/\.(txt|svg|ico|png|webmanifest|xml)$/.test(f) && !["sitemap.xml", "llms.txt"].includes(f)) fs.copyFileSync(path.join(ROOT, f), path.join(DIST, f));
}
// sitemap with both languages and alternates
{
  const old = {};
  for (const m of rd("sitemap.xml").matchAll(/<url>\s*<loc>([^<]+)<\/loc>([\s\S]*?)<\/url>/g)) {
    const g = (t) => (m[2].match(new RegExp(`<${t}>([^<]+)</${t}>`)) || [])[1];
    old[m[1]] = { lastmod: g("lastmod"), changefreq: g("changefreq"), priority: g("priority") };
  }
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">\n';
  // image and video entries, taken from a page's own JSON-LD (Article / WebPage images, VideoObject)
  const X = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const media = (html) => {
    let o = "";
    const imgs = new Set();
    for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      let j; try { j = JSON.parse(m[1]); } catch { continue; }
      for (const n of j["@graph"] || [j]) {
        if (/^(Article|WebPage)$/.test(n["@type"])) for (const i of [].concat(n.image || [])) if (typeof i === "string" && !/\.svg$/.test(i)) imgs.add(i);
        if (n["@type"] === "VideoObject" && n.contentUrl) {
          const th = [].concat(n.thumbnailUrl)[0], sec = /^PT(?:(\d+)M)?(\d+)S$/.exec(n.duration || "");
          o += `    <video:video>\n      <video:thumbnail_loc>${X(th)}</video:thumbnail_loc>\n      <video:title>${X(n.name)}</video:title>\n      <video:description>${X(n.description || n.name)}</video:description>\n      <video:content_loc>${X(n.contentUrl)}</video:content_loc>\n${sec ? `      <video:duration>${(+(sec[1] || 0)) * 60 + +sec[2]}</video:duration>\n` : ""}      <video:publication_date>${X(n.uploadDate)}</video:publication_date>\n    </video:video>\n`;
        }
      }
    }
    return [...imgs].map((i) => `    <image:image><image:loc>${X(i)}</image:loc></image:image>\n`).join("") + o;
  };
  // sitemap-zh.xml: the Chinese pages only (for Baidu; declared in robots.txt next to sitemap.xml)
  let zhXml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
  const today = new Date().toISOString().slice(0, 10);
  for (const url of pages) {
    const src = rd(fileOf(url, EN));
    if (/<meta name="robots" content="[^"]*noindex/i.test(src)) continue;
    // the Chinese page is the main version: same priority/changefreq as the English one, newest lastmod of the two
    const meta = old[SITE + url] || {}, zold = old[SITE + "/zh" + url] || {};
    const zmeta = { ...meta, lastmod: [meta.lastmod, zold.lastmod].filter(Boolean).sort().pop() };
    const hasZh = HAS_ZH.has(url);
    const alt = hasZh ? `    <xhtml:link rel="alternate" hreflang="zh-CN" href="${SITE}${url}"/>\n    <xhtml:link rel="alternate" hreflang="en" href="${SITE}/en${url}"/>\n    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${url}"/>\n` : "";
    const entry = (loc, m, extra = "") => `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${m.lastmod || today}</lastmod>\n    <changefreq>${m.changefreq || "monthly"}</changefreq>\n    <priority>${m.priority || "0.6"}</priority>\n${alt}${extra}  </url>\n`;
    if (hasZh) xml += entry(SITE + url, zmeta, media(rd(fileOf(url, ZH))));
    if (hasZh) zhXml += `  <url>\n    <loc>${SITE}${url}</loc>\n    <lastmod>${zmeta.lastmod || today}</lastmod>\n    <changefreq>${zmeta.changefreq || "monthly"}</changefreq>\n    <priority>${zmeta.priority || "0.6"}</priority>\n  </url>\n`;
    xml += entry(SITE + "/en" + url, meta, media(src));
  }
  out("sitemap.xml", xml + "</urlset>\n");
  out("sitemap-zh.xml", zhXml + "</urlset>\n");
}
// llms.txt: Chinese first, then the English index with /en/ URLs
{
  const enTxt = rd("llms.txt").replace(/https:\/\/hurfi\.com(\/[^)\s]*)/g, (m, p) => SITE + mapPath(p, EN))
    .replace(/https:\/\/hurfi\.com\/en\/zh\//g, SITE + "/");
  const zhLines = ["/", "/about/", "/services/", "/services/website-development/", "/services/seo/", "/services/digital-marketing/", "/services/social-media-management/", "/services/green-export-marketing/", "/projects/", ...CASES.map((c) => `/projects/${c.slug}/`), "/industries/", "/locations/china/", "/insights/", "/contact/", "/book-consultation/"]
    .filter((u) => HAS_ZH.has(u)).map((u) => { const t = (rd(fileOf(u, ZH)).match(/<title>([^<]*)<\/title>/) || [])[1] || u; return `- [${t.replace(/&amp;/g, "&")}](${SITE}${u})`; }).join("\n");
  const price = C.PRICING.items.map((i) => `- ${i.zh.name}：${i.zh.unit}`).join("\n");
  out("llms.txt", `# Hurfi Global（中文）\n\n> Hurfi Global 是扎根中国（西安）的出海营销团队，拥有服务150多家欧美客户的实战经验，为中国制造企业提供外贸独立站、谷歌SEO、谷歌广告、海外社媒运营与绿色出海营销。网站默认中文。\n\n英文版：${SITE}/en/\n\n## 主要页面\n${zhLines}\n\n## 人民币报价（起步价）\n${price}\n\n## 联系方式\n- 微信：Yasir Arafat、Shahruk Karim Simanto（二维码见网站）\n- 电话：${C.CONTACT.phoneCN}\n- 邮箱：${C.CONTACT.email}\n- 小红书：${C.CONTACT.rednote}\n- 知乎：${C.CONTACT.zhihu}\n- 中国办公室：${C.ADDRESS.cn.zh}\n- 孟加拉国办公室：${C.ADDRESS.bd.en}\n\n---\n\n${enTxt}`);
}

/* ------------------------------------------------------------ performance pass (China speed) */
// Runs on the finished dist/ pages: unused CSS removed, critical CSS inlined per page with the rest loaded
// without blocking, scripts deferred, analytics after first interaction or 4 s, font preload, notes on
// Google links in Chinese pages, unused files dropped.
{
  const listHtml = (d, acc = []) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (e.name !== "assets") listHtml(p, acc); } else if (e.name.endsWith(".html")) acc.push(p); } return acc; };
  const files = listHtml(DIST);
  // unused files: the 3.6 MB dictionary source and the French runtime (no page loads them)
  for (const f of ["assets/js/i18n.js", "assets/js/i18n-fr.js", "assets/testimonials/captions.json"]) fs.rmSync(path.join(DIST, f), { force: true });
  for (const f of fs.readdirSync(path.join(DIST, "assets"), { recursive: true })) if (/\.md$/i.test(f)) fs.rmSync(path.join(DIST, "assets", f), { force: true });
  // site-wide tokens: classes/ids in every page + every word in the scripts (classes JS adds at runtime)
  const used = new Set(["html", "body"]);
  for (const f of files) { const s = fs.readFileSync(f, "utf8"); CSS.htmlTokens(s, used); for (const m of s.matchAll(/<script(?![^>]*ld\+json)[^>]*>([\s\S]*?)<\/script>/g)) CSS.jsTokens(m[1], used); }
  for (const f of fs.readdirSync(path.join(DIST, "assets", "js"), { recursive: true })) if (f.endsWith(".js")) CSS.jsTokens(fs.readFileSync(path.join(DIST, "assets", "js", f), "utf8"), used);
  // purge every stylesheet the pages link (fonts.css is inlined instead)
  const sheets = {};
  const fontsCss = fs.readFileSync(path.join(ROOT, "assets/css/fonts.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").trim();
  for (const f of files) for (const m of fs.readFileSync(f, "utf8").matchAll(/<link rel="stylesheet" href="\/assets\/css\/([\w.-]+\.css)\?v=[^"]*">/g)) {
    const name = m[1]; if (name === "fonts.css" || sheets[name]) continue;
    const nodes = CSS.filter(CSS.parse(fs.readFileSync(path.join(ROOT, "assets/css", name), "utf8")), used);
    const text = CSS.stringify(nodes);
    fs.writeFileSync(path.join(DIST, "assets/css", name), text);
    sheets[name] = { nodes, v: crypto.createHash("sha1").update(text).digest("hex").slice(0, 10), before: fs.statSync(path.join(ROOT, "assets/css", name)).size, after: Buffer.byteLength(text) };
  }
  const GTM = (C.GTM_ID || "GTM-TCWX44KL"), GA = (C.GA4_ID || "G-T8MMZH7KBP"), CLARITY = (C.CLARITY_ID || "yz67hx1ht5");
  // Google Tag Manager only on the English pages (/en/); Chinese pages (/ and /zh/) load GA4 and Clarity without it
  const LOADER = (zh) => `<script>
  /* Analytics load only with the visitor's consent, after the first interaction or 4 s after load, so they never block the first paint
     (and pages work in mainland China, where Google is blocked). */
  window.dataLayer = window.dataLayer || []; window.gtag = window.gtag || function () { dataLayer.push(arguments); };
  (function () {
    /* production hostname only: no pageviews from preview, test or local copies */
    var host = location.hostname; if (host !== "hurfi.com" && host !== "www.hurfi.com") return;
    var done = false, ev = ["pointerdown", "keydown", "scroll", "touchstart", "mousemove"], opt = { once: true, passive: true };
    function add(src) { var s = document.createElement("script"); s.async = true; s.src = src; document.head.appendChild(s); }
    function load() {
      if (done) return; done = true;
      ev.forEach(function (e) { removeEventListener(e, load, opt); });
${zh ? "" : `      dataLayer.push({ "gtm.start": new Date().getTime(), event: "gtm.js" }); add("https://www.googletagmanager.com/gtm.js?id=${GTM}");\n`}      gtag("js", new Date()); gtag("config", "${GA}"); add("https://www.googletagmanager.com/gtag/js?id=${GA}");
      window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); }; add("https://www.clarity.ms/tag/${CLARITY}");
    }
    ${CONSENT_OK}
    if (ok()) {
      ev.forEach(function (e) { addEventListener(e, load, opt); });
      addEventListener("load", function () { setTimeout(load, 4000); });
    } else addEventListener("hurfi-consent", load, { once: true });
  })();
</script>`;
  const FONT_PRELOAD = '<link rel="preload" href="/assets/fonts/PlusJakartaSans-normal-latin.woff2" as="font" type="font/woff2" crossorigin>';
  const INTL = /(<a\b[^>]*href="https?:\/\/(?:[a-z0-9-]+\.)*(?:google\.com|youtube\.com|web\.dev|withgoogle\.com|goo\.gl|g\.co)[^"]*"[^>]*>[\s\S]*?<\/a>)(?!<span class="intl-note">)/g;
  let critTotal = 0, notes = 0;
  for (const f of files) {
    let s = fs.readFileSync(f, "utf8");
    const zh = /<html lang="zh/.test(s);
    // analytics: replace the inline GTM / GA4 / Clarity snippets with the deferred loader
    s = s.replace(/<!-- Google Tag Manager -->[\s\S]*?<!-- End Google Tag Manager -->\n?/, "")
      .replace(/<!-- Google tag \(gtag\.js\) -->\n?<script async src="https:\/\/www\.googletagmanager\.com\/gtag\/js\?id=[^"]+"><\/script>\n?<script>[\s\S]*?<\/script>\n?/, "")
      .replace(/<!-- Clarity tracking code[^>]*-->\n?<script>[\s\S]*?<\/script>\n?/, "");
    // the no-JavaScript GTM frame cannot ask for consent, so it is removed everywhere
    s = s.replace(/[ \t]*<!-- Google Tag Manager \(noscript\) -->[\s\S]*?<!-- End Google Tag Manager \(noscript\) -->\n?/g, "")
      .replace(/[ \t]*<noscript><iframe src="https:\/\/www\.googletagmanager\.com\/ns\.html[^"]*"[\s\S]*?<\/noscript>\n?/g, "");
    if (!s.includes("Analytics load only with the visitor's consent")) s = s.replace(/<meta charset="UTF-8">/i, (m) => m + "\n  " + LOADER(zh));
    if (zh && s.includes("GTM-")) throw new Error(`Google Tag Manager left on a Chinese page: ${path.relative(DIST, f)}`);
    // critical CSS for what is on screen first: tokens up to the end of the hero (or the first part of <main>)
    const bodyAt = s.indexOf("<body"), b = s.slice(bodyAt);
    const hm = /<(section|header) class="(?:[^"]*\s)?(rk-hero|about-hero)(?:\s[^"]*)?"[^>]*>/.exec(b);
    let end = -1;
    if (hm) { const r = blockRange(b, /<(?:section|header) class="(?:[^"]*\s)?(?:rk-hero|about-hero)(?:\s[^"]*)?"[^>]*>/, hm[1]); if (r) end = bodyAt + r[1]; }
    if (end < 0) end = s.indexOf("<main") > 0 ? s.indexOf("<main") : bodyAt;
    // plus the sections right after the hero that share the first screen (avoids layout shift when the full CSS lands)
    end = Math.min(s.length, end + 12000);
    const above = CSS.htmlTokens(s.slice(0, end), new Set(["html", "body"]));
    // classes JS adds to the header and hero straight away stay in (scrolled header, nav state)
    for (const t of ["is-scrolled", "is-ready", "nav-ready", "is-open", "is-visible", "is-in"]) above.add(t);
    // speed: sections from the third one down and the footer are laid out and painted only when they come near the screen
    let crit = fontsCss + "\n" + "main>section:nth-of-type(n+3),.site-footer{content-visibility:auto;contain-intrinsic-size:auto 900px}\n";
    s = s.replace(/<link rel="stylesheet" href="\/assets\/css\/fonts\.css\?v=[^"]*">\n?\s*/, "");
    s = s.replace(/<link rel="stylesheet" href="\/assets\/css\/([\w.-]+\.css)\?v=[^"]*">/g, (m, name) => {
      const sh = sheets[name]; if (!sh) return m;
      crit += CSS.stringify(CSS.critical(sh.nodes, above)) + "\n";
      const href = `/assets/css/${name}?v=${sh.v}`;
      return `<link rel="preload" href="${href}" as="style" onload="this.onload=null;this.rel='stylesheet'"><noscript><link rel="stylesheet" href="${href}"></noscript>`;
    });
    critTotal += Buffer.byteLength(crit);
    s = s.replace(/(<link rel="preload" href="\/assets\/css\/)/, `<style id="critical-css">${crit.replace(/<\/style/gi, "<\\/style")}</style>\n  $1`);
    // fonts: Chinese pages use the system Chinese fonts (no webfont download); English pages preload the main font
    if (!zh && !s.includes("PlusJakartaSans-normal-latin.woff2\" as=\"font\"")) s = s.replace('<style id="critical-css">', FONT_PRELOAD + "\n  <style id=\"critical-css\">");
    // scripts: defer local scripts, drop the i18n runtime on English pages, self-host the Lottie player
    s = s.replace('src="https://cdn.jsdelivr.net/npm/@lottiefiles/lottie-player@2.0.12/dist/lottie-player.js"', 'src="/assets/js/vendor/lottie-player-2.0.12.js"');
    if (!zh) s = s.replace(/[ \t]*<script src="\/assets\/js\/i18n-run\.js[^"]*"[^>]*><\/script>\n?/, "");
    s = s.replace(/<script src="(\/assets\/js\/[^"]+)"(?![^>]*\b(?:defer|async))([^>]*)>/g, '<script src="$1" defer$2>');
    // Chinese pages: Google links need an international connection from mainland China
    if (zh) { const a = s.indexOf("<main"), z = s.indexOf("</main>"); if (a > 0 && z > a) { const m = s.slice(a, z).replace(INTL, (x) => { notes++; return x + '<span class="intl-note">（需国际网络访问）</span>'; }); s = s.slice(0, a) + m + s.slice(z); } }
    fs.writeFileSync(f, s);
  }
  const kb = (n) => Math.round(n / 1024);
  console.log(`css: ${Object.entries(sheets).map(([n, x]) => `${n} ${kb(x.before)}→${kb(x.after)} KB`).join(", ")}; critical CSS inlined on ${files.length} pages (avg ${kb(critTotal / files.length)} KB); ${notes} Google links noted on Chinese pages`);

  // cache busting: /assets/*.js|css?v=… gets the hash of the file actually published. These files are cached for a
  // year (immutable) by browsers and Cloudflare, so a hand-written version that is not bumped keeps serving the old
  // file; with the content hash every change gets a new URL and unchanged files keep theirs.
  const vcache = {};
  const vOf = (rel) => {
    if (!(rel in vcache)) { const p = path.join(DIST, rel); vcache[rel] = fs.existsSync(p) ? crypto.createHash("sha1").update(fs.readFileSync(p)).digest("hex").slice(0, 10) : null; }
    return vcache[rel];
  };
  let busted = 0;
  for (const f of files) {
    const s = fs.readFileSync(f, "utf8");
    const t = s.replace(/((?:src|href)="\/(assets\/[^"?#]+\.(?:js|css)))(?:\?v=[^"]*)?"/g, (m, a, rel) => { const v = vOf(rel); if (!v) return m; busted++; return `${a}?v=${v}"`; });
    if (t !== s) fs.writeFileSync(f, t);
  }
  console.log(`assets: ${busted} JS/CSS references versioned by content hash (${Object.values(vcache).filter(Boolean).length} files)`);
}

// guard: no campus/university address anywhere in the output, no banned terms in config copy
const bad = [];
(function scan(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (e.name !== "img" && e.name !== "fonts") scan(p); continue; }
  if (!/\.(html|js|json|txt|xml)$/.test(e.name)) continue; const s = fs.readFileSync(p, "utf8"); if (/Haitianyuan|Polytechnical|西北工业大学|海天苑|长安校区/.test(s)) bad.push(path.relative(DIST, p)); } })(DIST);
if (bad.length) { console.error("Old campus address still in:", bad.slice(0, 10)); process.exit(1); }
const cfgZh = JSON.stringify([C.STATS, C.STATS_NOTE, C.LOGOS, C.OFFER, C.PRICING, C.COMPARE, C.CASE, C.TRUST, INDUSTRY, INSIGHT, CITY_SERVICE, F, FT], (k, v) => v).match(/[一-鿿][^"]*/g) || [];
const cfgBad = cfgZh.filter((s) => BANNED.test(s));
if (cfgBad.length) { console.error("Absolute terms in config copy:", cfgBad); process.exit(1); }
// zh-pages.json: content fingerprint of every Chinese page in sitemap-zh.xml. The daily Baidu push workflow
// (.github/workflows/baidu-push.yml) reads it from the live site to find pages whose content really changed.
{
  const keys = {};
  for (const m of fs.readFileSync(path.join(DIST, "sitemap-zh.xml"), "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const p = m[1].replace(SITE, "");
    const f = path.join(DIST, decodeURI(p), "index.html");
    if (fs.existsSync(f)) keys[m[1]] = pageKey(fs.readFileSync(f, "utf8"));
  }
  out("zh-pages.json", JSON.stringify({ generated: new Date().toISOString(), pages: keys }));
}
fs.writeFileSync(path.join(ROOT, "build-report.json"), JSON.stringify(report, null, 1));
console.log(`dist: ${report.zh} Chinese pages at /, ${report.en} English pages at /en/; ${report.fallback.length} without Chinese (302 to /en/): ${report.fallback.join(", ")}`);
console.log(`ad-law: ${Object.values(report.rewrites).reduce((a, b) => a + b, 0)} safe rewrites on ${Object.keys(report.rewrites).length} Chinese pages; ${adlawFail.length} banned term(s) left`);
if (adlawFail.length) { console.error("China Advertising Law check failed. Fix these sentences in the source, or add a safe rewrite to scripts/site/adlaw.mjs:\n" + adlawFail.join("\n")); process.exit(1); }
if (warn.length) console.log(warn.join("\n"));

// Hostinger: .htaccess (redirects, headers), form handler, MCP server, Markdown copies. Pages without a Chinese
// version yet send / visitors to the English page (302).
hostingerize(DIST, { fallback: report.fallback.map((u) => [u, "/en" + u, "302"]) });
