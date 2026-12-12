// Content for /services/green-export-marketing/ (English) and its Chinese twin (zh/services/green-export-marketing/).
// Pairs are T(English, Chinese). Inline markup: **keyword** (bold) and [text](/path/) (link).
// Rules for this page: Hurfi Global presents a client's existing, verified environmental evidence. It does not
// verify carbon data and does not make anyone meet CBAM rules; never write copy that says or implies that.
// Facts only from the sources linked on the page (checked 11 December 2026). No certificate price, no invented
// clients, numbers or results. Chinese copy: formal 您, Advertising Law wording (no absolute terms).
// Price: starting price set 12 December 2026 (PRICE below). Not in the homepage pricing table.
// Written into the pages by scripts/hurfi-pages/service_green.mjs.

const T = (en, zh) => ({ en, zh });

export const SRC = {
  ec: "https://taxation-customs.ec.europa.eu/carbon-border-adjustment-mechanism_en",
  epaDecl: "https://www.epa.ie/our-services/licensing/climate-change/eu-carbon-border-adjustment-mechanism/annual-cbam-declaration/",
  epaCert: "https://www.epa.ie/our-services/licensing/climate-change/eu-carbon-border-adjustment-mechanism/cbam-certificates/",
  lu: "https://environnement.public.lu/fr/emweltprozeduren/Autorisations/cbam-en.html",
  eprs: "https://research.europarl.europa.eu/contents/publications/EPRS/2026/07/EPRS_BRI%282026%29789314.html",
  linklaters: "https://sustainablefutures.linklaters.com/post/102me4c/eu-commission-proposes-to-extend-cbam-scope-and-adopts-implementing-legislation",
  hsf: "https://www.hsfkramer.com/notes/energy/2026-posts/operationalisation-and-simplification-of-the-eu-cbam",
  akin: "https://www.akingump.com/en/insights/alerts/eu-carbon-border-adjustment-mechanism-financial-obligations-commence-amid-proposed-scope-expansion-to-include-new-downstream-products",
  mayer: "https://www.mayerbrown.com/en/insights/publications/2026/10/the-eu-directive-on-empowering-consumers-for-the-green-transition-two-years-on-what-it-requires-and-where-the-member-states-stand",
  adlaw: "https://www.gov.cn/guoqing/2021-10/29/content_5647620.htm",
};

export const META = {
  path: "/services/green-export-marketing/",
  title: T("Sustainability Page & Green SEO for Chinese Exporters | Hurfi Global", "绿色出海营销｜外贸网站ESG与可持续发展页面 | Hurfi Global"),
  description: T(
    "Sustainability page, certificate library and green SEO for Chinese exporters: show EU buyers your ISO 14001 certificates and verified carbon data.",
    "面向出口欧盟的中国制造企业：把您已有的ISO 14001证书、产品碳足迹和经核查的碳数据清晰展示在外贸网站上，并配合绿色SEO，回应CBAM下买家的数据需求。"),
  keywordsZh: "绿色出海营销,碳边境调节机制 出口企业,CBAM 出口欧盟,外贸网站 ESG,产品碳足迹 展示,ISO 14001 外贸网站", // same as scripts/site/zh-keywords.mjs
  crumb: T("Green Export Marketing", "绿色出海营销"),
  serviceName: T("Green Export Marketing: sustainability pages and green SEO", "绿色出海营销：可持续发展页面与绿色SEO"),
};

const NOTE_ALT = T(" (example layout by Hurfi Global, no client data)", "（Hurfi Global 制作的英文示例版式，不含客户数据）");
const alt = (en, zh) => T(en + NOTE_ALT.en, zh + NOTE_ALT.zh);

export const HERO = {
  kicker: T("Green Export Marketing · CBAM · ESG", "绿色出海营销 · CBAM · ESG"),
  h1: T("Sustainability pages and green SEO for Chinese exporters", "面向中国出口制造商的可持续发展页面与绿色SEO"),
  paras: [
    T("EU buyers are asking suppliers for environmental proof: certificates, energy data and, for goods under CBAM, the emissions behind each shipment. Many Chinese factories already hold this proof, but it sits in a folder rather than on their website.",
      "欧盟买家正在向供应商要环境方面的证明：证书、能耗数据，以及CBAM覆盖商品背后的排放数据。很多中国工厂其实已经有这些证明，只是放在文件夹里，而不是放在网站上。"),
    T("Hurfi Global builds a **sustainability page for manufacturers** and the **green SEO** around it, so overseas buyers can find and check the certificates and verified data you already have.",
      "Hurfi Global 为制造企业搭建**可持续发展页面**，并配合**绿色SEO**，让海外买家能找到、能核对您已经拥有的证书和经核查的数据。"),
    T("We present your existing evidence. We do not verify carbon data, and our work does not make a company or product meet CBAM rules.",
      "我们展示的是您已有的证明。我们不核查碳数据，我们的工作也不会让企业或产品因此符合CBAM的要求。"),
  ],
  cta: T("Book a Free Consultation", "预约免费咨询"),
  cta2: [T("Free EU Buyer Green Check", "免费欧盟买家绿色检查"), "#green-check"],
  chips: [["chat", T("Free 30-minute consultation", "30分钟免费咨询")], ["shield", T("We show proof; we do not verify it", "只展示证明，不做核查")], ["doc", T("Price quoted in writing", "书面报价")]],
  sliderLabel: T("Example layouts by Hurfi Global", "Hurfi Global 示例版式"),
  floatNote: T("Certificates · Data · Green SEO", "证书 · 数据 · 绿色SEO"),
  slides: [
    { name: "page", label: T("A sustainability page: four blocks", "可持续发展页面：四个板块"), alt: alt("Layout of a sustainability page with a certificate library, carbon and energy data, an ESG data sheet and a request form", "可持续发展页面版式：证书库、碳与能耗数据、ESG数据表和申请表单") },
    { name: "cert", label: T("Certificate card: the fields buyers check", "证书卡片：买家核对的字段"), alt: alt("ISO 14001 certificate card with number, issuer, scope, validity and a PDF download", "ISO 14001 证书卡片：编号、颁发机构、范围、有效期和PDF下载") },
    { name: "data", label: T("Carbon data with year, scope, method and verifier", "碳数据：年份、范围、方法和核查方"), alt: alt("Carbon data table with reporting year, scope, method and verifier columns", "碳数据表：报告年份、范围、方法和核查方") },
  ],
};

const shot = (name, en, zh) => ({ src: `/assets/img/opt/gem-${name}-960.webp`, srcset: `/assets/img/opt/gem-${name}-560.webp 560w, /assets/img/opt/gem-${name}-960.webp 960w`, w: 960, h: 600, alt: alt(en, zh) });
export const SHOTS = {
  cert: shot("cert", "ISO 14001 certificate card with number, issuer, scope, validity and a PDF download", "ISO 14001 证书卡片：编号、颁发机构、范围、有效期和PDF下载"),
};

export const WHY = {
  id: "why-now",
  h2: T("Why EU buyers are asking for carbon data now", "为什么欧盟买家现在开始要碳数据"),
  paras: [
    T("The EU **Carbon Border Adjustment Mechanism (CBAM)** puts a carbon cost on certain imports. The EU importer reports the emissions and buys the certificates, but the data has to come from the supplier: your factory.",
      "欧盟**碳边境调节机制（CBAM）**对部分进口商品计入碳成本。申报排放和购买证书的是欧盟进口商，但数据要来自供应商，也就是您的工厂。"),
  ],
  cards: [
    { icon: "flag", h3: T("1 January 2026: the definitive period began", "2026年1月1日：CBAM进入正式期"), paras: [
      T("CBAM now applies in full to imports of cement, iron and steel, aluminium, fertilisers, electricity and hydrogen. [European Commission](" + SRC.ec + ")",
        "CBAM现已全面适用于水泥、钢铁、铝、化肥、电力和氢的进口。[欧盟委员会](" + SRC.ec + ")"),
    ] },
    { icon: "doc", h3: T("2027: certificates and the first declaration", "2027年：证书销售与首次年度申报"), paras: [
      T("CBAM certificates go on sale from February 2027. The first annual declaration, and the surrender of certificates for 2026 imports, is due by 30 September 2027. [EPA Ireland: certificates](" + SRC.epaCert + "), [annual declaration](" + SRC.epaDecl + ")",
        "CBAM证书自2027年2月起开始销售。2026年进口商品的首次年度申报和证书清缴，截止日期为2027年9月30日。[爱尔兰环保署：证书](" + SRC.epaCert + ")、[年度申报](" + SRC.epaDecl + ")"),
    ] },
    { icon: "layers", h3: T("Under 50 tonnes a year: exempt", "每年不足50吨：豁免"), paras: [
      T("An importer that brings in less than 50 tonnes of CBAM goods a year, counted together, is exempt from the CBAM obligations and only indicates the code Y137 in its customs declaration. [Luxembourg Environment Administration](" + SRC.lu + ")",
        "每年进口CBAM商品合计不足50吨的进口商，豁免CBAM义务，只需在报关单中注明代码Y137。[卢森堡环境管理局](" + SRC.lu + ")"),
    ] },
    { icon: "factory", h3: T("Proposed from 2028: about 180 downstream products", "拟自2028年起：约180种下游产品"), paras: [
      T("In December 2025 the European Commission proposed extending CBAM to about 180 products with a high steel and aluminium content, most of them industrial products used in heavy machinery and specialised equipment, plus household goods such as washing machines. The proposal is still being negotiated. [European Parliament briefing](" + SRC.eprs + "), [Linklaters](" + SRC.linklaters + ")",
        "2025年12月，欧盟委员会提议把CBAM扩展到约180种钢铝含量高的产品，其中大多是用于重型机械和专用设备的工业产品，也包括洗衣机等家用产品。该提案仍在谈判中。[欧洲议会研究简报](" + SRC.eprs + ")、[Linklaters](" + SRC.linklaters + ")"),
    ] },
    { icon: "chart", h3: T("No verified data: default values with a mark-up", "没有经核查的数据：使用带加成的默认值"), paras: [
      T("An importer that does not receive verified actual emissions from its supplier has to use EU default values, which include a mark-up. Verified supplier data gives the importer an alternative. [European Parliament briefing](" + SRC.eprs + "), [Herbert Smith Freehills Kramer](" + SRC.hsf + "), [Akin Gump](" + SRC.akin + ")",
        "如果进口商拿不到供应商经核查的实际排放数据，就要使用欧盟的默认值，而默认值包含加成。供应商提供经核查的数据，进口商就多了一个选择。[欧洲议会研究简报](" + SRC.eprs + ")、[Herbert Smith Freehills Kramer](" + SRC.hsf + ")、[Akin Gump](" + SRC.akin + ")"),
    ] },
  ],
  after: [
    T("**What this means for you:** an EU buyer comparing two suppliers is likely to prefer the one that can share verified emission data and current certificates. Hurfi Global helps you put that evidence where buyers look first: on your website.",
      "**这对您意味着什么：**欧盟买家在两家供应商之间比较时，更可能选择能提供经核查排放数据和有效证书的那一家。Hurfi Global 帮您把这些证明放在买家首先会看的地方：您的网站。"),
  ],
};

export const BUILD = {
  id: "what-we-build",
  h2: T("What we build on your website", "我们在您的网站上搭建什么"),
  paras: [
    T("Every block is built from documents you already hold. If a document does not exist, the block stays off the page.",
      "每个板块都基于您已经拥有的文件搭建。没有对应文件的板块，不会出现在页面上。"),
  ],
  cards: [
    { icon: "shield", img: "cert", h3: T("Certificate library", "证书库"), paras: [
      T("ISO 14001, ISO 50001, product carbon footprint reports and other recognised schemes. Each entry shows the certificate number, the issuing body, the scope and the validity date, with the document to download or request.",
        "ISO 14001、ISO 50001、产品碳足迹报告以及其他公认的认证体系。每一项都写明证书编号、颁发机构、覆盖范围和有效期，并提供文件下载或申请入口。"),
    ] },
    { icon: "layout", h3: T("Sustainability page", "可持续发展页面"), paras: [
      T("One page on your own site that brings your environmental evidence together: certificates, energy and carbon data, production methods and a named contact. Written for buyers, in the languages they use.",
        "在您自己的网站上设一个页面，把环境方面的证明集中展示：证书、能耗与碳数据、生产方式和对接人。按买家的阅读习惯撰写，并使用买家的语言。"),
    ] },
    { icon: "chart", h3: T("Carbon and energy data blocks", "碳与能耗数据板块"), paras: [
      T("Each figure is shown with its reporting year, the scope it covers, the method and who verified it. A figure without a source is left out.",
        "每个数字都写明报告年份、覆盖范围、核算方法和核查方。没有来源的数字不上页面。"),
    ] },
    { icon: "doc", h3: T("Downloadable ESG data sheet", "可下载的ESG数据表"), paras: [
      T("A short PDF that a buyer can forward to their purchasing or sustainability team, built from the same verified figures as the page.",
        "一份简短的PDF，买家可以直接转给采购或可持续发展团队；内容与页面上经核查的数字一致。"),
    ] },
    { icon: "mail", h3: T("Request carbon data form", "碳数据申请表单"), paras: [
      T("A form for buyers who need product-level emission data for their CBAM reporting, sent to the person in your company who handles these requests.",
        "供需要产品层面排放数据做CBAM申报的买家使用的表单，直接发送给您公司负责此类请求的人员。"),
    ] },
  ],
};

export const SEO = {
  id: "green-seo",
  h2: T("Green SEO: found for the proof you have", "绿色SEO：凭您已有的证明被搜索到"),
  paras: [
    T("Buyers search for suppliers with specific evidence, for example “ISO 14001 certified manufacturer China” or “low carbon aluminum supplier”. We build pages and product-page sections for searches like these, but only where you can back the claim with a document.",
      "买家会按具体的证明来搜索供应商，例如“ISO 14001 certified manufacturer China”或“low carbon aluminum supplier”。我们为这类搜索搭建页面和产品页内容，但前提是您能用文件支持这项说法。"),
  ],
  listIntro: T("What **green SEO for manufacturers** covers:", "**绿色SEO**包括："),
  list: [
    T("Keyword research on environmental searches in your product category", "研究您产品类别中与环境相关的搜索词"),
    T("Product pages that show the relevant certificate or data next to the specifications", "在产品页的规格参数旁展示相关证书或数据"),
    T("Structured data and internal links between products, certificates and the sustainability page", "在产品、证书和可持续发展页面之间添加结构化数据和内部链接"),
    T("English and Chinese versions with correct hreflang", "中英文版本，并正确设置hreflang"),
    T("[SEO](/services/seo/) and [website development](/services/website-development/) from the same team", "[SEO](/services/seo/)与[网站建设](/services/website-development/)由同一团队完成"),
  ],
  note: T("If a search term needs a claim you cannot prove, such as “low carbon” without data, we leave it out and tell you why.",
    "如果某个搜索词需要您无法证明的说法，例如没有数据支持的“低碳”，我们不会使用，并会向您说明原因。"),
};

export const LIMITS = {
  id: "what-we-dont-claim",
  h2: T("What we don't claim", "我们不做的宣称"),
  paras: [
    T("Green marketing only helps if every statement holds up when a buyer, a consumer or a regulator checks it. No unproven “green” or “eco” claims.",
      "绿色营销要有用，前提是每一句话都经得起买家、消费者或监管机构的核对。没有证明的“绿色”“环保”说法，我们不写。"),
  ],
  cards: [
    { icon: "shield", h3: T("We are not a verifier", "我们不是核查机构"), paras: [
      T("Hurfi Global does not calculate, audit or verify carbon data, and does not issue certificates. We publish what you or your verifier provide, with its source. Our work does not make a company or product meet CBAM rules; CBAM obligations stay with the EU importer.",
        "Hurfi Global 不计算、不审核、不核查碳数据，也不颁发证书。我们发布的是您或您的核查机构提供的内容，并注明来源。我们的工作不会让企业或产品因此符合CBAM的要求；CBAM义务由欧盟进口商承担。"),
    ] },
    { icon: "globe", h3: T("EU: Empowering Consumers Directive (EmpCo)", "欧盟：《赋能消费者绿色转型指令》（EmpCo）"), paras: [
      T("Since 27 September 2026 EU rules ban generic environmental claims such as “green” or “eco” without recognised excellent environmental performance, and sustainability labels that are not based on a certification scheme or set by public authorities. The rules cover consumer marketing: claims reused in EU consumer marketing are caught, and Member States may extend them to business-to-business sales. [Mayer Brown](" + SRC.mayer + ")",
        "自2026年9月27日起，欧盟规则禁止在没有公认的卓越环境表现的情况下使用“绿色”“环保”等笼统的环境宣称，也禁止使用并非基于认证体系、或并非由公共机构设立的可持续标签。这些规则针对面向消费者的营销：在欧盟消费者营销中重复使用的宣称同样适用，成员国也可以把规则扩展到企业间（B2B）销售。[Mayer Brown](" + SRC.mayer + ")"),
    ] },
    { icon: "flag", h3: T("China: Advertising Law", "中国：《广告法》"), paras: [
      T("Article 4 bans false or misleading content. Article 9 bans absolute terms such as “national-level” or “highest-grade”. Article 28 treats unverifiable research results or statistics used as proof as false advertising. Our Chinese copy follows these rules. [Advertising Law of the People's Republic of China (gov.cn)](" + SRC.adlaw + ")",
        "第四条规定广告不得含有虚假或者引人误解的内容；第九条禁止使用绝对化用语；第二十八条把使用无法验证的科研成果、统计资料等作证明材料的情形列为虚假广告。我们的中文文案遵守这些规定。[《中华人民共和国广告法》（中国政府网）](" + SRC.adlaw + ")"),
    ] },
  ],
};

export const PROCESS = {
  id: "process",
  h2: T("How the work runs", "工作流程"),
  paras: [T("Four steps, with your approval before anything goes live.", "四个步骤，上线前都要经过您的确认。")],
  stepLabel: T("Step", "步骤"),
  steps: [
    { h3: T("Audit", "评估"), paras: [T("We review your website and your documents: which certificates, reports and data you hold, which are current, and what your EU buyers ask for.", "我们查看您的网站和文件：您有哪些证书、报告和数据，哪些仍然有效，以及您的欧盟买家在问什么。")] },
    { h3: T("Collect content and data", "收集内容与数据"), paras: [T("You send the certificates, verification statements and data. We list what can be published, what still needs a source and what to leave out.", "您提供证书、核查声明和数据。我们列出哪些可以发布、哪些还需要来源、哪些不应使用。")] },
    { h3: T("Build", "搭建"), paras: [T("We build the sustainability page, the certificate library, the data blocks, the ESG data sheet, the request form and the green SEO pages.", "我们搭建可持续发展页面、证书库、数据板块、ESG数据表、申请表单和绿色SEO页面。")] },
    { h3: T("Client review", "客户审核"), paras: [T("You, and your verifier where relevant, check every figure and claim before anything goes live. Nothing is published without your approval.", "上线前，由您（必要时连同您的核查机构）核对每一个数字和每一句说法。未经您确认，任何内容都不会发布。")] },
  ],
};

export const INDUSTRIES = {
  id: "industries",
  h2: T("Industries we work with", "我们服务的行业"),
  paras: [
    T("Steel- and aluminium-heavy products are closest to CBAM. In other sectors, buyers may still ask for certificates and energy data during supplier checks. Each industry page explains what overseas buyers in that sector look for.",
      "钢铝含量高的产品与CBAM关系密切。在其他行业，买家在供应商审核中也可能要求提供证书和能耗数据。每个行业页面都介绍了该行业海外买家关注的内容。"),
  ],
  links: [
    ["/industries/battery-energy-storage/", T("Battery & Energy Storage", "电池与储能")],
    ["/industries/solar-renewable-power/", T("Solar & Renewable Power", "光伏与可再生能源")],
    ["/industries/environmental-circular-economy/", T("Environmental & Circular Economy", "环保与循环经济")],
    ["/industries/automotive-mobility-components/", T("Automotive & Mobility Components", "汽车与出行零部件")],
    ["/industries/industrial-machinery-cnc/", T("Industrial Machinery & CNC", "工业机械与数控")],
    ["/industries/precision-manufacturing-components/", T("Precision Manufacturing & Components", "精密制造与零部件")],
    ["/industries/construction-materials-systems/", T("Construction Materials & Systems", "建筑材料与系统")],
    ["/industries/power-grid-electrical-equipment/", T("Power Grid & Electrical Equipment", "电网与电气设备")],
    ["/industries/packaging-printing-manufacturing/", T("Packaging & Printing Manufacturing", "包装与印刷制造")],
    ["/industries/textiles-technical-fabrics/", T("Textiles & Technical Fabrics", "纺织与技术面料")],
  ],
};

/** starting price in RMB, one-time; also used by the Service JSON-LD (service_green.mjs) */
export const PRICE = 7999;
const PRICE_TXT = "¥" + PRICE.toLocaleString("en-US");

export const COST = {
  id: "pricing",
  h2: T("Green Export Marketing Pricing", "绿色出海营销价格"),
  intro: T("Hurfi Global's starting price for a Green Export Marketing project is:", "Hurfi Global 绿色出海营销项目的起步价为："),
  price: T(`From ${PRICE_TXT} per project`, `${PRICE_TXT} 起（一次性）`),
  paras: [
    T("The price depends on how many certificates and data sets you have, the number of product pages and languages, and which parts you need.",
      "价格取决于您的证书和数据的数量、产品页和语言的数量，以及您需要哪些部分。"),
    T("After a free consultation we confirm your quote in RMB, in writing, before any work starts.", "免费咨询后，我们会在开工前以人民币书面确认您的报价。"),
  ],
  cta: T("Get a Free Consultation", "获取免费咨询"),
  factorsIntro: T("A quote can cover:", "报价可包括："),
  factors: [T("Sustainability page", "可持续发展页面"), T("Certificate library", "证书库"), T("Carbon and energy data blocks", "碳与能耗数据板块"),
    T("ESG data sheet (PDF)", "ESG数据表（PDF）"), T("Request carbon data form", "碳数据申请表单"), T("Green SEO pages", "绿色SEO页面")],
};

export const FAQ = {
  id: "faq",
  h2: T("Frequently asked questions", "常见问题"),
  items: [
    [T("Will this make our products meet CBAM rules?", "这能让我们的产品符合CBAM的要求吗？"),
      T("No. CBAM obligations sit with the EU importer, and the emission data it uses has to be verified under EU rules. We make your existing certificates and verified data easy for buyers to find and request. We do not verify data and do not give legal advice.",
        "不能。CBAM义务由欧盟进口商承担，其使用的排放数据须按欧盟规则经过核查。我们做的是让买家容易找到、容易申请您已有的证书和经核查的数据。我们不核查数据，也不提供法律意见。")],
    [T("How much does Green Export Marketing cost?", "绿色出海营销多少钱？"),
      T(`Projects start from ${PRICE_TXT}, one-time. The final price depends on the number of certificates, data sets, product pages and languages, and we confirm it in writing before any work starts. The EU Buyer Green Check is free.`,
        `项目起步价为 ${PRICE_TXT}（一次性）。实际价格取决于证书、数据、产品页和语言的数量，我们会在开工前书面确认。欧盟买家绿色检查免费。`)],
    [T("Do you calculate our carbon footprint?", "你们会帮我们核算碳足迹吗？"),
      T("No. We work with data that you or your verifier provide, such as a product carbon footprint report or a verification statement. If you do not have this data yet, we tell you which documents your buyers ask for, and you choose who produces them.",
        "不会。我们使用您或您的核查机构提供的数据，例如产品碳足迹报告或核查声明。如果您还没有这些数据，我们会告诉您买家在要哪些文件，由您选择请谁来出具。")],
    [T("Do you need our certificates?", "需要我们提供证书吗？"),
      T("Yes. We publish only what a document supports: the certificate or report, its number, the issuing body, the scope and the validity date. Expired certificates are left off the page.",
        "需要。我们只发布有文件支持的内容：证书或报告本身、编号、颁发机构、覆盖范围和有效期。过期的证书不会放上页面。")],
    [T("Which buyers ask for this?", "哪些买家会要这些？"),
      T("EU importers of CBAM goods need emission data from their suppliers for their declarations. Other buyers may ask for ISO 14001 or energy data during supplier checks. The free EU Buyer Green Check shows what your buyers can find on your website today.",
        "进口CBAM商品的欧盟进口商，需要供应商的排放数据来完成申报。其他买家在供应商审核中也可能要求ISO 14001或能耗数据。免费的欧盟买家绿色检查，可以让您看到买家目前在您网站上能找到什么。")],
    [T("Which industries is this for?", "适合哪些行业？"),
      T("Steel and aluminium products, and the downstream products the European Commission has proposed adding, are closest to CBAM. We also work with battery, solar, machinery, components, construction materials, electrical equipment, packaging and textile exporters; see the industry links above.",
        "钢铝产品，以及欧盟委员会提议纳入的下游产品，与CBAM关系密切。我们也服务电池、光伏、机械、零部件、建材、电气设备、包装和纺织等行业的出口企业，详见上方的行业链接。")],
    [T("How long does it take?", "需要多长时间？"),
      T("It depends on how many documents you have and how quickly they are ready. We agree a timeline in writing after the audit.",
        "取决于您的文件数量以及准备的进度。评估完成后，我们会以书面形式确认时间安排。")],
    [T("Can you write that our products are green or eco-friendly?", "可以写我们的产品是“绿色”“环保”的吗？"),
      T("Not as a general claim. EU rules in force since 27 September 2026 ban generic environmental claims in consumer marketing without recognised proof, and China's Advertising Law bans misleading claims and unverifiable data. We write specific, sourced statements instead, such as the standard you are certified to and its scope.",
        "不能作为笼统的宣称。自2026年9月27日起施行的欧盟规则，禁止在面向消费者的营销中使用没有公认证明的笼统环境宣称；中国《广告法》也禁止引人误解的内容和无法验证的数据。我们改写成具体、有来源的表述，例如您通过认证的标准及其覆盖范围。")],
    [T("What is the Free EU Buyer Green Check?", "什么是免费欧盟买家绿色检查？"),
      T("A short written review of your website from an EU buyer's point of view: whether your certificates are on the site, whether buyers can request carbon data, and whether any claim on the site is risky. It is not a CBAM assessment, a verification or legal advice.",
        "从欧盟买家的角度，对您的网站做一次简短的书面检查：证书是否在网站上、买家能否申请碳数据、网站上是否有存在风险的说法。它不是CBAM评估，不是核查，也不是法律意见。")],
  ],
};

export const OFFER = {
  id: "green-check",
  h2: T("Free EU Buyer Green Check", "免费欧盟买家绿色检查"),
  paras: [T("Send us your website address in the form below. We look at your site the way an EU buyer would and reply in writing on three points:",
    "请在下方表单中留下您的网址。我们会以欧盟买家的视角查看您的网站，并就以下三点给您书面回复：")],
  list: [
    T("Are your environmental certificates on the site, with number, issuer, scope and validity?", "您的环境类证书是否在网站上，并写明编号、颁发机构、范围和有效期？"),
    T("Can a buyer request carbon or energy data, and does the request reach the right person?", "买家能否申请碳数据或能耗数据，请求能否送到对的人手里？"),
    T("Is any claim on the site, such as “green” or “eco”, risky without proof?", "网站上是否有“绿色”“环保”之类缺少证明、存在风险的说法？"),
  ],
  cta: T("Request the free check", "申请免费检查"),
  note: T("Free and without obligation. This is a marketing review, not a CBAM assessment, a verification or legal advice.",
    "免费，且无任何义务。这是营销层面的检查，不是CBAM评估，不是核查，也不是法律意见。"),
};

export const FINAL = {
  id: "start",
  h2: T("Ready to show EU buyers your proof?", "准备好向欧盟买家展示您的证明了吗？"),
  paras: [
    T("If you already hold certificates or verified data, your buyers should be able to find them on your website.", "如果您已经有证书或经核查的数据，就应该让买家在您的网站上找得到。"),
    T("Book a free consultation, or start with the free EU Buyer Green Check.", "预约免费咨询，或先申请免费的欧盟买家绿色检查。"),
  ],
  cta: T("Book Your Free Consultation", "预约免费咨询"),
  phoneLabel: T("China Phone:", "中国电话："),
  emailLabel: T("Email:", "邮箱："),
};

export const RELATED = {
  id: "related",
  h2: T("Guides, industries and related services", "相关指南、行业与服务"),
  guidesTitle: T("Guides on green export marketing", "绿色出海营销指南"),
  guides: [
    ["/insights/cbam-for-chinese-exporters/", T("CBAM for Chinese exporters: what EU buyers will ask suppliers for in 2027", "CBAM与中国出口企业：2027年欧盟买家会向供应商要什么")],
    ["/insights/sustainability-page-for-manufacturers/", T("How to build a sustainability page overseas buyers trust", "如何搭建海外买家信得过的可持续发展页面")],
    ["/insights/green-claims-for-exporters/", T("Green claims: what Chinese exporters can and can't say on their website", "绿色宣称：中国出口企业在网站上能说什么、不能说什么")],
    ["/insights/certifications-page-for-export-websites/", T("The certifications page: how exporters should present certificates to overseas buyers", "认证页面：出口企业应如何向海外买家展示证书")],
  ],
  industriesTitle: T("Industries", "行业"),
  industries: [
    ["/industries/battery-energy-storage/", T("Battery & Energy Storage", "电池与储能")],
    ["/industries/solar-renewable-power/", T("Solar & Renewable Power", "光伏与可再生能源")],
    ["/industries/industrial-machinery-cnc/", T("Industrial Machinery & CNC", "工业机械与数控")],
    ["/industries/construction-materials-systems/", T("Construction Materials & Systems", "建筑材料与系统")],
    ["/industries/", T("All industries", "全部行业")],
  ],
  servicesTitle: T("Other services", "其他服务"),
  services: [
    ["/services/website-development/", T("Website Development", "网站建设"), T("Professional B2B websites that help Chinese manufacturers and suppliers showcase products, capabilities, and build buyer trust.", "专业的B2B网站，帮中国制造商和供应商展示产品和能力，赢得买家信任。")],
    ["/services/seo/", T("SEO", "SEO"), T("B2B SEO, AEO and GEO that help overseas buyers find Chinese manufacturers on Google and in AI search.", "B2B外贸SEO、AEO与GEO，帮助海外买家在谷歌和AI搜索中找到中国制造企业。")],
    ["/services/digital-marketing/", T("Digital Marketing", "数字营销"), T("Campaigns that help Chinese B2B companies build awareness, attract buyers, and create real business opportunities.", "帮中国B2B企业提升知名度、吸引买家、带来真实商机的推广。")],
    ["/services/social-media-management/", T("Social Media Management", "社交媒体运营"), T("Strategic social presence for Chinese manufacturers, suppliers, and B2B brands — content that builds trust and visibility.", "为中国制造商、供应商和B2B品牌做有策略的社媒运营，用内容建立信任、提升曝光。")],
  ],
  allServices: T("All services", "全部服务"),
};
