import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  START_YEAR,
  PROLOGUE_TICKS,
  PLAY_STEP,
  formatYear,
  timeLabelText,
  epochTimeline,
  playStartYear,
  nextPlayYear,
  epochsBetween,
  epochCardView,
} from '../engine/epoch.js';

const data = JSON.parse(fs.readFileSync(new URL('../data.json', import.meta.url), 'utf8'));

test('formatYear は null・負の年・正の年を詳細パネルと同じ表記にする', () => {
  assert.equal(formatYear(null), '—');
  assert.equal(formatYear(-2000), '紀元前2000年');
  assert.equal(formatYear(628), '628');
  assert.equal(formatYear(1614), '1614');
});

test('timeLabelText は開始状態・紀元前・紀元後を適切に表記する', () => {
  assert.equal(timeLabelText(START_YEAR), 'はじまり');
  assert.equal(timeLabelText(-2000), '紀元前2000年');
  assert.equal(timeLabelText(628), '628 年まで');
  assert.equal(timeLabelText(1614), '1614 年まで');
});

test('epochTimeline は epoch あり・year 非 null を年順に並べ、同年はデータ順を保つ', () => {
  const sample = [
    { id: 'A', year: 1900, epoch: 'first-1900' },
    { id: 'B', year: 1800, epoch: null },
    { id: 'C', year: null, epoch: 'no-year' },
    { id: 'D', year: -2000, epoch: 'bce' },
    { id: 'E', year: 1900, epoch: 'second-1900' },
    { id: 'F', year: 1614, epoch: '' },
  ];
  const tl = epochTimeline(sample);
  assert.deepEqual(tl.map(n => n.id), ['D', 'A', 'E']);
});

test('playStartYear は下限・上限で最初から、途中や序章の途中はそのまま返す', () => {
  const range = { min: 1600, max: 2026 };
  assert.equal(playStartYear(1600, range), START_YEAR);
  assert.equal(playStartYear(2026, range), START_YEAR);
  assert.equal(playStartYear(2050, range), START_YEAR);
  assert.equal(playStartYear(1900, range), 1900);
  assert.equal(playStartYear(1601, range), 1601);
  assert.equal(playStartYear(START_YEAR, range), START_YEAR);
  assert.equal(playStartYear(-2000, range), -2000);
  assert.equal(playStartYear(628, range), 628);
  assert.equal(playStartYear(1545, range), 1545);
});

test('nextPlayYear は序章をエポック年で進め、PLAY_STEP 刻みでも次のエポック年で止まり、上限で止まる', () => {
  const tl = epochTimeline(data.nodes);
  const range = { min: 1600, max: 2026 };
  assert.equal(nextPlayYear(START_YEAR, tl, range), -2000);
  assert.equal(nextPlayYear(-2000, tl, range), -500);
  assert.equal(nextPlayYear(-500, tl, range), -300);
  assert.equal(nextPlayYear(-300, tl, range), -250);
  assert.equal(nextPlayYear(-250, tl, range), 628);
  assert.equal(nextPlayYear(628, tl, range), 1545);
  assert.equal(nextPlayYear(1545, tl, range), 1600);
  // 1600 の次はエポック年 1611 が PLAY_STEP の範囲内にあるため、そこで止まる
  assert.equal(nextPlayYear(1600, tl, range), 1611);
  // 1930→1935 の間に 1931・1933・1935 の3件があるため、順に止まってから進む
  assert.equal(nextPlayYear(1930, tl, range), 1931);
  assert.equal(nextPlayYear(1931, tl, range), 1933);
  assert.equal(nextPlayYear(1933, tl, range), 1935);
  // 上限で止まる
  assert.equal(nextPlayYear(2025, tl, range), 2026);
  assert.equal(nextPlayYear(2026, tl, range), 2026);
  assert.equal(PROLOGUE_TICKS, 20);
});

test('epochsBetween は (prev, next] の半開区間で抽出し、同年の複数件を順序通りに返す', () => {
  const tl = [
    { id: 'E1', year: 1900, epoch: 'a' },
    { id: 'E2', year: 1931, epoch: 'b' },
    { id: 'E3', year: 1931, epoch: 'c' },
    { id: 'E4', year: 1935, epoch: 'd' },
  ];
  assert.deepEqual(epochsBetween(tl, 1900, 1931).map(n => n.id), ['E2', 'E3']);
  assert.deepEqual(epochsBetween(tl, 1931, 1931).map(n => n.id), []);
  assert.deepEqual(epochsBetween(tl, 1935, 1930).map(n => n.id), []);
  assert.deepEqual(epochsBetween(tl, START_YEAR, 1900).map(n => n.id), ['E1']);
});

test('実データ通し再生: 全エポックが年代順に1回ずつ発火し、1段の hits は停止年と一致する（件数上限なし）', () => {
  const tl = epochTimeline(data.nodes);
  assert.ok(tl.length >= 18, `expected >= 18 epochs, got ${tl.length}`);
  const range = { min: 1600, max: 2026 };

  let cur = playStartYear(range.max, range);
  assert.equal(cur, START_YEAR);

  const fired = [];
  let steps = 0;
  while (cur < range.max) {
    const next = nextPlayYear(cur, tl, range);
    assert.ok(next > cur, `must advance: ${cur} -> ${next}`);
    const hits = epochsBetween(tl, cur, next);
    for (const h of hits) {
      assert.equal(h.year, next, `hit ${h.id} (${h.year}) does not match stop year ${next}`);
    }
    fired.push(...hits);
    cur = next;
    steps++;
    assert.ok(steps < 500, 'playback did not terminate');
  }

  assert.equal(cur, range.max);
  assert.deepEqual(fired.map(n => n.id), tl.map(n => n.id));
  for (let i = 1; i < fired.length; i++) {
    assert.ok(fired[i].year >= fired[i - 1].year);
  }
});

test('途中再開: 1900年から再生すると 1900年より後のエポックのみ年代順に発火する', () => {
  const tl = epochTimeline(data.nodes);
  const range = { min: 1600, max: 2026 };

  let cur = playStartYear(1900, range);
  assert.equal(cur, 1900);

  const fired = [];
  while (cur < range.max) {
    const next = nextPlayYear(cur, tl, range);
    fired.push(...epochsBetween(tl, cur, next));
    cur = next;
  }

  const expected = tl.filter(n => n.year > 1900);
  assert.equal(fired[0].year, 1903);
  assert.equal(fired[0].id, 'ROCKET_EQUATION');
  assert.deepEqual(fired.map(n => n.id), expected.map(n => n.id));
});

test('同年複数件の通し再生（合成データ N=2, N=3）: 各年1回の停止でデータ順に全件発火する', () => {
  const augmented = [
    ...data.nodes,
    { id: 'PARSONS_X', name: '合成パーソンズ', year: 1884, epoch: '合成1884-2件目' },
    { id: 'X1', name: '合成1909-2', year: 1909, epoch: '合成1909-2件目' },
    { id: 'X2', name: '合成1909-3', year: 1909, epoch: '合成1909-3件目' },
  ];
  const tl = epochTimeline(augmented);
  const range = { min: 1600, max: 2026 };

  let cur = playStartYear(range.max, range);
  assert.equal(cur, START_YEAR);

  const fired = [];
  const hitsByYear = new Map();
  let steps = 0;
  while (cur < range.max) {
    const next = nextPlayYear(cur, tl, range);
    assert.ok(next > cur, `must advance: ${cur} -> ${next}`);
    const hits = epochsBetween(tl, cur, next);
    if (hits.length > 0) {
      for (const h of hits) {
        assert.equal(h.year, next);
      }
      assert.equal(hitsByYear.has(next), false, `year ${next} stopped more than once`);
      hitsByYear.set(next, hits.map(h => h.id));
    }
    fired.push(...hits);
    cur = next;
    steps++;
    assert.ok(steps < 500, 'playback did not terminate');
  }

  assert.deepEqual(hitsByYear.get(1884), ['VANT_HOFF', 'PARSONS_TURBINE', 'PARSONS_X']);
  assert.deepEqual(hitsByYear.get(1909), ['HABER_BOSCH', 'X1', 'X2']);
  assert.deepEqual(fired.map(n => n.id), tl.map(n => n.id));
  assert.equal(new Set(fired.map(n => n.id)).size, tl.length);
});

test('キュー連続表示シミュレーション: epochCardView が N=1, N=2, N=3 のカウンタとボタン表示を返す', () => {
  function simulateQueue(hits) {
    const queue = [...hits];
    const batchTotal = queue.length;
    const shown = [];
    while (queue.length > 0) {
      const head = queue[0];
      const { counter, actionLabel } = epochCardView(queue.length, batchTotal);
      shown.push({ id: head.id, counter, actionLabel });
      queue.shift();
    }
    return shown;
  }

  assert.deepEqual(simulateQueue([{ id: 'S' }]), [
    { id: 'S', counter: '', actionLabel: 'つづける' },
  ]);
  assert.deepEqual(simulateQueue([{ id: 'A' }, { id: 'B' }]), [
    { id: 'A', counter: '1 / 2', actionLabel: '次へ' },
    { id: 'B', counter: '2 / 2', actionLabel: 'つづける' },
  ]);
  assert.deepEqual(simulateQueue([{ id: 'A' }, { id: 'B' }, { id: 'C' }]), [
    { id: 'A', counter: '1 / 3', actionLabel: '次へ' },
    { id: 'B', counter: '2 / 3', actionLabel: '次へ' },
    { id: 'C', counter: '3 / 3', actionLabel: 'つづける' },
  ]);
});

test('同年複数件の途中再開（合成データ N=3）: 当該年からは発火せず、前年からは1段で全3件発火する', () => {
  const augmented = [
    ...data.nodes,
    { id: 'X1', name: '合成1909-2', year: 1909, epoch: '合成1909-2件目' },
    { id: 'X2', name: '合成1909-3', year: 1909, epoch: '合成1909-3件目' },
  ];
  const tl = epochTimeline(augmented);
  const range = { min: 1600, max: 2026 };

  // 1909年から再開: 1909年の3件はどれも発火しない
  let cur = playStartYear(1909, range);
  assert.equal(cur, 1909);
  const firedFrom1909 = [];
  while (cur < range.max) {
    const next = nextPlayYear(cur, tl, range);
    firedFrom1909.push(...epochsBetween(tl, cur, next));
    cur = next;
  }
  const ids1909 = new Set(['HABER_BOSCH', 'X1', 'X2']);
  assert.equal(firedFrom1909.some(n => ids1909.has(n.id)), false);
  assert.deepEqual(firedFrom1909.map(n => n.id), tl.filter(n => n.year > 1909).map(n => n.id));

  // 1908年から再開: 最初の1段で1909年に止まり、3件すべて発火する
  const start1908 = playStartYear(1908, range);
  assert.equal(start1908, 1908);
  const firstNext = nextPlayYear(start1908, tl, range);
  assert.equal(firstNext, 1909);
  assert.deepEqual(
    epochsBetween(tl, start1908, firstNext).map(n => n.id),
    ['HABER_BOSCH', 'X1', 'X2'],
  );
});

test('epochCardView の境界値・防御クランプ', () => {
  assert.deepEqual(epochCardView(1, 1), { counter: '', actionLabel: 'つづける' });
  assert.deepEqual(epochCardView(2, 2), { counter: '1 / 2', actionLabel: '次へ' });
  assert.deepEqual(epochCardView(1, 2), { counter: '2 / 2', actionLabel: 'つづける' });
  assert.deepEqual(epochCardView(3, 3), { counter: '1 / 3', actionLabel: '次へ' });
  assert.deepEqual(epochCardView(0, 0), { counter: '', actionLabel: 'つづける' });
  // クランプ: position は 1..total の範囲に収まる
  assert.deepEqual(epochCardView(0, 3), { counter: '3 / 3', actionLabel: 'つづける' });
  assert.deepEqual(epochCardView(5, 3), { counter: '1 / 3', actionLabel: '次へ' });
});

test('epochCardView は lang=en で Next / Continue を返す', () => {
  assert.equal(epochCardView(1, 1, 'en').actionLabel, 'Continue');
  assert.equal(epochCardView(2, 2, 'en').actionLabel, 'Next');
  assert.equal(epochCardView(1, 2, 'en').actionLabel, 'Continue');
  assert.equal(epochCardView(2, 2, 'en').counter, '1 / 2');
});
