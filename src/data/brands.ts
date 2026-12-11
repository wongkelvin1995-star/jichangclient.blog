import raw from './generated/brands.json';
import images from './generated/images.json';

export type OsKey = 'windows' | 'macos' | 'android' | 'ios' | 'linux';
export interface Plan { group: string; name: string; traffic: string; prices: Record<string, number>; raw: string }
export interface TestBlock { type: string; when: string; lines: string[] }
export interface Brand {
  order: number; slug: string; display: string; alias: string; nameZh: string; nameEn: string; heading: string;
  sourceLine: number; intro: string; positioning: string; founded: string; affUrl: string; logo: string;
  basic: Record<string, string>; network: Record<string, string>; networkExtra: string[];
  plans: Plan[]; planNotes: string[]; trafficRules: string[];
  client: Record<string, string>; clientExtra: string[]; media: Record<string, string>;
  coupon: Record<string, string>; support: Record<string, string>; supportExtra: string[];
  tests: TestBlock[]; nodeTotal: string; os: Record<OsKey, { status: string; note: string }>; otherDevices: string;
  minMonthly: Plan | null; minYearly: Plan | null; libraryDate: string;
  /** 品牌段首的概括段、资料核实说明行、【品牌概述】等分节文字、第六节非键值行、第九节购买流程 */
  summary: string; verifyNote: string; overview: Record<string, string>; mediaExtra: string[]; steps: string[];
  /** 该品牌的资料没有“支持系统”字段 */
  osFieldMissing: boolean;
}
/** iOS 端通过 Nextin 使用的品牌 / 资料列出 Linux 的品牌 / 未填写支持系统字段的品牌 */
export const nextinBrands = () => brands.filter((b) => /Nextin/.test(b.os.ios.note));
export const linuxBrands = () => brands.filter((b) => b.os.linux.status === 'supported');
export const osMissingBrands = () => brands.filter((b) => b.osFieldMissing);
/** 卡片上的资料数字：只取资料库里实际有记载的项，没有记录的项不返回（不补 0、不估算）。 */
export function cardStats(b: Brand): { k: string; v: string; href?: string }[] {
  const out: { k: string; v: string; href?: string }[] = [];
  const n = parseInt(b.nodeTotal, 10);
  if (n > 0) out.push({ k: '节点数（资料）', v: `${n} 个` });
  if (b.plans.length > 0) out.push({ k: '套餐数（资料）', v: `${b.plans.length} 档` });
  const img = b.tests.find((t) => t.type === '宽带节点实测图');
  const m = img && img.lines.join(' ').match(/(\d+) 个节点延迟实测图.*?(全部节点有响应|(\d+) 个节点有响应)，平均延迟 ([\d.]+) ms/);
  if (m) out.push({ k: '历史延迟记录', v: `平均 ${m[4]} ms（${m[3] || m[1]}/${m[1]} 响应）`, href: `/speedtest/#${b.slug}` });
  const real = b.tests.filter((t) => !/待补充/.test(t.lines.join(''))).length;
  if (real > 0) out.push({ k: '测试记录', v: `${real} 条`, href: `/brands/${b.slug}/#tests` });
  return out;
}

/**
 * 各操作系统的品牌支持统计（构建时从品牌数据计算，不写死）。口径：
 * declared＝支持状态为“品牌方明确支持”的品牌总数（＝library + nextin + owner）；
 * library＝资料库“支持系统”字段直接列出；nextin＝iOS 通过第三方客户端 Nextin 使用；
 * owner＝资料库字段未列出、由站长确认支持；verified＝本站实机安装验证（目前为 0）；
 * unlisted＝资料没有列出该系统；missing＝资料未填写“支持系统”字段。
 */
export function osStats(key: OsKey) {
  const sup = brands.filter((b) => b.os[key].status === 'supported');
  const nextin = sup.filter((b) => /Nextin/.test(b.os[key].note)).length;
  const owner = sup.filter((b) => /站长确认/.test(b.os[key].note)).length;
  const missing = brands.filter((b) => b.osFieldMissing).length;
  return {
    total: brands.length, declared: sup.length, library: sup.length - nextin - owner, nextin, owner, verified: 0,
    unlisted: brands.length - sup.length - missing, missing, pct: Math.round((sup.length / brands.length) * 100),
  };
}

export const names = (list: Brand[]) => list.map((b) => b.display).join('、');

export const libraryDate: string = raw.libraryDate;
export const sourceFile: string = raw.sourceFile;
export const brands = raw.brands as unknown as Brand[];
/** 站长指定的前 12 家推荐展示顺序（非统一性能测试排名） */
export const top12 = brands.slice(0, 12);
export const others = brands.slice(12);
export const bySlug = (slug: string) => brands.find((b) => b.slug === slug)!;

export const osList: { key: OsKey; name: string }[] = [
  { key: 'windows', name: 'Windows' }, { key: 'macos', name: 'macOS' }, { key: 'android', name: 'Android' },
  { key: 'ios', name: 'iOS' }, { key: 'linux', name: 'Linux' },
];

/** 客户端支持状态 → 展示文字与颜色类别（TASK 017 状态分类） */
export const osStatusMeta: Record<string, { label: string; kind: 'ok' | 'warn' | 'unknown' }> = {
  supported: { label: '品牌方明确支持', kind: 'ok' },
  conditional: { label: '存在使用条件', kind: 'warn' },
  unlisted: { label: '待核实', kind: 'unknown' },
};

export const logoOf = (b: Brand) => (images.logos as Record<string, { file: string; width: number; height: number }>)[b.slug];
export const speedImageOf = (slug: string) =>
  (images.speedtests as Record<string, { file: string; width: number; height: number; source: string }>)[slug];

export const fullName = (b: Brand) => (b.alias ? `${b.display}（${b.alias}）` : b.display);
export const yuan = (n?: number) => (n == null ? '暂无资料' : `¥${Number.isInteger(n) ? n : n.toFixed(2).replace(/0$/, '')}`);
/** 年付折合月价 = 年付总价 ÷ 12 */
export const perMonth = (yearly?: number) => (yearly == null ? '暂无资料' : `¥${(yearly / 12).toFixed(2)}`);

/** 第三方导入政策（逐品牌读取资料库第五节字段，不跨品牌复制条件） */
export interface SubPolicy {
  supports: string; defaultLink: string; needApply: string; planLimit: string; needSupport: string;
  clients: string; access: string; source: string; verifiedAt: string; kind: 'A' | 'B';
}
export function subPolicy(b: Brand): SubPolicy {
  const access = b.client['订阅链接获取'] || '暂无资料';
  const hidden = /不在用户中心直接显示/.test(access);
  // 资料原文写明“所有套餐都可联系客服获取”的品牌（逐品牌读取，不跨品牌套用）
  const allPlans = /所有套餐都可/.test(access);
  const named = new Set<string>();
  for (const s of [b.client['第三方客户端'] || '', access, b.overview?.['产品体验'] || '']) {
    for (const m of s.matchAll(/Clash Verge|Clash|小火箭（Shadowrocket）|Shadowrocket|sing-box|Mihomo/g)) named.add(m[0].replace('小火箭（Shadowrocket）', 'Shadowrocket'));
  }
  const supported = b.client['可导入 Clash'] === '支持';
  return {
    supports: !supported ? '待核实'
      : allPlans ? '资料记载支持。条件：订阅链接不在用户中心显示，所有套餐均可联系客服获取'
      : hidden ? '资料记载支持。条件：订阅链接不在用户中心显示，需联系客服获取'
      : '资料记载支持。条件：购买套餐后联系客服开通',
    defaultLink: hidden ? '否，订阅链接不在用户中心直接显示' : '否，需购买套餐后联系客服开通',
    needApply: '是，需联系客服',
    planLimit: allPlans ? '无档位限制（资料原文：所有套餐都可联系客服获取）'
      : hidden ? '资料未列出套餐档位限制'
      : '资料未列出套餐档位限制（原文：购买套餐后联系客服即可开通）',
    needSupport: '是',
    clients: [...named].join('、') || '待核实',
    access,
    source: `机场资料库（34 家，${b.libraryDate} 版）第五节“设备与客户端”`,
    verifiedAt: b.libraryDate,
    kind: hidden ? 'A' : 'B',
  };
}

/** 品牌专属客户端条目：资料库未提供客户端的具体软件名称、版本号、图标与界面截图 */
export function clientEntry(b: Brand) {
  return {
    name: `${b.display}官方客户端`,
    nameNote: '资料库仅记载为“官方客户端”，具体软件名称待核实',
    usage: b.client['使用方式'] || '暂无资料',
    channel: b.client['下载渠道'] || '暂无资料',
    version: '待核实',
    needLogin: '是（需先注册品牌账号并登录官网用户中心）',
    icon: null as string | null,
    screenshots: [] as string[],
  };
}
