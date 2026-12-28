// To edit the About page (English and Chinese text, team, promises, offices), change this file and run: npm run build
// About page only: the blocks build.mjs writes into /about/ and /en/about/ in place of <div data-about-top></div>
// and <div data-about-end></div> in about/index.html (the Hostinger partner card between them stays in that file).
//   hero      headline + the seven team portraits as one wall; a panel opens on hover, tap or keyboard focus
//   story     what we do, lit word by word while scrolling + the track-record numbers
//   promises  what a client can hold us to
//   work      eight client projects in a moving row
//   feed      our own posts + social profiles
//   offices   Xi'an and Bogura with their local time, and the buyer's time
// Styles: assets/css/about.css. Motion: assets/js/about-motion.js. Everything is readable without JS.
// Strings are { en, zh }; Chinese copy follows the China Advertising Law like config.mjs.

const COPY = {
  h1: { en: "The team between your factory and your buyer.", zh: "站在您的工厂与海外买家之间的团队。" },
  lead: { en: "Hurfi Global builds websites, search visibility, ads and social media for Chinese manufacturers who sell abroad. These are the people who do it.",
    zh: "Hurfi Global 为做出口的中国制造企业建网站、做谷歌SEO、投广告、运营海外社媒。负责这些工作的，就是下面这些人。" },
  wall: { en: "The team leads", zh: "团队负责人" },
  about: { en: "About", zh: "了解" },
  depts: { en: "With them: designers, marketers, developers, SEO specialists, and AI and technical support.", zh: "与他们一起工作的，还有设计师、营销人员、开发人员、SEO专员，以及AI与技术支持。" },
  storyH: { en: "Why we do this", zh: "我们为什么做这件事" },
  story: { en: "A good factory can lose an order it never heard about. The buyer searched, did not find it, and wrote to someone else. That is the part we fix: the website, the search result, the post, the way to ask for a quote. The product was already good.",
    zh: "好工厂也会丢订单，而且自己并不知道。买家搜过，没找到，就联系了别人。我们解决的正是这一段：网站、搜索结果、社媒内容，还有询盘入口。产品，本来就好。" },
  promiseH: { en: "What you can hold us to", zh: "您可以这样要求我们" },
  promiseP: { en: "Six things that stay true whichever service you choose.", zh: "无论您选择哪项服务，这六点都不变。" },
  workH: { en: "What the team has made", zh: "团队做过的项目" },
  workP: { en: "Eight client projects, from online stores to business systems.", zh: "八个客户项目，从网店到业务系统。" },
  workAll: { en: "See the projects", zh: "查看项目案例" },
  feedH: { en: "We post for ourselves, too", zh: "我们也在认真做自己的社媒" },
  feedP: { en: "Everything below was made by the team for Hurfi Global’s own channels.", zh: "下面这些内容，都是团队为 Hurfi Global 自己的账号制作的。" },
  feedLabel: { en: "Posts from Hurfi Global’s own social media", zh: "Hurfi Global 自己的社媒内容" },
  officeH: { en: "Two offices, one team", zh: "两个办公室，一个团队" },
  officeP: { en: "Call or message either office, in Chinese or English.", zh: "两个办公室都可以联系，中文、英文均可。" },
  buyer: { en: "Meanwhile, where your buyers are", zh: "此刻，您的买家所在地" },
};

export const TEAM = [
  { img: "yasir", name: "Yasir Arafat", h: 800, en: ["Head of Strategy & Consulting", "Sets the brief, the scope and the direction before the work starts."], zh: ["策略与咨询负责人", "项目开始前，先确定需求、范围和方向。"] },
  { img: "maruf", name: "Nur Mohammad Maruf", h: 800, en: ["Head of Digital Marketing", "Plans the campaigns that put the factory in front of buyers."], zh: ["数字营销负责人", "策划推广，让工厂出现在买家面前。"] },
  { img: "shawon", name: "Shahriar Shawon", h: 800, en: ["Creative Director", "Directs the look of the site, the posts and the brand."], zh: ["创意总监", "负责网站、社媒内容和品牌的视觉呈现。"] },
  { img: "siam", name: "Siam Shekh", h: 750, en: ["Head of SEO & Organic Growth", "Builds the search path so buyers can find the factory."], zh: ["SEO与自然流量负责人", "搭建搜索路径，让买家找得到工厂。"] },
  { img: "sadman", name: "Sadman Sadat Siam", h: 800, en: ["Lead Software Developer", "Leads the websites and the software behind them."], zh: ["软件开发负责人", "负责网站以及背后的技术开发。"] },
  { img: "afrid", name: "Ahnaf Afrid", h: 900, en: ["Head of AI & Innovation", "Brings AI and new technical ideas into the work."], zh: ["AI与创新负责人", "把AI和新的技术思路带进日常工作。"] },
  { img: "sharuk", name: "Shahruk Karim Simanto", h: 750, en: ["China Client Relations Coordinator", "The China-side contact for clients, on WeChat and by phone."], zh: ["中国客户关系协调", "中国区客户联系人，可通过微信和电话联系。"] },
];

const PROMISES = [
  { en: ["A written price before we start", "We confirm the scope and the quote in writing, in RMB."], zh: ["开工前，先有书面报价", "项目范围和价格以书面确认，用人民币报价。"] },
  { en: ["No long lock-in", "Pay monthly, quarterly or annually, and cancel anytime."], zh: ["不签长期合约", "按月、按季或按年付费，可随时取消。"] },
  { en: ["Nothing is posted without you", "Your team approves every post before it goes out."], zh: ["未经您确认，不会发布", "每一条社媒内容，都由您的团队确认后再发。"] },
  { en: ["Results from your own accounts", "Ad spend and results are shown from your ad accounts, not from a slide we made."], zh: ["数据来自您自己的账户", "广告花费和效果直接看您的广告账户，而不是我们做的幻灯片。"] },
  { en: ["No ranking promises", "Nobody outside Google controls Google. We agree the work and report what the data shows."], zh: ["不承诺排名", "谷歌的排名不由服务商决定。我们约定工作内容，并如实汇报数据。"] },
  { en: ["Numbers you can check", "Ask us about any number on this page in a free call."], zh: ["数字可以核实", "本页的每一个数字，都可以在免费咨询中向我们核实。"] },
];

const FEED = [
  ["great-factory-means-nothing-if-buyers-cant-find-it", "your-factory-is-powerful", "be-unique-dont-copy", "global-buyers-dont-just-search-they-verify", "great-products-need-a-digital-identity", "brand-not-built-by-one-thread"],
  ["we-turn-insights-into-strategy", "missing-piece-strong-digital-presence", "normal-people-vs-digital-marketer", "turn-your-factory-into-a-global-brand", "ready-to-get-discovered", "lets-grow-together"],
];
const SOCIAL = [
  ["LinkedIn", "LinkedIn", "https://www.linkedin.com/company/hurfiglobal/"],
  ["Instagram", "Instagram", "https://www.instagram.com/hurfi_global/"],
  ["RedNote", "小红书", "https://www.rednote.com/user/profile/6a630d59000000000e03b801"],
  ["Zhihu", "知乎", "https://www.zhihu.com/people/hurfi_global"],
];

const OFFICES = [
  { id: "cn", tz: "Asia/Shanghai", en: ["Xi’an, China", "Call", "WeChat with Shahruk"], zh: ["中国西安", "电话", "添加 Shahruk 的微信"], tel: "+86 17792239260", modal: "shahruk-wechat" },
  { id: "bd", tz: "Asia/Dhaka", en: ["Bogura, Bangladesh", "Call", "WhatsApp"], zh: ["孟加拉国博格拉", "电话", "WhatsApp"], tel: "+880 1925 026696", href: "https://wa.me/8801859890002" },
];
const BUYERS = [
  ["America/New_York", { en: "New York", zh: "纽约" }], ["America/Los_Angeles", { en: "Los Angeles", zh: "洛杉矶" }], ["Europe/London", { en: "London", zh: "伦敦" }], ["Europe/Berlin", { en: "Berlin", zh: "柏林" }],
];

// width and height from a WebP file header, so pictures keep their place while loading
function webpSize(b) {
  const f = b.toString("latin1", 12, 16);
  if (f === "VP8X") return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  if (f === "VP8L") { const n = b.readUInt32LE(21); return [1 + (n & 0x3fff), 1 + ((n >> 14) & 0x3fff)]; }
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
}

export function aboutBlocks({ E, T, hrefOf, CASES, STATS, STATS_NOTE, ADDRESS, CTA, readFile }) {
  const t = (key, L) => E(T(COPY[key], L));
  const book = (L) => `${hrefOf("/book-consultation/", L)}#book-form`;

  const hero = (L) => `    <header class="about-hero abx-hero">
      <div class="abx-in abx-hero-copy">
        <h1>${t("h1", L)}</h1>
        <div><p class="abx-lead">${t("lead", L)}</p>
        <a class="abx-btn" href="${book(L)}">${E(T(CTA, L))}</a></div>
      </div>
      <ul class="abx-team" id="team" aria-label="${t("wall", L)}">
${TEAM.map((m, i) => `        <li${i ? "" : ' class="is-open"'}>
          <img src="/assets/team/${m.img}.webp" width="600" height="${m.h}" alt="${E(m.name)}"${i > 1 ? " data-keep-lazy" : ""} loading="lazy" decoding="async">
          <button type="button" class="abx-open" aria-label="${t("about", L)} ${E(m.name)}" aria-expanded="${!i}" hidden></button>
          <div class="abx-card"><h2>${E(m.name)}</h2><p class="abx-role">${E(m[L.key][0])}</p><div class="abx-more"><p>${E(m[L.key][1])}</p></div></div>
        </li>`).join("\n")}
      </ul>
      <p class="abx-in abx-depts">${t("depts", L)}</p>
    </header>
`;

  const story = (L) => `    <section class="abx-story" aria-labelledby="abx-story-title">
      <div class="abx-in">
        <h2 id="abx-story-title">${t("storyH", L)}</h2>
        <p class="abx-say" data-abx-say>${t("story", L)}</p>
        <dl class="abx-stats">${STATS.map((s) => `<div><dt>${E(s[L.key])}</dt><dd data-abx-count>${E(s.n)}</dd></div>`).join("")}</dl>
        <p class="abx-note">${E(T(STATS_NOTE, L))}</p>
      </div>
    </section>
`;

  const promises = (L) => `    <section class="abx-promise" aria-labelledby="abx-promise-title">
      <div class="abx-in abx-promise-in">
        <div class="abx-promise-head"><h2 id="abx-promise-title">${t("promiseH", L)}</h2><p class="abx-sub">${t("promiseP", L)}</p></div>
        <ul>
${PROMISES.map((p) => `          <li><svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true"><path d="M5 17.5 12.5 25 27 8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/></svg><h3>${E(p[L.key][0])}</h3><p>${E(p[L.key][1])}</p></li>`).join("\n")}
        </ul>
      </div>
    </section>
`;

  const work = (L) => `    <section class="abx-work" aria-labelledby="abx-work-title">
      <div class="abx-in abx-head"><div><h2 id="abx-work-title">${t("workH", L)}</h2><p class="abx-sub">${t("workP", L)}</p></div><a class="abx-btn" href="${hrefOf("/projects/", L)}">${t("workAll", L)}</a></div>
      <ul class="abx-row">
${CASES.map((c) => `        <li><a href="${hrefOf(`/projects/${c.slug}/`, L)}"><picture><source type="image/avif" srcset="/assets/img/cases/${c.slug}/thumb-640.avif"><img src="/assets/img/cases/${c.slug}/thumb-640.webp" width="640" height="360" alt="" loading="lazy" decoding="async"></picture><strong>${E(c.name)}</strong><span>${E(c[L.key].tags.join(L.key === "zh" ? "、" : ", "))}</span></a></li>`).join("\n")}
      </ul>
    </section>
`;

  const feed = (L) => {
    const row = (names) => names.map((n) => { const [w, h] = webpSize(readFile(`assets/img/hurfi-post/web/${n}.webp`)); return `<img src="/assets/img/hurfi-post/web/${n}.webp" width="${w}" height="${h}" alt="" loading="lazy" decoding="async">`; }).join("");
    return `    <section class="abx-feed" aria-labelledby="abx-feed-title">
      <div class="abx-in"><h2 id="abx-feed-title">${t("feedH", L)}</h2><p class="abx-sub">${t("feedP", L)}</p>
        <ul class="abx-social">${SOCIAL.map(([en, zh, href]) => `<li><a href="${href}" target="_blank" rel="noopener noreferrer">${L.key === "zh" ? zh : en}</a></li>`).join("")}</ul></div>
      <div class="abx-reels" role="img" aria-label="${t("feedLabel", L)}">
${FEED.map((r) => `        <div class="abx-reel"><div>${row(r)}</div><div>${row(r)}</div></div>`).join("\n")}
      </div>
    </section>
`;
  };

  const clock = (tz) => `<time data-abx-clock="${tz}"></time>`;
  const offices = (L) => `    <section class="abx-office" aria-labelledby="abx-office-title">
      <div class="abx-in">
        <h2 id="abx-office-title">${t("officeH", L)}</h2><p class="abx-sub">${t("officeP", L)}</p>
        <div class="abx-offices">
${OFFICES.map((o) => { const c = o[L.key]; return `          <article class="abx-place abx-place--${o.id}"><p class="abx-clock">${clock(o.tz)}</p><h3>${E(c[0])}</h3><p>${E(T(ADDRESS[o.id], L))}</p>
            <p class="abx-links"><a href="tel:${o.tel.replace(/\s/g, "")}" aria-label="${E(c[1])} ${o.tel}">${o.tel}</a>${o.modal ? `<button type="button" data-open-modal="${o.modal}">${E(c[2])}</button>` : `<a href="${o.href}" target="_blank" rel="noopener noreferrer">${E(c[2])}</a>`}<a href="mailto:yasir@hurfi.com">yasir@hurfi.com</a></p></article>`; }).join("\n")}
        </div>
        <div class="abx-buyers" hidden><p>${t("buyer", L)}</p><ul>${BUYERS.map(([tz, n]) => `<li><span>${E(T(n, L))}</span>${clock(tz)}</li>`).join("")}</ul></div>
      </div>
    </section>
`;

  return { top: (L) => hero(L) + story(L) + promises(L), end: (L) => work(L) + feed(L) + offices(L) };
}

// JSON-LD: the team leads as people who work for Hurfi Global
export const aboutLd = ({ SITE, hrefOf }) => (L) => ({ "@context": "https://schema.org", "@type": "ItemList", "@id": SITE + hrefOf("/about/", L) + "#team", name: L.key === "zh" ? "Hurfi Global 团队负责人" : "Hurfi Global team leads",
  itemListElement: TEAM.map((m, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "Person", name: m.name, jobTitle: m[L.key][0], description: m[L.key][1], image: `${SITE}/assets/team/${m.img}.webp`, worksFor: { "@id": SITE + "/#organization" } } })) });
