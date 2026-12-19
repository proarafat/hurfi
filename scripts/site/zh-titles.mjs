// Baidu title rules for the Chinese pages (build.mjs applies them to <title>, og:title and twitter:title).
//
// Baidu's title guideline (百度搜索网页标题规范): core keyword first, a few modifiers, the site name
// last on inner pages, one separator style across the site; an over-optimised home page title gets
// rewritten to the company name. Our convention: "-" as the only separator, no spaces around it,
// "Hurfi Global" last, and at most 30 display characters (a Chinese character counts 1, ASCII 0.5).
//
// The zh titles still come from the dictionaries (zh-meta.json / zh-native.json / i18n.js) through
// zh_mirror.mjs; this file only normalises the separators and holds the few titles written for Baidu.

export const BRAND = "Hurfi Global";
export const MAX_WIDTH = 30;

// Titles written by hand for Baidu, by page URL.
export const ZH_TITLE = {
  "/": "Hurfi Global官网-外贸独立站建设与谷歌SEO",
  "/contact/": "联系我们-微信、电话与邮箱-Hurfi Global",
  "/insights/cbam-for-chinese-exporters/": "CBAM出口欧盟：2027年买家会向出口企业要什么-Hurfi Global",
};

/** Display width as Baidu truncates it: full-width characters 1, ASCII 0.5. */
export function titleWidth(t) {
  let w = 0;
  for (const ch of t) w += ch.charCodeAt(0) < 128 ? 0.5 : 1;
  return w;
}

/** "外贸网站｜谷歌SEO | Hurfi Global" -> "外贸网站-谷歌SEO-Hurfi Global". */
export function baiduTitle(url, title) {
  if (ZH_TITLE[url]) return ZH_TITLE[url];
  const parts = title.split(/\s*[｜|]\s*|\s+[—–-]\s+/).map((s) => s.trim()).filter(Boolean);
  const out = [];
  for (const p of parts) {
    if (p === BRAND) continue;
    // "Hurfi Global 标志、颜色与字体" (brand used as a prefix of a modifier): keep the modifier
    if (p.startsWith(BRAND + " ")) out.push(p.slice(BRAND.length).trim());
    else out.push(p);
  }
  return [...out, BRAND].join("-");
}
