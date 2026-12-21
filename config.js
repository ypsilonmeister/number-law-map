// 数と法則の関連地図の設定: 色・線種・文案・ラベルはここに寄せ、描画エンジンは engine/ (map-engine) が持つ。
export const PLAY_STEP = 20;
export const INTRO_HIGHLIGHT_NODE = 'B2';
export const EDGE_DEFAULT = '導出';
export const EDGE_DIMMED = '数字の一致のみ';

// 背景の質感（map-engine #12）: 夜空の観測所——経緯線の地球儀のような罫と星図の点（512×512・継ぎ目なしタイル）
export const BACKGROUND_TEXTURE = { src: 'bg_texture.png', opacity: 0.15, tile: 256 };

// UI の色上書き（map-engine #49）: 夜空の観測所——真鍮と星明かりの基調色（ui.css）
export const UI_CSS = 'ui.css';
export const LINEAGE_TYPES = ['導出', '定義']; // 系譜の道でたどる辺の種別

// 地図間リンク（map-engine #59）: AIの関連地図への錨
export const CROSS_MAP_LINKS = {
  'PERCEPTRON': { map: 'ai-map', node: 'PERCEPTRON' },
  'TURING_MACHINE': { map: 'ai-map', node: 'TURING' },
};
export const CROSS_MAP_NAMES = {
  'ai-map': { ja: 'AIの関連地図', en: 'Map of AI' },
};

export const GROUP_COLORS = {
  '数学': 0x4da3ff,
  '物理': 0xffb84d,
  '化学': 0x7dd87d,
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

export const STORAGE_KEY = 'number-law-map:lang';

export const EN_GUIDE_CHARS_PER_SEC = 16;

export const STRINGS = {
  ja: {
    docTitle: '数と法則の関連地図',
    metaDescription: '離れた数が、法則でつながる。同じ数字でも、理由が違えば点線で。数学・化学・物理学の数・定数・法則をたどる3D関連地図。',
    siteTitle: '数と法則の関連地図',
    guideBtn: 'ガイド',
    aboutBtnLabel: 'この地図について',
    aboutBtnCompact: '説明',
    langSwitchAria: 'JA/EN: Switch to English',
    playText: ' 再生',
    pauseText: ' 停止',
    playAria: '再生',
    pauseAria: '停止',
    timeSliderAria: '表示する時期',
    settingsBtn: '表示設定',
    typeFilterLabel: '種別フィルタ:',
    typeFilterAll: 'すべて',
    typeDerivation: '導出',
    typeDefinition: '定義',
    typeApprox: '近似',
    typeAnalogy: '類比',
    typeCoincidence: '数字の一致のみ',
    searchPlaceholder: 'ノード検索（名前・ID）',
    searchAria: 'ノード検索',
    epochOffLabel: 'エポックダイアログを表示しない',
    countLabel: (shown, total) => `ノード ${shown} / ${total}`,
    overviewBtn: '全体へ戻る',
    guideError: 'ガイドのデータが地図と一致しません',
    introAria: '導入',
    introCopy: '離れた数が、法則でつながる。',
    introSub: '同じ数字でも、理由が違えば点線で。',
    introStartBtn: '発端の鎖を見る',
    introExploreBtn: '自由に探索',
    guidePanelAria: 'ストーリーガイド',
    guideStoriesAria: 'ストーリー選択',
    guidePrev: '前へ',
    guidePause: '一時停止',
    guideResume: '再開',
    guideNext: '次へ',
    guideExit: '終了',
    guideAnnounce: (step, total, type, nameA, nameB) => `${step} / ${total}、${type}、${nameA}と${nameB}`,
    guideBasis: (basis) => `根拠: ${basis}`,
    detailDefaultTitle: 'ノードを選んでください',
    detailDefaultBody: '球をクリックすると詳細が出ます。ドラッグで回転、ホイールで拡大縮小。',
    closeBtn: '閉じる',
    detailFieldLine: (field, group) => `分野: ${field}（${group}）`,
    detailYearLine: (yearLabel, conf) => (conf ? `発見年: ${yearLabel}（${conf}）` : `発見年: ${yearLabel}`),
    detailSourceLine: (source, id) => `出所: ${source} / ID: ${id}`,
    detailRelHeading: (hasRel) => (hasRel ? '関係 ' : '関係 なし'),
    detailRelItem: (type, name, basis) => (basis ? `${type} — ${name}（${basis}）` : `${type} — ${name}`),
    wikiLoading: 'Wikipediaを検索中…',
    wikiRead: 'Wikipediaで読む',
    wikiNotFound: 'Wikipediaでは見つかりませんでした',
    wikiError: 'Wikipediaの要約を取得できませんでした',
    wikiSearchLink: (name) => `Wikipediaで『${name}』を検索`,
    aboutBody1: '数学・化学・物理学の数・定数・法則をノードに、関係をエッジに結んだ 3D 関連地図です。数字が同じでも仕組みが別のものは点線で正直に引き、つながりの根拠を見分けられるようにしています。',
    aboutBody2Html: 'エッジは関係の種別ごとに描き分けています：<strong>導出</strong>（白・実線）／<strong>定義</strong>（青緑・実線）／<strong>近似</strong>（黄・破線）／<strong>類比</strong>（紫・破線）／<strong>数字の一致のみ</strong>（灰・点線）。',
    aboutNote1: 'エッジは関係発見年に到達し、かつ両端のノードが出現した後に表示されます。関係発見年がノード発見年より先行する場合も、このルールで安全に扱います。「推定」の年は文献照合前の候補です。',
    aboutNote2: '操作: 球をクリックすると詳細が出ます。ドラッグで回転、ホイールで拡大縮小、球をドラッグして離すとバネで戻ります。「ガイド」では有名な鎖を順になぞれます。',
    epochContinue: 'つづける',
  },
  en: {
    docTitle: 'Map of Numbers and Laws',
    metaDescription: 'Distant numbers, connected by laws. Same number, different reason—shown with a dotted line. A 3D map of numbers, constants, and laws across math, chemistry, and physics.',
    siteTitle: 'Map of Numbers and Laws',
    guideBtn: 'Guide',
    aboutBtnLabel: 'About this map',
    aboutBtnCompact: 'About',
    langSwitchAria: 'JA/EN: 日本語に切り替え',
    playText: ' Play',
    pauseText: ' Pause',
    playAria: 'Play',
    pauseAria: 'Pause',
    timeSliderAria: 'Timeline position',
    settingsBtn: 'Display settings',
    typeFilterLabel: 'Relation filter:',
    typeFilterAll: 'All',
    typeDerivation: 'Derivation',
    typeDefinition: 'Definition',
    typeApprox: 'Approximation',
    typeAnalogy: 'Analogy',
    typeCoincidence: 'Numerical coincidence only',
    searchPlaceholder: 'Search nodes (name or ID)',
    searchAria: 'Search nodes',
    epochOffLabel: 'Hide epoch cards',
    countLabel: (shown, total) => `Nodes: ${shown} / ${total}`,
    overviewBtn: 'Reset view',
    guideError: 'Guide data does not match the map',
    introAria: 'Introduction',
    introCopy: 'Distant numbers, connected by laws.',
    introSub: 'Same number, different reason—shown with a dotted line.',
    introStartBtn: 'Watch the origin chain',
    introExploreBtn: 'Explore freely',
    guidePanelAria: 'Story guide',
    guideStoriesAria: 'Select a story',
    guidePrev: 'Prev',
    guidePause: 'Pause',
    guideResume: 'Resume',
    guideNext: 'Next',
    guideExit: 'Exit',
    guideAnnounce: (step, total, type, nameA, nameB) => `Step ${step} of ${total}: ${type} between ${nameA} and ${nameB}`,
    guideBasis: (basis) => `Basis: ${basis}`,
    detailDefaultTitle: 'Select a node',
    detailDefaultBody: 'Click a sphere to view details. Drag to rotate, scroll to zoom.',
    closeBtn: 'Close',
    detailFieldLine: (field, group) => `Field: ${field} (${group})`,
    detailYearLine: (yearLabel, conf) => (conf ? `Discovered: ${yearLabel} (${conf})` : `Discovered: ${yearLabel}`),
    detailSourceLine: (source, id) => `Source: ${source} / ID: ${id}`,
    detailRelHeading: (hasRel) => (hasRel ? 'Relations' : 'Relations: none'),
    detailRelItem: (type, name, basis) => (basis ? `${type} — ${name} (${basis})` : `${type} — ${name}`),
    wikiLoading: 'Searching Wikipedia…',
    wikiRead: 'Read on Wikipedia',
    wikiNotFound: 'No Wikipedia article found',
    wikiError: 'Could not load Wikipedia summary',
    wikiSearchLink: (name) => `Search Wikipedia for "${name}"`,
    aboutBody1: 'A 3D map connecting numbers, constants, and laws across mathematics, chemistry, and physics as nodes and relations as edges. Coincidences that share a number without a shared mechanism are honestly drawn as dotted lines so you can tell why two nodes connect.',
    aboutBody2Html: 'Edges are styled by relation type: <strong>Derivation</strong> (white, solid) / <strong>Definition</strong> (teal, solid) / <strong>Approximation</strong> (yellow, dashed) / <strong>Analogy</strong> (purple, dashed) / <strong>Numerical coincidence only</strong> (gray, dotted).',
    aboutNote1: 'An edge appears once its discovery year is reached and both endpoint nodes have appeared. Even when a relation\'s year precedes a node\'s year, this rule handles it safely. Years marked "Estimated" are preliminary prior to literature verification.',
    aboutNote2: 'Controls: Click a sphere for details. Drag to rotate, scroll to zoom, and drag-and-release a sphere to see it spring back. Use "Guide" to follow famous chains step by step.',
    epochContinue: 'Continue',
  },
};

export const TYPE_LABELS = {
  '導出': { ja: '導出', en: 'Derivation' },
  '定義': { ja: '定義', en: 'Definition' },
  '近似': { ja: '近似', en: 'Approximation' },
  '類比': { ja: '類比', en: 'Analogy' },
  '数字の一致のみ': { ja: '数字の一致のみ', en: 'Numerical coincidence only' },
};

export const GROUP_LABELS = {
  '数学': { ja: '数学', en: 'Math' },
  '物理': { ja: '物理', en: 'Physics' },
  '化学': { ja: '化学', en: 'Chemistry' },
  'ハブ': { ja: 'ハブ', en: 'Hub' },
  '数秘術': { ja: '数秘術', en: 'Numerology' },
  '計測・実験': { ja: '計測・実験', en: 'Measurement & Experiment' },
  '技術': { ja: '技術', en: 'Technology' },
  '生物・医学': { ja: '生物・医学', en: 'Biology & Medicine' },
};

export const CONF_LABELS = {
  '確実': { ja: '確実', en: 'Verified' },
  '推定': { ja: '推定', en: 'Estimated' },
  'プロジェクト': { ja: 'プロジェクト', en: 'Project' },
  '表示用ハブ': { ja: '表示用ハブ', en: 'Display hub' },
};
