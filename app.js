import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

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

// ---- 簡易フォースレイアウト（反発＋バネ、初期配置のみ計算） ----
const pos = new Map();
for (const n of data.nodes) {
  const v = new THREE.Vector3().randomDirection().multiplyScalar(30 + Math.random() * 30);
  pos.set(n.id, v);
}
const vel = new Map(data.nodes.map(n => [n.id, new THREE.Vector3()]));
for (let iter = 0; iter < 260; iter++) {
  const nodes = data.nodes;
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const a = pos.get(nodes[i].id), b = pos.get(nodes[j].id);
      const d = a.clone().sub(b); const len = Math.max(d.length(), 0.01);
      const f = d.normalize().multiplyScalar(900 / (len * len));
      vel.get(nodes[i].id).add(f); vel.get(nodes[j].id).sub(f);
    }
  }
  for (const e of data.edges) {
    const a = pos.get(e.s), b = pos.get(e.t);
    const d = b.clone().sub(a); const len = Math.max(d.length(), 0.01);
    const f = d.normalize().multiplyScalar((len - 16) * 0.08);
    vel.get(e.s).add(f); vel.get(e.t).sub(f);
  }
  for (const n of data.nodes) {
    const v = vel.get(n.id).multiplyScalar(0.85);
    pos.get(n.id).add(v.clone().multiplyScalar(0.05));
  }
}

// ---- シーン ----
const stage = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(devicePixelRatio);
stage.appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b0e17);
const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 2000);
camera.position.set(0, 30, 120);
const controls = new OrbitControls(camera, renderer.domElement);
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight;
  renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(stage); resize();

function makeLabel(text) {
  const c = document.createElement('canvas'); const ctx = c.getContext('2d');
  ctx.font = '28px sans-serif';
  c.width = Math.ceil(ctx.measureText(text).width) + 16; c.height = 40;
  const g = c.getContext('2d');
  g.font = '28px sans-serif'; g.fillStyle = '#e8eaf2'; g.textBaseline = 'middle';
  g.fillText(text, 8, 21);
  const tex = new THREE.CanvasTexture(c);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0.9 }));
  sp.scale.set(c.width / 14, c.height / 14, 1);
  return sp;
}

const nodeObjs = new Map();
const sphereGeo = new THREE.SphereGeometry(1.15, 20, 14);
for (const n of data.nodes) {
  const mat = new THREE.MeshBasicMaterial({ color: GROUP_COLORS[n.group] ?? 0xffffff });
  const m = new THREE.Mesh(sphereGeo, mat);
  m.position.copy(pos.get(n.id)); m.userData.node = n;
  scene.add(m); nodeObjs.set(n.id, m);
  if ((degree.get(n.id) ?? 0) >= 3 || n.group === 'ハブ') {
    const label = makeLabel(n.name);
    label.position.copy(pos.get(n.id)).add(new THREE.Vector3(0, 2.4, 0));
    scene.add(label); m.userData.label = label;
  }
}

const edgeObjs = [];
for (const e of data.edges) {
  const st = EDGE_STYLES[e.type] ?? EDGE_STYLES['導出'];
  const geo = new THREE.BufferGeometry().setFromPoints([pos.get(e.s), pos.get(e.t)]);
  const opts = { color: st.color, transparent: true, opacity: st.opacity };
  const mat = st.dash
    ? new THREE.LineDashedMaterial({ ...opts, dashSize: st.dash[0], gapSize: st.dash[1] })
    : new THREE.LineBasicMaterial(opts);
  const line = new THREE.Line(geo, mat);
  if (st.dash) line.computeLineDistances();
  line.userData.edge = e;
  scene.add(line); edgeObjs.push(line);
}

// ---- 凡例 ----
const legend = document.getElementById('legend');
for (const [g, col] of Object.entries(GROUP_COLORS)) {
  const s = document.createElement('span');
  s.innerHTML = `<span class="sw" style="background:#${col.toString(16).padStart(6, '0')}"></span>${g}`;
  legend.appendChild(s);
}
for (const [t, st] of Object.entries(EDGE_STYLES)) {
  const s = document.createElement('span');
  const cls = t === '数字の一致のみ' ? 'ln dot' : (st.dash ? 'ln dash' : 'ln');
  s.innerHTML = `<span class="${cls}" style="border-top-color:#${st.color.toString(16).padStart(6, '0')}"></span>${t}`;
  legend.appendChild(s);
}

// ---- 時間・モード・フィルタ ----
const slider = document.getElementById('timeSlider');
const timeLabel = document.getElementById('timeLabel');
const modeSel = document.getElementById('modeSel');
const typeSel = document.getElementById('typeSel');
const searchBox = document.getElementById('searchBox');
const countLabel = document.getElementById('countLabel');
let playing = false;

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
  // 関係発見年がノード発見年より早い逆転7件（RECONCILIATION.md §9.2）でも、
  // ノード未出現のエッジが先に描かれることはない（描画年のクランプと等価）。
  if (!nodeVisible(byId.get(e.s)) || !nodeVisible(byId.get(e.t))) return false;
  if (modeSel.value === 'science') return e.year === null || e.year <= Number(slider.value);
  return e.step <= Number(slider.value);
}
function applyTime() {
  const q = searchBox.value.trim();
  let shown = 0;
  for (const n of data.nodes) {
    const o = nodeObjs.get(n.id);
    const vis = nodeVisible(n);
    o.visible = vis; if (o.userData.label) o.userData.label.visible = vis;
    if (vis) shown++;
    const hit = !q || n.name.includes(q) || n.id.toLowerCase().includes(q.toLowerCase());
    o.material.opacity = hit ? 1 : 0.25; o.material.transparent = !hit;
  }
  for (const l of edgeObjs) l.visible = edgeVisible(l.userData.edge);
  timeLabel.textContent = modeSel.value === 'science'
    ? `${slider.value} 年まで` : STEP_LABELS[Number(slider.value)];
  countLabel.textContent = `ノード ${shown} / ${data.nodes.length}`;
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

// ---- クリックで詳細 ----
const ray = new THREE.Raycaster();
const detail = document.getElementById('detail');
renderer.domElement.addEventListener('click', ev => {
  const r = renderer.domElement.getBoundingClientRect();
  const p = new THREE.Vector2(((ev.clientX - r.left) / r.width) * 2 - 1,
                              -((ev.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(p, camera);
  const hits = ray.intersectObjects([...nodeObjs.values()].filter(o => o.visible));
  if (!hits.length) return;
  const n = hits[0].object.userData.node;
  const rel = data.edges.filter(e => e.s === n.id || e.t === n.id)
    .map(e => {
      const other = byId.get(e.s === n.id ? e.t : e.s);
      return `<li>${e.type} — ${other.name}（${e.basis}）</li>`;
    }).join('');
  detail.innerHTML = `<h2>${n.name}</h2>
    <p>${n.desc}</p>
    <p>分野: ${n.field}（${n.group}）<br>
    発見年: ${n.year ?? '—'}（${n.yearConf}）<br>出所: ${n.source} / ID: ${n.id}</p>
    <p>関係 ${rel ? '' : 'なし'}</p><ul>${rel}</ul>`;
});

setupSlider();
renderer.setAnimationLoop(() => { controls.update(); renderer.render(scene, camera); });
