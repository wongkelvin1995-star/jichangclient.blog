import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { site } from '../data/site';
import { staticPages, brandPages } from '../data/pages';
import { ymd } from '../data/content';

// 只收录有实际内容、允许索引、Canonical 一致的正式页面；不含 /search/、404 与索引 JSON
export const GET: APIRoute = async () => {
  const articles = (await getCollection('articles')).map((a) => ({ path: `/articles/${a.id}/`, lastmod: ymd(a.data.updatedDate) }));
  const all = [...staticPages, ...brandPages, ...articles];
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${all
    .map((p) => `  <url><loc>${site.url}${p.path}</loc><lastmod>${p.lastmod}</lastmod></url>`)
    .join('\n')}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
