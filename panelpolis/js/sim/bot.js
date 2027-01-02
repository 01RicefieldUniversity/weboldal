// Panelpolis – egyensúly-teszt: rajzolás nélküli gépi játékosok három stílusban (hanyag, átlagos, gondos).
// A cél (Síkság): hanyag → Gettó vagy csőd; átlagos → 50–65 pont csőd nélkül; gondos → 70 pont fölött.
import { N, DAYS_MONTH, HOUSES, OTHERS, ENTRY, isHouse } from './data.js';
import { Sim, newState } from './sim.js';

const STYLE = {
  sloppy:  { houses: ['ln10', 'ln4'], gap: 0, reserve: 0, sliders: { road: 20, pipe: 20, trash: 20, culture: 0, health: 20, police: 0, guard: 0, tax: 30 }, ins: false },
  average: { houses: ['sov1', 'ln10', 'sov2'], gap: 1, reserve: 120, sliders: { road: 60, pipe: 60, trash: 60, culture: 60, health: 60, police: 60, guard: 0, tax: 30 }, ins: false },
  careful: { houses: ['sov1', 'sov3', 'obuda', 'sov2'], gap: 2, reserve: 160, sliders: { road: 75, pipe: 80, trash: 75, culture: 75, health: 75, police: 75, guard: 50, tax: 30 }, ins: true },
};
const RY = ENTRY.roadY;

export function runBot(styleName, opts = {}) {
  const st = STYLE[styleName], sim = new Sim(newState('plain')), s = sim.s, log = [];
  const rows = [{ x: 8, north: true }, { x: 8, north: false }];
  for (const k in st.sliders) sim.setBudget(k, st.sliders[k]);
  const line = (kind, x0, y0, x1, y1) => { const t = []; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) t.push({ x, y }); return sim.placeLine(kind, t); };
  const has = type => s.buildings.filter(b => b.type === type).length;
  const money = () => s.money - st.reserve;
  let houseI = 0, lastNeed = -99, tramX = 0, road4 = false;

  // egy épület a főút mellé: az északi sor alja az út fölött, a déli sor teteje az út alatt
  function put(type, rowPref, ins) {
    const d = HOUSES[type] || OTHERS[type], price = (HOUSES[type] ? d.price * d.stairs * (ins ? 1.15 : 1) : d.price);
    if (s.money < price) return null;
    const order = rowPref != null ? [rows[rowPref], rows[1 - rowPref]] : rows[0].x <= rows[1].x ? rows : [rows[1], rows[0]];
    for (const r of order) {
      if (r.x + d.w > N - 4) continue;
      const y = r.north ? RY - 2 - d.h : RY + 3, x = r.x;
      line('road', ENTRY.len, RY, Math.min(N - 2, x + d.w + 1), RY);
      line('pipe', ENTRY.len, RY - 2, Math.min(N - 2, x + d.w), RY - 2); line('pipe', ENTRY.len, RY + 2, Math.min(N - 2, x + d.w), RY + 2); line('pipe', ENTRY.len, RY - 1, ENTRY.len, RY + 1);
      const b = sim.place(type, x, y, r.north ? 0 : 2, ins);
      if (!b) { r.x += 1; continue; }
      r.x += d.w + (isHouse(type) ? st.gap : 1);
      if (styleName === 'careful' && isHouse(type)) line('tree', x - 1, r.north ? y - 3 : y + d.h + 2, x + d.w, r.north ? y - 3 : y + d.h + 2);
      return b;
    }
    return null;
  }
  function lotFor(b, kind) {      // parkoló a ház mögé
    const north = b.y < RY, y0 = north ? b.y - 2 : b.y + 2;
    return line(kind, b.x, y0, b.x + 3, y0 + 1);
  }

  function monthly() {
    const yr = sim.year, pop = sim.pop, stairs = sim.stairs, careful = styleName === 'careful', sloppy = styleName === 'sloppy';
    // események
    for (const ev of sim.events) {
      if (ev.t === 'over') log.push('csőd ' + yr);
      if (ev.t !== 'popup') continue;
      const k = ev.key;
      if (k === 'gejzir') { if (!sloppy) sim.repairBurst(0); }
      else if (['reklam', 'beer', 'solar', 'crisis08'].includes(k)) sim.mission(k, careful || (k === 'crisis08' && styleName === 'average' && s.money > 500) || (k === 'beer' && !sloppy));
      else if (!sloppy && st.sliders[k] != null && s.budget[k] < 50) sim.setBudget(k, 50);
      else if (k === 'guard' && !sloppy) sim.setBudget('guard', 40);
    }
    sim.events.length = 0;
    if (!sloppy) while (s.bursts.length && s.money > 10) sim.repairBurst(0);
    if (sloppy && s.money < 0 && sim.canBorrow()) sim.borrow();

    const houses = s.buildings.filter(b => isHouse(b.type)), done = houses.filter(b => b.st === 'done');
    const cap = done.reduce((a, b) => a + HOUSES[b.type].cap * HOUSES[b.type].stairs, 0), building = houses.length - done.length;
    // szolgáltatások: a gondos azonnal, az átlagos kétévente néz körül
    const check = careful || sloppy || (s.day - lastNeed >= 720);
    if (check) {
      lastNeed = s.day; const w = sim.water, need = [], allStairs0 = houses.reduce((a, b) => a + HOUSES[b.type].stairs, 0);
      if (w.need > has('tower') || (sloppy && allStairs0 + 4 > 10 + 10 * has('tower'))) need.push('towerT');
      if (sloppy && allStairs0 >= 24 && !has('treat')) need.push('treat');
      if (w.treatNeed && !has('treat')) need.push('treat');
      if (stairs >= 2 && !has('shop')) need.push('shop');
      if (stairs >= 10 && has('kg') * 10 < stairs * (yr < 1995 ? 1 : 0.5)) need.push('kg');
      if (stairs >= 20 && has('school') * 20 < stairs * (yr < 1995 ? 1 : 0.5)) need.push('school');
      if (stairs > 10 && !has('police')) need.push('police');
      if (stairs >= 15 && has('clinic') * 20 + has('hospital') * 100 < stairs) need.push(stairs > 50 && !has('hospital') ? 'hospital' : 'clinic');
      if (stairs > 10 && has('waste') < (yr >= 1990 ? Math.ceil(stairs / 40) : 1)) need.push('waste');
      if (stairs >= 14 && has('shop') + has('market') < stairs / 12) need.push(careful ? 'shop' : 'market');
      if (careful) {
        if (stairs >= 8 && !has('play')) need.push('play');
        if (stairs >= 16 && !has('foci')) need.push('foci');
        if (stairs >= 24 && !has('culture') && money() > 500) need.push('culture');
        if (stairs >= 30 && !has('library') && money() > 400) need.push('library');
        if (stairs >= 30 && has('play') < 3) need.push('play');
        if (yr >= 1996 && !has('plaza') && money() > 900) need.push('plaza');
        if (yr >= 1996 && has('solarp') < 3 && money() > 400) need.push('solarp');
        if (yr >= 2002 && !has('geo') && money() > 1200) need.push('geo');
        if (yr >= 1985 && !has('hall') && money() > 700) need.push('hall');
      } else {
        if (yr >= 1984 && stairs >= 24 && !has('culture') && money() > 700) need.push('culture');
        if (stairs >= 16 && !has('play')) need.push('play');
      }
      if (sloppy) need.splice(0, need.length, ...need.filter(t => t === 'towerT' || t === 'treat'));
      for (const t of need) {
        if (t === 'towerT') { const n = has('tower'); if (s.money > 40) sim.place('tower', 8 + n * 2, RY - 1, 0); }
        else if (money() > OTHERS[t].price || ['shop', 'kg', 'school', 'police', 'clinic', 'waste', 'treat', 'market'].includes(t)) put(t);
      }
    }
    // parkoló
    if (!sloppy) for (const b of done) if (b.unparked > 0 && !b.botLot) { b.botLot = 1; lotFor(b, careful ? 'lotA' : yr < 1985 ? 'lotD' : 'lotG'); }
    // új ház: ha van igénylő, és a meglévők megteltek
    const full = cap ? pop / cap : 1, allStairs = houses.reduce((a, b) => a + HOUSES[b.type].stairs, 0);
    const subsidy = yr <= 1989, wantHouse = s.demand > (sloppy ? 0 : 100) && building < (subsidy ? 2 : 1) && (sloppy ? allStairs + 2 <= 10 + 10 * has('tower') && (allStairs < 26 || has('treat')) && full > 0.5 : full > 0.8);
    if (wantHouse) {
      const type = st.houses[houseI % st.houses.length], d = HOUSES[type], price = d.price * d.stairs * (st.ins ? 1.15 : 1);
      if (s.money - (sloppy ? 0 : st.reserve + (subsidy ? 0 : price)) >= price && put(type, null, st.ins)) houseI++;
    }
    // út szélesítése, villamos
    if (!sloppy && !road4 && yr >= (careful ? 1980 : 1992) && money() > 320) { road4 = true; line('road4', 0, RY, Math.max(rows[0].x, rows[1].x) + 1, RY); }
    if (!sloppy && yr >= (careful ? 1976 : 1994) && money() > (careful ? 350 : 500)) {
      const end = Math.min(N - 3, Math.max(rows[0].x, rows[1].x));
      if (end > tramX + 10) {
        line('rail', 0, RY + 1, end, RY + 1); for (let x = 10; x <= end; x += 10) line('tstop', x, RY + 1, x, RY + 1); tramX = end;
        if (!s.link.tram) sim.applyPending(), sim.linkCity('tram');
      }
    }
    // felújítás, garázsbolt, karbantartás
    if (!sloppy) for (const b of done) {
      for (const o of sim.houseOptions(b)) {
        if (o.k === 'maint' && money() > o.cost) sim.houseAction(b, 'maint');
        else if (o.k === 'reno' && !o.wait && (careful ? money() > o.cost : yr >= 2010 && b.id % 2 === 0 && money() > o.cost + 300)) sim.houseAction(b, 'reno', o.bit);
        else if (o.k === 'solar' && careful && !o.wait && money() > o.cost + 200) sim.houseAction(b, 'solar', o.bit);
        else if (o.k === 'gshop' && careful && money() > 50) sim.houseAction(b, 'gshop');
        else if (o.k === 'lift' && money() > o.cost) sim.houseAction(b, 'lift');
      }
    }
    if (!sloppy && sim.oldPipes > 20 && money() > sim.pipeRenewCost()) sim.renewPipes();
    if (opts.trace && s.day % 1800 === 0) log.push(`${yr}: pop ${pop}/${cap} pénz ${Math.round(s.money)} elég. ${Math.round(sim.avgSat)} bizt. ${Math.round(s.safety)} havi ${Math.round(s.ledger.net || 0)} | ` + Object.entries(s.ledger).filter(e => Math.abs(e[1]) >= 0.5 && e[0] !== 'net').map(e => e[0] + ' ' + Math.round(e[1])).join(', ') + ` | igény ${Math.round(s.demand)} lh ${stairs}`);
  }

  monthly();
  for (let day = 0; day < 66 * 360 + 2 && !s.over && !s.result; day++) { sim.step(); if (s.day % DAYS_MONTH === 0) monthly(); }
  const R = s.result || sim.evaluate();
  return { style: styleName, over: s.over || '', year: sim.year, total: R.total, kind: s.over ? 'bankrupt' : R.kind, P: R.P, top: R.top.map(t => t.key + (t.good ? '+' : '-')), pop: sim.pop, money: Math.round(s.money), log, sim: opts.keep ? sim : null };
}
export function runAll(n = 3, opts) { const out = []; for (const k of ['sloppy', 'average', 'careful']) for (let i = 0; i < n; i++) out.push(runBot(k, opts)); return out; }
