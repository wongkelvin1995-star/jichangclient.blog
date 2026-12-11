export const site = {
  url: 'https://jichangclient.blog',
  name: '机场客户端',
  title: '机场客户端 - 机场推荐、客户端测评与第三方使用指南',
  homeH1: '机场客户端｜机场推荐与网络客户端使用指南',
  homeH2: '机场推荐、客户端体验与网络服务稳定性观察',
  description:
    '机场客户端专注于机场推荐、客户端测评、软件下载、网络稳定性及第三方客户端使用指南，整理不同机场的套餐资料、节点测速、服务器运行状态与设备兼容信息，为读者提供实用的机场选购及客户端使用参考。',
  maintainer: '机场客户端资料中心',
  footer: '机场客户端 · 品牌资料与客户端导航中心',
  /** 本批内容的发布 / 更新日期（真实内容修改时间，用于 sitemap lastmod） */
  publishDate: '2026-12-10',
  contentDate: '2026-12-11',
  /** 原始资料库版本日期（最近资料核对所依据的资料版本） */
  libraryDate: '2026-12-09',
  /** 历史检测记录的有效期（小时）。超过后自动标记为“历史检测” */
  statusTtlHours: 72,
};

export const mainNav = [
  { href: '/', label: '首页' },
  { href: '/recommend/', label: '机场推荐' },
  { href: '/official-clients/', label: '专属客户端' },
  { href: '/download/', label: '客户端下载' },
  { href: '/subscription/', label: '第三方导入' },
  { href: '/status/', label: '服务器状态' },
  { href: '/pricing/', label: '套餐价格' },
  { href: '/speedtest/', label: '节点测速' },
  { href: '/brands/', label: '品牌目录' },
  { href: '/articles/', label: '原创文章' },
  { href: '/faq/', label: '常见问题' },
];

export const topNav = [
  { href: '/verification/', label: '资料核实中心' },
  { href: '/sources/', label: '资料来源' },
  { href: '/affiliate-disclosure/', label: '商业合作披露' },
  { href: '/updates/', label: '更新日志' },
  { href: '/about/', label: '关于本站' },
];

export const footerNav = [
  {
    title: '客户端与下载',
    links: [
      ['/official-clients/', '品牌专属客户端'], ['/download/', '机场客户端下载'], ['/download/windows/', 'Windows'],
      ['/download/macos/', 'macOS'], ['/download/android/', 'Android'], ['/download/ios/', 'iOS'], ['/download/linux/', 'Linux'],
      ['/compatibility/', '客户端兼容性'], ['/clients/', '客户端目录'],
    ],
  },
  {
    title: '推荐与品牌',
    links: [
      ['/recommend/', '机场推荐'], ['/stable/', '稳定机场推荐'], ['/brands/', '品牌目录'], ['/pricing/', '套餐价格'],
      ['/support/', '品牌客服咨询'],
    ],
  },
  {
    title: '订阅与状态',
    links: [
      ['/subscription/', '第三方导入'], ['/subscription/policy/', '订阅权限政策'], ['/clients/clash/', 'Clash'],
      ['/clients/shadowrocket/', 'Shadowrocket'], ['/clients/nextin/', 'Nextin'], ['/status/', '服务器状态'],
      ['/status/nodes/', '节点在线状态'], ['/speedtest/', '节点测速'],
    ],
  },
  {
    title: '本站说明',
    links: [
      ['/about/', '关于本站'], ['/sources/', '资料来源'], ['/verification/', '资料核实中心'], ['/corrections/', '更正记录'],
      ['/affiliate-disclosure/', '商业合作披露'], ['/contact/', '联系本站'], ['/privacy/', '隐私说明'], ['/faq/', '常见问题'],
      ['/articles/', '原创文章'], ['/news/', '客户端资讯'], ['/updates/', '更新日志'],
    ],
  },
] as const;

/** 第三方导入统一提示（TASK 020 指定文案） */
export const thirdPartyNotice = [
  '不同机场品牌提供的客户端及订阅服务政策可能有所不同，部分机场默认提供品牌专属客户端，而第三方订阅链接可能需要满足指定套餐条件或通过客服额外申请。',
  '如您计划使用Clash、Shadowrocket小火箭、Nextin等第三方客户端，请务必在购买套餐之前，亲自联系对应品牌的官方客服，确认是否支持第三方导入、是否提供订阅链接及具体申请条件。',
  '本站提供的品牌资料及客户端信息仅作为选购参考，实际使用权限与服务政策以各机场品牌官方客服的最新回复为准。',
];
