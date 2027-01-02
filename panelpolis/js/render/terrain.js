// Panelpolis – terep a 3D jelenetben: domborzat, folyó, sziklák, hidak, alagútkapuk, gát, rakpart, árvíz, sziklaomlás.
import * as THREE from 'three';
import { N } from '../sim/data.js';

const H2 = N / 2, C = N + 1;
// TR.base: erre simulnak az utak, épületek, fák (dombok); a folyómeder és a sziklák csak a talajhálón látszanak.
export const TR = { base: null, flat: true };
export function setBase(base) { TR.base = base; TR.flat = !base || !base.some(v => v !== 0); }
export function hAt(wx, wz) {
  if (TR.flat) return 0;
  const fx = Math.max(0, Math.min(N - 0.001, wx + H2)), fz = Math.max(0, Math.min(N - 0.001, wz + H2)), x = Math.floor(fx), z = Math.floor(fz), u = fx - x, v = fz - z, b = TR.base, i = z * C + x;
  return (b[i] * (1 - u) + b[i + 1] * u) * (1 - v) + (b[i + C] * (1 - u) + b[i + C + 1] * u) * v;
}
export function hMax(x0, z0, w, h) {          // egy alaprajz legmagasabb és legalacsonyabb sarka (mezőkoordinátákban)
  if (TR.flat) return [0, 0];
  let lo = 1e9, hi = -1e9;
  for (let j = 0; j <= h; j++) for (let i = 0; i <= w; i++) { const v = TR.base[Math.min(N, z0 + j) * C + Math.min(N, x0 + i)]; lo = Math.min(lo, v); hi = Math.max(hi, v); }
  return [lo, hi];
}

function waterNormal() {
  const S = 128, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), im = g.createImageData(S, S);
  const hgt = (x, y) => Math.sin(x * 0.196 + Math.sin(y * 0.147) * 2) * 0.5 + Math.sin(y * 0.245 + x * 0.098) * 0.35 + Math.sin((x + y) * 0.39) * 0.15;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = hgt(x + 1, y) - hgt(x - 1, y), dy = hgt(x, y + 1) - hgt(x, y - 1), i = (y * S + x) * 4;
    im.data[i] = 128 + dx * 150; im.data[i + 1] = 128 + dy * 150; im.data[i + 2] = 255; im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

export class Terrain {
  constructor(scene) {
    this.scene = scene; this.grp = new THREE.Group(); scene.add(this.grp);
    this.rockMat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    this.rock = new THREE.Mesh(new THREE.BufferGeometry(), this.rockMat); this.rock.castShadow = this.rock.receiveShadow = true; this.rock.frustumCulled = false;
    this.wn = waterNormal();
    this.waterMat = new THREE.MeshPhongMaterial({ color: 0x2a7fc6, specular: 0xffffff, shininess: 120, normalMap: this.wn, normalScale: new THREE.Vector2(0.35, 0.35), transparent: true, opacity: 0.88 });
    this.water = new THREE.Mesh(new THREE.BufferGeometry(), this.waterMat); this.water.receiveShadow = true; this.water.frustumCulled = false;
    this.floodMat = new THREE.MeshBasicMaterial({ color: 0x3f8fe0, transparent: true, opacity: 0.55, depthWrite: false });
    this.floodMesh = new THREE.Mesh(new THREE.BufferGeometry(), this.floodMat); this.floodMesh.frustumCulled = false; this.floodMesh.renderOrder = 4;
    this.things = new THREE.Group();
    this.grp.add(this.rock, this.water, this.floodMesh, this.things);
    const L = c => new THREE.MeshLambertMaterial({ color: c });
    this.m = { conc: L(0xb9b6ae), dark: L(0x1c1c1f), earth: L(0x7c8a4e), stone: L(0xcfc9bb), boulder: new THREE.MeshLambertMaterial({ color: 0x8a847c, flatShading: true }), wood: L(0x8a6a44) };
    this.box = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0); this.ico = new THREE.IcosahedronGeometry(0.5, 0);
  }
  setVisible(v) { this.grp.visible = v; }
  tick(t) { this.wn.offset.set(t * 0.012, t * 0.02); this.floodMat.opacity = 0.45 + 0.1 * Math.sin(t * 2); }
  // a talajháló magasságai
  applyGround(sim, ground) {
    const pos = ground.geometry.attributes.position, h = sim.hgt;
    if (pos.count !== C * C) return;
    for (let i = 0; i < C * C; i++) pos.setY(i, h[i]);
    pos.needsUpdate = true; ground.geometry.computeVertexNormals(); ground.geometry.computeBoundingSphere();
  }
  build(sim) {
    const s = sim.s, h = sim.hgt, T = s.terr, rp = [], rc = [], wp = [], wu = [], col = new THREE.Color();
    const V = (x, y) => [x - H2, h[y * C + x], y - H2];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const t = T[y * N + x]; if (!t) continue;
      if (t === 2) {
        const a = V(x, y), b = V(x + 1, y), c = V(x, y + 1), d = V(x + 1, y + 1), r = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453, rr = r - Math.floor(r);
        for (const tri of [[a, c, b], [c, d, b]]) { const l = 0.2 + rr * 0.06 + Math.min(0.12, (tri[0][1] + tri[1][1] + tri[2][1]) * 0.02); col.setRGB(l * 1.05, l * 0.98, l * 0.9); for (const p of tri) { rp.push(p[0], p[1] + 0.02, p[2]); rc.push(col.r, col.g, col.b); } }
      } else {
        const x0 = x - H2, z0 = y - H2, yw = -0.1;
        wp.push(x0, yw, z0, x0, yw, z0 + 1, x0 + 1, yw, z0 + 1, x0, yw, z0, x0 + 1, yw, z0 + 1, x0 + 1, yw, z0);
        for (const [u, v] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) wu.push((x + u) / 6, (y + v) / 6);
      }
    }
    const set = (mesh, p, extra) => { const g = mesh.geometry; g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); for (const k in extra) g.setAttribute(k, new THREE.Float32BufferAttribute(extra[k][0], extra[k][1])); g.deleteAttribute('normal'); g.computeVertexNormals(); g.computeBoundingSphere(); mesh.visible = p.length > 0; };
    set(this.rock, rp, { color: [rc, 3] }); set(this.water, wp, { uv: [wu, 2] });
    // árvíz: az elöntött mezők
    const fp = [];
    if (s.fx && s.fx.floodUntil > s.day) for (let k = 0; k < N * N; k++) if (sim.risk[k]) { const x0 = (k % N) - H2, z0 = ((k / N) | 0) - H2, yw = 0.07; fp.push(x0, yw, z0, x0, yw, z0 + 1, x0 + 1, yw, z0 + 1, x0, yw, z0, x0 + 1, yw, z0 + 1, x0 + 1, yw, z0); }
    set(this.floodMesh, fp, {});

    const G = this.things; for (const o of [...G.children]) { G.remove(o); }
    const add = (geo, mat, sx, sy, sz, x, y, z, shadow = true) => { const o = new THREE.Mesh(geo, mat); o.scale.set(sx, sy, sz); o.position.set(x, y, z); o.castShadow = shadow; o.receiveShadow = true; G.add(o); return o; };
    const way = k => s.road[k] || s.rail[k] || s.walk[k];
    const nbs = (x, y) => [[x - 1, y, -1, 0], [x + 1, y, 1, 0], [x, y - 1, 0, -1], [x, y + 1, 0, 1]];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const k = y * N + x, cx = x - H2 + 0.5, cz = y - H2 + 0.5, t = T[k];
      if (s.dike[k] === 1) { add(this.box, this.m.earth, 1, 0.34, 1, cx, 0, cz); add(this.box, this.m.stone, 0.3, 0.03, 1, cx, 0.34, cz, false); }
      else if (s.dike[k] === 2) {
        add(this.box, this.m.stone, 1, 0.06, 1, cx, 0, cz, false);
        for (const [nx, ny, dx, dz] of nbs(x, y)) if (nx >= 0 && ny >= 0 && nx < N && ny < N && T[ny * N + nx] === 1) { add(this.box, this.m.conc, dx ? 0.06 : 1, 0.16, dz ? 0.06 : 1, cx + dx * 0.47, 0, cz + dz * 0.47); add(this.box, this.m.dark, 0.06, 0.1, 0.06, cx + dx * 0.36, 0.06, cz + dz * 0.36); }
        if ((x * 7 + y * 3) % 5 === 0) { add(this.box, this.m.wood, 0.34, 0.03, 0.1, cx, 0.15, cz); add(this.box, this.m.dark, 0.03, 0.15, 0.03, cx - 0.14, 0.06, cz); add(this.box, this.m.dark, 0.03, 0.15, 0.03, cx + 0.14, 0.06, cz); }
      }
      if (!way(k)) continue;
      if (t === 1) {                       // híd
        const wide = s.road[k] === 2 ? 0.56 : s.road[k] || s.rail[k] ? 0.42 : 0.22;
        const ew = way(k - 1) || way(k + 1) || x === 0, ns = way(k - N) || way(k + N);
        const alongX = ew || !ns;
        add(this.box, this.m.conc, alongX ? 1 : wide * 2, 0.07, alongX ? wide * 2 : 1, cx, -0.068, cz);
        for (const sd of [-1, 1]) add(this.box, this.m.conc, alongX ? 1 : 0.03, 0.09, alongX ? 0.03 : 1, cx + (alongX ? 0 : sd * wide), 0, cz + (alongX ? sd * wide : 0));
        if ((x + y) % 2 === 0) add(this.box, this.m.conc, 0.22, 0.42, 0.22, cx, -0.45, cz, false);
      } else if (t === 2) {                // alagútkapu ott, ahol az út kilép a sziklából
        for (const [nx, ny, dx, dz] of nbs(x, y)) {
          if (nx < 0 || ny < 0 || nx >= N || ny >= N) continue; const nk = ny * N + nx; if (!way(nk) || T[nk] === 2) continue;
          const w = s.road[k] === 2 ? 1.0 : 0.78, px = cx + dx * 0.42, pz = cz + dz * 0.42;
          add(this.box, this.m.dark, dx ? 0.1 : w - 0.14, 0.44, dz ? 0.1 : w - 0.14, px, 0, pz, false);
          add(this.box, this.m.conc, dx ? 0.16 : w + 0.1, 0.1, dz ? 0.16 : w + 0.1, px + dx * 0.02, 0.44, pz + dz * 0.02);
          for (const sd of [-1, 1]) add(this.box, this.m.conc, dx ? 0.16 : 0.1, 0.46, dz ? 0.16 : 0.1, px + (dz ? sd * w / 2 : dx * 0.02), 0, pz + (dx ? sd * w / 2 : dz * 0.02));
        }
      }
    }
    if (s.block) {                          // sziklaomlás az úton
      const cx = s.block.x - H2 + 0.5, cz = s.block.y - H2 + 0.5, y0 = hAt(cx, cz);
      for (let i = 0; i < 7; i++) { const r = Math.sin(i * 91.7) * 0.5 + 0.5, o = add(this.ico, this.m.boulder, 0.25 + r * 0.25, 0.2 + r * 0.2, 0.25 + r * 0.2, cx + Math.cos(i * 2.1) * 0.25, y0 + 0.08, cz + Math.sin(i * 2.1) * 0.25); o.rotation.set(i, i * 2, i * 3); }
    }
  }
}
