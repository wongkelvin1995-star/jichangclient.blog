import { readFileSync, writeFileSync } from 'node:fs';
const [, , jsonPath, outPath] = process.argv;
const raw = JSON.parse(readFileSync(jsonPath, 'utf8'));
const brands = Array.isArray(raw) ? raw : raw.brands;
const check = async (b) => {
  const u = new URL(b.affUrl); const url = u.origin + '/';
  const t0 = Date.now();
  try {
    const r = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(20000), headers: { 'User-Agent': 'Mozilla/5.0 (compatible; site-reachability-check)' } });
    await r.arrayBuffer().catch(() => {});
    return { slug: b.slug, host: u.host, ok: r.status >= 200 && r.status < 400, http: r.status, ms: Date.now() - t0, finalHost: new URL(r.url).host };
  } catch (e) {
    return { slug: b.slug, host: u.host, ok: false, http: 0, ms: Date.now() - t0, error: String(e.cause?.code || e.name || e.message) };
  }
};
const results = await Promise.all(brands.map(check));
const out = { checkedAt: new Date().toISOString(), method: 'HTTP GET 官网首页（跟随跳转），单次请求，20 秒超时', results };
writeFileSync(outPath, JSON.stringify(out, null, 1));
for (const r of results) console.log(r.slug, r.ok ? 'OK' : 'FAIL', r.http, r.ms + 'ms', r.finalHost || r.error);
