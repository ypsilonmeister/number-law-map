// 地図本体・ガイド再生・OGP 生成で共有する色と線種。DOM と three.js に依存しない。
export const GROUP_COLORS = {
  '数学': 0x4da3ff,
  '物理': 0xffb84d,
  '化学': 0x7dd87d,
  'プロジェクト': 0xff7dd8,
  'ハブ': 0xd8d8d8,
  '数秘術': 0xc96f4a,
  '計測・実験': 0xf2e394,
  '技術': 0x9d6bff,
  '生物・医学': 0x3fd0c9,
};

export const EDGE_STYLES = {
  '導出':          { color: 0xe8eaf2, opacity: 0.85, dash: null,       guideWidth: 4, guideDash: null,       lineStyle: 'solid' },
  '定義':          { color: 0x6ee7d8, opacity: 0.8,  dash: null,       guideWidth: 4, guideDash: null,       lineStyle: 'solid' },
  '近似':          { color: 0xffd166, opacity: 0.75, dash: [3, 2],     guideWidth: 3, guideDash: [3, 2],     lineStyle: 'dashed' },
  '類比':          { color: 0xb39ddb, opacity: 0.5,  dash: [2, 2],     guideWidth: 3, guideDash: [2, 2],     lineStyle: 'dashed' },
  '数字の一致のみ': { color: 0x9aa3bd, opacity: 0.45, dash: [0.8, 1.6], guideWidth: 3, guideDash: [0.4, 1.2], lineStyle: 'dotted' },
};

export function hexColor(n) {
  return '#' + n.toString(16).padStart(6, '0');
}
