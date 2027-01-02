// Panelpolis – talaj: többárnyalatú fű, kiszáradt és homokos foltok, közelről fűcsomók.
import * as THREE from 'three';
import { hAt } from './terrain.js';
import { N } from '../sim/data.js';

const H2 = N / 2;
function hash(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y) { return vnoise(x, y) * 0.5 + vnoise(x * 2.1 + 5.2, y * 2.1 + 1.3) * 0.28 + vnoise(x * 4.3 + 9.1, y * 4.3 + 7.7) * 0.15 + vnoise(x * 8.7, y * 8.7) * 0.07; }
const sst = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

// x, z: mezőkoordináta (0..N). Visszaad: [r, g, b] sRGB 0..255, és a homok / szárazság mértéke.
const GREENS = [[58, 128, 42], [84, 150, 48], [44, 108, 50], [112, 158, 56]], DRY = [158, 142, 72], SAND = [205, 184, 132], SOIL = [132, 104, 66];
export function groundAt(x, z, out) {
  const big = fbm(x * 0.045 + 3, z * 0.045 + 11), mid = fbm(x * 0.16 + 31, z * 0.16 + 5), fine = fbm(x * 0.9 + 7, z * 0.9 + 19);
  const t = Math.max(0, Math.min(2.999, big * 4.2 - 0.6)), i = Math.floor(t), f = t - i, a = GREENS[i], b = GREENS[i + 1];
  let r = a[0] + (b[0] - a[0]) * f, g = a[1] + (b[1] - a[1]) * f, bl = a[2] + (b[2] - a[2]) * f;
  const sh = 0.82 + mid * 0.36 + (fine - 0.5) * 0.16; r *= sh; g *= sh; bl *= sh;
  const dry = sst(0.56, 0.74, fbm(x * 0.07 + 40, z * 0.07 + 17) + (fine - 0.5) * 0.12);
  r += (DRY[0] - r) * dry * 0.65; g += (DRY[1] - g) * dry * 0.65; bl += (DRY[2] - bl) * dry * 0.65;
  const sv = fbm(x * 0.1 + 80, z * 0.1 + 3) + (fine - 0.5) * 0.1, sand = sst(0.6, 0.68, sv), rim = sst(0.56, 0.62, sv) * (1 - sand);
  r += (SOIL[0] - r) * rim * 0.45; g += (SOIL[1] - g) * rim * 0.45; bl += (SOIL[2] - bl) * rim * 0.45;
  const sg = 0.9 + fine * 0.2;
  r += (SAND[0] * sg - r) * sand; g += (SAND[1] * sg - g) * sand; bl += (SAND[2] * sg - bl) * sand;
  out[0] = r; out[1] = g; out[2] = bl; out[3] = sand; out[4] = dry;
  return out;
}

export function groundTexture(size = 1024) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'), img = g.createImageData(size, size), d = img.data, o = [0, 0, 0, 0, 0], k = N / size;
  for (let y = 0, p = 0; y < size; y++) for (let x = 0; x < size; x++, p += 4) {
    groundAt(x * k, y * k, o);
    const sp = (hash(x * 1.7, y * 2.3) - 0.5) * 14;
    d[p] = o[0] + sp; d[p + 1] = o[1] + sp; d[p + 2] = o[2] + sp * 0.6; d[p + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

// Fűcsomók a kamera célpontja körül; csak közeli nagyításnál látszanak.
const CELL = 0.065, RAD = 4.6, MAXD = 15;
export class Grass {
  constructor(scene) {
    const p = [], add = (a, w, h, lean) => { const cx = Math.cos(a), sz = Math.sin(a); p.push(-cx * w, 0, -sz * w, cx * w, 0, sz * w, cx * lean, h, sz * lean); };
    add(0.2, 0.011, 0.085, 0.02); add(1.4, 0.010, 0.11, -0.015); add(2.6, 0.011, 0.07, 0.025); add(3.9, 0.009, 0.095, -0.02); add(5.1, 0.010, 0.06, 0.01);
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    const nn = []; for (let i = 0; i < p.length / 3; i++) nn.push(0, 1, 0); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3));
    this.cap = Math.ceil((2 * RAD / CELL) ** 2 * 0.8);
    this.mesh = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), this.cap);
    this.mesh.frustumCulled = false; this.mesh.receiveShadow = true; this.mesh.count = 0; this.mesh.visible = false;
    scene.add(this.mesh); this.cx = 1e9; this.cz = 1e9; this.rev = -1;
  }
  update(sim, cam, hidden) {
    const show = !hidden && cam.dist < MAXD; this.mesh.visible = show;
    if (!show) return;
    const rev = sim.rev.roads + sim.rev.bld * 131;
    if (Math.abs(cam.tx - this.cx) < 0.6 && Math.abs(cam.tz - this.cz) < 0.6 && rev === this.rev) return;
    this.cx = cam.tx; this.cz = cam.tz; this.rev = rev;
    const o = new THREE.Object3D(), col = new THREE.Color(), g = [0, 0, 0, 0, 0], s = sim.s;
    const i0 = Math.floor((cam.tx - RAD) / CELL), i1 = Math.ceil((cam.tx + RAD) / CELL), j0 = Math.floor((cam.tz - RAD) / CELL), j1 = Math.ceil((cam.tz + RAD) / CELL);
    let n = 0;
    for (let j = j0; j < j1 && n < this.cap; j++) for (let i = i0; i < i1; i++) {
      const h1 = hash(i, j); if (h1 < 0.12) continue;
      const h2 = hash(i + 57, j + 13), wx = (i + h2) * CELL, wz = (j + hash(i + 3, j + 91)) * CELL;
      const dx = wx - cam.tx, dz = wz - cam.tz; if (dx * dx + dz * dz > RAD * RAD) continue;
      const tx = Math.floor(wx + H2), tz = Math.floor(wz + H2);
      if (tx >= 0 && tz >= 0 && tx < N && tz < N) {
        const k = tz * N + tx; if (sim.occ[k]) continue;
        if (s.road[k] || s.terr[k] || s.dike[k]) continue;
      }
      groundAt(wx + H2, wz + H2, g);
      if (g[3] > 0.25 + h1 * 0.5) continue;               // homokon alig nő fű
      const sc = 0.4 + h2 * 0.55;
      o.position.set(wx, hAt(wx, wz), wz); o.rotation.y = h1 * 6.283; o.scale.set(sc, sc * (0.8 + h1 * 0.6) * (1 - g[4] * 0.3), sc); o.updateMatrix();
      this.mesh.setMatrixAt(n, o.matrix);
      const l = 0.78 + h2 * 0.42; col.setRGB(Math.min(1, g[0] * l / 255), Math.min(1, g[1] * l * 1.06 / 255), Math.min(1, g[2] * l / 255), THREE.SRGBColorSpace);
      this.mesh.setColorAt(n, col); n++;
      if (n >= this.cap) break;
    }
    this.mesh.count = n; this.mesh.instanceMatrix.needsUpdate = true; if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }
}
