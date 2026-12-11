import { site } from './site';
import { brands, osList } from './brands';
import { thirdClients } from './content';

/** 正式页面清单（sitemap 与站内搜索共用）。lastmod 为真实内容修改日期，修改页面内容时同步更新此处。 */
export interface PageEntry { path: string; title: string; lastmod: string; keywords?: string }
const d = site.contentDate;

export const staticPages: PageEntry[] = [
  { path: '/', title: '机场客户端', lastmod: d, keywords: '首页 机场客户端 导航' },
  { path: '/recommend/', title: '机场推荐', lastmod: d, keywords: '推荐 品牌对比' },
  { path: '/stable/', title: '稳定机场推荐', lastmod: d, keywords: '稳定 检测记录' },
  { path: '/clients/', title: '客户端目录', lastmod: d, keywords: '客户端 分类' },
  { path: '/official-clients/', title: '机场专属客户端目录', lastmod: d, keywords: '专属客户端 官方客户端 筛选' },
  { path: '/download/', title: '机场客户端下载', lastmod: d, keywords: '下载 来源 安装包 官网' },
  ...osList.map((o) => ({ path: `/download/${o.key}/`, title: `${o.name}机场客户端`, lastmod: d, keywords: `${o.name} 系统 下载` })),
  ...Object.entries(thirdClients).map(([k, v]) => ({ path: `/clients/${k}/`, title: v.h1, lastmod: d, keywords: `${v.name} 第三方客户端 ${k === 'shadowrocket' ? '小火箭' : ''}` })),
  { path: '/subscription/', title: '第三方导入', lastmod: d, keywords: '订阅链接 第三方 导入 Clash 小火箭' },
  { path: '/subscription/policy/', title: '机场订阅权限政策数据库', lastmod: d, keywords: '订阅 政策 申请条件' },
  { path: '/status/', title: '机场服务器状态核查中心', lastmod: d, keywords: '服务器 状态 在线' },
  { path: '/status/nodes/', title: '机场节点在线状态记录', lastmod: d, keywords: '节点 在线 超时' },
  { path: '/compatibility/', title: '机场客户端兼容性', lastmod: d, keywords: '兼容性 系统 设备 路由器' },
  { path: '/brands/', title: '机场品牌目录', lastmod: d, keywords: '品牌 目录' },
  { path: '/pricing/', title: '机场套餐价格与客户端权限对比', lastmod: d, keywords: '价格 套餐 月付 年付' },
  { path: '/speedtest/', title: '机场节点测速研究中心', lastmod: d, keywords: '测速 延迟 速度' },
  { path: '/verification/', title: '资料核实中心', lastmod: d, keywords: '核实 来源' },
  { path: '/support/', title: '机场品牌客服咨询信息', lastmod: d, keywords: '客服 退款 工单 付款' },
  { path: '/faq/', title: '机场客户端常见问题', lastmod: d, keywords: 'FAQ 问答' },
  { path: '/articles/', title: '机场客户端原创文章', lastmod: d, keywords: '文章' },
  { path: '/news/', title: '客户端资讯', lastmod: d, keywords: '资讯 公告 政策变更' },
  { path: '/updates/', title: '更新日志', lastmod: d },
  { path: '/about/', title: '关于本站', lastmod: d },
  { path: '/sources/', title: '资料来源', lastmod: d },
  { path: '/corrections/', title: '更正记录', lastmod: d },
  { path: '/affiliate-disclosure/', title: '商业合作披露', lastmod: d, keywords: '推广 佣金' },
  { path: '/contact/', title: '联系本站', lastmod: d },
  { path: '/privacy/', title: '隐私说明', lastmod: d },
];

export const brandPages: PageEntry[] = brands.map((b) => ({
  path: `/brands/${b.slug}/`, title: `${b.display}客户端与品牌资料`, lastmod: d,
  keywords: [b.nameZh, b.alias, b.nameEn, b.slug, b.positioning, b.client['支持系统'], b.coupon['优惠码'] ? '优惠码' : ''].filter(Boolean).join(' '),
}));
