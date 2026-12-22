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

// ノード種別ごとの形状（map-engine Issue #27）。この地図には人物ノードが無く、種別は
// 「定数・数値／法則・定理・著作／到達点・観測・技術／理論・概念」の4つに読み替える。
// 種別はデータ側に列が無いため、分野・グループ・名前の規則＋明示の例外表で決める（§54）。
export const TYPE_SHAPES = {
  '定数': { shape: 'octahedron', ja: '定数・数値', en: 'Constants & numbers' },
  '法則・定理': { shape: 'plate', ja: '法則・定理・著作', en: 'Laws, theorems & works' },
  '到達点': { shape: 'ring', ja: '到達点・観測・技術', en: 'Milestones, observations & technology' },
  '理論・概念': { shape: 'sphere', ja: '理論・概念', en: 'Theories & concepts' },
};
// 規則だけでは決まらないノードの明示分類（§54で全397件を点検済み）
const TYPE_OVERRIDES = {
  "ABBE_LIMIT": "法則・定理",
  "ABU_ALWAFA_TANGENT": "法則・定理",
  "ARYABHATA_SINE_TABLE": "法則・定理",
  "BACKPROPAGATION": "理論・概念",
  "BHASKARA_I_SINE_APPROX": "法則・定理",
  "BIRUNI_HORIZON_DIP": "到達点",
  "BRAHMAGUPTA_CYCLIC_AREA": "法則・定理",
  "C13": "法則・定理",
  "CHAIN_RULE": "法則・定理",
  "DEEP_LEARNING": "理論・概念",
  "DELTA": "理論・概念",
  "E2": "理論・概念",
  "E4": "理論・概念",
  "E6": "理論・概念",
  "ETA": "理論・概念",
  "ETA24": "理論・概念",
  "EUCLID_GEOM": "法則・定理",
  "FANGCHENG_METHOD": "理論・概念",
  "FLYSPECK_CERTIFICATE": "到達点",
  "HABER_BOSCH": "到達点",
  "HIPPARCHUS_CHORD_TABLE": "法則・定理",
  "IBN_SAHL_REFRACTION": "法則・定理",
  "IRON_SUPERCONDUCTOR_2008": "到達点",
  "J": "理論・概念",
  "KEPLER_CONIC_ORBIT": "法則・定理",
  "KHAYYAM_CUBIC_CONICS": "理論・概念",
  "LIBER_ABACI": "法則・定理",
  "LIU_HUI_COMMENTARY": "法則・定理",
  "LI_ION_BATTERY": "到達点",
  "LLM": "理論・概念",
  "MADHAVA_PI_SERIES": "法則・定理",
  "MADHAVA_SINCOS_SERIES": "法則・定理",
  "MAYNARD_PRIME_CLUSTERS": "法則・定理",
  "MENDEL_COUNTS": "理論・概念",
  "MOD": "理論・概念",
  "MOLE": "到達点",
  "MOON_TMF_DIV": "法則・定理",
  "MOORES_LAW": "法則・定理",
  "NEG_INDEX_METAMATERIAL": "到達点",
  "NINE_CHAPTERS": "法則・定理",
  "ORESME_HARMONIC": "法則・定理",
  "PACK": "法則・定理",
  "PERCEPTRON": "理論・概念",
  "POINCARE_VERIFIED": "到達点",
  "POLYMATH8_GAP_246": "法則・定理",
  "PTOLEMY_ALMAGEST": "法則・定理",
  "REFRIGERATOR": "到達点",
  "REGIO_TRIG": "法則・定理",
  "ROCKET_EQUATION": "法則・定理",
  "SIN_PRODUCT": "法則・定理",
  "SPHERE_PACKING_8D": "法則・定理",
  "SQRT2_IRR": "法則・定理",
  "TMF_DELTA": "法則・定理",
  "TMF_THETA": "理論・概念",
  "TRANSFORMER": "理論・概念",
  "TRIANGULAR_CRITICAL_CROSSING": "法則・定理",
  "TURING_MACHINE": "理論・概念",
  "VON_NEUMANN_ARCH": "理論・概念",
  "X_RAY_DIFFRACTION": "法則・定理",
  "ZETA": "理論・概念",
  "gr": "理論・概念",
  "ppn": "理論・概念"
};
// 特定の数・値を指すノード（分野・名前の規則で拾えないもの）
const CONSTANT_IDS = new Set(["ADAMS_E", "ARCHIMEDES_PI_BOUNDS", "ATOMIC_MASS", "B2", "BERN", "BOND_DISS_EN", "CFTRANK", "CFTVAC", "COPRIME_PROB", "EINSTEIN_AB", "ELEC_AFF", "EN_MULLIKEN", "EN_PAULING", "FIBONACCI", "HONEYCOMB_CONNECTIVE_CONSTANT", "ION_ENERGY", "KW", "LQCD", "MH", "MOLAR_MASS", "MW", "MZ", "PI3", "SLE_TRACE_DIMENSION", "STRING24", "STRING26", "TMF_PI3", "ZETA2", "ZETAM1", "ZU_CHONGZHI_PI", "aG", "ae", "alpha1", "betaPPN", "dmsq", "eddington137", "eps0", "etaN", "gammaPPN", "koide", "lenz", "me", "mp", "numass", "rs", "vev", "xi", "ytop"]);
const LAW_NAME = /(定理|法則|方程式|公式|不等式|予想|原理|仮説|公理|限界|保存則|減弱則|組成則|放射則|の式|式\)|式（|式$|解$|等価性|選択律|オクテット則)/;
const MILESTONE_NAME = /(検出|撮影|観測|実験|望遠鏡|衛星|発見|測定|点火|解読完了|の確立|統計の確立|実証|単離|確定)/;
export const NODE_TYPE_OF = node => {
  const over = TYPE_OVERRIDES[node.id];
  if (over) return over;
  const name = node.name || '';
  if (node.field === '数値参照') return '定数';
  if (CONSTANT_IDS.has(node.id)) return '定数';
  if (node.field === '基本定数' || node.field === '無次元定数') return '定数';
  if (/(定数|プランク長|プランク質量|プランク時間|ボーア半径|シュワルツシルト半径|原子質量定数|円周率|黄金比)/.test(name)) return '定数';
  if (node.group === '技術' || node.group === '計測・実験') return '到達点';
  if (node.field === '観測量') return '到達点';
  if (MILESTONE_NAME.test(name)) return '到達点';
  if (LAW_NAME.test(name)) return '法則・定理';
  return '理論・概念';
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
