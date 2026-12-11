/**
 * 站内绘制的品牌标识（渐变线条风格，64×64）。
 * 仅用于资料库未提供 LOGO 素材的品牌，由本站绘制，不是品牌官方 LOGO。
 * 取得真实 LOGO 后放入 source-data/brand-logos/ 即自动替换。
 */
export interface Mark { from: string; to: string; body: string }
const cloud = 'M20 42h25a9 9 0 0 0 1-18 13 13 0 0 0-25-3 10.500 10.500 0 0 0-1 21z';

export const marks: Record<string, Mark> = {
  jilianyun: { from: '#8ec5ff', to: '#c4a5ff', body: '<rect x="11" y="24" width="25" height="16" rx="8"/><rect x="28" y="24" width="25" height="16" rx="8"/>' },
  guangnianti: { from: '#ffd27a', to: '#ff9ec7', body: '<path d="M21 54l9-40M43 54l-9-40M23.500 44h17M26 33h12M28.500 22h7"/><circle cx="48" cy="14" r="3" fill="url(#G)" stroke="none"/><path d="M12 18l2 4 4 2-4 2-2 4-2-4-4-2 4-2z" fill="url(#G)" stroke="none" opacity=".7"/>' },
  yuzhouyun: { from: '#9aa8ff', to: '#e3a1ff', body: '<circle cx="32" cy="32" r="12"/><ellipse cx="32" cy="32" rx="25" ry="8" transform="rotate(-22 32 32)"/><circle cx="50" cy="14" r="2" fill="url(#G)" stroke="none"/>' },
  ermaoyun: { from: '#ffb6a3', to: '#ffd98a', body: '<path d="M10 40V21l8 7h7l8-7v19a11.500 11.500 0 0 1-23 0z"/><path d="M38 44V31l5 4.500h5l5-4.500v13a7.500 7.500 0 0 1-15 0z"/><path d="M17 38h.1M26 38h.1"/>' },
  yifanyun: { from: '#7fe0d0', to: '#8ebcff', body: '<path d="M15 27a18 18 0 0 1 32-6M48 11v10H38"/><path d="M49 37a18 18 0 0 1-32 6M16 53V43h10"/>' },
  edgenova: { from: '#7ad7ff', to: '#9d9bff', body: '<path d="M32 10l19 11v22L32 54 13 43V21z"/><path d="M32 32V10M32 32l19 11M32 32L13 43" opacity=".6"/><circle cx="32" cy="32" r="3.500" fill="url(#G)" stroke="none"/><circle cx="32" cy="10" r="3" fill="url(#G)" stroke="none"/><circle cx="51" cy="43" r="3" fill="url(#G)" stroke="none"/><circle cx="13" cy="43" r="3" fill="url(#G)" stroke="none"/>' },
  kexinyun: { from: '#86e3a8', to: '#7cc8ff', body: '<path d="M32 9l18 6v15c0 12-8 20-18 24-10-4-18-12-18-24V15z"/><path d="M23 31l7 7 12-13"/>' },
  sujie: { from: '#ff9fb5', to: '#ffc38a', body: '<path d="M10 22h26M16 32h34M10 42h20"/><path d="M43 23l9 9-9 9"/>' },
  kuaili: { from: '#ffb37a', to: '#ff8fa8', body: '<path d="M11 13l11 9h20l11-9-5 23-16 17-16-17z"/><path d="M25 31h.1M39 31h.1M29 43h6"/>' },
  liulianyun: { from: '#cfe27a', to: '#8fd6a0', body: '<ellipse cx="32" cy="36" rx="16" ry="19"/><path d="M32 19c-6 8-6 26 0 34M32 19c6 8 6 26 0 34" opacity=".6"/><path d="M32 12V7M20 20l-4-4M44 20l4-4M14 34H9M50 34h5M17 49l-4 3M47 49l4 3"/>' },
  shandianyun: { from: '#ffe07a', to: '#ffa3c4', body: '<path d="M37 8L15 37h15l-4 19 23-30H34z" fill="url(#G)" fill-opacity=".18"/>' },
  huanqiuyun: { from: '#7fd6ff', to: '#8be0c0', body: '<circle cx="32" cy="32" r="22"/><path d="M10 32h44M32 10c-11 9-11 35 0 44M32 10c11 9 11 35 0 44" opacity=".7"/>' },
  shenxingyun: { from: '#c9a8ff', to: '#8fc3ff', body: `<path d="${cloud}" transform="translate(4 -4)"/><path d="M8 48h20M14 55h26"/>` },
  yunjieyun: { from: '#9fd0ff', to: '#f3b3e6', body: `<path d="${cloud}" transform="translate(0 -6)"/><path d="M8 47h48"/><path d="M17 55h30" opacity=".6"/>` },
};
