// Panelpolis – vezérlő: képernyők, eszközök, bevitel, játékhurok.
import { N, UNIT_FT, DAYS_MONTH, DAYS_YEAR, YEAR_SECONDS, START_YEAR, HOUSES, HOUSE_ORDER, OTHERS, PRICE, ECON, ENTRY, BUDGET_KEYS, defOf, isHouse, buildPrice } from './sim/data.js';
import { Sim, newState, FACTORS, BASE_SAT } from './sim/sim.js';
import { World, GHOST_COL } from './render/world.js';
import { Store } from './save.js';
import { LANGS, READY, setLang, t } from './i18n.js';

const $ = (s, r = document) => r.querySelector(s);
const el = html => { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstElementChild; };
const nf = n => Math.round(n).toLocaleString('hu-HU').replace(/[\u00a0\u202f]/g, ' ');
const ft = u => nf(u * UNIT_FT) + ' Ft';
const ftS = u => { const f = u * UNIT_FT; return Math.abs(f) >= 1e6 ? (f / 1e6).toLocaleString('hu-HU', { maximumFractionDigits: 2 }) + ' M Ft' : nf(f) + ' Ft'; };

const canvas = $('#c'), screens = $('#screens'), hud = $('#hud'), modal = $('#modal'), tip = $('#tip'), toasts = $('#toasts'), fileIn = $('#file');
const world = new World(canvas);
const G = { sim: null, speed: 1, paused: true, tool: null, rot: 0, ins: false, sel: null, selLot: null, menu: null, view: null, popQ: [], acc: 0, settings: Store.settings(), progress: Store.progress() };
if (G.settings.quality) world.setQuality(G.settings.quality);
const MAPS = ['plain', 'river', 'hills', 'valley'], PLAYABLE = MAPS;
const BACK = '<a class="csik-vissza" href="../#jatekok"><img src="../assets/logo-jel.svg" alt="" width="19" height="20">← Csík App</a>';

// ================= kezdőképernyők =================
function bg(name) { screens.style.backgroundImage = `url(assets/story/${name}.jpg)`; }
function showLang() {
  bg('start2');
  screens.innerHTML = `${BACK}<div class="scr"><h1>Panelpolis</h1><h2>Válassz nyelvet · Choose language</h2><div class="langs">${LANGS.map(([c, n]) => `<button class="btn" data-l="${c}" ${READY.includes(c) ? '' : 'disabled'}>${n}${READY.includes(c) ? '' : '<small>…</small>'}</button>`).join('')}</div></div>`;
  screens.onclick = async e => { const b = e.target.closest('[data-l]'); if (!b || b.disabled) return; await setLang(b.dataset.l); G.settings.lang = b.dataset.l; Store.setSettings(G.settings); showWelcome(); };
}
function showWelcome() {
  bg('start');
  screens.innerHTML = `<div class="scr"><h1>${t('title')}</h1><div class="sub">${t('subtitle')}</div><div class="welcome"><p>${t('welcome1')}</p><p>${t('welcome2')}</p><p>${t('welcome3')}</p></div><button class="btn main" data-a="next">${t('next')}</button></div>`;
  screens.onclick = e => { if (e.target.closest('[data-a=next]')) showMaps(); };
}
function dateOf(day) { return { y: START_YEAR + Math.floor(day / DAYS_YEAR), m: t('months')[Math.floor((day % DAYS_YEAR) / DAYS_MONTH)] }; }
function showMaps() {
  bg('start'); hud.hidden = true; G.sim = null;
  const done = G.progress.done || {};
  const cards = MAPS.map((m, i) => {
    const lockedBy = i >= 2 && !done[MAPS[i - 1]], playable = PLAYABLE.includes(m), sv = Store.peek(m);
    const note = lockedBy ? t('unlock_' + m) : !playable ? t('laterStage') : '';
    return `<div class="map ${lockedBy || !playable ? 'lock' : ''}"><span class="diff">${i + 1}. ${t('diff_' + m)}</span><h3>${t('map_' + m)}</h3><p>${t('mapd_' + m)}</p>
      ${sv ? `<span class="saved">${t('lastSave', dateOf(sv.day))}</span>` : ''}${note ? `<span class="note">${note}</span>` : ''}
      ${sv && playable ? `<button class="btn main" data-cont="${m}">${t('cont')}</button>` : ''}
      <button class="btn ${sv ? '' : 'main'}" data-new="${m}" ${lockedBy || !playable ? 'disabled' : ''}>${lockedBy ? '🔒 ' + t('locked') : t('newGame')}</button></div>`;
  }).join('');
  screens.innerHTML = `${BACK}<div class="scr"><h2>${t('chooseMap')}</h2><div class="maps">${cards}</div><div class="row"><button class="btn" data-a="file">${t('loadFile')}</button><button class="btn" data-a="back">${t('back')}</button></div></div>`;
  screens.onclick = e => {
    const n = e.target.closest('[data-new]'), c = e.target.closest('[data-cont]'), a = e.target.closest('[data-a]');
    if (c) { const s = Store.loadGame(c.dataset.cont); if (s) startGame(s); else toast(t('badSave')); }
    else if (n && !n.disabled) { const m = n.dataset.new; if (Store.peek(m)) confirmBox(t('overwrite'), () => startGame(newState(m))); else startGame(newState(m)); }
    else if (a && a.dataset.a === 'file') fileIn.click();
    else if (a && a.dataset.a === 'back') showLang();
  };
}
fileIn.onchange = async () => {
  const f = fileIn.files[0]; fileIn.value = ''; if (!f) return;
  try { const s = await Store.readFile(f); if (!PLAYABLE.includes(s.map)) throw 0; closeModal(); startGame(s); Store.saveGame(s); toast(t('t_loaded')); } catch (e) { toast(t('badSave')); }
};

// ================= játék indítása =================
function startGame(state) {
  G.sim = new Sim(state); G.paused = true; G.speed = 1; G.tool = null; G.sel = null; G.selLot = null; G.menu = null; G.acc = 0; G.rot = 0; G.view = null; G.popQ = [];
  world.reset(); world.setWaterView(false); world.setOverlay(null);
  world.cam.tx = -N / 2 + 16; world.cam.tz = ENTRY.roadY - N / 2; world.cam.dist = 44; world.cam.yaw = world.cam.yawT = 0;
  screens.innerHTML = ''; screens.onclick = null;
  buildHud(); hud.hidden = false; world.resize();
  if (state.over) showOver(); else if (state.result && !state.free) showEnd();
}
function saveNow(silent) { if (!G.sim || G.sim.s.over || G.noSave) return; const ok = Store.saveGame(G.sim.s); if (!silent && ok) toast(t('t_saved')); }
addEventListener('pagehide', () => saveNow(true));
document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(true); });

// ================= felület =================
const B = type => ({ kind: 'bld', type }), A = type => ({ kind: 'area', type }), Ln = type => ({ kind: 'line', type }), Pt = type => ({ kind: 'pt', type });
const MENUS = [
  { id: 'houses', ic: '🏢', items: HOUSE_ORDER.map(B) },
  { id: 'transport', ic: '🛣️', items: [Ln('road'), Ln('road4'), Pt('light'), { kind: 'rb', type: 'rb3', r: 1 }, { kind: 'rb', type: 'rb5', r: 2 }, Ln('walk'), Ln('bike'), Ln('resv'), Ln('rail'), Pt('tstop'), Pt('tend'), B('mstop'), Ln('metro'), A('lotD'), A('lotG'), A('lotA'), B('parkhouse'), { kind: 'line', type: 'blast', only: 'rock' }, { kind: 'sign', type: 'sign' }] },
  { id: 'water', ic: '💧', items: [Ln('pipe'), B('tower'), B('treat'), B('reservoir'), { kind: 'line', type: 'dike', only: 'water' }, { kind: 'line', type: 'quay', only: 'water' }] },
  { id: 'energy', ic: '⚡', items: [B('waste'), B('wind'), B('solarp'), B('geo')] },
  { id: 'edu', ic: '🦉', items: [B('kg'), B('school'), B('elder')] },
  { id: 'commerce', ic: '🛒', items: [B('shop'), B('market'), B('souvenir'), B('plaza'), { kind: 'bld', type: 'fish', only: 'water' }] },
  { id: 'police', ic: '🚓', items: [B('police'), B('clinic'), B('hospital'), B('fire')] },
  { id: 'culture', ic: '🎭', items: [B('culture'), B('library'), B('church')] },
  { id: 'park', ic: '🌳', items: [Ln('tree'), A('park'), B('play'), B('fountain'), B('dog'), B('gym'), B('foci'), B('hall'), B('funpark')] },
  { id: 'demolish', ic: '🧨', items: [{ kind: 'demo', type: 'demolish' }] },
  { id: 'economy', ic: '💵' }, { id: 'view', ic: '🗺️' }, { id: 'settings', ic: '⚙️' },
];
function buildHud() {
  hud.innerHTML = `
  <div id="top">
    <div class="stat" id="s-pop" title="${t('tb_pop')}"><i>👥</i><b>0</b></div>
    <div class="stat" id="s-dem" title="${t('tb_demand')}"><i>🧳</i><b>0</b></div>
    <div class="stat" id="s-money" title="${t('tb_money')}"><i>💰</i><b>0</b></div>
    <div class="stat" id="s-safe" title="${t('tb_safety')}"><i>👮</i><b>70%</b></div>
    <div class="stat" id="s-debt" hidden title="${t('tb_debt')}"><i>🏦</i><b></b></div>
    <div class="stat" id="s-date"></div>
    <span class="sp"></span>
    <button class="ib" data-sp="0" title="${t('pause')}">⏸</button><button class="ib txt" data-sp="1">1×</button><button class="ib txt" data-sp="2">2×</button><button class="ib txt" data-sp="4">4×</button>
    <button class="ib" data-a="undo" title="${t('undo')}">↩</button>
    <button class="ib" data-a="rotL" title="${t('rotL')}">⟲</button><button class="ib" data-a="rotR" title="${t('rotR')}">⟳</button>
    <button class="ib" data-a="full" title="${t('fullscreen')}">⛶</button>
  </div>
  <div id="side">${MENUS.map(m => `${m.id === 'demolish' ? '<hr>' : ''}<button class="ib ${m.locked ? 'lockd' : ''}" data-m="${m.id}" title="${t('m_' + m.id)}${m.locked ? ' – ' + t('laterStage') : ''}">${m.ic}</button>`).join('')}</div>
  <div id="sub" hidden></div><div id="info" hidden></div><div id="tut" hidden></div><div id="alert" hidden></div><div id="pausebar" hidden>${t('paused')}</div>`;
  hud.onclick = onHudClick; hud.onchange = e => { if (e.target.id === 'ins') G.ins = e.target.checked; };
  hud.oninput = e => {
    const d = e.target.dataset;
    if (d.bk) { G.sim.setBudget(d.bk, +e.target.value); $('#bv-' + d.bk).textContent = e.target.value + '%'; G.sim.recalcSat(); }
    else if (d.fee != null) { const l = curLot(); if (l) { G.sim.setLotFee(l, +e.target.value); $('#feev').textContent = feeTxt(l.fee); G.sim.recalcSat(); } }
  };
  refreshTop(true); renderTut();
}
function onHudClick(e) {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.sp != null) setSpeed(+d.sp);
  else if (d.a === 'undo') { G.sim.undo(); }
  else if (d.a === 'rotL') world.rotate(-1); else if (d.a === 'rotR') world.rotate(1);
  else if (d.a === 'full') { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => {}); }
  else if (d.m) openMenu(d.m);
  else if (d.tool != null) { const it = MENUS.find(m => m.id === G.menu).items[+d.tool]; setTool(G.tool && G.tool.type === it.type ? null : it); if (innerWidth < 820 && G.tool) $("#sub").hidden = true; }
  else if (d.a === 'closeSub') openMenu(null);
  else if (d.a === 'closeInfo') select(null);
  else if (d.a === 'rotB') { G.rot = (G.rot + 1) % 4; }
  else if (d.a === 'demoSel' && G.sel) { const b2 = G.sel, q = G.sim.demolishQuote(b2.x, b2.y, isWater(b2.type) ? 'water' : ''); if (q) confirmBox(t('demolishAsk', { c: q.cost ? ftS(q.cost) : t('free') }), () => { G.sim.demolish(b2.x, b2.y, isWater(b2.type) ? 'water' : ''); select(null); }); }
  else if (d.a === 'borrow') { if (!G.sim.borrow()) toast(t('loan_no')); refreshPanels(); }
  else if (d.a === 'repay') { if (!G.sim.repay()) toast(t('repay_no')); refreshPanels(); }
  else if (d.ov != null) { G.view = d.ov || null; renderSub(); }
  else if (d.a === 'transit') showTransit();
  else if (d.a === 'clearRock') { const b = G.sim.s.block; if (b) world.focus(b.x, b.y); if (G.sim.clearBlock()) toast(t('t_rockCleared')); else toast(t('why_money')); }
  else if (d.a === 'renew') { if (G.sim.renewPipes()) { toast(t('t_renewed')); renderSub(); } else toast(t('why_money')); }
  else if (d.ho && G.sel) { const go = () => { const r = G.sim.houseAction(G.sel, d.ho, d.bit ? +d.bit : undefined); if (r === 'money') toast(t('why_money')); else if (r === 'nopark') toast(t('ho_nopark'), null, null, 7000); renderInfo(); }; if (d.ho === 'priv') confirmBox(t('ho_privAsk'), go); else go(); }
  else if (d.a === 'convert' && G.sel) { const c = G.sim.convertCost(G.sel); if (c) confirmBox(t('convAsk', { n: t('o_' + c.to), c: ftS(c.cost) }), () => { if (!G.sim.convert(G.sel)) toast(t('why_money')); renderInfo(); }); }
  else if (d.a === 'fest' && G.sel) { G.sim.setFest(G.sim.s.fest.id === G.sel.id ? null : G.sel.id); renderInfo(); }
  else if (d.a === 'fix') fixBurst(0);
  else if (d.a === 'demoLot') { const l = curLot(); if (l && !l.b) confirmBox(t('demolishLotAsk'), () => { for (const k of l.tiles) G.sim.demolish(k % N, (k / N) | 0, ''); select(null); }); }
  else if (d.a === 'tutSkip') { G.sim.s.tut = 99; renderTut(); }
  else if (d.a === 'tutEnd') { G.sim.s.tut = 5; renderTut(); }
}
const isWater = type => type === 'tower' || type === 'treat';
function setSpeed(v) { if (v === 0) G.paused = !G.paused; else { G.speed = v; G.paused = false; } refreshTop(true); }
function showMenu(id) { G.menu = null; openMenu(id); }
function fixBurst(i) { const u = G.sim.s.bursts[i]; if (!u) return; if (G.sim.repairBurst(i)) toast(t('t_fixed')); else toast(t('why_money')); }
function openMenu(id) {
  const m = MENUS.find(x => x.id === id);
  if (id === 'settings') { showSettings(); return; }
  G.menu = G.menu === id ? null : id;
  if (G.menu !== null) select(null);
  setTool(G.menu === 'demolish' ? m.items[0] : null);
}
const layerView = () => G.menu === 'water' ? 'water' : (G.tool && G.tool.type === 'metro') || G.view === 'metro' ? 'metro' : '';
function setTool(tool) { G.tool = tool; world.clearGhost(); tip.hidden = true; renderSub(); }
function itemHtml(it, i) {
  if (it.only && !(it.only === 'water' ? G.sim.hasWater : G.sim.s.map === 'valley')) return '';
  const on = G.tool && G.tool.type === it.type ? 'on' : '';
  if (it.kind === 'bld' && isHouse(it.type)) {
    const d = HOUSES[it.type], fam = it.type.startsWith('ln') ? 'ln' : it.type.startsWith('sov') ? 'sov' : it.type;
    return `<button class="item ${on}" data-tool="${i}"><b>${t('h_' + it.type)}<span>${ftS(d.price)}</span></b><em>${t('floors', { n: d.levels - 1 })} · ${t('stairsN', { n: d.stairs })} · ${t('people', { n: d.cap * d.stairs })} · ${t('monthsN', { n: d.months })}</em><small>${t('hd_' + fam)} (${t('cost')}: ${t('perStair')})</small></button>`;
  }
  const price = it.kind === 'bld' ? OTHERS[it.type].price : it.kind === 'demo' ? null : PRICE[it.type];
  const meta = it.kind === 'bld' ? t('monthsN', { n: OTHERS[it.type].months }) : it.kind === 'line' || it.kind === 'area' ? t('perTile') : '';
  if (it.kind === 'bld') { const av = G.sim.available(it.type); if (!av.ok) return `<button class="item lockd" disabled><b>🔒 ${t('o_' + it.type)}<span>${ftS(price)}</span></b><em>${t('why_' + av.why, { v: av.v })}</em><small>${t('od_' + it.type)}</small></button>`; }
  return `<button class="item ${on}" data-tool="${i}"><b>${t('o_' + it.type)}<span>${price == null ? '10%' : price === 0 ? t('free') : ftS(price)}</span></b>${meta ? `<em>${meta}</em>` : ''}<small>${t('od_' + it.type)}</small></button>`;
}
function renderSub() {
  const sub = $('#sub'); if (!sub) return;
  for (const b of hud.querySelectorAll('#side .ib')) b.classList.toggle('on', b.dataset.m === G.menu);
  world.setLayerView(layerView()); if (!layerView()) world.setOverlay(G.view === 'metro' ? null : G.view);
  if (!G.menu) { sub.hidden = true; return; }
  const m = MENUS.find(x => x.id === G.menu);
  let h = `<h3>${m.ic} ${t('m_' + m.id)}<button class="x" data-a="closeSub">✕</button></h3>`;
  if (m.id === 'economy') {
    const B0 = G.sim.s.budget, noPol = !G.sim.city.police;
    h += BUDGET_KEYS.map(k => `<div class="sl ${k === 'police' && noPol ? 'off' : ''}"><label><span>${t('b_' + k)}</span><b id="bv-${k}">${B0[k]}%</b></label><input type="range" min="0" max="100" step="5" value="${B0[k]}" data-bk="${k}" ${k === 'police' && noPol ? 'disabled' : ''}><small>${t('bd_' + k)}${k === 'police' && noPol ? ' ' + t('b_nopolice') : ''}</small></div>`).join('');
    h += `<button class="item" data-a="transit"><b>🚋 ${t('tr_title')}</b><small>${t('tr_sub')}</small></button><div id="ledger"></div><div id="loan"></div><div class="row2"><button class="btn" data-a="borrow">🏦 ${t('borrow', { a: ftS(ECON.loanStep) })}</button><button class="btn" data-a="repay">${t('repay')}</button></div><p class="note">${t('loanNote')}</p><p class="note">${t('subsidyNote')}</p>`;
  } else if (m.id === 'view') {
    h += [['', 'v_none'], ['sat', 'v_sat'], ['safe', 'v_safe'], ['traffic', 'v_traffic'], ['park', 'v_park'], ['metro', 'v_metro']].map(([k, n]) => `<button class="item ${(G.view || '') === k ? 'on' : ''}" data-ov="${k}"><b>${t(n)}</b>${k ? `<small>${t(n + '_d')}</small>` : ''}</button>`).join('') + `<div class="legend ${G.view === 'safe' ? 'safe' : ''}" ${G.view && G.view !== 'metro' ? '' : 'hidden'}><span>${t('v_low')}</span><i></i><span>${t('v_high')}</span></div>`;
  }
  else {
    if (m.id === 'houses') h += `<label class="chk"><input type="checkbox" id="ins" ${G.ins ? 'checked' : ''}><span>${t('insulation')}<small>${t('insulationD')}</small></span></label><button class="item" data-a="rotB"><b>⟳ ${t('rotateB')}</b></button>`;
    if (m.id === 'water') h += `<p class="note" id="wstat"></p><br>` + (G.sim.oldPipes ? `<button class="item" data-a="renew"><b>🔧 ${t('renew')}<span>${ftS(G.sim.pipeRenewCost())}</span></b><small>${t('renewD', { n: G.sim.oldPipes })}</small></button>` : '');
    if (m.id === 'energy' && G.sim.year >= 1995) h += `<p class="note">${t('energyNote')}</p><br>`;
    if (m.id === 'transport' && G.sim.s.map !== 'plain') h += `<p class="note">${t('terrNote_' + G.sim.s.map)}</p><br>`;
    h += m.items.map(itemHtml).join('');
  }
  sub.innerHTML = h; sub.hidden = false; refreshPanels();
}
function select(b, lotKey = null) { G.sel = b; G.selLot = b ? null : lotKey; world.select(G.sim, b); renderInfo(); }
function curLot() { return G.selLot == null ? null : G.sim.lots.find(l => l.key === G.selLot) || null; }
const feeTxt = v => v ? t('feeV', { a: nf(v * ECON.feeFt) }) : t('free');
const kv = (a, b, cls = '') => `<div class="kv"><span>${a}</span><span class="${cls}">${b}</span></div>`;
function lotInfoHtml(l) {
  const pct = Math.round(100 * l.used / Math.max(1, l.cap)), c = pct < 80 ? '#4ade80' : pct < 100 ? '#fbbf24' : '#f87171';
  let h = kv(t('lot_use'), `${l.used} / ${l.cap}`) + `<div class="bar"><i style="width:${Math.min(100, pct)}%;background:${c}"></i></div>`;
  if (G.sim.year >= 1990) h += `<div class="sl"><label><span>${t('lot_fee')}</span><b id="feev">${feeTxt(l.fee)}</b></label><input type="range" min="0" max="${l.type === 4 ? 20 : 10}" step="1" value="${l.fee}" data-fee="1"><small>${t(l.type === 4 ? 'lot_feeD4' : 'lot_feeD')}</small></div>`;
  else h += `<p class="note">${t('lot_fee1990')}</p>`;
  return h;
}
function renderInfo() {
  const box = $('#info'); if (!box) return;
  if (box.contains(document.activeElement) && document.activeElement.type === 'range') return;
  const lot = curLot();
  if (lot && !lot.b) {
    box.innerHTML = `<h3>${t('o_' + ['', 'lotD', 'lotG', 'lotA'][lot.type])}<button class="x" data-a="closeInfo">✕</button></h3>` + lotInfoHtml(lot) + (lot.type < 3 ? `<p class="note">${t('lot_mud')}</p>` : '') + `<br><button class="btn warn" data-a="demoLot" style="min-height:36px;width:100%">🧨 ${t('demolishIt')}</button>`;
    box.hidden = false; return;
  }
  const b = G.sel; if (!b || !G.sim.byId.has(b.id)) { box.hidden = true; G.sel = null; G.selLot = null; world.select(null); return; }
  const house = isHouse(b.type), d = defOf(b.type), sim = G.sim;
  const st = b.st === 'plan' ? t('st_plan') : b.st === 'build' ? t('st_build', { p: Math.floor(100 * b.prog / (d.months * DAYS_MONTH)) }) : t('st_done');
  let h = `<h3>${t((house ? 'h_' : 'o_') + b.type)}<button class="x" data-a="closeInfo">✕</button></h3><div class="kv"><span>${st}</span><span>${house ? t('stairsN', { n: d.stairs }) : ''}</span></div>`;
  if (!b.rd && b.type !== 'tower' && b.type !== 'treat') h += `<p class="note bad">⚠ ${t('noRoad')}</p>`;
  if (b.mud) h += `<p class="note bad">⚠ ${t('mudRoad')}</p>`;
  if (!b.wt && (house || b.type === 'tower' || b.type === 'treat')) h += `<p class="note bad">⚠ ${t('noWater')}</p>`;
  if (b.closed) h += `<p class="note bad">🔒 ${t('shopClosed')}</p>`;
  if (house) {
    const c = b.sat >= 65 ? '#4ade80' : b.sat >= 40 ? '#fbbf24' : '#f87171';
    h += kv(t('residents'), `${b.pop} / ${d.cap * d.stairs}`) + kv(t('satisfaction'), Math.round(b.sat) + '%') + `<div class="bar"><i style="width:${b.sat}%;background:${c}"></i></div>`;
    if (b.cars) h += kv(t('carsN'), b.unparked ? t('carsNoPlace', { n: b.cars, u: b.unparked }) : b.cars, b.unparked ? 'negv' : '');
    h += kv(t('f_base'), BASE_SAT);
    for (const k of FACTORS) { const v = b.f[k] || 0; h += kv(t('f_' + k), (v > 0 ? '+' : '') + v, v > 0 ? 'pos' : v < 0 ? 'negv' : ''); }
    if (b.ins) h += `<p class="note">✓ ${t('insulated')}</p>`;
    if (b.priv) h += `<p class="note">✓ ${t('ho_isPriv')}</p>`;
    if (b.old) h += `<p class="note bad">⚠ ${t('ho_old')}</p>`;
    if (b.gshop === 2) h += `<p class="note bad">🔒 ${t('ho_gclosed')}</p>`;
    const ops = sim.houseOptions(b);
    if (ops.length) h += `<hr style="border-color:#1d4a2e;margin:8px 0">` + ops.map(o => `<button class="item ho" data-ho="${o.k}" ${o.bit ? `data-bit="${o.bit}"` : ''} ${o.wait ? 'disabled' : ''}><b>${t('ho_' + o.k, { n: (o.i || 0) + 1 })}${o.k === 'ad' ? ` <i>${t(o.on ? 'on' : 'off')}</i>` : ''}<span>${o.wait ? t('ho_wait') : o.cost < 0 ? '+' + ftS(-o.cost) : o.cost ? ftS(o.cost) : ''}</span></b></button>`).join('');
  } else if (b.st === 'done') {
    if (d.cap) { const all = sim.city[d.cap[0]], need = sim.stairs; h += kv(t('cap_' + d.cap[0]), t('capV', { a: d.cap[1] })) + kv(t('cap_all'), `${all} / ${need}`, all < need ? 'negv' : 'pos'); }
    if (d.aura) h += kv(t('auraR'), t('tilesN', { n: d.aura[2] }));
    if (d.up) h += kv(t('l_upkeep'), '−' + ftS(d.up), 'negv');
    if (b.type === 'parkhouse') { const l = sim.lots.find(x => x.b === b); if (l) { G.selLot = l.key; h += lotInfoHtml(l); } }
    const cv = sim.convertCost(b); if (cv) h += `<button class="item ho" data-a="convert"><b>${t('conv', { n: t('o_' + cv.to) })}<span>${ftS(cv.cost)}</span></b></button>`;
    if (sim.s.fest.on && (b.type === 'culture' || b.type === 'funpark')) h += `<button class="item ho" data-a="fest"><b>🍺 ${t('festHere')} <i>${t(sim.s.fest.id === b.id ? 'on' : 'off')}</i></b></button>`;
    if (d.power) h += kv(t('powerOut'), t('powerV', { n: d.power }));
    if (d.auto) h += `<p class="note">${t('nbNote')}</p>`;
    if (b.type === 'mstop') h += `<p class="note">${t('mstopNote')}</p>`;
    if (b.type === 'police') h += `<p class="note">${t('policeNote')}</p>`;
    if (b.type === 'waste') h += `<p class="note">${t('wasteNote')}</p>`;
  }
  h += `<br><button class="btn warn" data-a="demoSel" style="min-height:36px;width:100%">🧨 ${t('demolishIt')}</button>`;
  box.innerHTML = h; box.hidden = false;
}
function refreshTop(force) {
  const sim = G.sim; if (!sim || !$('#top')) return;
  $('#s-pop b').textContent = nf(sim.pop); $('#s-dem b').textContent = nf(sim.s.demand);
  $('#s-money b').textContent = ft(sim.s.money); $('#s-money').classList.toggle('neg', sim.s.money < 0);
  const db = $('#s-debt'); db.hidden = !(sim.s.debt > 0); if (sim.s.debt > 0) db.querySelector('b').textContent = '−' + ftS(sim.s.debt);
  const al = $('#alert'), bu = sim.s.bursts.length, ng = sim.s.neg;
  const ah = (bu ? `<button class="btn warn" data-a="fix">💦 ${t('al_burst', { n: bu, c: ftS(PRICE.repair) })}</button>` : '') + (sim.s.block ? `<button class="btn warn" data-a="clearRock">🪨 ${t('al_rock', { c: ftS(PRICE.rockClear) })}</button>` : '') + (ng ? `<span>⚠ ${t('al_debt', { n: 12 - ng })}</span>` : '');
  if (al.dataset.h !== ah) { al.dataset.h = ah; al.innerHTML = ah; al.hidden = !ah; }
  const sf = Math.round(sim.s.safety), sb = $('#s-safe b'); sb.textContent = sf + '%'; sb.style.color = `hsl(${sf * 2.1},85%,62%)`;
  const y = sim.year, mo = sim.month, era = y < 1980 ? 1 : y < 1990 ? 2 : y < 2001 ? 3 : y < 2016 ? 4 : 5;
  $('#s-date').innerHTML = `${y}. ${t('months')[mo]}<small>${t('seasons')[mo < 2 || mo === 11 ? 0 : mo < 5 ? 1 : mo < 8 ? 2 : 3]} · ${t('era' + era)}</small>`;
  hud.querySelector('[data-a=undo]').disabled = !sim.canUndo();
  if (force) { for (const b of hud.querySelectorAll('[data-sp]')) b.classList.toggle('on', +b.dataset.sp === 0 ? G.paused : (!G.paused && +b.dataset.sp === G.speed)); $('#pausebar').hidden = !G.paused; }
}
function refreshPanels() {
  const sim = G.sim; if (!sim) return;
  const ws = $('#wstat'); if (ws) { const w = sim.water; ws.textContent = t('waterStat', { s: w.stairs, t: w.towers, n: w.need, p: Math.round(w.pressure * 100), tr: !w.treatNeed ? t('treat_no') : w.treatOk ? t('treat_ok') : t('treat_miss') }); ws.classList.toggle('bad', w.pressure < 1 || !w.treatOk); }
  const lg = $('#ledger'); if (lg) {
    const L = sim.s.ledger, row = (k, v, neg) => v || k === 'net' || k === 'rent' ? `<div class="kv"><span>${t('l_' + k)}</span><span class="${neg ? 'negv' : 'pos'}">${neg ? '−' : '+'}${ftS(Math.abs(v))}</span></div>` : '';
    lg.innerHTML = `<p class="note">${t('ledger')}</p>` + row('rent', L.rent || 0) + row('tax', L.tax) + row('parking', L.parking) + row('tickets', L.tickets) + row('ads', L.ads) + row('fest', L.fest) + row('subsidy', L.subsidyShown) + (L.energy < 0 ? row('energyInc', -L.energy) : '') + [L.energy > 0 ? 'energy' : '', 'transit', 'road', 'pipe', 'trash', 'culture', 'health', 'police', 'guard', 'upkeep', 'interest'].filter(k => k).map(k => row(k, L[k], 1)).join('') + `<hr style="border-color:#1d4a2e">` + row('net', L.net || 0, L.net < 0);
    $('#loan').innerHTML = kv(t('debt'), ftS(sim.s.debt), sim.s.debt ? 'negv' : '') + kv(t('loanLimit'), ftS(sim.loanLimit)) + kv(t('roadCond'), Math.round(sim.s.roadCond) + '%') + kv(t('cleanliness'), Math.round(sim.s.clean) + '%');
  }
  if (G.sel || G.selLot != null) renderInfo();
}

// ---- bevezető ----
function tutCheck() {
  const sim = G.sim, s = sim.s; if (s.map !== 'plain' || s.tut >= 4) return;
  let roads = -ENTRY.len, pipes = -ENTRY.len;
  for (let k = 0; k < N * N; k++) { if (s.road[k]) roads++; if (s.pipe[k]) pipes++; }
  for (const p of s.pend) { if (p.k === 'road') roads++; if (p.k === 'pipe') pipes++; }
  const ok = [roads >= 4, pipes >= 4, s.buildings.some(b => isHouse(b.type)), s.buildings.some(b => b.type === 'shop')][s.tut];
  if (ok) { s.tut++; renderTut(); }
}
function renderTut() {
  const box = $('#tut'), s = G.sim.s; if (!box) return;
  if (s.map !== 'plain' || s.tut > 4) { box.hidden = true; return; }
  box.innerHTML = `<h4><span>${t('tut_title')}</span><span>${t('tut_step', { a: Math.min(5, s.tut + 1), b: 5 })}</span></h4><p>${t('tut_' + s.tut)}</p>${s.tut === 0 ? `<p class="note">${t('help_controls')}</p><br>` : ''}<button class="btn" style="min-height:32px;font-size:13px" data-a="${s.tut === 4 ? 'tutEnd' : 'tutSkip'}">${s.tut === 4 ? t('tut_end') : t('tut_skip')}</button>`;
  box.hidden = false;
}

// ---- üzenetek és ablakok ----
function toast(text, btn, fn, ms = 4200) {
  const e = el(`<div class="toast"><span></span>${btn ? `<button>${btn}</button>` : ''}</div>`); e.firstChild.textContent = text;
  if (btn) e.querySelector('button').onclick = () => { e.remove(); fn(); };
  toasts.appendChild(e); while (toasts.children.length > 4) toasts.firstChild.remove();
  setTimeout(() => e.remove(), ms);
}
function openModal(html) { modal.innerHTML = `<div class="dlg">${html}</div>`; modal.hidden = false; return modal.firstChild; }
function closeModal() { modal.hidden = true; modal.innerHTML = ''; }
function confirmBox(text, yes) {
  const d = openModal(`<p style="color:#f3faf5">${text}</p><div class="row"><button class="btn main" data-y>${t('yes')}</button><button class="btn" data-n>${t('no')}</button></div>`);
  d.onclick = e => { if (e.target.closest('[data-y]')) { closeModal(); yes(); } else if (e.target.closest('[data-n]')) closeModal(); };
}
const POP = { road: 'katyu', trash: 'trash', culture: 'nonkultur', health: 'med', police: 'police', guard: 'guard', parking: 'parkolo', souvenir: 'szuvenir', gejzir: 'gejzir', bank: 'bank', reklam: 'reklam', beer: 'beer', solar: 'solar', reco: 'reco', lift: 'lift', crisis08: 'bank' };
const MISSION = { reklam: 1, beer: 1, solar: 1, crisis08: 1 }, INFO_POP = { reco: 1, lift: 1 };
const POP_MENU = { road: 'economy', trash: 'economy', culture: 'economy', health: 'economy', guard: 'economy', parking: 'transport', souvenir: 'commerce', bank: 'economy' };
function showPopup(ev) {
  const k = ev.key, sim = G.sim;
  if (k === 'gejzir') world.focus(ev.x, ev.y);
  const d = openModal(`<img class="story" src="assets/story/${POP[k]}.jpg" alt=""><h3>${t('p_' + k + '_t')}</h3><p>${t('p_' + k + '_d')}</p><div class="row">${INFO_POP[k] ? `<button class="btn main" data-n>${t('close')}</button>` : `<button class="btn main" data-y>${t(MISSION[k] ? 'p_yes' : 'p_' + k + '_y')}${MISSION[k] && sim.missionCost(k) ? ' (' + ftS(sim.missionCost(k)) + ')' : ''}</button><button class="btn" data-n>${t('p_no')}</button>`}</div>`);
  d.classList.add('pop');
  d.onclick = e => {
    if (e.target.closest('[data-n]')) { closeModal(); if (MISSION[k]) sim.mission(k, false); }
    else if (e.target.closest('[data-y]')) {
      closeModal();
      if (MISSION[k]) { if (!sim.mission(k, true)) { toast(t('why_money')); sim.mission(k, false); } else { toast(t('p_' + k + '_ok')); if (k === 'solar') world.eclipse(); } return; }
      if (k === 'gejzir') fixBurst(sim.s.bursts.findIndex(u => u.x === ev.x && u.y === ev.y));
      else if (k === 'police') showMenu(sim.city.police ? 'economy' : 'police');
      else if (k === 'guard') { sim.setBudget('guard', Math.max(50, sim.s.budget.guard)); showMenu('economy'); }
      else showMenu(POP_MENU[k]);
    }
  };
}
function showEnd() {
  const sim = G.sim, s = sim.s, R = s.result, img = R.kind === 'win' ? 'endwin' : R.kind === 'sleep' ? 'endgop' : 'trash';
  if (R.kind !== 'ghetto') { G.progress.done = { ...(G.progress.done || {}), [s.map]: true }; Store.setProgress(G.progress); }
  const rows = [['sat', 30], ['safe', 20], ['occ', 15], ['jobs', 20], ['cond', 15]].map(([k, m]) => `<div class="kv"><span>${t('e_' + k)}</span><span>${R.P[k].toLocaleString('hu-HU')} / ${m}</span></div><div class="bar"><i style="width:${100 * R.P[k] / m}%;background:#4ade80"></i></div>`).join('');
  const d = openModal(`<img class="story" src="assets/story/${img}.jpg" alt=""><h3>${t('e_' + R.kind + '_t')} – ${R.total} ${t('e_pts')}</h3><p>${t('e_' + R.kind + '_d')}</p><div class="endbox">${rows}
    ${R.top.length ? `<h4>${t('e_top')}</h4>` + R.top.map(x => `<p class="note ${x.good ? 'good' : 'bad'}">${x.good ? '✓' : '✗'} ${t('d_' + x.key + (x.good ? '_g' : '_b'))}</p>`).join('') : ''}
    <p class="note">${t(R.kind === 'ghetto' ? 'e_notdone' : 'e_done')}</p>
    <label class="chk"><input type="checkbox" id="noCrisis"><span>${t('e_nocrisis')}</span></label>${s.map === 'plain' ? `<p class="note">${t('e_money')}</p>` : ''}</div>
    <div class="col"><button class="btn main" data-a="free">${t('e_free')}</button><button class="btn" data-a="menu">${t('set_menu')}</button></div>`);
  d.classList.add('pop');
  d.onclick = e => { const a = e.target.closest('[data-a]'); if (!a) return; if (a.dataset.a === 'free') { s.free = 1; s.noCrisis = d.querySelector('#noCrisis').checked ? 1 : 0; closeModal(); saveNow(true); } else { closeModal(); saveNow(true); showMaps(); } };
}
function showOver() {
  const m = G.sim.s.map, y = Store.loadYear(m);
  const d = openModal(`<img class="story" src="assets/story/bank.jpg" alt=""><h3>${t('over_t')}</h3><p>${t('over_d')}</p><div class="col">${y ? `<button class="btn main" data-a="year">${t('over_year', { y: dateOf(y.day).y - 1 })}</button>` : ''}<button class="btn" data-a="menu">${t('set_menu')}</button></div>`);
  d.classList.add('pop');
  d.onclick = e => { const a = e.target.closest('[data-a]'); if (!a) return; closeModal(); if (a.dataset.a === 'year') { Store.saveGame(y); startGame(y); } else { if (y) Store.saveGame(y); else Store.clear(m); showMaps(); } };
}
function showTransit() {
  const sim = G.sim, modes = ['tram', 'metro'].filter(m => sim.tr[m].active);
  const hrs = v => Array.from({ length: 24 }, (_, i) => `<option value="${i}" ${i === v ? 'selected' : ''}>${i}:00</option>`).join('');
  const sl = (m, k, min, max, step, val, txt) => `<div class="sl"><label><span>${t('tr_' + k)}</span><b data-v="${m}.${k}">${txt}</b></label><input type="range" min="${min}" max="${max}" step="${step}" value="${val}" data-tm="${m}" data-tk="${k}"></div>`;
  const fmt = (k, v) => k === 'head' ? t('tr_min', { n: v }) : k === 'price' ? (+v ? v + ' Ft' : t('free')) : v + '%';
  const body = modes.length ? modes.map(m => { const c = sim.s.transit[m], T = sim.tr[m], l = c.last || { riders: 0, inc: 0, cost: 0 };
    return `<h4>${m === 'tram' ? '🚋' : '🚇'} ${t('tr_' + m)} <small>${t(T.city ? 'tr_city' : 'tr_local')}</small></h4>
      <div class="kv"><span>${t('tr_hours')}</span><span><select data-tm="${m}" data-tk="from">${hrs(c.from)}</select> – <select data-tm="${m}" data-tk="to">${hrs(c.to)}</select></span></div>
      ${sl(m, 'head', 2, 120, 1, c.head, fmt('head', c.head))}${sl(m, 'stopClean', 0, 100, 5, c.stopClean, c.stopClean + '%')}${sl(m, 'vehClean', 0, 100, 5, c.vehClean, c.vehClean + '%')}${sl(m, 'price', 0, 200, 5, c.price, fmt('price', c.price))}
      <label class="chk"><input type="checkbox" data-tm="${m}" data-tk="pause" ${c.pause ? 'checked' : ''}><span>${t('tr_pause')}<small>${t('tr_pauseD')}</small></span></label>
      ${kv(t('tr_riders'), nf(l.riders))}${kv(t('l_tickets'), '+' + ftS(l.inc), 'pos')}${kv(t('l_transit'), '−' + ftS(l.cost), 'negv')}`; }).join('<hr style="border-color:#1d4a2e;margin:12px 0">') : `<p>${t('tr_none')}</p>`;
  const d = openModal(`<h3>🚋 ${t('tr_title')}</h3>${body}<p class="note">${t('tr_note')}</p><br><div class="row"><button class="btn main" data-a="close">${t('close')}</button></div>`);
  d.classList.add('tr');
  d.onclick = e => { if (e.target.closest('[data-a=close]')) closeModal(); };
  d.oninput = e => { const x = e.target.dataset; if (!x.tm) return; const v = e.target.type === 'checkbox' ? e.target.checked : +e.target.value; sim.setTransit(x.tm, x.tk, v); const lab = d.querySelector(`[data-v="${x.tm}.${x.tk}"]`); if (lab) lab.textContent = fmt(x.tk, v); };
}
function askSign(x, y) {
  const cur = G.sim.s.signs.find(g => g.x === x && g.y === y);
  const d = openModal(`<h3>🪧 ${t('o_sign')}</h3><p>${t('sign_ask')}</p><input type="text" id="signName" maxlength="28" value="${cur ? cur.name.replace(/"/g, '&quot;') : ''}" placeholder="${t('sign_ph')}"><br><br><div class="row"><button class="btn main" data-y>${t('ok')}</button>${cur ? `<button class="btn warn" data-del>${t('sign_del')}</button>` : ''}<button class="btn" data-n>${t('cancel')}</button></div>`);
  const inp = d.querySelector('#signName'); setTimeout(() => inp.focus(), 50);
  const done = () => { G.sim.setSign(x, y, inp.value.trim()); closeModal(); };
  inp.onkeydown = e => { if (e.key === 'Enter') done(); e.stopPropagation(); };
  d.onclick = e => { if (e.target.closest('[data-y]')) done(); else if (e.target.closest('[data-del]')) { G.sim.setSign(x, y, ''); closeModal(); } else if (e.target.closest('[data-n]')) closeModal(); };
}
function askLink(mode) {
  const c = G.sim.linkCost(mode);
  confirmBox(t('link_ask', { c: ftS(c) }), () => { if (G.sim.linkCity(mode)) toast(t('link_ok')); else toast(t('why_money')); });
}
function showSettings() {
  const q = world.quality;
  const d = openModal(`<h3>⚙️ ${t('m_settings')}</h3>
    <p style="margin-bottom:6px">${t('set_quality')}</p><div class="seg">${['low', 'med', 'high'].map(k => `<button class="btn ${k === q ? 'on' : ''}" data-q="${k}">${t('q_' + k)}</button>`).join('')}</div>
    <p class="note" style="margin-bottom:14px">${t('set_res', { r: world.renderInfo })}</p>
    <div class="col"><button class="btn" data-a="save">💾 ${t('set_save')}</button><button class="btn" data-a="export">⬇ ${t('set_export')}</button><button class="btn" data-a="import">⬆ ${t('set_import')}</button>
    <button class="btn" data-a="tut">🎓 ${t('set_tut')}</button><button class="btn" data-a="info">ℹ ${t('info')}</button><button class="btn" data-a="menu">${t('set_menu')}</button>
    <button class="btn" data-a="csik">← Csík App</button><button class="btn main" data-a="close">${t('close')}</button></div><p class="note">${t('set_audio')}</p>`);
  d.onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
    if (b.dataset.q) { world.setQuality(b.dataset.q); G.settings.quality = b.dataset.q; Store.setSettings(G.settings); showSettings(); }
    else if (a === 'save') { saveNow(); closeModal(); }
    else if (a === 'export') { saveNow(true); Store.download(G.sim.s, G.sim.year); }
    else if (a === 'import') fileIn.click();
    else if (a === 'tut') { G.sim.s.tut = 0; renderTut(); closeModal(); }
    else if (a === 'info') showInfo();
    else if (a === 'menu') { saveNow(true); closeModal(); showMaps(); }
    else if (a === 'csik') { saveNow(true); location.href = '../#jatekok'; }
    else if (a === 'close') closeModal();
  };
}
function showInfo() {
  const d = openModal(`<h3>ℹ ${t('title')}</h3><div class="cred"><b>${t('i_released')}:</b> ${t('i_released_v')}<br><b>${t('i_credits')}:</b> Csík Dániel<br><b>${t('i_sounds')}:</b> Pixabay<br><b>${t('i_code')}:</b> Fable 5.2<br><br>
    Web: <a href="https://csik.app" target="_blank" rel="noopener">csik.app</a><br>X: <a href="https://x.com/pol_apost" target="_blank" rel="noopener">x.com/pol_apost</a><br><b>${t('i_support')}:</b> Revolut @csik_d</div>
    <img class="logo" src="../assets/logo.svg" alt="Csík App"><br><div class="row"><button class="btn main" data-a="close">${t('close')}</button></div>`);
  d.onclick = e => { if (e.target.closest('[data-a=close]')) showSettings(); };
}

// ================= bevitel =================
const ptrs = new Map(); let drag = null, lastPtr = null;
function pathL(a, b) {
  const out = [], sx = Math.sign(b.x - a.x), sy = Math.sign(b.y - a.y);
  if (Math.abs(b.x - a.x) >= Math.abs(b.y - a.y)) { for (let x = a.x; x !== b.x; x += sx) out.push({ x, y: a.y }); for (let y = a.y; y !== b.y; y += sy) out.push({ x: b.x, y }); }
  else { for (let y = a.y; y !== b.y; y += sy) out.push({ x: a.x, y }); for (let x = a.x; x !== b.x; x += sx) out.push({ x, y: b.y }); }
  out.push({ x: b.x, y: b.y }); return out;
}
function rectT(a, b) { const out = [], x0 = Math.min(a.x, b.x), x1 = Math.min(Math.max(a.x, b.x), x0 + 23), y0 = Math.min(a.y, b.y), y1 = Math.min(Math.max(a.y, b.y), y0 + 23); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) out.push({ x, y }); return out; }
const dragTiles = (tool, a, b) => tool.kind === 'area' ? rectT(a, b) : pathL(a, b);
function anchor(tile, type) { const z = G.sim.size(type, G.rot); return { x: Math.round(tile.fx - z.w / 2), y: Math.round(tile.fy - z.h / 2) }; }
function showTip(e, text, bad) { tip.textContent = text; tip.classList.toggle('bad', !!bad); tip.style.left = Math.min(innerWidth - 220, e.clientX + 18) + 'px'; tip.style.top = (e.clientY + 18) + 'px'; tip.hidden = false; }
function hover(e) {
  const sim = G.sim, tool = G.tool; lastPtr = e;
  if (!sim || !tool) { world.clearGhost(); tip.hidden = true; return; }
  const tile = world.tileAt(e.clientX, e.clientY); if (!tile) return;
  if (tool.kind === 'bld') {
    const a = anchor(tile, tool.type), c = sim.canPlace(tool.type, a.x, a.y, G.rot, G.ins && isHouse(tool.type));
    world.ghostMesh.visible = false; world.ghostBuilding(sim, tool.type, a.x, a.y, G.rot, c.ok);
    showTip(e, c.ok ? ftS(c.cost) : `${ftS(c.cost)} – ${t('why_' + c.why, { v: c.v })}`, !c.ok);
  } else if (tool.kind === 'line' || tool.kind === 'area') {
    const tiles = drag && drag.mode === 'line' ? dragTiles(tool, drag.a, tile) : [tile], q = sim.lineQuote(tool.type, tiles);
    world.ghostBox.visible = world.ghostArrow.visible = false;
    world.ghostTiles(q.good, q.bad, tool.kind === 'area' ? 0.48 : tool.type === 'pipe' || tool.type === 'metro' ? 0.16 : tool.type === 'tree' || tool.type === 'rail' || tool.type === 'walk' || tool.type === 'bike' ? 0.25 : tool.type === 'road4' ? 0.46 : 0.34, tool.type === 'pipe' ? GHOST_COL.pipe : GHOST_COL.ghost);
    showTip(e, q.ok ? (q.cost ? ftS(q.cost) : t('free')) : (q.good.length ? ftS(q.cost) + ' – ' : '') + t('why_' + (q.why || 'occupied')), !q.ok);
  } else if (tool.kind === 'pt') {
    const q = sim.lineQuote(tool.type, [tile]);
    world.ghostBox.visible = world.ghostArrow.visible = false; world.ghostTiles(q.good, q.bad, 0.3);
    showTip(e, q.ok ? ftS(q.cost) : t('why_' + (q.why || 'occupied')), !q.ok);
  } else if (tool.kind === 'rb') {
    const q = sim.rbQuote(tool.r, tile.x, tile.y);
    world.ghostBox.visible = world.ghostArrow.visible = false; world.ghostRect(tile.x - tool.r, tile.y - tool.r, tool.r * 2 + 1, tool.r * 2 + 1, q.ok ? GHOST_COL.ghost : GHOST_COL.bad);
    showTip(e, q.ok ? ftS(q.cost) + (q.had ? ' – ' + t('rb_slow') : '') : `${ftS(q.cost)} – ${t('why_' + q.why)}`, !q.ok);
  } else if (tool.kind === 'sign') {
    const ok = !!sim.s.road[tile.y * N + tile.x];
    world.ghostBox.visible = world.ghostArrow.visible = false; world.ghostTiles(ok ? [tile] : [], ok ? [] : [tile], 0.3);
    showTip(e, ok ? t('sign_tip') : t('sign_road'), !ok);
  } else if (tool.kind === 'demo') {
    const q = sim.demolishQuote(tile.x, tile.y, layerView());
    world.ghostBox.visible = world.ghostArrow.visible = false;
    if (!q) { world.ghostMesh.visible = false; tip.hidden = true; return; }
    if (q.k === 'dBld') { const b = sim.byId.get(q.id), z = sim.size(b.type, b.rot); world.ghostRect(b.x, b.y, z.w, z.h); } else if (q.k === 'dRb') world.ghostRect(q.x - q.r, q.y - q.r, q.r * 2 + 1, q.r * 2 + 1); else world.ghostRect(tile.x, tile.y, 1, 1);
    showTip(e, '🧨 ' + (q.cost ? ftS(q.cost) : t('free')), q.cost > sim.s.money);
  }
}
canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('pointerdown', e => {
  if (!G.sim) return;
  try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* szintetikus esemény */ } ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; drag = { mode: 'pinch', d: Math.hypot(a.x - b.x, a.y - b.y), cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 }; world.clearGhost(); tip.hidden = true; return; }
  const tile = world.tileAt(e.clientX, e.clientY);
  if (e.button === 1 || e.button === 2) { drag = { mode: 'pan', x: e.clientX, y: e.clientY }; return; }
  if (!G.tool) { drag = { mode: 'pan', x: e.clientX, y: e.clientY, click: true, sx: e.clientX, sy: e.clientY }; return; }
  if (!tile) return;
  if (G.tool.kind === 'line' || G.tool.kind === 'area') drag = { mode: 'line', a: tile };
  else if (G.tool.kind === 'demo') { drag = { mode: 'demo', last: '' }; demoAt(tile); }
  else if (G.tool.kind === 'bld') drag = { mode: 'bld' };
  else drag = { mode: 'pt' };
  hover(e);
});
function demoAt(tile) { const key = tile.x + ',' + tile.y; if (drag.last === key) return; drag.last = key; const q = G.sim.demolishQuote(tile.x, tile.y, layerView()); if (q && (q.k !== 'dBld' || drag.first !== false)) { G.sim.demolish(tile.x, tile.y, layerView()); if (q.k === 'dBld') drag.first = false; } }
canvas.addEventListener('pointermove', e => {
  const p = ptrs.get(e.pointerId); if (p) { p.x = e.clientX; p.y = e.clientY; }
  if (!G.sim) return;
  if (drag && drag.mode === 'pinch' && ptrs.size >= 2) {
    const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y), cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
    world.zoom(drag.d / Math.max(1, d)); world.pan(cx - drag.cx, cy - drag.cy); drag.d = d; drag.cx = cx; drag.cy = cy; return;
  }
  if (drag && drag.mode === 'pan') { world.pan(e.clientX - drag.x, e.clientY - drag.y); drag.x = e.clientX; drag.y = e.clientY; if (drag.click && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 6) drag.click = false; return; }
  if (drag && drag.mode === 'demo') { const tile = world.tileAt(e.clientX, e.clientY); if (tile) demoAt(tile); }
  hover(e);
});
function pointerEnd(e) {
  ptrs.delete(e.pointerId);
  const d = drag; if (!d || !G.sim) { drag = null; return; }
  if (d.mode === 'pinch') { if (ptrs.size < 2) drag = null; return; }
  drag = null;
  if (e.type === 'pointercancel') return;
  const tile = world.tileAt(e.clientX, e.clientY);
  if (d.mode === 'pan' && d.click && tile) { const b = G.sim.buildingAt(tile.x, tile.y), bi = G.sim.s.bursts.findIndex(u => Math.abs(u.x - tile.x) <= 1 && Math.abs(u.y - tile.y) <= 1), l = b ? null : G.sim.lotAt(tile.x, tile.y);
    if (bi >= 0) confirmBox(t('fixAsk', { c: ftS(PRICE.repair) }), () => fixBurst(bi));
    else { select(b || null, l ? l.key : null); if ((b || l) && G.menu !== 'view') { G.menu = null; renderSub(); } } }
  else if (d.mode === 'line' && tile && G.tool) { const r = G.sim.placeLine(G.tool.type, dragTiles(G.tool, d.a, tile)); if (r && r.edge) askLink(r.mode); hover(e); }
  else if (d.mode === 'pt' && tile && G.tool) { const tl = G.tool; if (tl.kind === 'pt') G.sim.placeLine(tl.type, [tile]); else if (tl.kind === 'rb') G.sim.placeRb(tl.r, tile.x, tile.y); else if (tl.kind === 'sign' && G.sim.s.road[tile.y * N + tile.x]) askSign(tile.x, tile.y); hover(e); }
  else if (d.mode === 'bld' && tile && G.tool) { const a = anchor(tile, G.tool.type); G.sim.place(G.tool.type, a.x, a.y, G.rot, G.ins && isHouse(G.tool.type)); hover(e); }
  if (e.pointerType === 'touch') { world.clearGhost(); tip.hidden = true; }
}
canvas.addEventListener('pointerup', pointerEnd); canvas.addEventListener('pointercancel', pointerEnd);
canvas.addEventListener('pointerleave', () => { if (!drag) { world.clearGhost(); tip.hidden = true; } });
canvas.addEventListener('wheel', e => { e.preventDefault(); if (G.sim) world.zoom(Math.exp(Math.sign(e.deltaY) * Math.min(0.25, Math.abs(e.deltaY) * 0.002 + 0.06))); }, { passive: false });
const keys = new Set();
addEventListener('keydown', e => {
  if (!G.sim || !modal.hidden || e.target.tagName === 'INPUT') { if (e.key === 'Escape' && !modal.hidden) closeModal(); return; }
  const k = e.key.toLowerCase();
  if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); G.sim.undo(); return; }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (k === ' ') { e.preventDefault(); setSpeed(0); }
  else if (k === 'q') world.rotate(-1); else if (k === 'e') world.rotate(1);
  else if (k === 'r') { G.rot = (G.rot + 1) % 4; if (lastPtr) hover(lastPtr); }
  else if (k === 'escape') { if (G.tool) setTool(null); else if (G.menu) openMenu(G.menu); else select(null); }
  else if (k === '1') setSpeed(1); else if (k === '2') setSpeed(2); else if (k === '4' || k === '3') setSpeed(4);
  else keys.add(k);
});
addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
addEventListener('blur', () => keys.clear());
addEventListener('resize', () => world.resize());
document.addEventListener('fullscreenchange', () => world.resize());

// ================= játékhurok =================
let last = performance.now(), uiT = 0, fpsN = 0, fpsT = 0, slow = 0, fpsAsked = false;
function drainEvents() {
  const sim = G.sim;
  for (const ev of sim.events) {
    if (ev.t === 'done') { const b = sim.byId.get(ev.id); if (b) toast(t('t_done', { n: t((isHouse(b.type) ? 'h_' : 'o_') + b.type) })); }
    else if (ev.t === 'subsidy') toast(t('t_subsidy', { a: ftS(ev.amount) }));
    else if (ev.t === 'year') { saveNow(true); Store.saveYear(sim.s); toast(t('t_autosave', { y: ev.year - 1 })); }
    else if (ev.t === 'popup') { if (!G.popQ.some(p => p.key === ev.key)) G.popQ.push(ev); }
    else if (ev.t === 'closed') { const b = sim.byId.get(ev.id); if (b) toast(t('t_closed', { n: ev.g ? t('ho_gshopN') : t('o_' + b.type) })); }
    else if (ev.t === 'floodWarn') toast('🌊 ' + t('t_floodWarn'), null, null, 14000);
    else if (ev.t === 'flood') toast('🌊 ' + (ev.n || ev.roads ? t('t_flood', { n: ev.n, c: ftS(ev.cost) }) : t('t_floodOk')), null, null, 14000);
    else if (ev.t === 'rockWarn') toast('🪨 ' + t('t_rockWarn'), null, null, 14000);
    else if (ev.t === 'rock') toast('🪨 ' + t('t_rock'), t('t_show'), () => { world.focus(ev.x, ev.y); world.cam.dist = Math.min(world.cam.dist, 20); }, 14000);
    else if (ev.t === 'icy') toast('❄️ ' + t('t_icy'), null, null, 12000);
    else if (ev.t === 'end') { saveNow(true); showEnd(); }
    else if (ev.t === 'era') toast(t('t_era3'), null, null, 12000);
    else if (ev.t === 'fest') toast('🍺 ' + t('t_fest', { a: ftS(ev.a) }));
    else if (ev.t === 'nb') toast(t('t_' + ev.type), t('t_show'), () => { world.focus(ev.x, ev.y); world.cam.dist = Math.min(world.cam.dist, 18); }, 9000);
    else if (ev.t === 'debtWarn') { if (ev.months === 1) G.popQ.push({ t: 'popup', key: 'bank' }); else toast(t('al_debt', { n: 12 - ev.months }), null, null, 8000); }
    else if (ev.t === 'over') showOver();
    else if (ev.t === 'jam') toast('🚗 ' + t('t_jam'), t('v_traffic'), () => { G.view = 'traffic'; showMenu('view'); }, 12000);
  }
  sim.events.length = 0;
}
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  const sim = G.sim;
  if (!sim) return;
  if (!G.paused && modal.hidden) {
    G.acc += dt * G.speed * DAYS_YEAR / YEAR_SECONDS;
    let n = 0; while (G.acc >= 1 && n < 10) { sim.step(); G.acc -= 1; n++; }
    if (n === 10) G.acc = 0;
    drainEvents();
  }
  if (G.popQ.length && modal.hidden) showPopup(G.popQ.shift());
  const v = 0.9 * dt * 60; let px = 0, py = 0;
  if (keys.has('a') || keys.has('arrowleft')) px += v; if (keys.has('d') || keys.has('arrowright')) px -= v;
  if (keys.has('w') || keys.has('arrowup')) py += v; if (keys.has('s') || keys.has('arrowdown')) py -= v;
  if (px || py) world.pan(px * 10, py * 10);
  world.sync(sim);
  world.animate(sim, dt * G.speed, G.paused || !modal.hidden);
  world.render(dt);
  uiT += dt; if (uiT > 0.25) { uiT = 0; refreshTop(); refreshPanels(); tutCheck(); }
  // képfrissítés figyelése: tartósan 30 alatt felajánljuk az alacsonyabb fokozatot
  fpsN++; fpsT += dt;
  if (fpsT >= 1) {
    const fps = fpsN / fpsT; fpsN = 0; fpsT = 0; G.fps = fps;
    slow = fps < 28 && !document.hidden ? slow + 1 : 0;
    if (slow >= 8 && !fpsAsked && world.quality !== 'low') { fpsAsked = true; const nq = world.quality === 'high' ? 'med' : 'low'; toast(t('t_fps'), t('t_switch'), () => { world.setQuality(nq); G.settings.quality = nq; Store.setSettings(G.settings); fpsAsked = false; slow = 0; }, 15000); }
  }
}
requestAnimationFrame(frame);
window.PP = { G, world, select };   // hibakereséshez
showLang();
