// Panelpolis – szolgáltató épületek modelljei, parkolók, a házak látható állapota, csőtörés, színezett nézetek.
import * as THREE from 'three';
import { N, HOUSES, LEVEL_H as LH, PASTEL, isHouse } from '../sim/data.js';
import { GB, houseMats, houseDims, houseMaterials } from './models.js';
import { hAt, hMax } from './terrain.js';

const H2 = N / 2;
const mats = {};
const mat = hex => mats[hex] || (mats[hex] = (houseMats.push(new THREE.MeshLambertMaterial({ color: hex })), houseMats[houseMats.length - 1]));
function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function tex(c, rep) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
const signCache = {};
function signMat(text, bg, fg) {
  const key = text + bg; if (signCache[key]) return signCache[key];
  const c = cv(512, 96), g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, 512, 96); g.fillStyle = fg;
  let size = 60; g.font = `800 ${size}px Inter, Arial, sans-serif`; while (g.measureText(text).width > 480 && size > 20) { size -= 4; g.font = `800 ${size}px Inter, Arial, sans-serif`; }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 52);
  const m = new THREE.MeshLambertMaterial({ map: tex(c) }); houseMats.push(m); return (signCache[key] = m);
}

// ---------- szolgáltató épületek ----------
// A modellek az alaprajz közepére épülnek, a homlokzat +z felé néz.
const BOX = new THREE.BoxGeometry(1, 1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 14), CONE = new THREE.ConeGeometry(1, 1, 12);
export const SIGN_HU = { shop: 'KÖZÉRT', market: 'PIAC', plaza: 'PLÁZA', souvenir: 'SZUVENÍR', kg: 'ÓVODA', school: 'ÁLTALÁNOS ISKOLA', elder: 'IDŐSEK OTTHONA', hall: 'SPORTCSARNOK', police: 'RENDŐRSÉG', hospital: 'KÓRHÁZ', clinic: 'RENDELŐ', fire: 'TŰZOLTÓSÁG', culture: 'MŰVELŐDÉSI HÁZ', library: 'KÖNYVTÁR', parkhouse: 'PARKOLÓHÁZ', mstop: 'M', funpark: 'VIDÁMPARK' };
export function makeService(type, label = k => SIGN_HU[k] || '') {
  const grp = new THREE.Group();
  const add = (geo, m, sx, sy, sz, x, y, z) => { const o = new THREE.Mesh(geo, m); o.scale.set(sx, sy, sz); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; grp.add(o); return o; };
  const box = (w, h, d, hex, x, y0, z) => add(BOX, mat(hex), w, h, d, x, y0 + h / 2, z);
  const cyl = (r, h, hex, x, y0, z) => add(CYL, mat(hex), r, h, r, x, y0 + h / 2, z);
  const cone = (r, h, hex, x, y0, z) => add(CONE, mat(hex), r, h, r, x, y0 + h / 2, z);
  const sign = (w, h, x, y, z, bg = '#1f2937', fg = '#ffffff') => add(BOX, signMat(label(type), bg, fg), w, h, 0.03, x, y, z);
  const glass = 0x35506a, conc = 0xb9b6ad, conc2 = 0xa8a59c, roof = 0x4c4d50, white = 0xe6e3da;
  const pad = (w, d, hex) => { const o = box(w, 0.02, d, hex, 0, 0, 0); o.castShadow = false; return o; };
  switch (type) {
    case 'waste':
      pad(3.7, 2.7, 0x7d7a72); box(2.2, 0.8, 1.5, 0x8c958a, -0.5, 0, -0.3); box(2.3, 0.06, 1.6, roof, -0.5, 0.8, -0.3);
      cyl(0.13, 2.3, 0x9b9b96, 1.1, 0, -0.8); cyl(0.15, 0.12, 0xb8423a, 1.1, 2.1, -0.8);
      box(1.2, 0.08, 0.3, 0x5f665c, 0.9, 0.3, 0.2).rotation.z = 0.3; cone(0.4, 0.35, 0x5a4a3a, 1.2, 0, 0.9); cone(0.3, 0.25, 0x6b5d4a, 0.5, 0, 1.0); cone(0.32, 0.3, 0x4f5548, -0.3, 0, 0.95);
      break;
    case 'market': {
      pad(1.8, 1.8, 0xa9a49a); const cols = [0xc9463d, 0x3f7fc4, 0xe0a83a, 0x4c9c5a];
      for (let i = 0; i < 4; i++) { const x = (i % 2 ? 0.45 : -0.45), z = (i < 2 ? -0.42 : 0.42); box(0.7, 0.03, 0.6, cols[i], x, 0.32, z); box(0.6, 0.14, 0.4, 0x8a6a44, x, 0, z); for (const dx of [-0.32, 0.32]) box(0.025, 0.32, 0.025, 0x555555, x + dx, 0, z + 0.27); }
      sign(0.9, 0.14, 0, 0.5, 0.86, '#2f6b3a'); for (const dx of [-0.45, 0.45]) box(0.03, 0.5, 0.03, 0x555555, dx, 0, 0.86);
      break;
    }
    case 'plaza':
      pad(5.8, 3.8, 0x9b9a96); box(5.0, 0.9, 2.9, white, 0, 0, -0.3); box(5.1, 0.07, 3.0, roof, 0, 0.9, -0.3);
      box(1.6, 1.15, 0.5, glass, 0, 0, 1.25); box(1.8, 0.05, 0.7, roof, 0, 1.15, 1.25); sign(2.4, 0.36, 0, 1.45, 1.3, '#c2410c');
      box(5.0, 0.12, 0.04, 0xd9822b, 0, 0.62, 1.17); for (let i = -2; i <= 2; i++) if (i) box(0.5, 0.4, 0.03, glass, i * 1.0, 0.1, 1.17);
      for (let i = 0; i < 3; i++) box(0.5, 0.16, 0.5, 0x8d9499, -1.6 + i * 1.6, 0.97, -0.6);
      break;
    case 'souvenir':
      box(0.6, 0.42, 0.55, 0xd9c7a1, 0, 0, -0.05); box(0.72, 0.04, 0.5, 0xc9463d, 0, 0.42, 0.1); box(0.44, 0.18, 0.02, glass, 0, 0.16, 0.235); sign(0.58, 0.1, 0, 0.53, 0.0, '#7c2d12');
      break;
    case 'kg':
      pad(2.8, 1.8, 0xa7b08c); box(2.3, 0.36, 1.1, 0xe9dfc6, 0, 0, -0.25); box(2.4, 0.05, 1.2, roof, 0, 0.36, -0.25);
      [0xd9534f, 0xe8b23a, 0x3f8fd6, 0x4caf6e].forEach((c, i) => box(0.32, 0.26, 0.02, c, -0.86 + i * 0.57, 0.05, 0.31));
      for (let i = 0; i < 3; i++) box(0.2, 0.16, 0.02, glass, -0.57 + i * 0.57, 0.12, 0.31);
      sign(0.8, 0.12, 0, 0.5, 0.3, '#b45309'); box(0.5, 0.02, 0.4, 0xd8c690, 0.9, 0.02, 0.65); box(0.03, 0.2, 0.03, 0xd9534f, -0.9, 0, 0.7); box(0.25, 0.03, 0.03, 0xd9534f, -0.9, 0.2, 0.7);
      break;
    case 'school':
      pad(3.8, 2.8, 0xa9a49a);
      box(1.35, 0.72, 1.5, 0xcdb994, -1.1, 0, -0.45); box(1.4, 0.13, 1.55, 0xb4382f, -1.1, 0.72, -0.45);
      box(1.55, 0.9, 1.7, 0xc4ae88, 1.0, 0, -0.4); box(1.6, 0.14, 1.75, 0xb4382f, 1.0, 0.9, -0.4);
      box(1.3, 0.4, 0.9, glass, -0.1, 0, 0.1); box(1.5, 0.05, 1.2, conc, -0.1, 0.4, 0.2); for (const dx of [-0.7, 0.5]) box(0.04, 0.4, 0.04, white, -0.1 + dx, 0, 0.75);
      for (let i = 0; i < 3; i++) { box(0.28, 0.2, 0.02, glass, -1.5 + i * 0.4, 0.36, 0.31); box(0.3, 0.22, 0.02, glass, 0.55 + i * 0.45, 0.5, 0.46); box(0.3, 0.22, 0.02, glass, 0.55 + i * 0.45, 0.14, 0.46); }
      sign(1.5, 0.13, -0.1, 0.52, 0.78, '#3f3a33'); box(0.03, 0.7, 0.03, white, 1.7, 0, 1.1); box(0.22, 0.13, 0.01, 0xc9463d, 1.58, 0.6, 1.1);
      break;
    case 'elder':
      pad(2.8, 1.8, 0x9fb089); box(2.3, 0.9, 1.1, 0xd8e0c8, 0, 0, -0.2); box(2.4, 0.05, 1.2, roof, 0, 0.9, -0.2);
      for (let l = 0; l < 3; l++) { box(2.3, 0.02, 0.16, conc, 0, 0.28 + l * 0.3 - 0.28 + 0.28, 0.42); if (l) box(2.3, 0.09, 0.015, 0x8fb58a, 0, l * 0.3, 0.5); for (let i = 0; i < 5; i++) box(0.24, 0.17, 0.02, glass, -0.92 + i * 0.46, 0.07 + l * 0.3, 0.36); }
      sign(1.1, 0.12, 0, 1.03, 0.36, '#3f6212');
      break;
    case 'hall': {
      pad(3.8, 2.8, 0xa9a49a); box(3.2, 0.7, 2.1, 0xc9c4b6, 0, 0, -0.2);
      const r = add(new THREE.CylinderGeometry(1, 1, 1, 18, 1, false, 0, Math.PI), mat(0x7f8b96), 0.5, 3.2, 1.05, 0, 0.7, -0.2); r.rotation.set(0, 0, Math.PI / 2);
      box(1.2, 0.45, 0.4, glass, 0, 0, 1.0); box(1.4, 0.04, 0.6, conc, 0, 0.45, 1.05); sign(1.6, 0.16, 0, 0.6, 0.86, '#1e3a8a');
      for (let i = 0; i < 6; i++) box(0.3, 0.16, 0.02, glass, -1.35 + i * 0.54, 0.42, 0.86);
      break;
    }
    case 'foci': {
      pad(2.8, 1.8, 0x4f9a45); const l = 0xf2f2ee, ln = (w, d, x, z) => { const o = box(w, 0.004, d, l, x, 0.021, z); o.castShadow = false; };
      ln(2.5, 0.02, 0, -0.75); ln(2.5, 0.02, 0, 0.75); ln(0.02, 1.5, -1.25, 0); ln(0.02, 1.5, 1.25, 0); ln(0.02, 1.5, 0, 0); ln(0.3, 0.02, 0, 0);
      for (const sx of [-1, 1]) { box(0.02, 0.2, 0.02, white, sx * 1.25, 0, -0.22); box(0.02, 0.2, 0.02, white, sx * 1.25, 0, 0.22); box(0.02, 0.02, 0.46, white, sx * 1.25, 0.2, 0); }
      for (const sz of [-0.88, 0.88]) box(2.8, 0.22, 0.01, 0x6c7a70, 0, 0, sz).material = fenceMat();
      break;
    }
    case 'gym':
      pad(1.8, 0.8, 0x8a4a3f);
      for (const x of [-0.6, -0.2]) box(0.025, 0.34, 0.025, 0x3f8fd6, x, 0, 0); box(0.43, 0.02, 0.025, 0x3f8fd6, -0.4, 0.34, 0);
      for (const x of [0.25, 0.65]) { box(0.025, 0.2, 0.025, 0xe0a83a, x, 0, -0.12); box(0.025, 0.2, 0.025, 0xe0a83a, x, 0, 0.12); } box(0.43, 0.02, 0.02, 0xe0a83a, 0.45, 0.2, -0.12); box(0.43, 0.02, 0.02, 0xe0a83a, 0.45, 0.2, 0.12);
      break;
    case 'dog':
      pad(1.8, 1.8, 0x74a84f); box(0.7, 0.01, 0.6, 0xcdb88a, 0.3, 0.02, 0.2).castShadow = false;
      box(0.4, 0.1, 0.03, 0xc9463d, -0.4, 0.08, -0.3); box(0.03, 0.18, 0.03, white, -0.6, 0, -0.3); box(0.03, 0.18, 0.03, white, -0.2, 0, -0.3);
      box(0.5, 0.03, 0.12, 0x8a6a44, -0.3, 0.1, 0.4).rotation.z = 0.25; cyl(0.12, 0.2, 0x3f8fd6, 0.55, 0, -0.5).rotation.z = Math.PI / 2;
      for (const [w, d, x, z] of [[1.8, 0.01, 0, -0.9], [1.8, 0.01, 0, 0.9], [0.01, 1.8, -0.9, 0], [0.01, 1.8, 0.9, 0]]) box(w, 0.16, d, 0x6c7a70, x, 0, z).material = fenceMat();
      break;
    case 'police':
      pad(2.8, 1.8, 0x9b9a96); box(2.2, 0.66, 1.1, 0xbfc6cc, 0, 0, -0.2); box(2.3, 0.05, 1.2, roof, 0, 0.66, -0.2); box(2.2, 0.1, 0.02, 0x1d4ed8, 0, 0.3, 0.36);
      for (let l = 0; l < 2; l++) for (let i = 0; i < 5; i++) box(0.24, 0.16, 0.02, glass, -0.9 + i * 0.45, 0.08 + l * 0.34, 0.36);
      box(0.4, 0.3, 0.12, 0x2b3a4a, 0, 0, 0.4); sign(1.2, 0.13, 0, 0.8, 0.3, '#1d4ed8'); box(0.02, 0.6, 0.02, 0x777777, 0.9, 0.7, -0.5);
      box(0.3, 0.1, 0.16, 0xf0f0f0, -0.9, 0.03, 0.7); box(0.3, 0.04, 0.16, 0x1d4ed8, -0.9, 0.06, 0.7); box(0.16, 0.06, 0.14, 0xf0f0f0, -0.9, 0.13, 0.7);
      break;
    case 'hospital':
      pad(4.8, 2.8, 0x9b9a96); box(4.2, 1.5, 0.95, white, 0, 0, -0.75); box(4.3, 0.06, 1.05, roof, 0, 1.5, -0.75); box(1.4, 0.9, 1.5, 0xdcd9d0, -1.2, 0, 0.3); box(1.5, 0.05, 1.6, roof, -1.2, 0.9, 0.3);
      for (let l = 0; l < 5; l++) { box(4.0, 0.14, 0.02, glass, 0, 0.1 + l * 0.29, -0.26); box(4.2, 0.03, 0.03, 0x4aa3a0, 0, 0.27 + l * 0.29, -0.26); }
      box(1.2, 0.04, 0.8, conc, 0.8, 0.35, 0.1); for (const dx of [0.3, 1.3]) box(0.04, 0.35, 0.04, white, dx, 0, 0.45);
      box(0.32, 0.1, 0.03, 0xdc2626, 1.5, 1.2, -0.25); box(0.1, 0.32, 0.03, 0xdc2626, 1.5, 1.09, -0.25); sign(1.2, 0.15, -1.2, 1.05, 1.06, '#0f766e');
      box(0.34, 0.14, 0.17, 0xf5f5f5, 0.8, 0.03, 0.6); box(0.34, 0.03, 0.172, 0xdc2626, 0.8, 0.08, 0.6);
      break;
    case 'clinic':
      pad(1.8, 1.8, 0x9b9a96); box(1.5, 0.42, 1.1, white, 0, 0, -0.2); box(1.6, 0.05, 1.2, roof, 0, 0.42, -0.2);
      for (let i = 0; i < 3; i++) box(0.3, 0.2, 0.02, glass, -0.5 + i * 0.5, 0.1, 0.36); sign(0.9, 0.12, 0, 0.56, 0.3, '#15803d');
      box(0.2, 0.06, 0.03, 0x16a34a, 0.55, 0.72, 0.3); box(0.06, 0.2, 0.03, 0x16a34a, 0.55, 0.65, 0.3);
      break;
    case 'fire':
      pad(2.8, 1.8, 0x9b9a96); box(2.1, 0.56, 1.1, 0xc9c2b4, -0.2, 0, -0.2); box(2.2, 0.05, 1.2, roof, -0.2, 0.56, -0.2);
      for (let i = 0; i < 3; i++) box(0.5, 0.4, 0.02, 0xc0392b, -0.85 + i * 0.65, 0, 0.36); box(0.42, 1.5, 0.42, 0xbdb6a8, 1.05, 0, -0.5); box(0.48, 0.05, 0.48, roof, 1.05, 1.5, -0.5);
      sign(1.4, 0.12, -0.2, 0.68, 0.3, '#b91c1c'); box(0.4, 0.14, 0.17, 0xc0392b, -0.85, 0.03, 0.72); box(0.14, 0.07, 0.15, 0xc0392b, -0.95, 0.17, 0.72);
      break;
    case 'culture':
      pad(3.8, 2.8, 0xa9a49a); box(3.1, 0.8, 1.9, conc, 0, 0, -0.3); box(3.3, 0.1, 2.1, conc2, 0, 0.8, -0.3); box(2.2, 0.55, 0.05, glass, 0, 0, 0.67);
      for (let i = 0; i < 6; i++) box(0.05, 0.8, 0.12, white, -1.3 + i * 0.52, 0, 0.72); box(1.6, 0.5, 1.0, 0xa39f95, 0.6, 0.9, -0.6); sign(2.0, 0.17, 0, 0.67, 0.76, '#7c2d12');
      box(3.4, 0.04, 0.5, conc2, 0, 0.0, 1.0);
      break;
    case 'church': {
      pad(2.8, 2.8, 0x8fa37a); box(1.4, 0.8, 2.0, 0xd9d4c6, -0.3, 0, 0);
      const rf = add(new THREE.CylinderGeometry(1, 1, 1, 3), mat(0x7a4a3a), 0.82, 2.05, 0.5, -0.3, 1.05, 0); rf.rotation.set(-Math.PI / 2, 0, 0);
      box(0.5, 2.3, 0.5, 0xcfc9ba, 0.85, 0, 0.7); cone(0.38, 0.6, 0x7a4a3a, 0.85, 2.3, 0.7); box(0.03, 0.3, 0.03, 0xd4af37, 0.85, 2.9, 0.7); box(0.16, 0.03, 0.03, 0xd4af37, 0.85, 3.08, 0.7);
      box(0.3, 0.45, 0.03, 0x4a3426, -0.3, 0, 1.01); for (let i = 0; i < 3; i++) box(0.03, 0.4, 0.14, glass, -1.0, 0.25, -0.6 + i * 0.6);
      break;
    }
    case 'library':
      pad(2.8, 1.8, 0xa9a49a); box(2.3, 0.5, 1.1, 0xc7c0b0, 0, 0, -0.2); box(2.5, 0.07, 1.3, conc2, 0, 0.5, -0.2); box(2.0, 0.36, 0.03, glass, 0, 0.06, 0.36);
      for (let i = 0; i < 8; i++) box(0.04, 0.5, 0.1, white, -1.05 + i * 0.3, 0, 0.4); sign(1.1, 0.12, 0, 0.66, 0.44, '#1e3a5f');
      break;
    case 'play':
      pad(1.8, 1.8, 0xd8c690); box(0.1, 0.36, 0.1, 0xd9534f, -0.5, 0, -0.4); box(0.3, 0.03, 0.26, 0xd9534f, -0.5, 0.33, -0.4); box(0.6, 0.03, 0.16, 0xe8b23a, -0.1, 0.16, -0.4).rotation.z = -0.5;
      for (const x of [0.2, 0.75]) { box(0.025, 0.4, 0.025, 0x3f8fd6, x, 0, 0.45); } box(0.58, 0.025, 0.025, 0x3f8fd6, 0.475, 0.4, 0.45); for (const x of [0.35, 0.6]) { box(0.008, 0.26, 0.008, 0x444444, x, 0.14, 0.45); box(0.1, 0.012, 0.05, 0x4caf6e, x, 0.13, 0.45); }
      add(new THREE.SphereGeometry(1, 8, 5, 0, 6.3, 0, 1.57), new THREE.MeshLambertMaterial({ color: 0x4caf6e, wireframe: true }), 0.28, 0.28, 0.28, -0.45, 0.02, 0.45);
      box(0.4, 0.08, 0.4, 0xc9b27c, 0.5, 0, -0.45); for (const [x, z] of [[-0.82, 0], [0.82, 0]]) box(0.04, 0.12, 0.5, 0x8a6a44, x, 0, z);
      break;
    case 'fountain': {
      pad(1.8, 1.8, 0xb9b4a8); cyl(0.62, 0.12, 0xcfcac0, 0, 0, 0); cyl(0.55, 0.02, 0x3e8fd0, 0, 0.11, 0); cyl(0.1, 0.32, 0xcfcac0, 0, 0.1, 0); cyl(0.24, 0.03, 0xcfcac0, 0, 0.4, 0);
      const jet = add(CONE, new THREE.MeshLambertMaterial({ color: 0xdff2ff, transparent: true, opacity: 0.75, emissive: 0x6aa8d8, emissiveIntensity: 0.4 }), 0.08, 0.5, 0.08, 0, 0.68, 0); jet.castShadow = false;
      grp.userData.tick = t => { const s = 0.8 + 0.25 * Math.sin(t * 5); jet.scale.y = 0.5 * s; jet.position.y = 0.43 + 0.25 * s; };
      break;
    }
    case 'funpark': {
      pad(5.8, 4.8, 0xb7c48f); const wheel = new THREE.Group(); wheel.position.set(-1.4, 1.55, -1.0); grp.add(wheel);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.035, 6, 28), mat(0xd9534f)); rim.castShadow = true; wheel.add(rim);
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, sp = new THREE.Mesh(BOX, mat(0xe8e8e8)); sp.scale.set(2.5, 0.02, 0.02); sp.rotation.z = a; wheel.add(sp); const cab = new THREE.Mesh(BOX, mat([0xe8b23a, 0x3f8fd6, 0x4caf6e, 0xd66aa8][i % 4])); cab.scale.set(0.2, 0.18, 0.16); cab.position.set(Math.cos(a) * 1.25, Math.sin(a) * 1.25, 0); cab.castShadow = true; wheel.add(cab); }
      for (const dx of [-0.5, 0.5]) { const leg = box(0.06, 1.75, 0.06, 0x8d9499, -1.4 + dx, 0, -1.0); leg.rotation.z = -dx * 0.55; leg.position.y = 0.78; }
      const car = new THREE.Group(); car.position.set(1.4, 0, -0.6); grp.add(car);
      const top = new THREE.Mesh(CONE, mat(0xc9463d)); top.scale.set(0.8, 0.4, 0.8); top.position.y = 0.75; top.castShadow = true; car.add(top);
      const base = new THREE.Mesh(CYL, mat(0xe8d9a8)); base.scale.set(0.75, 0.06, 0.75); base.position.y = 0.05; car.add(base);
      for (let i = 0; i < 6; i++) { const a = i * 1.047, p = new THREE.Mesh(BOX, mat(0xf0f0f0)); p.scale.set(0.03, 0.5, 0.03); p.position.set(Math.cos(a) * 0.6, 0.32, Math.sin(a) * 0.6); car.add(p); const h = new THREE.Mesh(BOX, mat([0xe8b23a, 0x3f8fd6, 0xffffff][i % 3])); h.scale.set(0.16, 0.1, 0.06); h.position.set(Math.cos(a) * 0.6, 0.2, Math.sin(a) * 0.6); car.add(h); }
      cone(0.5, 0.55, 0xe8b23a, 0.6, 0, 1.3); cone(0.42, 0.5, 0x3f8fd6, 1.8, 0, 1.4); cone(0.36, 0.42, 0xd66aa8, -0.5, 0, 1.5);
      box(0.04, 0.6, 0.04, 0x8d9499, 0.7, 0, 2.3); box(0.04, 0.6, 0.04, 0x8d9499, -0.7, 0, 2.3); sign(1.5, 0.2, 0, 0.7, 2.3, '#be185d');
      grp.userData.tick = t => { wheel.rotation.z = t * 0.25; for (let i = 2; i < wheel.children.length; i += 2) wheel.children[i].rotation.z = -wheel.rotation.z; car.rotation.y = t * 0.8; };
      break;
    }
    case 'parkhouse':
      for (let l = 0; l < 4; l++) { box(1.8, 0.05, 1.8, conc, 0, 0.3 + l * 0.3, 0); box(1.8, 0.1, 0.03, conc2, 0, 0.35 + l * 0.3, 0.9); box(1.8, 0.1, 0.03, conc2, 0, 0.35 + l * 0.3, -0.9); box(0.03, 0.1, 1.8, conc2, 0.9, 0.35 + l * 0.3, 0); box(0.03, 0.1, 1.8, conc2, -0.9, 0.35 + l * 0.3, 0); }
      for (const x of [-0.85, 0, 0.85]) for (const z of [-0.85, 0.85]) box(0.1, 1.25, 0.1, conc2, x, 0, z);
      box(0.5, 1.45, 0.5, 0x9aa1a6, -0.62, 0, -0.62); sign(1.2, 0.14, 0.2, 1.38, 0.92, '#1d4ed8'); pad(1.9, 1.9, 0x55575c);
      break;
    case 'wind': {
      cyl(0.05, 2.6, 0xe9ecef, 0, 0, 0); box(0.16, 0.1, 0.1, 0xe9ecef, 0, 2.58, 0.02);
      const rot = new THREE.Group(); rot.position.set(0, 2.63, 0.09); grp.add(rot);
      for (let i = 0; i < 3; i++) { const bl = new THREE.Mesh(BOX, mat(0xf4f6f8)); bl.scale.set(0.07, 1.1, 0.02); bl.position.y = 0.55; const piv = new THREE.Group(); piv.rotation.z = i * 2.094; piv.add(bl); bl.castShadow = true; rot.add(piv); }
      grp.userData.tick = t => { rot.rotation.z = t * 1.6; };
      break;
    }
    case 'solarp':
      pad(2.8, 1.8, 0x8a9a6a); for (let r = 0; r < 3; r++) { const p = box(2.5, 0.025, 0.42, 0x1f3f7a, 0, 0.2, -0.55 + r * 0.55); p.rotation.x = 0.45; box(2.5, 0.16, 0.03, 0x8d9499, 0, 0, -0.68 + r * 0.55); }
      break;
    case 'geo':
      pad(2.8, 2.8, 0x9b9a96); box(1.6, 0.7, 1.2, 0xbfc6cc, -0.4, 0, -0.5); box(1.7, 0.05, 1.3, roof, -0.4, 0.7, -0.5); cyl(0.32, 0.9, 0xd4d7da, 0.8, 0, -0.6); cyl(0.25, 0.5, 0xd4d7da, 0.8, 0, 0.5);
      for (let i = 0; i < 3; i++) { const p = cyl(0.05, 2.2, 0xc0392b, -0.1, 0.12 + i * 0.12, 0.6 + i * 0.14); p.rotation.z = Math.PI / 2; }
      { const st = add(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 }), 0.3, 0.3, 0.3, 0.8, 1.2, -0.6); st.castShadow = false; grp.userData.tick = t => { const k = (t * 0.5) % 1; st.position.y = 1.0 + k * 0.9; st.scale.setScalar(0.22 + k * 0.3); st.material.opacity = 0.7 * (1 - k); }; }
      break;
    case 'reservoir': {
      const rim = box(5.8, 0.1, 5.8, 0xb9b4a8, 0, 0, 0); rim.castShadow = false; const w = box(5.4, 0.02, 5.4, 0x2f86c9, 0, 0.1, 0); w.castShadow = false; w.material = new THREE.MeshLambertMaterial({ color: 0x2f86c9, emissive: 0x0d3d66, emissiveIntensity: 0.35 });
      box(0.5, 0.3, 0.4, 0xcfcac0, -2.4, 0.1, 2.4); box(0.08, 0.02, 1.2, 0x8a6a44, 1.6, 0.13, 2.2);
      break;
    }
    case 'nbA': case 'nbB': case 'nbC': {
      const good = type === 'nbA', shack = type === 'nbC';
      pad(0.92, 0.92, good ? 0x5fae48 : shack ? 0x7a6a50 : 0x7d8f5a);
      if (shack) { box(0.42, 0.2, 0.36, 0x8d8f94, -0.1, 0, -0.1); const r2 = box(0.5, 0.02, 0.44, 0x6b4f3a, -0.1, 0.2, -0.1); r2.rotation.z = 0.12; cyl(0.025, 0.2, 0x333333, 0.02, 0.2, -0.16); const sm = cone(0.09, 0.5, 0x1c1c1c, 0.02, 0.4, -0.16); sm.rotation.x = Math.PI; sm.castShadow = false; sm.material = new THREE.MeshBasicMaterial({ color: 0x1c1c1c, transparent: true, opacity: 0.6 }); grp.userData.tick = t => { sm.scale.y = 0.45 + 0.12 * Math.sin(t * 3); sm.position.x = 0.02 + 0.04 * Math.sin(t * 1.3); }; box(0.14, 0.05, 0.1, 0x5a4a3a, 0.28, 0, 0.26); }
      else {
        box(0.46, 0.22, 0.4, good ? 0xf0e6d2 : 0xb5ad9c, -0.12, 0, -0.14);
        const rf = add(new THREE.CylinderGeometry(1, 1, 1, 3), mat(good ? 0xb5482e : 0x6e5a4c), 0.27, 0.5, 0.16, -0.12, 0.3, -0.14); rf.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
        if (good) { box(0.3, 0.02, 0.2, 0x35a7e0, 0.22, 0.02, 0.24).castShadow = false; box(0.9, 0.09, 0.04, 0x2f7d32, 0, 0, 0.43); box(0.04, 0.09, 0.9, 0x2f7d32, -0.43, 0, 0); box(0.26, 0.02, 0.18, 0xc9a77a, -0.12, 0.02, 0.18).castShadow = false; }
        else { box(0.12, 0.08, 0.1, 0x5a4a3a, 0.26, 0, 0.2); box(0.2, 0.02, 0.3, 0x6b5238, 0.2, 0.02, -0.2).castShadow = false; }
      }
      break;
    }
    case 'fish':
      box(0.7, 0.05, 0.5, 0x8a6a44, 0, 0, 0.1); box(0.36, 0.26, 0.3, 0x3f6f8f, -0.12, 0.05, 0.1); box(0.44, 0.03, 0.38, 0x7a2f2a, -0.12, 0.31, 0.1); cyl(0.008, 0.5, 0x333333, 0.25, 0.05, 0.25).rotation.z = -0.7;
      break;
    case 'mstop':
      pad(0.9, 0.9, 0x8d8f94); box(0.5, 0.3, 0.6, glass, 0, 0, -0.05); box(0.62, 0.04, 0.72, 0x2f5fb0, 0, 0.3, -0.05); box(0.04, 0.7, 0.04, conc2, 0.34, 0, 0.34); sign(0.2, 0.2, 0.34, 0.78, 0.34, '#1d4ed8'); sign(0.2, 0.2, 0.34, 0.78, 0.305, '#1d4ed8').rotation.y = Math.PI;
      break;
    default: box(0.8, 0.4, 0.8, conc, 0, 0, 0);
  }
  return grp;
}
let _fence;
function fenceMat() {
  if (_fence) return _fence;
  const c = cv(32, 32), g = c.getContext('2d'); g.strokeStyle = '#d8ddd8'; g.lineWidth = 2; for (let i = -32; i < 64; i += 8) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 32, 32); g.moveTo(i + 32, 0); g.lineTo(i, 32); g.stroke(); }
  const t = tex(c, true); t.repeat.set(10, 1);
  return (_fence = new THREE.MeshLambertMaterial({ map: t, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide }));
}

// ---------- a házak látható állapota ----------
const dm = {};
function decorMats() {
  if (dm.garden) return dm;
  const mk = (c, rep, opts = {}) => new THREE.MeshLambertMaterial({ map: tex(c, rep), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, ...opts });
  let c = cv(128, 64), g = c.getContext('2d');               // virágos előkert
  g.fillStyle = '#4c9a3c'; g.fillRect(0, 0, 128, 64); for (let i = 0; i < 260; i++) { g.fillStyle = ['#e94f64', '#f6c445', '#ffffff', '#c45bd6', '#ff8a3d', '#3c8a30', '#62b24a'][i % 7]; g.beginPath(); g.arc(Math.random() * 128, Math.random() * 64, 1 + Math.random() * 2.2, 0, 7); g.fill(); }
  dm.garden = new THREE.MeshLambertMaterial({ map: tex(c, true) });
  c = cv(128, 32); g = c.getContext('2d');                    // virágládák az ablakok alatt
  for (let b = 0; b < 2; b++) if (true) { const x = b * 64 + 16; g.fillStyle = '#6b4a2f'; g.fillRect(x, 18, 32, 8); for (let i = 0; i < 9; i++) { g.fillStyle = ['#e94f64', '#f6c445', '#ff8a3d', '#c45bd6', '#ffffff'][Math.floor(Math.random() * 5)]; g.beginPath(); g.arc(x + 3 + i * 3.3, 14 + Math.random() * 4, 3, 0, 7); g.fill(); } g.fillStyle = '#3c8a30'; g.fillRect(x, 17, 32, 2); }
  dm.boxes = mk(c, true, { alphaTest: 0.4, transparent: false, depthWrite: true });
  c = cv(256, 256); g = c.getContext('2d');                   // koszfoltok, lefolyások
  for (let i = 0; i < 46; i++) { const x = Math.random() * 256, y = Math.random() * 256, r = 14 + Math.random() * 44, gr = g.createRadialGradient(x, y, 2, x, y, r); const col = Math.random() < 0.5 ? '70,56,40' : '52,50,48'; gr.addColorStop(0, `rgba(${col},${0.35 + Math.random() * 0.3})`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
  for (let i = 0; i < 30; i++) { const x = Math.random() * 256, y = Math.random() * 200, gr = g.createLinearGradient(0, y, 0, y + 60); gr.addColorStop(0, 'rgba(45,38,30,.5)'); gr.addColorStop(1, 'rgba(45,38,30,0)'); g.fillStyle = gr; g.fillRect(x, y, 3 + Math.random() * 4, 60); }
  g.fillStyle = 'rgba(40,40,40,.22)'; g.fillRect(0, 0, 256, 256);
  dm.stain = mk(c, true);
  c = cv(256, 256); g = c.getContext('2d');                   // betört ablakok (4×4 panelköz, a fele sérült)
  for (let cy = 0; cy < 4; cy++) for (let cx = 0; cx < 4; cx++) if ((cx * 7 + cy * 5) % 3 !== 0) { const X = cx * 64 + 16, Y = cy * 64 + 15; g.fillStyle = 'rgba(8,8,10,.92)'; g.fillRect(X, Y, 32, 30); g.strokeStyle = 'rgba(210,220,225,.8)'; g.lineWidth = 1; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(X + 16 + (Math.random() - .5) * 8, Y + 15); g.lineTo(X + Math.random() * 32, Y + Math.random() * 30); g.stroke(); } if ((cx + cy) % 2) { g.fillStyle = 'rgba(120,95,60,.9)'; g.fillRect(X, Y, 32, 30); g.strokeStyle = 'rgba(60,45,30,.9)'; g.strokeRect(X + 1, Y + 1, 30, 28); } }
  dm.broken = mk(c, true);
  c = cv(512, 64); g = c.getContext('2d'); g.lineCap = 'round';  // graffiti
  for (let i = 0; i < 16; i++) { g.strokeStyle = ['#e11d48', '#2563eb', '#16a34a', '#f59e0b', '#111111', '#a21caf'][i % 6]; g.lineWidth = 3 + Math.random() * 4; g.beginPath(); let x = 10 + Math.random() * 470, y = 14 + Math.random() * 40; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (Math.random() - 0.3) * 26; y = 10 + Math.random() * 46; g.lineTo(x, y); } g.stroke(); }
  dm.graffiti = mk(c, true);
  c = cv(128, 64); g = c.getContext('2d');                    // szétszórt szemét
  for (let i = 0; i < 70; i++) { g.fillStyle = ['#d9d4c4', '#8a6a44', '#3c6ea8', '#b8b8b8', '#2b2b2b', '#c9463d', '#e8e2c8'][i % 7]; g.save(); g.translate(Math.random() * 128, Math.random() * 64); g.rotate(Math.random() * 3); g.fillRect(-3, -2, 3 + Math.random() * 6, 2 + Math.random() * 4); g.restore(); }
  dm.trash = mk(c, true, { alphaTest: 0.3 });
  dm.bin = new THREE.MeshLambertMaterial({ color: 0x3f4a3f }); dm.mud = new THREE.MeshLambertMaterial({ color: 0x6b5238 });
  return dm;
}
export function makeDecor(b) {
  const look = b.look ?? 1, grp = new THREE.Group(); if (look === 1) return grp;
  extras(b, look, grp);
  const M = decorMats(), d = HOUSES[b.type], { L, D, H } = houseDims(b.type), yb = H - d.levels * LH, bays = Math.round(L / 0.335);
  const quads = (m, list, rep) => {            // list: [x0, x1, y0, y1, z, side, u1, v1]
    const g = new GB(); for (const q of list) { const [x0, x1, y0, y1, z, s, u, v] = q; if (s > 0) g.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], 0, [0, 0, u, v]); else g.quad([x1, y0, z], [x0, y0, z], [x0, y1, z], [x1, y1, z], 0, [0, 0, u, v]); }
    const o = new THREE.Mesh(g.build(), m); o.receiveShadow = true; grp.add(o); return o;
  };
  const flat = (m, x0, x1, z0, z1, u, v) => { const g = new GB(); g.quad([x0, 0.022, z1], [x1, 0.022, z1], [x1, 0.022, z0], [x0, 0.022, z0], 0, [0, 0, u, v]); const o = new THREE.Mesh(g.build(), m); o.receiveShadow = true; grp.add(o); };
  const base = look & 3, stairsX = d.stairs === 2 ? [-L / 4, L / 4] : [0];
  if (base === 2) {                               // elégedett lakók: előkert és virágládák
    const edges = [-L / 2, ...stairsX.flatMap(x => [x - 0.26, x + 0.26]), L / 2];
    for (let i = 0; i < edges.length; i += 2) if (edges[i + 1] - edges[i] > 0.2) flat(M.garden, edges[i] + 0.04, edges[i + 1] - 0.04, D / 2 + 0.16, D / 2 + 0.46, (edges[i + 1] - edges[i]) * 2, 0.6);
    const rows = []; for (let lv = 1; lv < d.levels; lv++) { const y = yb + lv * LH + 0.035; rows.push([-L / 2, L / 2, y, y + 0.05, D / 2 + 0.012, 1, bays / 2, 1], [-L / 2, L / 2, y, y + 0.05, -D / 2 - 0.012, -1, bays / 2, 1]); }
    quads(M.boxes, rows);
  } else if (base === 0) {                        // elhanyagolt ház: kosz, felborult kukák, szemét
    quads(M.stain, [[-L / 2, L / 2, 0, H, D / 2 + 0.01, 1, L / 1.6, H / 1.6], [-L / 2, L / 2, 0, H, -D / 2 - 0.01, -1, L / 1.6, H / 1.6]]);
    flat(M.trash, -L / 2, L / 2, D / 2 + 0.1, D / 2 + 0.7, L / 1.2, 1);
    for (const sx of stairsX) for (let i = 0; i < 3; i++) { const o = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.1, 0.07), M.bin); o.position.set(sx + 0.3 + i * 0.12, i === 1 ? 0.04 : 0.05, D / 2 + 0.35 + (i % 2) * 0.1); if (i === 1) o.rotation.z = 1.5; o.castShadow = true; grp.add(o); }
  }
  if (look & 4) quads(M.broken, [[-L / 2, L / 2, yb, H, D / 2 + 0.012, 1, bays / 4, d.levels / 4], [-L / 2, L / 2, yb, H, -D / 2 - 0.012, -1, bays / 4, d.levels / 4]]);
  if (look & 8) quads(M.graffiti, [[-L / 2, L / 2, yb + 0.02, yb + 0.26, D / 2 + 0.014, 1, L / 3, 1], [-L / 2, L / 2, yb + 0.02, yb + 0.26, -D / 2 - 0.014, -1, L / 3, 1]]);
  return grp;
}

// felújított (pasztell) lépcsőházak, napelemek, garázsboltok, tűzfalreklám, parabolák, klímák
const tint = {}, X = {};
function tintMat(type, ci) {
  const key = type + ci; if (tint[key]) return tint[key];
  const m = houseMaterials(type, 0)[0].clone(); m.color = new THREE.Color(PASTEL[ci % PASTEL.length]).multiplyScalar(1.9); m.emissive = new THREE.Color(PASTEL[ci % PASTEL.length]); m.emissiveIntensity = 0.22; m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -1;
  houseMats.push(m); return (tint[key] = m);
}
function adMat(i) {
  if (X['ad' + i]) return X['ad' + i];
  const c = cv(128, 192), g = c.getContext('2d'), pal = [['#e63946', '#f1faee'], ['#1d3557', '#ffd166'], ['#2a9d8f', '#ffffff'], ['#f4a261', '#264653']][i % 4];
  g.fillStyle = pal[0]; g.fillRect(0, 0, 128, 192); g.fillStyle = pal[1]; g.beginPath(); g.arc(64, 70, 38, 0, 7); g.fill(); g.fillRect(18, 128, 92, 14); g.fillRect(30, 152, 68, 10);
  g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.strokeRect(4, 4, 120, 184);
  const m = new THREE.MeshLambertMaterial({ map: tex(c) }); houseMats.push(m); return (X['ad' + i] = m);
}
function extras(b, look, grp) {
  const d = HOUSES[b.type], { L, D, H } = houseDims(b.type), yb = H - d.levels * LH, lv0 = d.garage && !yb ? 1 : 0, bays = Math.round(L / 0.335), baysD = Math.max(2, Math.round(D / 0.4));
  const rnd = (n => () => { n = (n * 16807 + 7) % 2147483647; return n / 2147483647; })(b.id * 7919 + 13);
  const reno = (look >> 6) & 3, solar = (look >> 8) & 3, gs = (look >> 10) & 3, y0 = yb + lv0 * LH, v0 = lv0 / 2, v1 = d.levels / 2, e = 0.016;
  X.white ||= new THREE.MeshLambertMaterial({ color: 0xf2f2f2 }); X.panel ||= new THREE.MeshLambertMaterial({ color: 0x16305e }); X.ac ||= new THREE.MeshLambertMaterial({ color: 0xd9dcdf }); X.shut ||= new THREE.MeshLambertMaterial({ color: 0x6b6b6b });
  X.shop ||= [0xe8b23a, 0x3f8fd6, 0xd9534f, 0x4caf6e].map(c => new THREE.MeshLambertMaterial({ color: c }));
  for (let i = 0; i < d.stairs; i++) {
    const xa = d.stairs === 2 ? (i ? 0 : -L / 2) : -L / 2, xb = d.stairs === 2 ? (i ? L / 2 : 0) : L / 2, cx = (xa + xb) / 2;
    if (reno & (1 << i)) {
      const g = new GB(), u0 = (xa + L / 2) / L * bays / 2, u1 = (xb + L / 2) / L * bays / 2, zf = D / 2 + e, zb = -D / 2 - e;
      g.quad([xa, y0, zf], [xb, y0, zf], [xb, H, zf], [xa, H, zf], 0, [u0, v0, u1, v1]);
      g.quad([xb, y0, zb], [xa, y0, zb], [xa, H, zb], [xb, H, zb], 0, [bays / 2 - u1, v0, bays / 2 - u0, v1]);
      if (d.stairs === 1 || i === 1) g.quad([L / 2 + e, y0, D / 2], [L / 2 + e, y0, -D / 2], [L / 2 + e, H, -D / 2], [L / 2 + e, H, D / 2], 0, [0, v0, baysD / 2, v1]);
      if (d.stairs === 1 || i === 0) g.quad([-L / 2 - e, y0, -D / 2], [-L / 2 - e, y0, D / 2], [-L / 2 - e, H, D / 2], [-L / 2 - e, H, -D / 2], 0, [0, v0, baysD / 2, v1]);
      const o = new THREE.Mesh(g.build(), tintMat(b.type, (b.pcol && b.pcol[i]) ?? i)); o.receiveShadow = true; grp.add(o);
    }
    if (solar & (1 << i)) for (let r = 0; r < 2; r++) { const o = new THREE.Mesh(new THREE.BoxGeometry((xb - xa) * 0.8, 0.02, D * 0.3), X.panel); o.position.set(cx, H + 0.11, 0.18 + r * D * 0.0 + (r ? D * 0.28 : -D * 0.12)); o.rotation.x = 0.3; o.castShadow = true; grp.add(o); }
    if (gs && d.garage && i === 0) { const o = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.09, 0.02), gs === 1 ? X.shop[b.id % 4] : X.shut); o.position.set(cx + 0.55, yb ? 0.2 : LH - 0.06, D / 2 + 0.015); grp.add(o); if (gs === 1) { const aw = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.015, 0.14), X.shop[(b.id + 1) % 4]); aw.position.set(cx + 0.55, yb ? 0.14 : LH - 0.12, D / 2 + 0.08); aw.rotation.x = 0.35; grp.add(aw); } }
  }
  if (look & 4096) { const o = new THREE.Mesh(new THREE.PlaneGeometry(D * 0.7, Math.min(1.3, H * 0.45)), adMat(b.id)); o.position.set(L / 2 + 0.012, H * 0.62, 0); o.rotation.y = Math.PI / 2; grp.add(o); }
  if (look & 16) { const n = 1 + Math.floor(rnd() * 6); X.dish ||= new THREE.CylinderGeometry(0.045, 0.045, 0.012, 10).rotateX(Math.PI / 2); for (let i = 0; i < n; i++) { const o = new THREE.Mesh(X.dish, X.white), side = rnd() < 0.7 ? 1 : -1; o.position.set((Math.floor(rnd() * bays) + 0.5) * L / bays - L / 2, y0 + (1 + Math.floor(rnd() * (d.levels - lv0 - 1))) * LH + 0.2, side * (D / 2 + 0.03)); o.rotation.x = -0.4 * side; grp.add(o); } }
  if (look & 32) { const n = 2 + Math.floor(rnd() * 6); X.acg ||= new THREE.BoxGeometry(0.09, 0.06, 0.04); for (let i = 0; i < n; i++) { const o = new THREE.Mesh(X.acg, X.ac), side = rnd() < 0.5 ? 1 : -1; o.position.set((Math.floor(rnd() * bays) + 0.22) * L / bays - L / 2, y0 + Math.floor(rnd() * (d.levels - lv0)) * LH + 0.05, side * (D / 2 + 0.025)); grp.add(o); } }
}

// ---------- parkolók, parkok, parkoló autók ----------
const LOT_COL = [0, new THREE.Color(0x8a6a44), new THREE.Color(0xa9a39a), new THREE.Color(0x4a4c52)], LINE = new THREE.Color(0xe8e6da);
const PARK_COL = [new THREE.Color(0x5db548), new THREE.Color(0x52a842)], PATH = new THREE.Color(0xd9c9a0);
const CAR_COLS = [0xc9463d, 0xe8e2d0, 0x3f6fb0, 0x6b7076, 0xd9b23a, 0x2f7d4f, 0x8a3f6a, 0x222428, 0xa8c4d8];
export class Lots {
  constructor(scene) {
    const mk = () => { const m = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshLambertMaterial({ vertexColors: true })); m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m; };
    this.mesh = mk();
    const g = new GB(); g.box(0, 0.012, 0, 0.19, 0.042, 0.09, 0); g.box(-0.012, 0.054, 0, 0.1, 0.032, 0.08, 0);
    this.cap = 4000; this.cars = new THREE.InstancedMesh(g.build(), new THREE.MeshLambertMaterial(), this.cap); this.cars.castShadow = true; this.cars.frustumCulled = false; this.cars.count = 0; scene.add(this.cars);
    const bush = new THREE.IcosahedronGeometry(0.13, 0); bush.translate(0, 0.09, 0);
    this.bushes = new THREE.InstancedMesh(bush, new THREE.MeshLambertMaterial({ flatShading: true }), 3000); this.bushes.castShadow = true; this.bushes.frustumCulled = false; this.bushes.count = 0; scene.add(this.bushes);
  }
  build(sim, Flat) {
    const f = new Flat(), s = sim.s, o = new THREE.Object3D(), c = new THREE.Color(); let nb = 0;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const k = y * N + x, cx = x - H2 + 0.5, cz = y - H2 + 0.5, v = s.lot[k];
      if (v) {
        f.rect(cx - 0.5, cz - 0.5, cx + 0.5, cz + 0.5, 0.011, LOT_COL[v]);
        if (v === 3) { f.rect(cx - 0.012, cz - 0.42, cx + 0.012, cz + 0.42, 0.013, LINE); f.rect(cx - 0.5, cz - 0.01, cx + 0.5, cz + 0.01, 0.013, LINE); }
      } else if (s.park[k]) {
        f.rect(cx - 0.5, cz - 0.5, cx + 0.5, cz + 0.5, 0.011, PARK_COL[(x + y) & 1]);
        const e = x < N - 1 && s.park[k + 1], so = y < N - 1 && s.park[k + N], w = x > 0 && s.park[k - 1], n = y > 0 && s.park[k - N];
        if ((x + y * 3) % 4 === 0) { if (e || w) f.rect(cx - 0.5, cz - 0.06, cx + 0.5, cz + 0.06, 0.013, PATH); if (n || so) f.rect(cx - 0.06, cz - 0.5, cx + 0.06, cz + 0.5, 0.013, PATH); }
        else if (nb < 3000) { const h = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453, r = h - Math.floor(h); for (let i = 0; i < 2 && nb < 3000; i++) { o.position.set(cx + (r - 0.5) * 0.6 * (i ? -1 : 1), 0, cz + ((r * 7.1) % 1 - 0.5) * 0.6 * (i ? -1 : 1)); o.position.y = hAt(o.position.x, o.position.z); const sc = 0.7 + r * 0.8; o.scale.set(sc, sc, sc); o.updateMatrix(); this.bushes.setMatrixAt(nb, o.matrix); this.bushes.setColorAt(nb, c.setHSL(i ? 0.93 + r * 0.1 : 0.3, i ? 0.6 : 0.55, i ? 0.6 : 0.3)); nb++; } }
      }
    }
    f.into(this.mesh);
    this.bushes.count = nb; this.bushes.instanceMatrix.needsUpdate = true; if (this.bushes.instanceColor) this.bushes.instanceColor.needsUpdate = true;
    this.buildCars(sim);
  }
  buildCars(sim) {
    const o = new THREE.Object3D(), c = new THREE.Color(); let n = 0;
    for (const l of sim.lots) {
      let left = l.used;
      for (const k of l.tiles) {
        if (left <= 0 || n >= this.cap) break;
        const x = k % N, y = (k / N) | 0;
        for (let i = 0; i < 4 && left > 0 && n < this.cap; i++, left--) {
          const h = Math.sin(k * 3.17 + i * 11.3) * 43758.5453, r = h - Math.floor(h);
          o.position.set(x - H2 + 0.5 + (i % 2 ? 0.25 : -0.25), 0, y - H2 + 0.5 + (i < 2 ? -0.24 : 0.24) + (r - 0.5) * 0.04); o.position.y = hAt(o.position.x, o.position.z) + 0.02; o.rotation.y = (i % 2 ? Math.PI : 0) + (r - 0.5) * 0.12; o.updateMatrix();
          this.cars.setMatrixAt(n, o.matrix); this.cars.setColorAt(n, c.setHex(CAR_COLS[Math.floor(r * CAR_COLS.length)])); n++;
        }
      }
    }
    this.cars.count = n; this.cars.instanceMatrix.needsUpdate = true; if (this.cars.instanceColor) this.cars.instanceColor.needsUpdate = true;
  }
  setVisible(v) { this.cars.visible = this.bushes.visible = v; }
}

// ---------- csőtörés: gejzír ----------
export class Bursts {
  constructor(scene) { this.scene = scene; this.grp = new THREE.Group(); scene.add(this.grp);
    this.jet = new THREE.MeshBasicMaterial({ color: 0xcfeaff, transparent: true, opacity: 0.8, depthTest: false });
    this.pud = new THREE.MeshBasicMaterial({ color: 0x3b8fe0, transparent: true, opacity: 0.55, depthTest: false });
    this.ring = new THREE.MeshBasicMaterial({ color: 0xff3b30, transparent: true, opacity: 0.9, depthTest: false, side: THREE.DoubleSide });
  }
  build(sim) {
    this.grp.clear();
    for (const u of sim.s.bursts) {
      const g = new THREE.Group(); g.position.set(u.x - H2 + 0.5, hAt(u.x - H2 + 0.5, u.y - H2 + 0.5), u.y - H2 + 0.5); g.renderOrder = 10;
      const p = new THREE.Mesh(new THREE.CircleGeometry(0.9, 20).rotateX(-Math.PI / 2), this.pud); p.position.y = 0.03; p.renderOrder = 10;
      const j = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1, 10), this.jet); j.renderOrder = 11;
      const j2 = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.5, 10).rotateX(Math.PI), this.jet); j2.renderOrder = 11;
      const r = new THREE.Mesh(new THREE.RingGeometry(1.0, 1.15, 28).rotateX(-Math.PI / 2), this.ring); r.position.y = 0.05; r.renderOrder = 11;
      g.add(p, j, j2, r); g.userData = { j, j2, r }; this.grp.add(g);
    }
  }
  tick(t) { for (const g of this.grp.children) { const h = 1.1 + 0.35 * Math.sin(t * 9 + g.position.x), { j, j2, r } = g.userData; j.scale.y = h; j.position.y = h / 2; j2.position.y = h + 0.05; j2.scale.setScalar(0.8 + 0.25 * Math.sin(t * 13)); const s = 1 + 0.25 * Math.sin(t * 4); r.scale.set(s, 1, s); } }
}

// ---------- színezett nézetek ----------
const lerp3 = (a, b, c, t) => t < 0.5 ? a.clone().lerp(b, t * 2) : b.clone().lerp(c, (t - 0.5) * 2);
const RED = new THREE.Color(0xe02424), YEL = new THREE.Color(0xf5c518), GRN = new THREE.Color(0x22c55e), BLU = new THREE.Color(0x2563eb), VIO = new THREE.Color(0x9b5de5);
export class Overlay {
  constructor(scene) {
    this.boxes = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.82 }), 700);
    this.boxes.frustumCulled = false; this.boxes.visible = false; this.boxes.renderOrder = 4; scene.add(this.boxes);
    this.flat = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.8, depthTest: false })); this.flat.frustumCulled = false; this.flat.visible = false; this.flat.renderOrder = 5; scene.add(this.flat);
    this.mode = null;
  }
  update(sim, mode, Flat) {
    this.mode = mode; this.boxes.visible = !!mode; this.flat.visible = mode === 'park' || mode === 'traffic';
    if (!mode) return;
    const o = new THREE.Object3D(); let n = 0;
    for (const b of sim.s.buildings) {
      if (!isHouse(b.type) || b.st !== 'done' || n >= 700) continue;
      const z = sim.size(b.type, b.rot), h = houseDims(b.type).H + 0.12;
      const v = mode === 'traffic' ? 1 - Math.min(1, (b.jam || 0) / 1.4) : mode === 'sat' ? b.sat / 100 : mode === 'safe' ? (b.safeL ?? 70) / 100 : b.cars > 3 ? 1 - b.unparked / b.cars : 1;
      o.position.set(b.x + z.w / 2 - H2, hMax(b.x, b.y, z.w, z.h)[1], b.y + z.h / 2 - H2); o.scale.set(z.w - 0.1, h, z.h - 0.1); o.updateMatrix();
      this.boxes.setMatrixAt(n, o.matrix); this.boxes.setColorAt(n, mode === 'safe' ? lerp3(RED, VIO, BLU, v) : lerp3(RED, YEL, GRN, v)); n++;
    }
    this.boxes.count = n; this.boxes.instanceMatrix.needsUpdate = true; if (this.boxes.instanceColor) this.boxes.instanceColor.needsUpdate = true;
    if (mode === 'traffic') {
      const f = new Flat();
      for (const k of sim.order) { const x = k % N, y = (k / N) | 0; f.rect(x - H2 + 0.08, y - H2 + 0.08, x + 0.92 - H2, y + 0.92 - H2, 0.07, lerp3(GRN, YEL, RED, Math.min(1, sim.cong[k] / 1.4))); }
      f.into(this.flat);
    }
    if (mode === 'park') {
      const f = new Flat();
      for (const l of sim.lots) { const c = lerp3(GRN, YEL, RED, Math.min(1, l.used / Math.max(1, l.cap))); if (l.b) f.rect(l.b.x - H2, l.b.y - H2, l.b.x + 2 - H2, l.b.y + 2 - H2, 1.6, c); else for (const k of l.tiles) { const x = k % N, y = (k / N) | 0; f.rect(x - H2, y - H2, x + 1 - H2, y + 1 - H2, 0.07, c); } }
      f.into(this.flat);
    }
  }
}
