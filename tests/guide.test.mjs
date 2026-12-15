import test from 'node:test';
import assert from 'node:assert/strict';
import { STORIES } from '../stories.js';
import {
  createGuideState,
  start,
  select,
  next,
  prev,
  togglePause,
  showOverview,
  exit,
  setReduced,
  tick,
  stepDuration,
  computeFocusCamera,
  computeOverviewCamera,
  isOccludingNode,
  computeEdgeTagPos,
} from '../engine/guide.js';

// ---- 状態遷移 ----

test('端での前へ・次へ、一時停止中は進まない、末尾で止まる', () => {
  let st = createGuideState();
  st = start(st, STORIES, 'S3'); // 2ステップ (0, 1)
  assert.equal(st.active, true);
  assert.equal(st.storyId, 'S3');
  assert.equal(st.step, 0);
  assert.equal(st.paused, false);

  // 先頭での前へは無効
  assert.deepEqual(prev(st, STORIES), st);

  // 自動送り時間: max(8, chars/7)
  const d0 = stepDuration(STORIES[2], 0);
  assert.ok(d0 >= 8);
  st = tick(st, STORIES, d0 - 0.1);
  assert.equal(st.step, 0);
  st = tick(st, STORIES, 0.2);
  assert.equal(st.step, 1);
  assert.equal(st.elapsed, 0);

  // 末尾での次へと自動送りは止まる
  assert.deepEqual(next(st, STORIES), st);
  const afterTick = tick(st, STORIES, 30);
  assert.equal(afterTick.step, 1);

  // 前へで戻り、一時停止中は tick で進まない
  st = prev(st, STORIES);
  assert.equal(st.step, 0);
  st = togglePause(st);
  assert.equal(st.paused, true);
  const pausedAfter = tick(st, STORIES, 100);
  assert.equal(pausedAfter.step, 0);
  assert.equal(pausedAfter.elapsed, 0);
});

test('全体表示の遷移表（動きを減らす設定 OFF）', () => {
  let st = start(createGuideState({ reduced: false }), STORIES, 'S1');
  st = next(st, STORIES); // step=1, paused=false

  // 全体へ戻る: pausedBeforeOverview=false, paused=true, overview=true, ステップ保持
  st = showOverview(st);
  assert.equal(st.overview, true);
  assert.equal(st.paused, true);
  assert.equal(st.pausedBeforeOverview, false);
  assert.equal(st.storyId, 'S1');
  assert.equal(st.step, 1);

  // すでに全体表示中に再度呼んでも pausedBeforeOverview を上書きしない
  const again = showOverview(st);
  assert.equal(again.pausedBeforeOverview, false);

  // 全体表示から「再開」: overview=false, paused=false
  const resumed = togglePause(st);
  assert.equal(resumed.overview, false);
  assert.equal(resumed.paused, false);
  assert.equal(resumed.step, 1);

  // 全体表示から「次へ」: overview=false, step+1, paused=pausedBeforeOverview (false)
  const steppedNext = next(st, STORIES);
  assert.equal(steppedNext.overview, false);
  assert.equal(steppedNext.step, 2);
  assert.equal(steppedNext.paused, false);

  // 一時停止中から全体表示→「前へ」なら paused=true を復元
  let stPaused = togglePause(start(createGuideState({ reduced: false }), STORIES, 'S1'));
  stPaused = next(stPaused, STORIES);
  stPaused = showOverview(stPaused);
  assert.equal(stPaused.pausedBeforeOverview, true);
  const steppedPrev = prev(stPaused, STORIES);
  assert.equal(steppedPrev.overview, false);
  assert.equal(steppedPrev.step, 0);
  assert.equal(steppedPrev.paused, true);

  // 全体表示から別ストーリー選択: overview=false, step=0, elapsed=0, paused=false
  const switched = select(st, STORIES, 'S2');
  assert.equal(switched.overview, false);
  assert.equal(switched.storyId, 'S2');
  assert.equal(switched.step, 0);
  assert.equal(switched.elapsed, 0);
  assert.equal(switched.paused, false);

  // 終了
  const exited = exit(st);
  assert.equal(exited.active, false);
  assert.equal(exited.overview, false);
});

test('全体表示の遷移表（動きを減らす設定 ON）', () => {
  let st = start(createGuideState({ reduced: true }), STORIES, 'S1');
  assert.equal(st.paused, true);

  st = next(st, STORIES);
  assert.equal(st.step, 1);
  assert.equal(st.paused, true);

  st = showOverview(st);
  assert.equal(st.overview, true);
  assert.equal(st.paused, true);
  assert.equal(st.pausedBeforeOverview, true);

  // 動きを減らす設定での「再開」: overview=false だが paused=true のまま
  const resumed = togglePause(st);
  assert.equal(resumed.overview, false);
  assert.equal(resumed.paused, true);

  // 全体表示から別ストーリー選択: paused=true のまま
  const switched = select(st, STORIES, 'S3');
  assert.equal(switched.overview, false);
  assert.equal(switched.storyId, 'S3');
  assert.equal(switched.step, 0);
  assert.equal(switched.paused, true);

  // 途中で reduced が ON になったら一時停止し、OFF になっても一時停止のまま
  let dyn = start(createGuideState({ reduced: false }), STORIES, 'S1');
  assert.equal(dyn.paused, false);
  dyn = setReduced(dyn, true);
  assert.equal(dyn.paused, true);
  dyn = setReduced(dyn, false);
  assert.equal(dyn.paused, true);
});

// ---- カメラ計算 ----

function projectToScreen(point, cam, viewport) {
  const W = viewport.width;
  const H = viewport.height;
  const fovY = viewport.fovY ?? 55;
  const tanY = Math.tan((fovY * Math.PI) / 360);
  const tanX = tanY * (W / H);

  const dx = point.x - cam.position.x;
  const dy = point.y - cam.position.y;
  const dz = point.z - cam.position.z;

  const { right, up, viewDir } = cam.basis;
  const xCam = dx * right.x + dy * right.y + dz * right.z;
  const yCam = dx * up.x + dy * up.y + dz * up.z;
  const zDepth = -(dx * viewDir.x + dy * viewDir.y + dz * viewDir.z); // 前方距離

  const { x: ox, y: oy } = cam.viewOffset;
  const xNdc = xCam / (zDepth * tanX) - (2 * ox) / W;
  const yNdc = yCam / (zDepth * tanY) + (2 * oy) / H;

  return {
    x: ((xNdc + 1) / 2) * W,
    y: ((1 - yNdc) / 2) * H,
    depth: zDepth,
  };
}

test('横長・縦長・右パネル・下シートの有効領域に2ノードとラベルが収まる', () => {
  const cases = [
    { name: 'desktop 1280x680 right panel', width: 1280, height: 680, inset: { top: 0, right: 364, bottom: 0, left: 0 } },
    { name: 'mobile portrait 390x720 bottom sheet', width: 390, height: 720, inset: { top: 56, right: 0, bottom: 320, left: 0 } },
    { name: 'mobile narrow 360x515 bottom sheet', width: 360, height: 515, inset: { top: 56, right: 0, bottom: 230, left: 0 } },
    { name: 'mobile landscape 844x265 right panel', width: 844, height: 265, inset: { top: 0, right: 316, bottom: 0, left: 0 } },
  ];
  const nodePairs = [
    [{ x: -18, y: 5, z: 4 }, { x: 14, y: -4, z: -6 }],
    [{ x: 2, y: 20, z: 0 }, { x: 2, y: -15, z: 0 }], // 縦方向の辺
  ];

  for (const vp of cases) {
    for (const [posA, posB] of nodePairs) {
      const extentA = { r: 2.5, labelHalfW: 10, labelY: 4, labelHalfH: 1.5 };
      const extentB = { r: 2.2, labelHalfW: 9, labelY: 3.7, labelHalfH: 1.5 };
      const cam = computeFocusCamera({
        posA, posB, extentA, extentB,
        currentCamPos: { x: 10, y: 30, z: 120 },
        viewport: { ...vp, fovY: 55 },
      });

      assert.ok(Number.isFinite(cam.position.x) && Number.isFinite(cam.position.y) && Number.isFinite(cam.position.z));

      const leftBound = vp.inset.left;
      const rightBound = vp.width - vp.inset.right;
      const topBound = vp.inset.top;
      const bottomBound = vp.height - vp.inset.bottom;

      for (const [p, ext] of [[posA, extentA], [posB, extentB]]) {
        const s = projectToScreen(p, cam, { ...vp, fovY: 55 });
        assert.ok(
          s.x >= leftBound && s.x <= rightBound && s.y >= topBound && s.y <= bottomBound,
          `${vp.name}: node (${s.x.toFixed(1)}, ${s.y.toFixed(1)}) out of [${leftBound},${rightBound}]x[${topBound},${bottomBound}]`,
        );
        // ラベルの上端も有効領域内
        const labelTopWorld = { x: p.x, y: p.y + ext.labelY + ext.labelHalfH, z: p.z };
        const lt = projectToScreen(labelTopWorld, cam, { ...vp, fovY: 55 });
        assert.ok(lt.y >= topBound - 1, `${vp.name}: label top ${lt.y} < ${topBound}`);
      }
    }
  }
});

test('視線と辺が平行・真上・同一点でも NaN にならない', () => {
  const vp = { width: 800, height: 600, fovY: 55, inset: { top: 0, right: 0, bottom: 0, left: 0 } };
  const degenerateCases = [
    // 視線が辺と完全に平行
    { posA: { x: -10, y: 0, z: 0 }, posB: { x: 10, y: 0, z: 0 }, currentCamPos: { x: 100, y: 0, z: 0 } },
    // 縦の辺で真上から見る
    { posA: { x: 0, y: -10, z: 0 }, posB: { x: 0, y: 10, z: 0 }, currentCamPos: { x: 0, y: 100, z: 0 } },
    // 水平の辺で真上から見る
    { posA: { x: -10, y: 0, z: 0 }, posB: { x: 10, y: 0, z: 0 }, currentCamPos: { x: 0, y: 100, z: 0 } },
    // 2ノードが重なっている
    { posA: { x: 5, y: 5, z: 5 }, posB: { x: 5, y: 5, z: 5 }, currentCamPos: { x: 5, y: 5, z: 5 } },
  ];
  for (const c of degenerateCases) {
    const cam = computeFocusCamera({ ...c, viewport: vp });
    for (const v of [cam.position.x, cam.position.y, cam.position.z, cam.distance]) {
      assert.ok(Number.isFinite(v), `non-finite value: ${v}`);
    }
    assert.ok(cam.distance > 0);
  }
});

test('全体表示カメラは縦長画面で横長より遠く引く', () => {
  const wide = computeOverviewCamera({ viewport: { width: 1280, height: 700, fovY: 55 } });
  const tall = computeOverviewCamera({ viewport: { width: 360, height: 515, fovY: 55 } });
  assert.ok(tall.distance > wide.distance);
});

// ---- 手前遮蔽判定 ----

test('手前で重なるノードだけが遮蔽と判定される', () => {
  const focus = {
    nodes: [
      { x: 200, y: 300, r: 20, depth: 50, labelRect: { left: 160, right: 240, top: 255, bottom: 275 } },
      { x: 400, y: 300, r: 20, depth: 50, labelRect: { left: 360, right: 440, top: 255, bottom: 275 } },
    ],
    edge: { ax: 200, ay: 300, depthA: 50, bx: 400, by: 300, depthB: 50, halfWidth: 4 },
  };

  // 主役の球の手前で重なる → 遮蔽
  assert.equal(isOccludingNode({ x: 205, y: 305, r: 15, depth: 30 }, focus), true);
  // 主役のラベルの手前で重なる → 遮蔽
  assert.equal(isOccludingNode({ x: 180, y: 265, r: 10, depth: 35 }, focus), true);
  // 主役の辺の手前で重なる → 遮蔽
  assert.equal(isOccludingNode({ x: 300, y: 302, r: 12, depth: 40 }, focus), true);
  // 同じ位置だが主役より奥 → 遮蔽ではない
  assert.equal(isOccludingNode({ x: 205, y: 305, r: 15, depth: 60 }, focus), false);
  assert.equal(isOccludingNode({ x: 300, y: 302, r: 12, depth: 55 }, focus), false);
  // 手前だが離れている → 遮蔽ではない
  assert.equal(isOccludingNode({ x: 50, y: 50, r: 15, depth: 20 }, focus), false);
  // カメラの背後 → 遮蔽ではない
  assert.equal(isOccludingNode({ x: 200, y: 300, r: 15, depth: -5 }, focus), false);
});

// ---- エッジタグ配置 ----

test('エッジタグはノード名と重なるとき法線方向へずれ、有効領域内に収まる', () => {
  const bounds = { left: 0, right: 400, top: 0, bottom: 300 };
  const labelRects = [{ left: 150, right: 250, top: 135, bottom: 165 }];
  const pos = computeEdgeTagPos({
    ax: 100, ay: 150, bx: 300, by: 150,
    labelRects,
    tagWidth: 90,
    tagHeight: 26,
    bounds,
  });
  // 中点 (200, 150) はラベルと重なるので Y 方向にずれる
  assert.ok(Math.abs(pos.y - 150) >= 26, `expected shift away from y=150, got y=${pos.y}`);
  assert.ok(pos.x >= 45 && pos.x <= 355);
  assert.ok(pos.y >= 13 && pos.y <= 287);
});
