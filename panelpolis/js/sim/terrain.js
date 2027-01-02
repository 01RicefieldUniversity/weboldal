// Panelpolis – a térképek terepe: víz, szikla, domborzat. A mentésbe csak a terepfajta (terr) kerül, a magasság ebből számolódik.
import { N, ENTRY } from './data.js';

export const LAND = 0, WATER = 1, ROCK = 2;
const C = N + 1;
const hash = (x, y, s) => { const h = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return h - Math.floor(h); };
function noise(x, y, s) {           // sima értékzaj, 0..1
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const riverX = { river: y => 47 + 7 * Math.sin(y / 15) + 3 * Math.sin(y / 6.3 + 1), valley: y => 60 + 9 * Math.sin(y / 13 + 2) + 2.5 * Math.sin(y / 5 + 0.5) };
const riverW = { river: 2.6, valley: 1.8 };

export function genTerrain(map) {
  const t = new Uint8Array(N * N);
  if (riverX[map]) for (let y = 0; y < N; y++) { const cx = riverX[map](y + 0.5); for (let x = 0; x < N; x++) if (Math.abs(x + 0.5 - cx) < riverW[map]) t[y * N + x] = WATER; }
  if (map === 'valley') for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (t[y * N + x]) continue;
    if (x < 18 && Math.abs(y - ENTRY.roadY) < 8) continue;                      // a bekötőút környéke szabad
    const n = noise(x / 8.5, y / 8.5, 3) * 0.7 + noise(x / 3.7, y / 3.7, 9) * 0.3;
    const wall = Math.abs(x - (30 + 5 * Math.sin(y / 9))) < 2.2 || Math.abs(y - (26 + 4 * Math.sin(x / 11))) < 1.6 || Math.abs(y - (72 + 4 * Math.sin(x / 8 + 1))) < 1.6;   // sziklagerincek a negyedek között
    if (n > 0.56 || wall) t[y * N + x] = ROCK;
  }
  return t;
}
// A sarokpontok alapmagassága (dombok). A térkép szélén és a bekötőútnál 0.
export function baseHeight(map) {
  const h = new Float32Array(C * C);
  if (map !== 'hills') return h;
  for (let y = 0; y <= N; y++) for (let x = 0; x <= N; x++) {
    const n = noise(x / 24, y / 24, 5) * 0.75 + noise(x / 10, y / 10, 11) * 0.25;
    const edge = smooth(0, 9, Math.min(x, y, N - x, N - y)), entry = smooth(10, 26, Math.hypot(x, (y - ENTRY.roadY) * 1.4));
    h[y * C + x] = 5.2 * Math.pow(Math.max(0, n - 0.18), 1.25) * edge * entry;
  }
  return h;
}
// A megjelenített magasság: alap + sziklák kiemelkedése − a meder.
export function cornerHeights(map, terr, base) {
  const h = new Float32Array(base);
  if (map === 'plain' || map === 'hills') return h;
  const T = (x, y) => (x < 0 || y < 0 || x >= N || y >= N) ? -1 : terr[y * N + x];
  for (let y = 0; y <= N; y++) for (let x = 0; x <= N; x++) {
    const a = T(x - 1, y - 1), b = T(x, y - 1), c = T(x - 1, y), d = T(x, y);
    const all = v => (a === v || a === -1) && (b === v || b === -1) && (c === v || c === -1) && (d === v || d === -1);
    if (all(WATER)) h[y * C + x] -= 0.32;
    else if (all(ROCK)) h[y * C + x] += 0.9 + 2.4 * noise(x / 4.3, y / 4.3, 21) + 0.5 * hash(x, y, 2);
  }
  return h;
}
