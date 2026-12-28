// To edit the Projects page (English and Chinese text, questions), change this file and run: npm run build
// Projects page only: the blocks build.mjs writes into /projects/ and /en/projects/ in place of <div data-projects-top></div>
// and <div data-projects-end></div> in projects/index.html (client logos and client words stay in that file).
//   hero     the eight client names; the chosen one colours the hero and shows its real website
//   panels   one panel per project in the client's own colour, stacking while scrolling
//   table    the eight projects at a glance
//   reports  numbers from client accounts, each with its screenshot
//   faq      questions and answers; the same text goes into the page's FAQPage data
// Project names, facts and results come from scripts/hurfi-pages/content/case-studies.mjs. Website pictures:
// assets/img/cases/<slug>/site-1000.webp. Styles: assets/css/projects.css. Motion: assets/js/projects-motion.js.
// Strings are { en, zh }; Chinese copy follows the China Advertising Law like config.mjs.

const COPY = {
  h1: { en: "Client projects you can open and check.", zh: "可以打开、可以核实的客户项目。" },
  lead: { en: "Online stores, booking and course websites, retail systems and social media for clients in five countries. Every case names the client and links to the live website.",
    zh: "为五个国家的客户做的独立站、预约与课程网站、零售系统和海外社媒。每个案例都写明客户名称，并附上客户网站链接。" },
  list: { en: "Eight client projects", zh: "八个客户项目" },
  pause: { en: "Pause", zh: "暂停" }, play: { en: "Play", zh: "播放" },
  workH: { en: "The work, one client at a time", zh: "逐个看项目" },
  workP: { en: "What the client needed, what we did, and what a factory can take from it.", zh: "客户的难点、我们做的工作，以及工厂可以借鉴的地方。" },
  need: { en: "The problem", zh: "难点" }, did: { en: "What we did", zh: "我们做了什么" },
  doing: { en: "What we are doing", zh: "我们在做什么" }, res: { en: "Result", zh: "结果" }, status: { en: "Status", zh: "进度" },
  take: { en: "For your factory", zh: "工厂可以借鉴" },
  read: { en: "Read the case", zh: "查看完整案例" }, visit: { en: "Visit", zh: "访问" },
  tableH: { en: "All eight at a glance", zh: "八个项目一览" },
  tableP: { en: "Hurfi Global has published eight case studies: four in online retail and four for service brands.", zh: "Hurfi Global 目前公开了八个案例：四个是线上零售，四个是服务品牌。" },
  repH: { en: "Numbers from client accounts", zh: "来自客户账户的数据" },
  repP: { en: "Each figure is read from the report shown under it. Results differ by product, market and budget, so none of these is a promise.", zh: "每个数字都来自下方对应的报告截图。产品、市场和预算不同，效果也不同，以上数据不构成承诺。" },
  faqH: { en: "Questions about our projects", zh: "关于项目的常见问题" },
  faqP: { en: "Something else on your mind? Ask us in a free call.", zh: "还有其他问题？可以在免费咨询中问我们。" },
};

const HEAD = { en: ["Client", "Based in", "Industry", "What Hurfi Global did", "Status"], zh: ["客户", "所在地", "行业", "Hurfi Global 的工作", "状态"] };
// ink: text colour on the panel; phone: second picture (null = a social post for Squoobee, which has no phone screenshot)
const LOOK = {
  squoobee: { bg: "#5140f0", ink: "#fff", place: ["Zhangzhou, China", "中国漳州"] },
  "ieye-magnet": { bg: "#e6e6e6", ink: "#0a0a0a", place: ["Rochester, New York, USA", "美国罗切斯特"] },
  "real-sign": { bg: "#6d1a24", ink: "#fff", place: ["Lakshmipur, Bangladesh", "孟加拉国拉克西米布尔"] },
  zaiax: { bg: "#ffa904", ink: "#140d00", place: ["Bogura, Bangladesh", "孟加拉国博格拉"] },
  "cendria-health": { bg: "#004450", ink: "#fff", place: ["Manila, Philippines", "菲律宾马尼拉"] },
  "get-a-drip-manila": { bg: "#f3f0ea", ink: "#0b1820", place: ["Makati, Philippines", "菲律宾马卡蒂"] },
  bwba: { bg: "#12301e", ink: "#fff", place: ["Manila, Philippines", "菲律宾马尼拉"] },
  "rabby-slo": { bg: "#faf402", ink: "#0a0a0a", place: ["Benin", "贝宁"] },
};
const ORDER = Object.keys(LOOK);

const REPORTS = [
  { img: "seo-gsc-759-clicks", w: 1600, h: 700, n: "759", en: ["clicks from Google Search, on 127K impressions", "Google Search Console"], zh: ["次谷歌搜索点击，展示约12.7万次", "Google Search Console"] },
  { img: "tech-health-92", w: 1400, h: 800, n: "92%", en: ["site health in a technical SEO audit", "Website audit report"], zh: ["技术SEO检测的网站健康度", "网站检测报告"] },
  { img: "dm-purchases-1688", w: 800, h: 500, n: "1,688", en: ["website purchases from ads, at $0.75 each", "Ad account report"], zh: ["次广告带来的网站购买，每次0.75美元", "广告账户报告"] },
  { img: "dm-messages-1905", w: 800, h: 500, n: "1,905", en: ["conversations started from ads, at $0.08 each", "Ad account report"], zh: ["次广告带来的对话，每次0.08美元", "广告账户报告"] },
  { img: "gbp-a-interactions-1669", w: 800, h: 500, n: "1,669", en: ["interactions with a business profile on Google", "Google Business Profile"], zh: ["次谷歌商家资料互动", "Google Business Profile"] },
  { img: "gbp-b-directions-314", w: 800, h: 500, n: "314", en: ["direction requests from a business profile", "Google Business Profile"], zh: ["次谷歌商家资料路线请求", "Google Business Profile"] },
];

// In an answer, [text](/path/) is a link. Every fact here is also on the linked page; keep it that way.
const FAQ = [
  { en: ["What kinds of projects has Hurfi Global done?", "Hurfi Global has published eight case studies: online stores ([Squoobee](/projects/squoobee/), [iEye Magnet](/projects/ieye-magnet/)), retail systems ([Real Sign](/projects/real-sign/), [ZAIAX](/projects/zaiax/)), and websites with marketing or automation for health, education and music brands. The work covers design, development, social media, marketing, POS support and maintenance."],
    zh: ["Hurfi Global 做过哪些类型的项目？", "Hurfi Global 公开了八个案例：独立站（[Squoobee](/projects/squoobee/)、[iEye Magnet](/projects/ieye-magnet/)）、零售系统（[Real Sign](/projects/real-sign/)、[ZAIAX](/projects/zaiax/)），以及健康、教育和音乐品牌的网站、营销与自动化。工作内容包括设计、开发、社媒运营、营销、POS支持和网站维护。"] },
  { en: ["Has Hurfi Global worked with a Chinese brand selling overseas?", "Yes. Squoobee is a squishy-toy brand from Zhangzhou, Fujian, that sells directly to shoppers in the United States. Hurfi Global built its online store and runs its Instagram and Facebook. [Read the Squoobee case](/projects/squoobee/)."],
    zh: ["有没有中国品牌出海的案例？", "有。Squoobee 是福建漳州的捏捏玩具品牌，直接面向美国消费者销售。Hurfi Global 为其搭建独立站，并运营 Instagram 和 Facebook。[查看 Squoobee 案例](/projects/squoobee/)。"] },
  { en: ["What result did the Squoobee store reach?", "The store has completed more than 1,000 orders, and Halloween 2026 was its best-selling period. The store sells bundles built around a $49 free-shipping line, because small parcels no longer enter the United States duty-free."],
    zh: ["Squoobee 独立站取得了什么结果？", "店铺累计完成订单1,000多单，2026年万圣节是销售旺季。由于美国取消了小额包裹免税，店铺围绕49美元包邮门槛设计了套装和凑单。"] },
  { en: ["Can you build an online store that sells directly to US customers?", "Yes. Squoobee and iEye Magnet both sell to US shoppers from stores we built, with prices in US dollars and clear shipping and return terms. See [website development](/services/website-development/) for what is included."],
    zh: ["能做直接面向美国消费者的独立站吗？", "可以。Squoobee 和 iEye Magnet 都通过我们搭建的独立站向美国消费者销售，以美元标价，运费和退货规则清楚。具体内容见[外贸网站建设](/services/website-development/)。"] },
  { en: ["Can a website take bookings and online payments?", "Yes. [Get A Drip Manila](/projects/get-a-drip-manila/) takes consultation and booking requests with Stripe payment, and [BWBA](/projects/bwba/) takes course enrolments through Stripe checkout."],
    zh: ["网站可以做在线预约和付款吗？", "可以。[Get A Drip Manila](/projects/get-a-drip-manila/) 支持咨询、预约申请和 Stripe 付款；[BWBA](/projects/bwba/) 支持通过 Stripe 付款报名课程。"] },
  { en: ["Can you build a website in two languages?", "Yes. The [Rabby Slo](/projects/rabby-slo/) website is in English and French, and this website is in Chinese and English."],
    zh: ["可以做双语网站吗？", "可以。[Rabby Slo](/projects/rabby-slo/) 官网是英法双语，您正在看的这个网站是中英双语。"] },
  { en: ["Do you look after a website once it is live?", "Yes. For [ZAIAX](/projects/zaiax/), a fashion retailer, Hurfi Global maintains the online store, supports the POS and manages the technical systems."],
    zh: ["网站上线后，你们还负责维护吗？", "可以负责。以服装零售商 [ZAIAX](/projects/zaiax/) 为例，Hurfi Global 负责维护线上商店、支持POS收银，并管理技术系统。"] },
  { en: ["How much does a project like these cost?", "An export website starts at ¥7,999, paid once. Google SEO starts at ¥3,800 a month and social media management at ¥2,800 a month. The final quote depends on scope and is confirmed in writing before work starts. See [all services and prices](/services/)."],
    zh: ["做一个类似的项目需要多少钱？", "外贸独立站 ¥7,999 起（一次性），谷歌SEO每月 ¥3,800 起，海外社媒运营每月 ¥2,800 起。具体报价视项目范围而定，开工前书面确认。查看[全部服务与价格](/services/)。"] },
  { en: ["How can I check that these projects are real?", "Open the client's own website from any case. The case also states the client's name, location and what Hurfi Global was responsible for. You can ask about any project or number in a [free consultation](/book-consultation/)."],
    zh: ["怎么核实这些项目是真实的？", "每个案例都附有客户网站链接，可以直接打开查看；案例中也写明了客户名称、所在地和我们负责的内容。对任何项目或数字有疑问，都可以在[免费咨询](/book-consultation/)中问我们。"] },
  { en: ["Will my company get the same results?", "Not necessarily. Results depend on your product, prices, market, budget and how quickly your team replies. We agree the work in writing, report what the data shows, and do not guarantee rankings, orders or inquiries."],
    zh: ["我的公司也能达到同样的效果吗？", "不一定。效果取决于产品、价格、市场、预算和团队回复速度。我们会书面约定工作内容，如实汇报数据，不承诺排名、订单或询盘数量。"] },
];

const LINK = /\[([^\]]+)\]\(([^)]+)\)/g;

export function projectsBlocks({ E, T, hrefOf, CASES, CTA, imgSize }) {
  const t = (key, L) => E(T(COPY[key], L));
  const cases = ORDER.map((s) => CASES.find((c) => c.slug === s));
  if (cases.some((c) => !c) || cases.length !== CASES.length) throw new Error("projects-blocks.mjs: LOOK and case-studies.mjs list different projects");
  const url = (c, L) => hrefOf(`/projects/${c.slug}/`, L);
  const i = (L) => (L.key === "zh" ? 1 : 0);
  const colours = (c) => `--bg:${LOOK[c.slug].bg};--ink:${LOOK[c.slug].ink}`;
  const site = (c, extra = "") => { const { w, h } = imgSize(`assets/img/cases/${c.slug}/site-1000.webp`); return `<img src="/assets/img/cases/${c.slug}/site-1000.webp" width="${w}" height="${h}" loading="lazy" decoding="async" ${extra}>`; };
  const shotAlt = (c, L) => E(L.key === "zh" ? `${c.name} 网站首页截图` : `${c.name} website home page`);
  const rich = (s, L) => E(s).replace(LINK, (m, text, href) => `<a href="${hrefOf(href, L)}">${text}</a>`);

  const hero = (L) => `    <header class="about-hero pjx-hero" style="${colours(cases[0])}">
      <div class="pjx-in pjx-hero-in">
        <div class="pjx-hero-copy"><h1>${t("h1", L)}</h1><p>${t("lead", L)}</p></div>
        <ul class="pjx-names" aria-label="${t("list", L)}">
${cases.map((c, n) => `          <li><a href="${url(c, L)}" data-bg="${LOOK[c.slug].bg}" data-ink="${LOOK[c.slug].ink}"${n ? "" : ' class="is-on"'}><strong>${E(c.name)}</strong><span>${E(c[L.key].tags[0])}</span></a></li>`).join("\n")}
        </ul>
        <div class="pjx-stage" aria-hidden="true">
          <div class="pjx-window"><i class="pjx-bar"><b></b><b></b><b></b></i><div class="pjx-screens">${cases.map((c, n) => `<div class="pjx-screen${n ? "" : " is-on"}">${site(c, `alt=""${n ? " data-keep-lazy" : ""}`)}</div>`).join("")}</div></div>
        </div>
        <button type="button" class="pjx-pause" data-play="${t("play", L)}" data-pause="${t("pause", L)}" hidden>${t("pause", L)}</button>
      </div>
    </header>
`;

  const panel = (c, L) => {
    const x = c[L.key], s = x.short, live = !c.inProgress;
    const second = c.slug === "squoobee"
      ? `<img class="pjx-post" src="/assets/img/cases/squoobee/x-festive-squoobee-holiday-display-480.webp" width="480" height="480" alt="${L.key === "zh" ? "Squoobee 社媒图片" : "Squoobee social media picture"}" loading="lazy" decoding="async">`
      : `<span class="pjx-phone"><img src="/assets/img/cases/${c.slug}/mobile-390.webp" width="390" height="2532" alt="${E(L.key === "zh" ? `${c.name} 网站手机版` : `${c.name} website on a phone`)}" loading="lazy" decoding="async"></span>`;
    return `        <li class="pjx-panel" id="${c.slug}" style="${colours(c)}">
          <article>
            <div class="pjx-text">
              <p class="pjx-meta">${E(LOOK[c.slug].place[i(L)])}<br>${E(x.tags.join(L.key === "zh" ? "、" : ", "))}</p>
              <h3><a href="${url(c, L)}">${E(c.name)}</a></h3>
              <dl><div><dt>${t("need", L)}</dt><dd>${E(s[0][1])}</dd></div><div><dt>${t(live ? "did" : "doing", L)}</dt><dd>${E(s[1][1])}</dd></div><div class="pjx-result"><dt>${t(live ? "res" : "status", L)}</dt><dd>${E(s[2][1])}</dd></div><div class="pjx-take"><dt>${t("take", L)}</dt><dd>${E(x.takeaways[0][1])}</dd></div></dl>
              <p class="pjx-links"><a class="pjx-btn" href="${url(c, L)}" aria-label="${t("read", L)}: ${E(c.name)}">${t("read", L)}</a><a href="${c.site}" target="_blank" rel="noopener noreferrer">${t("visit", L)} ${E(c.siteLabel)}</a></p>
            </div>
            <div class="pjx-show"><div class="pjx-window"><i class="pjx-bar" aria-hidden="true"><b></b><b></b><b></b></i><div class="pjx-screens">${site(c, `alt="${shotAlt(c, L)}" data-pjx-scroll`)}</div></div>${second}</div>
          </article>
        </li>`;
  };
  const panels = (L) => `    <section class="pjx-work" aria-labelledby="pjx-work-title">
      <div class="pjx-in"><h2 id="pjx-work-title">${t("workH", L)}</h2><p class="pjx-sub">${t("workP", L)}</p></div>
      <ul class="pjx-panels">
${cases.map((c) => panel(c, L)).join("\n")}
      </ul>
    </section>
`;

  const industry = (c, L) => c[L.key].facts.find((f) => f[0] === (L.key === "zh" ? "行业" : "Industry"))[1];
  const state = (c, L) => (c.inProgress ? T({ en: "In progress", zh: "进行中" }, L) : T({ en: "Live", zh: "已上线" }, L));
  const table = (L) => `    <section class="pjx-table" aria-labelledby="pjx-table-title">
      <div class="pjx-in">
        <h2 id="pjx-table-title">${t("tableH", L)}</h2><p class="pjx-sub">${t("tableP", L)}</p>
        <div class="pjx-scroll" tabindex="0" role="region" aria-labelledby="pjx-table-title"><table>
          <thead><tr>${HEAD[L.key].map((h) => `<th scope="col">${E(h)}</th>`).join("")}</tr></thead>
          <tbody>
${cases.map((c) => `            <tr><th scope="row"><a href="${url(c, L)}">${E(c.name)}</a></th><td>${E(LOOK[c.slug].place[i(L)])}</td><td>${E(industry(c, L))}</td><td>${E(c[L.key].tags.filter((x) => !/^(In progress|进行中)$/.test(x)).join(L.key === "zh" ? "、" : ", "))}</td><td>${E(state(c, L))}</td></tr>`).join("\n")}
          </tbody>
        </table></div>
      </div>
    </section>
`;

  const reports = (L) => `    <section class="pjx-reports" aria-labelledby="pjx-reports-title">
      <div class="pjx-in">
        <h2 id="pjx-reports-title">${t("repH", L)}</h2><p class="pjx-sub">${t("repP", L)}</p>
        <ul>
${REPORTS.map((r) => `          <li><p><strong data-pjx-count>${r.n}</strong> ${E(r[L.key][0])}</p><figure><img src="/assets/img/proof/${r.img}.jpg" width="${r.w}" height="${r.h}" alt="${E(`${r[L.key][1]}: ${r.n} ${r[L.key][0]}`)}" loading="lazy" decoding="async"><figcaption>${E(r[L.key][1])}</figcaption></figure></li>`).join("\n")}
        </ul>
      </div>
    </section>
`;

  const faq = (L) => `    <section class="pjx-faq" aria-labelledby="pjx-faq-title">
      <div class="pjx-in pjx-faq-in">
        <div><h2 id="pjx-faq-title">${t("faqH", L)}</h2><p class="pjx-sub">${t("faqP", L)}</p><a class="pjx-btn" href="${hrefOf("/book-consultation/", L)}#book-form">${E(T(CTA, L))}</a></div>
        <div>
${FAQ.map((q, n) => `          <details name="pjx-faq"${n ? "" : " open"}><summary><span>${E(q[L.key][0])}</span></summary><p>${rich(q[L.key][1], L)}</p></details>`).join("\n")}
        </div>
      </div>
    </section>
`;
  return { top: (L) => hero(L) + panels(L) + table(L) + reports(L), end: faq };
}

// JSON-LD: the eight projects as a list, and the questions
export const projectsLd = ({ SITE, hrefOf, CASES }) => (L) => {
  const page = SITE + hrefOf("/projects/", L);
  return [
    { "@context": "https://schema.org", "@type": "ItemList", "@id": page + "#projects", name: T0(COPY.list, L), numberOfItems: ORDER.length,
      itemListElement: ORDER.map((slug, n) => { const c = CASES.find((x) => x.slug === slug), u = SITE + hrefOf(`/projects/${slug}/`, L);
        return { "@type": "ListItem", position: n + 1, url: u, item: { "@type": "CreativeWork", name: c[L.key].h1, description: c[L.key].card, url: u, image: `${SITE}/assets/img/cases/${slug}/cover-1200.webp`, inLanguage: L.code,
          creator: { "@id": SITE + "/#organization" }, about: { "@type": "Organization", name: c.name, url: c.site }, keywords: c[L.key].tags.join(", ") } }; }) },
    { "@context": "https://schema.org", "@type": "FAQPage", "@id": page + "#faq", inLanguage: L.code,
      mainEntity: FAQ.map((q) => ({ "@type": "Question", name: q[L.key][0], acceptedAnswer: { "@type": "Answer", text: q[L.key][1].replace(LINK, "$1") } })) },
  ];
};
const T0 = (o, L) => o[L.key];
