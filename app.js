import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { LABEL, isMajor, labelEmphasis, labelOpacity } from './label_opacity.js';

const GROUP_COLORS = {
  '数学': 0x4da3ff, '物理': 0xffb84d, '化学': 0x7dd87d,
  'プロジェクト': 0xff7dd8, 'ハブ': 0xd8d8d8,
};
const EDGE_STYLES = {
  '導出':          { color: 0xe8eaf2, opacity: 0.85, dash: null },
  '定義':          { color: 0x6ee7d8, opacity: 0.8,  dash: null },
  '近似':          { color: 0xffd166, opacity: 0.75, dash: [3, 2] },
  '類比':          { color: 0xb39ddb, opacity: 0.5,  dash: [2, 2] },
  '数字の一致のみ': { color: 0x9aa3bd, opacity: 0.45, dash: [0.8, 1.6] },
};
const STEP_LABELS = ['（まだ何もない）', 'W-253 数学の棚卸し', 'W-254 物理の棚卸し',
  'W-255 橋とプロジェクト内部の数', 'W-256 化学の棚卸し'];

const data = await (await fetch('data.json')).json();
const byId = new Map(data.nodes.map(n => [n.id, n]));
const degree = new Map(data.nodes.map(n => [n.id, 0]));
for (const e of data.edges) { degree.set(e.s, degree.get(e.s) + 1); degree.set(e.t, degree.get(e.t) + 1); }

// ---- レイアウト: 分野クラスタ中心は引き戻しの目標として球面上に置く。
// ノード自体は全て原点付近から出現し、物理（反発・バネ・引き戻し）でクラスタへ流れ着く ----
const groupNames = Object.keys(GROUP_COLORS);
const groupCenter = new Map();
groupNames.forEach((g, i) => {
  // フィボナッチ球で中心方向を決め、分野の塊が重ならないように配置する
  const y = 1 - (i / Math.max(groupNames.length - 1, 1)) * 2;
  const r = Math.sqrt(Math.max(0, 1 - y * y));
  const theta = i * 2.399963; // 黄金角
  groupCenter.set(g, new THREE.Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r).multiplyScalar(52));
});
// 初期配置: 全ノードが原点＋半径3以内のランダムオフセットから始まる。
// 速度はゼロで、開幕は反発と分野中心への引き戻しによる「膨張」に任せる
// （全ノード同時出現でも、反発の分母下限と速度上限で暴走せず数秒で落ち着く）。
const pos = new Map();
for (const n of data.nodes) {
  pos.set(n.id, new THREE.Vector3().randomDirection().multiplyScalar(Math.random() * 3));
}
const vel = new Map(data.nodes.map(n => [n.id, new THREE.Vector3()]));

// ---- シーン ----
const stage = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(devicePixelRatio);
stage.appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x070a14);
scene.fog = new THREE.FogExp2(0x070a14, 0.0013);
const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 4000);
camera.position.set(0, 34, 128);
const controls = new OrbitControls(camera, renderer.domElement);
controls.autoRotate = true;
controls.autoRotateSpeed = 0.55;
controls.addEventListener('start', () => { controls.autoRotate = false; });
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight;
  renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(stage); resize();

// ライティング（立体感）
scene.add(new THREE.AmbientLight(0x8899bb, 0.55));
const keyLight = new THREE.DirectionalLight(0xffffff, 1.6);
keyLight.position.set(80, 120, 60);
scene.add(keyLight);
const rimLight = new THREE.DirectionalLight(0x6ea8ff, 0.7);
rimLight.position.set(-90, -40, -80);
scene.add(rimLight);

// 星空
{
  const starCount = 1600;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const v = new THREE.Vector3().randomDirection().multiplyScalar(500 + Math.random() * 900);
    starPos.set([v.x, v.y, v.z], i * 3);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({
    color: 0xcdd8ff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0.75, fog: false,
  }));
  scene.add(stars);
}

function makeLabel(text) {
  const c = document.createElement('canvas'); const ctx = c.getContext('2d');
  ctx.font = '28px sans-serif';
  c.width = Math.ceil(ctx.measureText(text).width) + 16; c.height = 40;
  const g = c.getContext('2d');
  g.font = '28px sans-serif'; g.fillStyle = '#e8eaf2'; g.textBaseline = 'middle';
  g.shadowColor = 'rgba(0,0,0,0.85)'; g.shadowBlur = 6;
  g.fillText(text, 8, 21);
  const tex = new THREE.CanvasTexture(c);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0.95, depthWrite: false }));
  sp.scale.set(c.width / 14, c.height / 14, 1);
  return sp;
}

function makeGlowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255,255,255,0.55)');
  grad.addColorStop(0.35, 'rgba(255,255,255,0.16)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}
const glowTex = makeGlowTexture();

// ノード: グループ（位置）の中に球・ラベル・グローを入れる
// id -> { group, mesh, label, glow, baseR, deg, major, appear, timeVisible, dim, spawnLeft, searchHit }
const nodeObjs = new Map();
const sphereGeo = new THREE.SphereGeometry(1, 26, 18);
for (const n of data.nodes) {
  const deg = degree.get(n.id) ?? 0;
  const baseR = 1.0 + Math.sqrt(deg) * 0.5;
  const color = GROUP_COLORS[n.group] ?? 0xffffff;
  const grp = new THREE.Group();
  grp.position.copy(pos.get(n.id));
  const mat = new THREE.MeshStandardMaterial({
    color, roughness: 0.32, metalness: 0.15,
    emissive: color, emissiveIntensity: 0.22, transparent: true, opacity: 0,
  });
  const m = new THREE.Mesh(sphereGeo, mat);
  m.scale.setScalar(0.0001);
  m.userData.node = n;
  grp.add(m);
  const label = makeLabel(n.name);
  label.position.set(0, baseR + 1.5, 0);
  label.material.opacity = 0;
  grp.add(label);
  let glow = null;
  if (deg >= 6) {
    glow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTex, color, transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    glow.scale.setScalar(baseR * 6.5);
    grp.add(glow);
  }
  grp.visible = false;
  scene.add(grp);
  nodeObjs.set(n.id, {
    group: grp, mesh: m, label, glow, baseR, deg, major: isMajor(deg, n.group),
    appear: 0, timeVisible: false, dim: 1, spawnLeft: 0, searchHit: false,
  });
}

const edgeObjs = [];
for (const e of data.edges) {
  const st = EDGE_STYLES[e.type] ?? EDGE_STYLES['導出'];
  const geo = new THREE.BufferGeometry().setFromPoints([pos.get(e.s), pos.get(e.t)]);
  const opts = { color: st.color, transparent: true, opacity: 0 };
  const mat = st.dash
    ? new THREE.LineDashedMaterial({ ...opts, dashSize: st.dash[0], gapSize: st.dash[1] })
    : new THREE.LineBasicMaterial(opts);
  const line = new THREE.Line(geo, mat);
  if (st.dash) line.computeLineDistances();
  line.userData.edge = e;
  line.visible = false;
  scene.add(line);
  edgeObjs.push({ line, appear: 0, timeVisible: false, dim: 1 });
}

// ---- 凡例 ----
const legend = document.getElementById('legend');
for (const [g, col] of Object.entries(GROUP_COLORS)) {
  const s = document.createElement('span');
  s.className = 'chip';
  s.innerHTML = `<span class="sw" style="background:#${col.toString(16).padStart(6, '0')}"></span>${g}`;
  legend.appendChild(s);
}
for (const [t, st] of Object.entries(EDGE_STYLES)) {
  const s = document.createElement('span');
  s.className = 'chip';
  const cls = t === '数字の一致のみ' ? 'ln dot' : (st.dash ? 'ln dash' : 'ln');
  s.innerHTML = `<span class="${cls}" style="border-top-color:#${st.color.toString(16).padStart(6, '0')}"></span>${t}`;
  legend.appendChild(s);
}

// ---- 時間・モード・フィルタ・選択 ----
const slider = document.getElementById('timeSlider');
const timeLabel = document.getElementById('timeLabel');
const modeSel = document.getElementById('modeSel');
const typeSel = document.getElementById('typeSel');
const searchBox = document.getElementById('searchBox');
const countLabel = document.getElementById('countLabel');
const detail = document.getElementById('detail');
const detailDefault = detail.innerHTML;
let playing = false;
let selectedId = null;
let simStarted = false; // 初回 applyTime では spawnNode を呼ばない（初期配置は全ノード中心スタートで別に用意済みのため）

function setupSlider() {
  if (modeSel.value === 'science') {
    slider.min = 1600; slider.max = 2026; slider.step = 1; slider.value = 2026;
  } else {
    slider.min = 0; slider.max = 4; slider.step = 1; slider.value = 4;
  }
  applyTime();
}
function nodeVisible(n) {
  if (modeSel.value === 'science') {
    return n.year === null || n.year <= Number(slider.value);
  }
  return n.step <= Number(slider.value);
}
function edgeVisible(e) {
  if (typeSel.value && e.type !== typeSel.value) return false;
  // 科学史モード: 両端ノードが出現済み、かつ関係発見年（e.year）に到達したときだけ表示する。
  // 関係発見年がノード発見年より早い逆転（RECONCILIATION.md §9.2）でも、
  // ノード未出現のエッジが先に描かれることはない（描画年のクランプと等価）。
  if (!nodeVisible(byId.get(e.s)) || !nodeVisible(byId.get(e.t))) return false;
  if (modeSel.value === 'science') return e.year === null || e.year <= Number(slider.value);
  return e.step <= Number(slider.value);
}
function neighborSet(id) {
  const set = new Set([id]);
  for (const e of data.edges) {
    if (e.s === id) set.add(e.t);
    if (e.t === id) set.add(e.s);
  }
  return set;
}
function applyTime() {
  const q = searchBox.value.trim().toLowerCase();
  const nbrs = selectedId ? neighborSet(selectedId) : null;
  let shown = 0;
  for (const n of data.nodes) {
    const o = nodeObjs.get(n.id);
    const wasVisible = o.timeVisible;
    o.timeVisible = nodeVisible(n);
    // 再生・スライダーで新たに出現したノードは、中心付近から飛び出して配置に影響する
    if (o.timeVisible && !wasVisible && simStarted) {
      spawnNode(n);
      o.spawnLeft = LABEL.spawnHold; // 出現直後はしばらく名前をはっきり見せる
    }
    if (o.timeVisible) shown++;
    else o.spawnLeft = 0;
    const hit = !q || n.name.toLowerCase().includes(q) || n.id.toLowerCase().includes(q);
    o.searchHit = q !== '' && hit; // 選択中は dim が検索結果を上書きするので別に持つ
    let dim = hit ? 1 : 0.18;
    if (nbrs) dim = nbrs.has(n.id) ? 1 : 0.1;
    o.dim = dim;
  }
  for (const rec of edgeObjs) {
    const e = rec.line.userData.edge;
    rec.timeVisible = edgeVisible(e);
    let dim = 1;
    if (selectedId) dim = (e.s === selectedId || e.t === selectedId) ? 1.5 : 0.06;
    rec.dim = dim;
  }
  timeLabel.textContent = modeSel.value === 'science'
    ? `${slider.value} 年まで` : STEP_LABELS[Number(slider.value)];
  countLabel.textContent = `ノード ${shown} / ${data.nodes.length}`;
  simStarted = true;
}
slider.addEventListener('input', applyTime);
modeSel.addEventListener('change', setupSlider);
typeSel.addEventListener('change', applyTime);
searchBox.addEventListener('input', applyTime);

const playBtn = document.getElementById('playBtn');
playBtn.addEventListener('click', () => {
  playing = !playing;
  playBtn.textContent = playing ? '⏸ 停止' : '▶ 再生';
  if (playing && Number(slider.value) >= Number(slider.max)) {
    slider.value = slider.min;
  }
});
let tick = 0;
setInterval(() => {
  if (!playing) return;
  tick++;
  if (modeSel.value === 'project' && tick % 6 !== 0) return;
  const step = modeSel.value === 'science' ? 5 : 1;
  slider.value = Math.min(Number(slider.max), Number(slider.value) + step);
  if (Number(slider.value) >= Number(slider.max)) {
    playing = false; playBtn.textContent = '▶ 再生';
  }
  applyTime();
}, 60);

// ---- Wikipedia要約（ノード選択時に詳細パネルへ表示） ----
const wikiCache = new Map(); // ノードID -> {status:'found',...} | {status:'notfound'}
let wikiSeq = 0;             // 取得の世代番号。古い取得結果で新しい表示を上書きしないため

function escHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}
function wikiSearchUrl(name) {
  return 'https://ja.wikipedia.org/w/index.php?search=' + encodeURIComponent(name);
}
function renderWiki(section, n, result) {
  if (result.status === 'found') {
    let extract = result.extract;
    if (extract.length > 320) extract = extract.slice(0, 320) + '…';
    const thumb = result.thumb
      ? `<img class="wiki-thumb" src="${escHtml(result.thumb)}" alt="">` : '';
    section.innerHTML = `<div class="wiki-head">Wikipedia</div>${thumb}
      <p class="wiki-extract">${escHtml(extract)}</p>
      <p class="wiki-links"><a href="${escHtml(result.url)}">Wikipediaで読む</a></p>`;
  } else if (result.status === 'notfound') {
    section.innerHTML = `<div class="wiki-head">Wikipedia</div>
      <p class="wiki-none">Wikipediaでは見つかりませんでした</p>
      <p class="wiki-links"><a href="${escHtml(wikiSearchUrl(n.name))}">Wikipediaで『${escHtml(n.name)}』を検索</a></p>`;
  } else { // error: パネルは壊さず、検索リンクだけ出す
    section.innerHTML = `<div class="wiki-head">Wikipedia</div>
      <p class="wiki-none">Wikipediaの要約を取得できませんでした</p>
      <p class="wiki-links"><a href="${escHtml(wikiSearchUrl(n.name))}">Wikipediaで『${escHtml(n.name)}』を検索</a></p>`;
  }
}
// 記事名が分かっているノードは REST API で直接引く（W-326 の対応表が正本）
async function fetchWikiByTitle(title) {
  const api = 'https://ja.wikipedia.org/api/rest_v1/page/summary/'
    + encodeURIComponent(title.replace(/ /g, '_'));
  const res = await fetch(api);
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const json = await res.json();
  if (json && json.extract) {
    return { status: 'found', extract: json.extract,
             url: json.content_urls && json.content_urls.desktop
               ? json.content_urls.desktop.page
               : 'https://ja.wikipedia.org/wiki/' + encodeURIComponent(title.replace(/ /g, '_')),
             thumb: json.thumbnail ? json.thumbnail.source : null };
  }
  return { status: 'notfound' };
}
// 名前検索（記事名が無いノード、または直接取得に失敗したときのフォールバック）
async function fetchWikiBySearch(n) {
  const api = 'https://ja.wikipedia.org/w/api.php?action=query&generator=search'
    + '&gsrsearch=' + encodeURIComponent(n.name)
    + '&gsrlimit=1&prop=extracts|pageimages|info&inprop=url&exintro=1&explaintext=1'
    + '&exsentences=3&piprop=thumbnail&pithumbsize=200&format=json&origin=*';
  const res = await fetch(api);
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const json = await res.json();
  const pages = json && json.query && json.query.pages
    ? Object.values(json.query.pages).sort((a, b) => (a.index ?? 99) - (b.index ?? 99)) : [];
  const page = pages[0];
  if (page && page.extract) {
    return { status: 'found', extract: page.extract, url: page.fullurl,
             thumb: page.thumbnail ? page.thumbnail.source : null };
  }
  return { status: 'notfound' };
}
async function loadWiki(n) {
  const seq = ++wikiSeq;
  const section = document.getElementById('wikiSection');
  if (!section) return;
  const cached = wikiCache.get(n.id);
  if (cached) { renderWiki(section, n, cached); return; }
  section.innerHTML = '<p class="wiki-loading">Wikipediaを検索中…</p>';
  let result;
  try {
    if (n.wiki) {
      try {
        result = await fetchWikiByTitle(n.wiki);
      } catch (err) {
        result = await fetchWikiBySearch(n); // 直接取得に失敗したら名前検索へ
      }
    } else {
      result = await fetchWikiBySearch(n);
    }
  } catch (err) {
    result = { status: 'error' };
  }
  if (result.status !== 'error') wikiCache.set(n.id, result);
  // 取得中に別のノードが選ばれた／選択解除された場合は、古い結果を表示しない
  if (seq !== wikiSeq || selectedId !== n.id) return;
  const el = document.getElementById('wikiSection');
  if (el) renderWiki(el, n, result);
}

// ---- クリックで詳細＋選択ハイライト ----
const ray = new THREE.Raycaster();
let downX = 0, downY = 0;
renderer.domElement.addEventListener('pointerdown', ev => { downX = ev.clientX; downY = ev.clientY; });
// ポインタ位置からノードを拾う（クリック選択とノードドラッグで共用）
function pickNode(ev) {
  const r = renderer.domElement.getBoundingClientRect();
  const p = new THREE.Vector2(((ev.clientX - r.left) / r.width) * 2 - 1,
                              -((ev.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(p, camera);
  const hits = ray.intersectObjects(
    [...nodeObjs.values()].filter(o => o.appear > 0.3).map(o => o.mesh));
  return hits.length ? hits[0].object.userData.node : null;
}
function clearSelection() {
  selectedId = null;
  wikiSeq++; // 進行中のWikipedia取得を無効化する（要約欄ごと消える）
  detail.innerHTML = detailDefault;
  detail.classList.remove('open');
  applyTime();
}
renderer.domElement.addEventListener('click', ev => {
  if (Math.hypot(ev.clientX - downX, ev.clientY - downY) > 5) return; // ドラッグは選択にしない
  const picked = pickNode(ev);
  if (!picked) { clearSelection(); return; }
  const n = picked;
  selectedId = n.id;
  const rel = data.edges.filter(e => e.s === n.id || e.t === n.id)
    .map(e => {
      const other = byId.get(e.s === n.id ? e.t : e.s);
      return `<li>${e.type} — ${other.name}（${e.basis}）</li>`;
    }).join('');
  const yearLabel = n.year === null ? '—' : (n.year < 0 ? `紀元前${-n.year}年` : `${n.year}`);
  detail.innerHTML = `<button id="detailClose" class="close-btn" aria-label="閉じる">×</button>
    <h2>${n.name}</h2>
    <p>${n.desc}</p>
    ${n.epoch ? `<p class="epoch">📖 ${n.epoch}</p>` : ''}
    ${n.nobel ? `<p class="nobel">🏅 ${n.nobel}</p>` : ''}
    <p>分野: ${n.field}（${n.group}）<br>
    発見年: ${yearLabel}（${n.yearConf}）<br>出所: ${n.source} / ID: ${n.id}</p>
    <p>関係 ${rel ? '' : 'なし'}</p><ul>${rel}</ul>
    <div id="wikiSection" class="wiki"></div>`;
  detail.classList.add('open');
  document.getElementById('detailClose').addEventListener('click', clearSelection);
  loadWiki(n);
  applyTime();
});

// ---- ホバー（ラベル強調用） ----
// ノードもカメラも動くので、ここではポインタの状態だけを覚え、対象はアニメーションループで判定する
let hoverPointer = null; // { clientX, clientY }。canvas 外とタッチ操作では null
let pointerButtons = 0;  // 押下中のボタン。回転中などはホバー扱いにしない
let hoveredId = null;
renderer.domElement.addEventListener('pointermove', ev => {
  if (ev.pointerType === 'touch') { hoverPointer = null; return; }
  hoverPointer = { clientX: ev.clientX, clientY: ev.clientY };
  pointerButtons = ev.buttons;
});
renderer.domElement.addEventListener('pointerdown', ev => {
  if (ev.pointerType === 'touch') hoverPointer = null;
  else pointerButtons = ev.buttons;
});
window.addEventListener('pointerup', ev => { pointerButtons = ev.buttons; });
renderer.domElement.addEventListener('pointerleave', () => { hoverPointer = null; });
renderer.domElement.addEventListener('pointercancel', () => { hoverPointer = null; pointerButtons = 0; });

setupSlider();

// ---- 物理シミュレーション（常時ライブ） ----
// パラメータの考え方:
// - 反発はクーロン型（距離の2乗に反比例）。近距離で発散しないよう分母に下限を置き、
//   遠距離はカットオフで計算を省く。バネの縮む力と釣り合って自然な間隔を作る。
// - バネ（エッジ）は自然長15。k=2.4 の固有振動数は ω≈1.55 rad/s（周期約4秒）で、
//   ゆったりと大きく揺れる。
// - 減衰は速度に exp(-0.55*dt) を掛ける方式。減衰比に換算すると ζ≈0.18 の
//   アンダーダンプで、行き過ぎて戻る「ビヨーン」というオーバーシュートが出つつ、
//   数秒でゆるやかな微振動に落ち着く。
// - 分野中心への引き戻しと全体中心への求心力はどちらも弱く、塊の形を保つ程度。
const PHYS = {
  repulsion: 1500,  // 反発の強さ
  cutoff: 80,       // 反発を計算する距離の上限
  springK: 2.4,     // エッジバネの強さ
  restLen: 15,      // バネの自然長
  groupPull: 0.35,  // 分野中心への引き戻し
  centerPull: 0.05, // 全体中心への求心力
  damping: 0.55,    // 減衰（1秒あたり）
  maxSpeed: 70,     // 速度の上限（暴走防止）
};
const force = new Map(data.nodes.map(n => [n.id, new THREE.Vector3()]));
function physActive(n) {
  const o = nodeObjs.get(n.id);
  return o.timeVisible || o.appear > 0.02;
}
// 新規出現ノード: 原点＋半径3以内のランダムオフセットに置き、外向きの初速で飛び出させる。
// 行き先は決めず、反発・バネと分野中心への引き戻しで自分のクラスタへ流れ着く。
// 近くのノードにも外向きの速度を与え、出現が既存の配置を押し広げるようにする。
function spawnNode(n) {
  const p = pos.get(n.id);
  const off = new THREE.Vector3().randomDirection().multiplyScalar(Math.random() * 3);
  p.copy(off);
  // 初速の向きは「原点→出現点」の外向きを主成分に、ランダム方向を少し混ぜる
  const dir = off.length() > 0.5 ? off.clone().normalize() : new THREE.Vector3().randomDirection();
  dir.add(new THREE.Vector3().randomDirection().multiplyScalar(0.6)).normalize();
  vel.get(n.id).copy(dir.multiplyScalar(18 + Math.random() * 14));
  for (const m of data.nodes) {
    if (m.id === n.id || !physActive(m)) continue;
    const q = pos.get(m.id);
    const d = q.clone().sub(p);
    const len = d.length();
    if (len > 0.01 && len < 26) vel.get(m.id).add(d.normalize().multiplyScalar((26 - len) * 0.55));
  }
}
let dragId = null; // ドラッグ中のノードID（物理積分から外し、ポインタで直接動かす）
function stepPhysics(dt) {
  const nodes = data.nodes;
  for (const n of nodes) force.get(n.id).set(0, 0, 0);
  // 反発（O(n^2)、カットオフつき）
  for (let i = 0; i < nodes.length; i++) {
    const a = nodes[i];
    if (!physActive(a)) continue;
    const pa = pos.get(a.id);
    const fa = force.get(a.id);
    for (let j = i + 1; j < nodes.length; j++) {
      const b = nodes[j];
      if (!physActive(b)) continue;
      const pb = pos.get(b.id);
      const dx = pa.x - pb.x, dy = pa.y - pb.y, dz = pa.z - pb.z;
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 > PHYS.cutoff * PHYS.cutoff || d2 < 1e-6) continue;
      const s = (PHYS.repulsion / Math.max(d2, 9)) / Math.sqrt(d2);
      const fb = force.get(b.id);
      fa.x += dx * s; fa.y += dy * s; fa.z += dz * s;
      fb.x -= dx * s; fb.y -= dy * s; fb.z -= dz * s;
    }
  }
  // エッジのバネ
  for (const e of data.edges) {
    if (!physActive(byId.get(e.s)) || !physActive(byId.get(e.t))) continue;
    const pa = pos.get(e.s), pb = pos.get(e.t);
    const dx = pb.x - pa.x, dy = pb.y - pa.y, dz = pb.z - pa.z;
    const d = Math.max(Math.sqrt(dx * dx + dy * dy + dz * dz), 0.01);
    const f = PHYS.springK * (d - PHYS.restLen) / d;
    const fa = force.get(e.s), fb = force.get(e.t);
    fa.x += dx * f; fa.y += dy * f; fa.z += dz * f;
    fb.x -= dx * f; fb.y -= dy * f; fb.z -= dz * f;
  }
  // 引き戻し・求心力を加えて積分
  const dampF = Math.exp(-PHYS.damping * dt);
  for (const n of nodes) {
    if (!physActive(n)) continue;
    const p = pos.get(n.id), v = vel.get(n.id), f = force.get(n.id);
    const c = groupCenter.get(n.group);
    if (c) {
      f.x += (c.x - p.x) * PHYS.groupPull;
      f.y += (c.y - p.y) * PHYS.groupPull;
      f.z += (c.z - p.z) * PHYS.groupPull;
    }
    f.x -= p.x * PHYS.centerPull; f.y -= p.y * PHYS.centerPull; f.z -= p.z * PHYS.centerPull;
    if (n.id === dragId) { v.set(0, 0, 0); continue; } // ドラッグ中はポインタが位置を決める
    v.addScaledVector(f, dt);
    v.multiplyScalar(dampF);
    const sp = v.length();
    if (sp > PHYS.maxSpeed) v.multiplyScalar(PHYS.maxSpeed / sp);
    p.addScaledVector(v, dt);
  }
}
// 物理座標を描画オブジェクトへ反映する
function syncPositions() {
  for (const n of data.nodes) nodeObjs.get(n.id).group.position.copy(pos.get(n.id));
  for (const rec of edgeObjs) {
    const e = rec.line.userData.edge;
    const a = pos.get(e.s), b = pos.get(e.t);
    const attr = rec.line.geometry.attributes.position;
    attr.setXYZ(0, a.x, a.y, a.z);
    attr.setXYZ(1, b.x, b.y, b.z);
    attr.needsUpdate = true;
    if (rec.line.material.isLineDashedMaterial) rec.line.computeLineDistances();
  }
}

// ---- ノードのドラッグ ----
// capture フェーズで先に拾い、ノードを掴んだら OrbitControls を無効化して回転と競合させない。
// 5px 以内の動きはタップとして扱い、従来の click 選択に任せる。
let dragCandidate = null;
let dragMoved = false;
const dragPlane = new THREE.Plane();
const dragOffset = new THREE.Vector3();
const dragHit = new THREE.Vector3();
let dragSample = null; // { p: Vector3, t: number } 離すときの初速計算用
const dragVel = new THREE.Vector3();
function dragPoint(ev) {
  const r = renderer.domElement.getBoundingClientRect();
  const p = new THREE.Vector2(((ev.clientX - r.left) / r.width) * 2 - 1,
                              -((ev.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(p, camera);
  return ray.ray.intersectPlane(dragPlane, dragHit) ? dragHit : null;
}
stage.addEventListener('pointerdown', ev => {
  const n = pickNode(ev);
  if (!n) return;
  dragCandidate = n.id;
  dragMoved = false;
  dragSample = null;
  dragVel.set(0, 0, 0);
  controls.enabled = false;      // この押下ではカメラを回さない
  controls.autoRotate = false;
  const camDir = camera.getWorldDirection(new THREE.Vector3());
  dragPlane.setFromNormalAndCoplanarPoint(camDir, pos.get(n.id));
  const hit = dragPoint(ev);
  if (hit) dragOffset.copy(pos.get(n.id)).sub(hit);
  else dragOffset.set(0, 0, 0);
}, true);
window.addEventListener('pointermove', ev => {
  if (!dragCandidate) return;
  if (!dragMoved) {
    if (Math.hypot(ev.clientX - downX, ev.clientY - downY) <= 5) return; // タップ判定の範囲
    dragMoved = true;
    dragId = dragCandidate;
    renderer.domElement.style.cursor = 'grabbing';
  }
  const hit = dragPoint(ev);
  if (!hit) return;
  const p = pos.get(dragId);
  const now = performance.now();
  const target = hit.clone().add(dragOffset);
  if (dragSample) {
    const dt = (now - dragSample.t) / 1000;
    if (dt > 0.01) dragVel.copy(target).sub(dragSample.p).divideScalar(dt);
  }
  dragSample = { p: target.clone(), t: now };
  p.lerp(target, 0.55); // ポインタへ滑らかに追随させる
});
window.addEventListener('pointerup', () => {
  if (dragId) {
    // 離した瞬間のポインタ速度を初速として渡し、バネでビヨーンと戻らせる
    const v = vel.get(dragId);
    v.copy(dragVel);
    const sp = v.length();
    const cap = PHYS.maxSpeed * 1.2;
    if (sp > cap) v.multiplyScalar(cap / sp);
    dragId = null;
    renderer.domElement.style.cursor = '';
  }
  dragCandidate = null;
  dragMoved = false;
  controls.enabled = true;
});

// ---- アニメーションループ（出現アニメーション＋フェード） ----
const clock = new THREE.Clock();
function easeOutBack(x) {
  const c1 = 1.2, c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05);
  // 物理は1フレーム2サブステップまで（モバイルでも軽い範囲に抑える）
  const sub = 2, sdt = dt / sub;
  for (let s = 0; s < sub; s++) stepPhysics(sdt);
  syncPositions();
  if (dragId) hoveredId = dragId;
  else if (pointerButtons !== 0 || !hoverPointer) hoveredId = null;
  else hoveredId = pickNode(hoverPointer)?.id ?? null;
  const k = 1 - Math.exp(-dt * 5.5);
  for (const [id, o] of nodeObjs) {
    const target = o.timeVisible ? 1 : 0;
    o.appear += (target - o.appear) * k;
    if (Math.abs(target - o.appear) < 0.005) o.appear = target;
    const vis = o.appear > 0.01;
    o.group.visible = vis;
    o.spawnLeft = Math.max(o.spawnLeft - dt, 0);
    if (vis) {
      const boost = id === selectedId ? 1.45 : 1;
      o.mesh.scale.setScalar(Math.max(o.baseR * easeOutBack(Math.min(o.appear, 1)) * boost, 0.0001));
      o.mesh.material.opacity = o.appear * o.dim;
      o.mesh.material.emissiveIntensity = id === selectedId ? 0.75 : 0.22;
      if (o.glow) o.glow.material.opacity = 0.5 * o.appear * o.dim;
      const hovered = id === hoveredId, selected = id === selectedId;
      o.label.position.y = o.baseR * boost + 1.5; // 選択で膨らんだ自分の球に隠れない高さ
      o.label.material.opacity = labelOpacity({
        major: o.major, deg: o.deg, dist: camera.position.distanceTo(o.group.position),
        dim: o.dim, appear: o.appear,
        emphasis: labelEmphasis({ hovered, selected, searchHit: o.searchHit, spawnLeft: o.spawnLeft }),
      });
      // 操作で指したノードの名前は球より手前に描く。出現直後だけのノードは深度テストを残す
      o.label.material.depthTest = !(hovered || selected || o.searchHit);
      o.label.renderOrder = hovered || selected ? 2 : o.searchHit ? 1 : 0;
    } else {
      o.label.material.opacity = 0;
      o.label.material.depthTest = true;
      o.label.renderOrder = 0;
    }
  }
  for (const rec of edgeObjs) {
    const target = rec.timeVisible ? 1 : 0;
    rec.appear += (target - rec.appear) * k;
    if (Math.abs(target - rec.appear) < 0.005) rec.appear = target;
    const st = EDGE_STYLES[rec.line.userData.edge.type] ?? EDGE_STYLES['導出'];
    rec.line.visible = rec.appear > 0.01;
    rec.line.material.opacity = Math.min(st.opacity * rec.appear * rec.dim, 1);
  }
  controls.update();
  renderer.render(scene, camera);
});
