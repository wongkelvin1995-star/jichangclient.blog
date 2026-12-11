// 生成 SEO 关键词规划：docs/SEO-KEYWORD-MAP.csv 与 docs/SEO-KEYWORD-MAP.md
// 用法：node scripts/generate-keyword-map.mjs
// 无第三方依赖。不包含搜索量、关键词难度等任何数值（没有真实数据来源）。
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = join(ROOT, 'docs');

const EXPECTED = { SSS: 4, SS: 26, S: 70, A: 150, B: 250 };
const TOTAL = 500;
const INTENTS = { I: '信息型', N: '导航型', C: '商业调查型', T: '交易型' };
const DEFAULT_PRIORITY = { SSS: 'P0', SS: 'P0', S: 'P1', A: 'P2', B: 'P3' };
const PRIORITIES = ['P0', 'P1', 'P2', 'P3'];

const C = {
  core: '机场客户端核心知识',
  rec: '机场推荐与品牌目录',
  brand: '品牌专属客户端研究',
  os: '操作系统及设备支持',
  dl: '官方软件下载来源',
  sub: '第三方导入及订阅政策',
  status: '服务器在线状态',
  speed: '稳定性与实际测速',
  price: '套餐权限与客服咨询',
  news: '客户端资讯及常见问题',
};
const CLUSTERS = Object.values(C);

// ---------- 品牌 ----------
const BRANDS = [
  ['灵动云', 'lingdongyun'], ['暮光加速', 'muguang'], ['微风网络', 'breezenet'], ['飞猫云', 'feimaoyun'],
  ['大佬云', 'dalaoyun'], ['FLYV', 'flyv'], ['浪网', 'wavenet'], ['隐形人', 'yinxingren'],
  ['梯子云', 'tiziyun'], ['无忧连接', 'wuyou'], ['Firefly', 'firefly'], ['全球云', 'quanqiuyun'],
  ['唯兔云', 'weituyun'], ['灵猫网络', 'lingmao'], ['跨界云', 'kuajie'], ['闪跃', 'shanyue'],
  ['Sogo云', 'sogoyun'], ['星岛梦', 'xingdaomeng'], ['光速云', 'guangsuyun'], ['U1S1', 'u1s1'],
];

// 品牌修饰词：[修饰, 等级, 意图, 主题分类, 资料需求]
const BRAND_MODS = [
  ['客户端', 'S', 'N', C.brand, '品牌 MD 的设备与客户端字段、专属客户端名称与支持平台'],
  ['官网', 'A', 'N', C.rec, '品牌 MD 的官网地址字段、官网可访问性核查记录'],
  ['客户端下载', 'A', 'T', C.dl, '品牌官方下载页地址、各平台安装包来源与版本记录'],
  ['怎么样', 'A', 'C', C.rec, '品牌 MD 的基础资料、套餐与客户端字段、在线状态核查记录'],
  ['优惠码', 'B', 'T', C.price, '品牌官方公布的优惠活动信息及核实日期（无则注明暂无）'],
  ['套餐价格', 'B', 'C', C.price, '品牌 MD 的套餐字段：价格、流量、周期、设备数'],
  ['支持Clash吗', 'B', 'I', C.sub, '品牌 MD 的第三方导入政策字段、订阅格式支持情况'],
  ['订阅链接', 'B', 'I', C.sub, '品牌是否提供订阅链接、获取位置与第三方导入政策字段'],
  ['iOS怎么用', 'B', 'I', C.os, '品牌 MD 的 iOS 支持字段、专属 App 或第三方客户端使用方式'],
  ['测速', 'B', 'I', C.speed, '该品牌真实节点延迟与速度记录、测试时间与环境说明'],
  ['客服', 'B', 'N', C.price, '品牌 MD 的客服渠道字段（工单、在线客服、邮箱等）'],
];

// ---------- 目标 URL 元数据 ----------
const URL_META = {
  '/': ['机场客户端 - 机场推荐、客户端测评与第三方使用指南', '机场客户端｜机场推荐与网络客户端使用指南', C.core, '全站品牌 MD 资料汇总、客户端分类说明'],
  '/recommend/': ['机场推荐 - 专属客户端、网络稳定性与机场品牌对比', '机场推荐', C.rec, '各品牌 MD 的客户端、套餐与政策字段，在线状态核查记录'],
  '/clients/': ['客户端大全 - 机场专属客户端与第三方客户端分类对比', '客户端大全：机场专属与第三方客户端', C.core, '各客户端官方项目页信息、平台支持与功能说明'],
  '/official-clients/': ['机场专属客户端 - 各机场品牌官方客户端一览与使用说明', '机场专属客户端', C.brand, '各品牌 MD 的专属客户端字段、官方下载页截图或说明'],
  '/download/': ['机场客户端下载 - 官方下载来源与各系统安装指引', '机场客户端下载', C.dl, '各客户端官方下载地址、发布页与版本信息'],
  '/download/windows/': ['Windows机场客户端下载 - 电脑版安装与官方来源核对', 'Windows机场客户端', C.os, '各客户端 Windows 版官方来源、系统要求与安装步骤实测'],
  '/download/macos/': ['macOS机场客户端下载 - Mac版安装与官方来源核对', 'macOS机场客户端', C.os, '各客户端 macOS 版官方来源、芯片架构支持与安装步骤实测'],
  '/download/android/': ['Android机场客户端下载 - 安卓版安装与官方来源核对', 'Android机场客户端', C.os, '各客户端 Android 版官方来源、APK 发布页与安装步骤实测'],
  '/download/ios/': ['iOS机场客户端下载 - iPhone与iPad可用客户端及获取方式', 'iOS机场客户端', C.os, '各客户端 App Store 上架情况、获取方式与品牌 iOS 支持字段'],
  '/download/linux/': ['Linux机场客户端下载 - 发行版支持与官方来源核对', 'Linux机场客户端', C.os, '各客户端 Linux 版官方来源、发行版与包格式支持'],
  '/clients/clash/': ['Clash机场客户端 - Clash Verge、Mihomo 订阅导入与支持品牌', 'Clash机场客户端', C.sub, 'Clash 系客户端官方项目页信息、各品牌 Clash 订阅支持字段'],
  '/clients/shadowrocket/': ['小火箭机场客户端 - Shadowrocket 订阅导入与支持品牌', '小火箭机场客户端', C.sub, 'Shadowrocket 官方上架信息、各品牌小火箭订阅支持字段'],
  '/clients/nextin/': ['Nextin客户端 - 下载来源、订阅导入与支持的机场品牌', 'Nextin客户端', C.sub, 'Nextin 官方信息与平台支持、各品牌 Nextin 支持字段'],
  '/subscription/': ['第三方导入 - 机场订阅链接获取与第三方客户端导入指南', '第三方导入与机场订阅链接', C.sub, '各品牌订阅链接提供情况、导入步骤实测记录'],
  '/subscription/policy/': ['机场订阅政策 - 各品牌第三方客户端导入政策对照', '机场订阅与第三方导入政策', C.sub, '各品牌 MD 的第三方导入政策字段、官方条款原文出处'],
  '/status/': ['机场服务器状态 - 各品牌官网与服务在线率核查', '机场服务器状态', C.status, '各品牌官网与服务可用性的真实核查记录及时间'],
  '/status/nodes/': ['机场节点在线状态 - 节点地区与在线情况记录', '机场节点在线状态', C.status, '真实节点在线记录、节点地区列表与核查时间'],
  '/stable/': ['稳定机场推荐 - 基于在线率与实测记录的稳定性对比', '稳定机场推荐', C.speed, '真实在线率记录、节点延迟与丢包记录、品牌运营时长资料'],
  '/compatibility/': ['机场客户端兼容性 - 操作系统、设备与协议支持对照表', '机场客户端兼容性', C.os, '品牌 MD 的设备与客户端字段、各客户端协议与平台支持说明'],
  '/brands/': ['机场品牌 - 机场品牌目录与专属客户端资料索引', '机场品牌目录', C.rec, '全部品牌 MD 的基础资料字段'],
  '/pricing/': ['机场套餐推荐 - 各品牌套餐价格、流量与设备权限对比', '机场套餐与价格', C.price, '各品牌 MD 的套餐字段：价格、流量、周期、设备数'],
  '/speedtest/': ['机场节点测速 - 延迟、速度与晚高峰实测记录', '机场节点测速', C.speed, '真实节点延迟与速度记录、测试时间、线路与方法说明'],
  '/verification/': ['机场资料核实 - 资料来源、核实方法与更新记录', '机场资料核实说明', C.rec, '资料来源清单、核实流程与每次更新的日期记录'],
  '/support/': ['机场客服咨询 - 各品牌客服渠道、工单与退款说明', '机场客服咨询', C.price, '各品牌 MD 的客服渠道字段、官方退款与服务条款'],
  '/faq/': ['机场客户端常见问题 - 连接、登录与配置问题解答', '机场客户端常见问题', C.news, '客户端官方文档、真实问题复现与解决步骤记录'],
  '/news/': ['机场客户端资讯 - 品牌动态、公告与政策变化', '机场客户端资讯', C.news, '品牌官方公告原文与发布时间'],
  '/updates/': ['机场客户端更新 - 客户端版本与更新日志汇总', '机场客户端更新', C.news, '各客户端官方发布页的版本号与更新日志'],
  '/articles/': ['机场客户端教程与评测文章 - 使用指南与选择建议', '机场客户端文章', C.news, '客户端实际使用截图与操作步骤记录'],
};
for (const [name, slug] of BRANDS) {
  URL_META[`/brands/${slug}/`] = [
    `${name}客户端 - 官网入口、套餐价格与第三方导入支持情况`,
    `${name}客户端与机场资料`,
    C.rec,
    `${name}品牌 MD 的全部字段（官网、客户端、套餐、政策、客服）`,
  ];
}

// ---------- 通用关键词：关键词|意图|URL|优先级(可选) ----------
const RAW = {
  SSS: `
机场推荐|C|/recommend/
客户端|I|/clients/
机场客户端|I|/
第三方导入|I|/subscription/`,
  SS: `
机场客户端下载|T|/download/
机场专属客户端|I|/official-clients/
机场客户端推荐|C|/clients/
稳定机场推荐|C|/stable/
好用的机场客户端|C|/clients/
机场软件|I|/download/
机场APP|T|/download/
机场服务器状态|I|/status/
机场节点在线状态|I|/status/nodes/
机场节点测速|I|/speedtest/
机场品牌|C|/brands/
机场排行榜|C|/recommend/
机场套餐推荐|C|/pricing/
机场价格|C|/pricing/|P1
机场订阅链接|I|/subscription/
机场第三方客户端|I|/clients/
Clash机场客户端|I|/clients/clash/
小火箭机场客户端|I|/clients/shadowrocket/
Nextin客户端|N|/clients/nextin/|P1
Windows机场客户端|T|/download/windows/
macOS机场客户端|T|/download/macos/
Android机场客户端|T|/download/android/
iOS机场客户端|T|/download/ios/
Linux机场客户端|T|/download/linux/|P1
机场客户端兼容性|I|/compatibility/|P1
机场客服咨询|I|/support/|P1`,
  S: `
机场客户端是什么|I|/
机场客户端怎么用|I|/clients/
机场客户端哪个好|C|/clients/
机场客户端官网|N|/official-clients/
机场官方客户端|I|/official-clients/
机场自研客户端|I|/official-clients/
机场客户端下载地址|T|/download/
机场客户端安装教程|I|/download/
机场客户端电脑版|T|/download/windows/
机场客户端安卓版|T|/download/android/
机场客户端苹果版|T|/download/ios/
机场客户端Mac版|T|/download/macos/
Windows机场客户端下载|T|/download/windows/
Android机场客户端下载|T|/download/android/
iOS机场客户端下载|T|/download/ios/
macOS机场客户端下载|T|/download/macos/
Clash客户端|I|/clients/clash/
Clash Verge|N|/clients/clash/
Clash客户端下载|T|/clients/clash/
Shadowrocket|N|/clients/shadowrocket/
小火箭|N|/clients/shadowrocket/
Nextin|N|/clients/nextin/
Nextin客户端下载|T|/clients/nextin/
Mihomo客户端|I|/clients/clash/
sing-box客户端|I|/clients/
机场订阅|I|/subscription/
机场订阅怎么导入|I|/subscription/
订阅链接导入|I|/subscription/
机场订阅政策|I|/subscription/policy/
机场支持第三方客户端吗|I|/subscription/policy/
机场状态|I|/status/
机场在线率|I|/status/
机场节点状态|I|/status/nodes/
机场测速|I|/speedtest/
机场速度测试|I|/speedtest/
稳定机场|C|/stable/
机场稳定性|I|/stable/
稳定的机场客户端|C|/stable/
机场品牌大全|C|/brands/
机场品牌推荐|C|/brands/
机场对比|C|/recommend/
机场哪个好|C|/recommend/
好用的机场推荐|C|/recommend/
机场套餐|C|/pricing/
机场套餐价格|C|/pricing/
机场优惠码|T|/pricing/
机场客服|N|/support/
机场客户端常见问题|I|/faq/
机场客户端更新|I|/updates/
机场客户端设备支持|I|/compatibility/`,
  A: `
机场客户端有哪些|I|/clients/
机场客户端区别|I|/clients/
机场客户端对比|C|/clients/
机场客户端入门|I|/
机场客户端导航|N|/
专属客户端和第三方客户端区别|I|/clients/
机场客户端安全吗|I|/faq/
机场客户端连不上|I|/faq/
机场客户端无法登录|I|/faq/
机场客户端评测|C|/articles/
机场专属客户端下载|T|/official-clients/
有专属客户端的机场|C|/official-clients/
自带客户端的机场|C|/official-clients/
机场专属APP|I|/official-clients/
一键连接机场客户端|C|/official-clients/
机场品牌客户端|I|/official-clients/
机场客户端官方下载|T|/download/
机场客户端最新版|T|/download/
机场客户端下载安全吗|I|/download/
机场APP下载|T|/download/
机场软件下载|T|/download/
机场客户端安装包|T|/download/
Windows 11机场客户端|T|/download/windows/
Windows 10机场客户端|T|/download/windows/
电脑机场客户端|T|/download/windows/
Mac机场客户端|T|/download/macos/
M芯片Mac机场客户端|I|/download/macos/
安卓机场客户端|T|/download/android/
安卓机场APP|T|/download/android/
机场客户端APK下载|T|/download/android/
iPhone机场客户端|T|/download/ios/
iPad机场客户端|T|/download/ios/
苹果机场APP|T|/download/ios/
iOS机场客户端需要外区ID吗|I|/download/ios/
Linux机场客户端下载|T|/download/linux/
Ubuntu机场客户端|T|/download/linux/
鸿蒙机场客户端|I|/compatibility/
机场客户端支持哪些系统|I|/compatibility/
机场客户端多设备|I|/compatibility/
路由器机场客户端|I|/compatibility/
Clash Verge Rev|N|/clients/clash/
Clash Verge下载|T|/clients/clash/
Clash Verge导入订阅|I|/clients/clash/
Clash for Windows|N|/clients/clash/
Clash Meta|I|/clients/clash/
Mihomo Party|N|/clients/clash/
Clash订阅链接|I|/clients/clash/
支持Clash的机场|C|/clients/clash/
Shadowrocket导入订阅|I|/clients/shadowrocket/
小火箭订阅链接|I|/clients/shadowrocket/
小火箭怎么用|I|/clients/shadowrocket/
支持小火箭的机场|C|/clients/shadowrocket/
Shadowrocket下载|T|/clients/shadowrocket/
Nextin怎么用|I|/clients/nextin/
Nextin导入订阅|I|/clients/nextin/
Nextin支持的机场|C|/clients/nextin/
sing-box导入订阅|I|/subscription/
sing-box订阅格式|I|/subscription/
机场订阅地址|I|/subscription/
订阅链接怎么用|I|/subscription/
第三方客户端导入订阅|I|/subscription/
机场订阅转换|I|/subscription/
订阅链接更新失败|I|/subscription/
机场不提供订阅链接|I|/subscription/policy/
机场禁止第三方客户端|I|/subscription/policy/
第三方导入政策|I|/subscription/policy/
只能用专属客户端的机场|C|/subscription/policy/
订阅链接泄露怎么办|I|/subscription/policy/
机场服务器在线率|I|/status/
机场是否跑路|I|/status/
机场官网打不开|I|/status/
机场维护公告|I|/status/
机场节点列表|I|/status/nodes/
机场节点掉线|I|/status/nodes/
机场节点地区|I|/status/nodes/
机场延迟测试|I|/speedtest/
机场晚高峰速度|I|/speedtest/
机场测速结果|I|/speedtest/
高速机场推荐|C|/stable/
长期稳定机场|C|/stable/
老牌机场推荐|C|/stable/
专线机场推荐|C|/stable/
便宜机场推荐|C|/pricing/
机场月付套餐|C|/pricing/
机场不限时流量套餐|C|/pricing/
机场套餐对比|C|/pricing/
机场试用|T|/pricing/
机场客服联系方式|N|/support/
机场退款政策|I|/support/
机场资料核实|I|/verification/`,
  B: `
机场客户端是什么意思|I|/
机场客户端和机场的关系|I|/
机场客户端原理|I|/articles/
机场客户端使用教程|I|/articles/
机场客户端新手指南|I|/articles/
机场客户端选择建议|C|/articles/
机场客户端资讯|I|/news/
机场行业动态|I|/news/
机场停运公告|I|/news/
机场客户端更新日志|I|/updates/
机场客户端版本更新|I|/updates/
Clash Verge更新日志|I|/updates/
机场客户端闪退|I|/faq/
机场客户端忘记密码|I|/faq/
机场客户端连接超时|I|/faq/
机场客户端没有节点|I|/faq/
机场客户端耗电|I|/faq/
飞V客户端|N|/brands/flyv/
机场客户端分流规则|I|/faq/
机场客户端全局模式|I|/faq/
无忧机场|N|/brands/wuyou/
机场客户端TUN模式|I|/faq/
机场专属客户端有什么好处|I|/official-clients/
机场专属客户端安全吗|I|/official-clients/
机场专属客户端和Clash区别|I|/official-clients/
免配置机场客户端|C|/official-clients/
机场客户端账号登录|I|/official-clients/
不用订阅链接的机场客户端|C|/official-clients/
机场客户端下载不了|I|/download/
机场客户端旧版本下载|T|/download/
机场客户端备用下载|T|/download/
机场客户端安装失败|I|/download/
机场客户端官方来源|I|/download/
机场客户端校验签名|I|/download/
机场客户端Windows安装教程|I|/download/windows/
Windows机场客户端被杀毒拦截|I|/download/windows/
机场工单怎么提交|I|/support/
机场品牌列表|N|/brands/
Windows机场客户端便携版|T|/download/windows/
macOS机场客户端安装教程|I|/download/macos/
Mac机场客户端无法打开|I|/download/macos/
机场官网真假辨别|I|/verification/
MacBook机场客户端|T|/download/macos/
Android机场客户端安装教程|I|/download/android/
安卓机场客户端推荐|C|/download/android/
安卓电视机场客户端|I|/download/android/
安卓机场客户端分应用代理|I|/download/android/
飞V机场|N|/brands/flyv/
华为手机机场客户端|I|/download/android/
iOS机场客户端推荐|C|/download/ios/
机场品牌资料来源|I|/verification/
iOS机场客户端TestFlight|I|/download/ios/
iPhone机场APP下载|T|/download/ios/
App Store机场客户端|N|/download/ios/
苹果手机机场怎么用|I|/download/ios/
Linux机场客户端安装教程|I|/download/linux/
Debian机场客户端|T|/download/linux/
机场客服不回复|I|/support/
Linux命令行机场客户端|I|/download/linux/
Linux Clash Verge|T|/download/linux/
机场客户端同时在线设备数|I|/compatibility/
机场客户端电视盒子|I|/compatibility/
机场客户端软路由|I|/compatibility/
机场客户端协议支持|I|/compatibility/
机场客户端兼容性列表|I|/compatibility/
Apple TV机场客户端|I|/compatibility/
Clash Verge使用教程|I|/clients/clash/
Clash Verge节点超时|I|/clients/clash/
Clash配置文件|I|/clients/clash/
Clash规则模式|I|/clients/clash/
Mihomo内核|I|/clients/clash/
Mihomo订阅导入|I|/clients/clash/
Clash Verge和Mihomo Party区别|C|/clients/clash/
ClashX Meta|N|/clients/clash/
Clash Meta for Android|N|/clients/clash/
FlClash|N|/clients/clash/
Shadowrocket使用教程|I|/clients/shadowrocket/
小火箭添加订阅|I|/clients/shadowrocket/
小火箭更新订阅失败|I|/clients/shadowrocket/
Shadowrocket价格|C|/clients/shadowrocket/
小火箭节点超时|I|/clients/shadowrocket/
小火箭配置文件|I|/clients/shadowrocket/
Nextin是什么|I|/clients/nextin/
Nextin iOS|T|/clients/nextin/
Nextin安卓版|T|/clients/nextin/
Nextin和Clash区别|C|/clients/nextin/
Nextin使用教程|I|/clients/nextin/
机场订阅链接在哪里找|I|/subscription/
机场订阅链接格式|I|/subscription/
订阅链接打不开|I|/subscription/
重置机场订阅链接|I|/subscription/
sing-box使用教程|I|/subscription/
订阅链接二维码导入|I|/subscription/
机场订阅流量查询|I|/subscription/
机场订阅共享封号|I|/subscription/policy/
机场限制设备数量|I|/subscription/policy/
机场订阅政策变更|I|/subscription/policy/
专属客户端机场能导出订阅吗|I|/subscription/policy/
机场服务器宕机|I|/status/
机场状态页|N|/status/
机场节点全部超时|I|/status/nodes/
机场节点在线数量|I|/status/nodes/
机场香港节点状态|I|/status/nodes/
机场节点延迟高|I|/speedtest/
机场测速方法|I|/speedtest/
机场流媒体解锁测试|I|/speedtest/
机场丢包率|I|/stable/
机场晚高峰稳定性|I|/stable/
机场年付套餐|C|/pricing/
机场流量用完怎么办|I|/support/`,
};

// ---------- 组装 ----------
const fail = (msg) => { console.error(`断言失败：${msg}`); process.exit(1); };
const rows = [];
const add = (keyword, tier, intentCode, url, priority, cluster, need) => {
  const meta = URL_META[url];
  if (!meta) fail(`关键词「${keyword}」使用了未允许的目标 URL：${url}`);
  if (!INTENTS[intentCode]) fail(`关键词「${keyword}」搜索意图无效：${intentCode}`);
  rows.push({
    keyword, tier, intent: INTENTS[intentCode], url,
    cluster: cluster || meta[2], title: meta[0], h1: meta[1],
    need: need || meta[3], priority: priority || DEFAULT_PRIORITY[tier],
  });
};

for (const tier of Object.keys(RAW)) {
  for (const line of RAW[tier].split('\n').map((s) => s.trim()).filter(Boolean)) {
    const [kw, intent, url, pr] = line.split('|');
    add(kw, tier, intent, url, pr);
  }
}
const joinName = (name, mod) => (/[A-Za-z0-9]$/.test(name) && /^[A-Za-z0-9]/.test(mod) ? `${name} ${mod}` : name + mod);
for (const [mod, tier, intent, cluster, need] of BRAND_MODS) {
  for (const [name, slug] of BRANDS) add(joinName(name, mod), tier, intent, `/brands/${slug}/`, null, cluster, need);
}

const TIER_ORDER = ['SSS', 'SS', 'S', 'A', 'B'];
rows.sort((a, b) => TIER_ORDER.indexOf(a.tier) - TIER_ORDER.indexOf(b.tier));

// ---------- 断言 ----------
if (rows.length !== TOTAL) fail(`总数应为 ${TOTAL}，实际 ${rows.length}`);
const seen = new Set();
for (const r of rows) {
  const k = r.keyword.replace(/\s+/g, '').toLowerCase();
  if (seen.has(k)) fail(`重复关键词：${r.keyword}`);
  seen.add(k);
  if (!CLUSTERS.includes(r.cluster)) fail(`主题分类无效：${r.keyword} -> ${r.cluster}`);
  if (!PRIORITIES.includes(r.priority)) fail(`发布优先级无效：${r.keyword} -> ${r.priority}`);
  if (/20\d\d/.test(r.title)) fail(`Title 不得含年份：${r.title}`);
}
const tierCount = {};
for (const r of rows) tierCount[r.tier] = (tierCount[r.tier] || 0) + 1;
for (const t of TIER_ORDER) {
  if (tierCount[t] !== EXPECTED[t]) fail(`${t} 级应为 ${EXPECTED[t]} 个，实际 ${tierCount[t] || 0} 个`);
}
const fixed = { 机场客户端: '/', 机场推荐: '/recommend/', 客户端: '/clients/', 第三方导入: '/subscription/' };
for (const [kw, url] of Object.entries(fixed)) {
  const r = rows.find((x) => x.keyword === kw);
  if (!r || r.url !== url || r.tier !== 'SSS') fail(`SSS 词「${kw}」必须映射到 ${url}`);
}

// ---------- 输出 CSV ----------
const HEAD = ['关键词', '等级', '搜索意图', '目标URL', '主题分类', '建议Title', '建议H1', '资料需求', '发布优先级'];
const FIELDS = ['keyword', 'tier', 'intent', 'url', 'cluster', 'title', 'h1', 'need', 'priority'];
const q = (v) => `"${String(v).replace(/"/g, '""')}"`;
const csv = '﻿' + [HEAD.map(q).join(','), ...rows.map((r) => FIELDS.map((f) => q(r[f])).join(','))].join('\r\n') + '\r\n';

// ---------- 输出 MD ----------
const esc = (v) => String(v).replace(/\|/g, '\\|');
const urlStat = new Map();
for (const r of rows) {
  if (!urlStat.has(r.url)) urlStat.set(r.url, { total: 0, SSS: 0, SS: 0, S: 0, A: 0, B: 0, h1: r.h1 });
  const s = urlStat.get(r.url);
  s.total++; s[r.tier]++;
}
const urlOrder = Object.keys(URL_META).filter((u) => urlStat.has(u));

const md = [];
md.push('# 机场客户端（jichangclient.blog）SEO 关键词规划', '');
md.push('> 本文件由 `scripts/generate-keyword-map.mjs` 自动生成，请勿手工编辑；修改关键词请改脚本后重新运行。', '');
md.push('## 说明', '');
md.push(`- 关键词总数：**${rows.length}** 个，映射到 **${urlStat.size}** 个目标 URL。`);
md.push(`- 等级分布：${TIER_ORDER.map((t) => `${t} 级 ${tierCount[t]} 个`).join('、')}。`);
md.push('- **本规划未包含搜索量、关键词难度、搜索趋势等任何数值**：目前没有真实的数据来源，不编造数字。等级划分基于站点定位与主题相关性，而非流量数据；如后续取得 Bing Webmaster Tools 等真实数据，应另行补充并注明来源。');
md.push('- **500 个关键词不等于 500 个页面**：多个关键词由同一个目标 URL 承接，同一 URL 的关键词共用同一组 Title / H1，避免页面互相竞争与内容重复。');
md.push('- 「资料需求」列出承接页面发布前需要准备的真实资料；资料不足时不应凭空撰写。');
md.push('- 发布优先级：P0 最先发布，P3 最后；首要搜索引擎为 Bing。', '');
for (const t of TIER_ORDER) {
  md.push(`## ${t} 级（${tierCount[t]} 个）`, '');
  md.push(`| ${HEAD.join(' | ')} |`);
  md.push(`| ${HEAD.map(() => '---').join(' | ')} |`);
  for (const r of rows.filter((x) => x.tier === t)) md.push(`| ${FIELDS.map((f) => esc(r[f])).join(' | ')} |`);
  md.push('');
}
md.push('## 目标 URL 承接关键词数量统计', '');
md.push('| 目标URL | 建议H1 | 关键词总数 | SSS | SS | S | A | B |');
md.push('| --- | --- | --- | --- | --- | --- | --- | --- |');
for (const u of urlOrder) {
  const s = urlStat.get(u);
  md.push(`| ${u} | ${esc(s.h1)} | ${s.total} | ${s.SSS} | ${s.SS} | ${s.S} | ${s.A} | ${s.B} |`);
}
md.push(`| **合计（${urlStat.size} 个 URL）** |  | **${rows.length}** | ${TIER_ORDER.map((t) => tierCount[t]).join(' | ')} |`, '');

mkdirSync(DOCS, { recursive: true });
writeFileSync(join(DOCS, 'SEO-KEYWORD-MAP.csv'), csv, 'utf8');
writeFileSync(join(DOCS, 'SEO-KEYWORD-MAP.md'), md.join('\n'), 'utf8');

console.log(`断言通过：共 ${rows.length} 个关键词，无重复。`);
console.log(`等级分布：${TIER_ORDER.map((t) => `${t}=${tierCount[t]}`).join('，')}`);
console.log(`目标 URL 数量：${urlStat.size}`);
