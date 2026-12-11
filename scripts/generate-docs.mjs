// 生成 docs/ 交付文档。数字全部从真实数据与构建产物计算，不写规划数量冒充完成数量。
// 用法：npm run build && node scripts/check-site.mjs && node scripts/generate-docs.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const D = (n, s) => { fs.writeFileSync(path.join(root, 'docs', n), s.trim() + '\n'); console.log('docs/' + n); };
fs.mkdirSync(path.join(root, 'docs'), { recursive: true });
const { brands, libraryDate, sourceFile } = JSON.parse(fs.readFileSync(path.join(root, 'src/data/generated/brands.json'), 'utf8'));
const images = JSON.parse(fs.readFileSync(path.join(root, 'src/data/generated/images.json'), 'utf8'));
const today = '2026-12-10';
const t = (head, rows) => `| ${head.join(' | ')} |\n|${head.map(() => '---').join('|')}|\n${rows.map((r) => `| ${r.map((c) => String(c ?? '').replace(/\|/g, '/').replace(/\n/g, ' ')).join(' | ')} |`).join('\n')}`;
const osK = ['windows', 'macos', 'android', 'ios', 'linux'];
const osL = { supported: '品牌方明确支持', conditional: '存在使用条件', unlisted: '待核实' };
const hidden = (b) => /不在用户中心直接显示/.test(b.client['订阅链接获取'] || '');
const articlesDir = path.join(root, 'src/content/articles');
const articles = fs.readdirSync(articlesDir).filter((f) => f.endsWith('.md')).map((f) => {
  const s = fs.readFileSync(path.join(articlesDir, f), 'utf8');
  return { slug: f.replace('.md', ''), title: (s.match(/^title:\s*"(.+)"/m) || [])[1], order: Number((s.match(/^order:\s*(\d+)/m) || [])[1]), group: (s.match(/^group:\s*"(.)"/m) || [])[1], chars: (s.replace(/^---[\s\S]*?---/, '').match(/[一-龥]/g) || []).length };
}).sort((a, b) => a.order - b.order);
const faqSrc = fs.readFileSync(path.join(root, 'src/data/faqs.ts'), 'utf8');
const faqCount = (faqSrc.match(/\bid:\s*"/g) || []).length;
const dist = path.join(root, 'dist');
const built = fs.existsSync(dist);
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const htmlCount = built ? walk(dist).filter((f) => f.endsWith('.html')).length : 0;
const smCount = built ? (fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8').match(/<loc>/g) || []).length : 0;
const kwCsv = fs.existsSync(path.join(root, 'docs/SEO-KEYWORD-MAP.csv')) ? fs.readFileSync(path.join(root, 'docs/SEO-KEYWORD-MAP.csv'), 'utf8').trim().split(/\r?\n/).length - 1 : 0;

const status = [
  ['灵动云', '2026-11-29 20:00–21:00', 60, 60, '无', '与资料节点数一致，无法确认覆盖完整清单'],
  ['暮光加速', '2026-11-30 至 12-02 之间 01:00–02:00', 60, 60, '无', '同上'],
  ['飞猫云', '2026-11-30 至 12-02 之间 11:00–12:00', 19, 18, '日本高级-IEPL03', '仅测试套餐 19 个节点，资料总数 63'],
  ['FLYV', '2026-11-30 至 12-02 之间 17:00–18:00', 60, 59, '美国04', '与资料节点数一致，无法确认覆盖完整清单'],
  ['隐形人', '2026-11-30 至 12-02 之间 07:00–08:00', 60, 57, '日本04、日本05、新加坡08', '同上'],
  ['梯子云', '2026-11-30 至 12-02 之间 14:00–15:00', 49, 48, '日本01', '可识别 49 个，资料总数 51'],
];
const tests = brands.flatMap((b) => b.tests.map((x) => ({ b, x, pending: /待补充/.test(x.lines.join('')) })));
const realTests = tests.filter((x) => !x.pending);

D('PROJECT-ARCHITECTURE.md', `
# 项目架构（PROJECT-ARCHITECTURE）

更新：${today}｜站点：https://jichangclient.blog/｜框架规范名：Airport Client Authority WORLD INFINITY ULTIMATE（项目自定义规范名，非外部依赖）

## 技术栈
- Astro 5（SSG 静态输出，\`trailingSlash: always\`）+ TypeScript + Markdown Content Collections
- 原生 CSS（单文件 \`src/styles/global.css\`），仅 2 处内联 JS：客户端筛选、站内搜索
- 唯一运行依赖：\`astro\`（图片压缩使用其自带的 sharp）
- 部署：Cloudflare Pages，构建命令 \`npm run build\`，输出目录 \`dist\`；\`public/_headers\`、\`public/_redirects\` 已就绪

## 目录
\`\`\`
source-data/            站长提供的原始资料（只读）：品牌资料库 MD、公告 MD、LOGO、延迟整理图
scripts/build-data.mjs  解析资料库 → src/data/generated/brands.json（每次构建前自动运行）
scripts/build-images.mjs 压缩 LOGO 与整理图 → public/images（素材变更时手动运行）
scripts/check-site.mjs  全站自动检查（TASK 038）
scripts/indexnow.mjs    IndexNow 提交（默认演练，--submit 才发送）
scripts/generate-keyword-map.mjs / generate-docs.mjs  文档生成
src/data/               site / brands / status / content / faqs / pages
src/content/articles/   原创文章（Markdown）
src/components/         Notice（第三方导入提示）、Disclosure、Aff、Logo、St、Meta、各对比表
src/layouts/Base.astro  头部 SEO、导航、面包屑、JSON-LD、页脚
src/pages/              全部路由
docs/                   交付文档
\`\`\`

## 数据库（均为构建期静态数据）
| 数据库 | 位置 | 说明 |
|---|---|---|
| 品牌 / 套餐 / 客户端 / 测速 | \`src/data/generated/brands.json\` | 由 build-data 从资料库解析，${brands.length} 家品牌 |
| 第三方导入政策 | \`src/data/brands.ts → subPolicy()\` | 逐品牌读取字段 |
| 状态记录 | \`src/data/status.ts\` | TASK 023 数据结构与判定函数 \`evaluate()\` |
| 文章 | \`src/content/articles\` | ${articles.length} 篇 |
| FAQ | \`src/data/faqs.ts\` | ${faqCount} 条 |
| 页面清单 / lastmod | \`src/data/pages.ts\` | sitemap 与搜索索引共用 |

## 资料来源说明
项目目录初始为空。原始资料取自站长在同级项目中维护的同一份品牌资料库（最新版 ${libraryDate}）与相关素材，已复制到 \`source-data/\`，未使用其他博客的正文、FAQ 或文章。

## 更新流程
1. 替换 \`source-data/brands/\` 中的资料库 MD（如文件名变化，同步修改 build-data.mjs 的 SRC 与 LIBRARY_DATE）
2. 修改 \`src/data/site.ts\` 的 contentDate / libraryDate 与 \`src/data/pages.ts\` 中受影响页面的 lastmod
3. \`npm run build\` → \`npm run check:site\` → 部署 → \`node scripts/indexnow.mjs --submit\`
`);

D('BRAND-DATA-INDEX.md', `
# 品牌资料索引（BRAND-DATA-INDEX）

资料文件：\`source-data/brands/${sourceFile}\`（版本 ${libraryDate}）；另有 \`00_官网客户端说明_2026-11-06.md\`。实际读取 MD 文件 2 个，解析品牌 ${brands.length} 家。

${t(['顺序', '展示名', '资料中文名', '英文名', 'slug', '资料起始行', '节点数', '套餐条目', '测试条目', 'LOGO'], brands.map((b) => [b.order, b.display, b.nameZh, b.nameEn || '暂无资料', b.slug, b.sourceLine, b.nodeTotal || '暂无资料', b.plans.length, b.tests.length, b.logo ? '有' : '无']))}

前 12 家为站长指定的推荐展示顺序，与资料库顺序一致；第 13—34 家按资料库顺序。
`);

D('BRAND-DATA-AUDIT.md', `
# 品牌资料审计（BRAND-DATA-AUDIT）

审计日期：${today}。以下为字段完备性，“缺”表示资料库没有该信息，网站显示“暂无资料 / 待核实”。

${t(['品牌', '英文名', '成立时间', '节点数', '协议', '倍率', '月付价', '年付价', '客服时间', '退款', '试用', '测试记录'], brands.map((b) => [b.display, b.nameEn ? '有' : '缺', b.founded || /成立于/.test(b.intro) ? '有' : '缺', b.nodeTotal ? '有' : '缺', b.network['协议'] ? '有' : '缺', b.network['倍率'] ? '有' : '缺', b.minMonthly ? '有' : '缺', b.minYearly ? '有' : '缺', b.support['客服时间'] ? '有' : '缺', b.support['退款'] ? '有' : '缺', b.support['试用'] ? '有' : '缺', b.tests.length || '缺']))}

## 全部品牌均缺失的字段
- 品牌官网域名（资料库只有推广链接）
- 专属客户端的软件名称、版本号、真实图标、界面截图
- 独立安装包下载地址（资料统一记为“仅限官网”）
- 客服具体链接或账号（只有渠道类型）
- 持续监测数据、官网可达性记录、品牌单独的维护公告

## 发现并处理的资料问题
- 浪网“宽带节点实测图”条目数据栏为“待补充”：不计入测试记录与状态记录。
- 梯子云节点数存在三个口径（51 / 历史 60+ / 客户端记录 50）：品牌页同时展示“节点地区”与“历史记录”原文。
- 唯兔云“节假日限时”套餐属限时活动：不参与最低月付计算。
- U1S1、星岛梦、光速云节点数为“50+”：原样显示。
- 资料库的延迟整理图部分版本带有其他站点水印：仅采用无其他站点域名的 5 张。
- 资料库未发现个人作者资料；网站未建立任何作者体系。
`);

D('CLIENT-DOWNLOAD-SOURCE-INDEX.md', `
# 客户端下载来源索引（CLIENT-DOWNLOAD-SOURCE-INDEX）

有效下载来源记录 ${brands.length} 条，全部为“品牌官网用户中心（需登录）”。独立安装包直链 0 条；本站托管安装包 0 个；安全检测记录 0 条。

${t(['品牌', '客户端（资料称谓）', '来源', '资料原文', '发布主体', '支持系统（资料）', '版本', '需登录', '最近核实'], brands.map((b) => [b.display, '官方客户端（软件名称待核实）', '品牌官网用户中心', b.client['下载渠道'], '品牌方', b.client['支持系统'], '待核实', '是', libraryDate]))}

推广注册入口（rel="sponsored nofollow noopener"）与下载来源说明在页面上分别使用“品牌注册入口 / 查看品牌套餐”和“查看客户端下载 / 官方下载入口”两套文案，check-site 脚本会校验推广链接文字不含“下载”。
`);

D('CLIENT-COMPATIBILITY-MATRIX.md', `
# 客户端兼容性矩阵（CLIENT-COMPATIBILITY-MATRIX）

依据资料库“支持系统”字段拆解。已实际验证：0 项。

${t(['品牌', 'Windows', 'macOS', 'Android', 'iOS', 'Linux', '其他设备', '备注'], brands.map((b) => [b.display, ...osK.map((k) => osL[b.os[k].status]), b.otherDevices || '—', osK.map((k) => b.os[k].note).filter((n) => n && !/未列出/.test(n)).join('；')]))}

汇总：${osK.map((k) => `${k} 明确支持 ${brands.filter((b) => b.os[k].status === 'supported').length} / 有条件 ${brands.filter((b) => b.os[k].status === 'conditional').length} / 待核实 ${brands.filter((b) => b.os[k].status === 'unlisted').length}`).join('；')}。
`);

D('THIRD-PARTY-SUBSCRIPTION-POLICY.md', `
# 第三方导入政策（THIRD-PARTY-SUBSCRIPTION-POLICY）

统一提示文案（TASK 020）以组件 \`src/components/Notice.astro\` 实现，覆盖首页、推荐页、价格页、订阅专题、第三方客户端页、专属客户端目录及全部 ${brands.length} 个品牌页（check-site 校验）。

${t(['品牌', '资料记载可导入 Clash', '默认提供订阅链接', '需额外申请', '套餐限制', '获取方式原文', '核实日期'], brands.map((b) => [b.display, b.client['可导入 Clash'], hidden(b) ? '否（不在用户中心显示）' : '否（购买后联系客服开通）', '是', /所有套餐都可/.test(b.client['订阅链接获取']) ? '无档位限制（原文：所有套餐都可联系客服获取）' : '资料未列出档位限制', b.client['订阅链接获取'], libraryDate]))}

## 变更历史
- 2026-11-06：品牌方通用公告宣布暂停第三方订阅链接、推荐官网客户端。
- 2026-12-08：资料库（20 家版）记为联系客服获取 / 购买后联系客服开通；灵动云品牌概述写为面向“符合条件的高流量套餐”。
- ${libraryDate}：资料库更新为 ${brands.length} 家；灵动云改为“所有套餐都可联系客服获取”；其余品牌口径不变。

未向任何品牌客服求证；灵动云的套餐条件未复制到其他品牌。
`);

D('SERVER-STATUS-MONITORING.md', `
# 服务器状态监测方案（SERVER-STATUS-MONITORING）

## 现状
没有授权的状态 API、品牌官方状态接口或监测数据源。因此网站**没有实时监控功能**，也不做未经授权的服务器探测。/status/ 页面顶部有显著说明。

## 数据结构（\`src/data/status.ts\`）
brandId、statusSource、checkedAt、totalMonitored、onlineCount、offlineCount、unknownCount、coverageComplete、testMethod、status（由 evaluate 计算）、expiresAt、evidenceReference，另有 checkedAtNote、coverageNote、timeoutNodes 三个说明字段。

## 判定逻辑 \`evaluate(record, now)\`
1. 无记录 → 待核实
2. now > expiresAt → 已核实（资料核实，同时给出“检测记录结论”，不代表在线）
3. total > 0 且 online = total 且 unknown = 0：coverageComplete 为真 → 全部在线；否则 → 已测节点在线
4. online = 0 → 服务异常；其余 → 部分异常
- 有效期 72 小时（\`site.statusTtlHours\`）；日期区间记录按区间最晚日期起算
- 无随机数、无定时变绿、无默认 100%；now 取构建时刻，记录过期后任意一次重新构建即自动降级
- 当前所有记录 coverageComplete = false，因此不可能出现“全部在线”

## 接入真实数据源时（人工待办）
1. 取得品牌方授权的状态接口或站长自有的合法监测数据
2. 在构建前由脚本写入 statusRecords（保持同一结构），或改为定时构建
3. 监测范围经品牌方确认覆盖完整清单后，才可将 coverageComplete 设为 true
4. 状态更新不触发 IndexNow（indexnow.mjs 的哈希已排除生成时间）
`);

D('SERVER-STATUS-VERIFICATION.md', `
# 服务器状态核查记录（SERVER-STATUS-VERIFICATION）

核查日期：${today}。全部为站长提供的单次客户端节点延迟记录，已超过 72 小时有效期，页面节点状态显示“已核实”（节点资料核实），并附“检测记录结论”。

${t(['品牌', '检测时间', '已测', '响应', '超时节点', '监测范围', '当前显示'], status.map((s) => [...s, '已核实（附检测记录结论）']))}

- 监测范围：${status.length} 家品牌，共 ${status.reduce((n, s) => n + s[2], 0)} 个节点次
- 有效期内已确认在线的品牌数：0
- 官网可达性记录：0；客户端服务状态记录：0；品牌维护公告：0（另有 1 份通用公告）
- 待核实品牌（无节点记录）：${brands.filter((b) => !status.some((s) => s[0] === b.display)).map((b) => b.display).join('、')}
`);

D('IMAGE-ASSET-SOURCES.md', `
# 图片素材来源（IMAGE-ASSET-SOURCES）

| 类型 | 数量 | 输出目录 | 来源 | 许可 | 处理 |
|---|---|---|---|---|---|
| 品牌 LOGO | ${Object.keys(images.logos).length} | public/images/brands/ | 站长提供（source-data/brand-logos） | 站长授权；商标归各品牌 | 192×192 WebP |
| 节点延迟整理图 | ${Object.keys(images.speedtests).length} | public/images/speedtests/ | 站长提供（source-data/speedtest-images） | 站长授权 | 宽 1200 WebP，内容未改 |
| 客户端图标 | 0 | public/images/clients/ | 未取得 | — | 以品牌 LOGO + 文字入口代替并标识 |
| 客户端界面截图 | 0 | public/images/screenshots/ | 未取得 | — | 不使用 AI 生成图 |
| 设备图片 | 0 | public/images/devices/ | 未取得 | — | 文字矩阵 |
| 站点 OG 图 / favicon | 2 | public/images/site/、public/favicon.svg | 本项目绘制的几何图形 | 自有 | — |

## 延迟整理图明细
${t(['品牌', '文件', '尺寸', '体积'], Object.entries(images.speedtests).map(([k, v]) => [k, v.file, `${v.width}×${v.height}`, `${Math.round(v.bytes / 1024)} KB`]))}

说明：整理图是依据测试数据制作的信息图，不是原始客户端截图，页面图注已如实标注；图中不含账号、订阅链接。所有 img 均有 alt、宽高与可见图注（check-site 校验）。“使用许可”一栏依据站长提供素材这一事实填写，如需对外出具授权证明属人工待办。
`);

D('SPEEDTEST-RESEARCH.md', `
# 测速研究（SPEEDTEST-RESEARCH）

资料库测试条目 ${tests.length} 条，其中有效 ${realTests.length} 条（浪网 1 条数据待补充），涉及 ${new Set(realTests.map((x) => x.b.slug)).size} 家品牌。本站未复测。

${t(['品牌', '类型', '时间', '数据提供方', '摘要'], realTests.map(({ b, x }) => [b.display, x.type, x.when || '未注明', /品牌方/.test(x.type) ? '品牌方' : '站长', (x.lines.find((l) => /^(节点：|下载 |测试节点)/.test(l.trim())) || x.lines[0] || '').trim().slice(0, 90)]))}

## 局限
- 客户端名称、软件版本、设备、丢包率在多数记录中缺失，不作补充；未注明客户端名称的记录不认定为使用品牌专属客户端。
- 品牌方测速多使用高带宽测试线路；站长实测为单点单次；延迟记录仅标“中国测试”。
- 无测试记录的品牌：${brands.filter((b) => !realTests.some((x) => x.b.slug === b.slug)).map((b) => b.display).join('、')}。
`);

const plan40 = ['机场推荐：如何选择提供专属客户端的机场品牌？', '机场客户端是什么？品牌自有软件与第三方客户端的区别', '好用的机场客户端应该具备哪些特点？', '机场客户端推荐：软件功能与实际使用需求分析', '机场品牌自有客户端有哪些优势与局限？', '机场推荐为什么需要考虑客户端兼容性？', '专属客户端是否适合网络软件新手？', '机场客户端与VPN客户端的基本区别', 'Windows机场客户端选购与软件来源指南', 'macOS机场客户端兼容性需要关注什么？', 'Android机场客户端下载需要注意哪些事项？', 'iOS机场客户端与应用商店软件知识', 'Linux机场客户端支持情况应该如何核实？', '如何辨别机场客户端官方软件下载入口？', '客户端版本与操作系统兼容性的关系', '机场客户端更新前需要了解哪些事项？', '第三方导入是什么？机场订阅服务基础知识', '为什么部分机场默认不提供第三方订阅链接？', '购买机场之前为什么需要咨询第三方导入政策？', '机场套餐与订阅链接申请条件有什么关系？', 'Clash客户端兼容性应该如何向机场客服确认？', 'Shadowrocket小火箭与品牌专属客户端有什么区别？', 'Nextin与机场专属客户端的兼容性知识', '第三方订阅链接为什么不应该公开分享？', '机场服务器在线状态应该如何理解？', '机场官网在线是否代表所有节点都正常？', '机场节点在线率与网络稳定性有什么区别？', '稳定机场推荐：为什么需要参考实际测试记录？', '如何阅读机场客户端下载速度与延迟资料？', '机场服务器维护公告应该如何核实？', '客户端连接异常可能涉及哪些服务因素？', '机场测速图为什么不能代表永久在线状态？', '机场推荐与套餐权限：购买之前应该核实哪些资料？', '如何比较不同机场的专属客户端功能？', '机场品牌软件下载入口与推广注册入口有什么区别？', '机场客服咨询需要了解哪些客户端使用条件？', '机场长期订阅与客户端服务政策变化研究', '机场品牌信息核实：价格、节点、软件及客服资料', '机场客户端导航平台的资料核实方法', '机场客户端、订阅政策与服务器状态长期观察记录'];
const needs = { 3: '需客户端功能清单', 4: '需客户端功能清单', 15: '需版本号资料', 16: '需版本更新记录', 27: '需持续监测数据', 30: '需品牌维护公告', 34: '需各客户端功能资料', 37: '需多期政策记录', 40: '需多期状态记录' };
D('CONTENT-ROADMAP.md', `
# 内容路线图（CONTENT-ROADMAP）

## 十大主题集群与核心专题
| # | 集群 | 核心专题页 | 已有支持文章 |
|---|---|---|---|
| 1 | 机场客户端核心知识 | / 、/clients/ | 2、5 |
| 2 | 机场推荐与品牌目录 | /recommend/ 、/brands/ | 1 |
| 3 | 品牌专属客户端研究 | /official-clients/ 、/brands/{slug}/ | 5 |
| 4 | 操作系统及设备支持 | /download/{os}/ 、/compatibility/ | 9、12 |
| 5 | 官方软件下载来源 | /download/ | 14、35 |
| 6 | 第三方导入及订阅政策 | /subscription/ 、/subscription/policy/ 、/clients/{clash,shadowrocket,nextin}/ | 17、18、19、24 |
| 7 | 服务器在线状态 | /status/ 、/status/nodes/ | 25、26 |
| 8 | 稳定性与实际测速 | /stable/ 、/speedtest/ | 32 |
| 9 | 套餐权限与客服咨询 | /pricing/ 、/support/ | 19 |
| 10 | 客户端资讯及常见问题 | /news/ 、/faq/ 、/updates/ | — |

## 40 篇文章：规划 40，已发布 ${articles.length}
${t(['#', '标题', '状态', '备注'], plan40.map((title, i) => { const a = articles.find((x) => x.order === i + 1); return [i + 1, title, a ? '已发布' : '未撰写', a ? `/articles/${a.slug}/（约 ${a.chars} 字）` : needs[i + 1] || '资料可支持，待下一批']; }))}

标注“需……资料”的选题在取得对应真实资料前不撰写，避免空泛或虚构内容。

## FAQ：规划 80，已发布 ${faqCount}（/faq/，首页展示 14 条）

## 首页 36 个模块：实际展示情况
已展示：1 顶部辅助导航、2 文字 LOGO、3 站内搜索、4 主导航、5 H1、6 副标题与介绍、7 前 12 家品牌、8 核心对比表、9 资料统计、10—14 五个系统入口、15 专属客户端目录、18 兼容性对比、19 状态中心、20 已测节点状态、23 测速研究、24 稳定性观察（并入 23）、25 第三方导入条件、26 购买前客服确认、27 套餐价格、28 品牌目录、29 稳定推荐（链接）、30 第三方客户端知识、31 常见问题、32 原创文章、33 资讯、34 核实记录（并入 33）、35 维护说明与披露、36 页脚。
未展示（无真实资料）：16 客户端真实 APP 图标、17 软件真实界面截图。21 官网可达性、22 客户端服务状态在状态表中以“待核实”列呈现，无独立模块。

## 后续批次建议
1. 取得客户端图标、截图、版本号后补齐品牌页与模块 16、17
2. 向各品牌客服求证订阅政策，核实级别由“资料核对”升为“品牌方提供”
3. 撰写第 6、7、8、10、11、13、20—23、28、29、31、33、36、38、39 篇
`);

D('SEO-MASTER-PLAN.md', `
# SEO 总体规划（SEO-MASTER-PLAN）

- 域名：https://jichangclient.blog/｜语言：简体中文｜首要搜索引擎：Bing
- 目标层级：① 重要页面有效收录 → ② 争取重点词自然搜索首页前 10 → ③ 长期争取前三。**不承诺任何排名**；收录与排名需部署后在 Bing Webmaster Tools 中观察。
- 核心词：机场推荐（/recommend/）、客户端（/clients/）、机场客户端（/）、第三方导入（/subscription/）
- 关键词地图：docs/SEO-KEYWORD-MAP.md / .csv，共 ${kwCsv} 词，无搜索量、难度、趋势数据（没有真实数据来源）

## 差异化定位
本站只研究“品牌专属客户端、下载来源、设备支持、第三方导入政策、服务状态核查”，不写 Clash / Nextin 软件教程；未复制其他站点正文；不做站群互链，全站外链仅有 ${brands.length} 条推广链接且均为 sponsored nofollow。

## 页面策略
- 一个搜索意图一个页面：首页承接“机场客户端”，/recommend/ 承接“机场推荐”且不复制首页正文，/stable/ 承接“稳定机场推荐”
- 品牌词由 ${brands.length} 个品牌详情页承接
- 文章通过正文内链支持首页与专题

## 可信度信号（代替虚构的 E-E-A-T 装饰）
不设个人作者；每页显示发布、更新、核实日期与来源、核实范围；资料核实中心、资料来源、更正记录、商业合作披露齐备；状态与测速只陈述记录本身。

## 首批上线后 90 天节奏（人工）
第 1 周：Bing 验证、提交 sitemap、IndexNow 首次提交。第 2—4 周：检查收录与抓取问题。第 2—3 月：按 CONTENT-ROADMAP 补充文章与真实素材，每次实质更新后提交 IndexNow，记录核心词曝光与点击。
`);

D('SEARCH-INTENT-MAP.md', `
# 搜索意图地图（SEARCH-INTENT-MAP）

${t(['URL', '主关键词', '意图', 'Title', 'H1'], [
  ['/', '机场客户端', '导航 / 信息', '机场客户端 - 机场推荐、客户端测评与第三方使用指南', '机场客户端｜机场推荐与网络客户端使用指南'],
  ['/recommend/', '机场推荐', '商业调查', '机场推荐 - 专属客户端、网络稳定性与机场品牌对比', '机场推荐'],
  ['/stable/', '稳定机场推荐', '商业调查', '稳定机场推荐 - 以实际检测记录为依据的稳定性观察', '稳定机场推荐'],
  ['/clients/', '客户端', '信息', '客户端目录 - 机场品牌专属客户端与第三方客户端分类', '客户端目录'],
  ['/official-clients/', '机场专属客户端', '导航 / 商业调查', '机场专属客户端 - 34 家品牌官方客户端目录与系统筛选', '机场专属客户端目录'],
  ['/download/', '机场客户端下载', '交易 / 导航', '机场客户端下载 - 各品牌官方下载来源与安全核实说明', '机场客户端下载'],
  ['/download/{os}/', 'Windows / macOS / Android / iOS / Linux 机场客户端', '交易 / 信息', '各系统独立 Title', '{系统}机场客户端'],
  ['/clients/clash/', 'Clash机场客户端', '信息', 'Clash机场客户端 - 第三方导入条件与品牌订阅政策', 'Clash 与机场品牌的第三方导入条件'],
  ['/clients/shadowrocket/', '小火箭机场客户端', '信息', 'Shadowrocket小火箭机场客户端 - …', 'Shadowrocket 小火箭与机场品牌的导入条件'],
  ['/clients/nextin/', 'Nextin客户端', '信息', 'Nextin客户端 - 机场品牌 iOS 端的登录方式与使用条件', 'Nextin 与机场品牌的 iOS 使用条件'],
  ['/subscription/', '第三方导入', '信息', '第三方导入 - 机场订阅链接申请条件与购买前确认指南', '第三方导入'],
  ['/subscription/policy/', '机场订阅链接 / 订阅政策', '商业调查', '机场订阅权限政策 - 34 家品牌第三方导入政策数据库', '机场订阅权限政策数据库'],
  ['/status/', '机场服务器状态', '信息', '机场服务器状态 - 官网可达性、客户端服务与节点状态核查中心', '机场服务器状态核查中心'],
  ['/status/nodes/', '机场节点在线状态', '信息', '机场节点在线状态 - 已测节点响应记录与监测范围明细', '机场节点在线状态记录'],
  ['/compatibility/', '机场客户端兼容性', '信息', '机场客户端兼容性 - 34 家品牌操作系统支持矩阵', '机场客户端兼容性'],
  ['/brands/', '机场品牌', '导航', '机场品牌目录 - …', '机场品牌目录'],
  ['/brands/{slug}/', '{品牌}客户端 / {品牌}', '导航 / 商业调查', '{品牌}客户端 - 支持系统、下载来源、套餐价格与第三方导入条件', '{品牌}客户端与品牌资料'],
  ['/pricing/', '机场价格 / 机场套餐推荐', '商业调查', '机场套餐价格 - 月付、年付折月价与客户端权限对比', '机场套餐价格与客户端权限对比'],
  ['/speedtest/', '机场节点测速', '信息', '机场节点测速 - 真实测速记录、延迟整理图与测试局限说明', '机场节点测速研究中心'],
  ['/support/', '机场客服咨询', '信息', '机场客服咨询 - 各品牌官方客服渠道、服务时间与退款政策', '机场品牌客服咨询信息'],
  ['/faq/', '机场客户端常见问题', '信息', '机场客户端常见问题 - 80 个…问答', '机场客户端常见问题'],
  ['/articles/{slug}/', '长尾问题词', '信息', '{文章标题} - 机场客户端', '{文章标题}'],
])}

重复控制：/search/ 与 404 为 noindex 且不进 sitemap；筛选使用前端隐藏，不产生新 URL（仅 /official-clients/?os= 作为入口参数，canonical 指向无参数地址）；全站 title 与 description 唯一（check-site 校验）。
`);

D('CLIENT-DIRECTORY-UI-SYSTEM.md', `
# 客户端目录 UI 规范（CLIENT-DIRECTORY-UI-SYSTEM）

模板规范名：Classic Software Directory Portal 2012 MAX（项目自定义名称）。

## 色彩
主导航 #203B57｜链接 #245B88｜正文背景 #FFFFFF｜外围 #E9EDF1｜栏目 #E8EEF5｜正文 #222222｜边框 #CCCCCC｜在线 #16803D｜条件 #B45309｜异常 #B91C1C

## 字体与字号
字体栈 "Microsoft YaHei", "PingFang SC", "Noto Sans SC", Arial, sans-serif。桌面 H1 40px、副标题 21px、H2 25px、H3 19px、正文 16—16.5px、状态 13.5px、行高 1.8—1.85；≤768px：H1 30px、正文 15.5px。圆角 3—6px。

## 结构
顶部辅助导航 → 文字 LOGO + 搜索 → 深蓝横向主导航 → 白底正文（最大宽 1240px）→ 页脚。无 Banner、无渐变、无玻璃拟态、无动画。

## 组件
- 状态徽标 \`.st\`：颜色 + 文字 + 前置符号（✓ ! ✕ ?），不单靠颜色
- 目录卡片 \`.card\`：LOGO + 名称 + 状态 + 两类按钮；\`.btn-line\` 用于站内 / 下载来源说明，推广链接后固定跟“推广”标记
- 表格外包 \`.tw\` 横向滚动，移动端不撑破页面
- 提示框 \`.notice\`（第三方导入）、\`.disclosure\`（商业披露）、\`.meta\`（维护信息）

## 交互（均有真实功能）
站内搜索（/search/，本地索引）、客户端筛选（系统 / 状态 / 订阅方式 / 品牌，支持 ?os= 预选）、FAQ 折叠（原生 details）、测速图点击看大图。

## 实测
320 / 375 / 768 及桌面宽度下抽查 15 类页面无整页横向溢出（首页 320px 的 5px 溢出已修复）；筛选与搜索功能已在浏览器中验证；控制台无报错。390 / 1024 / 1280 / 1440 未逐一截图，布局为流式栅格。
`);

D('TECHNICAL-SEO-AUDIT.md', `
# 技术 SEO 审计（TECHNICAL-SEO-AUDIT）

审计方式：\`node scripts/check-site.mjs\`（对 dist 全量检查）+ 浏览器抽查。日期：${today}。

| 项目 | 结果 |
|---|---|
| HTML 页面数 | ${htmlCount} |
| 独立 Title / Description | 全部唯一 |
| 每页唯一 H1 | 通过 |
| Canonical | 可索引页均为 https://jichangclient.blog + 路径；noindex 页不输出 |
| Sitemap | /sitemap.xml，${smCount} 个 URL，与可索引页面一一对应，含 lastmod |
| Robots.txt | 与指定内容一致 |
| IndexNow | 密钥文件已输出；提交脚本就绪，**尚未提交**（需部署后执行） |
| Open Graph | 全站输出 |
| 结构化数据 | WebSite + ItemList（首页）、ItemList（目录）、Article（文章）、WebPage + Brand（品牌页）、BreadcrumbList（除首页外）；无 Person / Review / AggregateRating |
| 图片 ALT / 宽高 / 图注 | 通过 |
| 站内链接 | 无死链，均带结尾斜杠 |
| 外部链接 | 仅 ${brands.length} 条推广链接，rel="sponsored nofollow noopener" |
| 404 | dist/404.html（Cloudflare Pages 自动返回 404 状态） |
| 301 | public/_redirects（少量别名路径）；www → 根域、HTTP → HTTPS 需在 Cloudflare 配置 |
| 静态可读正文 | 所有正文、表格、FAQ 均在 HTML 中；筛选只做显示隐藏 |
| 个人作者 / 其他域名残留 | 未检出 |
| 凭证泄漏 | 未检出（推广链接中的推广码属公开推广参数） |

## 未实测项（人工待办）
- Lighthouse / Core Web Vitals：未运行。页面为纯静态 HTML + 单个 CSS，首屏无大图（品牌页首图为 88px LOGO）。LCP ≤ 2.5s、INP ≤ 200ms、CLS ≤ 0.1 为工程目标，需部署后用 PageSpeed Insights 实测。
- HTTPS、真实 404 状态码、重定向：需部署后验证。
`);

D('BING-SUBMISSION-GUIDE.md', `
# Bing 提交与运营清单（BING-SUBMISSION-GUIDE）

**当前状态：网站尚未部署，以下全部为人工待办，没有任何一项已经完成。不存在已收录、已排名或后台检查结果。**

## 部署
1. Cloudflare Pages 新建项目，构建命令 \`npm run build\`，输出目录 \`dist\`，Node 20+
2. 绑定 jichangclient.blog，开启 Always Use HTTPS，配置 www → 根域 301
3. 验证 https://jichangclient.blog/robots.txt 、/sitemap.xml 、/{IndexNow 密钥}.txt 可访问，任意不存在路径返回 404

## Bing Webmaster Tools
- [ ] 网站所有权验证（推荐 DNS CNAME；如用 meta 标签，需在 Base.astro 的 head 中加入）
- [ ] 提交 Sitemap：https://jichangclient.blog/sitemap.xml
- [ ] URL Inspection：首页
- [ ] URL Inspection：/recommend/
- [ ] 索引检查：/download/ 与 /official-clients/
- [ ] 索引检查：/subscription/
- [ ] 索引检查：/status/
- [ ] 图片抓取检查（/images/brands/、/images/speedtests/）
- [ ] Bingbot 抓取检查（Crawl 报告、robots 测试）
- [ ] Site Explorer 检查
- [ ] Recommendations 检查
- [ ] IndexNow 活动检查

## IndexNow
\`\`\`
npm run build
node scripts/indexnow.mjs            # 演练
node scripts/indexnow.mjs --submit   # 正式提交
\`\`\`
只在页面新增、实质修改或删除后提交；脚本按页面主体内容哈希判断，未变化的页面不会重复提交。返回 200/202 只表示通知被接收，不等于已收录。

## 跟踪表（每周记录一次，初始全部为空）
| 关键词 | 目标 URL | 是否收录 | 曝光 | 点击 | 平均排名 | 记录日期 |
|---|---|---|---|---|---|---|
| 机场推荐 | /recommend/ | | | | | |
| 客户端 | /clients/ | | | | | |
| 机场客户端 | / | | | | | |
| 机场客户端下载 | /download/ | | | | | |
| 第三方导入 | /subscription/ | | | | | |
| 稳定机场推荐 | /stable/ | | | | | |
| 机场服务器状态 | /status/ | | | | | |
`);

D('UPDATE-LOG.md', `
# 更新日志（UPDATE-LOG）

## ${today}
- 项目初始化（目录原为空）：Astro 5 静态站点
- 导入原始资料：品牌资料库（${libraryDate} 版，${brands.length} 家）、官网客户端说明公告（2026-11-06）、${Object.keys(images.logos).length} 个品牌 LOGO、${Object.keys(images.speedtests).length} 张延迟整理图
- 建立数据解析、图片压缩、全站检查、IndexNow、关键词地图、文档生成脚本
- 上线 ${htmlCount} 个 HTML 页面（含 ${brands.length} 个品牌页、${articles.length} 篇文章）
- 发布 ${faqCount} 条 FAQ、${kwCsv} 词关键词地图
- 交付 docs 文档 20 份
- 首页 SEO 专项：Title、H1、H2、介绍正文与 Meta Description 改写，新增 WebPage 结构化数据
- 资料库更换为 ${sourceFile}（${brands.length} 家）：新增 14 家品牌页；订阅链接条件、iOS Nextin 说明、流媒体与 AI、购买流程、客服字段按新版补充；新增品牌无 LOGO 素材与检测记录
`);

const pending = brands.filter((b) => !status.some((s) => s[0] === b.display)).map((b) => b.display);
D('FINAL-ACCEPTANCE-REPORT.md', `
# 最终验收报告（FINAL-ACCEPTANCE-REPORT）

日期：${today}。本报告只记录实际完成的数量；规划数量与完成数量分开列出。

## 一、实际读取的资料
| 项目 | 数量 | 说明 |
|---|---|---|
| MD 文件 | 2 | ${sourceFile}；00_官网客户端说明_2026-11-06.md |
| 品牌 | ${brands.length} | 前 12 家按指定顺序 |
| 品牌 LOGO | ${Object.keys(images.logos).length} | 站长提供 |
| 测速 / 延迟图片 | ${Object.keys(images.speedtests).length} | 仅采用无其他站点水印的版本 |
| 客户端图标、界面截图、设备图 | 0 | 未取得 |
| 个人作者资料 | 0 | 未发现，也未建立 |
项目目录初始为空；当前资料库为站长于 2026-12-10 提供的 ${sourceFile}，已复制到 source-data/brands/（旧的 20 家版保留作历史对照，不再被读取）。LOGO 与延迟整理图取自站长同级项目。新增 14 家品牌没有 LOGO 素材。

## 二、客户端与下载
- 资料记载提供官方客户端的品牌：${brands.length}
- **已实机核实的客户端：0**
- 有效下载来源记录：${brands.length}（均为“品牌官网用户中心”）；独立下载直链：0；托管安装包：0
- 客户端软件名称、版本号：全部待核实

## 三、测试与状态
- 资料库测试记录：${realTests.length} 条有效（站长提供 ${realTests.filter((x) => !/品牌方/.test(x.x.type)).length}，品牌方提供 ${realTests.filter((x) => /品牌方/.test(x.x.type)).length}）；本站自行测试：0
- 监测范围：${status.length} 家品牌的单次节点延迟记录，${status.reduce((n, s) => n + s[2], 0)} 个节点次
- **当前已确认在线的品牌数：0**（全部检测记录已过有效期；页面显示“已核实”仅指资料核实）；当次记录中全部响应的有 ${status.filter((s) => s[2] === s[3]).length} 家
- 官网可达性、客户端服务状态记录：0
- 待核实品牌（无节点记录，${pending.length} 家）：${pending.join('、')}
- 实时监测：未接入（无授权数据源）

## 四、内容
| 项目 | 规划 | 实际完成 |
|---|---|---|
| 关键词地图 | 500 | ${kwCsv} |
| 原创文章 | 40 | ${articles.length}（${articles.map((a) => '#' + a.order).join('、')}） |
| FAQ | 80 | ${faqCount} |
| 首页模块 | 36 | 34 个已呈现（部分合并），2 个因无素材未展示 |
| docs 文档 | 20 | 20 |
已发布文章：${articles.map((a) => a.title).join('；')}。

## 五、构建结果
- \`npm run build\`：成功，${htmlCount} 个 HTML 页面，sitemap ${smCount} 个 URL
- \`node scripts/check-site.mjs\`：全部通过（0 错误）
- 浏览器验收：首页、品牌页、专属客户端目录等 15 类页面在 320px 宽度无横向溢出；筛选、搜索功能可用；控制台无报错

## 六、TASK 038 检查与自动修复记录
40 项检查由脚本与人工抽查覆盖。发现并修复：
1. 首页 320px 宽度横向溢出 5px → 栅格最小列宽改为 min(280px, 100%)
2. 资料库中 FLYV 检测站点一行被误解析为键值 → 修正解析规则
3. 唯兔云限时活动套餐被计为最低月付 → 排除限时套餐
4. “关于本站”中“由站长个人运营”无依据 → 改为“由站长运营”
5. 商业披露中“不会增加读者的购买价格”无依据 → 删除
6. 文章中状态标签定义与 /status/ 判定规则不一致 → 统一
7. 两处否定句中出现“用户评分”“在线率 100%”字样 → 改写，避免被误读为数据
未为通过验收而修改任何状态：无监测数据的品牌保持“待核实”。

## 七、人工待办
1. **部署**到 Cloudflare Pages 并绑定域名、HTTPS、www 跳转
2. **Bing Webmaster Tools** 验证与提交（见 BING-SUBMISSION-GUIDE，全部未做）
3. **IndexNow 首次提交**（部署后执行）
4. **联系邮箱**：/contact/ 目前写明“尚在配置中”，需站长提供真实联系方式
5. **运营主体信息**：如有可公开的运营主体名称，补充到 /about/；届时可增加 Organization 结构化数据
6. **客户端素材**：各品牌客户端真实名称、版本号、图标、2—5 张已打码界面截图、官方下载页地址
7. **订阅政策求证**：向各品牌官方客服确认并更新核实日期
8. **状态数据源**：取得授权的状态接口或合法监测数据后接入
9. **浪网节点延迟原图**补充
10. **图片使用许可**的书面依据
11. **Lighthouse / Core Web Vitals** 实测
12. 其余 ${40 - articles.length} 篇文章按 CONTENT-ROADMAP 分批撰写
13. 上线后记录核心关键词的收录、曝光、点击与排名（目前无任何数据）

## 八、合规说明
未承诺搜索排名；未虚构下载链接、客户端、服务器数量、在线率、政策、价格、测试结果、用户评价；未发布账号、密码、订阅链接或密钥（IndexNow 密钥按协议本应公开）。
`);
