// UI, input and screen flow
import { World } from './world.js';
import { Game, BY_ID, RES, GUNS, SMALL, BATTLE_T, tramPos } from './game.js';
import { AudioSys } from './audio.js';
import { LANGS, T, NEWS } from './i18n.js';
import { BUILDINGS, MARKET, PLAYGROUND, PARK, PARK2, LENIN, VILLANY, RAIL_Y } from './mapdata.js';

const $ = s => document.querySelector(s), el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
let lang = 'hu';
const t = (k, p) => { let s = (T[lang] && T[lang][k]) ?? T.hu[k] ?? k; if (p) for (const n in p) { let v = p[n]; if (typeof v === 'string' && v.startsWith('w_')) v = t(v); s = s.split('{' + n + '}').join(v); } return s; };

const SVG = (b) => `<svg viewBox="0 0 64 64">${b}</svg>`;
const ICON = {
  food: SVG('<ellipse cx="24" cy="40" rx="20" ry="13" fill="#b9772e" stroke="#5a3210" stroke-width="2.5"/><path d="M12 36q4-6 8 0M21 34q4-6 8 0M30 36q4-6 7 1" stroke="#f0d49a" stroke-width="2.5" fill="none"/><rect x="36" y="14" width="24" height="26" rx="3" fill="#fff" stroke="#444" stroke-width="2.5"/><path d="M48 19v16M40 27h16" stroke="#d0201a" stroke-width="6"/>'),
  weap: SVG('<path d="M26 26h14v28a4 4 0 0 1-4 4h-6a4 4 0 0 1-4-4z" fill="#4f7a4a" stroke="#1d2a1a" stroke-width="2.5"/><rect x="29" y="14" width="8" height="13" fill="#6a8f62" stroke="#1d2a1a" stroke-width="2.5"/><path d="M31 14q-4-8 4-9 5 4 0 9z" fill="#e8dcc0" stroke="#555" stroke-width="1.5"/><path d="M34 6q8-6 6 4 6-2 2 8-6 2-8-4-4-2 0-8z" fill="#ff8a1e" stroke="#c03a10" stroke-width="2"/><rect x="27" y="36" width="12" height="9" fill="#e8dcc0"/>'),
  sand: SVG('<path d="M6 52q26-44 52 0z" fill="#d9bd72" stroke="#7a6230" stroke-width="2.5"/><path d="M40 20l10-10M44 8l8 8" stroke="#6a4a2a" stroke-width="4"/><circle cx="24" cy="42" r="1.6"/><circle cx="34" cy="36" r="1.6"/><circle cx="40" cy="46" r="1.6"/>'),
  bags: SVG('<path d="M16 22q16-6 32 0l4 30q-20 6-40 0z" fill="#c2ad7c" stroke="#5a4a28" stroke-width="2.5"/><path d="M22 20q10-10 20 0" fill="none" stroke="#5a4a28" stroke-width="3"/><path d="M20 34h24M19 43h26" stroke="#8a7648" stroke-width="2" stroke-dasharray="3 3"/>'),
  pots: SVG('<path d="M12 28h40v16a10 10 0 0 1-10 10H22a10 10 0 0 1-10-10z" fill="#8d9197" stroke="#33363a" stroke-width="2.5"/><rect x="9" y="23" width="46" height="6" rx="3" fill="#a9adb3" stroke="#33363a" stroke-width="2"/><path d="M4 32h8M52 32h8" stroke="#33363a" stroke-width="4"/><circle cx="32" cy="19" r="4" fill="#33363a"/>'),
  choc: SVG('<rect x="10" y="16" width="44" height="32" rx="3" fill="#5a2f1a" stroke="#2a140a" stroke-width="2.5"/><path d="M25 16v32M39 16v32M10 32h44" stroke="#3a1c0e" stroke-width="2.5"/><path d="M36 14l20-4v24l-20 14z" fill="#c9a23a" opacity=".85"/>'),
  unk: SVG('<rect x="10" y="18" width="44" height="34" fill="#9a7a4a" stroke="#4a3418" stroke-width="2.5"/><path d="M10 28h44M10 40h44" stroke="#4a3418" stroke-width="2"/><text x="32" y="46" font-size="28" text-anchor="middle" font-family="Georgia" font-weight="bold" fill="#fff">?</text>'),
  crate: SVG('<rect x="8" y="22" width="48" height="30" fill="#6a7a4a" stroke="#2a3418" stroke-width="2.5"/><path d="M8 32h48M20 22v30M44 22v30" stroke="#2a3418" stroke-width="2"/><path d="M14 16l36-8" stroke="#3a2a1a" stroke-width="5" stroke-linecap="round"/>'),
  gun: SVG('<circle cx="22" cy="46" r="10" fill="#3a3a36" stroke="#111" stroke-width="2.5"/><path d="M14 38L58 14" stroke="#4d5a3c" stroke-width="6" stroke-linecap="round"/><path d="M18 30l14 16" stroke="#4d5a3c" stroke-width="8"/><path d="M22 46L6 58" stroke="#4d5a3c" stroke-width="4"/>'),
  guard: SVG('<circle cx="32" cy="18" r="9" fill="#d8b090" stroke="#3a2a1a" stroke-width="2"/><path d="M21 15q11-12 22 0z" fill="#2a2a2a"/><path d="M16 58V40q0-12 16-12t16 12v18z" fill="#6a5740" stroke="#2a2018" stroke-width="2.5"/><rect x="40" y="38" width="8" height="3" fill="#c0282a"/><rect x="40" y="41" width="8" height="3" fill="#fff"/><rect x="40" y="44" width="8" height="3" fill="#2e7a45"/>'),
  tank: SVG('<rect x="6" y="38" width="52" height="14" rx="7" fill="#2a2a26"/><rect x="12" y="28" width="38" height="12" fill="#4d5a3c" stroke="#1d2418" stroke-width="2"/><rect x="22" y="18" width="18" height="11" rx="3" fill="#4d5a3c" stroke="#1d2418" stroke-width="2"/><path d="M40 23h22" stroke="#1d2418" stroke-width="4"/>'),
  scout: SVG('<circle cx="20" cy="34" r="12" fill="#cfe0ea" stroke="#222" stroke-width="4"/><circle cx="44" cy="34" r="12" fill="#cfe0ea" stroke="#222" stroke-width="4"/><path d="M28 30h8" stroke="#222" stroke-width="5"/>'),
  loot: SVG('<path d="M14 26h36l-4 30H18z" fill="#3a3a3a" stroke="#111" stroke-width="2.5"/><path d="M24 26q8-18 16 0" fill="none" stroke="#111" stroke-width="3"/><path d="M22 36l20 14M42 36L22 50" stroke="#d0201a" stroke-width="4"/>'),
};
ICON.supply = ICON.food; ICON.molotov = ICON.weap;
const KIND_NAME = { food: 'k_food', weap: 'k_weap', sand: 'k_sand', bags: 'k_bags', pots: 'k_pots' };

const A = new AudioSys(), G = new Game(); let W = null, started = false, mode = null, sel = null, selUnit = null, lpanel = null, drag = null, lastNewsDay = 0, modalOpen = 0, wasPaused = false;
window.__g = G;

// ---------- screens ----------
function langScreen() {
  const box = $('#langs'); box.innerHTML = '';
  for (const [code, name, sub] of LANGS) { const b = el('button', '', `${name}<small>${sub}</small>`); b.onclick = () => { lang = code; document.documentElement.lang = code; A.unlock(); A.theme('Opening.mp3'); openScreen(); }; box.appendChild(b); }
}
function openScreen() {
  $('#screen-lang').classList.add('hidden'); const s = $('#screen-open'); s.classList.remove('hidden'); s.style.backgroundImage = 'url(assets/img/opening.jpg)';
  const b = $('#open-box'); b.innerHTML = `<h1>${t('title')}</h1>` + t('intro').split('\n').map(p => `<p>${p}</p>`).join('') + `<p class="warn">${t('intro_warn')}</p>`;
  const row = el('div', 'btnrow'); const st = el('button', 'btn green', t('start')); st.onclick = () => startGame(false); row.appendChild(st);
  if (Game.hasSave()) { const c = el('button', 'btn', t('continue')); c.onclick = () => startGame(true); row.appendChild(c); }
  b.appendChild(row);
}
function startGame(load) {
  $('#loading').classList.remove('hidden'); $('#loading span').textContent = t('loading');
  setTimeout(() => {
    if (!W) { W = new World($('#c')); window.__w = W; addEventListener('resize', () => W.resize()); bindInput(); }
    if (!(load && G.load())) G.newGame();
    started = true; $('#screen-open').classList.add('hidden'); $('#loading').classList.add('hidden'); $('#hud').classList.remove('hidden');
    A.preload(); A.musicDay(G.day, true); lastNewsDay = 0; $('#radio').classList.add('new'); W.focus(BY_ID.hq.x, BY_ID.hq.z - 60, 520); staticText(); refresh();
    if (!load) toast({ k: 'welcome', p: {}, big: false });
  }, 60);
}
function staticText() { $('#bt-guard').textContent = '⚑ ' + t('guard_panel'); $('#bt-recon').textContent = '◉ ' + t('recon_panel'); $('#tb-morale-l').textContent = t('morale'); $('#pausebadge').textContent = t('paused'); }

// ---------- HUD ----------
const MONTH = () => t('november');
function dateStr() { const S = G.S, d = Math.floor(S.t / 1440) + 1, m = Math.floor(S.t) % 1440, hh = String(Math.floor(m / 60)).padStart(2, '0'), mm = String(m % 60).padStart(2, '0'); return t('datefmt', { d, month: MONTH(), time: `${hh}:${mm}` }); }
function hud() {
  const S = G.S; $('#tb-date').textContent = dateStr(); $('#tb-civ').textContent = `${t('civilians')}: ${S.civ.toLocaleString(lang)}`;
  $('#tb-morale-v').textContent = Math.round(S.morale) + '%'; const mb = $('#tb-morale-b'); mb.style.width = S.morale + '%';
  $('#tb-guard').textContent = `${t('guards')}: ${S.guard.total} (${t('free')}: ${G.free()})`; $('#tb-houses').textContent = `${t('houses')}: ${G.resAlive()}/${RES.length}`;
  const w = $('#tb-wave'); if (S.battle.started) { w.classList.remove('hidden'); w.textContent = `${t('wave')} ${Math.max(1, S.battle.wave + 1)}/4 · ${t('enemy')}: ${S.enemies.length} · ✕ ${S.battle.killed}`; } else w.classList.add('hidden');
  $('#bt-pause').classList.toggle('on', S.paused); $('#bt-play').classList.toggle('on', !S.paused && S.speed === 1); $('#bt-fast').classList.toggle('on', !S.paused && S.speed === 4); $('#pausebadge').classList.toggle('hidden', !S.paused);
}
function toast(o) {
  const d = el('div', 'toast' + (o.quiet ? ' quiet' : '') + (o.big ? ' big' : ''), (o.icon && ICON[o.icon] ? ICON[o.icon] : '') + `<span>${t(o.k, o.p)}</span>`);
  if (o.focus) d.onclick = () => { W.focus(o.focus.x, o.focus.z, Math.min(W.cam.td, 260)); d.remove(); }; else d.onclick = () => d.remove();
  const box = $('#toasts'); box.appendChild(d); while (box.children.length > 5) box.firstChild.remove(); setTimeout(() => d.remove(), o.big ? 9000 : o.quiet ? 4500 : 6500);
  if (o.sound && !o.quiet) A.sfx(o.sound);
}
function hint(txt) { const h = $('#hint'); if (!txt) { h.classList.add('hidden'); return; } h.textContent = txt; h.classList.remove('hidden'); }
function setMode(m) { mode = m; document.body.classList.toggle('cross', !!m); hint(m ? t('mode_' + m.type) + ' — ' + t('esc_cancel') : null); }

// ---------- modals ----------
function pauseFor() { if (modalOpen++ === 0) { wasPaused = G.S.paused; G.S.paused = true; } }
function closeModal() { $('#modal').classList.add('hidden'); if (--modalOpen <= 0) { modalOpen = 0; if (G.S && !G.S.over) G.S.paused = wasPaused; } hud(); }
function modalImg(img, html, buttons, cls = '') {
  pauseFor(); const box = $('#modal-box'); box.innerHTML = ''; const st = el('div', 'mimg ' + cls); st.style.backgroundImage = `url(assets/img/${img}.jpg)`; st.style.position = 'relative';
  const tb = el('div', 'textbox' + (cls === 'news' ? '' : ' center'), html); const row = el('div', 'btnrow'); for (const b of buttons) { const e = el('button', b.cls || 'btn', b.label); e.onclick = b.fn; row.appendChild(e); } tb.appendChild(row); st.appendChild(tb); box.appendChild(st); $('#modal').classList.remove('hidden');
}
function modalPlain(html, buttons) { pauseFor(); const box = $('#modal-box'); box.innerHTML = ''; const m = el('div', 'mplain', html); const row = el('div', 'btnrow'); for (const b of buttons) { const e = el('button', b.cls || 'btn', b.label); e.onclick = b.fn; row.appendChild(e); } m.appendChild(row); box.appendChild(m); $('#modal').classList.remove('hidden'); return m; }
const OK = () => [{ label: t('ok'), fn: closeModal }];
function infoModal(back) { modalPlain(`<h2>${t('title')}</h2><pre>${t('credits')}</pre>`, [{ label: t('ok'), fn: () => { closeModal(); if (back) back(); } }]); }
function settings() {
  const m = modalPlain(`<h2>⚙ ${t('settings')}</h2><label>${t('music_vol')} <input id="vm" type="range" min="0" max="1" step="0.01" value="${A.mv}"></label><label>${t('sfx_vol')} <input id="vs" type="range" min="0" max="1" step="0.01" value="${A.sv}"></label><label>${t('info')} <button class="infob" id="ib">i</button></label>`, [{ label: t('ok'), fn: closeModal }, { label: '← Csík App', fn: () => { G.save(); location.href = '../#jatekok'; } }]);
  const up = () => A.setVol(+m.querySelector('#vm').value, +m.querySelector('#vs').value); m.querySelector('#vm').oninput = up; m.querySelector('#vs').oninput = () => { up(); A.sfx('click'); };
  m.querySelector('#ib').onclick = () => { closeModal(); infoModal(settings); };
}
function news() {
  A.sfx('static'); $('#radio').classList.remove('new'); const S = G.S; const nd = Math.max(1, Math.min(4, Math.floor((S.t - 7 * 60) / 1440) + 1));
  const txt = (NEWS[lang] || NEWS.hu)[nd - 1]; modalImg('news', `<h2>${t('radio_title')} – ${t('datefmt', { d: nd, month: MONTH(), time: '' })}</h2>` + txt.split('\n').filter(x => x.trim()).map(p => `<p>${p}</p>`).join(''), OK(), 'news');
}
function endScreen(o) {
  hint(null); setMode(null); A.silence(); const r = o.result; const img = r === 'win' ? 'win' : r === 'mid' ? 'mid' : r === 'idiot' ? 'bomba' : 'lose';
  const key = r === 'win' ? 'end_win' : r === 'mid' ? 'end_mid' : r === 'idiot' ? 'end_idiot' : r === 'traitor' ? 'end_traitor' : 'end_lose';
  if (r === 'win') A.theme('Triumph of Tomorrow.mp3'); else A.sfx('bass');
  const S = G.S; const stats = `<p><small>${t('civilians')}: ${S.civ.toLocaleString(lang)} · ${t('houses')}: ${G.resAlive()}/${RES.length} · ${t('morale')}: ${Math.round(S.morale)}% · ${t('guards')}: ${S.guard.total} · ✕ ${S.battle.killed}</small></p>`;
  const why = o.why && o.why !== 'lose_text' && r === 'lose' ? `<p><i>${t(o.why)}</i></p>` : '';
  const show = () => { modalOpen = 0; modalImg(img, `<h2>${t(key + '_t')}</h2>` + why + t(key).split('\n').map(p => `<p>${p}</p>`).join('') + stats, [{ label: 'i', cls: 'infob', fn: () => { closeModal(); infoModal(show); } }, { label: t('to_menu'), fn: () => location.reload() }]); };
  setTimeout(show, r === 'idiot' ? 1200 : 600);
}

// ---------- panels ----------
function row(a, b, cls = '') { return `<div class="row"><span>${a}</span><b class="${cls}">${b}</b></div>`; }
function act(parent, label, sub, fn, dis, cls = '') { const b = el('button', 'act ' + cls, label + (sub ? `<small>${sub}</small>` : '')); b.disabled = !!dis; b.onclick = () => { fn(); refresh(); }; parent.appendChild(b); return b; }
function tokens(parent, srcId) {
  const st = G.S.src[srcId]; if (!st) return false; const box = el('div', 'tokens'); let any = false;
  for (const k of ['food', 'weap', 'sand', 'bags', 'pots']) if (st[k] > 0) { any = true; box.appendChild(token(k, srcId, st[k])); }
  if (any) { parent.appendChild(box); parent.appendChild(el('div', 'note', t('drag_hint'))); } return any;
}
function token(kind, srcId, n) { const tk = el('div', 'token', ICON[kind === 'pot' ? 'pots' : kind] + (n > 1 ? `<i>${n}</i>` : '')); tk.title = t(KIND_NAME[kind] || 'k_pots'); tk.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); startDrag(kind, srcId, e); }; return tk; }
function bName(d) { let n = t('b_' + (d.type === 'res' ? d.style : d.type)); if (d.shop) n += ' – ' + t('shop_' + d.shop); return n; }
function stepper(parent, val, fn) { const s = el('div', 'stepper'); const m = el('button', '', '−'), v = el('b', '', val), p = el('button', '', '+'); m.onclick = () => { fn(-1); refresh(); }; p.onclick = () => { fn(1); refresh(); }; s.append(m, v, p); parent.appendChild(s); }

function rpanel() {
  const p = $('#rpanel'); if (!sel) { p.classList.add('hidden'); if (W) W.setSelB(null); return; }
  const S = G.S, sc = p.scrollTop; p.innerHTML = ''; p.classList.remove('hidden'); const x = el('button', 'x', '✕'); x.onclick = () => { sel = null; rpanel(); }; p.appendChild(x);
  const H = (h) => p.appendChild(el('div', '', h)); W.setSelB(sel.type === 'building' ? sel.id : null);
  if (sel.type === 'building') {
    const d = BY_ID[sel.id], s = S.b[sel.id]; H(`<h3>${bName(d)}</h3>`);
    if (s.dead) { H(`<p class="bad">${t('destroyed')}</p>`); return; }
    H(row(t('condition'), `${s.hp} / ${s.fort ? 10 : 3}`, s.hp < (s.fort ? 10 : 3) ? 'bad' : 'ok'));
    if (G.leninSafe(d.x, d.z)) H(`<div class="note ok">${t('in_safe_zone')}</div>`);
    const store = d.type === 'res' || d.type === 'church' || d.type === 'hq';
    if (d.type === 'hq') { H(`<div class="note">${t('hq_note')}</div>`); H(row(t('k_sand'), `${s.sand}/5`) + row(t('k_bags'), `${s.bags}/5`) + row(t('fortified'), s.fort ? '✓' : '—', s.fort ? 'ok' : '')); act(p, '⚑ ' + t('guard_panel'), '', () => openL('guard')); }
    else if (store) {
      if (d.type === 'res') H(row(t('residents'), '≈ ' + Math.round(15108 / RES.length)));
      act(p, t('shelter'), t('shelter_sub'), () => G.setShelter(d.id), s.sh).innerHTML += s.sh ? ` <span>✓</span>` : '';
      H(`<h4>${t('storage')}</h4>` + row(t('k_food'), s.food) + `<h4>${t('armory')}</h4>` + row(t('k_weap'), s.weap) + row(t('ammo'), s.ammo));
      H(`<h4>${t('defence')}</h4>` + row(t('k_sand'), s.sand) + row(t('k_bags'), s.bags) + row(t('fortified'), s.fort ? '✓ ' + t('fort_yes') : t('fort_no'), s.fort ? 'ok' : ''));
      if (d.type === 'church') H(`<div class="note">${t('church_note')}</div>`);
      if (d.type === 'res') { H(`<h4>${t('post')}</h4><div class="note">${t('post_sub')}</div>`); stepper(p, s.post, dd => G.setPost(d.id, s.post + dd)); act(p, t('give_ammo'), `${t('ammo')}: ${S.guard.ammo}`, () => G.giveAmmo(d.id), S.guard.ammo < 20); }
    }
    if (d.shop || ['station', 'gov', 'brutal', 'cafe', 'rest', 'hotel'].includes(d.type)) {
      H(`<h4>${t('stock')}</h4>`); const any = tokens(p, d.id); const st = S.src[d.id];
      if (d.type === 'station' && st) { if (st.choc > 0) act(p, t('collect_choc'), '', () => G.collect('choc')); if (st.unk > 0) act(p, t('collect_unk'), '', () => G.collect('unk')); }
      if (!any && !(st && (st.choc || st.unk))) H(`<div class="note">${t('stock_empty')}</div>`);
      if (d.type === 'station') act(p, t('scout_station'), t('scout_station_sub'), () => G.setScout('station'), S.guard.scouts.station);
      if (d.type === 'hotel') act(p, t('scout_hotel'), '', () => G.setScout('hotel'), S.guard.scouts.hotel);
    }
  } else if (sel.type === 'market' || sel.type === 'playground') { H(`<h3>${t(sel.type === 'market' ? 'market' : 'playground')}</h3><h4>${t('stock')}</h4>`); if (!tokens(p, sel.type)) H(`<div class="note">${t('stock_empty')}</div>`); if (sel.type === 'playground') H(`<div class="note">${t('playground_note')}</div>`); }
  else if (sel.type === 'lenin') { H(`<h3>${t('lenin')}</h3><div class="note">${t('lenin_note')}</div>`); if (S.lenin === 'ok') act(p, t('lenin_blow'), t('lenin_blow_sub'), () => G.blowLenin(), G.day !== 1, 'red'); }
  else if (sel.type === 'villany') { H(`<h3>${t('villany')}</h3><div class="note">${t('villany_note')}</div>`); act(p, t('sentry'), '', () => G.setSentry(), S.guard.sentry).innerHTML += S.guard.sentry ? ' ✓' : ''; }
  else if (sel.type === 'tram') { H(`<h3>${t('tram')}</h3>`); if (!S.tram.derailed) { H(`<h4>${t('stock')}</h4>`); if (!tokens(p, 'tram')) H(`<div class="note">${t('stock_empty')}</div>`); act(p, t('derail'), t(G.inBattleDay ? 'derail_sub4' : 'derail_sub'), () => G.derailClick(sel.i), false, 'red'); } else H(`<div class="note">${t('tram_wreck')}</div>`); }
  else if (sel.type === 'road') {
    H(`<h3>${sel.road.name}</h3><div class="note">${t(sel.road.keramit ? 'road_keramit' : sel.road.narrow ? 'road_narrow' : 'road_cobble')}</div>`); const pt = sel.point;
    act(p, `${t('carpet')} (${S.carpets})`, t('carpet_sub'), () => { if (G.roadTrap('carpet', pt.x, pt.z)) sel = null; }, !S.battle.started || S.carpets <= 0);
    act(p, `${t('barricade')} (${S.barricades}/6)`, t(G.inBattleDay ? 'barricade_sub4' : 'barricade_sub'), () => { if (G.roadTrap('barricade', pt.x, pt.z)) sel = null; }, S.barricades >= 6);
    if (S.guard.pots > 0) act(p, `${t('place_pots')} (${S.guard.pots})`, t('pots_sub'), () => { if (G.roadTrap('pot', pt.x, pt.z)) sel = null; });
  } else if (sel.type === 'unit') {
    const u = S.units.find(u => u.id === sel.id); if (!u) { sel = null; selUnit = null; W.sel = null; return rpanel(); }
    H(`<h3>${t(u.kind === 'moto' ? 'moto' : u.mode === 'patrol' ? 'patrol_squad' : 'squad')}</h3>` + (u.kind === 'squad' ? row(t('strength'), u.n) : '') + `<div class="note">${t(u.kind === 'moto' ? 'moto_note' : 'squad_note')}</div>`);
    if (u.atk) H(`<div class="note ok">${t('attacking')}: ${t('atk_' + u.atk.weapon)}</div>`);
    if (u.kind === 'squad') act(p, t('disband'), '', () => { G.disband(u.id); sel = null; selUnit = null; W.sel = null; });
  } else if (sel.type === 'gun') {
    const g = S.guns.find(g => g.id === sel.id); if (!g) { sel = null; return rpanel(); } const sp = GUNS[g.type];
    H(`<h3>${t('w_' + g.type)}</h3>` + row(t('crew'), `${g.crew}/3`) + row(t('range'), sp.range + ' m') + row(t('camo'), g.camo ? '✓' : '—', g.camo ? 'ok' : '') + row(t('aa_capable'), sp.aa ? '✓' : '—') + (g.hp <= 0 ? `<p class="bad">${t('destroyed')}</p>` : `<div class="note">${t('gun_note')}</div>`));
    if (g.hp > 0) act(p, '⌖ ' + t('fire'), '', () => setMode({ type: 'fire', gid: g.id }));
  } else if (sel.type === 'enemy') { const e = S.enemies.find(e => e.id === sel.id); if (!e) { sel = null; return rpanel(); } H(`<h3>${t('enemy_' + e.kind)}</h3>` + row(t('condition'), Math.max(0, Math.round(e.hp / (e.kind === 'tank' ? 1 : e.kind === 'aa' ? 0.6 : 0.12))) + '%') + `<div class="note">${t('enemy_note_' + e.kind)}</div>`); }
  p.scrollTop = sc;
}
function openL(which) { lpanel = lpanel === which ? null : which; if (lpanel === 'guard') W.focus(BY_ID.hq.x, BY_ID.hq.z, 150); lpanelDraw(); }
function lpanelDraw() {
  const p = $('#lpanel'); if (!lpanel) { p.classList.add('hidden'); return; } const S = G.S, g = S.guard, sc = p.scrollTop; p.innerHTML = ''; p.classList.remove('hidden');
  const x = el('button', 'x', '✕'); x.onclick = () => { lpanel = null; lpanelDraw(); }; p.appendChild(x); const H = (h) => p.appendChild(el('div', '', h));
  if (lpanel === 'guard') {
    H(`<h3>⚑ ${t('guard_panel')}</h3>` + row(t('strength'), `${g.total} / 150`) + row(t('free'), G.free()) + row(t('rec_today'), `${g.recToday} / 50`) + row(t('fallen'), g.dead) + `<div class="note">${t('recruit_note')}</div>`);
    act(p, t('speech'), t('speech_sub'), () => G.speech(), g.speechDay === G.day);
    act(p, t('molotov_make'), t('molotov_sub'), () => G.startMolotov(), g.molotov).innerHTML += g.molotov ? ' ✓' : '';
    const pat = S.units.filter(u => u.mode === 'patrol').reduce((s, u) => s + u.n, 0); H(`<h4>${t('patrol')}: ${pat}</h4><div class="note">${t('patrol_note')}</div>`); stepper(p, pat, d => G.setPatrol(pat + d * 5));
    H(`<h4>${t('units')}</h4>`); for (const u of S.units) { if (u.mode === 'patrol') continue; act(p, (u.kind === 'moto' ? '🏍 ' + t('moto') : t('squad') + ` (${u.n})`), '', () => selectUnit(u.id, true)); }
    act(p, '+ ' + t('new_squad'), t('new_squad_sub'), () => { const u = G.newSquad(10); if (u) selectUnit(u.id, true); }, G.free() < 1);
    H(`<h4>${t('heavy')}</h4>`); if (!S.guns.length) H(`<div class="note">${t('heavy_none')}</div>`);
    for (const gn of S.guns) { if (!gn.placed) act(p, t('w_' + gn.type), t('place_gun'), () => setMode({ type: 'place', gid: gn.id }), G.free() < 3); else act(p, t('w_' + gn.type), gn.hp > 0 ? t('gun_ready') : t('destroyed'), () => { sel = { type: 'gun', id: gn.id }; W.sel = 'g' + gn.id; W.focus(gn.x, gn.z, 220); }, false); }
    H(`<h4>${t('store')}</h4>` + SMALL.map(k => row(t('w_' + k), g.w[k])).join('') + row(t('ammo'), g.ammo) + row(t('w_expl'), `${g.expl} (${g.explFound}/15)`) + row(t('k_pots'), g.pots) + row(t('carpet'), S.carpets));
    if (g.pots > 0) { const box = el('div', 'tokens'); box.appendChild(token('pot', 'guard', g.pots)); p.appendChild(box); H(`<div class="note">${t('pots_drag')}</div>`); }
    act(p, t('use_expl'), t('use_expl_sub'), () => setMode({ type: 'expl' }), g.expl <= 0, 'red');
  } else {
    H(`<h3>◉ ${t('recon_panel')}</h3><div class="note">${t('recon_note')}</div>` + row(t('scouts'), `${G.scoutCount()} / 3`));
    act(p, t('sentry'), t('villany'), () => { G.setSentry(); W.focus(VILLANY.x, VILLANY.z, 160); }, g.sentry).innerHTML += g.sentry ? ' ✓' : '';
    act(p, t('scout_station'), t('scout_station_sub'), () => G.setScout('station'), g.scouts.station).innerHTML += g.scouts.station ? ' ✓' : '';
    act(p, t('scout_hotel'), '', () => G.setScout('hotel'), g.scouts.hotel).innerHTML += g.scouts.hotel ? ' ✓' : '';
  }
  p.scrollTop = sc;
}
let refreshQ = false; function refresh() { if (refreshQ) return; refreshQ = true; requestAnimationFrame(() => { refreshQ = false; if (!started) return; hud(); rpanel(); lpanelDraw(); markers(true); }); }
function selectUnit(id, focus) { const u = G.S.units.find(u => u.id === id); if (!u) return; selUnit = id; sel = { type: 'unit', id }; W.sel = 'u' + id; if (focus) W.focus(u.x, u.z, Math.min(W.cam.td, 260)); refresh(); }

// ---------- supply markers on the map ----------
const mk = {};
function markers(rebuild) {
  const S = G.S, box = $('#markers'); const live = new Set();
  for (const id in S.src) { const st = S.src[id]; if (!st) continue; const n = st.food + st.weap + st.sand + st.bags + st.pots + st.choc + st.unk; if (n <= 0) continue; live.add(id);
    let m = mk[id]; const sig = JSON.stringify(st); if (!m) { m = mk[id] = el('div', 'marker'); box.appendChild(m); m.sig = ''; }
    if (m.sig !== sig) { m.sig = sig; m.innerHTML = ''; for (const k of ['food', 'weap', 'sand', 'bags', 'pots']) if (st[k] > 0) m.appendChild(token(k, id, st[k])); for (const k of ['choc', 'unk']) if (st[k] > 0) { const tk = el('div', 'token', ICON[k]); tk.style.cursor = 'pointer'; tk.onclick = () => { sel = { type: 'building', id: 'station' }; refresh(); }; m.appendChild(tk); } }
    const p = id === 'tram' ? tramPos(S.trams[0].s) : G.srcPos(id); const h = id === 'tram' ? 6 : id === 'market' || id === 'playground' ? 5 : W.b[id].h + 4; const sp = W.screenPos(p.x, h, p.z);
    const hide = !sp.vis || sp.y < 50 || (id === 'tram' && (S.trams[0].hidden)); m.style.display = hide ? 'none' : 'flex'; m.style.left = sp.x + 'px'; m.style.top = sp.y + 'px';
  }
  for (const id in mk) if (!live.has(id)) { mk[id].remove(); delete mk[id]; }
}

// ---------- drag & drop of supplies ----------
function startDrag(kind, src, e) { if (G.S.paused) { toast({ k: 'paused_hint', quiet: true }); return; } drag = { kind, src }; const g = $('#ghost'); g.innerHTML = `<div class="token">${ICON[kind === 'pot' ? 'pots' : kind]}</div><div class="lbl"></div>`; g.classList.remove('hidden'); moveDrag(e); }
function dropTarget(e) { const h = W.pick(e.clientX, e.clientY, null); if (!h) return null; if (drag.kind === 'pot') return h.point ? { pt: h.point } : null; return h.type === 'building' ? { id: h.id } : null; }
function moveDrag(e) {
  const g = $('#ghost'); g.style.left = e.clientX + 'px'; g.style.top = e.clientY + 'px'; const lbl = g.querySelector('.lbl'); const over = document.elementFromPoint(e.clientX, e.clientY);
  if (over !== $('#c')) { lbl.textContent = ''; W.setHover(null); return; } const d = dropTarget(e);
  if (drag.kind === 'pot') { lbl.textContent = t('place_pots'); lbl.className = 'lbl'; return; }
  if (d) { const b = BY_ID[d.id], ok = (b.type === 'res' || b.type === 'church' || b.type === 'hq') && !G.S.b[d.id].dead && (drag.kind !== 'pots' || b.type === 'hq'); W.setHover(d.id); lbl.textContent = bName(b); lbl.className = 'lbl' + (ok ? '' : ' no'); } else { W.setHover(null); lbl.textContent = ''; }
}
function endDrag(e) {
  const d = document.elementFromPoint(e.clientX, e.clientY) === $('#c') ? dropTarget(e) : null; const dr = drag; drag = null; $('#ghost').classList.add('hidden'); W.setHover(null);
  if (!d) return; if (dr.kind === 'pot') G.roadTrap('pot', d.pt.x, d.pt.z); else if (G.deliver(dr.kind, dr.src, d.id)) { if (!sel || sel.type !== 'building' || sel.id !== dr.src) sel = { type: 'building', id: d.id }; } refresh();
}

// ---------- map input ----------
function attackMenu(uid, eid, cx, cy) {
  const S = G.S, u = S.units.find(u => u.id === uid), e = S.enemies.find(e => e.id === eid); if (!u || !e) return; const m = $('#menu'); m.innerHTML = `<b>${t('attack_with')} — ${t('enemy_' + e.kind)}</b>`;
  const add = (w, dis, sub) => { const b = el('button', '', t('atk_' + w) + (sub ? ` <small>(${sub})</small>` : '')); b.disabled = dis; b.onclick = () => { G.attack(uid, eid, w); m.classList.add('hidden'); refresh(); }; m.appendChild(b); };
  if (u.kind === 'squad') { add('molotov', !S.guard.molotov || e.kind === 'aa', S.guard.molotov ? t('atk_molotov_hint') : t('no_molotov')); add('guns', G.firearms() <= 0 || S.guard.ammo <= 0 || e.kind === 'aa', `${t('ammo')}: ${S.guard.ammo}`); }
  add('expl', S.guard.expl <= 0 || (e.kind === 'aa' && u.kind !== 'moto'), `${S.guard.expl}`);
  const c = el('button', '', t('cancel')); c.onclick = () => m.classList.add('hidden'); m.appendChild(c);
  m.style.left = Math.min(cx, innerWidth - 220) + 'px'; m.style.top = Math.min(cy, innerHeight - 180) + 'px'; m.classList.remove('hidden');
}
function click(e) {
  $('#menu').classList.add('hidden'); const h = W.pick(e.clientX, e.clientY, G); if (!h) return; const S = G.S, pt = h.point;
  if (mode) {
    if (!pt) return;
    if (mode.type === 'place') { if (G.placeGun(mode.gid, pt.x, pt.z)) setMode(null); }
    else if (mode.type === 'fire') { const g = S.guns.find(g => g.id === mode.gid); if (h.type === 'enemy') { const en = S.enemies.find(x => x.id === h.id); G.fireGun(mode.gid, en.x, en.z); } else G.fireGun(mode.gid, pt.x, pt.z); if (!g || g.hp <= 0) setMode(null); }
    else if (mode.type === 'expl') { setMode(null); G.useExplosive(pt.x, pt.z); }
    refresh(); return;
  }
  if (h.type === 'enemy') { if (selUnit) attackMenu(selUnit, h.id, e.clientX, e.clientY); else { sel = h; } refresh(); return; }
  if (h.type === 'unit') { selectUnit(h.id); return; }
  if (h.type === 'gun') { sel = h; selUnit = null; W.sel = 'g' + h.id; const g = S.guns.find(g => g.id === h.id); if (g && g.hp > 0) setMode({ type: 'fire', gid: h.id }); refresh(); return; }
  if (selUnit && (h.type === 'road' || h.type === 'ground' || h.type === 'market' || h.type === 'playground' || h.type === 'trap' || h.type === 'ruin') && pt) { G.order(selUnit, pt.x, pt.z); A.sfx('click'); refresh(); return; }
  selUnit = null; W.sel = null;
  if (h.type === 'building' && h.id === 'hq') { sel = h; if (lpanel !== 'guard') openL('guard'); }
  else if (h.type === 'building' && h.id === 'hotel2') sel = { type: 'building', id: 'hotel' };
  else if (h.type === 'building' && h.id === 'brut2') sel = { type: 'building', id: 'brut1' };
  else if (['building', 'lenin', 'villany', 'tram', 'road', 'market', 'playground'].includes(h.type)) sel = h; else sel = null;
  A.sfx('click'); refresh();
}
function bindInput() {
  const c = $('#c'); let down = null, moved = false; const keys = {};
  c.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, b: e.button }; moved = false; c.setPointerCapture(e.pointerId); });
  c.addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - down.x, dy = e.clientY - down.y; if (!moved && Math.hypot(dx, dy) < 6) return; moved = true; W.pan(e.movementX, e.movementY); });
  c.addEventListener('pointerup', e => { const d = down; down = null; if (!d) return; if (!moved && d.b === 0) click(e); else if (!moved && d.b === 2) { if (mode) setMode(null); else { selUnit = null; W.sel = null; sel = null; refresh(); } } });
  c.addEventListener('contextmenu', e => e.preventDefault());
  c.addEventListener('wheel', e => { e.preventDefault(); W.zoom(Math.exp(e.deltaY * 0.0012)); }, { passive: false });
  addEventListener('pointermove', e => { if (drag) moveDrag(e); }); addEventListener('pointerup', e => { if (drag) endDrag(e); });
  addEventListener('keydown', e => { if (!started || G.S.over) return; keys[e.key.toLowerCase()] = 1; if (e.key === ' ') { e.preventDefault(); if (!modalOpen) { G.S.paused = !G.S.paused; hud(); } } else if (e.key === 'Escape') { if (mode) setMode(null); else if (modalOpen && !$('#modal .mimg:not(.news)')) closeModal(); else { $('#menu').classList.add('hidden'); selUnit = null; sel = null; if (W) W.sel = null; refresh(); } } else if (e.key === 'q') W.rotate(-1); else if (e.key === 'e') W.rotate(1); else if (e.key === '+' || e.key === '=') W.zoom(0.85); else if (e.key === '-') W.zoom(1.18); });
  addEventListener('keyup', e => { keys[e.key.toLowerCase()] = 0; });
  W.keys = keys;
  $('#bt-rl').onclick = () => W.rotate(-1); $('#bt-rr').onclick = () => W.rotate(1);
  $('#bt-pause').onclick = () => { G.S.paused = !G.S.paused; hud(); }; $('#bt-play').onclick = () => { G.S.paused = false; G.S.speed = 1; hud(); }; $('#bt-fast').onclick = () => { G.S.paused = false; G.S.speed = 4; hud(); };
  $('#bt-gear').onclick = settings; $('#radio').onclick = news; $('#bt-guard').onclick = () => openL('guard'); $('#bt-recon').onclick = () => openL('recon');
}

// ---------- game events ----------
const sndAt = (name, x, z) => { if (!name) return; let v = 1; if (x !== undefined && W) { const d = Math.hypot(x - W.cam.x, z - W.cam.z); v = Math.max(0.12, Math.min(1, 1.15 - d / 650)) * Math.max(0.35, Math.min(1, 1.3 - W.cam.dist / 900)); } A.sfx(name, v); };
G.on('toast', toast); G.on('change', refresh);
G.on('sfx', n => A.sfx(n));
G.on('fx', f => { if (!W) return; W.fx(f, G); if (f.sound) setTimeout(() => sndAt(f.sound, f.x, f.z), (f.delay || 0) * 1000); if (f.type === 'explosion' && !f.sound) setTimeout(() => sndAt('boom', f.x, f.z), (f.delay || 0) * 1000); });
G.on('modal', m => { if (m.sound) A.sfx(m.sound); if (m.img) modalImg(m.img, `<h2>${t(m.text + '_t')}</h2><p>${t(m.text, m.p)}</p>`, OK()); else modalPlain(`<h2>${t(m.title)}</h2><p>${t(m.text, m.p)}</p>`, OK()); });
G.on('newday', d => { A.musicDay(d); });
G.on('news', () => $('#radio').classList.add('new'));
G.on('train', () => W && W.runTrain());
G.on('battle', () => { A.musicDay(4); });
G.on('surrender', () => { A.sfx('bass'); setTimeout(() => modalImg('nov4morning', `<h2>${t('surrender_t')}</h2><p>${t('surrender')}</p>`, [{ label: t('accept'), cls: 'btn red', fn: () => { closeModal(); G.surrender(); } }, { label: t('reject'), cls: 'btn green', fn: closeModal }]), 900); });
G.on('over', endScreen);

// ---------- ambience ----------
function ambience() {
  const S = G.S, c = W.cam, zk = Math.max(0, Math.min(1, (430 - c.dist) / 300)), near = (x, z, r) => Math.max(0, 1 - Math.hypot(x - c.x, z - c.z) / r), day = 1 - W.night, quiet = S.paused ? 0 : 1, calm = S.battle.started ? 0.3 : 1;
  const st = BY_ID.station; A.loopVol('station', quiet * zk * Math.max(near(st.x, st.z, 190) * 0.55, W.trainNear < 260 ? 0.9 * (1 - W.trainNear / 260) : 0));
  const pk = Math.max(near(PARK.x, PARK.z, 150), near(PARK2.x, PARK2.z, 90)); A.loopVol('park', quiet * zk * pk * day * calm * 0.8); A.loopVol('park2', quiet * zk * near(PLAYGROUND.x, PLAYGROUND.z, 90) * day * calm * 0.6);
  A.loopVol('trees', quiet * zk * pk * 0.45); A.loopVol('wind', quiet * (0.12 + 0.35 * Math.max(0, (c.dist - 350) / 500) + 0.4 * zk * Math.max(0, Math.min(1, (c.x - 130) / 120))));
  let tk = 0, mv = 0; for (const e of S.enemies) { if (e.kind === 'inf') continue; const n = near(e.x, e.z, 420); tk = Math.max(tk, n); if (e.v > 0.5) mv = Math.max(mv, n); }
  A.loopVol('tank', quiet * mv * 0.8); A.loopVol('tracks', quiet * mv * zk * 0.6); A.loopVol('engine', quiet * tk * 0.45); A.loopVol('distant', quiet * (S.battle.started && S.enemies.length ? 0.3 : 0));
  if (!S.tram.derailed && !S.paused && Math.random() < 0.0016 * (S.speed)) { const tr = S.trams.find(x => !x.hidden && x.dir); if (tr) { const p = tramPos(tr.s); const v = near(p.x, p.z, 300) * zk; if (v > 0.05) A.sfx('bell', v); } }
  if (!S.paused && pk * zk * day * calm > 0.3 && Math.random() < 0.002) A.sfx('bird', 0.5);
}

// ---------- main loop ----------
let last = performance.now(), hudT = 0;
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(0.1, (now - last) / 1000); last = now; if (!started || !W) return;
  const k = W.keys || {}; const px = (k['arrowleft'] || k['a'] ? 1 : 0) - (k['arrowright'] || k['d'] ? 1 : 0), py = (k['arrowup'] || k['w'] ? 1 : 0) - (k['arrowdown'] || k['s'] ? 1 : 0); if ((px || py) && !modalOpen) W.pan(px * dt * 700, py * dt * 700);
  G.update(dt); W.update(dt, G); markers(false); ambience();
  hudT += dt; if (hudT > 0.25) { hudT = 0; hud(); if (sel && (sel.type === 'enemy' || sel.type === 'unit' || sel.type === 'gun')) rpanel(); if (selUnit && !G.S.units.find(u => u.id === selUnit)) { selUnit = null; W.sel = null; } }
}
[1, 2, 3, 4].forEach(d => fetch(`1956110${d}news.txt`).then(r => r.ok ? r.text() : null).then(x => { if (x && x.trim()) NEWS.hu[d - 1] = x.replace(/  +/g, '\n'); }).catch(() => { }));
langScreen(); requestAnimationFrame(frame);
