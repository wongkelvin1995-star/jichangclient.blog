// 全站自动检查（对应 TASK 038）。在 npm run build 之后运行：node scripts/check-site.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const SITE = 'https://jichangclient.blog';
const errors = [], warns = [], ok = [];
const E = (m) => errors.push(m), W = (m) => warns.push(m), OK = (m) => ok.push(m);

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const files = walk(dist);
const htmls = files.filter((f) => f.endsWith('.html'));
const toPath = (f) => '/' + path.relative(dist, f).replace(/\\/g, '/').replace(/index\.html$/, '');
const exists = (p) => { const c = decodeURI(p.split('#')[0].split('?')[0]); const f = path.join(dist, c); return fs.existsSync(f) && (fs.statSync(f).isFile() || fs.existsSync(path.join(f, 'index.html'))); };
const text = (h) => h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ');
const brands = JSON.parse(fs.readFileSync(path.join(root, 'src/data/generated/brands.json'), 'utf8')).brands;

const titles = new Map(), descs = new Map(), pages = {};
for (const f of htmls) {
  const p = toPath(f), h = fs.readFileSync(f, 'utf8'); pages[p] = h;
  const title = (h.match(/<title>([^<]*)<\/title>/) || [])[1];
  const desc = (h.match(/<meta name="description" content="([^"]*)"/) || [])[1];
  const h1 = [...h.matchAll(/<h1[\s>]/g)].length;
  const canon = (h.match(/<link rel="canonical" href="([^"]*)"/) || [])[1];
  const noindex = /name="robots" content="noindex/.test(h);
  if (!title) E(`${p} 缺少 title`); else { if (titles.has(title)) E(`重复 title：${p} 与 ${titles.get(title)}`); titles.set(title, p); if (/20\d\d/.test(title)) W(`${p} title 含年份`); }
  if (!desc) E(`${p} 缺少 description`); else { if (descs.has(desc)) E(`重复 description：${p} 与 ${descs.get(desc)}`); descs.set(desc, p); if (!noindex && (desc.length < 50 || desc.length > 160)) W(`${p} description 长度 ${desc.length}`); }
  if (h1 !== 1) E(`${p} h1 数量为 ${h1}`);
  if (!noindex && canon !== SITE + p) E(`${p} canonical 不一致：${canon}`);
  if (noindex && canon) E(`${p} noindex 页面不应有 canonical`);
  if (!/<html lang="zh-CN">/.test(h)) E(`${p} 缺少 lang`);
  if (!/og:title/.test(h)) E(`${p} 缺少 Open Graph`);
  if (p !== '/' && !noindex && !/BreadcrumbList/.test(h)) E(`${p} 缺少面包屑结构化数据`);
  // 链接
  for (const m of h.matchAll(/<a\s[^>]*href="([^"]+)"[^>]*>/g)) {
    const href = m[1], tag = m[0];
    if (href.startsWith('/')) { if (!exists(href)) E(`${p} 站内死链：${href}`); else if (!/\.[a-z0-9]+$/i.test(href.split('#')[0]) && !href.split('#')[0].split('?')[0].endsWith('/')) E(`${p} 链接缺少结尾斜杠：${href}`); }
    else if (/^https?:/.test(href)) {
      if (href.startsWith(SITE)) continue;
      const isAff = brands.some((b) => b.affUrl === href.replace(/&amp;/g, '&'));
      if (!isAff) E(`${p} 出现未登记的外部链接：${href}`);
      else if (!/rel="sponsored nofollow noopener"/.test(tag)) E(`${p} 推广链接缺少 rel=sponsored：${href}`);
      else if (/下载/.test(h.slice(m.index, m.index + tag.length + 30).replace(tag, ''))) E(`${p} 推广链接文字含“下载”`);
    } else if (!href.startsWith('#') && !href.startsWith('mailto:')) W(`${p} 非标准链接：${href}`);
  }
  // 图片
  for (const m of h.matchAll(/<img\s[^>]*>/g)) {
    const t = m[0], src = (t.match(/src="([^"]+)"/) || [])[1];
    if (!/alt="[^"]{4,}"/.test(t)) E(`${p} 图片缺少有效 alt：${src}`);
    if (!/width="\d+"/.test(t) || !/height="\d+"/.test(t)) E(`${p} 图片缺少宽高：${src}`);
    if (src && src.startsWith('/') && !exists(src)) E(`${p} 图片不存在：${src}`);
  }
  // JSON-LD
  for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { const j = JSON.parse(m[1]); const s = JSON.stringify(j); if (/"Person"|AggregateRating|"Review"|ratingValue|downloadCount/.test(s)) E(`${p} 结构化数据含禁止类型`); } catch { E(`${p} JSON-LD 无法解析`); }
  }
  const t = text(h);
  // 个人作者 / 其他站点残留 / 虚构内容特征
  for (const [re, label] of [[/凯文|小猫咪|站长亲测|笔者|小编/, '个人作者或个人口吻残留'], [/clashxiaomaomi|jichangjiedian|jichangnav|fanqiangtz|xingjiabijichang/i, '其他博客域名残留'],
    [/在线率\s*(?:为|达|：|:)?\s*\d{2,3}(\.\d+)?\s*%/, '在线率百分比'], [/用户评分|\d(\.\d)?\s*分\s*[（(]满分|下载量\s*[\d,]+/, '评分或下载量'], [/保证(排名|收录)|排名第一|首页第一/, '排名承诺']]) {
    const mm = t.match(re); if (mm) E(`${p} 检出${label}：“${mm[0]}”`);
  }
  // 凭证泄漏
  if (/\/api\/v1\/client\/subscribe|[?&]token=[A-Za-z0-9]{16,}|password\s*[:=]|sk-[A-Za-z0-9]{20,}/i.test(h)) E(`${p} 疑似凭证泄漏`);
  if (/\.astro|node_modules|C:\\\\Users|source-data\/brand-logos/.test(t) && !/evidenceReference|source-data\/brands/.test(t)) W(`${p} 可能暴露源码路径`);
}
OK(`HTML 页面 ${htmls.length} 个；title 与 description 全部唯一性检查完成`);

// 首页专项
const home = pages['/'];
const HOME_TITLE = '机场客户端 - 机场推荐、客户端测评与第三方使用指南';
const HOME_DESC = '机场客户端专注于机场推荐、客户端测评、软件下载、网络稳定性及第三方客户端使用指南，整理不同机场的套餐资料、节点测速、服务器运行状态与设备兼容信息，为读者提供实用的机场选购及客户端使用参考。';
if (!home.includes(`<title>${HOME_TITLE}</title>`)) E('首页 SEO Title 不符'); else OK('首页 SEO Title 正确');
if (!home.includes(`property="og:title" content="${HOME_TITLE}"`)) E('首页 OG Title 不符'); else OK('首页 OG Title 与 Title 一致');
if (!/<h1[^>]*>机场客户端｜机场推荐与网络客户端使用指南<\/h1>/.test(home)) E('首页 H1 不符'); else OK('首页唯一 H1 正确');
if (!/<h2[^>]*>机场推荐、客户端体验与网络服务稳定性观察<\/h2>/.test(home)) E('首页介绍 H2 不符');
else if (home.indexOf('<h2') !== home.search(/<h2[^>]*>机场推荐、客户端体验/)) E('首页介绍 H2 不是第一个 H2'); else OK('首页介绍 H2 正确且为首个 H2');
if (!home.includes(`name="description" content="${HOME_DESC}"`)) E('首页 Meta Description 不符'); else OK('首页 Meta Description 正确');
if (!home.includes(`property="og:description" content="${HOME_DESC}"`)) E('首页 OG Description 不符');
if (!/"@type":"WebSite"/.test(home) || !/"@type":"WebPage"/.test(home)) E('首页缺少 WebSite / WebPage JSON-LD'); else OK('首页 WebSite 与 WebPage JSON-LD 存在');
{ // 介绍正文：不得罗列品牌名；内部链接覆盖九类页面；正文在静态 HTML 中
  const a = home.indexOf('class="lead"'); const lead = home.slice(a, home.indexOf('</div>', a));
  for (const n of ['灵动云', '暮光加速', '微风网络', '飞猫云', '大佬云', 'FLYV', '浪网', '隐形人', '梯子云', 'Firefly', '全球云']) if (lead.includes(n)) E(`首页介绍正文仍罗列品牌名：${n}`);
  for (const h of ['/recommend/', '/official-clients/', '/download/', '/clients/', '/stable/', '/status/', '/speedtest/', '/pricing/', '/faq/']) if (!lead.includes(`href="${h}"`)) E(`首页介绍正文缺少内部链接 ${h}`);
  const hrefs = [...lead.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
  if (new Set(hrefs).size !== hrefs.length) W('首页介绍正文存在重复目标的内部链接');
  if (/<(strong|b)\b/.test(lead)) W('首页介绍正文存在加粗');
  const txt = lead.replace(/<[^>]+>/g, ''); const cnt = (k) => txt.split(k).length - 1;
  OK(`首页介绍正文：内部链接 ${hrefs.length} 个；“机场客户端”出现 ${cnt('机场客户端')} 次、“机场推荐”出现 ${cnt('机场推荐')} 次、正文约 ${txt.replace(/\s/g, '').length} 字`);
}
{ // 标题层级：不得跳级（h1→h3）
  const hs = [...home.matchAll(/<h([1-6])\b/g)].map((m) => +m[1]); let bad = 0;
  for (let i = 1; i < hs.length; i++) if (hs[i] - hs[i - 1] > 1) bad++;
  if (bad) W(`首页标题层级存在 ${bad} 处跳级`); else OK(`首页标题层级无跳级（h1×${hs.filter((x) => x === 1).length}，h2×${hs.filter((x) => x === 2).length}，h3×${hs.filter((x) => x === 3).length}）`);
}
const want = ['灵动云', '暮光加速', '微风网络', '飞猫云', '大佬云', 'FLYV', '浪网', '隐形人', '梯子云', '无忧', 'Firefly', '全球云'];
const got = brands.slice(0, 12).map((b) => b.display);
if (JSON.stringify(want) !== JSON.stringify(got)) E(`前 12 家顺序不符：${got}`); else OK('前 12 家品牌顺序正确');
const sec = home.slice(home.indexOf('id="top12"'), home.indexOf('id="compare"'));
let last = -1; for (const n of want) { const i = sec.indexOf(`</span> ${n}</a>`); if (i < last || i < 0) E(`首页前 12 家卡片顺序异常：${n}`); last = i; }
for (const b of brands.slice(0, 12)) if (!home.includes(`href="/brands/${b.slug}/"`)) E(`首页缺少品牌链接 ${b.slug}`);

// 第三方导入提示必须出现的页面
const notice = '请务必在购买套餐之前，亲自联系对应品牌的官方客服';
for (const p of ['/', '/recommend/', '/pricing/', '/subscription/', '/subscription/policy/', '/clients/', '/clients/clash/', '/clients/shadowrocket/', '/clients/nextin/', '/official-clients/', ...brands.map((b) => `/brands/${b.slug}/`)])
  if (!pages[p]?.includes(notice)) E(`${p} 缺少第三方导入统一提示`);
OK('第三方导入统一提示覆盖检查完成');
// 商业披露
for (const [p, h] of Object.entries(pages)) if (/rel="sponsored/.test(h) && !/商业合作披露：/.test(h)) E(`${p} 含推广链接但缺少披露说明`);
OK('含推广链接页面的披露检查完成');
// 状态：不得出现“全部在线”徽标（当前无有效监测）
for (const [p, h] of Object.entries(pages)) { const n = [...h.matchAll(/class="st ok"[^>]*>(全部在线|已测节点在线)</g)].length; if (n && !['/status/'].includes(p)) W(`${p} 出现 ${n} 个在线状态徽标，请确认记录仍在有效期内`); }

// sitemap / robots
const sm = fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8');
const locs = [...sm.matchAll(/<loc>(.+?)<\/loc>/g)].map((m) => m[1]);
const indexable = Object.entries(pages).filter(([, h]) => !/content="noindex/.test(h)).map(([p]) => SITE + p);
for (const u of locs) if (!indexable.includes(u)) E(`sitemap 收录了不可索引或不存在的 URL：${u}`);
for (const u of indexable) if (!locs.includes(u)) E(`可索引页面未进入 sitemap：${u}`);
if (new Set(locs).size !== locs.length) E('sitemap 有重复 URL');
if (!/<lastmod>\d{4}-\d\d-\d\d<\/lastmod>/.test(sm)) E('sitemap 缺少 lastmod');
OK(`sitemap 收录 ${locs.length} 个 URL，与可索引页面一致`);
const robots = fs.readFileSync(path.join(dist, 'robots.txt'), 'utf8');
if (!/User-agent: \*\s+Allow: \/\s+Sitemap: https:\/\/jichangclient\.blog\/sitemap\.xml/.test(robots)) E('robots.txt 不符'); else OK('robots.txt 正确');
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'indexnow.config.json'), 'utf8'));
if (!fs.existsSync(path.join(dist, cfg.key + '.txt'))) E('IndexNow 密钥文件未输出'); else OK('IndexNow 密钥文件存在');
if (!fs.existsSync(path.join(dist, '404.html'))) E('缺少 404.html'); else OK('404.html 存在');

// 数据一致性
for (const b of brands) {
  if (b.minYearly) { const per = (b.minYearly.prices['年付'] / 12).toFixed(2); if (!pages['/pricing/'].includes(`¥${per}`)) E(`${b.display} 年付折月价 ¥${per} 未出现在价格页`); }
  if (!pages[`/brands/${b.slug}/`]) E(`缺少品牌页 ${b.slug}`);
}
OK('年付折月价计算校验完成');
const arts = Object.keys(pages).filter((p) => /^\/articles\/.+/.test(p));
for (const p of arts) { const n = (text((pages[p].match(/<article>[\s\S]*<\/article>/) || [''])[0]).match(/[\u4e00-\u9fa5]/g) || []).length; if (n < 1200) W(`${p} 正文汉字约 ${n}，低于 1200`); if (!/"@type":"Article"/.test(pages[p])) E(`${p} 缺少 Article 结构化数据`); }
OK(`原创文章 ${arts.length} 篇`);

console.log(ok.map((x) => '✓ ' + x).join('\n'));
if (warns.length) console.log('\n警告 ' + warns.length + ' 项：\n' + warns.map((x) => '! ' + x).join('\n'));
if (errors.length) { console.log('\n错误 ' + errors.length + ' 项：\n' + errors.map((x) => '✕ ' + x).join('\n')); process.exit(1); }
console.log('\n全部检查通过。');
