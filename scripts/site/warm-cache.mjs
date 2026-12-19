// Keep Cloudflare's edge cache of hurfi.com's HTML warm, run by .github/workflows/edge-cache.yml.
//
// Why: the Hostinger origin's firewall answers some genuine Baiduspider IPs with HTTP 403 (they have an
// AbuseIPDB score, and Hostinger cannot allowlist them on shared hosting). A Cloudflare cache rule
// (zone hurfi.com → Caching → Cache Rules) keeps HTML pages at the edge for 4 hours with Smart Tiered Cache,
// so a crawler is answered from Cloudflare and never reaches the origin, as long as the page is in the cache.
// This script requests every page in the live sitemap so the cache never runs cold.
//
//   node scripts/site/warm-cache.mjs
//
// 1. If CF_API_TOKEN is set (and PURGE=true, used after a deploy), purges the zone's
//    cache first, so the new build is what gets cached. Without them nothing is purged and a
//    changed page shows its new version at the latest 4 hours after the deploy.
// 2. Requests every URL of https://hurfi.com/sitemap.xml (Chinese and English pages) and reports the cache
//    status Cloudflare gives back. Fails only when pages answer with an error.
const SITE = "https://hurfi.com";
const UA = "hurfi-edge-cache-warmer (GitHub Actions; +https://hurfi.com/)";
const TOKEN = (process.env.CF_API_TOKEN || "").trim();
const ZONE = (process.env.CF_ZONE_ID || "66ef0350aee3291f5e157eed2a336c1b").trim(); // hurfi.com zone (not secret)
const PURGE = /^(1|true|yes)$/i.test(process.env.PURGE || "");
const CONCURRENCY = 6;

const res = await fetch(`${SITE}/sitemap.xml`, { headers: { "User-Agent": UA, "Cache-Control": "no-cache" }, signal: AbortSignal.timeout(30000) });
if (!res.ok) { console.log(`::error::sitemap.xml answered HTTP ${res.status}`); process.exit(1); }
const urls = [...new Set([...(await res.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim()).filter((u) => u.startsWith(SITE + "/")))];
console.log(`sitemap: ${urls.length} pages`);

if (PURGE) {
  if (!TOKEN) console.log("purge: CF_API_TOKEN not set, nothing purged (pages refresh within 4 hours)");
  else {
    // Purge the whole zone. Purging by URL ("files") answers success but leaves these HTML pages cached
    // (checked 2026-12-20); a zone purge is reliable. Assets are versioned (?v=), so refetching them is harmless.
    const r = await fetch(`https://api.cloudflare.com/client/v4/zones/${ZONE}/purge_cache`, {
      method: "POST", headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify({ purge_everything: true }), signal: AbortSignal.timeout(30000),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.success) console.log(`::warning::purge failed (HTTP ${r.status}: ${JSON.stringify(j.errors || []).slice(0, 200)}); warming anyway`);
    else { console.log("purge: whole zone cache purged"); await new Promise((ok) => setTimeout(ok, 5000)); }
  }
}

const tally = {}; const bad = [];
let next = 0;
async function worker() {
  while (next < urls.length) {
    const u = urls[next++];
    try {
      const r = await fetch(u, { headers: { "User-Agent": UA, Accept: "text/html" }, redirect: "manual", signal: AbortSignal.timeout(30000) });
      await r.arrayBuffer();
      const s = r.headers.get("cf-cache-status") || "none";
      tally[s] = (tally[s] || 0) + 1;
      if (r.status >= 400) bad.push(`${r.status} ${u}`);
    } catch (e) { bad.push(`error ${u} (${e.message})`); }
  }
}
await Promise.all(Array.from({ length: CONCURRENCY }, worker));
console.log(`cache status: ${Object.entries(tally).map(([k, v]) => `${k} ${v}`).join(", ")}`);
console.log(`::notice title=Edge cache warm::${urls.length} pages; ${Object.entries(tally).map(([k, v]) => `${k} ${v}`).join(", ")}${bad.length ? `; ${bad.length} errors` : ""}`);
if (bad.length) { console.log(bad.join("\n")); console.log(`::error::${bad.length} page(s) answered with an error`); process.exit(1); }
