// IndexNow 提交脚本（Bing）。默认只做演练（dry-run），加 --submit 才会真正发送请求。
// 只提交“新增、实质修改或删除”的正式页面：通过比较 dist 中各页面主体内容的哈希与上次提交时的记录来判断。
// 状态页的有效期降级等构建时间变化不会触发提交（哈希计算前会去掉生成时间）。
// 用法：
//   npm run build && node scripts/indexnow.mjs            # 演练，列出将提交的 URL
//   npm run build && node scripts/indexnow.mjs --submit   # 正式提交并更新 .indexnow-state.json
//   node scripts/indexnow.mjs --init-key                  # 生成密钥文件（仅首次）
// 注意：IndexNow 返回 200/202 只表示已接收通知，不代表 Bing 已收录。
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HOST = 'jichangclient.blog';
const cfgFile = path.join(root, 'indexnow.config.json');
const stateFile = path.join(root, '.indexnow-state.json');
const args = process.argv.slice(2);

if (args.includes('--init-key')) {
  if (fs.existsSync(cfgFile)) { console.log('密钥已存在：', JSON.parse(fs.readFileSync(cfgFile, 'utf8')).key); process.exit(0); }
  const key = crypto.randomBytes(16).toString('hex');
  fs.writeFileSync(cfgFile, JSON.stringify({ key, keyLocation: `https://${HOST}/${key}.txt` }, null, 2));
  fs.writeFileSync(path.join(root, 'public', `${key}.txt`), key);
  console.log('已生成 IndexNow 密钥文件 public/' + key + '.txt');
  process.exit(0);
}

if (!fs.existsSync(cfgFile)) { console.error('缺少 indexnow.config.json，请先运行 --init-key'); process.exit(1); }
const { key, keyLocation } = JSON.parse(fs.readFileSync(cfgFile, 'utf8'));
const dist = path.join(root, 'dist');
const sm = path.join(dist, 'sitemap.xml');
if (!fs.existsSync(sm)) { console.error('缺少 dist/sitemap.xml，请先运行 npm run build'); process.exit(1); }

const urls = [...fs.readFileSync(sm, 'utf8').matchAll(/<loc>(.+?)<\/loc>/g)].map((m) => m[1]);
const hashOf = (u) => {
  const f = path.join(dist, new URL(u).pathname, 'index.html');
  if (!fs.existsSync(f)) return null;
  const html = fs.readFileSync(f, 'utf8');
  const main = (html.match(/<main[\s\S]*<\/main>/) || [html])[0].replace(/<time datetime="[^"]*T[^"]*">[^<]*<\/time>/g, '');
  return crypto.createHash('sha256').update(main).digest('hex').slice(0, 16);
};
const prev = fs.existsSync(stateFile) ? JSON.parse(fs.readFileSync(stateFile, 'utf8')) : {};
const now = Object.fromEntries(urls.map((u) => [u, hashOf(u)]));
const changed = urls.filter((u) => now[u] && prev[u] !== now[u]);
const removed = Object.keys(prev).filter((u) => !(u in now));
const list = [...changed, ...removed];

console.log(`sitemap 共 ${urls.length} 个 URL；新增/修改 ${changed.length}，删除 ${removed.length}`);
if (!list.length) { console.log('没有需要通知的 URL。'); process.exit(0); }
list.forEach((u) => console.log('  ' + u));
if (!args.includes('--submit')) { console.log('\n演练模式：未发送请求。确认网站已部署且密钥文件可访问后，加 --submit 正式提交。'); process.exit(0); }

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key, keyLocation, urlList: list }),
});
console.log('IndexNow 响应状态：', res.status, res.statusText);
if (res.status === 200 || res.status === 202) {
  fs.writeFileSync(stateFile, JSON.stringify(now, null, 1));
  console.log('通知已被接收（不代表已收录）。已更新 .indexnow-state.json');
} else { console.error('提交未成功，状态未更新。'); process.exit(1); }
