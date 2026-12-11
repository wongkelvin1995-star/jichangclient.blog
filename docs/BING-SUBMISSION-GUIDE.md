# Bing 提交与运营清单（BING-SUBMISSION-GUIDE）

**当前状态：网站尚未部署，以下全部为人工待办，没有任何一项已经完成。不存在已收录、已排名或后台检查结果。**

## 部署
1. Cloudflare Pages 新建项目，构建命令 `npm run build`，输出目录 `dist`，Node 20+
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
```
npm run build
node scripts/indexnow.mjs            # 演练
node scripts/indexnow.mjs --submit   # 正式提交
```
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
