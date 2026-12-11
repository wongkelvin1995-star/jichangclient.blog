// 将站长提供的原始素材（source-data）压缩后输出到 public/images。只做格式转换与缩放，不修改图片内容。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = (p) => path.join(root, 'public/images', p);
for (const d of ['brands', 'clients', 'screenshots', 'devices', 'speedtests', 'site']) fs.mkdirSync(out(d), { recursive: true });

// 品牌 LOGO：原样复制（站长提供的 webp）
const logoDir = path.join(root, 'source-data/brand-logos');
const manifest = { logos: {}, speedtests: {} };
for (const f of fs.readdirSync(logoDir).filter((f) => f.endsWith('.webp'))) {
  const slug = f === 'muguang-jiasu.webp' ? 'muguang' : f.replace('.webp', '');
  const dest = out(`brands/${slug}-logo.webp`);
  await sharp(path.join(logoDir, f)).resize(192, 192, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } }).webp({ quality: 88 }).toFile(dest);
  manifest.logos[slug] = { file: `/images/brands/${slug}-logo.webp`, width: 192, height: 192, source: `source-data/brand-logos/${f}` };
}

// 节点延迟整理图
const speed = {
  '灵动云 节点延迟图.png': 'lingdongyun',
  '暮光加速 节点延迟图.png': 'muguang',
  'FLYV 节点延迟图.png': 'flyv',
  '隐形人 节点延迟图.png': 'yinxingren',
  '梯子云 节点延迟图.png': 'tiziyun',
};
const sdir = path.join(root, 'source-data/speedtest-images');
for (const [f, slug] of Object.entries(speed)) {
  const name = `${slug}-node-latency-record.webp`;
  const info = await sharp(path.join(sdir, f)).resize({ width: 1200, withoutEnlargement: true }).webp({ quality: 80 }).toFile(out(`speedtests/${name}`));
  manifest.speedtests[slug] = { file: `/images/speedtests/${name}`, width: info.width, height: info.height, bytes: info.size, source: `source-data/speedtest-images/${f}` };
}
fs.mkdirSync(path.join(root, 'src/data/generated'), { recursive: true });
fs.writeFileSync(path.join(root, 'src/data/generated/images.json'), JSON.stringify(manifest, null, 1));
console.log('[build-images]', Object.keys(manifest.logos).length, 'logos,', Object.keys(manifest.speedtests).length, 'speedtest images');
