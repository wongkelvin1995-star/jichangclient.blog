# 技术 SEO 审计（TECHNICAL-SEO-AUDIT）

审计方式：`node scripts/check-site.mjs`（对 dist 全量检查）+ 浏览器抽查。日期：2026-12-10。

| 项目 | 结果 |
|---|---|
| HTML 页面数 | 84 |
| 独立 Title / Description | 全部唯一 |
| 每页唯一 H1 | 通过 |
| Canonical | 可索引页均为 https://jichangclient.blog + 路径；noindex 页不输出 |
| Sitemap | /sitemap.xml，82 个 URL，与可索引页面一一对应，含 lastmod |
| Robots.txt | 与指定内容一致 |
| IndexNow | 密钥文件已输出；提交脚本就绪，**尚未提交**（需部署后执行） |
| Open Graph | 全站输出 |
| 结构化数据 | WebSite + ItemList（首页）、ItemList（目录）、Article（文章）、WebPage + Brand（品牌页）、BreadcrumbList（除首页外）；无 Person / Review / AggregateRating |
| 图片 ALT / 宽高 / 图注 | 通过 |
| 站内链接 | 无死链，均带结尾斜杠 |
| 外部链接 | 仅 34 条推广链接，rel="sponsored nofollow noopener" |
| 404 | dist/404.html（Cloudflare Pages 自动返回 404 状态） |
| 301 | public/_redirects（少量别名路径）；www → 根域、HTTP → HTTPS 需在 Cloudflare 配置 |
| 静态可读正文 | 所有正文、表格、FAQ 均在 HTML 中；筛选只做显示隐藏 |
| 个人作者 / 其他域名残留 | 未检出 |
| 凭证泄漏 | 未检出（推广链接中的推广码属公开推广参数） |

## 未实测项（人工待办）
- Lighthouse / Core Web Vitals：未运行。页面为纯静态 HTML + 单个 CSS，首屏无大图（品牌页首图为 88px LOGO）。LCP ≤ 2.5s、INP ≤ 200ms、CLS ≤ 0.1 为工程目标，需部署后用 PageSpeed Insights 实测。
- HTTPS、真实 404 状态码、重定向：需部署后验证。
