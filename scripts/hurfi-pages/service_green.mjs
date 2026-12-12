#!/usr/bin/env node
/**
 * The Green Export Marketing service page in both languages, from one content file:
 *   content/service-green.mjs  ->  services/green-export-marketing/index.html    (English source page)
 *                                   zh/services/green-export-marketing/index.html (Chinese twin, hand-made)
 * Same layout as the SEO page (service-page-lib.mjs). zh_mirror.mjs lists this page in HANDMADE and keeps
 * the Chinese file as it is; scripts/site/build.mjs then builds / and /en/.
 * Images: assets/img/opt/gem-*.webp (own-work example layouts, no client data).
 * Price: PRICE in the content file; used in the pricing section, the FAQ and the Service JSON-LD.
 *
 *   node scripts/hurfi-pages/service_green.mjs
 */
import * as P from "./content/service-green.mjs";
import { SITE, ORG_ID, E, t, md, paras, icon, sec, eyebrow, head2, hero, toc, bento, cardGrid, cardRows, processSteps,
  priceBlock, faq, final, related, breadcrumbLd, faqLd, writePage, written, href } from "./service-page-lib.mjs";

const HERO = { ...P.HERO, slides: P.HERO.slides.map((s) => ({ ...s, src960: `/assets/img/opt/gem-${s.name}-960.webp`, src560: `/assets/img/opt/gem-${s.name}-560.webp` })) };
const BUILD = { ...P.BUILD, cards: P.BUILD.cards.map((c) => ({ ...c, img: c.img ? P.SHOTS[c.img] : undefined })) };

/** puts extra html at the end of a section, inside its wrapper */
const addEnd = (html, extra) => html.replace(/      <\/div>\n    <\/section>\n$/, extra + "      </div>\n    </section>\n");
const after = (list) => `        <div class="wd-head wd-sec-after">
${paras(list, "          ")}        </div>
`;

function seo() {
  const X = P.SEO;
  return sec(X.id, "wd-aeo", `        <div class="wd-ai-grid">
          <div class="wd-head wd-head--left">
            ${eyebrow()}
            <h2 id="${X.id}-title">${E(t(X.h2))}</h2>
${paras(X.paras, "            ")}          </div>
          <div>
            <div class="wd-checklist">
              <p class="wd-checklist-title">${md(X.listIntro)}</p>
              <ul>${X.list.map((x) => `<li>${icon("check", "wd-ic")}${md(x)}</li>`).join("")}</ul>
            </div>
            <p class="wd-callout">${icon("shield", "wd-ic")}<span>${md(X.note)}</span></p>
          </div>
        </div>
`);
}

function industries() {
  const X = P.INDUSTRIES;
  return sec(X.id, "wd-industries", `${head2(X)}        <ul class="wd-tags wd-tags--links wd-tags--center">${X.links.map(([u, n]) => `<li><a href="${href(u)}">${icon("factory", "wd-ic")}${E(t(n))}</a></li>`).join("")}</ul>
`);
}

function offer() {
  const X = P.OFFER;
  return `    <section class="wd-sec wd-offer" id="${X.id}" aria-labelledby="${X.id}-title">
      <div class="wd-wrap">
        <div class="wd-checklist wd-offer-card">
          <h2 id="${X.id}-title">${E(t(X.h2))}</h2>
${paras(X.paras, "          ")}          <ul>${X.list.map((x) => `<li>${icon("check", "wd-ic")}${md(x)}</li>`).join("")}</ul>
          <p><a class="wd-btn wd-btn--primary" href="#book-form" data-service="EU Buyer Green Check">${E(t(X.cta))} ${icon("arrow", "wd-ic wd-ic--btn")}</a></p>
          <p class="wd-note">${md(X.note)}</p>
        </div>
      </div>
    </section>
`;
}

const TOC = [
  ["why-now", { en: "Why now", zh: "为什么是现在" }], ["what-we-build", { en: "What we build", zh: "搭建内容" }],
  ["green-seo", { en: "Green SEO", zh: "绿色SEO" }], ["what-we-dont-claim", { en: "What we don't claim", zh: "我们不做的宣称" }],
  ["process", { en: "Process", zh: "流程" }], ["industries", { en: "Industries", zh: "行业" }], ["pricing", { en: "Pricing", zh: "价格" }],
  ["faq", { en: "FAQ", zh: "常见问答" }], ["green-check", { en: "Free green check", zh: "免费绿色检查" }],
];

writePage({
  pathname: P.META.path, generator: "service_green.mjs", content: "content/service-green.mjs", meta: P.META,
  // no GTM <noscript> here: text readers print its iframe code at the top of the page, and the container has no no-JS tags
  gtmNoscript: false,
  og: { src: "/assets/img/opt/gem-page-960.webp", w: 960, h: 600, alt: P.HERO.slides[0].alt },
  ld: () => {
    const page = SITE + P.META.path; // the build maps it to / (Chinese) or /en/ (English)
    return [
      breadcrumbLd(P.META.path, P.META.crumb),
      { "@context": "https://schema.org", "@type": "Service", name: t(P.META.serviceName), serviceType: t({ en: "Sustainability page and green SEO for exporters", zh: "外贸网站可持续发展页面与绿色SEO" }), url: page,
        description: t(P.META.description), provider: { "@id": ORG_ID }, areaServed: { "@type": "Country", name: "China" },
        audience: { "@type": "BusinessAudience", name: t({ en: "Chinese manufacturers and exporters selling to the EU", zh: "向欧盟出口的中国制造企业与出口企业" }) },
        offers: { "@type": "Offer", url: page, priceCurrency: "CNY", price: String(P.PRICE), priceSpecification: { "@type": "PriceSpecification", minPrice: P.PRICE, priceCurrency: "CNY" }, description: t(P.COST.price) },
        hasOfferCatalog: { "@type": "OfferCatalog", name: t(P.BUILD.h2), itemListElement: [...P.BUILD.cards.map((c) => c.h3), P.SEO.h2].map((x) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: t(x) } })) } },
      faqLd(P.FAQ),
    ];
  },
  main: () => `${hero(HERO, P.META.crumb)}${toc(TOC)}${addEnd(cardGrid(P.WHY, "wd-choose", "wd-why-card"), after(P.WHY.after))}${bento(BUILD, "wd-services")}${seo()}${cardRows(P.LIMITS, "wd-limits")}${processSteps(P.PROCESS)}${industries()}${priceBlock(P.COST)}${faq(P.FAQ)}${offer()}${final(P.FINAL)}    <div class="wd-consult" data-consult-slot></div>
${related(P.RELATED)}`,
});
console.log(written.length ? `written: ${written.join(", ")}` : "no changes");
