// Home page only: the scroll-animated blocks build.mjs writes into / and /en/.
//   sayBlock    the trust line as large type; words light up while scrolling
//   workBlock   client projects in a pinned, sideways-moving track (native swipe on phones / without JS)
//   stageBlock  the picture next to the growth timeline: factory page, search result, inquiry
//   phonesBlock a drifting row of client phone screens in the film card
// Styles: assets/css/home.css. Motion: assets/js/home-motion.js (GSAP, self-hosted). Everything is readable without JS.
// Strings are { en, zh }; Chinese copy follows the China Advertising Law like config.mjs.

const COPY = {
  workTitle: { en: "Scroll through our work.", zh: "边滚动，边看案例。" },
  workLead: { en: (n) => `${n} client projects, from a US toy store to a Manila clinic. Each home page moves as you scroll.`,
    zh: (n) => `${n}个客户项目，从美国玩具网店到马尼拉诊所。页面滚动时，每个网站首页也会随之移动。` },
  workAll: { en: "See all projects", zh: "查看全部案例" },
  workCase: { en: "Read the case study", zh: "查看项目案例" },
  workEnd: { en: "Your factory could be next.", zh: "下一个，可以是您的工厂。" },
  shot: { en: (n) => `${n} website home page`, zh: (n) => `${n} 网站首页` },
  stageNote: { en: "Illustration of the path, not a client result.", zh: "流程示意图，并非客户成果。" },
};
const STAGE = {
  en: { bar: ["Your factory / CNC parts", "Search", "Inbox"], h: "Precision CNC parts", specs: [["Material", "Aluminium 6061"], ["Tolerance", "±0.01 mm"], ["Certificate", "ISO 9001"], ["Lead time", "15 days"]], btn: "Request a quote",
    q: "cnc machining supplier china", us: "Your factory", usT: "Precision CNC parts, ISO 9001 certified", usD: "Aluminium and steel parts, tolerance to ±0.01 mm.",
    mail: "New inquiry", from: "Purchasing manager, Germany", msg: "We need 5,000 aluminium housings. The drawing is attached. Can you send a quote and lead time?", file: "housing-drawing.pdf", reply: "Reply with a quote" },
  zh: { bar: ["您的工厂 / CNC零件", "搜索", "收件箱"], h: "精密CNC零件", specs: [["材料", "6061铝合金"], ["公差", "±0.01 mm"], ["认证", "ISO 9001"], ["交期", "15天"]], btn: "获取报价",
    q: "cnc machining supplier china", us: "您的工厂", usT: "精密CNC零件，ISO 9001认证", usD: "铝件与钢件加工，公差可达 ±0.01 mm。",
    mail: "新询盘", from: "德国采购经理", msg: "我们需要5,000个铝制外壳，图纸见附件。能否提供报价和交期？", file: "housing-drawing.pdf", reply: "回复报价" },
};
// order: strongest first; the phones row uses one screen per client
const ORDER = ["squoobee", "cendria-health", "ieye-magnet", "get-a-drip-manila", "zaiax", "bwba", "real-sign", "rabby-slo"];
const PHONES = [["cendria-health", "g-approch"], ["ieye-magnet", "g-shop"], ["get-a-drip-manila", "g-health-goals"], ["zaiax", "g-winter"], ["rabby-slo", "g-listen"], ["real-sign", "g-products-panjabi"], ["bwba", "g-starter"], ["cendria-health", "g-manila"]];

export function homeBlocks({ E, T, hrefOf, CASES, BRAND, MEDIA, CTA }) {
  const t = (key, L, ...a) => { const v = T(COPY[key], L); return typeof v === "function" ? v(...a) : v; };
  const img = (slug, base, [w, h], alt, cls) => `<picture><source type="image/avif" srcset="/assets/img/cases/${slug}/${base}-${w}.avif"><img class="${cls}" src="/assets/img/cases/${slug}/${base}-${w}.webp" width="${w}" height="${h}" alt="${E(alt)}" loading="lazy" decoding="async"></picture>`;

  const sayBlock = (text, label) => `    <section class="hm-say" aria-label="${E(label)}">
      <p data-hm-say>${E(text)}</p>
    </section>
`;

  function workBlock(L) {
    const k = L.key;
    const list = [...CASES].sort((a, b) => (ORDER.indexOf(a.slug) + 99) % 99 - (ORDER.indexOf(b.slug) + 99) % 99);
    const item = (c) => {
      const m = MEDIA[c.slug], b = BRAND[c.slug], phone = m.mobile && m.mobile[0];
      return `          <li class="hm-work-item" style="--a:${b.a};--b:${b.b}">
            <a href="${hrefOf(`/projects/${c.slug}/`, L)}">
              <span class="hm-work-media">
                <span class="hm-browser"><span class="hm-browser-bar" aria-hidden="true"><i></i><i></i><i></i><b>${E(c.siteLabel || c.site.replace(/^https?:\/\/|\/$/g, ""))}</b></span><span class="hm-browser-view">${img(c.slug, "page", m.page[0], t("shot", L, c.name), "hm-shot")}</span></span>
${phone ? `                <span class="hm-phone" aria-hidden="true">${img(c.slug, "mobile", phone, "", "hm-shot")}</span>\n` : ""}              </span>
              <span class="hm-work-text"><strong>${E(c.name)}</strong><span>${E(c[k].card)}</span><em>${E(t("workCase", L))}</em></span>
            </a>
          </li>
`;
    };
    return `    <section class="hm-work" aria-labelledby="hm-work-title">
      <div class="hm-work-pin">
        <div class="hm-work-track">
          <div class="hm-work-intro">
            <h2 id="hm-work-title">${E(t("workTitle", L))}</h2>
            <p>${E(t("workLead", L, list.length))}</p>
            <a class="hm-pill" href="${hrefOf("/projects/", L)}">${E(t("workAll", L))}</a>
          </div>
          <ul class="hm-work-list">
${list.map(item).join("")}          </ul>
          <div class="hm-work-end">
            <p>${E(t("workEnd", L))}</p>
            <a class="hm-pill hm-pill--blue" href="${hrefOf("/book-consultation/", L)}">${E(T(CTA, L))}</a>
          </div>
        </div>
        <div class="hm-work-progress" aria-hidden="true"><span></span></div>
      </div>
    </section>
`;
  }

  function stageBlock(L) {
    const s = STAGE[L.key] || STAGE.en;
    const ghost = '<span class="hm-res hm-res--ghost"><i></i><i></i><i></i></span>';
    return `<figure class="hm-stage">
          <div class="hm-stage-frame" aria-hidden="true">
            <div class="hm-stage-bar"><i></i><i></i><i></i>${s.bar.map((x) => `<b>${E(x)}</b>`).join("")}</div>
            <div class="hm-stage-view">
              <div class="hm-scene hm-scene--site">
                <div class="hm-site-hero"><svg viewBox="0 0 120 120"><g fill="none" stroke="currentColor" stroke-width="5"><circle cx="60" cy="60" r="20"/><circle cx="60" cy="60" r="38"/><path d="M60 8v14M60 98v14M8 60h14M98 60h14M23 23l10 10M87 87l10 10M97 23 87 33M33 87 23 97" stroke-width="13"/></g></svg><strong>${E(s.h)}</strong></div>
                <dl>${s.specs.map(([a, b]) => `<div><dt>${E(a)}</dt><dd>${E(b)}</dd></div>`).join("")}</dl>
                <span class="hm-stage-btn">${E(s.btn)}</span>
              </div>
              <div class="hm-scene hm-scene--search">
                <div class="hm-query"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg><span class="hm-query-text">${E(s.q)}</span></div>
                <div class="hm-results">${ghost}${ghost}${ghost}<span class="hm-res hm-res--us"><small>${E(s.us)}</small><strong>${E(s.usT)}</strong><span>${E(s.usD)}</span></span></div>
              </div>
              <div class="hm-scene hm-scene--mail">
                <div class="hm-mail"><small>${E(s.mail)}</small><strong>${E(s.from)}</strong><p>${E(s.msg)}</p><span class="hm-file">${E(s.file)}</span></div>
                <span class="hm-stage-btn">${E(s.reply)}</span>
              </div>
            </div>
          </div>
          <figcaption>${E(t("stageNote", L))}</figcaption>
        </figure>`;
  }

  const phonesBlock = () => `<div class="hm-phones" aria-hidden="true"><div class="hm-phones-row">${PHONES.map(([slug, base]) => {
    const g = (MEDIA[slug].gallery || []).find((x) => x.base === base);
    return g ? `<span>${img(slug, base, g.sizes[0], "", "")}</span>` : "";
  }).join("")}</div></div>`;

  return { sayBlock, workBlock, stageBlock, phonesBlock };
}
