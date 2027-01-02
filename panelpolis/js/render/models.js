// Panelpolis – épületmodellek: procedurális geometria és textúrák.
import * as THREE from 'three';
import { HOUSES, LEVEL_H as LH, STAIR_COLORS } from '../sim/data.js';

// ---------- geometriaépítő ----------
export class GB {
  constructor() { this.p = []; this.n = []; this.uv = []; this.ix = {}; }
  quad(a, b, c, d, m = 0, uv = [0, 0, 1, 1]) {
    const i = this.p.length / 3;
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    this.p.push(...a, ...b, ...c, ...d);
    for (let k = 0; k < 4; k++) this.n.push(nx, ny, nz);
    this.uv.push(uv[0], uv[1], uv[2], uv[1], uv[2], uv[3], uv[0], uv[3]);
    (this.ix[m] || (this.ix[m] = [])).push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  // oldalfalak ismétlődő homlokzati UV-val (u: panelköz, v: szint)
  walls(x0, x1, y0, y1, z0, z1, m, uW, uD, v0, v1) {
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], m, [0, v0, uW, v1]);
    this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], m, [0, v0, uW, v1]);
    this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], m, [0, v0, uD, v1]);
    this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], m, [0, v0, uD, v1]);
  }
  top(x0, x1, y, z0, z1, m) { this.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], m); }
  box(cx, y0, cz, w, h, d, m, mTop = m) {
    const x0 = cx - w / 2, x1 = cx + w / 2, z0 = cz - d / 2, z1 = cz + d / 2;
    this.walls(x0, x1, y0, y0 + h, z0, z1, m, 1, 1, 0, 1);
    this.top(x0, x1, y0 + h, z0, z1, mTop);
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    const all = []; let start = 0;
    for (const m of Object.keys(this.ix).map(Number).sort((a, b) => a - b)) { const a = this.ix[m]; g.addGroup(start, a.length, m); for (const v of a) all.push(v); start += a.length; }
    g.setIndex(all);
    g.computeBoundingSphere();
    return g;
  }
}

// ---------- textúrák ----------
function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function finish(c, rep = true) {
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  return t;
}
function speckle(g, x, y, w, h, n, a) {
  for (let i = 0; i < n; i++) { const v = Math.random() < 0.5 ? 0 : 255; g.fillStyle = `rgba(${v},${v},${v},${a * Math.random()})`; g.fillRect(x + Math.random() * w, y + Math.random() * h, 1.5, 1.5); }
}
const WIN = {
  ln:    { base: '#b6b4ac', x: .10, w: .80, y: .24, h: .46, panes: 3 },
  sov:   { base: '#aaada9', x: .24, w: .52, y: .22, h: .50, panes: 2 },
  sovb:  { base: '#b0aea6', x: .18, w: .64, y: .22, h: .50, panes: 3, band: '#9c9a93' },
  sovc:  { base: '#a7aaa8', x: .30, w: .40, y: .20, h: .54, panes: 2 },
  obuda: { base: '#b3aa9b', x: .20, w: .60, y: .22, h: .50, panes: 2, band: '#a1978a' },
  t15:   { base: '#b8b9b4', x: .14, w: .72, y: .24, h: .48, panes: 3 },
  e4:    { base: '#c0bbad', x: .22, w: .56, y: .20, h: .54, panes: 2 },
};
const texCache = {};
function facadeTex(style) {
  if (texCache[style]) return texCache[style];
  const S = 128, c = mkCanvas(S * 2, S * 2), g = c.getContext('2d'), o = WIN[style];
  for (let cy = 0; cy < 2; cy++) for (let cx = 0; cx < 2; cx++) {
    const X = cx * S, Y = cy * S;
    g.fillStyle = o.base; g.fillRect(X, Y, S, S);
    const sh = Math.random() * 0.06; g.fillStyle = `rgba(0,0,0,${sh})`; g.fillRect(X, Y, S, S);
    if (o.band) { g.fillStyle = o.band; g.fillRect(X, Y + S * (o.y + o.h), S, S * (1 - o.y - o.h)); }
    speckle(g, X, Y, S, S, 420, 0.10);
    // panelhézagok
    g.fillStyle = 'rgba(40,40,40,.55)'; g.fillRect(X, Y, S, 2); g.fillRect(X, Y, 2, S);
    g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(X, Y + 2, S, 1); g.fillRect(X + 2, Y, 1, S);
    // ablak
    const wx = X + S * o.x, wy = Y + S * o.y, ww = S * o.w, wh = S * o.h;
    g.fillStyle = '#e9e7de'; g.fillRect(wx - 3, wy - 3, ww + 6, wh + 6);
    const gr = g.createLinearGradient(wx, wy, wx + ww, wy + wh); gr.addColorStop(0, '#31475a'); gr.addColorStop(.5, '#1d2c3a'); gr.addColorStop(1, '#3d566a');
    g.fillStyle = gr; g.fillRect(wx, wy, ww, wh);
    if (Math.random() < 0.7) { g.fillStyle = `rgba(${200 + Math.random() * 55},${190 + Math.random() * 50},${170 + Math.random() * 60},.55)`; const cw = ww * (0.2 + Math.random() * 0.3); g.fillRect(Math.random() < .5 ? wx : wx + ww - cw, wy, cw, wh); }
    g.fillStyle = '#e9e7de'; for (let p = 1; p < o.panes; p++) g.fillRect(wx + ww * p / o.panes - 1.5, wy, 3, wh);
    g.fillRect(wx, wy + wh * .3, ww / o.panes, 2);
    g.fillStyle = 'rgba(60,55,50,.35)'; g.fillRect(wx - 3, wy + wh + 3, ww + 6, 3);   // párkány árnyéka
    g.fillStyle = 'rgba(70,60,50,.10)'; g.fillRect(wx + ww * .2, wy + wh + 6, 3, S * .14); // esőcsík
  }
  return (texCache[style] = finish(c));
}
function garageTex() {
  if (texCache.garage) return texCache.garage;
  const S = 128, c = mkCanvas(S * 2, S), g = c.getContext('2d');
  for (let cx = 0; cx < 2; cx++) {
    const X = cx * S;
    g.fillStyle = '#8f8f8a'; g.fillRect(X, 0, S, S); speckle(g, X, 0, S, S, 300, .12);
    g.fillStyle = 'rgba(30,30,30,.6)'; g.fillRect(X, 0, 2, S); g.fillRect(X, 0, S, 3);
    g.fillStyle = cx ? '#5d6b57' : '#6a5a4a'; g.fillRect(X + 14, 26, S - 28, S - 26);
    g.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 6; i++) g.fillRect(X + 14, 26 + i * 17, S - 28, 2);
    g.fillStyle = '#d8d4c8'; g.fillRect(X + S / 2 - 6, 70, 12, 4);
  }
  return (texCache.garage = finish(c));
}
function signTex(text, bg, fg) {
  const c = mkCanvas(256, 64), g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, 256, 64); g.fillStyle = fg; g.font = '700 40px Inter, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 128, 34);
  return finish(c, false);
}

// ---------- anyagok ----------
const L = o => new THREE.MeshLambertMaterial(o);
export const houseMats = [];       // vízvezeték-nézetben ezek lesznek áttetszők
function reg(m) { houseMats.push(m); return m; }
const shared = {};
function sharedMats() {
  if (shared.roof) return shared;
  shared.roof = reg(L({ color: 0x4a4b4e }));
  shared.trim = reg(L({ color: 0xa5a59f }));
  shared.glass = reg(L({ color: 0x24313d }));
  shared.garage = reg(L({ map: garageTex() }));
  shared.stair = STAIR_COLORS.map(c => reg(L({ color: new THREE.Color(c) })));
  shared.facade = {};
  return shared;
}
function facadeMat(style) { const s = sharedMats(); return s.facade[style] || (s.facade[style] = reg(L({ map: facadeTex(style) }))); }

// ---------- háztípusok ----------
const SPEC = {
  ln10:  { L: 3.7, D: 1.25, style: 'ln',    front: [], back: [] },
  ln4:   { L: 3.7, D: 1.25, style: 'ln',    front: [], back: [] },
  sov1:  { L: 4.0, D: 1.30, style: 'sov',   front: [0, 5, 6, 11], back: [] },
  sov2:  { L: 4.0, D: 1.30, style: 'sovb',  front: [1, 4, 7, 10], back: [1, 4, 7, 10] },
  sov3:  { L: 4.0, D: 1.30, style: 'sov',   front: [0, 1, 4, 5, 6, 7, 10, 11], back: [] },
  sov4:  { L: 4.0, D: 1.30, style: 'sovc',  front: [0, 11], back: [0, 1, 10, 11] },
  obuda: { L: 2.0, D: 1.50, style: 'obuda', front: [0, 5], back: [1, 2, 3, 4], legs: true },
  t15:   { L: 1.8, D: 1.60, style: 't15',   front: [0, 4], back: [0, 4], big: true },
  e4:    { L: 3.8, D: 1.25, style: 'e4',    front: [0, 1, 4, 5, 6, 7, 10, 11], back: [] },
};
const geoCache = {};
export function houseDims(type) { const sp = SPEC[type], d = HOUSES[type]; return { L: sp.L, D: sp.D, H: d.levels * LH + (sp.legs ? 0.34 : 0) }; }

function houseGeo(type) {
  if (geoCache[type]) return geoCache[type];
  const sp = SPEC[type], d = HOUSES[type], g = new GB();
  const x0 = -sp.L / 2, x1 = sp.L / 2, z0 = -sp.D / 2, z1 = sp.D / 2;
  const bays = Math.round(sp.L / 0.335), bayW = sp.L / bays, baysD = Math.max(2, Math.round(sp.D / 0.4));
  const yb = sp.legs ? 0.34 : 0, H = yb + d.levels * LH;
  // anyagindexek: 0 homlokzat, 1 tető, 2 betonelem, 3 lépcsőházszín, 4 garázssor, 5 üveg
  let lv0 = 0;
  if (sp.legs) {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) g.box(x0 + 0.14 + i * (sp.L - 0.28) / 3, 0, z0 + 0.14 + j * (sp.D - 0.28), 0.13, yb, 0.13, 2);
    g.box(0, 0, 0, 0.62, yb, 0.62, 2);
    g.quad([-0.12, 0, 0.311], [0.12, 0, 0.311], [0.12, 0.24, 0.311], [-0.12, 0.24, 0.311], 5);
    g.quad([x0, yb, z0], [x1, yb, z0], [x1, yb, z1], [x0, yb, z1], 2);   // a ház alja
  } else if (d.garage) {
    g.walls(x0, x1, 0, LH, z0, z1, 4, bays / 2, baysD / 2, 0, 1); lv0 = 1;
  }
  g.walls(x0, x1, yb + lv0 * LH, H, z0, z1, 0, bays / 2, baysD / 2, lv0 / 2, d.levels / 2);
  // tető, attika, felépítmények
  g.top(x0, x1, H, z0, z1, 1);
  const pr = 0.045;
  g.box(0, H, z1 - pr / 2, sp.L, 0.05, pr, 2); g.box(0, H, z0 + pr / 2, sp.L, 0.05, pr, 2);
  g.box(x0 + pr / 2, H, 0, pr, 0.05, sp.D, 2); g.box(x1 - pr / 2, H, 0, pr, 0.05, sp.D, 2);
  const stairsX = d.stairs === 2 ? [-sp.L / 4, sp.L / 4] : [0];
  for (const sx of stairsX) {
    if (d.lift) { g.box(sx, H, -0.12, sp.big ? 0.8 : 0.56, sp.big ? 0.42 : 0.3, sp.big ? 0.7 : 0.48, 2, 1); g.box(sx + 0.16, H + (sp.big ? 0.42 : 0.3), -0.2, 0.03, 0.32, 0.03, 1); }
    else g.box(sx, H, 0, 0.3, 0.1, 0.3, 2, 1);
    g.box(sx - 0.55, H, 0.2, 0.09, 0.12, 0.09, 2); g.box(sx + 0.6, H, -0.3, 0.09, 0.1, 0.09, 2);
    // lépcsőházi sáv a saját színével
    const zs = z1 + 0.03;
    g.box(sx, 0, zs, 0.3, H + 0.1, 0.06, 3, 1);
    for (let lv = 1; lv < d.levels + (sp.legs ? 1 : 0); lv++) {
      const y = lv * LH + 0.07;
      g.quad([sx - 0.09, y, zs + 0.031], [sx + 0.09, y, zs + 0.031], [sx + 0.09, y + 0.14, zs + 0.031], [sx - 0.09, y + 0.14, zs + 0.031], 5);
    }
    g.quad([sx - 0.08, 0, zs + 0.031], [sx + 0.08, 0, zs + 0.031], [sx + 0.08, 0.2, zs + 0.031], [sx - 0.08, 0.2, zs + 0.031], 5);
    g.box(sx, 0.23, zs + 0.12, 0.44, 0.025, 0.22, 2);
    g.box(sx - 0.2, 0, zs + 0.2, 0.025, 0.23, 0.025, 2); g.box(sx + 0.2, 0, zs + 0.2, 0.025, 0.23, 0.025, 2);
  }
  // erkélyek
  const balc = (cols, side) => {
    for (const c of cols) for (let lv = Math.max(1, lv0); lv < d.levels; lv++) {
      const cx = x0 + (c + 0.5) * bayW, y = yb + lv * LH, zc = side * (sp.D / 2 + 0.07);
      g.box(cx, y - 0.02, zc, bayW * 0.96, 0.025, 0.14, 2);
      g.box(cx, y, side * (sp.D / 2 + 0.135), bayW * 0.96, 0.11, 0.015, 2);
      g.box(cx - bayW * 0.47, y, zc, 0.012, 0.11, 0.14, 2); g.box(cx + bayW * 0.47, y, zc, 0.012, 0.11, 0.14, 2);
    }
  };
  balc(sp.front.filter(c => c < bays), 1); balc(sp.back.filter(c => c < bays), -1);
  return (geoCache[type] = g.build());
}

export function houseMaterials(type, col) {
  const s = sharedMats();
  return [facadeMat(SPEC[type].style), s.roof, s.trim, s.stair[col % s.stair.length], s.garage, s.glass];
}
export function makeHouse(type, col) {
  const m = new THREE.Mesh(houseGeo(type), houseMaterials(type, col));
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

// ---------- egyéb épületek ----------
const own = {};
export function makeOther(type) {
  const grp = new THREE.Group();
  const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; grp.add(m); return m; };
  if (type === 'shop') {
    own.shopWall ||= reg(L({ color: 0xd8d2c2 })); own.shopGlass ||= reg(L({ color: 0x3b5566 })); own.shopSign ||= reg(L({ map: signTex('KÖZÉRT', '#c23a2e', '#fff6e8') })); own.shopRoof ||= reg(L({ color: 0x55565a }));
    add(new THREE.BoxGeometry(1.7, 0.42, 1.4), own.shopWall, 0, 0.21, -0.05);
    add(new THREE.BoxGeometry(1.5, 0.24, 0.02), own.shopGlass, 0, 0.16, 0.66);
    add(new THREE.BoxGeometry(1.3, 0.16, 0.03), own.shopSign, 0, 0.5, 0.64);
    add(new THREE.BoxGeometry(1.8, 0.04, 1.6), own.shopRoof, 0, 0.44, 0);
  } else if (type === 'tower') {
    own.wtC ||= L({ color: 0xcfd6dc }); own.wtB ||= L({ color: 0x5fa8e0 });
    add(new THREE.CylinderGeometry(0.1, 0.16, 1.7, 12), own.wtC, 0, 0.85, 0);
    add(new THREE.CylinderGeometry(0.42, 0.14, 0.5, 16), own.wtC, 0, 1.95, 0);
    add(new THREE.CylinderGeometry(0.43, 0.43, 0.12, 16), own.wtB, 0, 2.26, 0);
    add(new THREE.ConeGeometry(0.43, 0.14, 16), own.wtC, 0, 2.39, 0);
  } else if (type === 'treat') {
    own.wtC ||= L({ color: 0xcfd6dc }); own.wtB ||= L({ color: 0x5fa8e0 }); own.wat ||= L({ color: 0x2f7fc4 });
    for (const [x, z] of [[-0.7, -0.6], [0.7, -0.6]]) { add(new THREE.CylinderGeometry(0.6, 0.6, 0.22, 24), own.wtC, x, 0.11, z); add(new THREE.CylinderGeometry(0.54, 0.54, 0.02, 24), own.wat, x, 0.23, z); }
    add(new THREE.BoxGeometry(2.3, 0.5, 0.8), own.wtC, 0, 0.25, 0.8);
    add(new THREE.BoxGeometry(2.3, 0.1, 0.8), own.wtB, 0, 0.55, 0.8);
    add(new THREE.CylinderGeometry(0.12, 0.12, 0.9, 10), own.wtC, 1.0, 0.45, 0.2);
  }
  return grp;
}

// ---------- építkezés: daru, paneldepó, szintenként növő ház ----------
const site = {};
export function makeSite(type, L_, D, H) {
  site.crane ||= L({ color: 0xe8b21e }); site.panel ||= L({ color: 0xb9b7b0 }); site.dark ||= L({ color: 0x55504a }); site.soil ||= L({ color: 0x8b7355 });
  const grp = new THREE.Group(), box = (w, h, d, mat, x, y, z, parent = grp) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m; };
  const soil = box(L_ + 0.5, 0.02, D + 0.9, site.soil, 0, 0.012, 0.1); soil.castShadow = false; soil.receiveShadow = true;
  // toronydaru a ház mögött
  const mastH = H + 1.1, cx = -L_ / 2 + 0.3, cz = -D / 2 - 0.28;
  box(0.1, mastH, 0.1, site.crane, cx, mastH / 2, cz);
  box(0.42, 0.04, 0.42, site.dark, cx, 0.02, cz);
  const jib = new THREE.Group(); jib.position.set(cx, mastH, cz); grp.add(jib);
  const jl = Math.max(2.2, L_ * 0.8);
  box(jl, 0.06, 0.07, site.crane, jl / 2 - 0.3, 0.03, 0, jib);
  box(0.7, 0.07, 0.09, site.crane, -0.55, 0.03, 0, jib);
  box(0.26, 0.2, 0.2, site.dark, -0.8, -0.06, 0, jib);
  box(0.16, 0.16, 0.14, site.crane, 0.02, 0.1, 0.09, jib);
  const trolley = new THREE.Group(); jib.add(trolley);
  const cable = box(0.012, 1, 0.012, site.dark, 0, -0.5, 0, trolley);
  const load = box(0.32, 0.26, 0.03, site.panel, 0, -1, 0, trolley);
  // paneldepó a ház előtt: fektetett és bakra állított elemek
  for (let s = 0; s < 3; s++) for (let i = 0; i < 4; i++) box(0.32, 0.025, 0.26, site.panel, -L_ / 2 + 0.3 + s * 0.42, 0.04 + i * 0.03, D / 2 + 0.42);
  for (let i = 0; i < 5; i++) { const p = box(0.3, 0.26, 0.022, site.panel, L_ / 2 - 0.5, 0.15, D / 2 + 0.3 + i * 0.05); p.rotation.x = -0.18; }
  box(0.36, 0.03, 0.34, site.dark, L_ / 2 - 0.5, 0.02, D / 2 + 0.4);
  const slab = box(L_, 0.02, D, site.panel, 0, 0, 0);
  grp.userData.update = (p, t) => {
    const top = Math.max(0.02, p * H);
    slab.position.y = top;
    jib.rotation.y = Math.sin(t * 0.5) * 0.9 - 0.5;
    trolley.position.x = jl * (0.45 + 0.35 * Math.sin(t * 0.7));
    const drop = Math.max(0.15, (mastH - top - 0.2) * (0.5 + 0.5 * Math.sin(t * 0.9)));
    cable.scale.y = drop; cable.position.y = -drop / 2; load.position.y = -drop - 0.13;
  };
  return grp;
}
