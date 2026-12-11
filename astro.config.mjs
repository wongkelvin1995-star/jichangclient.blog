import { defineConfig } from 'astro/config';

// 静态站点（SSG），兼容 Cloudflare Pages：构建命令 npm run build，输出目录 dist
export default defineConfig({
  site: 'https://jichangclient.blog',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  compressHTML: true,
});
