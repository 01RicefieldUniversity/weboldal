// Panelpolis – szimulációs mag. Nincs benne rajzolás és DOM, így a játék és az egyensúly-teszt is ezt futtatja.
import {
  N, DAYS_MONTH, DAYS_YEAR, START_YEAR, START_MONEY, HOUSES, OTHERS, PRICE, ECON, STAIR_COLORS, ENTRY,
  BUDGET0, ALERT_LOW, TRAFFIC, TRANSIT, TRANSIT0, UNIT_FT, ERA, JOBS, PASTEL, END_YEAR, energyPrice, carRate, defOf, isHouse, buildPrice,
} from './data.js';
import { WATER, ROCK, genTerrain, baseHeight, cornerHeights } from './terrain.js';

export const SAVE_VERSION = 4;
export const BASE_SAT = 50;
export const FACTORS = ['cond', 'water', 'road', 'shop', 'edu', 'health', 'cult', 'green', 'park', 'jam', 'transit', 'walk', 'energy', 'clean', 'safe', 'dens', 'view', 'event'];
const LAYERS = ['road', 'pipe', 'tree', 'park', 'lot', 'pipeYr', 'rail', 'metro', 'walk', 'stop', 'treeYr', 'terr', 'dike'];
// eszköz → [függő elem fajtája, értéke]
const PK = { road: ['road', 1], road4: ['road', 2], pipe: ['pipe', 1], tree: ['tree', 0], park: ['park', 1], lotD: ['lot', 1], lotG: ['lot', 2], lotA: ['lot', 3], rail: ['rail', 1], metro: ['metro', 1], walk: ['walk', 1], bike: ['walk', 2], resv: ['walk', 3], tstop: ['stop', 1], tend: ['stop', 2], light: ['light', 1], blast: ['blast', 1], dike: ['dike', 1], quay: ['dike', 2] };
const LOT_V = { lotD: 1, lotG: 2, lotA: 3 };
const idx = (x, y) => y * N + x;
const inMap = (x, y) => x >= 0 && y >= 0 && x < N && y < N;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const toward = (v, target, step) => v < target ? Math.min(target, v + step) : Math.max(target, v - step);

function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

function genPlain(s) {
  const r = rng(1965);
  for (let c = 0; c < 46; c++) {
    const cx = 4 + r() * (N - 8), cy = 4 + r() * (N - 8), rad = 2 + r() * 5, n = 6 + r() * 26;
    for (let i = 0; i < n; i++) {
      const a = r() * 6.283, d = Math.sqrt(r()) * rad;
      const x = Math.round(cx + Math.cos(a) * d), y = Math.round(cy + Math.sin(a) * d);
      if (inMap(x, y)) s.tree[idx(x, y)] = 1 + Math.floor(r() * 3);
    }
  }
  for (let i = 0; i < 140; i++) s.tree[idx(Math.floor(r() * N), Math.floor(r() * N))] = 1 + Math.floor(r() * 3);
  for (let x = 0; x < N; x++) for (let y = ENTRY.roadY - 2; y <= ENTRY.pipeY + 1; y++) if (x < ENTRY.len + 2) s.tree[idx(x, y)] = 0;
  for (let x = 0; x < ENTRY.len; x++) { s.road[idx(x, ENTRY.roadY)] = 1; s.pipe[idx(x, ENTRY.pipeY)] = 1; s.pipeYr[idx(x, ENTRY.pipeY)] = 1; }
  for (let k = 0; k < N * N; k++) if (s.tree[k]) s.treeYr[k] = 1;
}

function defaults(s) {      // régebbi mentésekből hiányzó mezők pótlása
  for (const l of LAYERS) if (!s[l]) s[l] = new Uint8Array(N * N);
  s.budget = { ...BUDGET0, ...(s.budget || {}) };
  s.roadCond ??= 80; s.clean ??= 80; s.debt ??= 0; s.neg ??= 0;
  s.low ||= {}; s.cool ||= {}; s.bursts ||= []; s.lotFee ||= {}; s.inc12 ||= []; s.flags ||= {};
  s.ledger ||= {}; s.lvl ||= { health: 60, culture: 60 }; s.fx ||= {}; s.todo ||= []; s.fest ||= {}; s.junc ||= []; s.signs ||= []; s.link ||= {};
  s.transit = { tram: { ...TRANSIT0, ...(s.transit && s.transit.tram) }, metro: { ...TRANSIT0, ...(s.transit && s.transit.metro) } };
  return s;
}

export function newState(map = 'plain') {
  const s = defaults({ v: SAVE_VERSION, map, day: 0, money: START_MONEY, demand: 1800, safety: 70, buildings: [], pend: [], nextId: 1, tut: 0 });
  genPlain(s);
  s.terr = genTerrain(map);
  for (let k = 0; k < N * N; k++) if (s.terr[k]) s.tree[k] = s.treeYr[k] = 0;
  return s;
}

// ---- mentés ----
function enc(u8) { let b = ''; for (let i = 0; i < u8.length; i += 8192) b += String.fromCharCode.apply(null, u8.subarray(i, i + 8192)); return btoa(b); }
function dec(str) { const u = new Uint8Array(N * N); if (!str) return u; const b = atob(str); for (let i = 0; i < b.length && i < u.length; i++) u[i] = b.charCodeAt(i); return u; }
export function serialize(s) { const o = { ...s }; for (const l of LAYERS) o[l] = enc(s[l]); return JSON.stringify(o); }
export function deserialize(json) {
  const o = typeof json === 'string' ? JSON.parse(json) : json;
  if (!o || !(o.v >= 1 && o.v <= SAVE_VERSION) || !Array.isArray(o.buildings)) throw new Error('bad save');
  for (const l of LAYERS) o[l] = dec(o[l]);
  if (o.v === 1) { for (let k = 0; k < N * N; k++) if (o.pipe[k]) o.pipeYr[k] = 1; }
  if (o.v < 4) for (let k = 0; k < N * N; k++) if (o.tree[k]) o.treeYr[k] = 1;
  o.v = SAVE_VERSION;
  return defaults(o);
}

const bits = v => ((v || 0) & 1) + (((v || 0) >> 1) & 1);
const pk0 = kind => (PK[kind] || [])[0];

export class Sim {
  constructor(state) {
    this.s = state;
    this.rev = { roads: 1, pipes: 1, trees: 1, bld: 1, pend: 1, lots: 1, bursts: 1, look: 1, rails: 1, junc: 1, net: 1, terr: 1 };
    this.actions = [];          // visszavonható lépések, amíg az építkezés nem indult el
    this.events = [];
    this.occ = new Int32Array(N * N);
    this.roadNet = new Uint8Array(N * N); this.mudNet = new Uint8Array(N * N); this.pipeNet = new Uint8Array(N * N);
    this.lotOf = new Int32Array(N * N); this.lots = [];
    this.par = new Int32Array(N * N); this.order = []; this.load = new Float32Array(N * N); this.cong = new Float32Array(N * N); this.congUp = new Float32Array(N * N);
    this.jk = new Uint8Array(N * N); this.covT = new Uint8Array(N * N); this.covM = new Uint8Array(N * N);
    this.tr = { tram: { active: false, tiles: 0, stops: 0, city: false, q: 0, riders: 0 }, metro: { active: false, tiles: 0, stops: 0, city: false, q: 0, riders: 0 } }; this.tramPaths = []; this.trips = 0;
    this.base = baseHeight(state.map); this.slope = new Float32Array(N * N); this.elev = new Float32Array(N * N); this.wdist = new Uint8Array(N * N); this.risk = new Uint8Array(N * N); this.icy = new Uint8Array(N * N);
    this.hasWater = false; this.recalcTerrain();
    this.byId = new Map();
    for (const b of state.buildings) { this.byId.set(b.id, b); this.mark(b, b.id); }
    this.water = { stairs: 0, towers: 0, need: 0, pressure: 1, treatNeed: false, treatOk: true };
    this.city = { kg: 0, school: 0, health: 0, police: 0, waste: 0, safeBonus: 0, mud: 0, jobs: 0, power: 0, heat: 0, plazas: [] };
    this.netDirty = true;
    this.refresh();
  }

  // ---- idő ----
  get year() { return START_YEAR + Math.floor(this.s.day / DAYS_YEAR); }
  get month() { return Math.floor((this.s.day % DAYS_YEAR) / DAYS_MONTH); }
  get pop() { let p = 0; for (const b of this.s.buildings) p += b.pop || 0; return p; }
  get stairs() { return this.water.stairs; }
  get avgSat() { let p = 0, w = 0; for (const b of this.s.buildings) if (b.pop > 0) { p += b.sat * b.pop; w += b.pop; } return w ? p / w : 60; }
  get annualIncome() { return this.s.inc12.reduce((a, b) => a + b, 0); }
  get loanLimit() { return Math.max(0, 2 * this.annualIncome); }

  // ---- terep ----
  recalcTerrain() {
    const s = this.s, C = N + 1, B = this.base, W = this.wdist;
    this.hgt = cornerHeights(s.map, s.terr, B);
    this.hasWater = false; W.fill(9);
    const q = [];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const k = idx(x, y), a = B[y * C + x], b = B[y * C + x + 1], c = B[(y + 1) * C + x], d = B[(y + 1) * C + x + 1];
      this.slope[k] = Math.max(a, b, c, d) - Math.min(a, b, c, d); this.elev[k] = (a + b + c + d) / 4;
      if (s.terr[k] === WATER) { W[k] = 0; q.push(k); this.hasWater = true; }
    }
    for (let i = 0; i < q.length; i++) { const k = q[i], x = k % N, d = W[k] + 1; if (d > 4) continue; for (const n of [x > 0 ? k - 1 : -1, x < N - 1 ? k + 1 : -1, k - N, k + N]) if (n >= 0 && n < N * N && W[n] > d) { W[n] = d; q.push(n); } }
    this.recalcRisk();
  }
  recalcRisk() {        // árterület: a víztől 3 mezőn belül, amit gát nem véd
    const s = this.s, R = this.risk, q = []; R.fill(0);
    if (!this.hasWater) return;
    for (let k = 0; k < N * N; k++) if (s.terr[k] === WATER) { R[k] = 1; q.push(k); }
    for (let i = 0; i < q.length; i++) { const k = q[i], x = k % N, d = R[k] + 1; if (d > 4) continue; for (const n of [x > 0 ? k - 1 : -1, x < N - 1 ? k + 1 : -1, k - N, k + N]) if (n >= 0 && n < N * N && !R[n] && s.dike[n] !== 1 && s.terr[n] !== ROCK) { R[n] = d; q.push(n); } }
    for (let k = 0; k < N * N; k++) if (s.terr[k] === WATER) R[k] = 0;
    this.rev.terr++;
  }
  waterNb(x, y) { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (inMap(x + i, y + j) && this.s.terr[idx(x + i, y + j)] === WATER) return true; return false; }
  foundK(type, x, y, rot) {      // lejtőn drágább az alapozás
    const { w, h } = this.size(type, rot), C = N + 1; let lo = 1e9, hi = -1e9;
    for (let j = 0; j <= h; j++) for (let i = 0; i <= w; i++) { if (x + i > N || y + j > N || x + i < 0 || y + j < 0) continue; const v = this.base[(y + j) * C + x + i]; lo = Math.min(lo, v); hi = Math.max(hi, v); }
    return { range: hi - lo, k: 1 + Math.min(0.8, Math.max(0, hi - lo) * 0.5) };
  }
  clearBlock() { const s = this.s; if (!s.block || s.money < PRICE.rockClear) return false; s.money -= PRICE.rockClear; s.block = null; this.netDirty = true; this.rev.terr++; return true; }

  // ---- alaprajz ----
  size(type, rot) { const d = defOf(type); return rot % 2 ? { w: d.h, h: d.w } : { w: d.w, h: d.h }; }
  mark(b, v) { const { w, h } = this.size(b.type, b.rot); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.occ[idx(b.x + i, b.y + j)] = v; }
  buildingAt(x, y) { return inMap(x, y) ? this.byId.get(this.occ[idx(x, y)]) : undefined; }
  pendHas(k, x, y) { for (const p of this.s.pend) if (p.k === k && p.x === x && p.y === y) return true; return false; }
  available(type) {
    const d = defOf(type);
    if (d.auto) return { ok: false, why: 'occupied' };
    if (d.from && this.year < d.from) return { ok: false, why: 'year', v: d.from };
    if (d.needStairs && this.stairs < d.needStairs) return { ok: false, why: 'stairs', v: d.needStairs };
    return { ok: true };
  }

  canPlace(type, x, y, rot, ins) {
    const { w, h } = this.size(type, rot), fk = inMap(x, y) ? this.foundK(type, x, y, rot) : { range: 0, k: 1 }, cost = Math.round(buildPrice(type, ins) * fk.k * 10) / 10, av = this.available(type);
    if (!av.ok) return { ok: false, cost, why: av.why, v: av.v };
    if (x < 1 || y < 1 || x + w > N - 1 || y + h > N - 1) return { ok: false, cost, why: 'edge' };
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = idx(x + i, y + j);
      if (this.occ[k] || this.s.dike[k]) return { ok: false, cost, why: 'occupied' };
      if (this.s.terr[k]) return { ok: false, cost, why: this.s.terr[k] === WATER ? 'water' : 'rock' };
      if (type === 't15' && this.wdist[k] <= 3) return { ok: false, cost, why: 'nearWater' };
      if (this.s.road[k] || this.pendHas('road', x + i, y + j) || this.pendRb(x + i, y + j)) return { ok: false, cost, why: 'road' };
      if (this.s.rail[k] || this.s.walk[k] === 3 || this.pendHas('rail', x + i, y + j)) return { ok: false, cost, why: 'rail' };
    }
    if (fk.range > 1.7) return { ok: false, cost, why: 'steep' };
    if (type === 'fish') { let wn = false; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (this.waterNb(x + i, y + j)) wn = true; if (!wn) return { ok: false, cost, why: 'needWater' }; }
    if (cost > this.s.money) return { ok: false, cost, why: 'money', found: fk.k };
    return { ok: true, cost, found: fk.k };
  }

  place(type, x, y, rot, ins) {
    const c = this.canPlace(type, x, y, rot, ins);
    if (!c.ok) return null;
    const s = this.s, id = s.nextId++;
    const b = { id, type, x, y, rot, st: 'plan', prog: 0, pop: 0, sat: 60, ins: !!ins, cost: c.cost, col: Math.floor(Math.random() * STAIR_COLORS.length), f: {} };
    s.buildings.push(b); this.byId.set(id, b); this.mark(b, id);
    const { w, h } = this.size(type, rot);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = idx(x + i, y + j);
      if (s.tree[k]) { s.tree[k] = 0; this.rev.trees++; }
      if (s.park[k] || s.lot[k]) { s.park[k] = 0; s.lot[k] = 0; this.rev.lots++; }
      if (s.walk[k]) { s.walk[k] = 0; this.rev.rails++; }
    }
    s.money -= c.cost;
    this.actions.push({ cost: c.cost, ids: [id], pend: [] });
    this.rev.bld++; this.netDirty = true;
    return b;
  }

  // ---- mezőnként lerakható elemek: út, cső, fa, park, parkoló ----
  pendRb(x, y) { for (const p of this.s.pend) if (p.k === 'rb' && Math.abs(p.x - x) <= p.v && Math.abs(p.y - y) <= p.v) return true; return false; }
  roadNb(x, y) { const s = this.s; let n = 0; if (x > 0 && s.road[idx(x - 1, y)]) n++; if (x < N - 1 && s.road[idx(x + 1, y)]) n++; if (y > 0 && s.road[idx(x, y - 1)]) n++; if (y < N - 1 && s.road[idx(x, y + 1)]) n++; return n; }
  tileOk(kind, x, y) {
    if (!inMap(x, y)) return false;
    const k = idx(x, y), s = this.s, pk = PK[kind]; if (!pk) return false;
    const P = name => this.pendHas(name, x, y), T = s.terr[k];
    if (kind === 'pipe') return !s.pipe[k] && !P('pipe');
    if (kind === 'metro') return !s.metro[k] && !P('metro');
    if (kind === 'blast') return T === ROCK && !s.road[k] && !s.rail[k] && !P('blast') && !P('road') && !P('rail');
    if (s.dike[k] || P('dike') || P('blast')) return false;
    if (this.slope[k] > 0.33 && pk[0] !== 'tree') return false;
    if (T && !(pk[0] === 'road' || kind === 'rail' || (T === WATER && (kind === 'walk' || kind === 'bike')))) return false;
    if (pk[0] === 'dike') return !s.road[k] && !this.occ[k] && !s.rail[k] && !s.lot[k] && !s.park[k] && !s.walk[k] && !P('road') && !P('rail') && !P('lot') && !P('park') && !P('walk') && (pk[1] === 1 ? this.wdist[k] <= 3 : this.waterNb(x, y));
    if (pk[0] === 'road') {
      if (this.occ[k] || s.road[k] >= pk[1]) return false;
      return !s.pend.some(p => p.k === 'road' && p.x === x && p.y === y && p.v >= pk[1]);
    }
    if (kind === 'rail') return !this.occ[k] && !s.rail[k] && !P('rail') && this.jk[k] < 2;
    if (pk[0] === 'stop') return (!!s.rail[k] || P('rail')) && s.stop[k] !== pk[1] && !P('stop');
    if (kind === 'light') return !!s.road[k] && this.roadNb(x, y) >= 3 && !this.jk[k] && !P('light');
    const free = !s.road[k] && !this.occ[k] && !P('road') && !this.pendRb(x, y);
    if (kind === 'tree') return free && !s.tree[k] && !s.lot[k] && !s.rail[k] && !P('tree') && !P('lot');
    if (kind === 'park') return free && !s.park[k] && !s.lot[k] && !s.rail[k] && !P('park') && !P('lot');
    if (pk[0] === 'lot') return free && s.lot[k] !== pk[1] && !s.park[k] && !s.rail[k] && !P('lot') && !P('park');
    if (pk[0] === 'walk') return free && s.walk[k] !== pk[1] && !s.rail[k] && !s.lot[k] && !P('walk') && !P('rail');
    return false;
  }
  tilePrice(kind, x, y) {
    const k = idx(x, y), T = this.s.terr[k], p = kind === 'rail' && this.s.walk[k] === 3 ? PRICE.railResv : PRICE[kind];
    if (kind === 'pipe' || kind === 'metro' || kind === 'blast') return p;
    if (T === WATER) return p * (kind === 'bike' ? PRICE.bikeBridgeK : PRICE.bridgeK);
    if (T === ROCK) return PRICE.tunnel * (kind === 'road4' ? 1.5 : 1) + (kind === 'rail' ? p : 0);
    return (kind === 'road' || kind === 'road4' || kind === 'rail') ? Math.round(p * (1 + 2.5 * this.slope[k]) * 100) / 100 : p;
  }
  lineQuote(kind, tiles) {
    const good = [], bad = []; let cost = 0;
    for (const t of tiles) { if (this.tileOk(kind, t.x, t.y)) { good.push(t); cost += this.tilePrice(kind, t.x, t.y); } else bad.push(t); }
    const money = cost > 0 && cost > this.s.money;
    return { good, bad, cost, ok: good.length > 0 && !money, why: money ? 'money' : (good.length ? '' : kind === 'light' ? 'nojunction' : pk0(kind) === 'stop' ? 'norail' : 'occupied') };
  }
  placeLine(kind, tiles) {
    const q = this.lineQuote(kind, tiles);
    if (!q.ok) return false;
    const [k, v0] = PK[kind], act = { cost: q.cost, ids: [], pend: [] };
    for (const t of q.good) {
      const p = { k, x: t.x, y: t.y, v: kind === 'tree' ? 1 + Math.floor(Math.random() * 3) : v0 };
      this.s.pend.push(p); act.pend.push(p);
    }
    this.s.money -= q.cost; this.actions.push(act); this.rev.pend++;
    const mode = kind === 'rail' ? 'tram' : kind === 'metro' ? 'metro' : null;
    return { edge: !!mode && !this.s.link[mode] && q.good.some(t => t.x === 0), mode };
  }
  // a villamos vagy a metró bekötése a belvárosba (a vonalnak el kell érnie a térkép nyugati szélét)
  linkCost(mode) { return mode === 'tram' ? PRICE.linkTram : PRICE.linkMetro; }
  linkCity(mode) { const c = this.linkCost(mode); if (this.s.link[mode] || this.s.money < c) return false; this.s.money -= c; this.s.link[mode] = 1; this.netDirty = true; return true; }
  // körforgalom: r = 1 (3×3) vagy 2 (5×5), a közepét adjuk meg
  rbQuote(r, cx, cy) {
    const cost = r === 1 ? PRICE.rb3 : PRICE.rb5, s = this.s;
    if (cx - r < 1 || cy - r < 1 || cx + r > N - 2 || cy + r > N - 2) return { ok: false, cost, why: 'edge' };
    let had = false;
    for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) {
      const k = idx(x, y);
      if (this.occ[k] || s.rail[k] || s.terr[k] || s.dike[k] || this.slope[k] > 0.3 || this.jk[k] > 1 || this.pendRb(x, y) || this.pendHas('rail', x, y)) return { ok: false, cost, why: 'occupied' };
      if (s.road[k]) had = true;
    }
    if (cost > s.money) return { ok: false, cost, why: 'money' };
    return { ok: true, cost, had };
  }
  placeRb(r, cx, cy) {
    const q = this.rbQuote(r, cx, cy); if (!q.ok) return false;
    const p = { k: 'rb', x: cx, y: cy, v: r };
    this.s.pend.push(p); this.s.money -= q.cost; this.actions.push({ cost: q.cost, ids: [], pend: [p] }); this.rev.pend++;
    return true;
  }
  rbAt(x, y) { return this.s.junc.find(j => j.t !== 'light' && Math.abs(j.x - x) <= j.r && Math.abs(j.y - y) <= j.r); }
  setSign(x, y, name) { const s = this.s; s.signs = s.signs.filter(g => !(g.x === x && g.y === y)); if (name) s.signs.push({ x, y, name: String(name).slice(0, 28) }); this.rev.junc++; }
  setTransit(mode, key, v) { this.s.transit[mode][key] = v; this.rev.net++; this.recalcTransitQ(); this.recalcSat(); }

  // ---- bontás ----
  demolishQuote(x, y, view) {     // view: '' felszín, 'water' vízvezeték-nézet, 'metro' metrónézet
    if (!inMap(x, y)) return null;
    const k = idx(x, y), s = this.s, D = PRICE.demolish;
    if (view === 'metro') return s.metro[k] ? { k: 'dMetro', x, y, cost: PRICE.metro * D } : null;
    if (view === 'water' || view === true) {
      if (s.pipe[k] && !(y === ENTRY.pipeY && x < ENTRY.len)) return { k: 'dPipe', x, y, cost: PRICE.pipe * D };
      const b = this.buildingAt(x, y); if (b && (b.type === 'tower' || b.type === 'treat')) return { k: 'dBld', id: b.id, cost: b.cost * D };
      return null;
    }
    const b = this.buildingAt(x, y);
    if (b) return { k: 'dBld', id: b.id, cost: b.st === 'plan' ? 0 : b.cost * D };
    if (s.stop[k]) return { k: 'dStop', x, y, cost: (s.stop[k] === 2 ? PRICE.tend : PRICE.tstop) * D };
    if (s.rail[k]) return { k: 'dRail', x, y, cost: PRICE.rail * D };
    const rb = this.rbAt(x, y); if (rb) return { k: 'dRb', x: rb.x, y: rb.y, r: rb.r, cost: (rb.r === 1 ? PRICE.rb3 : PRICE.rb5) * D };
    if (this.jk[k] === 1) return { k: 'dLight', x, y, cost: PRICE.light * D };
    if (s.road[k] && !(y === ENTRY.roadY && x < ENTRY.len)) return { k: 'dRoad', x, y, cost: PRICE[s.road[k] === 2 ? 'road4' : 'road'] * D };
    if (s.lot[k]) return { k: 'dLot', x, y, cost: [0, 0, PRICE.lotG, PRICE.lotA][s.lot[k]] * D };
    if (s.park[k]) return { k: 'dPark', x, y, cost: PRICE.park * D };
    if (s.dike[k]) return { k: 'dDike', x, y, cost: PRICE.dike * D };
    if (s.walk[k]) return { k: 'dWalk', x, y, cost: 0 };
    if (s.tree[k]) return { k: 'dTree', x, y, cost: 0 };
    return null;
  }
  demolish(x, y, view) {
    const q = this.demolishQuote(x, y, view);
    if (!q || (q.cost > 0 && q.cost > this.s.money)) return false;
    if (q.k === 'dBld') {
      const b = this.byId.get(q.id);
      if (b.st === 'plan') { this.removeBuilding(b); this.s.money += b.cost; this.actions = this.actions.filter(a => !a.ids.includes(b.id)); return true; }
      if (this.s.pend.some(p => p.k === 'dBld' && p.id === q.id)) return false;
    } else if (this.pendHas(q.k, q.x, q.y)) return false;
    this.s.money -= q.cost;
    const p = { k: q.k, x: q.x, y: q.y, id: q.id, r: q.r };
    this.s.pend.push(p); this.actions.push({ cost: q.cost, ids: [], pend: [p] }); this.rev.pend++;
    return true;
  }
  removeBuilding(b) {
    if (defOf(b.type).auto && this.s.demand < 200) this.s.fx.nbUntil = this.s.day + DAYS_YEAR;
    if (this.s.fest.id === b.id) this.s.fest.id = null;
    this.mark(b, 0); this.byId.delete(b.id);
    this.s.buildings.splice(this.s.buildings.indexOf(b), 1);
    this.rev.bld++; this.netDirty = true;
  }

  // ---- visszavonás ----
  canUndo() { return this.actions.length > 0; }
  undo() {
    const a = this.actions.pop();
    if (!a) return false;
    for (const id of a.ids) { const b = this.byId.get(id); if (b && b.st === 'plan') this.removeBuilding(b); }
    if (a.pend.length) { this.s.pend = this.s.pend.filter(p => !a.pend.includes(p)); this.rev.pend++; }
    this.s.money += a.cost;
    return true;
  }

  // ---- gazdasági beállítások, hitel ----
  setBudget(key, v) { this.s.budget[key] = clamp(Math.round(v), 0, 100); }
  canBorrow() { return this.s.debt + ECON.loanStep <= this.loanLimit; }
  borrow() { if (!this.canBorrow()) return false; this.s.debt += ECON.loanStep; this.s.money += ECON.loanStep; return true; }
  repay() { const a = Math.min(ECON.loanStep, this.s.debt); if (a <= 0 || this.s.money < a) return false; this.s.debt -= a; this.s.money -= a; return true; }
  setLotFee(lot, v) { const max = lot.type === 4 ? 20 : 10; v = clamp(Math.round(v), 0, max); if (lot.b) lot.b.fee = v; else this.s.lotFee[lot.key] = v; lot.fee = v; }
  repairBurst(i) { const s = this.s; if (!s.bursts[i] || s.money < PRICE.repair) return false; s.money -= PRICE.repair; s.bursts.splice(i, 1); this.rev.bursts++; this.netDirty = true; return true; }

  // ---- hálózatok ----
  flood(ok, net, sx, sy) {
    net.fill(0);
    if (!ok(idx(sx, sy))) return;
    const st = [idx(sx, sy)]; net[st[0]] = 1;
    while (st.length) {
      const k = st.pop(), x = k % N, y = (k / N) | 0;
      if (x > 0 && !net[k - 1] && ok(k - 1)) { net[k - 1] = 1; st.push(k - 1); }
      if (x < N - 1 && !net[k + 1] && ok(k + 1)) { net[k + 1] = 1; st.push(k + 1); }
      if (y > 0 && !net[k - N] && ok(k - N)) { net[k - N] = 1; st.push(k - N); }
      if (y < N - 1 && !net[k + N] && ok(k + N)) { net[k + N] = 1; st.push(k + N); }
    }
  }
  near(net, b, r) {
    const { w, h } = this.size(b.type, b.rot);
    for (let y = Math.max(0, b.y - r); y < Math.min(N, b.y + h + r); y++)
      for (let x = Math.max(0, b.x - r); x < Math.min(N, b.x + w + r); x++) if (net[idx(x, y)]) return true;
    return false;
  }
  dist(b, o) {      // két épület alaprajzának távolsága mezőben
    const a = this.size(b.type, b.rot), c = this.size(o.type, o.rot);
    return Math.max(0, b.x - (o.x + c.w), o.x - (b.x + a.w)) + Math.max(0, b.y - (o.y + c.h), o.y - (b.y + a.h));
  }
  recalcNets() {
    const s = this.s;
    const blk = s.block ? idx(s.block.x, s.block.y) : -1;
    this.flood(k => s.road[k] && k !== blk, this.roadNet, 0, ENTRY.roadY);
    // húsvéti tojás: a földes és murvás parkoló útként is használható, de sarat hord szét
    this.flood(k => (s.road[k] && k !== blk) || s.lot[k] === 1 || s.lot[k] === 2, this.mudNet, 0, ENTRY.roadY);
    this.flood(k => s.pipe[k], this.pipeNet, 0, ENTRY.pipeY);
    let stairs = 0, towers = 0, treat = false, mud = 0;
    const city = { kg: 0, school: 0, health: 0, police: 0, waste: 0, safeBonus: 0, mud: 0, jobs: 0, power: 0, heat: 0, plazas: [], reservoir: false, nb: [0, 0, 0] };
    for (const b of s.buildings) {
      b.rd = this.near(this.roadNet, b, 3); b.mud = 0;
      if (!b.rd && this.near(this.mudNet, b, 3)) { b.rd = true; b.mud = 1; mud++; }
      b.wt = this.near(this.pipeNet, b, 3);
      if (b.st !== 'done') continue;
      if (isHouse(b.type)) { stairs += HOUSES[b.type].stairs; if (b.gshop === 1) city.jobs += 5; continue; }
      const d = OTHERS[b.type];
      if (d.auto) { city.nb[b.type === 'nbA' ? 0 : b.type === 'nbB' ? 1 : 2]++; continue; }
      if (b.rd && !b.closed) city.jobs += JOBS[b.type] || 0;
      if (d.power && (b.type !== 'geo' || b.wt)) { city.power += d.power * (b.type === 'wind' ? 1 + 0.6 * Math.min(1, this.elev[idx(b.x, b.y)] / 3) : 1); if (d.heat) city.heat = 1; }
      if (b.type === 'plaza' && b.rd) city.plazas.push(b);
      if (b.type === 'reservoir' && b.wt) city.reservoir = true;
      if (b.type === 'tower') { if (b.wt) towers++; } else if (b.type === 'treat') { if (b.wt) treat = true; }
      else if (b.rd && !b.closed) {
        if (d.cap) city[d.cap[0]] += d.cap[1];
        if (d.safe) city.safeBonus += d.safe;
        if (b.type === 'police') city.police++;
        if (b.type === 'waste') city.waste++;
      }
    }
    city.mud = mud + city.nb[2] * 0.34; this.city = city;
    const need = stairs > 10 ? Math.ceil((stairs - 10) / 10) : 0;
    let pressure = city.reservoir ? 1 : stairs ? Math.min(1, (10 + 10 * towers) / stairs) : 1;
    if (s.bursts.length) pressure *= Math.max(0.4, 1 - 0.25 * s.bursts.length);
    this.water = { stairs, towers, need, pressure, treatNeed: stairs >= 30, treatOk: stairs < 30 || treat };
    this.recalcLots(); this.recalcTransit(); this.recalcRoadTree();
    this.netDirty = false; this.rev.net++;
  }
  // villamos- és metróhálózat: mely vonalak működnek, mit fednek le
  recalcTransit() {
    const s = this.s, seen = new Uint8Array(N * N), T = this.tr;
    this.covT.fill(0); this.covM.fill(0); this.tramPaths = [];
    const cover = (cov, x0, y0, r, v) => { for (let y = Math.max(0, y0 - r); y <= Math.min(N - 1, y0 + r); y++) for (let x = Math.max(0, x0 - r); x <= Math.min(N - 1, x0 + r); x++) if (Math.abs(x - x0) + Math.abs(y - y0) <= r + 2 && cov[idx(x, y)] < v) cov[idx(x, y)] = v; };
    const comp = (layer, k0) => { const t = [k0], st = [k0]; seen[k0] = 1; let edges = 0; while (st.length) { const k = st.pop(), x = k % N; for (const n of [x > 0 ? k - 1 : -1, x < N - 1 ? k + 1 : -1, k - N, k + N]) if (n >= 0 && n < N * N && layer[n]) { edges++; if (!seen[n]) { seen[n] = 1; st.push(n); t.push(n); } } } return { t, edges: edges / 2 }; };
    for (const m of ['tram', 'metro']) Object.assign(T[m], { active: false, tiles: 0, stops: 0, city: false });
    for (let k0 = 0; k0 < N * N; k0++) {
      if (!s.rail[k0] || seen[k0]) continue;
      const c = comp(s.rail, k0), stops = c.t.filter(k => s.stop[k]), term = stops.some(k => s.stop[k] === 2), city = !!s.link.tram && c.t.some(k => k % N === 0);
      if (stops.length < 2 || !(term || c.edges >= c.t.length || city)) continue;
      T.tram.active = true; T.tram.tiles += c.t.length; T.tram.stops += stops.length; if (city) T.tram.city = true;
      for (const k of stops) cover(this.covT, k % N, (k / N) | 0, TRANSIT.tram.r, city ? 2 : 1);
      // a látható villamosok útvonala: a vonal egyik végétől a legtávolabbi megállóig
      const inC = new Set(c.t), start = city ? c.t.find(k => k % N === 0) : (stops.find(k => s.stop[k] === 2) ?? stops[0]), par = new Map([[start, -1]]), q = [start]; let far = start;
      for (let i = 0; i < q.length; i++) { const k = q[i], x = k % N; if (s.stop[k]) far = k; for (const n of [x > 0 ? k - 1 : -1, x < N - 1 ? k + 1 : -1, k - N, k + N]) if (inC.has(n) && !par.has(n)) { par.set(n, k); q.push(n); } }
      const path = []; for (let k = far; k !== -1; k = par.get(k)) path.push(k);
      if (path.length > 2) this.tramPaths.push(path.reverse());
    }
    seen.fill(0);
    const stations = s.buildings.filter(b => b.type === 'mstop' && b.st === 'done');
    for (let k0 = 0; k0 < N * N; k0++) {
      if (!s.metro[k0] || seen[k0]) continue;
      const c = comp(s.metro, k0), inC = new Set(c.t), city = !!s.link.metro && c.t.some(k => k % N === 0);
      const st = stations.filter(b => { const k = idx(b.x, b.y); return inC.has(k) || inC.has(k - 1) || inC.has(k + 1) || inC.has(k - N) || inC.has(k + N); });
      if (st.length < 2 && !(city && st.length)) continue;
      T.metro.active = true; T.metro.tiles += c.t.length; T.metro.stops += st.length; if (city) T.metro.city = true;
      for (const b of st) cover(this.covM, b.x, b.y, TRANSIT.metro.r, city ? 2 : 1);
    }
    this.recalcTransitQ();
  }
  transitHours(m) { const c = this.s.transit[m]; return c.from === c.to ? 24 : (c.to - c.from + 24) % 24; }
  recalcTransitQ() {
    for (const m of ['tram', 'metro']) {
      const c = this.s.transit[m], T = this.tr[m];
      if (!T.active || c.pause) { T.q = 0; T.priceF = 0; continue; }
      const headF = clamp(1.3 - 0.2 * Math.log2(c.head / 2), 0.1, 1.2);
      T.q = Math.pow(Math.min(1.15, this.transitHours(m) / 18), 0.7) * headF * (0.75 + 0.25 * (c.stopClean + c.vehClean) / 200);
      T.priceF = clamp(1.25 - c.price / 160, 0, 1.25);
    }
  }
  // az autók útja a városba: szélességi bejárás a bekötőúttól, és a kereszteződések fajtái
  recalcRoadTree() {
    const s = this.s, par = this.par, jk = this.jk; par.fill(-2); jk.fill(0); this.order = [];
    for (const j of s.junc) {
      if (j.t === 'light') jk[idx(j.x, j.y)] = 1;
      else for (let y = j.y - j.r; y <= j.y + j.r; y++) for (let x = j.x - j.r; x <= j.x + j.r; x++) jk[idx(x, y)] = s.day < j.until ? 3 : 2;
    }
    const k0 = idx(0, ENTRY.roadY), blk = s.block ? idx(s.block.x, s.block.y) : -1; this.icy.fill(0); if (!s.road[k0]) return;
    const q = this.order; q.push(k0); par[k0] = -1;
    for (let i = 0; i < q.length; i++) { const k = q[i], x = k % N; for (const n of [x > 0 ? k - 1 : -1, x < N - 1 ? k + 1 : -1, k - N, k + N]) if (n >= 0 && n < N * N && s.road[n] && n !== blk && par[n] === -2) { par[n] = k; q.push(n); this.icy[n] = this.icy[k] || (this.slope[n] > 0.2 ? 1 : 0); } }
    for (const b of s.buildings) {
      b.att = -1; if (!b.rd) continue;
      const { w, h } = this.size(b.type, b.rot); let best = 1e9;
      for (let y = Math.max(0, b.y - 3); y < Math.min(N, b.y + h + 3); y++) for (let x = Math.max(0, b.x - 3); x < Math.min(N, b.x + w + 3); x++) {
        const k = idx(x, y); if (par[k] === -2) continue;
        const d = Math.max(0, b.x - x, x - (b.x + w - 1)) + Math.max(0, b.y - y, y - (b.y + h - 1)); if (d < best) { best = d; b.att = k; }
      }
      b.icy = b.att >= 0 && this.icy[b.att] ? 1 : 0;
    }
  }
  tileCap(k) {
    const s = this.s, j = this.jk[k], x = k % N, y = (k / N) | 0;
    let c = (s.road[k] === 2 ? TRAFFIC.cap2 : TRAFFIC.cap1) * (0.7 + 0.3 * s.roadCond / 100);
    if (s.rail[k]) c *= TRAFFIC.railOnRoad;
    if (j === 3) c *= TRAFFIC.works; else if (j === 2) c *= TRAFFIC.rb; else if (this.roadNb(x, y) >= 3) c *= j === 1 ? TRAFFIC.light : TRAFFIC.junction;
    return c;
  }
  recalcTraffic() {
    const s = this.s, load = this.load, par = this.par; load.fill(0); let trips = 0;
    const add = (k, v) => { trips += v; let g = 0; while (k >= 0 && g++ < 4000) { load[k] += v; k = par[k]; } };
    for (const b of s.buildings) {
      if (b.att < 0 || b.st !== 'done') continue;
      if (isHouse(b.type)) add(b.att, (b.cars || 0) * TRAFFIC.trips * (1 - (b.tShare || 0)) * (b.farSchool ? 1.25 : 1) * (b.bike ? 0.9 : 1) + (b.pop || 0) * 0.008);
      else if (b.type === 'plaza') add(b.att, 40 * carRate(this.year) / 0.3); else if (b.type === 'funpark') add(b.att, 15 * carRate(this.year) / 0.3);
    }
    this.trips = trips;
    for (const k of this.order) { this.cong[k] = load[k] / this.tileCap(k); this.congUp[k] = Math.max(this.cong[k], par[k] >= 0 ? this.congUp[par[k]] : 0); }
  }
  recalcLots() {
    const s = this.s, lots = []; this.lotOf.fill(0);
    for (let k0 = 0; k0 < N * N; k0++) {
      if (!s.lot[k0] || this.lotOf[k0]) continue;
      const type = s.lot[k0], lot = { key: k0, type, tiles: [], x0: N, y0: N, x1: 0, y1: 0, used: 0 }, st = [k0]; this.lotOf[k0] = lots.length + 1;
      while (st.length) {
        const k = st.pop(), x = k % N, y = (k / N) | 0; lot.tiles.push(k);
        lot.x0 = Math.min(lot.x0, x); lot.x1 = Math.max(lot.x1, x); lot.y0 = Math.min(lot.y0, y); lot.y1 = Math.max(lot.y1, y);
        for (const n of [x > 0 ? k - 1 : -1, x < N - 1 ? k + 1 : -1, k - N, k + N]) if (n >= 0 && n < N * N && s.lot[n] === type && !this.lotOf[n]) { this.lotOf[n] = lots.length + 1; st.push(n); }
      }
      lot.cap = lot.tiles.length * ECON.carsPerTile; lot.fee = s.lotFee[lot.key] || 0;
      lots.push(lot);
    }
    for (const b of s.buildings) if (b.type === 'parkhouse' && b.st === 'done' && b.rd) lots.push({ key: -b.id, type: 4, b, tiles: [], x0: b.x, y0: b.y, x1: b.x + 1, y1: b.y + 1, cap: OTHERS.parkhouse.cars, fee: b.fee || 0, used: 0 });
    this.lots = lots;
    for (const key of Object.keys(s.lotFee)) if (!lots.some(l => l.key === +key)) delete s.lotFee[key];
    this.rev.lots++;
  }
  lotAt(x, y) { if (!inMap(x, y)) return null; const i = this.lotOf[idx(x, y)]; if (i) return this.lots[i - 1]; const b = this.buildingAt(x, y); return b && b.type === 'parkhouse' ? this.lots.find(l => l.b === b) || null : null; }

  // ---- parkolás ----
  assignParking() {
    const s = this.s, rate = carRate(this.year), R = ECON.lotRadius;
    let sum = 0; for (const l of this.lots) { sum += l.used; l.used = 0; }
    for (const b of s.buildings) {
      if (!isHouse(b.type)) continue;
      const d = HOUSES[b.type], { w, h } = this.size(b.type, b.rot);
      const cand = [];
      for (const l of this.lots) { const dd = Math.max(0, b.x - l.x1 - 1, l.x0 - (b.x + w)) + Math.max(0, b.y - l.y1 - 1, l.y0 - (b.y + h)); if (dd <= R) cand.push([dd, l]); }
      cand.sort((a, c) => a[0] - c[0]);
      let cars = Math.round((b.pop || 0) * rate), fee = 0;
      if (cand.length && cand[0][1].fee) cars = Math.round(cars * (1 - Math.min(0.3, cand[0][1].fee * 0.02)));
      b.cars = cars;
      let left = Math.max(0, cars - (d.garage ? ECON.garageCars * d.stairs : 0)), dirt = 0;
      for (const [, l] of cand) {
        if (left <= 0) break;
        const n = Math.min(left, l.cap - l.used); if (n <= 0) continue;
        l.used += n; left -= n; if (l.type !== 4) fee += n * l.fee;
        if (l.type === 1) dirt += n; else if (l.type === 2) dirt += n / 3;
      }
      b.unparked = left; b.parkFee = cars ? fee / cars : 0; b.parkDirt = cars ? dirt / cars : 0;
    }
    let sum2 = 0; for (const l of this.lots) sum2 += l.used;
    if (sum2 !== sum) this.rev.cars = (this.rev.cars || 0) + 1;
  }

  // ---- elégedettség ----
  recalcSat() {
    const s = this.s, B = s.budget, city = this.city, stairs = this.water.stairs;
    this.assignParking();
    const T = this.tr, yr = this.year; let rT = 0, rM = 0;
    for (const b of s.buildings) {
      if (!isHouse(b.type)) continue;
      const k = idx(b.x, b.y), cT = this.covT[k], cM = this.covM[k];
      const a = cT ? TRANSIT.tram.share * T.tram.q * T.tram.priceF * (cT === 2 ? 1 : 0.35) : 0, m = cM ? TRANSIT.metro.share * T.metro.q * T.metro.priceF * (cM === 2 ? 1 : 0.35) : 0;
      b.tShare = Math.min(0.6, 1 - (1 - a) * (1 - m)); rT += (b.pop || 0) * a; rM += (b.pop || 0) * m;
      const paused = (cT && s.transit.tram.pause) || (cM && s.transit.metro.pause);
      b.fT = cT || cM ? (paused && !b.tShare ? -4 : Math.round(Math.min(7, (cT ? 5 * T.tram.q * Math.min(1, T.tram.priceF + 0.2) * (cT === 2 ? 1 : 0.5) : 0) + (cM ? 7 * T.metro.q * Math.min(1, T.metro.priceF + 0.2) * (cM === 2 ? 1 : 0.5) : 0)))) : yr >= 1980 ? -3 : 0;
    }
    T.tram.riders = rT; T.metro.riders = rM;
    this.recalcTraffic();
    const auras = [], nuis = [];
    for (const o of s.buildings) {
      if (o.st !== 'done' || isHouse(o.type) || o.closed) continue;
      const d = OTHERS[o.type];
      if (d.aura && (o.rd || o.type === 'reservoir')) auras.push([o, d.aura[0], d.aura[1], d.aura[2]]);
      if (d.nuis) nuis.push([o, d.nuis[0], d.nuis[1]]);
    }
    const kgNeed = stairs >= 10, schNeed = stairs >= 20, hNeed = stairs >= 15, kid = yr < 1995 ? 1 : 0.5;   // 1995 körül elfogynak a gyerekek
    const kgCov = kgNeed ? Math.min(1, city.kg / (stairs * kid)) : 1, schCov = schNeed ? Math.min(1, city.school / (stairs * kid)) : 1, hCov = stairs ? Math.min(1, city.health / stairs) : 0;
    for (const o of s.buildings) if (o.gshop === 1 && o.st === 'done') auras.push([o, 'shop', 3, 6]);
    const fx = s.fx, day = s.day, eP = energyPrice(yr), eK = yr < ERA.power ? 0 : Math.min(10, (yr - ERA.power) * 0.3), yIdx = yr - START_YEAR + 1;
    const HL = s.lvl.health, CL = s.lvl.culture;      // a csúszkák hatása fokozatosan érik be
    const festB = s.fest.on && s.fest.id ? this.byId.get(s.fest.id) : null;
    this.cov = { kg: kgCov, school: schCov, health: hCov };
    const guard = 0.8 * B.guard / 100, policeP = city.police ? B.police / 100 : 0;
    let look = 0;
    for (const b of s.buildings) {
      if (!isHouse(b.type)) continue;
      const { w, h } = this.size(b.type, b.rot), f = {};
      const age = b.born == null ? 0 : (s.day - b.born) / DAYS_YEAR;
      const dh = HOUSES[b.type], mAge = (s.day - Math.max(b.born || 0, b.maint || 0)) / DAYS_YEAR, rFrac = bits(b.reno) / dh.stairs, sFrac = bits(b.solar) / dh.stairs;
      b.old = b.born != null && mAge > ERA.maintAge;
      f.cond = Math.round(clamp(6 - Math.max(0, mAge - 10) * 0.35 - (b.old ? 3 : 0), -14, 6) + (b.ins ? 2 : 0) + 6 * rFrac + (!dh.lift && !b.lift && yr >= ERA.elderly ? -6 : b.lift ? 1 : 0) - (b.ad ? 1 : 0));
      b.eF = (b.ins ? 0.85 : 1) * (1 - 0.4 * rFrac) * (1 - 0.45 * sFrac) * (city.heat && b.wt ? 0.8 : 1);      // energiafogyasztás az eredetihez képest
      f.energy = eK ? Math.round((0.62 - b.eF) * eK) : 0;
      const burstNear = s.bursts.some(u => u.x >= b.x - 5 && u.x < b.x + w + 5 && u.y >= b.y - 5 && u.y < b.y + h + 5);
      f.water = !b.wt ? -30 : Math.round(-(1 - this.water.pressure) * 25 - (this.water.treatOk ? 0 : 8) - (burstNear ? 8 : 0));
      const winter = this.month === 11 || this.month < 2;
      f.road = !b.rd ? -30 : Math.round((s.roadCond - 75) * 0.12 - (b.mud ? 6 : 0) - (b.icy && winter && B.road < 60 ? 10 : 0));
      f.view = Math.round(Math.min(6, this.elev[idx(b.x, b.y)] * 1.7));
      let trees = 0, dens = 0, parkT = 0, dirtT = 0, walkT = 0, bikeT = 0, oldT = 0, quayT = 0;
      for (let y = Math.max(0, b.y - 4); y < Math.min(N, b.y + h + 4); y++) for (let x = Math.max(0, b.x - 4); x < Math.min(N, b.x + w + 4); x++) {
        const k = idx(x, y);
        if (s.dike[k] === 2) quayT++;
        if (s.tree[k]) { trees++; if (yIdx - s.treeYr[k] >= 20) oldT++; }
        if (s.park[k]) parkT++;
        if (s.walk[k] === 1) walkT++; else if (s.walk[k] === 2) bikeT++;
        if (s.lot[k] === 1) dirtT += 1; else if (s.lot[k] === 2) dirtT += 1 / 3;
        const o = this.occ[k];
        if (o && o !== b.id && x >= b.x - 2 && x < b.x + w + 2 && y >= b.y - 2 && y < b.y + h + 2) dens++;
      }
      // szolgáltatások hatósugara: kategóriánként a legjobb számít
      const best = {}, near = { kg: false, school: false, police: false };
      for (const [o, key, v, r] of auras) if (this.dist(b, o) <= r) best[key] = Math.max(best[key] || 0, v);
      for (const o of s.buildings) {
        if (o.st !== 'done' || !o.rd) continue;
        if ((o.type === 'kg' || o.type === 'school') && this.dist(b, o) <= 15) near[o.type] = true;
        if (o.type === 'police' && this.dist(b, o) <= 18) near.police = true;
      }
      let nz = 0; for (const [o, v, r] of nuis) { const dd = this.dist(b, o); if (dd <= r) nz = Math.max(nz, v * (1 - dd / (r + 1))); }
      f.shop = best.shop || -4;
      f.edu = (kgNeed ? (near.kg ? Math.round(3 * kgCov - 4 * (1 - kgCov)) : -4) : 0) + (schNeed ? (near.school ? Math.round(3 * schCov - 4 * (1 - schCov)) : -4) : 0);
      f.health = Math.round((hNeed ? 4 * hCov - 5 * (1 - hCov) : 2 * hCov) + (HL < 35 ? -8 : HL < 60 ? -(60 - HL) / 25 * 4 : (HL - 60) / 40 * 3));
      f.cult = Math.round((best.cult || 0) + (best.fire || 0) + (CL - 60) / 40 * (CL < 60 ? 6 : 4));
      f.green = Math.round(Math.min(14, Math.min(8, trees * 0.6 + parkT * 0.9) + (best.play || 0) + (best.fountain || 0) + (best.dog || 0) + (best.foci || 0) + (best.hall || 0) + (best.fun || 0)) - 3);
      b.farSchool = (kgNeed && !near.kg) || (schNeed && !near.school); b.bike = bikeT >= 3;
      const cg = b.att >= 0 ? this.congUp[b.att] : 0; b.jam = cg;
      f.jam = cg < 0.7 ? (cg < 0.3 && b.cars > 3 ? 1 : 0) : -Math.round(Math.min(12, (cg - 0.7) * 12));
      f.transit = b.fT || 0;
      f.walk = (walkT >= 3 ? 2 : 0) + (bikeT >= 3 ? 1 : 0);
      f.park = b.cars > 3 ? -Math.round(12 * b.unparked / b.cars + 0.8 * b.parkFee) : 0;
      f.clean = Math.round((s.clean - 75) * 0.25 - Math.min(6, dirtT * 0.5) - b.parkDirt * 3 - nz);
      b.safeL = clamp(s.safety + (near.police ? 6 * policeP : city.police ? -3 : 0) + Math.min(6, (best.cult || 0)), 0, 100);
      f.safe = Math.round((b.safeL - 70) * 0.3);
      f.dens = -Math.round(Math.min(12, Math.max(0, dens - 6) * 0.8)) - (yr >= 1990 && dens > 10 ? 2 : 0);
      b.heat = yr >= ERA.heat ? (oldT >= 6 ? 2 : oldT <= 1 ? -3 : 0) : 0; b.oldT = oldT;
      f.green += b.heat + Math.min(3, Math.round(quayT * 0.4));
      f.event = (fx.bankUntil > day ? 5 : 0) + (fx.eclipseUntil > day ? 2 : 0) + (s.fest.on ? (festB && this.dist(b, festB) <= 20 ? 3 : 2) : 0) - (fx.nbUntil > day ? 2 : 0) - (b.flood > day ? 10 : 0) + (b.fxT > day ? 2 : 0);
      b.f = f;
      let sat = BASE_SAT; for (const k of FACTORS) sat += f[k] || 0;
      b.sat = clamp(sat, 0, 100);
      // látható állapot: 2 virágos, 1 semleges, 0 elhanyagolt; +4 betört ablakok, +8 graffiti
      const d = HOUSES[b.type], old = b.born != null && s.day - b.born > 2 * DAYS_YEAR;
      const lk = (yr >= 1996 ? 32 : 0) + (yr >= 1983 ? 16 : 0) + (b.reno || 0) * 64 + (b.solar || 0) * 256 + (b.gshop ? 1024 * b.gshop : 0) + (b.ad ? 4096 : 0) + (b.st !== 'done' ? 1 : b.sat >= 68 && b.pop > 0 ? 2 : b.sat < 40 && old ? 0 : 1) + (old && b.pop < 5 * d.stairs ? 4 : 0) + (b.st === 'done' && old && (b.safeL < 42 || (policeP + guard < 0.15 && stairs > 10)) ? 8 : 0);
      if (lk !== b.look) { b.look = lk; look++; }
    }
    if (look) this.rev.look++;
  }
  refresh() { if (this.netDirty) this.recalcNets(); this.recalcSat(); }

  // ---- egy nap ----
  applyPending() {
    const s = this.s;
    if (s.pend.length) {
      const yr = clamp(this.year - START_YEAR + 1, 1, 255);
      for (const p of s.pend) {
        const k = p.k === 'dBld' ? 0 : idx(p.x, p.y);
        if (p.k === 'road') { if (!this.occ[k]) { s.road[k] = Math.max(s.road[k], p.v); if (s.walk[k]) { s.walk[k] = 0; this.rev.rails++; } if (s.tree[k]) { s.tree[k] = 0; this.rev.trees++; } if (s.lot[k] || s.park[k]) { s.lot[k] = s.park[k] = 0; this.rev.lots++; } this.rev.roads++; } }
        else if (p.k === 'pipe') { s.pipe[k] = 1; s.pipeYr[k] = yr; this.rev.pipes++; }
        else if (p.k === 'tree') { if (!s.road[k] && !this.occ[k]) { s.tree[k] = p.v; s.treeYr[k] = yr; this.rev.trees++; } }
        else if (p.k === 'park') { if (!s.road[k] && !this.occ[k]) { s.park[k] = 1; this.rev.lots++; } }
        else if (p.k === 'lot') { if (!s.road[k] && !this.occ[k]) { s.lot[k] = p.v; if (s.tree[k]) { s.tree[k] = 0; this.rev.trees++; } this.rev.lots++; } }
        else if (p.k === 'rail') { if (!this.occ[k]) { if (s.walk[k] === 3) s.flags.resvUsed = 1; s.rail[k] = 1; s.tree[k] = s.lot[k] = s.park[k] = s.walk[k] = 0; this.rev.trees++; this.rev.lots++; this.rev.rails++; } }
        else if (p.k === 'metro') { s.metro[k] = 1; this.rev.rails++; }
        else if (p.k === 'walk') { if (!s.road[k] && !this.occ[k] && !s.rail[k]) { s.walk[k] = p.v; if (s.tree[k]) { s.tree[k] = 0; this.rev.trees++; } if (s.park[k]) { s.park[k] = 0; this.rev.lots++; } this.rev.rails++; } }
        else if (p.k === 'stop') { if (s.rail[k]) { s.stop[k] = p.v; this.rev.rails++; } }
        else if (p.k === 'light') { if (s.road[k]) { s.junc.push({ t: 'light', x: p.x, y: p.y, r: 0, until: s.day + DAYS_MONTH }); this.rev.junc++; } }
        else if (p.k === 'rb') {
          const r = p.v; let ok = true, had = false;
          for (let y = p.y - r; y <= p.y + r; y++) for (let x = p.x - r; x <= p.x + r; x++) { if (this.occ[idx(x, y)]) ok = false; if (s.road[idx(x, y)]) had = true; }
          if (ok) {
            for (let y = p.y - r; y <= p.y + r; y++) for (let x = p.x - r; x <= p.x + r; x++) { const q = idx(x, y); s.road[q] = Math.max(s.road[q], r === 2 ? 2 : 1); s.tree[q] = s.lot[q] = s.park[q] = s.walk[q] = 0; }
            s.junc = s.junc.filter(j => !(j.t === 'light' && Math.abs(j.x - p.x) <= r && Math.abs(j.y - p.y) <= r));
            s.junc.push({ t: 'rb', x: p.x, y: p.y, r, until: had ? s.day + 8 * DAYS_MONTH : s.day });
            this.rev.roads++; this.rev.trees++; this.rev.lots++; this.rev.junc++; this.rev.rails++;
          } else s.money += r === 1 ? PRICE.rb3 : PRICE.rb5;
        }
        else if (p.k === 'dRail') { s.rail[k] = 0; s.stop[k] = 0; this.rev.rails++; }
        else if (p.k === 'dStop') { s.stop[k] = 0; this.rev.rails++; }
        else if (p.k === 'dMetro') { s.metro[k] = 0; this.rev.rails++; }
        else if (p.k === 'dWalk') { s.walk[k] = 0; this.rev.rails++; }
        else if (p.k === 'dLight') { s.junc = s.junc.filter(j => !(j.t === 'light' && j.x === p.x && j.y === p.y)); this.rev.junc++; }
        else if (p.k === 'dRb') {
          s.junc = s.junc.filter(j => !(j.t === 'rb' && j.x === p.x && j.y === p.y));
          for (let y = p.y - p.r; y <= p.y + p.r; y++) for (let x = p.x - p.r; x <= p.x + p.r; x++) if (!(y === ENTRY.roadY && x < ENTRY.len)) s.road[idx(x, y)] = 0;
          this.rev.roads++; this.rev.junc++;
        }
        else if (p.k === 'dRoad') { s.road[k] = 0; s.signs = s.signs.filter(g => !(g.x === p.x && g.y === p.y)); this.rev.roads++; }
        else if (p.k === 'dPipe') { s.pipe[k] = 0; s.pipeYr[k] = 0; s.bursts = s.bursts.filter(u => !(u.x === p.x && u.y === p.y)); this.rev.pipes++; this.rev.bursts++; }
        else if (p.k === 'blast') { if (s.terr[k] === ROCK) { s.terr[k] = 0; this.terrDirty = true; } }
        else if (p.k === 'dike') { if (!s.road[k] && !this.occ[k]) { s.dike[k] = p.v; s.tree[k] = 0; this.rev.trees++; this.terrDirty = true; } }
        else if (p.k === 'dDike') { s.dike[k] = 0; this.terrDirty = true; }
        else if (p.k === 'dTree') { s.tree[k] = 0; this.rev.trees++; }
        else if (p.k === 'dLot') { s.lot[k] = 0; this.rev.lots++; }
        else if (p.k === 'dPark') { s.park[k] = 0; this.rev.lots++; }
        else if (p.k === 'dBld') { const b = this.byId.get(p.id); if (b) this.removeBuilding(b); }
      }
      s.pend = []; this.rev.pend++; this.netDirty = true;
      if (this.terrDirty) { this.terrDirty = false; this.recalcTerrain(); }
    }
    for (const b of s.buildings) if (b.st === 'plan') { b.st = 'build'; this.rev.bld++; }
    this.actions.length = 0;
  }

  step() {
    const s = this.s;
    if (s.over || (s.result && !s.free)) return;
    this.applyPending();
    if (s.block && s.block.until <= s.day) { s.block = null; this.netDirty = true; this.rev.terr++; }
    if (s.todo.length) { const due = s.todo.filter(t => t.day <= s.day); if (due.length) { s.todo = s.todo.filter(t => t.day > s.day); for (const t of due) { const b = this.byId.get(t.id); if (b) { b[t.k] = (b[t.k] || 0) | t.bit; if (t.k === 'reno') this.pastel(b, t.bit); } } this.recalcSat(); } }
    for (const b of s.buildings) {
      if (b.st !== 'build') continue;
      b.prog++;
      if (b.prog >= defOf(b.type).months * DAYS_MONTH) {
        b.st = 'done'; b.born = s.day; this.netDirty = true; this.rev.bld++;
        if (isHouse(b.type) && this.year <= PRICE.subsidyUntil) { const sub = b.cost * PRICE.subsidy; s.money += sub; s.ledger.subsidy = (s.ledger.subsidy || 0) + sub; this.events.push({ t: 'subsidy', id: b.id, amount: sub }); }
        this.events.push({ t: 'done', id: b.id });
      }
    }
    for (const j of s.junc) if (j.until === s.day) { this.netDirty = true; this.rev.junc++; }
    if (this.netDirty) { this.recalcNets(); this.recalcSat(); }
    else if (s.day % 5 === 0) this.recalcSat();

    // beköltözés és elköltözés
    for (const b of s.buildings) {
      if (b.st !== 'done' || !isHouse(b.type)) continue;
      const d = HOUSES[b.type], cap = d.cap * d.stairs, ok = b.rd && b.wt;
      if (ok && b.sat >= 32 && s.demand > 0 && b.pop < cap) {
        const m = Math.min(cap - b.pop, s.demand, Math.ceil(cap / 30));
        b.pop += m; s.demand -= m;
      } else if ((!ok || b.sat < 26) && b.pop > 0) {
        b.pop -= Math.min(b.pop, Math.max(1, Math.round(b.pop * 0.006)));
      }
    }

    s.day++;
    if (s.day % DAYS_MONTH === 0) this.monthEnd();
    if (s.day % DAYS_YEAR === 0) { this.events.push({ t: 'year', year: this.year }); this.yearStart(); }
  }

  jobRatio() { const p = this.pop; return p ? Math.min(1, this.city.jobs / (p * 0.12)) : 0; }
  pastel(b, bit) { b.pcol ||= []; for (let i = 0; i < 2; i++) if (bit & (1 << i)) b.pcol[i] = Math.floor(Math.random() * PASTEL.length); this.rev.look++; }
  // ---- házankénti lehetőségek: felújítás, napelem, karbantartás, lift, privatizáció, reklám, garázsbolt ----
  houseOptions(b) {
    if (!isHouse(b.type)) return [];
    const d = HOUSES[b.type], yr = this.year, s = this.s, total = d.price * d.stairs, own = b.priv ? 1 - ERA.privOwn : 1, o = [];
    if (b.st !== 'done') return o;
    const pendBits = k => s.todo.filter(t => t.id === b.id && t.k === k).reduce((a, t) => a | t.bit, 0);
    if (s.flags.reco) for (let i = 0; i < d.stairs; i++) {
      const bit = 1 << i, wait = pendBits('reno') & bit, waitS = pendBits('solar') & bit;
      if (!((b.reno || 0) & bit)) o.push({ k: 'reno', bit, i, cost: d.price * ERA.renoK * (1 - ERA.renoState) * own, wait });
      else if (!((b.solar || 0) & bit)) o.push({ k: 'solar', bit, i, cost: d.price * ERA.solarK * own, wait: waitS });
    }
    if (b.old) o.push({ k: 'maint', cost: total * ERA.maintK * own });
    if (!d.lift && !b.lift && s.flags.lift) o.push({ k: 'lift', cost: total * ERA.liftK * own });
    if (d.garage && yr >= ERA.garageShop && !b.gshop) o.push({ k: 'gshop', cost: ERA.gshop });
    if (yr >= ERA.ads) o.push({ k: 'ad', cost: 0, on: !!b.ad });
    if (yr >= ERA.privat && !b.priv) o.push({ k: 'priv', cost: -total * ERA.privK });
    return o;
  }
  houseAction(b, k, bit) {
    const op = this.houseOptions(b).find(o => o.k === k && (bit == null || o.bit === bit)), s = this.s;
    if (!op || op.wait) return 'no';
    if (op.cost > 0 && s.money < op.cost) return 'money';
    if (k === 'gshop') {                 // a ház előtti parkolónak két autóval többet kell fogadnia
      const { w, h } = this.size(b.type, b.rot);
      const free = this.lots.some(l => l.cap - l.used >= 2 && Math.max(0, b.x - l.x1 - 1, l.x0 - (b.x + w)) + Math.max(0, b.y - l.y1 - 1, l.y0 - (b.y + h)) <= ECON.lotRadius);
      if (!free) return 'nopark';
      b.gshop = 1; this.netDirty = true;
    }
    s.money -= op.cost;
    if (k === 'reno' || k === 'solar') { if (b.priv) s.todo.push({ day: s.day + DAYS_YEAR, id: b.id, k, bit }); else { b[k] = (b[k] || 0) | bit; if (k === 'reno') this.pastel(b, bit); } }
    else if (k === 'maint') b.maint = s.day;
    else if (k === 'lift') b.lift = 1;
    else if (k === 'ad') b.ad = b.ad ? 0 : 1;
    else if (k === 'priv') b.priv = 1;
    this.rev.look++; this.refresh();
    return 'ok';
  }
  // 1995 után a félüres óvoda és iskola átalakítható
  convertCost(b) { const to = b.type === 'kg' ? 'elder' : b.type === 'school' ? 'culture' : null; return to && this.year >= 1995 && b.st === 'done' ? { to, cost: OTHERS[to].price * 0.25 } : null; }
  convert(b) { const c = this.convertCost(b); if (!c || this.s.money < c.cost) return false; this.s.money -= c.cost; b.type = c.to; b.cost = OTHERS[c.to].price; b.conv = (b.conv || 0) + 1; this.netDirty = true; this.rev.bld++; this.refresh(); return true; }
  pipeRenewCost() { return (this.oldPipes || 0) * PRICE.pipe * 0.5; }
  renewPipes() { const c = this.pipeRenewCost(), s = this.s; if (!c || s.money < c) return false; s.money -= c; const yNow = this.year - START_YEAR + 1; for (let k = 0; k < N * N; k++) if (s.pipe[k] && yNow - s.pipeYr[k] > 30) s.pipeYr[k] = yNow; this.oldPipes = 0; return true; }
  setFest(id) { this.s.fest = { on: true, id }; this.recalcSat(); }
  // ---- küldetések ----
  missionCost(key) { return key === 'reklam' ? OTHERS.plaza.price / 4 : key === 'solar' ? 5 : key === 'crisis08' ? 5 * 60 : 0; }
  mission(key, yes) {
    const s = this.s, c = this.missionCost(key);
    if (yes && s.money < c) return false;
    if (yes) s.money -= c;
    if (key === 'reklam' && yes) s.fx.adUntil = s.day + 2 * DAYS_YEAR;
    else if (key === 'beer' && yes) { const b = s.buildings.find(x => x.type === 'culture' && x.st === 'done') || s.buildings.find(x => x.type === 'funpark' && x.st === 'done'); s.fest = { on: true, id: b ? b.id : null }; }
    else if (key === 'solar' && yes) s.fx.eclipseUntil = s.day + DAYS_YEAR;
    else if (key === 'crisis08') { if (yes) s.fx.bankUntil = s.day + 5 * DAYS_YEAR; else s.fx.leaveUntil = s.day + 2 * DAYS_YEAR; }
    this.recalcSat(); return true;
  }
  yearStart() {
    const s = this.s, yr = this.year, F = s.flags, pop = this.pop;
    const once = (flag, y, key) => { if (yr >= y && !F[flag]) { F[flag] = 1; if (yr === y && pop > 0) this.events.push({ t: 'popup', key }); } };
    once('m92', 1992, 'reklam'); once('m96', 1996, 'beer'); once('m99', 1999, 'solar'); once('reco', 2001, 'reco'); once('lift', 2003, 'lift'); once('m08', 2008, 'crisis08');
    if (yr === 1990 && !F.e90) { F.e90 = 1; this.events.push({ t: 'era', n: 3 }); }
    if (yr >= ERA.neighbors && !s.noNb) this.spawnNeighbors();
    if (!s.noCrisis && pop > 0) {
      if (this.hasWater) { s.fl ||= { y: yr + 4 + Math.floor(Math.random() * 4) }; if (yr === s.fl.y - 1) this.events.push({ t: 'floodWarn' }); }
      if (s.map === 'valley') { s.rf ||= { y: yr + 5 + Math.floor(Math.random() * 5) }; if (yr === s.rf.y - 1) this.events.push({ t: 'rockWarn' }); }
    }
    if (yr === END_YEAR + 1 && !s.result) { s.result = this.evaluate(); this.events.push({ t: 'end' }); }
  }
  // szomszédok: a telep híre szerint kertes házak vagy viskók jelennek meg az utak közelében
  spawnNeighbors() {
    const s = this.s, sat = this.avgSat, type = sat >= 62 ? 'nbA' : sat >= 44 ? 'nbB' : 'nbC';
    if (this.city.nb[0] + this.city.nb[1] + this.city.nb[2] >= Math.min(36, Math.floor(this.pop / 120)) || this.year % 2) return;
    const freeT = (x, y) => inMap(x, y) && x > 1 && y > 1 && x < N - 2 && y < N - 2 && !this.occ[idx(x, y)] && !s.road[idx(x, y)] && !s.rail[idx(x, y)] && !s.lot[idx(x, y)] && !s.park[idx(x, y)] && !s.walk[idx(x, y)] && !s.terr[idx(x, y)] && !s.dike[idx(x, y)] && this.slope[idx(x, y)] < 0.3;
    for (let tries = 0, made = 0; tries < 60 && made < 1; tries++) {
      const x0 = 2 + Math.floor(Math.random() * (N - 6)), y0 = 2 + Math.floor(Math.random() * (N - 6)); let roadNear = false, houseNear = false;
      for (let y = y0 - 6; y <= y0 + 7 && !houseNear; y++) for (let x = x0 - 6; x <= x0 + 7; x++) { if (!inMap(x, y)) continue; const o = this.byId.get(this.occ[idx(x, y)]); if (o && !defOf(o.type).auto) { houseNear = true; break; } if (this.roadNet[idx(x, y)] && Math.abs(x - x0) <= 2 && Math.abs(y - y0) <= 2) roadNear = true; }
      if (!roadNear || houseNear) continue;
      const n = 3 + Math.floor(Math.random() * 3); let put = 0;
      for (let i = 0; i < 6 && put < n; i++) { const x = x0 + (i % 3) * 1, y = y0 + Math.floor(i / 3) * 2; if (!freeT(x, y)) continue;
        const b = { id: s.nextId++, type, x, y, rot: Math.floor(Math.random() * 4), st: 'done', prog: 0, pop: 0, sat: 60, cost: 20, col: Math.floor(Math.random() * 8), f: {}, born: s.day };
        s.buildings.push(b); this.byId.set(b.id, b); this.mark(b, b.id); if (s.tree[idx(x, y)]) { s.tree[idx(x, y)] = 0; this.rev.trees++; } put++; }
      if (put) { made++; if (type === 'nbC' && freeT(x0, y0 + 1)) { s.lot[idx(x0, y0 + 1)] = 1; this.rev.lots++; } this.rev.bld++; this.netDirty = true; this.events.push({ t: 'nb', type, x: x0, y: y0 }); }
    }
  }
  // ---- a 2030-as értékelés ----
  evaluate() {
    const s = this.s, hs = s.buildings.filter(b => isHouse(b.type) && b.st === 'done'), pop = this.pop, c = this.cov || { kg: 0, school: 0, health: 0 };
    const capAll = hs.reduce((a, b) => a + HOUSES[b.type].cap * HOUSES[b.type].stairs, 0), stairs = hs.reduce((a, b) => a + HOUSES[b.type].stairs, 0) || 1;
    const avg = fn => hs.length ? hs.reduce((a, b) => a + fn(b), 0) / hs.length : 0, share = fn => hs.length ? hs.filter(fn).length / hs.length : 0;
    const P = { sat: clamp((this.avgSat - 36) / 44, 0, 1) * 30 * (pop ? 1 : 0), safe: s.safety / 100 * 20, occ: capAll ? Math.min(1, pop / capAll) * 15 : 0,
      jobs: pop ? 10 * this.jobRatio() + 10 * (c.kg + c.school + c.health + share(b => b.f.shop > 0) + share(b => b.fT > 0)) / 5 : 0, cond: hs.length ? clamp((avg(b => b.f.cond) + 7) / 19, 0, 1) * 15 : 0 };
    for (const k in P) P[k] = Math.round(P[k] * 10) / 10;
    const total = Math.round(P.sat + P.safe + P.occ + P.jobs + P.cond);
    const kind = total >= 70 && P.jobs >= 12 ? 'win' : total < 40 || P.safe < 5 ? 'ghetto' : 'sleep';
    // a legtöbbet számító döntések
    const years = hs.map(b => (b.born || 0) / DAYS_YEAR), ym = years.reduce((a, b) => a + b, 0) / (years.length || 1), sd = Math.sqrt(years.reduce((a, b) => a + (b - ym) ** 2, 0) / (years.length || 1));
    const liftless = hs.filter(b => !HOUSES[b.type].lift && !b.lift).reduce((a, b) => a + HOUSES[b.type].stairs, 0) / stairs, closedG = hs.filter(b => b.gshop === 2).length;
    const D = [['dense', avg(b => b.f.dens) * 1.5], ['ins', (share(b => b.ins) - 0.5) * 8], ['lift', -liftless * 10], ['sameAge', hs.length >= 10 && sd < 5 ? -6 : 0], ['trees', (share(b => b.oldT >= 6) - 0.3) * 8],
      ['resv', s.flags.resvUsed && this.tr.tram.active ? 5 : 0], ['community', this.city.safeBonus ? Math.min(8, this.city.safeBonus * 0.5) : -5], ['plaza', this.city.plazas.length ? (closedG ? -4 : 4) : 0],
      ['transit', avg(b => b.fT || 0) * 1.2], ['parking', avg(b => b.f.park) * 1.5], ['reno', (avg(b => bits(b.reno) / HOUSES[b.type].stairs) - 0.4) * 10], ['jam', avg(b => b.f.jam) * 1.2]];
    const top = D.filter(d => Math.abs(d[1]) >= 1).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 3).map(d => ({ key: d[0], good: d[1] > 0 }));
    return { P, total, kind, top, pop, year: this.year };
  }
  doFlood() {
    const s = this.s; let n = 0, cost = 0, roads = 0;
    for (const b of s.buildings) {
      if (b.st !== 'done' || defOf(b.type).auto) continue;
      const { w, h } = this.size(b.type, b.rot); let hit = false;
      for (let j = 0; j < h && !hit; j++) for (let i = 0; i < w; i++) if (this.risk[idx(b.x + i, b.y + j)]) { hit = true; break; }
      if (hit) { n++; cost += b.cost * 0.06; b.flood = s.day + DAYS_YEAR; }
    }
    for (let k = 0; k < N * N; k++) if (this.risk[k] && s.road[k] && !s.terr[k]) roads++;
    cost += roads * 0.5; s.money -= cost; s.roadCond = Math.max(0, s.roadCond - Math.min(25, roads * 0.6));
    s.fx.floodUntil = s.day + 45; this.rev.terr++;
    this.events.push({ t: 'flood', n, roads, cost });
    s.fl = { y: this.year + 5 + Math.floor(Math.random() * 6) };
    this.recalcSat();
  }
  doRockfall() {
    const s = this.s, c = [];
    for (let y = 1; y < N - 1; y++) for (let x = ENTRY.len; x < N - 1; x++) { const k = idx(x, y); if (s.road[k] && !s.terr[k] && (s.terr[k - 1] === ROCK || s.terr[k + 1] === ROCK || s.terr[k - N] === ROCK || s.terr[k + N] === ROCK)) c.push(k); }
    s.rf = { y: this.year + 6 + Math.floor(Math.random() * 6) };
    if (!c.length) return;
    const k = c[Math.floor(Math.random() * c.length)];
    s.block = { x: k % N, y: (k / N) | 0, until: s.day + 4 * DAYS_MONTH }; this.netDirty = true; this.rev.terr++;
    this.events.push({ t: 'rock', x: s.block.x, y: s.block.y });
  }
  monthEnd() {
    const s = this.s, B = s.budget, city = this.city, pop = this.pop, stairs = this.water.stairs;
    const L = { rent: 0, tax: 0, parking: 0, subsidy: s.ledger.subsidy || 0, road: 0, pipe: 0, trash: 0, culture: 0, health: 0, police: 0, guard: 0, upkeep: 0, interest: 0, tickets: 0, transit: 0, ads: 0, energy: 0, fest: 0, net: 0 };
    const taxK = B.tax / 30, crowd = Math.min(1, pop / 400 + 0.15), yr = this.year, mo = this.month;
    const jr = this.jobRatio(), jobK = 0.92 + 0.08 * jr, adK = (s.fx.adUntil > s.day && s.safety >= 60 ? 1.3 : 1) * (1 + 0.02 * Math.min(10, city.nb[0])), ecl = s.fx.eclipseUntil > s.day ? 1.5 : 1;
    let eDemand = 0;
    for (const b of s.buildings) {
      if (b.st !== 'done') continue;
      if (isHouse(b.type)) {
        L.rent += b.pop * ECON.rent * HOUSES[b.type].rent * (0.55 + 0.45 * b.sat / 100) * (b.priv ? 0.25 : 1) * jobK;
        if (b.ad) L.ads += ERA.adInc;
        eDemand += b.pop * (b.eF || 1);
        if (b.gshop) {                 // garázsbolt: a legsérülékenyebb a magas adóra, a rossz közbiztonságra és a közeli plázára
          const plaza = city.plazas.some(p => this.dist(b, p) <= 12);
          if (b.gshop === 1 && (plaza ? Math.random() < 0.5 : (B.tax > 50 || s.safety < 45) && Math.random() < 0.08)) { b.gshop = 2; this.rev.look++; this.netDirty = true; this.events.push({ t: 'closed', id: b.id, g: 1 }); }
          else if (b.gshop === 2 && !plaza && B.tax <= 45 && s.safety >= 50 && Math.random() < 0.1) { b.gshop = 1; this.rev.look++; this.netDirty = true; }
          if (b.gshop === 1) L.tax += 0.3 * crowd * taxK * adK;
        }
        continue;
      }
      const d = OTHERS[b.type];
      if (d.auto) continue;
      if (d.up) L.upkeep += d.up;
      if (d.tax && b.rd && !b.closed) {
        let k = 1;
        if (b.type === 'souvenir') { let p = 0; const r = 4; for (let y = Math.max(0, b.y - r); y <= Math.min(N - 1, b.y + r); y++) for (let x = Math.max(0, b.x - r); x <= Math.min(N - 1, b.x + r); x++) if (s.park[idx(x, y)] || s.dike[idx(x, y)] === 2) p++; k = (0.6 + Math.min(1.4, p * 0.12)) * ecl; }
        L.tax += d.tax * crowd * taxK * k * adK * (0.6 + 0.4 * s.safety / 100);
      }
      // a magas kereskedelmi adó csődbe viszi a kisebb boltokat; csak a teljes rendőri és polgárőri támogatás fékezi
      if (d.shopK) {
        if (!b.closed && B.tax > 60 && Math.random() < (B.tax - 60) / 40 * 0.06 * (B.police >= 100 && B.guard >= 100 && city.police ? 0.5 : 1)) { b.closed = s.day; this.netDirty = true; this.rev.look++; this.events.push({ t: 'closed', id: b.id }); }
        else if (b.closed && B.tax <= 50 && s.day - b.closed > 6 * DAYS_MONTH) { b.closed = 0; this.netDirty = true; this.rev.look++; }
      }
    }
    let walkN = 0;
    for (let k = 0; k < N * N; k++) {
      if (s.road[k]) L.road += s.road[k] === 2 ? ECON.road4 : ECON.road;
      if (s.pipe[k]) L.pipe += ECON.pipe;
      if (s.lot[k] > 1) L.upkeep += ECON.lot;
      if (s.park[k]) L.upkeep += ECON.park;
      if (s.walk[k]) walkN++;
    }
    L.road *= B.road / 60; L.pipe = (L.pipe + pop * ECON.water) * B.pipe / 60;
    L.trash = pop * ECON.trash * B.trash / 60; L.culture = pop * ECON.culture * B.culture / 60; L.health = pop * ECON.health * B.health / 60;
    L.police = city.police ? (city.police * ECON.policeBase + pop * ECON.police) * B.police / 60 : 0;
    L.guard = pop * ECON.guard * B.guard / 100 + (B.guard > 0 ? 0.3 : 0);
    if (this.year >= 1990) for (const l of this.lots) L.parking += l.used * l.fee * 0.002;
    L.interest = s.debt * ECON.interest / 12;
    L.upkeep += walkN * 0.002 + s.junc.length * 0.05;
    for (const m of ['tram', 'metro']) {
      const T = this.tr[m], c = s.transit[m]; c.last = { riders: 0, inc: 0, cost: 0 };
      if (!T.active || c.pause) continue;
      const inc = T.riders * 8 * c.price / UNIT_FT, cost = ((1.5 + T.tiles * 0.03 + T.stops * 0.1) * (this.transitHours(m) / 18) * Math.pow(10 / c.head, 0.6) + (c.stopClean + c.vehClean) / 100 * 0.4) * TRANSIT[m].k;
      L.tickets += inc; L.transit += cost; c.last = { riders: Math.round(T.riders), inc, cost };
    }
    // áram 1995-től: a városi áram évről évre drágul, a saját erőmű csökkenti, a többletet el lehet adni
    const eP = energyPrice(yr);
    if (eP) { const net = eDemand - city.power; L.energy = net > 0 ? net * eP : net * eP * 0.5; }
    if (s.fest.on && mo === 7) { L.fest = 8 + pop / 250; this.events.push({ t: 'fest', a: L.fest }); }
    if (s.fx.leaveUntil > s.day) for (const b of s.buildings) if (b.pop > 0 && isHouse(b.type)) b.pop -= Math.min(b.pop, Math.ceil(b.pop * 0.08 / 24));
    const income = L.rent + L.tax + L.parking + L.tickets + L.ads + L.fest;
    L.net = income - L.energy - L.transit - L.road - L.pipe - L.trash - L.culture - L.health - L.police - L.guard - L.upkeep - L.interest;
    s.money += L.net;
    s.inc12.push(income + L.subsidy); if (s.inc12.length > 12) s.inc12.shift();
    s.ledger = { ...L, subsidyShown: L.subsidy, subsidy: 0 };

    // utak állapota, tisztaság, közbiztonság lassan követi a ráfordítást
    s.lvl.health = toward(s.lvl.health, B.health, 4); s.lvl.culture = toward(s.lvl.culture, B.culture, 4);
    s.roadCond = toward(s.roadCond, Math.min(100, B.road * 1.45), 3);
    if (!s.noCrisis) { if (s.fl && yr === s.fl.y && mo === 3) this.doFlood(); if (s.rf && yr === s.rf.y && mo === 5) this.doRockfall(); }
    if (s.fx.floodUntil && s.fx.floodUntil <= s.day) { s.fx.floodUntil = 0; this.rev.terr++; }
    if (this.icy.some(v => v) && B.road < 60 && mo === 11 && this.s.buildings.some(b => b.icy && b.pop > 0)) this.events.push({ t: 'icy' });
    const crisis = yr >= 1990 && yr <= 2000 && !s.noCrisis;
    const wasteNeed = stairs > 10 ? (yr >= 1990 ? Math.ceil(stairs / 40) : 1) : 0, wasteMiss = city.waste < wasteNeed;
    if (pop < 100) { s.clean = toward(s.clean, 90, 4); s.safety = toward(s.safety, 70, 1.5); }
    else s.clean = toward(s.clean, clamp(Math.min(100, B.trash * 1.45) - (wasteMiss ? (city.waste ? 15 : 30) : 0) - city.mud * 4 + (city.police && B.police >= 60 ? 5 : 0), 0, 100), 4);
    city.safeBonus += Math.min(4, walkN / 30);
    const power = Math.min(1, (city.police ? B.police / 100 : 0) + 0.8 * B.guard / 100);
    const target = stairs <= 10 && !city.police ? 70 : clamp(22 + 60 * power + 14 * (1 - Math.exp(-city.safeBonus / 10)) + (B.culture - 60) * 0.08 - (crisis ? Math.max(0, 10 - city.safeBonus * 0.5) : 0), 0, 100);
    if (pop >= 100) s.safety = toward(s.safety, target, 1.5);

    // egészségügyi krízis: tartósan alacsony ráfordításnál a lakók elköltöznek
    if (B.health < 20 && pop > 0) for (const b of s.buildings) if (b.pop > 0) b.pop -= Math.ceil(b.pop * 0.01);

    // csőtörések
    const pipes = [], old = [], yNow = this.year - START_YEAR + 1;
    for (let k = 0; k < N * N; k++) if (this.pipeNet[k] && !(k % N < ENTRY.len && ((k / N) | 0) === ENTRY.pipeY)) { pipes.push(k); if (yNow - s.pipeYr[k] > 30) old.push(k); }
    this.oldPipes = old.length;
    if (s.bursts.length < 3 && pipes.length > 10 && !s.noCrisis) {
      const lack = (100 - B.pipe) / 100 + (yr >= 2016 ? 0.25 : 0);   // 2016-tól szárazabb idő: az öreg csövek gyakrabban törnek
      let from = null;
      if (Math.random() < pipes.length / 100 * 0.06 * lack * lack) from = pipes;
      else if (old.length && Math.random() < old.length / 100 * (0.004 + 0.03 * lack)) from = old;
      if (from) { const k = from[Math.floor(Math.random() * from.length)]; s.bursts.push({ x: k % N, y: (k / N) | 0, day: s.day }); this.rev.bursts++; this.netDirty = true; this.events.push({ t: 'popup', key: 'gejzir', x: k % N, y: (k / N) | 0 }); }
    }

    // figyelmeztetések: fél évig alacsony csúszka, utána leghamarabb 2 év múlva újra
    const alert = (key, cond, months = 6) => {
      if (s.noCrisis) return;
      s.low[key] = cond ? (s.low[key] || 0) + 1 : 0;
      if (s.low[key] >= months && s.day >= (s.cool[key] || 0)) { s.cool[key] = s.day + 2 * DAYS_YEAR; s.low[key] = 0; this.events.push({ t: 'popup', key }); }
    };
    alert('road', B.road < ALERT_LOW.road); alert('trash', B.trash < ALERT_LOW.trash);
    if (pop > 0) { alert('culture', B.culture < ALERT_LOW.culture); alert('health', B.health < ALERT_LOW.health); }
    alert('police', stairs > 10 && (!city.police || B.police < ALERT_LOW.police));
    alert('guard', B.guard === 0 && pop > 0, 120);
    let full = 0; for (const b of s.buildings) if (isHouse(b.type) && b.cars > 3 && b.unparked > 0) full++;
    alert('parking', full >= 3);
    let jamP = 0; for (const b of s.buildings) if (isHouse(b.type) && b.jam > 1) jamP += b.pop || 0;
    s.low.jam = jamP > pop * 0.3 && pop > 0 ? (s.low.jam || 0) + 1 : 0;
    if (s.low.jam >= 4 && s.day >= (s.cool.jam || 0)) { s.cool.jam = s.day + 2 * DAYS_YEAR; s.low.jam = 0; this.events.push({ t: 'jam' }); }
    if (this.year >= 1978 && !s.flags.souv && pop > 0) { s.flags.souv = 1; if (!s.buildings.some(b => b.type === 'souvenir')) this.events.push({ t: 'popup', key: 'souvenir' }); }

    // tartozás: egy évig negatív egyenleg után csőd
    if (s.free) { s.neg = 0; if (s.map === 'plain' && s.money < 5000) s.money = 5000; }
    else s.neg = s.money < 0 ? s.neg + 1 : 0;
    if (s.neg === 1 || s.neg === 6 || s.neg === 10) this.events.push({ t: 'debtWarn', months: s.neg });
    if (s.neg >= 12) { s.over = 'bankrupt'; this.events.push({ t: 'over', why: 'bankrupt' }); }

    // lakásigénylők: a telep híre (átlagos elégedettség) dönti el, mennyien jelentkeznek
    const prestige = clamp((this.avgSat - 35) / 30, 0, 1.6), y = this.year;
    const base = y < 1980 ? 110 : y < 1990 ? 70 : y < 2001 ? 25 : 45;
    s.demand = Math.min(6000, s.demand + Math.round(base * prestige));
    this.events.push({ t: 'month' });
  }
}
