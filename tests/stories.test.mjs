import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { STORIES, validateStories } from '../stories.js';

const data = JSON.parse(readFileSync(new URL('../data.json', import.meta.url), 'utf8'));

test('実データに対して STORIES の照合違反は 0 件', () => {
  const errors = validateStories(STORIES, data);
  assert.deepEqual(errors, []);
});

test('3本の id・title・ノード列・解説文面が Issue #10 の仕様と一致する', () => {
  assert.equal(STORIES.length, 3);

  const [s1, s2, s3] = STORIES;
  assert.equal(s1.id, 'S1');
  assert.equal(s1.title, '1/6が真空をのぞく');
  assert.deepEqual(s1.nodeIds, ['B2', 'ZETAM1', 'CFTVAC', 'ETA', 'ETA24']);
  assert.deepEqual(s1.edgeTypes, ['導出', '導出', '導出', '導出']);
  assert.equal(
    s1.text.join(''),
    'ベルヌーイ数 B₂=1/6 は、ゼータ関数の解析接続を通して ζ(−1)=−1/12 に結びつく。円筒上のカイラル自由ボソンの振動子を正則化すると、その半分の −1/24 が現れる。振動子の指標は Dedekind η の逆数となり、η の T 変換には位数24の位相がひそむ。',
  );

  assert.equal(s2.id, 'S2');
  assert.equal(s2.title, '誤り訂正から巨大な対称性へ');
  assert.deepEqual(s2.nodeIds, ['GOLAY', 'LEECH', 'LATCFT', 'MOON', 'MONSTER']);
  assert.deepEqual(s2.edgeTypes, ['導出', '導出', '導出', '導出']);
  assert.equal(
    s2.text.join(''),
    '長さ24の拡張二元Golay符号から、追加の構成を経て24次元のLeech格子が得られる。格子をもとに頂点作用素代数を作り、さらにZ₂オービフォールドを施すとムーンシャインの代数へ進む。その自己同型群が、巨大な有限単純群Monsterである。',
  );

  assert.equal(s3.id, 'S3');
  assert.equal(s3.title, '同じ24、それは本当につながっている？');
  assert.deepEqual(s3.nodeIds, ['ETA24', 'PI3', 'TMF_PI3']);
  assert.deepEqual(s3.edgeTypes, ['数字の一致のみ', '導出']);
  assert.equal(
    s3.text.join(''),
    'η の T 位相にも、3次元の安定ホモトピー群にも24が現れる。ただしこの二者の直接の同型や共通機構は、この地図の根拠では示されていない。一方、球スペクトラムから tmf への単位写像は3次元で同型を与えるので、後半には数学的に確立された接続がある。',
  );
});

test('壊したデータ: ノード欠落でエラーになる', () => {
  const broken = {
    nodes: data.nodes.filter(n => n.id !== 'TMF_PI3'),
    edges: data.edges,
  };
  const errors = validateStories(STORIES, broken);
  assert.ok(errors.some(e => e.includes('TMF_PI3')), `expected missing node error, got: ${errors}`);
});

test('壊したデータ: 辺欠落でエラーになる', () => {
  const broken = {
    nodes: data.nodes,
    edges: data.edges.filter(e => !((e.s === 'ETA24' && e.t === 'PI3') || (e.s === 'PI3' && e.t === 'ETA24'))),
  };
  const errors = validateStories(STORIES, broken);
  assert.ok(errors.some(e => e.includes('ETA24-PI3') && e.includes('not found')), `got: ${errors}`);
});

test('壊したデータ: 辺重複でエラーになる', () => {
  const dup = data.edges.find(e => (e.s === 'B2' && e.t === 'ZETAM1') || (e.s === 'ZETAM1' && e.t === 'B2'));
  const broken = {
    nodes: data.nodes,
    edges: [...data.edges, { ...dup }],
  };
  const errors = validateStories(STORIES, broken);
  assert.ok(errors.some(e => e.includes('B2-ZETAM1') && e.includes('2 edges')), `got: ${errors}`);
});

test('壊したデータ: 辺の種別変更でエラーになる', () => {
  const broken = {
    nodes: data.nodes,
    edges: data.edges.map(e => (
      ((e.s === 'ETA24' && e.t === 'PI3') || (e.s === 'PI3' && e.t === 'ETA24'))
        ? { ...e, type: '導出' }
        : e
    )),
  };
  const errors = validateStories(STORIES, broken);
  assert.ok(errors.some(e => e.includes('ETA24-PI3') && e.includes('type mismatch')), `got: ${errors}`);
});

test('壊したデータ: EDGE_STYLES に未定義の種別でエラーになる', () => {
  const broken = {
    nodes: data.nodes,
    edges: data.edges.map(e => (
      ((e.s === 'B2' && e.t === 'ZETAM1') || (e.s === 'ZETAM1' && e.t === 'B2'))
        ? { ...e, type: '未知の種別' }
        : e
    )),
  };
  const errors = validateStories(STORIES, broken);
  assert.ok(errors.some(e => e.includes('not in EDGE_STYLES')), `got: ${errors}`);
});

test('壊したストーリー定義: edgeTypes 数不足・id重複・空title・文数違反・focus範囲外でエラーになる', () => {
  const badStories = [
    { ...STORIES[0], edgeTypes: ['導出'] },
    { ...STORIES[0], id: STORIES[0].id, title: '', text: ['1文だけ。'], focus: [[0], [1], [2], [9]] },
  ];
  const errors = validateStories(badStories, data);
  assert.ok(errors.some(e => e.includes('edgeTypes length')));
  assert.ok(errors.some(e => e.includes('duplicate id')));
  assert.ok(errors.some(e => e.includes('empty title')));
  assert.ok(errors.some(e => e.includes('2 to 3 sentences')));
  assert.ok(errors.some(e => e.includes('out of range')));
});
