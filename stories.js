// ストーリー定義と実データとの照合。DOM と three.js に依存しない。
export { findEdgesBetween, validateStories } from './engine/stories_lib.js';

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

