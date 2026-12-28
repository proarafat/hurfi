// Services hub only: questions and answers in both languages. build.mjs writes them into the page in place of
// <div data-services-faq></div> (services/index.html) and puts the same text in the page's FAQPage data, so the
// two always match. servicesLd() describes the five services with their starting prices (from config.mjs).
// In an answer, [text](/path/) is a link. Every fact here is also stated on the linked page; keep it that way.
// Chinese copy follows the China Advertising Law like config.mjs.

export const FAQ_GROUPS = [
  { en: "Choosing a service", zh: "如何选择服务", items: [
    { en: ["What services does Hurfi Global offer?", "Hurfi Global offers five services for Chinese manufacturers, suppliers and exporters: [B2B website development](/services/website-development/), [Google SEO](/services/seo/), [digital marketing and Google Ads](/services/digital-marketing/), [social media management](/services/social-media-management/) and [Green Export Marketing](/services/green-export-marketing/). Each can be bought alone, or they can work together as one system."],
      zh: ["Hurfi Global 提供哪些服务？", "Hurfi Global 为中国制造商、供应商和出口企业提供五项服务：[外贸网站建设](/services/website-development/)、[谷歌SEO](/services/seo/)、[数字营销与谷歌广告](/services/digital-marketing/)、[海外社媒运营](/services/social-media-management/)和[绿色出海营销](/services/green-export-marketing/)。每项服务都可以单独购买，也可以组合使用。"] },
    { en: ["Which service should a factory start with?", "Start where you lose the buyer. If buyers visit but do not write, start with the website. If they cannot find you on Google, start with SEO. If you need inquiries sooner, start with ads. If your LinkedIn page is empty, start with social media. If EU buyers ask for carbon data or certificates, start with Green Export Marketing."],
      zh: ["工厂做外贸推广，应该先做哪一项？", "先看买家在哪一步流失。有访问却没有询盘，先做网站；在谷歌上搜不到您，先做SEO；希望更早收到询盘，先做广告；领英主页是空的，先做社媒；欧盟买家索要碳数据或证书，先做绿色出海营销。"] },
    { en: ["Do I need a new website before SEO or Google Ads?", "Not always. SEO and ads both send buyers to your website, so the site has to show your products, your proof and a clear way to ask for a quote. We review the site you have and tell you whether to improve it or build a new one."],
      zh: ["做谷歌SEO或广告之前，一定要重新建站吗？", "不一定。SEO和广告都会把买家带到您的网站，所以网站要讲清楚产品和资质，并让买家方便询价。我们会先查看您现有的网站，再告诉您适合改进还是新建。"] },
    { en: ["What is the difference between SEO and Google Ads for exporters?", "SEO improves your pages so buyers find them in unpaid Google results. It takes sustained work, and the pages stay useful afterwards. Google Ads places you in paid results while you pay for clicks, so it can bring visits sooner and stops when the budget stops. Many exporters run both."],
      zh: ["外贸企业做谷歌SEO和谷歌广告，有什么区别？", "SEO是优化网站页面，让买家在谷歌的自然搜索结果中找到您，需要持续投入，优化好的页面之后仍然有用。谷歌广告按点击付费，可以更早带来访问，停止投放后展示也随之停止。不少出口企业会两者同时做。"] },
    { en: ["Is an independent website better than an Alibaba.com store?", "They do different jobs. A marketplace store reaches buyers who are already on that platform. Your own website can be found on Google, shows your factory in your own way, and sends inquiries straight to you. Many manufacturers keep both."],
      zh: ["外贸独立站和阿里巴巴国际站，哪个更适合工厂？", "两者作用不同。国际站面向已经在平台上找货的买家；独立站可以被谷歌搜索到，按您自己的方式展示工厂，询盘直接发给您。很多制造企业两者都在用。"] },
  ] },
  { en: "Price and terms", zh: "价格与合作方式", items: [
    { en: ["How much do Hurfi Global's services cost?", "Starting prices are ¥7,999 one-time for an export website, ¥3,800 a month for Google SEO, ¥3,000 a month plus ad spend for Google Ads management, ¥2,800 a month for social media management, and ¥7,999 one-time for Green Export Marketing. The final quote depends on scope and is confirmed in writing before work starts."],
      zh: ["外贸网站、谷歌SEO和海外推广多少钱？", "Hurfi Global 的起步价：外贸独立站 ¥7,999（一次性），谷歌SEO每月 ¥3,800，谷歌广告代运营每月 ¥3,000（广告费另计），海外社媒运营每月 ¥2,800，绿色出海营销 ¥7,999（一次性）。具体报价视项目范围而定，开工前书面确认。"] },
    { en: ["Is there a long-term contract?", "No. Monthly services can be paid monthly, quarterly or annually, with no long-term commitment, and you can cancel anytime."],
      zh: ["需要签长期合同吗？", "不需要。按月的服务可以按月、按季或按年付费，没有长期合约，可随时取消。"] },
    { en: ["Is the consultation free?", "Yes. It includes a Free US Buyer Audit: we review your website and your Alibaba or Made-in-China listing the way a US buyer would, and give you three fixes you can make yourself. [Book a free consultation](/book-consultation/)."],
      zh: ["咨询是免费的吗？", "是的，并包含免费美国买家视角诊断：我们以美国买家的视角检查您的网站和阿里巴巴或中国制造网店铺，并给出3条您可以自己改进的建议。[预约免费咨询](/book-consultation/)。"] },
  ] },
  { en: "Results", zh: "效果", items: [
    { en: ["How long does it take to get overseas inquiries?", "It depends on your product, market, competition and the state of your website. Ads can bring visits soon after launch, while SEO needs sustained work before competitive searches move. We do not promise a date. We report what the data shows."],
      zh: ["外贸推广多久能收到海外询盘？", "取决于产品、目标市场、竞争情况和网站现状。广告上线后可以较早带来访问；SEO需要持续投入，竞争激烈的关键词见效更慢。我们不承诺具体时间，只根据数据如实汇报。"] },
    { en: ["Do you guarantee Google rankings or inquiries?", "No. Rankings and inquiry numbers depend on competition, Google's changes, your prices and how quickly your team replies. We agree the work in writing and report on it openly."],
      zh: ["你们保证谷歌排名或询盘数量吗？", "不保证。排名和询盘数量受竞争、谷歌算法变化、产品价格和贵司回复速度等因素影响。我们会书面约定工作内容，并如实汇报进展。"] },
    { en: ["Can you help buyers find us in ChatGPT and other AI search tools?", "Yes, as part of SEO. We write clear answers, specifications and structured data that AI search tools can read and cite. No agency controls what those tools say, so we do not guarantee a mention."],
      zh: ["能让买家在 ChatGPT 等AI搜索工具中找到我们吗？", "这是我们SEO工作的一部分。我们会把问答、参数和结构化数据写清楚，方便AI搜索工具读取和引用。AI工具的回答不受任何服务商控制，因此我们不保证一定被提及。"] },
  ] },
  { en: "Working with us", zh: "合作须知", items: [
    { en: ["Who is Hurfi Global for?", "Chinese manufacturers, suppliers, exporters and B2B companies that sell to overseas buyers. The work is built around how those buyers check a supplier before they send an inquiry. See the [industries we cover](/industries/)."],
      zh: ["Hurfi Global 适合哪些企业？", "适合面向海外买家的中国制造商、供应商、出口企业和B2B公司。我们的工作围绕海外买家发询盘前如何考察供应商展开。可以查看我们[服务的行业](/industries/)。"] },
    { en: ["Can we work with you in Chinese?", "Yes. The team is based in China, in Xi'an, and works in Chinese and English. Prices are in RMB, and the content for your buyers is written in English."],
      zh: ["可以用中文沟通吗？", "可以。团队位于西安，提供中英文双语服务，以人民币报价；面向买家的内容用英文撰写。"] },
    { en: ["Do you offer Baidu SEO?", "No. Our SEO service is for Google and overseas buyers. If your customers are in mainland China and search on Baidu, you need a separate Baidu plan."],
      zh: ["你们做百度SEO吗？", "不做。我们的SEO服务面向谷歌和海外买家。如果您的客户在国内、主要使用百度搜索，则需要另外制定百度方案。"] },
  ] },
];

const LINK = /\[([^\]]+)\]\(([^)]+)\)/g;
const plain = (s) => s.replace(LINK, "$1");

export function servicesFaq({ E, hrefOf }) {
  const rich = (s, L) => E(s).replace(LINK, (m, text, href) => `<a href="${hrefOf(href, L)}">${text}</a>`);
  return (L) => FAQ_GROUPS.map((g, gi) => `<h3 class="svx-faq-group">${E(g[L.key])}</h3>
          <div class="rk-faq-list">
${g.items.map((it, i) => `            <details name="svx-faq"${gi + i === 0 ? " open" : ""}>
              <summary><span>${E(it[L.key][0])}</span><span class="rk-faq-icon" aria-hidden="true"></span></summary>
              <p>${rich(it[L.key][1], L)}</p>
            </details>`).join("\n")}
          </div>`).join("\n          ");
}

// JSON-LD: the FAQ, and the five services as a list with starting prices
export function servicesLd({ SERVICES, PRICING, SITE, hrefOf }) {
  return (L) => {
    const page = SITE + hrefOf("/services/", L);
    const offer = (s) => {
      const p = PRICING.items.find((i) => i.key === s.key), price = p ? p.price : s.price, monthly = /month/.test((p || s).en.unit || "");
      return { "@type": "Offer", priceCurrency: "CNY", url: SITE + hrefOf(`/services/${s.key}/`, L),
        priceSpecification: { "@type": "UnitPriceSpecification", priceCurrency: "CNY", minPrice: Number(price.replace(/[^\d.]/g, "")), ...(monthly ? { unitCode: "MON" } : {}) } };
    };
    return [
      { "@context": "https://schema.org", "@type": "ItemList", "@id": page + "#services", name: L.key === "zh" ? "Hurfi Global 的五项服务" : "Hurfi Global services", numberOfItems: SERVICES.length,
        itemListElement: SERVICES.map((s, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "Service", "@id": SITE + hrefOf(`/services/${s.key}/`, L) + "#service-summary", name: s[L.key].name, description: s[L.key].text,
          url: SITE + hrefOf(`/services/${s.key}/`, L), provider: { "@id": SITE + "/#organization" }, areaServed: { "@type": "Country", name: L.key === "zh" ? "中国" : "China" }, offers: offer(s) } })) },
      { "@context": "https://schema.org", "@type": "FAQPage", "@id": page + "#faq", inLanguage: L.code,
        mainEntity: FAQ_GROUPS.flatMap((g) => g.items).map((it) => ({ "@type": "Question", name: it[L.key][0], acceptedAnswer: { "@type": "Answer", text: plain(it[L.key][1]) } })) },
    ];
  };
}
