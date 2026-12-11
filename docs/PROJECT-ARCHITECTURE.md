# 项目架构（PROJECT-ARCHITECTURE）

更新：2026-12-10｜站点：https://jichangclient.blog/｜框架规范名：Airport Client Authority WORLD INFINITY ULTIMATE（项目自定义规范名，非外部依赖）

## 技术栈
- Astro 5（SSG 静态输出，`trailingSlash: always`）+ TypeScript + Markdown Content Collections
- 原生 CSS（单文件 `src/styles/global.css`），仅 2 处内联 JS：客户端筛选、站内搜索
- 唯一运行依赖：`astro`（图片压缩使用其自带的 sharp）
- 部署：Cloudflare Pages，构建命令 `npm run build`，输出目录 `dist`；`public/_headers`、`public/_redirects` 已就绪

## 目录
```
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
```

## 数据库（均为构建期静态数据）
| 数据库 | 位置 | 说明 |
|---|---|---|
| 品牌 / 套餐 / 客户端 / 测速 | `src/data/generated/brands.json` | 由 build-data 从资料库解析，34 家品牌 |
| 第三方导入政策 | `src/data/brands.ts → subPolicy()` | 逐品牌读取字段 |
| 状态记录 | `src/data/status.ts` | TASK 023 数据结构与判定函数 `evaluate()` |
| 文章 | `src/content/articles` | 14 篇 |
| FAQ | `src/data/faqs.ts` | 80 条 |
| 页面清单 / lastmod | `src/data/pages.ts` | sitemap 与搜索索引共用 |

## 资料来源说明
项目目录初始为空。原始资料取自站长在同级项目中维护的同一份品牌资料库（最新版 2026-12-09）与相关素材，已复制到 `source-data/`，未使用其他博客的正文、FAQ 或文章。

## 更新流程
1. 替换 `source-data/brands/` 中的资料库 MD（如文件名变化，同步修改 build-data.mjs 的 SRC 与 LIBRARY_DATE）
2. 修改 `src/data/site.ts` 的 contentDate / libraryDate 与 `src/data/pages.ts` 中受影响页面的 lastmod
3. `npm run build` → `npm run check:site` → 部署 → `node scripts/indexnow.mjs --submit`
