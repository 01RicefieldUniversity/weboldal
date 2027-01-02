// Panelpolis – közlekedés rajzolása: sínek, járdák, megállók, kereszteződések, metrónézet, mozgó járművek.
import * as THREE from 'three';
import { N, ENTRY } from '../sim/data.js';
import { hAt } from './terrain.js';
import { GB } from './models.js';

const H2 = N / 2, C = h => new THREE.Color(h);
const COL = { bed: C(0x8d877a), steel: C(0xd9d9dc), walk: C(0xc9c6bb), bike: C(0xb4573c), bikeLine: C(0xf2e9d0), resv: C(0xa9b77c), resvEdge: C(0xe9e2b8), plat: C(0xb7b3a8), metro: C(0xffd23f), metroOff: C(0xa08a5a), station: C(0xffffff) };
const L = o => new THREE.MeshLambertMaterial(o);

// ---------- sínek, járda, bicikliút, fenntartott sáv ----------
export function buildRails(sim, Flat, mesh) {
  const f = new Flat(), s = sim.s;
  const at = (layer, x, y) => x >= 0 && y >= 0 && x < N && y < N ? layer[y * N + x] : 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const k = y * N + x, cx = x - H2 + 0.5, cz = y - H2 + 0.5, w = s.walk[k];
    if (w) {
      const hw = w === 1 ? 0.15 : w === 2 ? 0.13 : 0.3, col = w === 1 ? COL.walk : w === 2 ? COL.bike : COL.resv, yy = 0.012;
      const arm = (dx, dy) => { if (!at(s.walk, x + dx, y + dy) && !(w !== 3 && at(s.road, x + dx, y + dy))) return; if (dx) f.rect(cx + (dx > 0 ? hw : -0.5), cz - hw, cx + (dx > 0 ? 0.5 : -hw), cz + hw, yy, col); else f.rect(cx - hw, cz + (dy > 0 ? hw : -0.5), cx + hw, cz + (dy > 0 ? 0.5 : -hw), yy, col); };
      f.rect(cx - hw, cz - hw, cx + hw, cz + hw, yy, col); arm(-1, 0); arm(1, 0); arm(0, -1); arm(0, 1);
      if (w === 2) f.rect(cx - 0.03, cz - 0.03, cx + 0.03, cz + 0.03, 0.014, COL.bikeLine);
      if (w === 3) { f.rect(cx - 0.06, cz - 0.02, cx + 0.06, cz + 0.02, 0.014, COL.resvEdge); }
    }
    if (s.rail[k]) {
      const onRoad = !!s.road[k], yb = 0.0165, yr = 0.021, g = 0.075, t = 0.018, hb = 0.2;
      const e = at(s.rail, x + 1, y) || (x === N - 1 ? 0 : 0), wv = at(s.rail, x - 1, y) || (x === 0 && sim.s.link.tram ? 1 : 0), n = at(s.rail, x, y - 1), so = at(s.rail, x, y + 1);
      if (!onRoad) f.rect(cx - hb, cz - hb, cx + hb, cz + hb, yb, COL.bed);
      const seg = (dx, dy) => {
        if (dx) { const x0 = cx + (dx > 0 ? 0 : -0.5), x1 = cx + (dx > 0 ? 0.5 : 0); if (!onRoad) f.rect(x0, cz - hb, x1, cz + hb, yb, COL.bed); for (const o of [-g, g]) f.rect(x0 - (dx > 0 ? g : 0), cz + o - t, x1 + (dx > 0 ? 0 : g), cz + o + t, yr, COL.steel); }
        else { const z0 = cz + (dy > 0 ? 0 : -0.5), z1 = cz + (dy > 0 ? 0.5 : 0); if (!onRoad) f.rect(cx - hb, z0, cx + hb, z1, yb, COL.bed); for (const o of [-g, g]) f.rect(cx + o - t, z0 - (dy > 0 ? g : 0), cx + o + t, z1 + (dy > 0 ? 0 : g), yr, COL.steel); }
      };
      if (e) seg(1, 0); if (wv) seg(-1, 0); if (n) seg(0, -1); if (so) seg(0, 1);
      if (!e && !wv && !n && !so) for (const o of [-g, g]) f.rect(cx - 0.2, cz + o - t, cx + 0.2, cz + o + t, yr, COL.steel);
      if (s.stop[k]) { const horiz = e || wv; if (horiz) f.rect(cx - 0.45, cz + 0.22, cx + 0.45, cz + 0.42, 0.03, COL.plat); else f.rect(cx + 0.22, cz - 0.45, cx + 0.42, cz + 0.45, 0.03, COL.plat); }
    }
  }
  if (s.link.tram) for (let y = 0; y < N; y++) if (s.rail[y * N]) { const cz = y - H2 + 0.5; f.rect(-H2 - 300, cz - 0.2, -H2, cz + 0.2, 0.0165, COL.bed); for (const o of [-0.075, 0.075]) f.rect(-H2 - 300, cz + o - 0.018, -H2, cz + o + 0.018, 0.021, COL.steel); }
  f.into(mesh);
}

// ---------- metrónézet ----------
export function buildMetro(sim, Flat, mesh) {
  const f = new Flat(), s = sim.s, hw = 0.17, yy = 0.07;
  const M = (x, y) => x >= 0 && y >= 0 && x < N && y < N ? s.metro[y * N + x] : 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (!s.metro[y * N + x]) continue;
    const cx = x - H2 + 0.5, cz = y - H2 + 0.5, col = COL.metro;
    f.rect(cx - hw, cz - hw, cx + hw, cz + hw, yy, col);
    if (M(x - 1, y) || (x === 0 && s.link.metro)) f.rect(cx - 0.5, cz - hw, cx - hw, cz + hw, yy, col);
    if (M(x + 1, y)) f.rect(cx + hw, cz - hw, cx + 0.5, cz + hw, yy, col);
    if (M(x, y - 1)) f.rect(cx - hw, cz - 0.5, cx + hw, cz - hw, yy, col);
    if (M(x, y + 1)) f.rect(cx - hw, cz + hw, cx + hw, cz + 0.5, yy, col);
    if (x === 0 && s.link.metro) f.rect(-H2 - 300, cz - hw, -H2, cz + hw, yy, col);
  }
  for (const b of s.buildings) if (b.type === 'mstop') { const cx = b.x - H2 + 0.5, cz = b.y - H2 + 0.5; f.rect(cx - 0.46, cz - 0.46, cx + 0.46, cz + 0.46, 0.075, COL.station); f.rect(cx - 0.3, cz - 0.3, cx + 0.3, cz + 0.3, 0.08, b.st === 'done' ? COL.metro : COL.metroOff); }
  f.into(mesh);
}

// ---------- megállók, lámpák, körforgalmak, utcanévtáblák ----------
const M = {};
function mats() {
  if (M.pole) return M;
  M.pole = L({ color: 0x4b5057 }); M.roof = L({ color: 0xd8b13a }); M.glass = L({ color: 0x9fc4d8, transparent: true, opacity: 0.55 }); M.house = L({ color: 0xcfc8b8 }); M.dark = L({ color: 0x2b2d31 });
  M.red = new THREE.MeshBasicMaterial({ color: 0xff3b30 }); M.yel = new THREE.MeshBasicMaterial({ color: 0xffc93c }); M.grn = new THREE.MeshBasicMaterial({ color: 0x3ddc6a });
  M.island = L({ color: 0x58a846 }); M.curb = L({ color: 0xd8d5cb }); M.soil = L({ color: 0x8b7355 }); M.cone = L({ color: 0xff7a1a }); M.flower = L({ color: 0xe8536b });
  return M;
}
const BOX = new THREE.BoxGeometry(1, 1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 24);
function signSprite(name) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 96; const g = c.getContext('2d');
  g.font = '700 50px Inter, Arial, sans-serif'; const w = Math.min(500, g.measureText(name).width + 44);
  g.fillStyle = '#ffffff'; g.strokeStyle = '#1d3a8a'; g.lineWidth = 6; g.beginPath(); g.roundRect(256 - w / 2, 10, w, 76, 12); g.fill(); g.stroke();
  g.fillStyle = '#1d3a8a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, 256, 50, 470);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true })); sp.scale.set(2.6, 0.49, 1); sp.renderOrder = 9; return sp;
}
export function buildFixtures(sim, grp) {
  for (const o of grp.children) { if (o.isSprite) { o.material.map.dispose(); o.material.dispose(); } }
  grp.clear(); const m = mats(), s = sim.s;
  const add = (geo, mat, sx, sy, sz, x, y, z, shadow = true) => { const o = new THREE.Mesh(geo, mat); o.scale.set(sx, sy, sz); o.position.set(x, y + hAt(x, z), z); o.castShadow = shadow; o.receiveShadow = true; grp.add(o); return o; };
  for (let k = 0; k < N * N; k++) {
    if (!s.stop[k]) continue;
    const x = k % N, y = (k / N) | 0, cx = x - H2 + 0.5, cz = y - H2 + 0.5, horiz = (x > 0 && s.rail[k - 1]) || (x < N - 1 && s.rail[k + 1]);
    const px = horiz ? cx : cx + 0.32, pz = horiz ? cz + 0.32 : cz;
    add(BOX, m.roof, horiz ? 0.6 : 0.16, 0.025, horiz ? 0.16 : 0.6, px, 0.3, pz);
    add(BOX, m.glass, horiz ? 0.6 : 0.02, 0.24, horiz ? 0.02 : 0.6, horiz ? px : px + 0.07, 0.17, horiz ? pz + 0.07 : pz, false);
    for (const d of [-0.28, 0.28]) add(BOX, m.pole, 0.02, 0.28, 0.02, horiz ? px + d : px, 0.16, horiz ? pz : pz + d);
    if (s.stop[k] === 2) {            // fejvégállomás: forgalmi épület és visszafordító hurok
      const hx = horiz ? cx : cx - 0.45, hz = horiz ? cz - 0.45 : cz;
      add(BOX, m.house, 0.5, 0.3, 0.36, hx, 0.15, hz); add(BOX, m.dark, 0.56, 0.03, 0.42, hx, 0.315, hz);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.02, 4, 28).rotateX(Math.PI / 2), m.pole); ring.position.set(cx, 0.025 + hAt(cx, cz), cz); grp.add(ring);
    }
  }
  for (const j of s.junc) {
    const cx = j.x - H2 + 0.5, cz = j.y - H2 + 0.5, works = s.day < j.until;
    if (j.t === 'light') {
      for (const [dx, dz] of [[-0.42, -0.42], [0.42, 0.42]]) { add(BOX, m.pole, 0.025, 0.5, 0.025, cx + dx, 0.25, cz + dz); add(BOX, m.dark, 0.07, 0.2, 0.07, cx + dx, 0.58, cz + dz); if (!works) { add(BOX, m.red, 0.045, 0.045, 0.075, cx + dx, 0.64, cz + dz, false); add(BOX, m.yel, 0.045, 0.045, 0.075, cx + dx, 0.58, cz + dz, false); add(BOX, m.grn, 0.075, 0.045, 0.045, cx + dx, 0.52, cz + dz, false); } }
    } else {
      const R = j.r === 1 ? 0.62 : 1.35;
      add(CYL, m.curb, R + 0.06, 0.04, R + 0.06, cx, 0.035, cz, false); add(CYL, works ? m.soil : m.island, R, 0.07, R, cx, 0.05, cz, false);
      if (works) for (let i = 0; i < 10; i++) { const a = i * 0.628, rr = j.r + 0.35; const o = add(new THREE.ConeGeometry(0.06, 0.18, 6), m.cone, 1, 1, 1, cx + Math.cos(a) * rr, 0.09, cz + Math.sin(a) * rr); o.castShadow = false; }
      else { add(CYL, m.flower, R * 0.45, 0.1, R * 0.45, cx, 0.06, cz, false); if (j.r === 2) { const t = add(new THREE.IcosahedronGeometry(0.34, 1), m.island, 1, 1.2, 1, cx, 0.7, cz); add(BOX, m.soil, 0.06, 0.45, 0.06, cx, 0.25, cz); t.material = L({ color: 0x3f8f3a, flatShading: true }); } }
    }
  }
  for (const g of s.signs) { const sp = signSprite(g.name); sp.position.set(g.x - H2 + 0.5, 0.75 + hAt(g.x - H2 + 0.5, g.y - H2 + 0.5), g.y - H2 + 0.5); grp.add(sp); add(BOX, m.pole, 0.02, 0.5, 0.02, g.x - H2 + 0.5, 0.25, g.y - H2 + 0.5); }
}

// ---------- mozgó járművek: autók, kék buszok, villamosok ----------
const CAR_COLS = [0xc9463d, 0xe8e2d0, 0x3f6fb0, 0x6b7076, 0xd9b23a, 0x2f7d4f, 0x8a3f6a, 0x222428, 0xa8c4d8, 0xf0f0f0];
function inst(scene, geo, mat, cap) { const m = new THREE.InstancedMesh(geo, mat, cap); m.castShadow = true; m.frustumCulled = false; m.count = 0; scene.add(m); return m; }
function vehGeo(len, w, h, cab) { const g = new GB(); g.box(0, 0.02, 0, len, h * 0.55, w, 0); if (cab) g.box(cab[0], 0.02 + h * 0.55, 0, cab[1], h * 0.45, w * 0.9, 0); return g.build(); }
function tramTex() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 32; const g = c.getContext('2d');
  g.fillStyle = '#f2c41d'; g.fillRect(0, 0, 128, 32); g.fillStyle = '#27323c'; for (let i = 0; i < 6; i++) g.fillRect(6 + i * 20.5, 4, 15, 12); g.fillStyle = '#d9d9d9'; g.fillRect(0, 27, 128, 5);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function busTex() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 32; const g = c.getContext('2d');
  g.fillStyle = '#1f5fbf'; g.fillRect(0, 0, 128, 32); g.fillStyle = '#1c2630'; for (let i = 0; i < 6; i++) g.fillRect(5 + i * 20.5, 3, 16, 13); g.fillStyle = '#e8eef5'; g.fillRect(0, 19, 128, 3);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function boxGeoUV(len, w, h) {      // hosszú doboz, az oldalain ablaksor
  const g = new GB(), x0 = -len / 2, x1 = len / 2, z = w / 2, y0 = 0.03, y1 = 0.03 + h;
  g.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], 0, [0, 0, 1, 1]); g.quad([x1, y0, -z], [x0, y0, -z], [x0, y1, -z], [x1, y1, -z], 0, [0, 0, 1, 1]);
  g.quad([x1, y0, z], [x1, y0, -z], [x1, y1, -z], [x1, y1, z], 0, [0, 0, 0.16, 1]); g.quad([x0, y0, -z], [x0, y0, z], [x0, y1, z], [x0, y1, -z], 0, [0, 0, 0.16, 1]);
  g.quad([x0, y1, z], [x1, y1, z], [x1, y1, -z], [x0, y1, -z], 0, [0, 0.9, 0.1, 1]);
  return g.build();
}
export class Traffic {
  constructor(scene) {
    this.cars = inst(scene, vehGeo(0.2, 0.095, 0.085, [-0.012, 0.1]), L({}), 340);
    const bm = L({ map: busTex() });
    this.bus = inst(scene, boxGeoUV(0.42, 0.11, 0.13), bm, 4); this.busA = inst(scene, boxGeoUV(0.66, 0.11, 0.13), bm, 4);
    this.tram = inst(scene, boxGeoUV(0.82, 0.12, 0.15), L({ map: tramTex() }), 20);
    this.A = []; this.B = []; this.T = []; this.netRev = -1; this.o = new THREE.Object3D(); this.c = new THREE.Color(); this.acc = 0;
  }
  setVisible(v) { this.cars.visible = this.bus.visible = this.busA.visible = this.tram.visible = v; }
  reset() { this.A = []; this.B = []; this.T = []; this.netRev = -1; }
  spawnCar(sim) {
    const hs = this.houses; if (!hs.length) return null;
    const b = hs[Math.floor(Math.random() * hs.length)], path = []; let k = b.att, g = 0;
    while (k >= 0 && g++ < 2000) { path.push(k); k = sim.par[k]; }
    if (path.length < 3) return null;
    if (Math.random() < 0.5) path.reverse();
    return { path, i: Math.random() < 0.3 ? Math.random() * (path.length - 1) : 0, col: CAR_COLS[Math.floor(Math.random() * CAR_COLS.length)], v: 0.85 + Math.random() * 0.3 };
  }
  rebuild(sim) {
    this.netRev = sim.rev.net;
    const ok = a => a.path.every(k => sim.par[k] !== -2);
    this.A = this.A.filter(ok);
    this.houses = sim.s.buildings.filter(b => b.att >= 0 && b.st === 'done' && (b.pop > 0));
    // buszok: a városból a telep legtávolabbi pontjáig és vissza
    this.B = [];
    if (sim.order.length > 14) {
      const path = []; let k = sim.order[sim.order.length - 1], g = 0; while (k >= 0 && g++ < 4000) { path.push(k); k = sim.par[k]; }
      const loop = path.slice().reverse().concat(path.slice(1));
      this.B.push({ path: loop, i: 0, art: false }); if (path.length > 30) this.B.push({ path: loop, i: loop.length / 2, art: true });
    }
    const c = sim.s.transit.tram; this.T = [];
    if (!c.pause) for (const p of sim.tramPaths) { const n = Math.max(1, Math.min(4, Math.round(p.length / 14 * (c.head <= 10 ? 1 : c.head <= 30 ? 0.5 : 0.25)))); for (let i = 0; i < n; i++) this.T.push({ path: p, i: (p.length - 1) * i / n, dir: i % 2 ? -1 : 1, wait: 0 }); }
  }
  place(mesh, n, path, i, side, sim, road) {
    const i0 = Math.min(path.length - 2, Math.floor(i)), fr = i - i0, a = path[i0], b = path[i0 + 1];
    const ax = a % N, ay = (a / N) | 0, dx = (b % N) - ax, dz = ((b / N) | 0) - ay;
    const off = road ? (sim.s.road[a] === 2 ? 0.27 : 0.13) * side : 0;
    const px = ax + dx * fr - H2 + 0.5 - dz * off, pz = ay + dz * fr - H2 + 0.5 + dx * off; this.o.position.set(px, hAt(px, pz) + 0.02, pz); this.o.rotation.y = Math.atan2(-dz, dx); this.o.updateMatrix();
    mesh.setMatrixAt(n, this.o.matrix);
  }
  update(sim, dt, paused) {
    if (this.netRev !== sim.rev.net) this.rebuild(sim);
    const target = Math.min(340, this.houses.length ? Math.round(5 + sim.trips / 3.5) : 0);
    if (!paused) {
      while (this.A.length < target) { const a = this.spawnCar(sim); if (!a) break; this.A.push(a); }
      for (let n = this.A.length - 1; n >= 0; n--) {
        const a = this.A[n], k = a.path[Math.min(a.path.length - 1, Math.floor(a.i))];
        a.i += dt * 2.6 * a.v * Math.max(0.05, Math.min(1, 1.12 - sim.cong[k]));
        if (a.i >= a.path.length - 1) { const nw = this.A.length > target ? null : this.spawnCar(sim); if (nw) { nw.i = 0; this.A[n] = nw; } else this.A.splice(n, 1); }
      }
      for (const b of this.B) { const k = b.path[Math.floor(b.i)]; b.i += dt * 2.0 * Math.max(0.05, Math.min(1, 1.12 - sim.cong[k])); if (b.i >= b.path.length - 1) b.i = 0; }
      for (const t of this.T) {
        if (t.wait > 0) { t.wait -= dt; continue; }
        const before = Math.round(t.i); t.i += t.dir * dt * 2.2; const L1 = t.path.length - 1;
        if (t.i >= L1) { t.i = L1; t.dir = -1; t.wait = 1.2; } else if (t.i <= 0) { t.i = 0; t.dir = 1; t.wait = 1.2; }
        else if (Math.round(t.i) !== before && sim.s.stop[t.path[Math.round(t.i)]]) t.wait = 0.7;
      }
    }
    let n = 0;
    for (const a of this.A) { this.place(this.cars, n, a.path, a.i, 1, sim, true); this.cars.setColorAt(n, this.c.setHex(a.col)); n++; }
    this.cars.count = n; this.cars.instanceMatrix.needsUpdate = true; if (this.cars.instanceColor) this.cars.instanceColor.needsUpdate = true;
    let nb = 0, na = 0; for (const b of this.B) { if (b.art) this.place(this.busA, na++, b.path, b.i, 1, sim, true); else this.place(this.bus, nb++, b.path, b.i, 1, sim, true); }
    this.bus.count = nb; this.busA.count = na; this.bus.instanceMatrix.needsUpdate = this.busA.instanceMatrix.needsUpdate = true;
    let nt = 0; for (const t of this.T) if (nt < 20) this.place(this.tram, nt++, t.path, Math.min(t.i, t.path.length - 1.001), 1, sim, false);
    this.tram.count = nt; this.tram.instanceMatrix.needsUpdate = true;
  }
}
