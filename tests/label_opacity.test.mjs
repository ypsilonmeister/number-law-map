import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LABEL, isMajor, labelEmphasis, labelOpacity } from '../engine/label_opacity.js';

const data = JSON.parse(readFileSync(new URL('../data.json', import.meta.url), 'utf8'));
const DISTS = [0, 49, 60, 90, 118, 150, 170, 205, 500];
const DIMS = [1, 0.35, 0.18, 0.1];
const at = (over) => labelOpacity({
  major: false, deg: 2, dist: 118, dim: 1, appear: 1, emphasis: 0, ...over,
});
const emph = (over) => labelEmphasis({
  hovered: false, selected: false, searchHit: false, spawnLeft: 0, ...over,
});
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-12, `${a} != ${b}`);

test('主要ノードは次数3以上かハブ', () => {
  assert.equal(isMajor(3, '数学'), true);
  assert.equal(isMajor(2, '数学'), false);
  assert.equal(isMajor(0, 'ハブ'), true);
});

test('主要ノードは平常時、距離によらず 0.95 × max(dim, 0.35)', () => {
  for (const dist of DISTS) {
    for (const dim of DIMS) close(at({ major: true, deg: 5, dist, dim }), 0.95 * Math.max(dim, 0.35));
  }
});

test('低次数ノードは遠いほど薄く、次数1 < 次数2 < 主要', () => {
  let prev = Infinity;
  for (const dist of DISTS) {
    const d1 = at({ deg: 1, dist }), d2 = at({ deg: 2, dist }), major = at({ major: true, deg: 3, dist });
    assert.ok(d1 < d2 && d2 < major, `dist=${dist}: ${d1} ${d2} ${major}`);
    assert.ok(d2 <= prev, `dist=${dist} で濃くなった`);
    prev = d2;
  }
  assert.ok(at({ dist: 49 }) > at({ dist: 205 }));
  for (let dist = 49; dist <= 205; dist++) assert.ok(at({ deg: 1, dist }) >= 0.2, `dist=${dist}`);
});

test('強調中は次数・距離・減光に関係なく 0.95', () => {
  for (const key of ['hovered', 'selected', 'searchHit']) {
    close(at({ deg: 1, dist: 205, dim: 0.1, emphasis: emph({ [key]: true }) }), 0.95);
  }
});

test('未出現（appear = 0）なら強調中でも 0', () => {
  assert.equal(at({ appear: 0, emphasis: 1 }), 0);
  assert.equal(at({ major: true, appear: 0, emphasis: 1 }), 0);
});

test('出現直後の強調は単調に下がり、0 で平常値に一致する', () => {
  let prev = 1;
  for (let i = 25; i >= 0; i--) {
    const e = emph({ spawnLeft: i / 10 });
    assert.ok(e <= prev && e >= 0, `spawnLeft=${i / 10}: ${e}`);
    prev = e;
  }
  assert.equal(emph({ spawnLeft: LABEL.spawnHold }), 1);
  assert.equal(emph({ spawnLeft: LABEL.spawnFade }), 1);
  assert.equal(emph({ spawnLeft: LABEL.spawnFade + 1 }), 1);
  assert.equal(emph({ spawnLeft: 0 }), 0);
  assert.equal(emph({ spawnLeft: -1 }), 0);
  close(at({ emphasis: emph({ spawnLeft: 0 }) }), at({}));
});

test('次数0は次数1と同じ係数', () => {
  for (const dist of DISTS) close(at({ deg: 0, dist }), at({ deg: 1, dist }));
});

test('data.json の全ノードで、出現後の不透明度は 0 より大きい', () => {
  const degree = new Map(data.nodes.map(n => [n.id, 0]));
  for (const e of data.edges) {
    degree.set(e.s, degree.get(e.s) + 1);
    degree.set(e.t, degree.get(e.t) + 1);
  }
  assert.ok(data.nodes.length > 0);
  for (const n of data.nodes) {
    const deg = degree.get(n.id);
    for (const dist of DISTS) {
      for (const dim of DIMS) {
        const o = at({ major: isMajor(deg, n.group), deg, dist, dim });
        assert.ok(o > 0, `${n.id} dist=${dist} dim=${dim}: ${o}`);
      }
    }
  }
});
