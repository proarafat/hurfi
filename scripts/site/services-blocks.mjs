// To edit the services hub (English and Chinese text, projects, guides), change this file and run: npm run build
// Services hub only: the blocks build.mjs writes into /services/ and /en/services/ in place of
// <div data-services-page></div> in services/index.html (feedback stays in that file; the FAQ is services-faq.mjs).
//   hero      headline + moving columns of Hurfi Global posts (HERO_POSTS)
//   pick      buyer problem -> the service that fixes it
//   chapters  the five services, each with its own evidence; a list of all five follows on wide screens
//   projects  the eight case studies with a filter
//   process   Build, Optimize, Rank, Convert + the track-record numbers
//   guides    one free guide per service
// Styles: assets/css/services.css. Motion: assets/js/services-motion.js. Everything is readable without JS.
// Strings are { en, zh }; Chinese copy follows the China Advertising Law like config.mjs.

const COPY = {
  h1: { en: "Built to get you found, trusted, and contacted.", zh: "让海外买家找得到您、信得过您、愿意联系您。" },
  lead: { en: "Five services, built as one system for Chinese manufacturers. Start with one, and add the next when you need it.",
    zh: "五项服务，为中国制造企业组成一套完整系统。可以先从一项开始，需要时再增加。" },
  seeWork: { en: "See the projects", zh: "查看项目案例" },
  wall: { en: "Posts from Hurfi Global’s own social media", zh: "Hurfi Global 自己的社媒内容" },
  pickH: { en: "Where do you lose the buyer?", zh: "买家在哪一步流失？" },
  pickP: { en: "Choose the problem you recognise. We will take you to the service that fixes it.", zh: "选择与您情况相符的问题，直接查看对应的服务。" },
  listH: { en: "What we do, and what it looks like", zh: "我们做什么，成果是什么样子" },
  listLabel: { en: "The five services", zh: "五项服务" },
  seenIn: { en: "Used for", zh: "相关案例" },
  workH: { en: "Eight clients, eight different jobs", zh: "八个客户，八种不同需求" },
  workP: { en: "Filter by the kind of work you need. Open a project to see the problem, what we built and what was delivered.",
    zh: "按您需要的服务类型筛选。打开案例，可以看到客户的问题、我们做了什么，以及交付了什么。" },
  filterLabel: { en: "Filter projects", zh: "筛选案例" },
  workAll: { en: "All projects and reports", zh: "全部案例与报告" },
  procH: { en: "How the services work together", zh: "五项服务如何配合" },
  procP: { en: "Each step gives the next one something to work with. You can enter at any step.", zh: "每一步都为下一步打好基础，您可以从任意一步开始。" },
  guideH: { en: "Read before you spend", zh: "投入之前，先读一读" },
  guideP: { en: "One free guide for each service, written for factory owners who sell abroad.", zh: "每项服务对应一篇免费指南，为做出口的工厂老板而写。" },
  guideAll: { en: "All guides", zh: "全部指南" },
};

export const SERVICES = [
  { key: "website-development", id: "website",
    en: { name: "Website development", problem: "Buyers visit your website and leave without writing.", link: "Website development",
      text: "A B2B website that shows your products, your capabilities and your proof, with a clear way to ask for a quote.",
      points: ["B2B and corporate websites", "Product showcase pages", "Landing pages", "Built for phones as well as desktops"],
      more: "See website development", cap: "Get A Drip Manila, a booking website we built" },
    zh: { name: "外贸网站建设", problem: "买家看了网站，却没有留下询盘。", link: "外贸网站建设",
      text: "一个清楚展示产品、产能和资质的B2B网站，买家可以方便地向您询价。",
      points: ["B2B网站与企业官网", "产品展示页面", "营销落地页", "手机与电脑都好用"],
      more: "了解外贸网站建设", cap: "我们搭建的预约网站：Get A Drip Manila" },
    proof: ["squoobee", "get-a-drip-manila", "cendria-health"] },
  { key: "seo", id: "seo",
    en: { name: "SEO", problem: "Buyers search on Google and find your competitors.", link: "SEO",
      text: "Search work that helps global buyers find you by specification, application and product type, on Google and in AI search tools.",
      points: ["Technical and on-page SEO", "International SEO", "Local SEO", "Industry-based SEO for B2B"],
      more: "See SEO", cap: "Google Search Console and AI citation reports from our SEO work" },
    zh: { name: "谷歌SEO", problem: "买家在谷歌搜索，找到的却是您的同行。", link: "谷歌SEO",
      text: "让海外买家在谷歌和AI搜索工具中，通过参数、应用场景和产品类型找到您。",
      points: ["技术SEO与页面优化", "国际SEO", "本地SEO", "面向B2B行业的SEO"],
      more: "了解谷歌SEO", cap: "来自我们SEO工作的 Google Search Console 与AI引用报告" },
    proof: [] },
  { key: "digital-marketing", id: "marketing",
    en: { name: "Digital marketing", problem: "You need inquiries sooner than SEO can bring them.", link: "digital marketing",
      text: "Search, content and paid campaigns aimed at inquiries. Spend and results are shown from your own ad accounts.",
      points: ["Search marketing", "Paid advertising", "Content strategy", "Lead generation for manufacturers"],
      more: "See digital marketing", cap: "Ad account reports from past campaigns, not a promise for a new one" },
    zh: { name: "数字营销与广告", problem: "SEO见效需要时间，而您希望更早收到询盘。", link: "数字营销",
      text: "以获取询盘为目标的搜索、内容和付费广告。花费与效果直接来自您自己的广告账户。",
      points: ["搜索营销", "付费广告投放", "内容策略", "面向制造企业的获客"],
      more: "了解数字营销", cap: "过往广告账户的真实报告，不代表对新项目的承诺" },
    proof: ["ieye-magnet", "bwba"] },
  { key: "social-media-management", id: "social",
    en: { name: "Social media management", problem: "Buyers look you up on LinkedIn and find an empty page.", link: "social media management",
      text: "Planned posts that show real production, engineering and people. Your team approves every post before it goes out.",
      points: ["Content planning", "LinkedIn management", "Industry content for B2B", "Brand storytelling"],
      more: "See social media management", cap: "Posts from Hurfi Global’s own feed" },
    zh: { name: "海外社媒运营", problem: "买家在领英上搜索您，看到的是空白主页。", link: "海外社媒运营",
      text: "有计划地发布真实的生产、工程和团队内容。每一条内容都由您的团队确认后再发布。",
      points: ["内容规划", "LinkedIn运营", "B2B行业内容", "品牌故事"],
      more: "了解海外社媒运营", cap: "Hurfi Global 自己的社媒内容" },
    proof: ["squoobee"] },
  { key: "green-export-marketing", id: "green", price: "¥7,999",
    en: { name: "Green Export Marketing", unit: "from ¥7,999 one-time", problem: "EU buyers ask for carbon data and certificates.", link: "Green Export Marketing",
      text: "Sustainability pages that show EU buyers the certificates and verified data your factory already holds. We present the proof; we do not verify carbon data.",
      points: ["Sustainability page", "Certificate library", "Carbon and energy data blocks", "Green SEO"],
      more: "See Green Export Marketing", cap: "Example layouts by Hurfi Global, no client data" },
    zh: { name: "绿色出海营销", unit: "¥7,999 起（一次性）", problem: "欧盟买家向您索要碳数据和证书。", link: "绿色出海营销",
      text: "用可持续发展页面，向欧盟买家展示工厂已有的证书和经核查的数据。我们负责呈现证明，不负责核查碳数据。",
      points: ["可持续发展页面", "证书库", "碳与能耗数据模块", "绿色SEO"],
      more: "了解绿色出海营销", cap: "Hurfi Global 制作的示例版式，不含客户数据" },
    proof: [] },
];

const FILTERS = [
  { id: "all", en: "All", zh: "全部" },
  { id: "web", en: "Websites and stores", zh: "网站与网店" },
  { id: "mkt", en: "Marketing and social", zh: "营销与社媒" },
  { id: "sys", en: "Systems and support", zh: "系统与维护" },
];
// kinds of work per client, from the tags in case-studies.mjs; also the display order
const KIND = {
  squoobee: "web mkt", "get-a-drip-manila": "web mkt", "cendria-health": "web mkt", "ieye-magnet": "web mkt",
  bwba: "web mkt", zaiax: "sys", "rabby-slo": "web sys", "real-sign": "web sys",
};

const STEPS = [
  { en: ["Build", "A website that explains your factory and makes it easy to ask for a quote."], zh: ["搭建", "用网站讲清楚您的工厂，让买家方便询价。"] },
  { en: ["Optimize", "Pages, speed and wording set up for the way buyers search."], zh: ["优化", "按买家的搜索方式，调整页面、速度和文案。"] },
  { en: ["Rank", "SEO, content and campaigns bring the right visitors."], zh: ["获得曝光", "通过SEO、内容和广告，带来合适的访客。"] },
  { en: ["Convert", "Visits become inquiries, and reports show where each one came from."], zh: ["转化", "让访问变成询盘，并在报告中看到每条询盘的来源。"] },
];

const GUIDES = [
  ["factory-website-trust-signals", { en: "Why overseas buyers hesitate on factory websites", zh: "海外买家为什么会在工厂网站上犹豫" }],
  ["international-seo-checklist-for-exporters", { en: "An international SEO checklist for exporters", zh: "面向出口企业的国际SEO清单" }],
  ["google-ads-for-exporters", { en: "Google Ads for exporters: a setup guide", zh: "外贸企业的 Google Ads 设置指南" }],
  ["linkedin-for-factory-export-sales", { en: "LinkedIn for factory export sales", zh: "用领英做工厂外贸销售" }],
  ["cbam-for-chinese-exporters", { en: "CBAM: what EU buyers will ask for in 2027", zh: "CBAM：2027年欧盟买家会要什么" }],
];

const POSTS = [
  ["global-buyers-search-before-they-buy", 800], ["its-time-to-go-global", 1000], ["factory-has-everything-except-visibility", 800], ["make-your-brand-stand-tall-globally", 1000],
  ["world-doesnt-see-your-factory", 800], ["let-the-experts-build-your-global-brand", 1000], ["expanding-without-research", 800], ["now-enter-the-global-market", 1000],
];

// hero wall: other posts than the ones in the social media chapter (POSTS)
const HERO_POSTS = [
  [["attract-the-right-global-buyers", 1000], ["be-smart-build-your-brand-online", 1000], ["every-factory-has-a-choice", 800], ["digital-growth-system-every-factory-needs", 1000], ["three-things-to-become-global-sellers", 1000]],
  [["youve-built-what-global-buyers-want", 1000], ["beautiful-website-without-conversions", 1000], ["knock-the-right-agency-door", 1000], ["factory-strength-vs-global-visibility", 1000], ["while-youre-scaling-your-business", 1054]],
];

export function servicesBlocks({ E, T, hrefOf, CASES, MEDIA, STATS, STATS_NOTE, PRICING, CTA }) {
  const t = (key, L) => E(T(COPY[key], L));
  const caseImg = (slug, base, w, h, alt = "", cls = "") => `<picture><source type="image/avif" srcset="/assets/img/cases/${slug}/${base}-${w}.avif"><img${cls ? ` class="${cls}"` : ""} src="/assets/img/cases/${slug}/${base}-${w}.webp" width="${w}" height="${h}" alt="${E(alt)}" loading="lazy" decoding="async"></picture>`;
  const post = ([name, h]) => `<img src="/assets/img/hurfi-post/web/${name}.webp" width="800" height="${h}" alt="" loading="lazy" decoding="async">`;
  const opt = (name, w, h, alt = "", cls = "") => `<img${cls ? ` class="${cls}"` : ""} src="/assets/img/opt/${name}.webp" width="${w}" height="${h}" alt="${E(alt)}" loading="lazy" decoding="async">`;
  const book = (L) => `${hrefOf("/book-consultation/", L)}#book-form`;
  const priceOf = (s, L) => { const p = PRICING.items.find((i) => i.key === s.key); return E((p || s)[L.key].unit); };

  function hero(L) {
    // two columns of our own posts, each written twice so the loop has no gap; phones show only the first
    const cols = HERO_POSTS.map((c, i) => c.map((p) => (i ? post(p).replace("<img", "<img data-keep-lazy") : post(p))));
    return `    <header class="about-hero svx-hero">
      <div class="svx-hero-copy">
        <h1>${L.key === "zh" ? T(COPY.h1, L).split(/(?<=、)/).map((x) => `<span>${E(x)}</span>`).join("") : t("h1", L)}</h1>
        <p class="svx-lead">${t("lead", L)}</p>
        <div class="svx-actions"><a class="svx-btn" href="${book(L)}">${E(T(CTA, L))}</a><a class="svx-btn svx-btn--ghost" href="#projects">${t("seeWork", L)}</a></div>
      </div>
      <div class="svx-wall" role="img" aria-label="${t("wall", L)}">
${cols.map((c) => { const li = c.map((x) => `<span>${x}</span>`).join(""); return `        <div class="svx-wall-col"><div class="svx-wall-run">${li}${li}</div></div>`; }).join("\n")}
      </div>
    </header>
`;
  }

  const pick = (L) => `    <section class="svx-pick" aria-labelledby="svx-pick-title">
      <div class="svx-in">
        <h2 id="svx-pick-title">${t("pickH", L)}</h2>
        <p class="svx-sub">${t("pickP", L)}</p>
        <ul>
${SERVICES.map((s) => `          <li><a href="#${s.id}"><strong>${E(s[L.key].problem)}</strong><span>${E(s[L.key].name)}</span></a></li>`).join("\n")}
        </ul>
      </div>
    </section>
`;

  const STAGE = {
    website: () => {
      const m = MEDIA["get-a-drip-manila"];
      return `<div class="svx-browser"><div class="svx-bar"><i></i><i></i><i></i><b>getadripmanila.com</b></div><div class="svx-view">${caseImg("get-a-drip-manila", "page", ...m.page[0], "", "svx-scroll")}</div></div>
            <div class="svx-phone">${caseImg("get-a-drip-manila", "mobile", ...m.mobile[0], "", "svx-scroll")}</div>`;
    },
    seo: () => `<div class="svx-report svx-report--main">${opt("sp-gsc-960", 960, 600)}<span class="svx-wipe"></span></div>
            <div class="svx-report svx-report--side">${opt("sp-citations-560", 560, 350)}</div>`,
    marketing: () => ["dm-messages-1708:1203:496", "dm-messages-1905:970:450", "dm-purchases-1702:958:499"].map((x) => { const [f, w, h] = x.split(":"); return `<div class="svx-ad"><img src="/assets/img/proof/${f}.jpg" width="${w}" height="${h}" alt="" loading="lazy" decoding="async"></div>`; }).join("\n            "),
    social: () => `<div class="svx-posts">${POSTS.slice(0, 4).map(post).join("")}</div>
            <div class="svx-posts svx-posts--b">${POSTS.slice(4).map(post).join("")}</div>`,
    green: () => `<div class="svx-leaf svx-leaf--page">${opt("gem-page-960", 960, 600)}</div>
            <div class="svx-leaf svx-leaf--cert">${opt("gem-cert-560", 560, 350)}</div>
            <div class="svx-leaf svx-leaf--data">${opt("gem-data-560", 560, 350)}</div>`,
  };

  function chapters(L) {
    const name = (slug) => CASES.find((c) => c.slug === slug).name;
    const one = (s) => {
      const c = s[L.key];
      const proof = s.proof.length ? `\n              <p class="svx-proof">${t("seenIn", L)} ${s.proof.map((p) => `<a href="${hrefOf(`/projects/${p}/`, L)}">${E(name(p))}</a>`).join(L.key === "zh" ? "、" : ", ")}</p>` : "";
      return `          <article class="svx-ch svx-ch--${s.id}" id="${s.id}" aria-labelledby="${s.id}-title">
            <figure><div class="svx-stage" role="img" aria-label="${E(c.cap)}">
            ${STAGE[s.id]()}
            </div><figcaption>${E(c.cap)}</figcaption></figure>
            <div class="svx-ch-text">
              <div><h3 id="${s.id}-title">${E(c.name)}</h3><p class="svx-price">${priceOf(s, L)}</p></div>
              <div><p>${E(c.text)}</p>
              <ul>${c.points.map((p) => `<li>${E(p)}</li>`).join("")}</ul>${proof}
              <a class="svx-btn" href="${hrefOf(`/services/${s.key}/`, L)}">${E(c.more)}</a></div>
            </div>
          </article>
`;
    };
    return `    <section class="svx-list" aria-labelledby="svx-list-title">
      <div class="svx-in">
        <h2 id="svx-list-title">${t("listH", L)}</h2>
        <div class="svx-grid">
          <nav class="svx-rail" aria-label="${t("listLabel", L)}"><ul>
${SERVICES.map((s) => `            <li><a href="#${s.id}"><strong>${E(s[L.key].name)}</strong><span>${priceOf(s, L)}</span></a></li>`).join("\n")}
          </ul></nav>
          <div class="svx-chs">
${SERVICES.map(one).join("")}          </div>
        </div>
      </div>
    </section>
`;
  }

  function projects(L) {
    const card = (slug) => {
      const c = CASES.find((x) => x.slug === slug);
      return `          <li data-kind="${KIND[slug]}"><a href="${hrefOf(`/projects/${slug}/`, L)}"><span class="svx-cover" data-svx-preview="/assets/videos/cases/preview/${slug}">${caseImg(slug, "thumb", 640, 360)}</span><strong>${E(c.name)}</strong><span class="svx-card-text">${E(c[L.key].card)}</span><span class="svx-tags">${c[L.key].tags.map((x) => `<i>${E(x)}</i>`).join("")}</span></a></li>`;
    };
    return `    <section class="svx-work" id="projects" aria-labelledby="svx-work-title">
      <div class="svx-in">
        <h2 id="svx-work-title">${t("workH", L)}</h2>
        <p class="svx-sub">${t("workP", L)}</p>
        <div class="svx-filter" role="group" aria-label="${t("filterLabel", L)}" hidden>${FILTERS.map((f, i) => `<button type="button" data-filter="${f.id}" aria-pressed="${!i}">${E(f[L.key])}</button>`).join("")}</div>
        <ul class="svx-cards">
${Object.keys(KIND).map(card).join("\n")}
        </ul>
        <a class="svx-btn" href="${hrefOf("/projects/", L)}">${t("workAll", L)}</a>
      </div>
    </section>
`;
  }

  const process = (L) => `    <section class="svx-process" aria-labelledby="svx-process-title">
      <div class="svx-in">
        <h2 id="svx-process-title">${t("procH", L)}</h2>
        <p class="svx-sub">${t("procP", L)}</p>
        <div class="svx-steps"><span class="svx-line" aria-hidden="true"><b></b></span><ol>
${STEPS.map((s, i) => `          <li><span aria-hidden="true">${i + 1}</span><h3>${E(s[L.key][0])}</h3><p>${E(s[L.key][1])}</p></li>`).join("\n")}
        </ol></div>
        <dl class="svx-stats">${STATS.map((s) => `<div><dt>${E(s[L.key])}</dt><dd data-svx-count>${E(s.n)}</dd></div>`).join("")}</dl>
        <p class="svx-note">${E(T(STATS_NOTE, L))}</p>
      </div>
    </section>
`;

  const guides = (L) => `    <section class="svx-guides" aria-labelledby="svx-guides-title">
      <div class="svx-in svx-guides-in">
        <div><h2 id="svx-guides-title">${t("guideH", L)}</h2><p class="svx-sub">${t("guideP", L)}</p><a class="svx-btn svx-btn--ghost" href="${hrefOf("/insights/", L)}">${t("guideAll", L)}</a></div>
        <ul>
${GUIDES.map(([slug, title], i) => `          <li><a href="${hrefOf(`/insights/${slug}/`, L)}"><strong>${E(T(title, L))}</strong><span>${E(SERVICES[i][L.key].name)}</span></a></li>`).join("\n")}
        </ul>
      </div>
    </section>
`;

  return (L) => hero(L) + pick(L) + chapters(L) + projects(L) + process(L) + guides(L);
}
