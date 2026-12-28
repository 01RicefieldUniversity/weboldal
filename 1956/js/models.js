// Geometry builders: buildings, ruins and unit models
import * as THREE from 'three';
import * as TX from './tex.js';

export class GB {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.i = [[], [], []]; }
  quad(a, b, c, d, ref, uv, m = 0, col = [1, 1, 1]) {
    const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
    let n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]; const l = Math.hypot(...n) || 1; n = n.map(v => v / l);
    let P = [a, b, c, d], U = uv || [[0, 0], [1, 0], [1, 1], [0, 1]];
    if (n[0] * ref[0] + n[1] * ref[1] + n[2] * ref[2] < 0) { P = [a, d, c, b]; U = [U[0], U[3], U[2], U[1]]; n = n.map(v => -v); }
    const base = this.p.length / 3; for (let k = 0; k < 4; k++) { this.p.push(...P[k]); this.n.push(...n); this.u.push(...U[k]); this.c.push(...col); }
    this.i[m].push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  wall(ax, az, bx, bz, y0, y1, ref, col, m = 0, vt = 1, bay = 3.4) {
    const len = Math.hypot(bx - ax, bz - az), u = Math.max(1, Math.round(len / bay)) / 4;
    this.quad([ax, y0, az], [bx, y0, bz], [bx, y1, bz], [ax, y1, az], [ref[0], 0, ref[1]], [[0, 0], [u, 0], [u, vt], [0, vt]], m, col);
  }
  box(x0, y0, z0, x1, y1, z1, m, col, uvs = 1) {
    const U = (w, h) => [[0, 0], [w / uvs, 0], [w / uvs, h / uvs], [0, h / uvs]];
    this.quad([x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [0, 0, -1], U(x1 - x0, y1 - y0), m, col);
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], U(x1 - x0, y1 - y0), m, col);
    this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], U(z1 - z0, y1 - y0), m, col);
    this.quad([x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0], [1, 0, 0], U(z1 - z0, y1 - y0), m, col);
    this.quad([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], [0, 1, 0], U(x1 - x0, z1 - z0), m, col);
  }
  rectWalls(x0, z0, x1, z1, y0, y1, out, col, m = 0, vt = 1) {
    const s = out ? 1 : -1;
    this.wall(x0, z0, x1, z0, y0, y1, [0, -s], col, m, vt); this.wall(x0, z1, x1, z1, y0, y1, [0, s], col, m, vt);
    this.wall(x0, z0, x0, z1, y0, y1, [-s, 0], col, m, vt); this.wall(x1, z0, x1, z1, y0, y1, [s, 0], col, m, vt);
  }
  hip(x0, z0, x1, z1, h, rise, m = 1, col = [1, 1, 1]) {
    const W = x1 - x0, D = z1 - z0, k = Math.min(W, D) / 2, zm = (z0 + z1) / 2, xm = (x0 + x1) / 2, t = 1.2;
    if (W >= D) {
      const a = x0 + k, b = x1 - k;
      this.quad([x0, h, z1], [x1, h, z1], [b, h + rise, zm], [a, h + rise, zm], [0, 1, 1], [[0, 0], [W / 4, 0], [W / 4, t], [0, t]], m, col);
      this.quad([x0, h, z0], [x1, h, z0], [b, h + rise, zm], [a, h + rise, zm], [0, 1, -1], [[0, 0], [W / 4, 0], [W / 4, t], [0, t]], m, col);
      this.quad([x0, h, z0], [x0, h, z1], [a, h + rise, zm], [a, h + rise, zm - 0.01], [-1, 1, 0], [[0, 0], [D / 4, 0], [D / 8, t], [D / 8, t]], m, col);
      this.quad([x1, h, z0], [x1, h, z1], [b, h + rise, zm], [b, h + rise, zm - 0.01], [1, 1, 0], [[0, 0], [D / 4, 0], [D / 8, t], [D / 8, t]], m, col);
    } else {
      const a = z0 + k, b = z1 - k;
      this.quad([x1, h, z0], [x1, h, z1], [xm, h + rise, b], [xm, h + rise, a], [1, 1, 0], [[0, 0], [D / 4, 0], [D / 4, t], [0, t]], m, col);
      this.quad([x0, h, z0], [x0, h, z1], [xm, h + rise, b], [xm, h + rise, a], [-1, 1, 0], [[0, 0], [D / 4, 0], [D / 4, t], [0, t]], m, col);
      this.quad([x0, h, z0], [x1, h, z0], [xm, h + rise, a], [xm - 0.01, h + rise, a], [0, 1, -1], [[0, 0], [W / 4, 0], [W / 8, t], [W / 8, t]], m, col);
      this.quad([x0, h, z1], [x1, h, z1], [xm, h + rise, b], [xm - 0.01, h + rise, b], [0, 1, 1], [[0, 0], [W / 4, 0], [W / 8, t], [W / 8, t]], m, col);
    }
  }
  ringRoof(o, c, h, rise, m = 1) {
    const r = { x0: (o.x0 + c.x0) / 2, x1: (o.x1 + c.x1) / 2, z0: (o.z0 + c.z0) / 2, z1: (o.z1 + c.z1) / 2 }, y = h + rise, w = [1, 1, 1], t = 1;
    const S = (A, B, C, D, ref) => { const L = Math.hypot(B[0] - A[0], B[2] - A[2]) / 4; this.quad(A, B, C, D, ref, [[0, 0], [L, 0], [L, t], [0, t]], m, w); };
    for (const [R, hh, s] of [[o, h, 1], [c, h, -1]]) {
      S([R.x0, hh, R.z0], [R.x1, hh, R.z0], [r.x1, y, r.z0], [r.x0, y, r.z0], [0, 1, -s]); S([R.x0, hh, R.z1], [R.x1, hh, R.z1], [r.x1, y, r.z1], [r.x0, y, r.z1], [0, 1, s]);
      S([R.x0, hh, R.z0], [R.x0, hh, R.z1], [r.x0, y, r.z1], [r.x0, y, r.z0], [-s, 1, 0]); S([R.x1, hh, R.z0], [R.x1, hh, R.z1], [r.x1, y, r.z1], [r.x1, y, r.z0], [s, 1, 0]);
    }
  }
  geo() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    const idx = []; let s = 0; this.i.forEach((a, m) => { if (!a.length) return; g.addGroup(s, a.length, m); idx.push(...a); s += a.length; }); g.setIndex(idx); return g;
  }
}

const M = {}; // shared materials
export function mats() {
  if (M.done) return M; M.done = true; M.fac = {};
  const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0, ...o });
  M.tile = std({ map: TX.roofTile(), vertexColors: true }); M.flat = std({ map: TX.roofFlat(), vertexColors: true });
  M.copper = std({ map: TX.roofTile(), color: 0x6fae95, vertexColors: true }); M.slate = std({ map: TX.roofTile(), color: 0x777788, vertexColors: true });
  M.brick = std({ map: TX.brick(), vertexColors: true }); M.sandbag = std({ map: TX.sandbag() }); M.cobble = std({ map: TX.cobbleGrey() });
  M.olive = std({ color: 0x4d5a3c, roughness: 0.7 }); M.dark = std({ color: 0x1d1d1b, roughness: 0.8 }); M.steel = std({ color: 0x3a3d40, roughness: 0.5, metalness: 0.6 });
  M.yellow = std({ color: 0xd69a14, roughness: 0.55 }); M.cream = std({ color: 0xe9e2c8, roughness: 0.6 }); M.grey = std({ color: 0x77756f }); M.glass = std({ color: 0x222a30, roughness: 0.2, metalness: 0.4 });
  M.green = std({ color: 0x3f5a3a }); M.brown = std({ color: 0x6b4a32 }); M.red = std({ color: 0xa02a1e }); M.black = std({ color: 0x151515, roughness: 0.6, metalness: 0.3 }); M.wood = std({ color: 0x7a5a3a });
  M.coat = std({ color: 0x6a5740 }); M.khaki = std({ color: 0x5b6140 }); M.skin = std({ color: 0xd8b090 }); M.bronze = std({ color: 0x5a4a34, roughness: 0.45, metalness: 0.7 }); M.stone = std({ color: 0x8e8a80 });
  M.white = std({ color: 0xf0ede4 }); M.flagR = std({ color: 0xc0282a, side: 2 }); M.flagG = std({ color: 0x2e7a45, side: 2 }); M.flagW = std({ color: 0xf2f0ea, side: 2 }); M.pot = std({ color: 0x8c8f93, roughness: 0.35, metalness: 0.8 });
  M.carpet = std({ map: TX.carpet(), roughness: 1 }); M.wreck = std({ color: 0x1c1a17, roughness: 1 });
  return M;
}
export function facMat(style, floors) {
  const m = mats(), k = style + floors; if (m.fac[k]) return m.fac[k]; const f = TX.facade(style, floors);
  return m.fac[k] = new THREE.MeshStandardMaterial({ map: f.map, emissiveMap: f.em, emissive: 0xffffff, emissiveIntensity: 0, vertexColors: true, roughness: 0.92 });
}
const TINTS = [[1, 0.88, 0.66], [0.96, 0.8, 0.72], [0.84, 0.84, 0.8], [0.84, 0.9, 0.78], [1, 0.95, 0.82], [0.9, 0.72, 0.6], [0.92, 0.9, 0.84], [0.98, 0.84, 0.58]];
const FH = { ecl: 4.1, szec: 4.1, hotel: 4.2, poor: 4.0, bauhaus: 3.3, panel: 3.1, brutal: 3.3, gov: 4.6, station: 4.6, church: 11 };
export const bHeight = d => d.floors * FH[d.style];
const P = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; return o; };
const bx = (w, h, d, m, x = 0, y = 0, z = 0) => { const o = P(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); return o; };
const cyl = (r, h, m, x = 0, y = 0, z = 0, seg = 10, r2) => { const o = P(new THREE.CylinderGeometry(r2 ?? r, r, h, seg), m); o.position.set(x, y, z); return o; };

export function makeBuilding(d, idx) {
  const m = mats(), gb = new GB(), h = bHeight(d), cx = d.x, cz = d.z; TX.setSeed(idx * 7919 + 13);
  const L = { x0: d.x0 - cx, x1: d.x1 - cx, z0: d.z0 - cz, z1: d.z1 - cz };
  const tint = d.style === 'ecl' ? TINTS[idx % TINTS.length] : d.style === 'poor' ? TINTS[(idx * 3) % TINTS.length].map(v => v * 0.95) : [1, 1, 1];
  let roof = m.tile; const flat = ['bauhaus', 'panel', 'brutal', 'gov'].includes(d.style);
  if (flat) roof = m.flat; if (d.style === 'hotel' || d.style === 'szec') roof = m.copper; if (d.style === 'church') roof = m.slate;
  const mesh = new THREE.Group();
  if (d.type === 'church') {
    const tz = L.z1 - 7; // tower on the south end, facing the park side
    gb.rectWalls(L.x0, L.z0, L.x1, tz, 0, h, true, tint); gb.hip(L.x0 - 0.4, L.z0 - 0.4, L.x1 + 0.4, tz, h, 5);
    gb.rectWalls(-4, tz, 4, L.z1 + 1, 0, 26, true, tint, 0, 2.4);
    for (const [ax, az, bx2, bz2, r] of [[-4.4, tz - 0.4, 4.4, tz - 0.4, [0, 1, -1]], [-4.4, L.z1 + 1.4, 4.4, L.z1 + 1.4, [0, 1, 1]], [-4.4, tz - 0.4, -4.4, L.z1 + 1.4, [-1, 1, 0]], [4.4, tz - 0.4, 4.4, L.z1 + 1.4, [1, 1, 0]]])
      gb.quad([ax, 26, az], [bx2, 26, bz2], [0, 40, (tz + L.z1 + 1) / 2], [0.01, 40, (tz + L.z1 + 1) / 2], r, [[0, 0], [2, 0], [1, 2], [1, 2]], 1);
    const cross = bx(0.3, 3, 0.3, m.steel, 0, 41.5, (tz + L.z1 + 1) / 2); cross.add(bx(1.6, 0.3, 0.3, m.steel, 0, 0.5, 0)); mesh.add(cross);
  } else if (d.type === 'station') {
    gb.rectWalls(L.x0, L.z0, L.x1, L.z1, 0, h, true, tint); gb.hip(L.x0 - 0.5, L.z0 - 0.5, L.x1 + 0.5, L.z1 + 0.5, h, 4);
    gb.rectWalls(-16, L.z0 - 1, 16, L.z1 + 4, 0, h + 4.5, true, tint, 0, 1.5); gb.hip(-16.6, L.z0 - 1.6, 16.6, L.z1 + 4.6, h + 4.5, 5);
    const can = bx(L.x1 - L.x0 - 10, 0.4, 9, m.steel, 0, 5.2, L.z0 - 5.5); mesh.add(can); for (let x = L.x0 + 10; x < L.x1 - 8; x += 14) mesh.add(cyl(0.2, 5.2, m.steel, x, 2.6, L.z0 - 9));
  } else if (d.cx0 !== undefined) {
    const c = { x0: d.cx0 - cx, x1: d.cx1 - cx, z0: d.cz0 - cz, z1: d.cz1 - cz };
    gb.rectWalls(L.x0, L.z0, L.x1, L.z1, 0, h, true, tint); gb.rectWalls(c.x0, c.z0, c.x1, c.z1, 0, h, false, tint.map(v => v * 0.92));
    if (flat) { for (const [a, b, e, f] of [[L.x0, L.z0, L.x1, c.z0], [L.x0, c.z1, L.x1, L.z1], [L.x0, c.z0, c.x0, c.z1], [c.x1, c.z0, L.x1, c.z1]]) gb.quad([a, h, b], [e, h, b], [e, h, f], [a, h, f], [0, 1, 0], [[0, 0], [(e - a) / 6, 0], [(e - a) / 6, (f - b) / 6], [0, (f - b) / 6]], 1); }
    else gb.ringRoof(L, c, h, Math.min(3.6, (c.x0 - L.x0) * 0.6 + 1));
  } else {
    gb.rectWalls(L.x0, L.z0, L.x1, L.z1, 0, h, true, tint);
    if (flat) { gb.quad([L.x0, h, L.z0], [L.x1, h, L.z0], [L.x1, h, L.z1], [L.x0, h, L.z1], [0, 1, 0], [[0, 0], [(L.x1 - L.x0) / 6, 0], [(L.x1 - L.x0) / 6, (L.z1 - L.z0) / 6], [0, (L.z1 - L.z0) / 6]], 1); if (d.style !== 'panel') gb.box(L.x0 + 4, h, L.z0 + 4, L.x0 + 10, h + 2.6, L.z0 + 9, 1, [0.8, 0.8, 0.8], 6); }
    else gb.hip(L.x0 - 0.4, L.z0 - 0.4, L.x1 + 0.4, L.z1 + 0.4, h, Math.min(4.5, Math.min(L.x1 - L.x0, L.z1 - L.z0) * 0.3));
  }
  if (flat) { // attic wall + rooftop clutter so flat roofs do not read as empty slabs
    const pc = [1.55, 1.5, 1.4], ring = d.cx0 !== undefined && d.type !== 'station' && d.type !== 'church', t = 0.55, ph = 0.9;
    const par = (x0, z0, x1, z1) => { gb.box(x0, h, z0, x1, h + ph, z0 + t, 1, pc, 6); gb.box(x0, h, z1 - t, x1, h + ph, z1, 1, pc, 6); gb.box(x0, h, z0 + t, x0 + t, h + ph, z1 - t, 1, pc, 6); gb.box(x1 - t, h, z0 + t, x1, h + ph, z1 - t, 1, pc, 6); };
    par(L.x0, L.z0, L.x1, L.z1); const strips = [];
    if (ring) { const c = { x0: d.cx0 - cx, x1: d.cx1 - cx, z0: d.cz0 - cz, z1: d.cz1 - cz }; par(c.x0 - t, c.z0 - t, c.x1 + t, c.z1 + t); strips.push([L.x0, L.z0, L.x1, c.z0], [L.x0, c.z1, L.x1, L.z1], [L.x0, c.z0, c.x0, c.z1], [c.x1, c.z0, L.x1, c.z1]); } else strips.push([L.x0, L.z0, L.x1, L.z1]);
    for (const [x0, z0, x1, z1] of strips) { const w = x1 - x0 - 3, dp = z1 - z0 - 3; if (w < 4 || dp < 4) continue; const n = Math.max(1, Math.round(w * dp / 260));
      for (let i = 0; i < n; i++) { const k = TX.rs(), x = x0 + 1.5 + TX.rs() * (w - 3), z = z0 + 1.5 + TX.rs() * (dp - 3);
        if (k < 0.22 && w > 9 && dp > 9) gb.box(x, h, z, x + 4.2, h + 2.7, z + 5.2, 1, [1.25, 1.2, 1.12], 6); // stair head
        else if (k < 0.5) { const lx = w > dp; gb.box(x, h, z, x + (lx ? Math.min(7, w - 3) : 1.6), h + 0.45, z + (lx ? 1.6 : Math.min(7, dp - 3)), 1, [1.5, 1.75, 1.95], 12); } // skylight
        else if (k < 0.8) { gb.box(x, h, z, x + 1.3, h + 1.1, z + 1.3, 1, [0.75, 0.75, 0.75], 6); gb.box(x - 0.15, h + 1.1, z - 0.15, x + 1.45, h + 1.3, z + 1.45, 1, [0.5, 0.5, 0.5], 6); } // vent
        else gb.box(x, h, z, x + 0.8, h + 2.6, z + 0.8, 1, [0.95, 0.7, 0.6], 6); } } // chimney
  }
  const body = P(gb.geo(), [facMat(d.style, d.type === 'church' ? 1 : d.floors), roof]); body.userData.base = body.geometry.attributes.color.array.slice();
  mesh.add(body); mesh.userData.body = body; mesh.position.set(cx, 0, cz);
  // detail (shown when zoomed in): chimneys, domes, flag
  const det = new THREE.Group(); mesh.add(det); mesh.userData.detail = det;
  if (!flat && d.type !== 'church') { const n = Math.max(2, Math.round((L.x1 - L.x0 + L.z1 - L.z0) / 14)); for (let i = 0; i < n; i++) { const t = TX.rs(), s = i % 2; const x = s ? L.x0 + 2 + t * (L.x1 - L.x0 - 4) : (i % 4 < 2 ? L.x0 + 2.5 : L.x1 - 2.5), z = s ? (i % 4 < 2 ? L.z0 + 2.5 : L.z1 - 2.5) : L.z0 + 2 + t * (L.z1 - L.z0 - 4); det.add(bx(0.9, 2.4, 0.9, m.brick, x, h + 1.6, z)); } }
  if (d.style === 'hotel' || d.style === 'szec') for (const [x, z] of [[L.x0 + 3, L.z0 + 3], [L.x1 - 3, L.z0 + 3], [L.x0 + 3, L.z1 - 3], [L.x1 - 3, L.z1 - 3]]) { const dm = P(new THREE.SphereGeometry(3.2, 12, 8, 0, 7, 0, 1.6), m.copper); dm.position.set(x, h + 1.5, z); mesh.add(dm); mesh.add(cyl(0.12, 3, m.steel, x, h + 6, z)); }
  if (d.type === 'hq') { const pole = cyl(0.12, 9, m.steel, L.x0 + 3, h + 4.5, L.z0 + 1); mesh.add(pole); [m.flagR, m.flagW, m.flagG].forEach((fm, i) => { const f = bx(4.2, 0.9, 0.06, fm, L.x0 + 5.2, h + 8.4 - i * 0.9, L.z0 + 1); mesh.add(f); }); }
  return mesh;
}

export function makeRuin(d, st, idx) {
  const m = mats(), gb = new GB(), h = bHeight(d), W = d.x1 - d.x0, D = d.z1 - d.z0; TX.setSeed(idx * 331 + 7);
  const hx = st.hx || 0, hz = st.hz || 1, ox = hx * Math.min(W, 30) * 0.3, oz = hz * Math.min(D, 30) * 0.3;
  const n = Math.round(12 + (W * D) / 160);
  for (let i = 0; i < n; i++) {
    const x = (TX.rs() - 0.5) * W * 0.95 + ox, z = (TX.rs() - 0.5) * D * 0.95 + oz, s = 2 + TX.rs() * Math.min(9, W * 0.25), hh = 0.6 + TX.rs() * h * 0.22, c = 0.45 + TX.rs() * 0.5;
    gb.box(x - s / 2, 0, z - s / 2 * (0.6 + TX.rs()), x + s / 2, hh, z + s / 2, 0, [c, c * 0.95, c * 0.9], 4);
  }
  // bare wall on the side opposite to the hit
  const horiz = Math.abs(hx) > Math.abs(hz); const segs = Math.max(3, Math.round((horiz ? D : W) / 5)); const base = [0.8, 0.76, 0.7];
  for (let i = 0; i < segs; i++) {
    const hh = h * (0.35 + TX.rs() * 0.6), vt = hh / h; const t0 = i / segs, t1 = (i + 1) / segs;
    if (horiz) { const x = hx > 0 ? -W / 2 : W / 2, z0 = -D / 2 + D * t0, z1 = -D / 2 + D * t1; gb.wall(x, z0, x, z1, 0, hh, [1, 0], base, 1, vt); gb.wall(x - Math.sign(x) * 0.6, z0, x - Math.sign(x) * 0.6, z1, 0, hh, [-1, 0], [0.5, 0.42, 0.38], 0, vt); if (TX.rs() < 2) gb.box(Math.min(x, x - Math.sign(x) * 0.6), hh - 0.01, z0, Math.max(x, x - Math.sign(x) * 0.6), hh, z1, 0, [0.5, 0.4, 0.35]); }
    else { const z = hz > 0 ? -D / 2 : D / 2, x0 = -W / 2 + W * t0, x1 = -W / 2 + W * t1; gb.wall(x0, z, x1, z, 0, hh, [0, 1], base, 1, vt); gb.wall(x0, z - Math.sign(z) * 0.6, x1, z - Math.sign(z) * 0.6, 0, hh, [0, -1], [0.5, 0.42, 0.38], 0, vt); gb.box(x0, hh - 0.01, Math.min(z, z - Math.sign(z) * 0.6), x1, hh, Math.max(z, z - Math.sign(z) * 0.6), 0, [0.5, 0.4, 0.35]); }
  }
  const fm = facMat(d.style, d.type === 'church' ? 1 : d.floors).clone(); fm.side = THREE.DoubleSide; fm.emissiveIntensity = 0; fm.color.set(0x8a8580);
  const o = P(gb.geo(), [m.brick, fm]); o.position.set(d.x, 0, d.z); return o;
}
export function makeSandbags(d) {
  const m = mats(), g = new THREE.Group(), W = d.x1 - d.x0, D = d.z1 - d.z0, t = 1.1, hh = 2;
  const mk = (w, dd, x, z) => { const o = bx(w, hh, dd, m.sandbag.clone(), x, hh / 2, z); o.material.map = m.sandbag.map.clone(); o.material.map.repeat.set(Math.max(w, dd) / 2.4, 2); o.material.map.needsUpdate = true; g.add(o); };
  mk(W + 2 * t, t, 0, -D / 2 - t / 2); mk(W + 2 * t, t, 0, D / 2 + t / 2); mk(t, D, -W / 2 - t / 2, 0); mk(t, D, W / 2 + t / 2, 0); g.position.set(d.x, 0, d.z); return g;
}

// ---------- units ----------
function figure(mat, s = 1) {
  const g = new THREE.Group(); g.add(bx(0.5 * s, 0.95 * s, 0.32 * s, mat, 0, 1.2 * s, 0)); g.add(bx(0.2 * s, 0.8 * s, 0.25 * s, M.dark, -0.13 * s, 0.4 * s, 0)); g.add(bx(0.2 * s, 0.8 * s, 0.25 * s, M.dark, 0.13 * s, 0.4 * s, 0));
  const hd = P(new THREE.SphereGeometry(0.2 * s, 8, 6), M.skin); hd.position.y = 1.85 * s; g.add(hd); g.add(bx(0.07 * s, 0.07 * s, 1.0 * s, M.black, 0.3 * s, 1.3 * s, 0.25 * s)); return g;
}
export function makeUnit(kind, n = 1) {
  const m = mats(), g = new THREE.Group();
  if (kind === 'tank') {
    g.add(bx(3.1, 1.0, 6.6, m.olive, 0, 1.2, 0)); g.add(bx(0.75, 1.0, 6.9, m.dark, -1.75, 0.6, 0)); g.add(bx(0.75, 1.0, 6.9, m.dark, 1.75, 0.6, 0));
    const fr = bx(3.1, 0.8, 1.4, m.olive, 0, 1.25, 3.4); fr.rotation.x = 0.6; g.add(fr);
    const tur = new THREE.Group(); tur.add(cyl(1.35, 0.95, m.olive, 0, 0, 0, 12, 1.1)); const b = cyl(0.13, 4.6, m.olive, 0, 0.05, 3.2, 8); b.rotation.x = Math.PI / 2; tur.add(b); tur.position.set(0, 2.2, 0.4); g.add(tur); g.userData.turret = tur;
    g.add(cyl(0.35, 1.2, m.olive, -1.2, 1.9, -2.6).rotateZ(Math.PI / 2)); g.scale.setScalar(1.25);
  } else if (kind === 'aa') {
    g.add(bx(2.6, 0.9, 6.2, m.olive, 0, 1.3, 0)); g.add(bx(2.4, 1.3, 1.8, m.olive, 0, 2.2, 2.0));
    for (const [x, z] of [[-1.3, 2.2], [1.3, 2.2], [-1.3, -1.2], [1.3, -1.2], [-1.3, -2.5], [1.3, -2.5]]) g.add(cyl(0.6, 0.5, m.dark, x, 0.6, z, 10).rotateZ(Math.PI / 2));
    const tur = new THREE.Group(); tur.add(bx(1.8, 0.8, 1.8, m.olive, 0, 0, 0)); for (const x of [-0.3, 0.3]) { const b = cyl(0.09, 3.6, m.steel, x, 1.0, 1.3, 6); b.rotation.x = 0.9; tur.add(b); } tur.position.set(0, 2.2, -1.4); g.add(tur); g.userData.turret = tur; g.scale.setScalar(1.25);
  } else if (kind === 'inf' || kind === 'squad') {
    const mat = kind === 'inf' ? m.khaki : m.coat; const k = Math.min(n, 12);
    for (let i = 0; i < k; i++) { const f = figure(mat, 1.7); f.position.set((i % 4 - 1.5) * 1.6 + (Math.floor(i / 4) % 2) * 0.6, 0, (Math.floor(i / 4) - 1) * 1.8); if (kind === 'squad') f.add(bx(0.9, 0.28, 0.6, m.flagR, 0, 2.05, 0)); g.add(f); }
  } else if (kind === 'moto') {
    for (const z of [-1, 1]) g.add(cyl(0.5, 0.18, m.dark, 0, 0.5, z, 12).rotateZ(Math.PI / 2)); g.add(bx(0.35, 0.5, 1.7, m.black, 0, 0.85, 0)); g.add(bx(0.9, 0.08, 0.08, m.steel, 0, 1.35, 0.8)); const f = figure(m.coat, 1.25); f.position.set(0, 0.3, -0.2); g.add(f); g.scale.setScalar(1.5);
  } else if (kind === 'tram') {
    for (const z of [-6.2, 6.2]) { const c = new THREE.Group(); c.add(bx(2.5, 1.5, 11.6, m.yellow, 0, 1.45, 0)); c.add(bx(2.4, 1.1, 11.4, m.cream, 0, 2.7, 0)); c.add(bx(2.55, 0.7, 10.4, m.glass, 0, 2.7, 0)); c.add(bx(2.6, 0.3, 11.9, m.grey, 0, 3.4, 0)); c.add(bx(2.0, 0.6, 9, m.dark, 0, 0.4, 0)); c.position.z = z; g.add(c); }
    const pg = bx(0.1, 1.6, 2.4, m.steel, 0, 4.2, 6); pg.rotation.x = 0.5; g.add(pg);
  } else if (kind === 'truck') {
    g.add(bx(2.3, 1.9, 2.0, m.green, 0, 1.6, 2.2)); g.add(bx(2.4, 1.4, 4.2, m.green, 0, 1.6, -1.1)); g.add(bx(2.0, 0.6, 1.2, m.green, 0, 1.0, 3.6)); for (const [x, z] of [[-1.1, 2.6], [1.1, 2.6], [-1.1, -1.8], [1.1, -1.8]]) g.add(cyl(0.55, 0.4, m.dark, x, 0.55, z, 10).rotateZ(Math.PI / 2));
  } else if (kind === 'loco') {
    const boiler = cyl(1.45, 11, m.black, 0, 2.6, 2, 14); boiler.rotation.x = Math.PI / 2; g.add(boiler); g.add(bx(3, 3.2, 3.2, m.black, 0, 2.9, -4.6)); g.add(cyl(0.4, 1.4, m.black, 0, 4.4, 6)); g.add(cyl(0.5, 0.7, m.black, 0, 4.2, 2.5)); g.add(bx(2.9, 0.5, 13, m.black, 0, 1.1, 0.5));
    for (const x of [-1.5, 1.5]) for (let i = 0; i < 4; i++) g.add(cyl(0.85, 0.2, m.red, x, 0.85, -2 + i * 1.9, 14).rotateZ(Math.PI / 2)); for (const x of [-1.5, 1.5]) g.add(cyl(0.5, 0.2, m.red, x, 0.5, 6.4, 10).rotateZ(Math.PI / 2));
    g.add(bx(2.9, 2.6, 6.5, m.black, 0, 2.1, -10.5)); const star = cyl(0.6, 0.1, m.red, 0, 2.6, 7.55, 5); star.rotation.x = Math.PI / 2; g.add(star);
    [m.brown, m.green, m.brown, m.red, m.green].forEach((wm, i) => { const z = -19.5 - i * 12; g.add(bx(2.9, 2.7, 10.8, wm, 0, 2.5, z)); g.add(bx(3.0, 0.25, 11, m.grey, 0, 3.95, z)); g.add(bx(2.4, 0.7, 9.6, m.dark, 0, 0.75, z)); });
    g.userData.len = 80;
  } else if (kind.startsWith('gun_')) {
    const t = kind.slice(4), aa = t.startsWith('aa'), L = t === 'h122' ? 3.4 : t === 'aa37' ? 3.2 : 4.6, r = t === 'aa37' ? 0.07 : t === 'h122' ? 0.17 : 0.12;
    const top = new THREE.Group(); const b = cyl(r, L, m.olive, 0, 0, L / 2, 8); b.rotation.x = Math.PI / 2; top.add(b); top.add(bx(0.5, 0.5, 1.2, m.olive, 0, 0, 0));
    if (!aa) top.add(bx(2.0, 1.2, 0.1, m.olive, 0, 0.1, 0.7)); top.rotation.x = aa ? -0.7 : (t === 'h122' ? -0.35 : -0.05); top.position.y = aa ? 1.6 : 1.2; const tw = new THREE.Group(); tw.add(top); g.add(tw); g.userData.turret = tw;
    if (aa) { g.add(bx(2.2, 0.4, 3.2, m.olive, 0, 0.8, 0)); for (const [x, z] of [[-1.2, 1.3], [1.2, 1.3], [-1.2, -1.3], [1.2, -1.3]]) g.add(cyl(0.5, 0.3, m.dark, x, 0.5, z, 10).rotateZ(Math.PI / 2)); }
    else { for (const x of [-1.1, 1.1]) g.add(cyl(0.6, 0.25, m.dark, x, 0.6, 0.2, 10).rotateZ(Math.PI / 2)); for (const s of [-1, 1]) { const tr = bx(0.18, 0.18, 3.4, m.olive, s * 0.8, 0.45, -1.8); tr.rotation.y = s * 0.3; g.add(tr); } }
    for (let i = 0; i < 3; i++) { const f = figure(m.coat, 1.3); f.position.set(-1.6 + i * 1.6, 0, -2.2); g.add(f); g.userData['crew' + i] = f; }
    g.scale.setScalar(1.5);
  } else if (kind === 'barricade') {
    TX.setSeed(n * 31 + 5); for (let i = 0; i < 46; i++) { const s = 0.7 + TX.rs() * 0.7; const o = bx(s, s, s, m.cobble, (TX.rs() - 0.5) * 2, 0, 0); const t = TX.rs(); o.position.set((TX.rs() - 0.5) * 20, s / 2 + TX.rs() * 1.6 * (1 - Math.abs(t - 0.5)), (t - 0.5) * 4.5); o.rotation.set(TX.rs(), TX.rs(), TX.rs()); g.add(o); }
    for (let i = 0; i < 3; i++) { const b = bx(0.3, 0.3, 5, m.steel, -6 + i * 6, 1.2, 0); b.rotation.set(0.7, i, 0.5); g.add(b); }
  } else if (kind === 'carpet') { const o = P(new THREE.PlaneGeometry(7, 11), m.carpet); o.rotation.x = -Math.PI / 2; o.position.y = 0.12; o.castShadow = false; g.add(o); }
  else if (kind === 'pot') { for (let i = 0; i < 7; i++) { const s = 0.35 + (i % 3) * 0.12; g.add(cyl(s, s * 1.1, m.pot, Math.cos(i * 2.3) * 1.6, s * 0.55, Math.sin(i * 1.7) * 1.6, 10)); } }
  else if (kind === 'lenin') { g.add(bx(5, 4, 5, m.stone, 0, 2, 0)); g.add(bx(3.6, 2, 3.6, m.stone, 0, 5, 0)); g.add(cyl(0.9, 5, m.bronze, 0, 8.5, 0, 10, 0.7)); const hd = P(new THREE.SphereGeometry(0.75, 10, 8), m.bronze); hd.position.y = 11.6; g.add(hd); const arm = bx(0.4, 0.4, 2.6, m.bronze, 0.7, 10.2, 1.2); arm.rotation.x = -0.4; g.add(arm); }
  else if (kind === 'crater') { const o = P(new THREE.RingGeometry(1, 10, 20), m.wreck); o.rotation.x = -Math.PI / 2; o.position.y = 0.15; g.add(o); const c = P(new THREE.CircleGeometry(5, 16), new THREE.MeshStandardMaterial({ color: 0x0c0b0a, roughness: 1 })); c.rotation.x = -Math.PI / 2; c.position.y = 0.17; g.add(c); for (let i = 0; i < 14; i++) { const s = 0.6 + (i % 4) * 0.5; const r = bx(s, s * 0.7, s, m.stone, Math.cos(i * 1.9) * (5 + i % 5), s * 0.3, Math.sin(i * 1.9) * (5 + i % 5)); r.rotation.set(i, i * 2, i * 3); g.add(r); } }
  else if (kind === 'villany') { g.add(cyl(0.45, 6, m.grey, 0, 3, 0, 8)); g.add(bx(2.6, 2.4, 2.6, m.cream, 0, 7.2, 0)); g.add(bx(2.7, 1.0, 2.7, m.glass, 0, 7.5, 0)); g.add(bx(3.0, 0.25, 3.0, m.grey, 0, 8.5, 0)); for (const s of [-1, 1]) { g.add(bx(0.5, 1.3, 0.4, m.black, s * 1.7, 6.6, 0)); } }
  return g;
}
export function ringMesh(r, color, op = 0.8, w = r * 0.14, seg = 28) { const o = new THREE.Mesh(new THREE.RingGeometry(r - w, r, seg), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, depthWrite: false, fog: false })); o.rotation.x = -Math.PI / 2; o.position.y = 0.35; return o; }
