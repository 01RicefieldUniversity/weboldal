// Game rules and state (no rendering here). All state lives in the plain object S so it can be auto-saved.
import { BUILDINGS, GRAPH, ROADS, ENTRIES, LENIN, VILLANY, MARKET, PLAYGROUND, PARK, PARK2, TRAMLINE, nearestRoad, findPath, segRect, inRect } from './mapdata.js';

export const SAVE_KEY = 'bp1956_save_v1';
export const T0 = 11 * 60;              // Nov 1, 11:00
export const BATTLE_T = 3 * 1440 + 240; // Nov 4, 04:00
export const END_T = 4 * 1440 + 60;     // Nov 5, 01:00
export const WAVES = [BATTLE_T, BATTLE_T + 360, BATTLE_T + 720, BATTLE_T + 1080];
export const RES = BUILDINGS.filter(b => b.type === 'res');
export const BY_ID = Object.fromEntries(BUILDINGS.map(b => [b.id, b]));
export const GUNS = {
  d44: { range: 380, reload: 10, dmg: 55, aa: false, splash: 5 },
  aa37: { range: 300, reload: 4, dmg: 16, aa: true, splash: 3 },
  aa85: { range: 430, reload: 12, dmg: 48, aa: true, splash: 5 },
  h122: { range: 480, reload: 18, dmg: 75, aa: false, splash: 12 },
};
export const SMALL = ['k48', 'tt', 'feg', 'gp48', 'sg43'];
const SHOP_IDS = BUILDINGS.filter(b => b.shop === 'kozert' || b.shop === 'pharm').map(b => b.id).concat(['market']);
const TAILORS = BUILDINGS.filter(b => b.shop === 'tailor').map(b => b.id);
const VAS = BUILDINGS.find(b => b.shop === 'vas').id;
const WEAP_SRC = ['brut1', 'gov', 'station', 'cafe1', 'cafe2', 'rest', 'hotel'];
const rnd = (a, b) => a + Math.random() * (b - a), rint = (a, b) => Math.floor(rnd(a, b + 1)), pick = a => a[Math.floor(Math.random() * a.length)];
const dist = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
const dRect = (r, x, z) => Math.hypot(Math.max(r.x0 - x, 0, x - r.x1), Math.max(r.z0 - z, 0, z - r.z1));
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
export const tramPos = s => { let d = s; for (let i = 0; i < TRAMLINE.length - 1; i++) { const a = TRAMLINE[i], b = TRAMLINE[i + 1], l = dist(a[0], a[1], b[0], b[1]); if (d <= l || i === TRAMLINE.length - 2) { const t = d / l; return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, rot: Math.atan2(b[0] - a[0], b[1] - a[1]) }; } d -= l; } };
export const TRAMLEN = TRAMLINE.reduce((s, p, i) => i ? s + dist(p[0], p[1], TRAMLINE[i - 1][0], TRAMLINE[i - 1][1]) : 0, 0);

export class Game {
  constructor() { this.h = {}; this.S = null; }
  on(ev, fn) { (this.h[ev] ||= []).push(fn); }
  emit(ev, d) { (this.h[ev] || []).forEach(f => f(d)); }
  toast(k, p = {}, o = {}) { this.emit('toast', { k, p, ...o }); }

  newGame() {
    const b = {}; BUILDINGS.forEach(d => b[d.id] = { sh: 0, food: 0, fed: 0, weap: 0, sand: 0, bags: 0, fort: 0, hp: 3, dead: 0, post: 0, ammo: 0, rev: 0, hx: 0, hz: 1 });
    const heavy = shuffle(['d44', 'aa37', 'aa85', 'h122', pick(['d44', 'aa37']), pick(['d44', 'h122', 'aa85'])]);
    const trains = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18]);
    this.S = {
      v: 1, t: T0, sim: 0, speed: 1, paused: false, nid: 1, civ: 15108, morale: 50, b, src: {},
      guard: { total: 30, recToday: 0, speechDay: 0, patrol: 0, molotov: false, w: { k48: 0, tt: 0, feg: 0, gp48: 0, sg43: 0 }, ammo: 40, expl: 0, explFound: 0, pots: 0, sentry: false, scouts: { station: false, hotel: false }, dead: 0 },
      guns: [], heavy, heavyFound: 0, units: [], enemies: [], traps: [],
      lenin: 'ok', tram: { derailed: false, x: 0, z: 0, rot: 0 }, trams: [{ s: 300, dir: 1 }, { s: 900, dir: -1 }],
      barrPenalty: false, carpets: 5, barricades: 0,
      sched: { nextFind: T0 + rnd(60, 180), chocTrains: trains.slice(0, 2), unkTrain: trains[2], trainN: 0, unkAt: 0, weapNext: T0 + rnd(90, 200), preview: null },
      battle: { started: false, order: shuffle(['W', 'S', 'NE']), wave: -1, waveEnd: 0, q: [], asked: false, church: 0, killed: 0, fled: 0, flee: shuffle([...Array(20).keys()]).slice(0, 5), tankN: 0, reported: false },
      over: null, stats: {},
    };
    for (let i = 0; i < 3; i++) this.S.units.push({ id: this.S.nid++, kind: 'moto', n: 1, x: BY_ID.hq.x - 20 + i * 8, z: BY_ID.hq.z0 - 9, dir: 0, path: [], mode: 'manual', atk: null });
    this.emit('change');
  }
  load() { try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s && s.v === 1 && !s.over) { this.S = s; s.paused = false; this.emit('change'); return true; } } catch (e) { } return false; }
  static hasSave() { try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); return !!(s && s.v === 1 && !s.over); } catch (e) { return false; } }
  save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.S)); } catch (e) { } }

  // ---------- helpers ----------
  get day() { return Math.floor(this.S.t / 1440) + 1; }
  get hod() { return Math.floor(this.S.t / 60) % 24; }
  get inBattleDay() { return this.S.t >= 3 * 1440; }
  isNight() { const h = this.hod; return h >= 20 || h < 8; }
  src(id) { return this.S.src[id] ||= { food: 0, weap: 0, sand: 0, bags: 0, pots: 0, choc: 0, unk: 0 }; }
  srcPos(id) { if (id === 'market') return MARKET; if (id === 'playground') return PLAYGROUND; if (id === 'tram') { const t = this.S.trams[0]; return tramPos(t.s); } return BY_ID[id]; }
  addMorale(d) { const S = this.S; S.morale = Math.max(0, Math.min(100, S.morale + d)); this.emit('change'); }
  assigned() { const S = this.S, g = S.guard; let n = (g.sentry ? 1 : 0) + (g.scouts.station ? 1 : 0) + (g.scouts.hotel ? 1 : 0); for (const u of S.units) n += u.n; for (const id in S.b) n += S.b[id].post; for (const gun of S.guns) if (gun.placed && gun.hp > 0) n += gun.crew; for (const t of S.traps) if (t.kind === 'barricade' && !t.ready) n += 5; return n; }
  free() { return Math.max(0, this.S.guard.total - this.assigned()); }
  firearms() { const w = this.S.guard.w; return SMALL.reduce((s, k) => s + w[k], 0); }
  power() { return (1 + (this.S.guard.sentry ? 0.05 : 0)) * (0.6 + this.S.morale / 250); }
  leninSafe(x, z) { return this.S.lenin === 'ok' && dist(x, z, LENIN.x, LENIN.z) < LENIN.r; }
  resAlive() { return RES.filter(b => !this.S.b[b.id].dead).length; }
  can() { const S = this.S; if (S.over) return false; if (S.paused) { this.toast('paused_hint'); return false; } return true; }
  killGuards(n, where) { const S = this.S; n = Math.min(n, S.guard.total); S.guard.total -= n; S.guard.dead += n; if (S.guard.total <= 0 && S.battle.started) this.finish('lose', 'lose_guard'); }

  // ---------- player actions ----------
  setShelter(id) { if (!this.can()) return; const s = this.S.b[id]; if (s.sh || s.dead) return; s.sh = 1; this.addMorale(0.2); this.emit('sfx', 'click'); }
  setPost(id, n) { if (!this.can()) return; const s = this.S.b[id]; if (s.dead) return; n = Math.max(0, Math.min(5, n)); const d = n - s.post; if (d > this.free()) { this.toast('no_free_guards'); return; } s.post = n; this.emit('change'); }
  giveAmmo(id) { if (!this.can()) return; const s = this.S.b[id], g = this.S.guard; if (g.ammo < 20) { this.toast('no_ammo'); return; } g.ammo -= 20; s.ammo += 20; this.emit('change'); }
  recruit(n) { const g = this.S.guard; n = Math.max(0, Math.min(n, 50 - g.recToday, 150 - g.total)); g.total += n; g.recToday += n; return n; }
  deliver(kind, srcId, tgtId) {
    if (!this.can()) return false; const S = this.S, st = this.src(srcId), d = BY_ID[tgtId], b = S.b[tgtId];
    if (!d || b.dead || !(st[kind] > 0)) return false;
    const okT = d.type === 'res' || d.type === 'church' || d.type === 'hq';
    if (!okT || (kind === 'pots' && d.type !== 'hq')) { this.toast('bad_target'); return false; }
    st[kind]--;
    if (d.type === 'hq' && (kind === 'food' || kind === 'weap')) {
      const n = this.recruit(kind === 'food' ? rint(8, 22) : rint(12, 20)); if (kind === 'weap') { S.guard.ammo += 25; S.guard.w[pick(SMALL)] += 2; }
      this.toast(n > 0 ? 'recruited' : 'recruit_limit', { n }, { icon: 'guard', sound: 'chime' });
    } else if (kind === 'pots') { S.guard.pots++; this.toast('pots_stored'); }
    else if (kind === 'food') { b.food++; if (!b.fed) { b.fed = 1; this.addMorale(0.3); } }
    else if (kind === 'weap') { b.weap++; b.ammo += 10; }
    else { b[kind]++; const need = d.type === 'hq' ? 5 : 1; if (!b.fort && b.sand >= need && b.bags >= need) { b.fort = 1; b.hp += 7; this.toast('fortified', {}, { icon: 'bags', focus: d }); } }
    this.emit('sfx', 'drop'); this.emit('change'); return true;
  }
  collect(kind) {
    if (!this.can()) return; const S = this.S, st = this.src('station'); if (!(st[kind] > 0)) return; st[kind]--;
    if (kind === 'choc') { this.addMorale(5); this.emit('modal', { img: 'csoki', text: 'choc_text', sound: 'chime' }); }
    else { S.sched.unkAt = S.t + 180; const u = RES.filter(b => !S.b[b.id].dead && !S.b[b.id].fed); if (u.length) { const b = S.b[pick(u).id]; b.food++; b.fed = 1; this.addMorale(0.3); } this.toast('unk_collected'); }
    this.emit('change');
  }
  blowLenin() { if (!this.can()) return; const S = this.S; if (S.lenin !== 'ok' || this.day !== 1) return; S.lenin = 'crater'; this.addMorale(-3); this.emit('fx', { type: 'explosion', x: LENIN.x, z: LENIN.z, size: 3, sound: 'nuke' }); this.toast('lenin_blown'); }
  setSentry() { if (!this.can()) return; const g = this.S.guard; if (g.sentry) return; if (this.free() < 1) { this.toast('no_free_guards'); return; } g.sentry = true; this.addMorale(10); this.toast('sentry_set', {}, { focus: VILLANY }); }
  setScout(k) { if (!this.can()) return; const g = this.S.guard; if (g.scouts[k]) return; if (this.free() < 1) { this.toast('no_free_guards'); return; } g.scouts[k] = true; this.emit('change'); this.toast('scout_set'); }
  scoutCount() { const g = this.S.guard; return (g.sentry ? 1 : 0) + (g.scouts.station ? 1 : 0) + (g.scouts.hotel ? 1 : 0); }
  speech() { if (!this.can()) return; const g = this.S.guard; if (g.speechDay === this.day) return; g.speechDay = this.day; const n = this.recruit(Math.round(20 + 15 * this.S.morale / 100)); this.toast(n > 0 ? 'recruited' : 'recruit_limit', { n }, { icon: 'guard', sound: 'chime' }); this.emit('change'); }
  startMolotov() { if (!this.can()) return; this.S.guard.molotov = true; this.toast('molotov_started', {}, { icon: 'molotov' }); this.emit('change'); }
  setPatrol(n) {
    if (!this.can()) return; const S = this.S, g = S.guard; const cur = S.units.filter(u => u.mode === 'patrol').reduce((s, u) => s + u.n, 0);
    n = Math.max(0, Math.min(n, cur + this.free())); S.units = S.units.filter(u => u.mode !== 'patrol'); g.patrol = n;
    let left = n; const hq = BY_ID.hq; while (left > 0) { const k = Math.min(5, left); left -= k; S.units.push({ id: S.nid++, kind: 'squad', n: k, x: hq.x + rnd(-30, 30), z: hq.z0 - 8, dir: 0, path: [], mode: 'patrol', atk: null }); }
    this.emit('change');
  }
  newSquad(n = 10) { if (!this.can()) return null; const S = this.S; n = Math.min(n, this.free()); if (n < 1) { this.toast('no_free_guards'); return null; } const hq = BY_ID.hq; const u = { id: S.nid++, kind: 'squad', n, x: hq.x + rnd(-20, 20), z: hq.z0 - 10, dir: 0, path: [], mode: 'manual', atk: null }; S.units.push(u); this.emit('change'); return u; }
  disband(id) { if (!this.can()) return; const S = this.S; const u = S.units.find(u => u.id === id); if (!u || u.kind !== 'squad') return; if (u.mode === 'patrol') S.guard.patrol -= u.n; S.units = S.units.filter(x => x !== u); this.emit('change'); }
  order(id, x, z) { if (!this.can()) return; const S = this.S, u = S.units.find(u => u.id === id); if (!u) return; if (u.mode === 'patrol') { u.mode = 'manual'; S.guard.patrol -= u.n; } u.atk = null; u.path = this.route(u.x, u.z, x, z, null, true) || [[x, z]]; this.emit('change'); }
  attack(id, eid, weapon) { if (!this.can()) return; const S = this.S, u = S.units.find(u => u.id === id); if (!u) return; if (u.mode === 'patrol') { u.mode = 'manual'; S.guard.patrol -= u.n; } u.atk = { eid, weapon, cd: 0 }; this.emit('change'); }
  placeGun(gid, x, z) {
    if (!this.can()) return false; const S = this.S, g = S.guns.find(g => g.id === gid); if (!g || g.placed) return false;
    if (this.free() < 3) { this.toast('no_free_guards'); return false; }
    if (BUILDINGS.some(b => !S.b[b.id].dead && inRect(b, x, z, 2))) { this.toast('bad_place'); return false; }
    const r = nearestRoad(x, z, 12);
    g.placed = true; g.x = x; g.z = z; g.crew = 3; g.camo = !!(inRect(PARK, x, z) || inRect(PARK2, x, z) || inRect(MARKET, x, z) || (r && r.road.narrow)); g.cd = 0;
    this.toast(g.camo ? 'gun_placed_camo' : 'gun_placed', {}, { sound: 'drop' }); this.emit('change'); return true;
  }
  fireGun(gid, tx, tz) {
    if (!this.can()) return; const S = this.S, g = S.guns.find(g => g.id === gid); if (!g || !g.placed || g.hp <= 0 || g.crew <= 0) return;
    if (g.cd > 0) { this.toast('gun_reloading'); return; }
    const spec = GUNS[g.type]; let dx = tx - g.x, dz = tz - g.z; const L = Math.hypot(dx, dz) || 1; const R = Math.min(L, spec.range); const ex = g.x + dx / L * R, ez = g.z + dz / L * R;
    let bt = 1, hit = null;
    for (const d of BUILDINGS) { if (S.b[d.id].dead) continue; if (inRect(d, g.x, g.z)) continue; const t = segRect(g.x, g.z, ex, ez, d); if (t >= 0 && t < bt) { bt = t; hit = { b: d }; } }
    const seg = (px, pz, r) => { const ux = ex - g.x, uz = ez - g.z, l2 = ux * ux + uz * uz; let t = ((px - g.x) * ux + (pz - g.z) * uz) / l2; t = Math.max(0, Math.min(1, t)); return Math.hypot(g.x + ux * t - px, g.z + uz * t - pz) < r ? t : -1; };
    for (const e of S.enemies) { const t = seg(e.x, e.z, e.kind === 'inf' ? 7 : 4.5); if (t >= 0 && t < bt) { bt = t; hit = { e }; } }
    if (!S.tram.derailed) for (const tr of S.trams) { if (tr.hidden) continue; const p = tramPos(tr.s); const t = seg(p.x, p.z, 4); if (t >= 0 && t < bt) { bt = t; hit = { tram: tr, p }; } }
    const hx = g.x + (ex - g.x) * bt, hz = g.z + (ez - g.z) * bt;
    g.cd = spec.reload; g.dir = Math.atan2(dx, dz);
    this.emit('fx', { type: 'shot', x: g.x, z: g.z, tx: hx, tz: hz, sound: 'gun' });
    this.emit('fx', { type: 'explosion', x: hx, z: hz, size: spec.splash > 6 ? 1.6 : 1, delay: 0.25 });
    if (hit && hit.b) { this.hitBuilding(hit.b.id, g.x, g.z, 1); this.addMorale(-60); this.toast('friendly_fire', {}, { sound: 'boom' }); if (S.morale <= 0) this.finish('lose', 'lose_morale'); }
    else if (hit && hit.tram) { this.derailTram(hit.p, true); this.addMorale(-50); if (S.morale <= 0) this.finish('lose', 'lose_morale'); }
    for (const e of [...S.enemies]) { const d = dist(e.x, e.z, hx, hz); if (d > spec.splash + 4 && !(hit && hit.e === e)) continue; const direct = hit && hit.e === e; this.damageEnemy(e, (direct ? 1 : 0.35) * spec.dmg * rnd(0.75, 1.25) * this.power(), spec.aa ? 'aa' : 'gun'); }
    this.emit('change');
  }
  derailTram(p, shot) {
    const S = this.S; if (S.tram.derailed) return; if (!p) return;
    const r = nearestRoad(p.x, p.z); S.tram = { derailed: true, x: p.x, z: p.z, rot: p.rot || 0 };
    S.traps.push({ id: S.nid++, kind: 'tram', x: r.x, z: r.z, edge: r.e.id, ready: 1 });
    if (!shot && !this.inBattleDay) this.addMorale(-10);
    this.emit('fx', { type: 'explosion', x: p.x, z: p.z, size: 0.7, sound: 'crash' }); this.toast('tram_derailed'); this.emit('change');
  }
  derailClick(i) { if (!this.can()) return; const S = this.S; if (S.tram.derailed) return; const tr = S.trams[i] || S.trams[0]; this.derailTram(tramPos(tr.s), false); }
  roadTrap(kind, x, z) {
    if (!this.can()) return false; const S = this.S, r = nearestRoad(x, z, 25); if (!r) { this.toast('need_road'); return false; }
    if (kind === 'carpet') { if (!S.battle.started) { this.toast('battle_only'); return false; } if (S.carpets <= 0) return false; S.carpets--; S.traps.push({ id: S.nid++, kind, x: r.x, z: r.z, edge: r.e.id, ready: 1, rot: this.edgeRot(r.e) }); }
    else if (kind === 'pot') { if (S.guard.pots <= 0) return false; S.guard.pots--; S.traps.push({ id: S.nid++, kind, x: r.x, z: r.z, edge: r.e.id, ready: 1 }); }
    else if (kind === 'barricade') {
      if (S.barricades >= 6) { this.toast('barr_max'); return false; } if (this.free() < 5) { this.toast('no_free_guards'); return false; }
      S.barricades++; S.traps.push({ id: S.nid++, kind, x: r.x, z: r.z, edge: r.e.id, ready: 0, done: S.t + 60, rot: this.edgeRot(r.e), w: r.road.width });
      if (!this.inBattleDay && !S.barrPenalty) { S.barrPenalty = true; this.addMorale(-20); this.toast('barr_penalty'); }
    }
    this.emit('sfx', 'drop'); this.emit('change'); return true;
  }
  edgeRot(e) { const a = GRAPH.nodes[e.a], b = GRAPH.nodes[e.b]; return Math.atan2(b.x - a.x, b.z - a.z); }
  useExplosive(x, z) {
    if (!this.can()) return; const S = this.S; if (S.guard.expl <= 0) return;
    S.guard.expl--; this.emit('fx', { type: 'explosion', x, z, size: 1.5, sound: 'boom' });
    if (S.t < BATTLE_T) { this.finish('idiot'); return; }
    for (const e of [...S.enemies]) if (dist(e.x, e.z, x, z) < 9 && e.kind !== 'aa' && (e.v || 0) < 0.5) this.damageEnemy(e, 999, 'expl');
    this.emit('change');
  }

  // ---------- routing ----------
  route(x0, z0, x1, z1, blocked, offroad) {
    const s = nearestRoad(x0, z0), d = nearestRoad(x1, z1); if (!s || !d) return [[x1, z1]];
    const tail = offroad ? [[d.x, d.z], [x1, z1]] : [[d.x, d.z]];
    if (s.e === d.e) return [[s.x, s.z], ...tail];
    let best = null;
    for (const a of [s.e.a, s.e.b]) for (const b of [d.e.a, d.e.b]) {
      const p = findPath(a, b, blocked); if (!p) continue; const A = GRAPH.nodes[a], B = GRAPH.nodes[b];
      let len = dist(s.x, s.z, A.x, A.z) + dist(d.x, d.z, B.x, B.z); for (let i = 1; i < p.length; i++) len += dist(GRAPH.nodes[p[i]].x, GRAPH.nodes[p[i]].z, GRAPH.nodes[p[i - 1]].x, GRAPH.nodes[p[i - 1]].z);
      if (p.length > 1 && (p[1] === (a === s.e.a ? s.e.b : s.e.a))) len += 1e3; // avoid doubling back over own edge
      if (!best || len < best.len) best = { p, len };
    }
    if (!best) return null;
    return [[s.x, s.z], ...best.p.map(i => [GRAPH.nodes[i].x, GRAPH.nodes[i].z]), ...tail];
  }
  blockedEdges() { const s = new Set(); for (const t of this.S.traps) if ((t.kind === 'barricade' && t.ready) || t.kind === 'tram') s.add(t.edge); return s; }
  los(ax, az, bx, bz) { for (const d of BUILDINGS) { if (this.S.b[d.id].dead) continue; const r = { x0: d.x0 + 1.5, x1: d.x1 - 1.5, z0: d.z0 + 1.5, z1: d.z1 - 1.5 }; if (segRect(ax, az, bx, bz, r) >= 0) return false; } return true; }
  moveAlong(o, speed, dt) {
    let left = speed * dt; o.moving = false;
    while (left > 0 && o.path && o.path.length) {
      const [tx, tz] = o.path[0], d = dist(o.x, o.z, tx, tz);
      if (d < 0.3) { o.path.shift(); continue; }
      const st = Math.min(d, left); o.dir = Math.atan2(tx - o.x, tz - o.z); o.x += (tx - o.x) / d * st; o.z += (tz - o.z) / d * st; left -= st; o.moving = true;
    }
  }

  // ---------- main update ----------
  update(dtReal) {
    const S = this.S; if (!S || S.over || S.paused) return;
    dtReal = Math.min(dtReal, 0.1);
    const dt = dtReal * S.speed; // simulation seconds
    const rate = (S.t >= 3 * 1440 || !this.isNight()) ? 0.5 : 4; // game minutes per second
    const prevH = Math.floor(S.t / 60); S.t += dt * rate; S.sim += dt;
    const H = Math.floor(S.t / 60); for (let h = prevH + 1; h <= H; h++) { this.onHour(h); if (S.over) return; }
    this.timed(); this.updTrams(dt); this.updUnits(dt); if (S.battle.started) this.updBattle(dt);
    for (const g of S.guns) if (g.cd > 0) g.cd = Math.max(0, g.cd - dt);
  }

  timed() {
    const S = this.S, sc = S.sched;
    if (sc.unkAt && S.t >= sc.unkAt) { sc.unkAt = 0; this.addMorale(-20); S.civ -= 3; this.emit('modal', { img: 'gang', text: 'unk_bad', sound: 'boom' }); }
    for (const t of S.traps) if (t.kind === 'barricade' && !t.ready && S.t >= t.done) { t.ready = 1; this.toast('barr_done', {}, { focus: t }); this.emit('change'); }
    // patrol finds (daytime only)
    if (S.t >= sc.nextFind) {
      sc.nextFind = S.t + rnd(60, 180);
      const pat = S.units.some(u => u.mode === 'patrol'); const h = this.hod;
      if (pat && h >= 8 && h < 20 && S.t < BATTLE_T) this.patrolFind();
    }
    if (S.t >= sc.weapNext) { sc.weapNext = S.t + rnd(120, 260); const h = this.hod; if (h >= 6 && h < 20) { const id = pick(WEAP_SRC); if (!S.b[id].dead) { const st = this.src(id); st.weap = Math.min(3, st.weap + 1); this.toast('weapons_found', {}, { icon: 'molotov', sound: 'chime', focus: BY_ID[id], big: true }); } } }
  }
  patrolFind() {
    const S = this.S, g = S.guard; const prog = Math.min(1, (S.t - T0) / (2 * 1440 + 17 * 60 - T0)); const want = Math.ceil(6 * prog);
    if (S.heavyFound < Math.min(6, want)) {
      const type = S.heavy[S.heavyFound++]; S.guns.push({ id: S.nid++, type, placed: false, x: 0, z: 0, hp: 2, crew: 0, cd: 0, camo: false, dir: 0 });
      this.toast('found_heavy', { w: 'w_' + type }, { icon: 'gun', sound: 'chime', big: true });
    } else if (g.explFound < 15 && Math.random() < 0.38) { const n = Math.min(15 - g.explFound, rint(1, 2)); g.explFound += n; g.expl += n; this.toast('found_small', { w: 'w_expl', n }, { icon: 'crate' }); }
    else { const k = pick(SMALL), n = k === 'sg43' ? 1 : rint(2, 6); g.w[k] += n; g.ammo += n * 8; this.toast('found_small', { w: 'w_' + k, n }, { icon: 'crate' }); }
    this.emit('change');
  }

  onHour(H) {
    const S = this.S, hod = H % 24, day = Math.floor(H / 24) + 1, dayT = hod >= 6 && hod < 20;
    if (hod === 0) { S.guard.recToday = 0; this.emit('newday', day); }
    if (hod === 7) this.emit('news');
    if (dayT) {
      const id = pick(SHOP_IDS); if (id === 'market' || !S.b[id].dead) { const st = this.src(id); st.food = Math.min(3, st.food + 1); this.toast('supply_arrived', {}, { icon: 'supply', sound: 'bell', focus: this.srcPos(id), big: true }); }
      const pg = this.src('playground'); pg.sand = Math.min(4, pg.sand + 1); this.toast('sand_avail', {}, { quiet: true, focus: PLAYGROUND });
      if (H % 2 === 0) { const t = pick(TAILORS); if (!S.b[t].dead) { const st = this.src(t); st.bags = Math.min(4, st.bags + 1); this.toast('bags_avail', {}, { quiet: true, focus: BY_ID[t] }); } }
      if (H % 3 === 0 && !S.b[VAS].dead) { const st = this.src(VAS); st.pots = Math.min(4, st.pots + 1); this.toast('pots_avail', {}, { quiet: true, focus: BY_ID[VAS] }); }
      if (!S.tram.derailed && S.t < 3 * 1440) { const st = this.src('tram'); if (H % 7 === 0) { st.food = Math.min(6, st.food + 2); this.toast('tram_supply', {}, { icon: 'supply', sound: 'bell', big: true }); } if (H % 4 === 0) { st.bags = Math.min(4, st.bags + 1); this.toast('tram_bags', {}, { quiet: true }); } }
    }
    // trains every 3 hours, also at night
    if (!S.b.station.dead) {
      const sc = S.sched;
      if (H % 3 === 2 && S.guard.scouts.station) { const n = sc.trainN + 1; const k = sc.chocTrains.includes(n) && S.t < BATTLE_T ? 'train_prev_choc' : (sc.unkTrain === n && S.t < BATTLE_T ? 'train_prev_unk' : 'train_prev'); this.toast(k, {}, { icon: 'scout' }); }
      if (H % 3 === 0) {
        const st = this.src('station'); sc.trainN++; st.food = Math.min(12, st.food + 4); st.sand = Math.min(8, st.sand + 4);
        this.emit('train'); this.toast('train_arrived', {}, { icon: 'supply', sound: 'train', focus: BY_ID.station, big: true });
        if (S.t < BATTLE_T) { if (sc.chocTrains.includes(sc.trainN)) { st.choc++; this.toast('choc_arrived', {}, { icon: 'choc', focus: BY_ID.station }); } if (sc.unkTrain === sc.trainN) { st.unk++; this.toast('unk_arrived', {}, { focus: BY_ID.station }); } }
      }
    }
    if (hod === 2 && S.t < BATTLE_T) this.looting();
    if (H === 3 * 24) { // Nov 4, 00:00 : trams stop, one tram stands on the avenue
      if (!S.tram.derailed) { S.trams[0].s = 420; S.trams[0].dir = 0; S.trams[1].hidden = true; }
    }
    if (H === 3 * 24 + 1 && this.scoutCount() > 0) this.reconReport();
    if (H * 60 === BATTLE_T) { if (S.morale < 10) { this.finish('lose', 'lose_nofight'); return; } S.battle.started = true; this.emit('battle'); }
    const wi = WAVES.indexOf(H * 60); if (wi >= 0 && S.battle.started) this.startWave(wi);
    if (S.battle.started && S.battle.wave >= 0 && wi < 0 && H * 60 === WAVES[S.battle.wave] + 180 && S.t < END_T - 30) { for (const e of S.enemies) this.retreat(e); this.toast('wave_over', {}, { sound: 'chime' }); }
    if (S.battle.started && this.scoutCount() >= 2) { const nx = WAVES.indexOf(H * 60 + 60); if (nx > 0) this.toast('recon_wave', { j: nx < 3 ? ENTRIES[S.battle.order[nx]].junction.join(' – ') : '…' }, { icon: 'scout', sound: 'chime' }); }
    if (H * 60 >= END_T) { this.finishEnd(); return; }
    this.save(); this.emit('change');
  }
  looting() {
    const S = this.S, p = S.units.filter(u => u.mode === 'patrol').reduce((s, u) => s + u.n, 0); const n = p >= 15 ? 0 : p >= 10 ? 1 : p >= 5 ? 2 : 3; if (!n) return;
    const c = shuffle(RES.filter(b => { const s = S.b[b.id]; return !s.dead && (s.food || s.weap || s.sand || s.bags) && !s.fort; })).slice(0, n);
    for (const d of c) { const s = S.b[d.id]; s.food = s.weap = s.sand = s.bags = 0; s.ammo = 0; }
    if (c.length) this.toast('looted', { n: c.length }, { sound: 'boom', focus: c[0], big: true, icon: 'loot' });
  }
  reconReport() {
    const S = this.S, c = this.scoutCount(), o = S.battle.order; const j = k => ENTRIES[k].junction.join(' – ');
    let p = { j: j(o[0]), time: c >= 2 ? '04:00' : '?', more: c >= 3 ? j(o[1]) + '; ' + j(o[2]) : '' };
    S.battle.reported = true; this.emit('modal', { title: 'recon', text: c >= 3 ? 'recon_full' : c >= 2 ? 'recon_mid' : 'recon_low', p, sound: 'static' });
  }

  // ---------- trams ----------
  updTrams(dt) {
    const S = this.S; if (S.tram.derailed) return; const h = this.hod; const run = h >= 6 && h < 20 && S.t < 3 * 1440;
    for (const t of S.trams) {
      if (S.t >= 3 * 1440) continue;
      if (!run) { if (t.s > -40 && t.s < TRAMLEN + 40) t.s += (t.dir || 1) * 9 * dt; t.hidden = t.s <= -40 || t.s >= TRAMLEN + 40; continue; }
      t.hidden = false; if (!t.dir) t.dir = 1; t.s += t.dir * 9 * dt; if (t.s > TRAMLEN + 60) t.dir = -1; if (t.s < -60) t.dir = 1;
    }
  }

  // ---------- player units ----------
  updUnits(dt) {
    const S = this.S, g = S.guard;
    for (const u of S.units) {
      const sp = u.kind === 'moto' ? 15 : 4.5;
      if (u.mode === 'patrol' && (!u.path || !u.path.length)) { const n = pick(GRAPH.nodes.filter(n => n.x > -330 && n.x < 130 && n.z > -290 && n.z < 440)); u.path = this.route(u.x, u.z, n.x, n.z, null, false) || []; }
      if (u.atk) {
        const e = S.enemies.find(e => e.id === u.atk.eid); if (!e) { u.atk = null; u.path = []; continue; }
        const d = dist(u.x, u.z, e.x, e.z), w = u.atk.weapon, rng = w === 'expl' ? 6 : w === 'molotov' ? 24 : 42;
        if (d > rng) { u.rt = (u.rt || 0) - dt; if (u.rt <= 0 || !u.path.length) { u.rt = 1.2; u.path = this.route(u.x, u.z, e.x, e.z, null, true) || [[e.x, e.z]]; } this.moveAlong(u, sp, dt); }
        else {
          u.path = []; u.dir = Math.atan2(e.x - u.x, e.z - u.z); u.atk.cd -= dt; const still = (e.v || 0) < 0.6 || e.kind === 'inf';
          if (w === 'expl') { if (g.expl > 0 && (still || u.kind === 'moto') && (e.kind !== 'aa' || u.kind === 'moto')) { g.expl--; this.emit('fx', { type: 'explosion', x: e.x, z: e.z, size: 1.5, sound: 'boom' }); this.damageEnemy(e, 999, 'expl'); u.atk = null; this.emit('change'); } }
          else if (u.atk.cd <= 0) {
            if (w === 'molotov' && g.molotov) { u.atk.cd = 4; const hit = e.kind !== 'aa' && (still ? true : Math.random() < 0.1); this.emit('fx', { type: 'molotov', x: u.x, z: u.z, tx: e.x, tz: e.z, hit, sound: 'molotov' }); if (hit) this.damageEnemy(e, (6 + 1.5 * u.n) * this.power(), 'molotov'); }
            else if (w === 'guns' && g.ammo > 0 && this.firearms() > 0) { u.atk.cd = 1; g.ammo = Math.max(0, g.ammo - 1); this.emit('fx', { type: 'rifle', x: u.x, z: u.z, tx: e.x, tz: e.z, sound: 'rifle' }); const nar = nearestRoad(e.x, e.z).road.narrow; const dm = e.kind === 'inf' ? 0.5 * u.n : (e.kind === 'tank' && nar ? 0.5 * u.n : 0); if (dm) this.damageEnemy(e, dm * this.power(), 'guns'); }
          }
        }
      } else {
        this.moveAlong(u, u.mode === 'patrol' ? 2.2 : sp, dt);
        if (u.kind === 'squad' && S.battle.started && g.ammo > 0 && this.firearms() > 0) { // self defence against infantry
          u.acd = (u.acd || 0) - dt; if (u.acd <= 0) { const e = S.enemies.find(e => e.kind === 'inf' && dist(e.x, e.z, u.x, u.z) < 42); if (e) { u.acd = 1; g.ammo--; this.emit('fx', { type: 'rifle', x: u.x, z: u.z, tx: e.x, tz: e.z, sound: 'rifle' }); this.damageEnemy(e, 0.5 * u.n * this.power(), 'guns'); } }
        }
      }
    }
  }

  // ---------- battle ----------
  startWave(i) {
    const S = this.S, B = S.battle; B.wave = i; B.waveEnd = WAVES[i] + 180;
    const dirs = i < 3 ? Array(5).fill(B.order[i]) : ['W', 'S', 'NE', 'W', 'S']; let t = S.sim + 2;
    dirs.forEach((d, k) => { B.q.push({ at: t, kind: 'tank', dir: d }); t += 14; });
    if (i < 3) { B.q.push({ at: t, kind: 'inf', dir: dirs[0] }); t += 10; }
    B.q.push({ at: t + 20, kind: 'aa', dir: pick(dirs) });
    this.toast('wave_start', { n: i + 1, j: i < 3 ? ENTRIES[B.order[i]].junction.join(' – ') : '' }, { sound: 'bass', big: true, icon: 'tank', focus: { x: ENTRIES[dirs[0]].pts[0][0], z: ENTRIES[dirs[0]].pts[0][1] } });
  }
  spawn(q) {
    const S = this.S, p = pick(ENTRIES[q.dir].pts); const e = { id: S.nid++, kind: q.kind, x: p[0], z: p[1], dir: 0, v: 0, path: [], hp: q.kind === 'tank' ? 100 : q.kind === 'aa' ? 60 : 12, cd: rnd(6, 14), tgt: null, stuck: 0, slip: 0, entry: q.dir, av: [] };
    if (q.kind === 'tank') { e.flee = S.battle.flee.includes(S.battle.tankN); S.battle.tankN++; }
    S.enemies.push(e);
    if (!S.battle.church) { S.battle.church = 1; e.churchShot = S.sim + 5; }
  }
  retreat(e) { if (e.gone) return; e.gone = true; e.tgt = null; const p = pick(ENTRIES[e.entry].pts); e.path = this.route(e.x, e.z, p[0], p[1], null, false) || [[p[0], p[1]]]; e.path.push([p[0], p[1]]); }
  damageEnemy(e, dmg, how) {
    const S = this.S; if (e.kind === 'aa' && how !== 'aa' && how !== 'expl') return; if (e.hp <= 0) return;
    e.hp -= dmg; e.hitT = S.sim;
    if (e.hp <= 0) {
      S.enemies = S.enemies.filter(x => x !== e); S.battle.killed++; this.addMorale(0.5);
      this.emit('fx', { type: 'wreck', x: e.x, z: e.z, kind: e.kind, dir: e.dir }); this.emit('fx', { type: 'explosion', x: e.x, z: e.z, size: e.kind === 'inf' ? 0.6 : 1.8, sound: e.kind === 'inf' ? null : 'boom' });
      this.toast('enemy_down_' + e.kind, {}, { quiet: true });
    } else if (e.kind === 'tank' && e.flee && e.hp < 50 && !e.gone) { this.retreat(e); e.smoke = true; S.battle.fled++; this.toast('tank_flees', {}, { quiet: true }); }
  }
  hitBuilding(id, fx, fz, dmg) {
    const S = this.S, s = S.b[id], d = BY_ID[id]; if (s.dead) return;
    s.hp -= dmg; const l = Math.hypot(d.x - fx, d.z - fz) || 1; s.hx = (fx - d.x) / l; s.hz = (fz - d.z) / l;
    this.emit('fx', { type: 'bhit', id, x: Math.max(d.x0, Math.min(d.x1, fx)), z: Math.max(d.z0, Math.min(d.z1, fz)) });
    if (s.hp <= 0) this.destroyBuilding(id);
    this.emit('change');
  }
  destroyBuilding(id) {
    const S = this.S, s = S.b[id], d = BY_ID[id]; if (s.dead) return; s.dead = 1; s.hp = 0;
    let deaths = 0;
    if (d.type === 'res') { deaths = Math.round((s.sh ? 30 : 150) * (s.food ? 0.8 : 1)); this.addMorale(-2); }
    else if (d.type === 'church') deaths = s.sh ? 120 : 0;
    else if (d.type === 'hq') { this.killGuards(Math.round(S.guard.total * 0.3)); this.addMorale(-5); }
    if (s.post) { this.killGuards(s.post); s.post = 0; }
    S.civ = Math.max(0, S.civ - deaths);
    S.src[id] = undefined; delete S.src[id];
    this.emit('fx', { type: 'collapse', id, x: d.x, z: d.z, sound: 'collapse' });
    this.toast(d.type === 'church' ? 'church_destroyed' : 'building_destroyed', { n: deaths }, { quiet: d.type !== 'church', focus: d });
    if (RES.length - this.resAlive() >= RES.length * 0.8) this.finish('lose', 'lose_houses');
  }
  pickTarget(e) {
    const S = this.S; let c = [];
    for (const d of BUILDINGS) { const s = S.b[d.id]; if (s.dead) continue; if (!(d.type === 'res' || d.type === 'hq' || s.rev)) continue; if (this.leninSafe(d.x, d.z)) continue; c.push([dist(e.x, e.z, d.x, d.z) * (s.rev ? 0.4 : 1) * rnd(0.8, 1.3), d]); }
    c.sort((a, b) => a[0] - b[0]); return c.length ? c[0][1].id : null;
  }
  updBattle(dt) {
    const S = this.S, B = S.battle, g = S.guard;
    while (B.q.length && B.q[0].at <= S.sim) this.spawn(B.q.shift());
    if (S.morale < 10) { this.finish('lose', 'lose_morale'); return; }
    const blocked = this.blockedEdges(); const motos = S.units.filter(u => u.kind === 'moto');
    for (const e of [...S.enemies]) {
      if (e.churchShot && S.sim >= e.churchShot) {
        e.churchShot = 0; const ch = BY_ID.church;
        if (!S.b.church.dead) { this.emit('fx', { type: 'shot', x: e.x, z: e.z, tx: ch.x, tz: ch.z, sound: 'tankshot', arc: true }); this.emit('fx', { type: 'explosion', x: ch.x, z: ch.z, size: 2, delay: 0.8 }); S.b.church.hx = (e.x - ch.x); S.b.church.hz = (e.z - ch.z); const l = Math.hypot(S.b.church.hx, S.b.church.hz); S.b.church.hx /= l; S.b.church.hz /= l; this.destroyBuilding('church'); }
        if (!B.asked) { B.asked = true; this.emit('surrender'); }
      }
      if (e.gone) { this.moveAlong(e, e.kind === 'inf' ? 4 : 6, dt); e.v = 5; if (!e.path.length) S.enemies = S.enemies.filter(x => x !== e); continue; }
      const rd = nearestRoad(e.x, e.z), road = rd.road; const veh = e.kind !== 'inf';
      // traps
      if (veh && S.sim >= e.stuck) for (const t of S.traps) {
        if (!t.ready || t.used || dist(t.x, t.z, e.x, e.z) > (t.kind === 'pot' ? 5 : 7)) continue;
        if (e.kind !== 'tank' && t.kind !== 'barricade' && t.kind !== 'tram') continue;
        if (t.kind === 'pot') { t.used = 1; e.stuck = S.sim + 45; e.av.push(t.edge); e.path = []; e.tgt = null; this.emit('sfx', 'pots'); this.toast('pot_hit', {}, { quiet: true, focus: t }); }
        else if (t.kind === 'carpet') { if (!(e.slipT > S.sim - 80)) { e.slip = S.sim + 55; e.slipT = S.sim; this.toast('carpet_hit', {}, { quiet: true, focus: t }); } }
        else if (!(e.lastTrap === t.id && S.sim < e.trapT + 200)) { e.lastTrap = t.id; e.trapT = S.sim; e.stuck = S.sim + 120; e.path = []; e.tgt = null; e.av.push(t.edge); e.chase = 0; this.toast('tank_stuck', {}, { quiet: true, focus: t }); }
      }
      const stuck = S.sim < e.stuck, slipping = S.sim < e.slip;
      // choose what to do
      let want = 0; const range = e.kind === 'aa' ? 110 : e.kind === 'tank' ? 70 : 45;
      let shootB = null;
      if (!stuck) {
        // lure by motorcycles
        let lure = null; if (e.kind === 'tank') for (const m of motos) { const d = dist(m.x, m.z, e.x, e.z); if (d < 95 && d > 8 && this.los(e.x, e.z, m.x, m.z)) { lure = m; break; } }
        if (lure) { e.rt = (e.rt || 0) - dt; if (e.rt <= 0) { e.rt = 1; e.path = this.route(e.x, e.z, lure.x, lure.z, null, false) || []; e.tgt = null; e.chase = 1; } want = 1; }
        else {
          if (e.chase) { e.chase = 0; e.path = []; e.tgt = null; }
          if (e.tgt && S.b[e.tgt].dead) { e.tgt = null; e.path = []; }
          if (!e.tgt) {
            if (e.kind === 'inf') { const hq = BY_ID.hq; e.tgt = (!S.b.hq.dead && !this.leninSafe(hq.x, hq.z)) ? 'hq' : this.pickTarget(e); }
            else e.tgt = this.pickTarget(e);
            if (e.tgt) { const d = BY_ID[e.tgt]; const bl = new Set([...blocked, ...e.av]); e.path = this.route(e.x, e.z, d.x, d.z, bl, false) || this.route(e.x, e.z, d.x, d.z, null, false) || []; }
            else if (S.t > WAVES[0] + 30) this.retreat(e);
          }
          if (e.tgt) { const d = BY_ID[e.tgt]; if (dRect(d, e.x, e.z) < range * (e.path.length ? 0.75 : 1.2)) shootB = d; else if (!e.path.length) { e.tgt = null; } want = shootB ? 0 : 1; }
        }
      }
      // movement with inertia (yellow keramit: 3x braking distance, worse handling)
      let vmax = e.kind === 'inf' ? 3 : e.kind === 'aa' ? 4.2 : 4.6; if (veh && road.narrow) vmax *= 0.5; if (veh && road.keramit) vmax *= 0.8; if (slipping) vmax *= 0.15;
      const vd = stuck ? 0 : want * vmax; const dec = veh ? (road.keramit ? 1.2 : 3.6) : 20, acc = veh ? 1.6 : 20;
      e.v = e.v < vd ? Math.min(vd, e.v + acc * dt) : Math.max(vd, e.v - dec * dt);
      if (e.v > 0.05 && !stuck) this.moveAlong(e, e.v, dt); if (stuck) e.v = 0;
      e.still = e.v < 0.6 || slipping;
      // shooting
      e.cd -= dt; e.mg = (e.mg || 0) - dt;
      if (e.kind !== 'inf') {
        if (e.cd <= 0) {
          let gun = null; if (e.kind === 'tank') for (const gn of S.guns) if (gn.placed && gn.hp > 0 && dist(gn.x, gn.z, e.x, e.z) < 150 && this.los(e.x, e.z, gn.x, gn.z)) { gun = gn; break; }
          if (gun) { e.cd = 12; e.dir = Math.atan2(gun.x - e.x, gun.z - e.z); this.emit('fx', { type: 'shot', x: e.x, z: e.z, tx: gun.x, tz: gun.z, sound: 'tankshot' }); const hit = Math.random() < (gun.camo ? 0.2 : 0.5); this.emit('fx', { type: 'explosion', x: gun.x + (hit ? 0 : rnd(-9, 9)), z: gun.z + (hit ? 0 : rnd(-9, 9)), size: 1, delay: 0.3 }); if (hit) { gun.hp--; if (gun.hp <= 0) { this.killGuards(gun.crew); gun.crew = 0; this.toast('gun_lost', {}, { focus: gun }); } this.emit('change'); } }
          else if (shootB && e.v < 1.5) { e.cd = e.kind === 'aa' ? 20 : 30; e.dir = Math.atan2(shootB.x - e.x, shootB.z - e.z); const px = Math.max(shootB.x0, Math.min(shootB.x1, e.x)), pz = Math.max(shootB.z0, Math.min(shootB.z1, e.z)); this.emit('fx', { type: 'shot', x: e.x, z: e.z, tx: px, tz: pz, sound: e.kind === 'aa' ? 'aashot' : 'tankshot' }); this.emit('fx', { type: 'explosion', x: px, z: pz, size: 1.1, delay: 0.25 }); this.hitBuilding(shootB.id, e.x, e.z, 1); if (!B.asked) { B.asked = true; this.emit('surrender'); } }
        }
        if (e.kind === 'tank' && e.mg <= 0) { const u = S.units.find(u => dist(u.x, u.z, e.x, e.z) < (u.kind === 'moto' ? 30 : 55) && this.los(e.x, e.z, u.x, u.z)); if (u) { e.mg = 3; this.emit('fx', { type: 'rifle', x: e.x, z: e.z, tx: u.x, tz: u.z, sound: 'mg' }); if (Math.random() < (u.kind === 'moto' ? 0.12 : 0.4)) this.hurtUnit(u, 1); } }
      } else if (e.mg <= 0) {
        e.mg = 2; const pw = e.hp / 12; let done = false;
        const u = S.units.find(u => dist(u.x, u.z, e.x, e.z) < 50 && this.los(e.x, e.z, u.x, u.z));
        if (u) { done = true; this.emit('fx', { type: 'rifle', x: e.x, z: e.z, tx: u.x, tz: u.z, sound: 'rifle' }); if (Math.random() < 0.35 * pw) this.hurtUnit(u, 1); }
        if (!done) { const gn = S.guns.find(gn => gn.placed && gn.hp > 0 && gn.crew > 0 && dist(gn.x, gn.z, e.x, e.z) < 45); if (gn) { done = true; this.emit('fx', { type: 'rifle', x: e.x, z: e.z, tx: gn.x, tz: gn.z, sound: 'rifle' }); if (Math.random() < 0.2 * pw) { gn.crew--; this.killGuards(1); if (gn.crew <= 0) { gn.hp = 0; this.toast('gun_lost', {}, { focus: gn }); } this.emit('change'); } } }
        if (!done) for (const d of BUILDINGS) { const s = S.b[d.id]; if (s.dead || !s.post || !s.rev || dRect(d, e.x, e.z) > 45) continue; this.emit('fx', { type: 'rifle', x: e.x, z: e.z, tx: d.x, tz: d.z, sound: 'rifle' }); if (Math.random() < 0.12 * pw) { s.post--; this.killGuards(1); this.emit('change'); } done = true; break; }
        if (!done && shootB && shootB.id === 'hq') { e.hqc = (e.hqc || 0) + 2; if (e.hqc >= 40) { e.hqc = 0; this.emit('fx', { type: 'explosion', x: shootB.x, z: shootB.z0, size: 0.8, sound: 'grenade' }); this.hitBuilding('hq', e.x, e.z, 1); } }
      }
    }
    // hidden firing posts and armed houses
    B.pt = (B.pt || 0) - dt;
    if (B.pt <= 0) {
      B.pt = 1; const pw = this.power();
      for (const d of BUILDINGS) {
        const s = S.b[d.id]; if (s.dead) continue; const n = s.post + Math.min(3, s.weap) * 0.5; if (n <= 0) continue;
        let e = null, bd = 48; for (const x of S.enemies) { if (x.gone) continue; const dd = dRect(d, x.x, x.z); if (dd < bd) { bd = dd; e = x; } } if (!e) continue;
        const ox = Math.max(d.x0, Math.min(d.x1, e.x)), oz = Math.max(d.z0, Math.min(d.z1, e.z));
        if (e.kind === 'tank') {
          if (e.still && g.molotov) { s.mt = (s.mt || 0) + 1; if (s.mt >= 4) { s.mt = 0; s.rev = 1; this.emit('fx', { type: 'molotov', x: ox, z: oz, tx: e.x, tz: e.z, hit: true, sound: 'molotov', high: true }); this.damageEnemy(e, (6 + 1.5 * n) * pw, 'molotov'); } }
          else if (nearestRoad(e.x, e.z).road.narrow && s.ammo > 0) { s.ammo--; s.rev = 1; this.emit('fx', { type: 'rifle', x: ox, z: oz, tx: e.x, tz: e.z, sound: 'rifle', high: true }); this.damageEnemy(e, 0.5 * n * pw, 'guns'); }
        } else if (e.kind === 'inf' && s.ammo > 0) { s.ammo--; s.rev = 1; this.emit('fx', { type: 'rifle', x: ox, z: oz, tx: e.x, tz: e.z, sound: 'rifle', high: true }); this.damageEnemy(e, 0.5 * n * pw, 'guns'); }
        if (s.rev && e.hp > 0 && e.kind === 'tank' && !e.chase && S.sim - (e.hitT || 0) < 8 && e.tgt !== d.id && !this.leninSafe(d.x, d.z) && Math.random() < 0.25) { e.tgt = d.id; e.path = []; }
      }
    }
  }
  hurtUnit(u, n) {
    const S = this.S; n = Math.min(n, u.n); u.n -= n; if (u.mode === 'patrol') S.guard.patrol -= n; this.killGuards(n);
    if (u.n <= 0) { S.units = S.units.filter(x => x !== u); this.toast(u.kind === 'moto' ? 'moto_lost' : 'squad_lost', {}, { quiet: true }); }
    this.emit('change');
  }

  // ---------- endings ----------
  finishEnd() {
    const S = this.S, alive = this.resAlive(), frac = alive / RES.length;
    if (frac <= 0.2 || S.morale < 10 || S.guard.total <= 0) return this.finish('lose', 'lose_text');
    if (frac >= 0.5 && S.morale >= 70 && S.civ >= 12000) return this.finish('win');
    this.finish('mid');
  }
  finish(result, why) { const S = this.S; if (S.over) return; S.over = { result, why }; try { localStorage.removeItem(SAVE_KEY); } catch (e) { } this.emit('over', S.over); }
  surrender() { this.finish('traitor'); }
}
