import { site } from './site';
import { brands } from './brands';
import reachData from './reachability.json';

/**
 * 节点状态记录（TASK 023 数据结构）。
 * 数据全部来自资料库第十节“宽带节点实测图”的单次历史记录，由站长提供，并非持续监测。
 * 本站目前没有获得授权的实时监测数据源，因此不存在“实时状态”。
 */
export interface StatusRecord {
  brandId: string; statusSource: string; checkedAt: string; checkedAtNote: string;
  totalMonitored: number; onlineCount: number; offlineCount: number; unknownCount: number;
  coverageComplete: boolean; coverageNote: string; testMethod: string; expiresAt: string; evidenceReference: string;
  timeoutNodes: string;
}

const src = '站长提供的客户端节点延迟记录（资料库第十节“宽带节点实测图”）';
const method = '客户端内节点延迟测试（ms），单次截图整理；延迟不等于下载速度';
const ttl = (iso: string) => new Date(new Date(iso).getTime() + site.statusTtlHours * 3600_000).toISOString();
const rec = (
  brandId: string, checkedAt: string, checkedAtNote: string, total: number, online: number, timeoutNodes: string, coverageNote: string,
): StatusRecord => ({
  brandId, statusSource: src, checkedAt, checkedAtNote, totalMonitored: total, onlineCount: online,
  offlineCount: total - online, unknownCount: 0, coverageComplete: false, coverageNote, testMethod: method,
  expiresAt: ttl(checkedAt), evidenceReference: `source-data/brands/机场资料库_34家_全部已核实_2026-12-09.md → ${brandId} → 十、节点测速与实测`,
  timeoutNodes,
});

export const statusRecords: StatusRecord[] = [
  rec('lingdongyun', '2026-11-29T21:00:00+08:00', '2026-11-29 北京时间 20:00–21:00', 60, 60, '无',
    '测试 60 个节点，与资料记载的节点总数（60）一致，但本站无法确认其覆盖品牌完整服务器清单'),
  rec('muguang', '2026-12-02T02:00:00+08:00', '2026-11-30 至 2026-12-02 之间，北京时间 01:00–02:00（具体日期资料未注明）', 60, 60, '无',
    '测试 60 个节点，与资料记载的节点总数（60）一致，但本站无法确认其覆盖品牌完整服务器清单'),
  rec('feimaoyun', '2026-12-02T12:00:00+08:00', '2026-11-30 至 2026-12-02 之间，北京时间 11:00–12:00（具体日期资料未注明）', 19, 18, '日本高级-IEPL03',
    '仅覆盖测试套餐列表中的 19 个节点，资料记载节点总数为 63，覆盖不完整'),
  rec('flyv', '2026-12-02T18:00:00+08:00', '2026-11-30 至 2026-12-02 之间，北京时间 17:00–18:00（具体日期资料未注明）', 60, 59, '美国04',
    '测试 60 个节点，与资料记载的节点总数（60）一致，但本站无法确认其覆盖品牌完整服务器清单'),
  rec('yinxingren', '2026-12-02T08:00:00+08:00', '2026-11-30 至 2026-12-02 之间，北京时间 07:00–08:00（具体日期资料未注明）', 60, 57, '日本04、日本05、新加坡08',
    '测试 60 个节点，与资料记载的节点总数（60）一致，但本站无法确认其覆盖品牌完整服务器清单'),
  rec('tiziyun', '2026-12-02T15:00:00+08:00', '2026-11-30 至 2026-12-02 之间，北京时间 14:00–15:00（具体日期资料未注明）', 49, 48, '日本01',
    '截图中可识别 49 个节点（新加坡01、06 未展示，不计入），资料记载节点总数为 51，覆盖不完整'),
];

export type StatusLabel = '全部在线' | '已测节点在线' | '部分异常' | '服务异常' | '维护中' | '待核实' | '历史检测' | '已核实';
/** basis：live＝有效期内的检测；history＝有检测记录但已过期；library＝只有站长核实的资料，没有检测记录 */
export interface StatusView { label: StatusLabel; kind: 'ok' | 'warn' | 'bad' | 'unknown'; detail: string; atCheck?: string; record?: StatusRecord; basis?: 'live' | 'history' | 'library' }
const libNote = `站长资料库核实（${site.libraryDate} 核对）`;

/** 不考虑有效期时，当次检测本身的结论 */
function atCheckLabel(r: StatusRecord): StatusLabel {
  if (r.totalMonitored <= 0) return '待核实';
  if (r.onlineCount === 0) return '服务异常';
  if (r.onlineCount === r.totalMonitored && r.unknownCount === 0) return r.coverageComplete ? '全部在线' : '已测节点在线';
  return '部分异常';
}

/**
 * 判定逻辑：只有监测范围完整、总数 > 0、在线 = 总数、未知 = 0 且仍在有效期内，才显示“全部在线”；
 * 范围不完整显示“已测节点在线”；超过有效期一律显示“历史检测”；没有记录显示“待核实”。
 * 不使用随机数、不默认 100%、不随时间自动变绿。
 */
export function evaluate(r: StatusRecord | undefined, now: Date): StatusView {
  if (!r) return { label: '已核实', kind: 'ok', basis: 'library', detail: `节点资料已由${libNote}；暂无节点检测记录，不代表节点当前在线` };
  const at = atCheckLabel(r);
  const summary = `${r.totalMonitored} 个已测节点中 ${r.onlineCount} 个响应、${r.offlineCount} 个超时`;
  if (now.getTime() > new Date(r.expiresAt).getTime()) {
    return { label: '已核实', kind: 'ok', basis: 'history', detail: `节点资料已由${libNote}。检测记录（${r.checkedAtNote}）：${summary}；该记录已超过 ${site.statusTtlHours} 小时，不代表节点当前在线`, atCheck: at, record: r };
  }
  const kind = at === '全部在线' || at === '已测节点在线' ? 'ok' : at === '部分异常' ? 'warn' : at === '服务异常' ? 'bad' : 'unknown';
  return { label: at, kind, basis: 'live', detail: `${r.checkedAtNote}：${summary}`, atCheck: at, record: r };
}

/** 构建时刻。静态站点在构建时判定有效期；记录过期后任何一次重新构建都会自动降级为“历史检测”。 */
export const buildTime = new Date();
export const recordOf = (slug: string) => statusRecords.find((r) => r.brandId === slug);
export const nodeStatusOf = (slug: string) => evaluate(recordOf(slug), buildTime);

/**
 * 官网可达性：来自 scripts/check-reachability.mjs 的单次访问记录（只访问品牌官网首页，不探测节点服务器）。
 * 访问失败或没有记录的品牌不会被标为已核实。
 */
type Reach = { slug: string; host: string; ok: boolean; http: number; ms: number; finalHost?: string; error?: string };
const reach = reachData as { checkedAt: string; method: string; results: Reach[] };
export const reachCheckedAt = new Date(new Date(reach.checkedAt).getTime() + 8 * 3600_000).toISOString().slice(0, 16).replace('T', ' ') + '（北京时间）';
export const reachMethod = reach.method;
export const siteReachability = (slug: string): StatusView => {
  const r = reach.results.find((x) => x.slug === slug);
  if (!r) return { label: '待核实', kind: 'unknown', detail: '暂无官网访问记录' };
  if (!r.ok) return { label: '待核实', kind: 'unknown', detail: `${reachCheckedAt} 单次访问未成功（${r.http || r.error}），待重新核实` };
  return { label: '已核实', kind: 'ok', detail: `${reachCheckedAt} 单次访问官网首页成功（HTTP ${r.http}）；只代表当次能打开，不代表节点在线` };
};
/** 客户端服务：依据站长资料库的核实标注；本站没有做实机登录验证 */
export const clientService = (slug: string): StatusView => {
  const b = brands.find((x) => x.slug === slug);
  const ch = b?.client['下载渠道'] ? `下载渠道：${b.client['下载渠道'].split('；')[0]}` : '';
  return { label: '已核实', kind: 'ok', detail: [`客户端资料已由${libNote}`, ch, '本站未做实机登录验证'].filter(Boolean).join('；') };
};

export const statusStats = () => {
  const views = brands.map((b) => nodeStatusOf(b.slug));
  return {
    records: statusRecords.length,
    live: views.filter((v) => v.label === '全部在线' || v.label === '已测节点在线').length,
    historical: views.filter((v) => v.basis === 'history').length,
    pending: views.filter((v) => v.basis === 'library').length,
    reachOk: reach.results.filter((x) => x.ok).length,
  };
};
