# 机场客户端（jichangclient.blog）

机场品牌专属客户端导航、第三方导入政策与服务器状态核查门户。Astro 静态站点，兼容 Cloudflare Pages。

```powershell
npm install
npm run dev          # 本地开发
npm run build        # 解析资料库并构建到 dist/
npm run check:site   # 全站自动检查（需先 build）
node scripts/generate-docs.mjs      # 重新生成 docs/ 交付文档
node scripts/build-images.mjs       # 素材变更后重新压缩图片
node scripts/indexnow.mjs           # IndexNow 演练；加 --submit 正式提交（部署后）
```

- 原始资料在 `source-data/`，网站数据全部由 `scripts/build-data.mjs` 从中解析，不手写品牌事实。
- 资料没有的信息显示“暂无资料 / 待核实”，请勿以推测补全。
- 文档见 `docs/`，从 `docs/FINAL-ACCEPTANCE-REPORT.md` 开始阅读。
