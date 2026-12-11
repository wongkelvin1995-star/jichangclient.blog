// 解析站长提供的品牌资料库 MD → src/data/generated/brands.json
// 只做字段提取，不补全、不推断资料库中不存在的信息。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(root, 'source-data/brands/机场资料库_34家_全部已核实_2026-12-09.md');
const OUT = path.join(root, 'src/data/generated/brands.json');
const LIBRARY_DATE = '2026-12-09';

// 中文名 → slug / LOGO 文件 / 站内展示名（展示顺序即资料库顺序，前 12 家为站长指定顺序）
const META = {
  '灵动云': { slug: 'lingdongyun', display: '灵动云' },
  '暮光加速': { slug: 'muguang', display: '暮光加速', logo: 'muguang-jiasu' },
  '微风网络': { slug: 'breezenet', display: '微风网络' },
  '飞猫云': { slug: 'feimaoyun', display: '飞猫云' },
  '大佬云': { slug: 'dalaoyun', display: '大佬云' },
  '飞V': { slug: 'flyv', display: 'FLYV', alias: '飞V' },
  '浪网': { slug: 'wavenet', display: '浪网' },
  '隐形人': { slug: 'yinxingren', display: '隐形人' },
  '梯子云': { slug: 'tiziyun', display: '梯子云' },
  '无忧连接': { slug: 'wuyou', display: '无忧', alias: '无忧连接' },
  'Firefly': { slug: 'firefly', display: 'Firefly' },
  '全球云': { slug: 'quanqiuyun', display: '全球云' },
  '唯兔云': { slug: 'weituyun', display: '唯兔云' },
  '灵猫网络': { slug: 'lingmao', display: '灵猫网络' },
  '跨界云': { slug: 'kuajie', display: '跨界云' },
  '闪跃': { slug: 'shanyue', display: '闪跃' },
  'Sogo云': { slug: 'sogoyun', display: 'Sogo云' },
  '星岛梦': { slug: 'xingdaomeng', display: '星岛梦' },
  '光速云': { slug: 'guangsuyun', display: '光速云' },
  'U1S1（有一说一）': { slug: 'u1s1', display: 'U1S1', alias: '有一说一' },
  'U1S1': { slug: 'u1s1', display: 'U1S1', alias: '有一说一' },
  '极连云': { slug: 'jilianyun', display: '极连云' },
  '光年梯': { slug: 'guangnianti', display: '光年梯' },
  '宇宙云': { slug: 'yuzhouyun', display: '宇宙云' },
  '二猫云': { slug: 'ermaoyun', display: '二猫云' },
  '一翻云': { slug: 'yifanyun', display: '一翻云' },
  '边缘节点': { slug: 'edgenova', display: '边缘节点' },
  '可信云': { slug: 'kexinyun', display: '可信云' },
  '速界': { slug: 'sujie', display: '速界' },
  '快狸': { slug: 'kuaili', display: '快狸' },
  '榴莲云': { slug: 'liulianyun', display: '榴莲云' },
  '闪电云': { slug: 'shandianyun', display: '闪电云' },
  '环球云': { slug: 'huanqiuyun', display: '环球云' },
  '神行云': { slug: 'shenxingyun', display: '神行云' },
  '云界云': { slug: 'yunjieyun', display: '云界云' },
};

const lines = fs.readFileSync(SRC, 'utf8').split(/\r?\n/);

// 顶部推广链接表
const aff = {};
for (const l of lines.slice(0, 60)) {
  const m = l.match(/^\|\s*\d+\s*\|\s*(.+?)\s*\|\s*(https?:\/\/\S+?)\s*\|/);
  if (m) aff[m[1]] = m[2];
}

// 切分品牌段
const starts = [];
lines.forEach((l, i) => {
  if (/机场测评[：:]/.test(l) && /^=+$/.test(lines[i + 1] || '')) starts.push(i);
});
const endAll = lines.findIndex((l) => l.startsWith('# 宽带节点实测图'));

const kv = (l) => {
  const m = l.match(/^([^：]{1,30})：\s*(.*)$/) || l.match(/^([^：:]{1,24})[：:]\s*(.*)$/);
  if (!m || /http|[（(]/.test(m[1]) && /^\/\//.test(m[2])) return null;
  return [m[1].trim(), m[2].trim()];
};
const SEC = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];

function parsePlanLine(l, group) {
  // 例："  拂风：100 GB/月，月付 ¥20｜季付 ¥57｜年付 ¥204"
  const m = l.trim().match(/^(.+?)[：:]\s*(.+)$/);
  if (!m) return null;
  const name = m[1].trim();
  const rest = m[2];
  const prices = {};
  for (const pm of rest.matchAll(/(月付|季付|半年付|年付|两年付|三年付)\s*¥\s*([\d.]+)/g)) prices[pm[1]] = Number(pm[2]);
  let m2;
  if (!prices['年付'] && (m2 = rest.match(/¥\s*([\d.]+)\s*\/\s*年/))) prices['年付'] = Number(m2[1]);
  if (!prices['月付'] && !prices['年付'] && (m2 = rest.match(/¥\s*([\d.]+)\s*\/\s*月/))) prices['月付'] = Number(m2[1]);
  const t = rest.match(/([\d.]+\s*(?:GB|TB|G|T))(?:\s*\/\s*月)?/i);
  const traffic = t ? t[0].replace(/\s+/g, ' ') : '';
  return { group, name, traffic, prices, raw: l.trim() };
}

function osStatus(osLine) {
  // 返回每个系统：supported / conditional / unlisted（资料未列出）
  const r = {};
  const defs = { windows: /Windows/i, macos: /macOS/i, android: /Android/i, ios: /iOS/i, linux: /Linux/i };
  for (const [k, re] of Object.entries(defs)) {
    if (!re.test(osLine)) { r[k] = { status: 'unlisted', note: '品牌资料未列出该系统' }; continue; }
    r[k] = { status: 'supported', note: '' };
  }
  // 最低版本
  const ver = { windows: /Windows\s*([\d.]+\s*及以上)/i, macos: /macOS\s*([\d.]+\s*及以上)/i, android: /Android\s*([\d.]+\s*及以上)/i, ios: /iOS\s*([\d.]+\s*及以上)/i };
  for (const [k, re] of Object.entries(ver)) {
    const m = osLine.match(re);
    if (m && r[k].status !== 'unlisted') r[k].note = `系统要求：${m[1].replace(/\s+/g, ' ')}`;
  }
  // 系统名后紧跟的括注（如 macOS（Intel 与 Apple Silicon））原样记入说明
  const paren = { windows: /Windows[^、，,（]*（([^）]+)）/i, macos: /macOS[^、，,（]*（([^）]+)）/i, android: /Android[^、，,（]*（([^）]+)）/i, linux: /Linux[^、，,（]*（([^）]+)）/i, ios: /iOS[^、，,（]*（([^）]+)）/i };
  for (const [k, re] of Object.entries(paren)) {
    const m = osLine.match(re);
    if (m && r[k].status !== 'unlisted' && !/Nextin/.test(m[1])) r[k].note = [r[k].note, `资料注明：${m[1]}`].filter(Boolean).join('；');
  }
  if (/官方客户端），iOS/.test(osLine)) for (const k of ['windows', 'macos']) if (r[k].status !== 'unlisted' && !/官方客户端/.test(r[k].note)) r[k].note = [r[k].note, '资料注明：官方客户端'].filter(Boolean).join('；');
  if (/iOS[^，,、]*（[^）]*Nextin[^）]*）/.test(osLine) || /iOS（[^）]*Nextin/.test(osLine)) {
    const cond = osLine.match(/iOS[^（]*（([^）]*Nextin[^）]*)）/);
    r.ios = { status: 'conditional', note: [r.ios.note, `iOS 需通过 Nextin 使用（资料原文：${cond ? cond[1] : 'Nextin'}）`].filter(Boolean).join('；') };
  }
  return r;
}

const brands = [];
starts.forEach((s, idx) => {
  const e = idx + 1 < starts.length ? starts[idx + 1] : endAll;
  const seg = lines.slice(s + 2, e).map((x) => x.replace(/^(\s*)- /, '$1'));
  const b = {
    order: idx + 1, heading: lines[s].trim(), summary: '', verifyNote: '', overview: {}, mediaExtra: [], steps: [], sourceLine: s + 1,
    intro: '', basic: {}, network: {}, networkExtra: [], plans: [], planNotes: [], trafficRules: [],
    client: {}, clientExtra: [], media: {}, coupon: {}, support: {}, supportExtra: [], tests: [],
  };
  let sec = null, group = '', curTest = null, subKey = null, ovKey = null;
  for (let i = 0; i < seg.length; i++) {
    const l = seg[i];
    const hm = l.match(/^([一二三四五六七八九十]+)、(.+)$/);
    if (hm && /^-+$/.test(seg[i + 1] || '')) { sec = SEC.indexOf(hm[1]) + 1; curTest = null; subKey = null; continue; }
    if (/^[-=]+$/.test(l) || !l.trim()) continue;
    if (sec === null) {
      // 品牌概述：取第一段不含【】标题、长度足够的文字
      const om = l.match(/^【(.+?)】\s*$/);
      if (om) { ovKey = om[1]; continue; }
      if (/^资料核实[：:]/.test(l)) { b.verifyNote = l.trim(); continue; }
      if (ovKey && l.length > 20) { b.overview[ovKey] = l.trim(); ovKey = null; continue; }
      if (!b.summary && l.length > 40) b.summary = l.trim();
      continue;
    }
    const p = kv(l);
    if (sec === 1) { if (p && !/^\d/.test(p[0]) && !/^[①-⑧]/.test(p[0]) && !b.basic[p[0]]) b.basic[p[0]] = p[1]; }
    else if (sec === 2) {
      if (/^\s{2,}/.test(l) && subKey) { b.network[subKey] = (b.network[subKey] ? b.network[subKey] + '；' : '') + l.trim(); }
      else if (p) { b.network[p[0]] = p[1]; subKey = p[1] ? null : p[0]; }
      else b.networkExtra.push(l.trim());
    } else if (sec === 3) {
      if (/^\s{2,}/.test(l)) {
        const pl = parsePlanLine(l, group);
        if (pl && (Object.keys(pl.prices).length || /¥/.test(l))) b.plans.push(pl); else b.planNotes.push(`${group}：${l.trim()}`);
      } else if (p && !p[1]) group = p[0];
      else b.planNotes.push(l.trim());
    } else if (sec === 4) b.trafficRules.push(l.trim());
    else if (sec === 5) { if (p) b.client[p[0]] = p[1]; else b.clientExtra.push(l.trim()); }
    else if (sec === 6) { if (p) b.media[p[0]] = p[1]; else b.mediaExtra.push(l.trim()); }
    else if (sec === 9) { b.steps.push(l.trim().replace(/^\d+\.\s*/, '')); }
    else if (sec === 7) { if (p) b.coupon[p[0]] = p[1]; }
    else if (sec === 8) { if (p) b.support[p[0]] = p[1]; else b.supportExtra.push(l.trim()); }
    else if (sec === 10) {
      const tm = l.match(/^【(.+?)】\s*(.*)$/);
      if (tm) { curTest = { type: tm[1], when: tm[2].trim(), lines: [] }; b.tests.push(curTest); }
      else if (curTest) curTest.lines.push(l.replace(/\s+$/, ''));
    }
  }
  b.intro = b.overview['品牌概述'] || b.summary.replace(/本页整理[^。]*。/, '').trim();
  const zh = b.basic['中文名'];
  const meta = META[zh];
  if (!meta) throw new Error(`未登记的品牌：${zh}（第 ${s + 1} 行）`);
  b.nameZh = zh; b.slug = meta.slug; b.display = meta.display; b.alias = meta.alias || '';
  b.nameEn = b.basic['英文名'] || b.basic['英文品牌'] || '';
  b.logo = `${meta.logo || meta.slug}.webp`;
  if (!fs.existsSync(path.join(root, 'source-data/brand-logos', b.logo))) b.logo = '';
  b.affUrl = b.basic['推广链接'] || aff[zh] || '';
  if (!/^https:\/\//.test(b.affUrl)) throw new Error(`品牌 ${zh} 缺少推广链接`);
  b.positioning = b.basic['品牌定位'] || '';
  b.founded = b.basic['成立时间'] || ((b.overview['品牌概述'] || '').match(/成立于\s*(\d{4}\s*年(?:\s*\d{1,2}\s*月)?)/) || [])[1] || '';
  const nodeLine = b.network['节点地区'] || '';
  const nm = nodeLine.match(/共\s*([\d+]+)\s*个节点/) || nodeLine.match(/([\d+]+)\s*个节点/);
  b.nodeTotal = nm ? nm[1] : '';
  b.os = osStatus(b.client['支持系统'] || '');
  // 站长指定：iOS 通过 Nextin 使用的品牌，状态统一显示为“品牌方明确支持”，使用方式仍保留在说明里
  if (b.os.ios.status === 'conditional') {
    b.os.ios.status = 'supported';
    b.os.ios.note = b.os.ios.note.replace('iOS 需通过 Nextin 使用', '通过 Nextin 使用');
  }
  // 站长确认（2026-12-11）：以下品牌支持 Linux。资料库“支持系统”字段未列出，来源标注为站长确认
  const LINUX_CONFIRMED = ['lingdongyun', 'muguang', 'breezenet', 'feimaoyun', 'flyv', 'wavenet', 'tiziyun', 'wuyou', 'firefly', 'quanqiuyun'];
  if (LINUX_CONFIRMED.includes(b.slug) && b.os.linux.status === 'unlisted') {
    b.os.linux = { status: 'supported', note: '站长确认支持（2026-12-11）；资料库“支持系统”字段未列出 Linux' };
  }
  b.osFieldMissing = !b.client['支持系统'];
  if (b.osFieldMissing) for (const k of Object.keys(b.os)) b.os[k].note = '该品牌的资料未填写“支持系统”字段';
  b.otherDevices = (b.client['支持系统'] || '').match(/路由器|软路由/) ? (b.client['支持系统'].match(/主流软路由|路由器/) || [''])[0]
    : /路由器/.test(b.client['设备数'] || '') ? '路由器（见“设备数”字段）' : '';
  // 最低价（仅统计周期明确的月付 / 年付）
  const monthly = b.plans.filter((x) => x.prices['月付'] && /周期|套餐|订阅|月付/.test(x.group || '周期') && !/定制|独享|专线节点|限时/.test(x.name + x.group));
  const yearly = b.plans.filter((x) => x.prices['年付'] && !/定制|独享/.test(x.name + x.group));
  const min = (arr, k) => arr.reduce((a, x) => (!a || x.prices[k] < a.prices[k] ? x : a), null);
  b.minMonthly = min(monthly, '月付');
  b.minYearly = min(yearly, '年付');
  b.libraryDate = LIBRARY_DATE;
  brands.push(b);
});

if (brands.length !== 34) throw new Error(`应解析 34 家品牌，实际 ${brands.length}`);
if (new Set(brands.map((b) => b.slug)).size !== brands.length) throw new Error('品牌 slug 重复');
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify({ libraryDate: LIBRARY_DATE, sourceFile: path.basename(SRC), brands }, null, 1));
console.log(`[build-data] ${brands.length} 家品牌 → ${path.relative(root, OUT)}`);
if (process.argv.includes('--summary')) {
  for (const b of brands) {
    console.log(`\n## ${b.order} ${b.display} | 节点 ${b.nodeTotal} | 月付最低 ${b.minMonthly ? b.minMonthly.name + ' ¥' + b.minMonthly.prices['月付'] + ' ' + b.minMonthly.traffic : '-'} | 年付最低 ${b.minYearly ? b.minYearly.name + ' ¥' + b.minYearly.prices['年付'] + ' ' + b.minYearly.traffic : '-'}`);
    console.log('  OS:', Object.entries(b.os).map(([k, v]) => `${k}=${v.status}`).join(' '), b.otherDevices);
    console.log('  plans:', b.plans.map((p) => `[${p.group}]${p.name}/${p.traffic}/${JSON.stringify(p.prices)}`).join(' ; '));
    if (b.planNotes.length) console.log('  planNotes:', b.planNotes.join(' || '));
    console.log('  tests:', b.tests.map((t) => `${t.type}@${t.when}(${t.lines.length})`).join(' ; '));
    console.log('  intro:', b.intro.slice(0, 60));
  }
}
