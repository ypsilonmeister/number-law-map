// ストーリー定義と実データとの照合。DOM と three.js に依存しない。
import { EDGE_STYLES } from './map_style.js';

export const STORIES = [
  {
    id: 'S1',
    title: '1/6が真空をのぞく',
    title_en: '1/6 peers into the vacuum',
    nodeIds: ['B2', 'ZETAM1', 'CFTVAC', 'ETA', 'ETA24'],
    edgeTypes: ['導出', '導出', '導出', '導出'],
    text: [
      'ベルヌーイ数 B₂=1/6 は、ゼータ関数の解析接続を通して ζ(−1)=−1/12 に結びつく。',
      '円筒上のカイラル自由ボソンの振動子を正則化すると、その半分の −1/24 が現れる。',
      '振動子の指標は Dedekind η の逆数となり、η の T 変換には位数24の位相がひそむ。',
    ],
    text_en: [
      'The Bernoulli number B₂ = 1/6 is tied to ζ(−1) = −1/12 through the analytic continuation of the zeta function.',
      'Regularizing the oscillators of a chiral free boson on a cylinder yields half of that value, −1/24.',
      'The oscillator character is the reciprocal of the Dedekind η function, and a phase of order 24 hides in the T-transformation of η.',
    ],
    focus: [[0], [1], [2], [2]],
  },
  {
    id: 'S2',
    title: '誤り訂正から巨大な対称性へ',
    title_en: 'From error correction to a monstrous symmetry',
    nodeIds: ['GOLAY', 'LEECH', 'LATCFT', 'MOON', 'MONSTER'],
    edgeTypes: ['導出', '導出', '導出', '導出'],
    text: [
      '長さ24の拡張二元Golay符号から、追加の構成を経て24次元のLeech格子が得られる。',
      '格子をもとに頂点作用素代数を作り、さらにZ₂オービフォールドを施すとムーンシャインの代数へ進む。',
      'その自己同型群が、巨大な有限単純群Monsterである。',
    ],
    text_en: [
      'Starting from the extended binary Golay code of length 24, an additional construction gives the 24-dimensional Leech lattice.',
      'Building a vertex operator algebra from the lattice and then applying a Z₂ orbifold leads to the moonshine algebra.',
      'Its automorphism group is the Monster, an enormous finite simple group.',
    ],
    focus: [[0], [1], [1], [2]],
  },
  {
    id: 'S3',
    title: '同じ24、それは本当につながっている？',
    title_en: 'The same 24: are they really connected?',
    nodeIds: ['ETA24', 'PI3', 'TMF_PI3'],
    edgeTypes: ['数字の一致のみ', '導出'],
    text: [
      'η の T 位相にも、3次元の安定ホモトピー群にも24が現れる。',
      'ただしこの二者の直接の同型や共通機構は、この地図の根拠では示されていない。',
      '一方、球スペクトラムから tmf への単位写像は3次元で同型を与えるので、後半には数学的に確立された接続がある。',
    ],
    text_en: [
      'The number 24 appears both in the T-phase of η and in the third stable homotopy group of spheres.',
      'However, the evidence in this map shows no direct isomorphism or shared mechanism between the two.',
      'By contrast, the unit map from the sphere spectrum to tmf is an isomorphism in degree 3, so the second half is a mathematically established connection.',
    ],
    focus: [[0, 1], [2]],
  },
];

export function findEdgesBetween(edges, a, b) {
  return edges.filter(e => (e.s === a && e.t === b) || (e.s === b && e.t === a));
}

export function validateStories(stories, data) {
  const errors = [];
  if (!Array.isArray(stories) || stories.length === 0) {
    errors.push('stories must be a non-empty array');
    return errors;
  }
  const nodes = Array.isArray(data?.nodes) ? data.nodes : [];
  const edges = Array.isArray(data?.edges) ? data.edges : [];
  const nodeIdsSet = new Set(nodes.map(n => n.id));
  const seenIds = new Set();

  for (let si = 0; si < stories.length; si++) {
    const s = stories[si];
    const tag = s?.id ? `story ${s.id}` : `story[${si}]`;
    if (!s || typeof s !== 'object') {
      errors.push(`${tag}: invalid story object`);
      continue;
    }
    if (typeof s.id !== 'string' || s.id.trim() === '') {
      errors.push(`${tag}: empty id`);
    } else if (seenIds.has(s.id)) {
      errors.push(`${tag}: duplicate id`);
    } else {
      seenIds.add(s.id);
    }

    if (typeof s.title !== 'string' || s.title.trim() === '') {
      errors.push(`${tag}: empty title`);
    }
    if (s.title_en !== undefined && (typeof s.title_en !== 'string' || s.title_en.trim() === '')) {
      errors.push(`${tag}: empty title_en`);
    }

    if (!Array.isArray(s.text) || s.text.length < 2 || s.text.length > 3) {
      errors.push(`${tag}: text must have 2 to 3 sentences`);
    } else {
      for (let i = 0; i < s.text.length; i++) {
        if (typeof s.text[i] !== 'string' || s.text[i].trim() === '') {
          errors.push(`${tag}: text[${i}] is empty`);
        }
      }
    }

    if (s.text_en !== undefined) {
      if (!Array.isArray(s.text_en) || (Array.isArray(s.text) && s.text_en.length !== s.text.length)) {
        errors.push(`${tag}: text_en must match text length`);
      } else {
        for (let i = 0; i < s.text_en.length; i++) {
          if (typeof s.text_en[i] !== 'string' || s.text_en[i].trim() === '') {
            errors.push(`${tag}: text_en[${i}] is empty`);
          }
        }
      }
    }

    if (!Array.isArray(s.nodeIds) || s.nodeIds.length < 2) {
      errors.push(`${tag}: nodeIds must have at least 2 nodes`);
      continue;
    }

    const expectedSteps = s.nodeIds.length - 1;
    if (!Array.isArray(s.edgeTypes) || s.edgeTypes.length !== expectedSteps) {
      errors.push(`${tag}: edgeTypes length must be ${expectedSteps}`);
    }
    if (!Array.isArray(s.focus) || s.focus.length !== expectedSteps) {
      errors.push(`${tag}: focus length must be ${expectedSteps}`);
    } else if (Array.isArray(s.text)) {
      for (let i = 0; i < s.focus.length; i++) {
        const f = s.focus[i];
        if (!Array.isArray(f) || f.length === 0) {
          errors.push(`${tag}: focus[${i}] must be a non-empty array`);
          continue;
        }
        for (const idx of f) {
          if (!Number.isInteger(idx) || idx < 0 || idx >= s.text.length) {
            errors.push(`${tag}: focus[${i}] index ${idx} out of range`);
          }
        }
      }
    }

    for (const id of s.nodeIds) {
      if (!nodeIdsSet.has(id)) {
        errors.push(`${tag}: node ${id} not found in data`);
      }
    }

    for (let i = 0; i < expectedSteps; i++) {
      const a = s.nodeIds[i];
      const b = s.nodeIds[i + 1];
      const expectedType = Array.isArray(s.edgeTypes) ? s.edgeTypes[i] : undefined;

      if (expectedType !== undefined && !Object.hasOwn(EDGE_STYLES, expectedType)) {
        errors.push(`${tag}: edge ${a}-${b} expected type "${expectedType}" is not in EDGE_STYLES`);
      }

      const matched = findEdgesBetween(edges, a, b);
      if (matched.length === 0) {
        errors.push(`${tag}: edge ${a}-${b} not found in data`);
      } else if (matched.length > 1) {
        errors.push(`${tag}: edge ${a}-${b} has ${matched.length} edges in data (expected 1)`);
      } else {
        const actualType = matched[0].type;
        if (!Object.hasOwn(EDGE_STYLES, actualType)) {
          errors.push(`${tag}: edge ${a}-${b} actual type "${actualType}" is not in EDGE_STYLES`);
        }
        if (expectedType !== undefined && actualType !== expectedType) {
          errors.push(`${tag}: edge ${a}-${b} type mismatch (expected "${expectedType}", actual "${actualType}")`);
        }
      }
    }
  }

  return errors;
}
