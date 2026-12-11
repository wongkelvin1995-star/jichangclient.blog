import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { staticPages, brandPages } from '../data/pages';
import { faqs } from '../data/faqs';

export const GET: APIRoute = async () => {
  const articles = (await getCollection('articles')).map((a) => ({ u: `/articles/${a.id}/`, t: a.data.title, k: a.data.description, c: '文章' }));
  const items = [
    ...brandPages.map((p) => ({ u: p.path, t: p.title, k: p.keywords || '', c: '品牌' })),
    ...staticPages.map((p) => ({ u: p.path, t: p.title, k: p.keywords || '', c: '栏目' })),
    ...articles,
    ...faqs.map((f) => ({ u: `/faq/#${f.id}`, t: f.q, k: f.a, c: '常见问题' })),
  ];
  return new Response(JSON.stringify(items), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
