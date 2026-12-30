/* Ма̄ньси ла̄тыӈ – manysi nyelv magyaroknak. Nézetek, cirill ábécé gyakorló. */
(function () {
  'use strict';

  var D = window.MANYSI;
  var view = document.getElementById('view');
  var MAC = '\u0304';

  /* ================= segédek ================= */
  function h(tag, attrs) {
    var el = document.createElement(tag), k, i;
    if (attrs) for (k in attrs) {
      if (attrs[k] == null || attrs[k] === false) continue;
      if (k === 'class') el.className = attrs[k];
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), attrs[k]);
      else el.setAttribute(k, attrs[k] === true ? '' : attrs[k]);
    }
    for (i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  function add(el, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) { c.forEach(function (x) { add(el, x); }); return; }
    el.appendChild(typeof c === 'object' ? c : document.createTextNode(String(c)));
  }
  function mns(text, tag, cls) { return h(tag || 'span', { lang: 'mns', class: cls }, text); }

  /* Betűkre bontás: az alapbetű és a felülvonás egy egység. */
  function graphemes(s) {
    var out = [];
    Array.from(String(s).normalize('NFC')).forEach(function (ch) {
      if (ch === MAC && out.length) out[out.length - 1] += ch; else out.push(ch);
    });
    return out;
  }
  function base(g) { return g.replace(MAC, '').replace('ӣ', 'и').replace('ӯ', 'у'); }
  function isLong(g) { return g.indexOf(MAC) >= 0 || g === 'ӣ' || g === 'ӯ'; }
  function noLength(s) { return graphemes(s).map(base).join(''); }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  /* ================= mentett haladás ================= */
  var KEY = 'manysi.v1';
  var state = { seen: {}, best: {}, scope: null };
  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved && typeof saved === 'object') {
      if (saved.seen && typeof saved.seen === 'object') state.seen = saved.seen;
      if (saved.best && typeof saved.best === 'object') state.best = saved.best;
      if (Array.isArray(saved.scope)) state.scope = saved.scope;
    }
  } catch (e) { /* a tárolás nem érhető el: a haladás csak erre a munkamenetre szól */ }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* nem baj */ } }

  /* ================= adatok előkészítése ================= */
  var GROUPS = D.groups;
  var ALL = [];
  GROUPS.forEach(function (g) {
    g.letters.forEach(function (l) { l.g = g.id; l.tok = l.t.split(' / '); ALL.push(l); });
  });
  function groupById(id) { return GROUPS.filter(function (g) { return g.id === id; })[0]; }

  /* Gyakorlószavak: csak az, amit legalább két forrás egyformán ad meg; azonos alakúak összevonva. */
  var WORDS = (function () {
    var by = {}, list = [];
    D.words.forEach(function (w) {
      if (w[3] !== 2 || w[4].indexOf('Köszönés') === 0 || /[ !?…]/.test(w[0])) return;
      var gs = graphemes(w[0]);
      if (gs.length > 9) return;
      if (by[w[0]]) { by[w[0]].hu += ' / ' + w[2]; return; }
      by[w[0]] = { cyr: w[0], tr: w[1], hu: w[2], gs: gs };
      list.push(by[w[0]]);
    });
    return list;
  })();

  function wordsFor(scope) {
    var allowed = {}, longOk = scope.indexOf('manysi') >= 0;
    ALL.forEach(function (l) {
      if (scope.indexOf(l.g) >= 0) graphemes(l.lo).forEach(function (g) { allowed[base(g)] = true; });
    });
    var fit = WORDS.filter(function (w) {
      return w.gs.every(function (g) { return allowed[base(g)] && (longOk || !isLong(g)); });
    });
    return fit.length >= 8 ? { list: fit, all: false } : { list: WORDS, all: true };
  }

  /* ================= nézetváltás ================= */
  var keyHandler = null;
  function show(node, tab, kind) {
    keyHandler = null;
    view.textContent = '';
    view.appendChild(node);
    document.body.setAttribute('data-view', kind || 'page');
    Array.prototype.forEach.call(document.querySelectorAll('.tabs a'), function (a) {
      if (a.getAttribute('data-tab') === tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    window.scrollTo(0, 0);
  }
  function route() {
    var p = location.hash.replace(/^#\/?/, ''), m;
    if (p === '' || p === 'leckek') return show(home(), 'home', 'home');
    if (p === 'abece') return show(abece(), 'abece');
    if ((m = p.match(/^abece-([a-z]+)$/)) && groupById(m[1])) return show(group(groupById(m[1])), 'abece');
    if (p === 'rokon') return show(rokon(), 'home');
    if (TOBB[p]) return show(lecke(TOBB[p]), 'home');
    if (p === 'gyakorlas') return show(setup(), 'abece');
    if (p === 'kiejtes') return show(kiejtes(), 'kiejtes');
    if (p === 'forrasok') return show(forrasok(), 'forrasok');
    if (location.hash) location.replace('#'); else show(home(), 'home', 'home');
  }
  window.addEventListener('hashchange', route);
  /* Gyakorlás közben a cím nem változik, ezért az azonos címre mutató gombnál kézzel váltunk nézetet. */
  function go(hash) { if (location.hash === hash) route(); else location.hash = hash; }
  function nav(hash, cls, label, aria) { return h('button', { class: cls, type: 'button', 'aria-label': aria, onclick: function () { go(hash); } }, label); }
  document.addEventListener('keydown', function (e) {
    /* a böngésző saját billentyűparancsait (pl. Ctrl+1) nem vesszük válasznak */
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (keyHandler && !document.getElementById('info').open) keyHandler(e);
  });

  /* ================= kezdőlap ================= */
  function home() {
    var list = h('ol', { class: 'lessons' }, D.leckek.map(function (l) {
      var inner = [h('span', null, h('b', null, l[0]), mns(l[1], 'span', 'ex')),
        h('span', { class: 'badge' + (l[2] ? ' on' : '') }, l[2] ? 'elérhető' : 'hamarosan')];
      return h('li', null, l[2] ? h('a', { class: 'lesson', href: l[2] }, inner) : h('div', { class: 'lesson' }, inner));
    }));
    var card = h('section', { class: 'card', id: 'lecke-lista' },
      h('h2', null, 'Leckék'),
      h('p', { class: 'muted small' }, 'A manysi a magyar egyik legközelebbi rokon nyelve; Nyugat-Szibériában, az Ob mentén beszélik. Az elérhető leckéket bármilyen sorrendben megnyithatod: ha már ismered a cirill betűket, kezdheted a másodikkal.'),
      list);
    return h('div', { class: 'stack' },
      h('section', { class: 'hero' },
        mns('Ма̄ньси ла̄тыӈ', 'h1'),
        h('p', { class: 'sub' }, 'Manysi nyelv magyaroknak'),
        h('p', { class: 'lead' }, 'Kezdd az írással: a manysi cirill betűk nagy részét pár perc alatt megtanulod.'),
        h('div', { class: 'row' },
          h('a', { class: 'btn', href: '#abece' }, 'Cirill ábécé →'),
          h('button', { class: 'btn ghost', type: 'button', onclick: function () { card.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }, 'Leckék ↓'))),
      card);
  }

  /* ================= 2. lecke: rokon szavak ================= */
  /* Egy lecke gyakorolható elemei: { cyr, tr, ans: magyar válasz, extra, sec: szakasz } */
  var ROKON = { id: 'rokon', askHu: 'Melyik magyar szó a rokona?', askMns: 'Melyik manysi szó a rokona?', items: [] };
  D.rokon.forEach(function (g) { g.words.forEach(function (w) {
    ROKON.items.push({ cyr: w[0], tr: w[1], ans: w[3], extra: (w[2] !== w[3] ? 'Jelentése: ' + w[2] + '. ' : '') + w[4], sec: 0 });
  }); });
  var TOBB = {};
  D.tobb.forEach(function (l, n) {
    l.n = n + 3; l.next = D.tobb[n + 1]; l.items = [];
    l.askHu = 'Mit jelent?'; l.askMns = 'Hogy van manysiul?';
    l.sections.forEach(function (x, k) { if (x.quiz) x.words.forEach(function (w) { l.items.push({ cyr: w[0], tr: w[1], ans: w[2], extra: w[3], sec: k }); }); });
    TOBB[l.id] = l;
  });
  function lessonModes(l) {
    return h('section', { class: 'card' },
      h('h2', null, 'Gyakorlás'),
      h('ul', { class: 'modes' }, [
        ['-hu', 'Manysi → magyar', 'Manysi szót látsz, kiválasztod a magyar párját.'],
        ['-mns', 'Magyar → manysi', 'Magyar szót látsz, kiválasztod a manysi párját.']
      ].map(function (m) {
        var b = state.best[l.id + m[0]];
        return h('li', null, h('button', { class: 'mode', type: 'button', onclick: function () { startQuiz(l.id + m[0], [], l); } },
          h('b', null, m[1]), h('span', { class: 'd' }, m[2]),
          typeof b === 'number' && h('span', { class: 'best' }, 'legjobb: ' + b + ' / 10')));
      })));
  }
  function pair(w) {
    return h('li', null, h('span', null, mns(w[0], 'b'), h('i', null, w[1])),
      h('span', null, h('b', null, w[2]), w[3] && h('small', null, w[3])));
  }
  function lecke(l) {
    return h('div', { class: 'stack' },
      h('section', { class: 'card' },
        h('a', { class: 'back', href: '#leckek' }, '← Leckék'),
        h('h1', null, l.n + '. ' + l.title), h('p', null, l.lead)),
      l.sections.map(function (x) {
        return h('section', { class: 'card' }, h('h2', null, x.title), x.lead && h('p', null, x.lead),
          x.words.length > 0 && h('ul', { class: 'pairs' }, x.words.map(pair)),
          x.dialog && h('ul', { class: 'dialog' }, x.dialog.map(function (d) {
            return h('li', { class: d[0] === 'Anna' ? null : 'me' }, h('small', null, d[0]), mns(d[1], 'b'), h('i', null, d[2]), h('span', null, d[3]));
          })),
          x.points && h('ul', { class: 'list' }, x.points.map(function (t) { return h('li', null, t); })));
      }),
      lessonModes(l),
      h('div', { class: 'row' }, l.next ? h('a', { class: 'btn', href: '#' + l.next.id }, 'Következő: ' + l.next.title + ' →') : h('a', { class: 'btn', href: '#leckek' }, 'Vissza a leckékhez')));
  }
  function rokon() {
    return h('div', { class: 'stack' },
      h('section', { class: 'card' },
        h('a', { class: 'back', href: '#leckek' }, '← Leckék'),
        h('h1', null, '2. Rokon szavak'),
        h('p', null, 'Ezek a manysi szavak ugyanabból az ősi szóból származnak, mint a magyar párjuk. Nem kölcsönzések: a két nyelv közös örökségei. A cirill alak mellett ott az átírás, így betűismeret nélkül is haladhatsz.')),
      h('section', { class: 'card' },
        h('h2', null, 'Négy szabály, ami segít felismerni őket'),
        h('ul', { class: 'list' }, D.szabalyok.map(function (r) {
          return h('li', null, h('b', null, r[0]), ' (' + r[2] + '): ', mns(r[1]));
        })),
        h('p', { class: 'muted small' }, 'Bal oldalon a mai manysi hang áll, jobb oldalon a magyar megfelelője. A nyíl nem azt jelenti, hogy a magyar a manysiból alakult ki.')),
      D.rokon.map(function (g) {
        return h('section', { class: 'card' }, h('h2', null, g.title),
          h('ul', { class: 'pairs' }, g.words.map(function (w) {
            return h('li', null,
              h('span', null, mns(w[0], 'b'), h('i', null, w[1])),
              h('span', null, h('b', null, w[3]), w[2] !== w[3] && h('small', null, 'jelentése: ' + w[2]), w[4] && h('small', null, w[4])));
          })));
      }),
      lessonModes(ROKON),
      h('div', { class: 'row' }, h('a', { class: 'btn', href: '#' + D.tobb[0].id }, 'Következő: ' + D.tobb[0].title + ' →')));
  }

  /* ================= ábécé: csoportok ================= */
  function abece() {
    var seen = GROUPS.filter(function (g) { return state.seen[g.id]; }).length;
    return h('div', { class: 'stack' },
      h('section', { class: 'card' },
        h('h1', null, 'Cirill ábécé'),
        h('p', null, 'A manysi írás az orosz ábécére épül, kiegészítve az ӈ betűvel és a hosszú magánhangzók felülvonásával. Hat rövid csoportban haladunk: nézd át őket sorban, aztán gyakorolj.'),
        h('p', { class: 'muted small' }, seen + ' / ' + GROUPS.length + ' csoportot néztél már meg.'),
        h('ol', { class: 'groups' }, GROUPS.map(function (g, i) {
          return h('li', null, h('a', { class: 'group', href: '#abece-' + g.id },
            h('b', null, (i + 1) + '. ' + g.title),
            h('span', { class: 'n' + (state.seen[g.id] ? ' seen' : '') }, state.seen[g.id] ? '✓ megnézve' : g.letters.length + ' betű'),
            mns(g.letters.map(function (l) { return l.lo; }).join(' '), 'span', 'prev')));
        })),
        h('div', { class: 'row' }, h('a', { class: 'btn', href: '#gyakorlas' }, 'Gyakorlás →'))));
  }

  /* ================= ábécé: egy csoport betűi ================= */
  function group(g) {
    if (!state.seen[g.id]) { state.seen[g.id] = true; save(); }
    var i = GROUPS.indexOf(g), next = GROUPS[i + 1];
    return h('div', { class: 'stack' },
      h('section', { class: 'card' },
        h('a', { class: 'back', href: '#abece' }, '← Csoportok'),
        h('h1', null, (i + 1) + '. ' + g.title),
        h('p', null, g.lead)),
      h('ul', { class: 'letters' }, g.letters.map(function (l) {
        return h('li', { class: 'card letter' },
          h('div', { class: 'glyph', lang: 'mns' }, l.up + ' ' + l.lo, h('small', { lang: 'hu' }, l.t)),
          h('div', null,
            h('p', null, l.note),
            l.ex && h('p', { class: 'exw' }, mns(l.ex[0], 'b'), h('i', null, l.ex[1]), ' – ' + l.ex[2])));
      })),
      h('section', { class: 'card' },
        h('div', { class: 'row' },
          h('button', { class: 'btn', type: 'button', onclick: function () { startQuiz('betu-hang', [g.id]); } }, 'Gyakorlom ezt a csoportot'),
          next ? h('a', { class: 'btn ghost', href: '#abece-' + next.id }, 'Következő: ' + next.title + ' →')
               : h('a', { class: 'btn ghost', href: '#gyakorlas' }, 'Vegyes gyakorlás →'))));
  }

  /* ================= gyakorlás: beállítás ================= */
  var MODES = [
    { id: 'betu-hang', title: 'Betű → hang', d: 'Látod a cirill betűt, kiválasztod, hogyan hangzik.' },
    { id: 'hang-betu', title: 'Hang → betű', d: 'Látod az átírást, kiválasztod a hozzá tartozó betűt.' },
    { id: 'olvasas', title: 'Szóolvasás', d: 'Manysi szót látsz, kiválasztod a helyes átírását.' },
    { id: 'kirako', title: 'Szókirakó', d: 'Az átírás alapján kirakod a szót cirill betűkből.' }
  ];
  function defaultScope() {
    if (state.scope && state.scope.length) return state.scope.filter(groupById);
    var seen = GROUPS.filter(function (g) { return state.seen[g.id]; }).map(function (g) { return g.id; });
    return seen.length ? seen : ['ismeros', 'hamis'];
  }
  function setup() {
    var scope = defaultScope();
    var chips = h('ul', { class: 'chips' }, GROUPS.map(function (g) {
      var inp = h('input', { type: 'checkbox', checked: scope.indexOf(g.id) >= 0, 'data-g': g.id,
        onchange: function () { state.scope = read(); save(); warn.textContent = ''; } });
      return h('li', null, h('label', { class: 'chip' }, inp, h('span', null, g.title)));
    }));
    var warn = h('p', { class: 'muted small', 'aria-live': 'polite' });
    function read() {
      return Array.prototype.filter.call(chips.querySelectorAll('input'), function (i) { return i.checked; })
        .map(function (i) { return i.getAttribute('data-g'); });
    }
    function go(mode) {
      var sc = read();
      if (!sc.length) { warn.textContent = 'Válassz ki legalább egy csoportot.'; return; }
      state.scope = sc; save();
      startQuiz(mode, sc);
    }
    return h('div', { class: 'stack' },
      h('section', { class: 'card' },
        h('a', { class: 'back', href: '#abece' }, '← Csoportok'),
        h('h1', null, 'Gyakorlás'),
        h('h2', null, 'Mely betűkből?'),
        chips, warn),
      h('section', { class: 'card' },
        h('h2', null, 'Milyen feladat legyen?'),
        h('ul', { class: 'modes' }, MODES.map(function (m) {
          var b = state.best[m.id];
          return h('li', null, h('button', { class: 'mode', type: 'button', onclick: function () { go(m.id); } },
            h('b', null, m.title), h('span', { class: 'd' }, m.d),
            typeof b === 'number' && h('span', { class: 'best' }, 'legjobb: ' + b + ' / 10')));
        })),
        h('p', { class: 'muted small' }, 'Egy kör tíz kérdés. A szavas feladatok csak olyan szót adnak, amelyet két forrás is egyformán közöl.')));
  }

  /* ================= gyakorlás: a kör ================= */
  var N = 10;
  function disjoint(a, b) { return a.tok.every(function (t) { return b.tok.indexOf(t) < 0; }); }
  function take(list, n) {
    var out = [];
    if (!list.length) return out;
    while (out.length < n) out = out.concat(shuffle(list));
    return out.slice(0, n);
  }

  function startQuiz(mode, scope, les) {
    var pool = ALL.filter(function (l) { return scope.indexOf(l.g) >= 0; });
    var wf = wordsFor(scope), wordMode = mode === 'olvasas' || mode === 'kirako';
    var rk = !!les, home2 = rk ? '#' + les.id : '#gyakorlas';
    var items = take(rk ? les.items : wordMode ? wf.list : pool, N);
    if (!items.length) { go(home2); return; }
    var i = 0, good = 0, title = rk ? 'Kész' : MODES.filter(function (m) { return m.id === mode; })[0].title;

    var bar = h('i'), cnt = h('span', { class: 'cnt' });
    var body = h('div', { class: 'stack' });
    var root = h('div', { class: 'stack' },
      h('section', { class: 'card' },
        h('div', { class: 'qbar' },
          nav(home2, 'back x', '✕', 'Kilépés a gyakorlásból'),
          h('span', { class: 'prog' }, bar), cnt),
        body));
    show(root, rk ? 'home' : 'abece', 'quiz');

    function next() {
      if (i >= N) return finish();
      bar.style.width = (i / N * 100) + '%';
      cnt.textContent = (i + 1) + ' / ' + N;
      body.textContent = '';
      if (mode === 'kirako') build(items[i]); else choice(items[i]);
    }

    function feedback(ok, text, extra) {
      if (ok) good++;
      i++;
      bar.style.width = (i / N * 100) + '%';
      var btn = h('button', { class: 'btn', type: 'button', onclick: next }, i >= N ? 'Eredmény' : 'Tovább');
      var fb = h('div', { class: 'fb', role: 'status' },
        h('p', null, h('span', { class: 'v ' + (ok ? 'ok' : 'bad') }, ok ? 'Helyes! ' : 'Nem egészen. '), text),
        extra && h('p', { class: 'muted small' }, extra), btn);
      body.appendChild(fb);
      btn.focus({ preventScroll: true });
      keyHandler = function (e) { if (e.key === 'Enter') { e.preventDefault(); next(); } };
    }

    /* --- négy válaszlehetőség --- */
    function choice(it) {
      var ask, prompt, right, opts, cyrOpts = false;
      if (rk) {
        var toHu = /-hu$/.test(mode), f = function (w) { return toHu ? w.ans : w.cyr; };
        ask = toHu ? les.askHu : les.askMns;
        prompt = toHu ? h('div', null, mns(it.cyr, 'p', 'prompt word'), h('p', { class: 'ask' }, it.tr)) : h('p', { class: 'prompt lat' }, it.ans);
        right = f(it); cyrOpts = !toHu;
        /* az azonos alakú vagy jelentésű szavak (fej–fog, hét–száz) nem kerülhetnek egymás mellé; előbb ugyanabból a szakaszból választunk */
        var used = [it], rest = shuffle(les.items);
        rest.filter(function (w) { return w.sec === it.sec; }).concat(rest).forEach(function (w) {
          if (used.length < 4 && used.every(function (u) { return u.cyr !== w.cyr && u.ans !== w.ans; })) used.push(w);
        });
        opts = used.map(f);
      } else if (mode === 'betu-hang') {
        ask = 'Hogyan hangzik ez a betű?'; prompt = mns(it.up === it.lo ? it.lo : it.up + ' ' + it.lo, 'p', 'prompt');
        right = it.t;
        opts = distract(it, function (l) { return l.t; });
      } else if (mode === 'hang-betu') {
        ask = 'Melyik betű jelöli ezt?'; prompt = h('p', { class: 'prompt lat' }, it.t);
        right = it.lo; cyrOpts = true;
        opts = distract(it, function (l) { return l.lo; });
      } else {
        ask = 'Hogyan olvasod?'; prompt = mns(it.cyr, 'p', 'prompt word');
        right = it.tr;
        var others = shuffle(WORDS.filter(function (w) { return w.tr !== it.tr; }));
        others.sort(function (a, b) { return Math.abs(a.gs.length - it.gs.length) - Math.abs(b.gs.length - it.gs.length); });
        opts = [it.tr].concat(shuffle(others.slice(0, 7)).slice(0, 3).map(function (w) { return w.tr; }));
      }
      opts = shuffle(opts);
      var buttons = opts.map(function (o, k) {
        return h('button', { class: 'opt' + (cyrOpts ? ' cyr' : '') + (o.length > 9 ? ' long' : ''), type: 'button', lang: cyrOpts ? 'mns' : null,
          onclick: function () { answer(k); } }, o, rk && cyrOpts && h('small', { lang: 'hu' }, les.items.filter(function (w) { return w.cyr === o; })[0].tr));
      });
      function answer(k) {
        if (buttons[0].disabled) return;
        var ok = opts[k] === right;
        buttons.forEach(function (b, j) { b.disabled = true; if (opts[j] === right) b.classList.add('ok'); });
        if (!ok) buttons[k].classList.add('bad');
        var text, extra;
        if (rk) {
          text = [mns(it.cyr, 'b'), ' (' + it.tr + ') – ' + it.ans];
          extra = it.extra;
        } else if (mode === 'olvasas') { text = [mns(it.cyr, 'b'), ' = ' + it.tr + ' – jelentése: ' + it.hu + '.']; }
        else {
          text = [mns(it.up + ' ' + it.lo, 'b'), ' = ' + it.t + '. '];
          extra = it.note + (it.ex ? ' Például: ' + it.ex[0] + ' (' + it.ex[1] + ') – ' + it.ex[2] + '.' : '');
        }
        feedback(ok, text, extra);
      }
      body.appendChild(h('p', { class: 'ask' }, ask));
      body.appendChild(prompt);
      body.appendChild(h('div', { class: 'opts' + (opts.some(function (o) { return o.length > 7; }) ? ' small' : '') }, buttons));
      keyHandler = function (e) { var k = '1234'.indexOf(e.key); if (k >= 0 && k < buttons.length) answer(k); };
    }
    function distract(it, f) {
      var cand = shuffle(pool.filter(function (l) { return l !== it && disjoint(l, it); }));
      var rest = shuffle(ALL.filter(function (l) { return l !== it && disjoint(l, it) && cand.indexOf(l) < 0; }));
      var out = [f(it)], used = [it];
      cand.concat(rest).forEach(function (l) {
        if (out.length >= 4) return;
        if (out.indexOf(f(l)) >= 0 || !used.every(function (u) { return disjoint(u, l); })) return;
        out.push(f(l)); used.push(l);
      });
      return out;
    }

    /* --- szókirakó --- */
    function build(w) {
      var target = graphemes(w.cyr.toLowerCase());
      var extraPool = shuffle(ALL.filter(function (l) {
        return graphemes(l.lo).length === 1 && target.indexOf(l.lo) < 0 && (scope.indexOf(l.g) >= 0 || l.g === 'hamis' || l.g === 'uj');
      })).slice(0, 3).map(function (l) { return l.lo; });
      var tiles = shuffle(target.concat(extraPool)).map(function (g) { return { g: g, used: false }; });
      var picked = [], done = false;
      var slots = h('div', { class: 'slots', lang: 'mns', 'aria-label': 'A kirakott szó' });
      var tray = h('div', { class: 'tiles', lang: 'mns' });
      var check = h('button', { class: 'btn', type: 'button', disabled: true, onclick: verify }, 'Ellenőrzés');
      var clear = h('button', { class: 'btn ghost', type: 'button', onclick: function () { if (done) return; picked.forEach(function (t) { t.used = false; }); picked = []; draw(); } }, 'Törlés');
      function draw() {
        slots.textContent = ''; tray.textContent = '';
        picked.forEach(function (t, k) {
          slots.appendChild(h('button', { class: 'tile', type: 'button', 'aria-label': t.g + ' – visszavétel',
            onclick: function () { if (done) return; t.used = false; picked.splice(k, 1); draw(); } }, t.g));
        });
        tiles.forEach(function (t) {
          tray.appendChild(h('button', { class: 'tile' + (t.used ? ' used' : ''), type: 'button', disabled: t.used,
            onclick: function () { if (done || t.used) return; t.used = true; picked.push(t); draw(); } }, t.g));
        });
        check.disabled = !picked.length;
      }
      function verify() {
        if (done || !picked.length) return;
        done = true;
        var got = picked.map(function (t) { return t.g; }).join(''), want = target.join('');
        var exact = got === want, near = !exact && noLength(got) === noLength(want);
        slots.classList.add(exact || near ? 'ok' : 'bad');
        check.disabled = true; clear.disabled = true;
        feedback(exact || near, [mns(w.cyr, 'b'), ' = ' + w.tr + ' – ' + w.hu + '.'],
          near ? 'A betűk jók, csak a hosszúságjel tér el. Ezt a források sem jelölik mindig egyformán, ezért elfogadtam.' : null);
      }
      body.appendChild(h('p', { class: 'ask' }, 'Rakd ki cirill betűkből!'));
      body.appendChild(h('p', { class: 'prompt lat' }, w.tr));
      body.appendChild(h('p', { class: 'gloss' }, 'jelentése: ' + w.hu));
      body.appendChild(slots);
      body.appendChild(tray);
      body.appendChild(h('div', { class: 'row' }, check, clear));
      draw();
      keyHandler = function (e) { if (e.key === 'Enter' && !done) { e.preventDefault(); verify(); } };
    }

    function finish() {
      keyHandler = null;
      if (!(state.best[mode] >= good)) { state.best[mode] = good; save(); }
      var msg = good === N ? (rk ? 'Hibátlan! Jöhet a másik irány vagy a következő lecke.' : 'Hibátlan! Jöhet a következő csoport vagy egy nehezebb feladat.')
        : good >= 7 ? 'Szép munka. Még egy kör, és biztosan megy.'
        : 'Nézd át újra a ' + (rk ? 'szópárokat' : 'betűkártyákat') + ', aztán próbáld meg még egyszer.';
      body.textContent = '';
      bar.style.width = '100%'; cnt.textContent = title;
      body.appendChild(h('div', { class: 'score' },
        h('p', { class: 'big' }, good + ' / ' + N), h('p', null, msg),
        wordMode && wf.all && h('p', { class: 'muted small' }, 'A kiválasztott betűkből még kevés szó rakható ki, ezért a teljes szókészletből kérdeztem.')));
      body.appendChild(h('div', { class: 'row' },
        h('button', { class: 'btn', type: 'button', onclick: function () { startQuiz(mode, scope, les); } }, 'Még egy kör'),
        nav(home2, 'btn ghost', rk ? 'Vissza a leckéhez' : 'Másik feladat'),
        rk ? nav('#leckek', 'btn ghost', 'Leckék') : nav('#abece', 'btn ghost', 'Betűkártyák')));
    }

    next();
  }

  /* ================= kiejtés és átírás ================= */
  function ext(href, text) { return h('a', { href: href, target: '_blank', rel: 'noopener' }, text); }
  function kiejtes() {
    return h('div', { class: 'stack' },
      h('section', { class: 'card' },
        h('h1', null, 'Kiejtés és átírás'),
        h('p', null, 'A manysi szavak mellett magyaros átírást is látsz. Ez betűhív segédlet: megmutatja, melyik cirill betű nagyjából milyen hangot jelöl. Nem pontos ejtésleírás, és nyelvész még nem lektorálta.'),
        h('table', { class: 'tr' },
          h('thead', null, h('tr', null, h('th', null, 'Cirill'), h('th', null, 'Átírás'), h('th', null, 'Kiejtés magyar fülnek'))),
          h('tbody', null, D.atiras.map(function (r) { return h('tr', null, mns(r[0], 'td'), h('td', null, r[1]), h('td', null, r[2])); })))),
      h('section', { class: 'card' },
        h('h2', null, 'Amire figyelj'),
        h('ul', { class: 'list' },
          h('li', null, h('b', null, 'Hosszúság. '), 'A felülvonás hosszú magánhangzót jelöl, és jelentést különböztet meg: ', mns('сам'), ' ’szem’, ', mns('са̄м'), ' ’sarok’. A források nem mindig egyformán jelölik, ezért a szókirakó a felülvonás nélküli választ is elfogadja.'),
          h('li', null, h('b', null, 'Lágyítás. '), 'A я, ю, ё, е és a ь meglágyítja az előtte álló л, н, с, т hangot: ', mns('ня̄л'), ' = nyál ’nyíl’. Az и előtt a lágyság az írásból nem látszik: ', mns('нила'), ' = nyila ’négy’.'),
          h('li', null, h('b', null, 'Az ы két arca. '), 'Az első szótagban i-féle hang (', mns('сым'), ' = szim ’szív’), később elmosódó ə (', mns('ла̄тыӈ'), ' = látəng ’nyelv’).'),
          h('li', null, h('b', null, 'сь vagy щ. '), 'Ugyanazt a lágy sz hangot kétféleképp írják. Ez a program a щ-t használja: ', mns('ща̄нь'), ' ’anya’ (másutt: ', mns('ся̄нь'), ').'))),
      h('section', { class: 'card' },
        h('h2', null, 'Hol hallgathatsz manysi beszédet?'),
        h('p', null, 'Ebben a programban nincs felolvasás, mert szabadon beépíthető manysi hangot nem találtunk. Élő és gépi manysi beszédet ezeken a külső oldalakon hallhatsz:'),
        h('ul', { class: 'list' },
          h('li', null, ext('https://ethnoportal.admhmao.ru', 'Etnoportál'), ' – hanti-manszijszki szótár és fordító, a szavak gépi felolvasásával (orosz nyelvű oldal).'),
          h('li', null, ext('https://en.wikipedia.org/wiki/Northern_Mansi', 'Wikipédia: Northern Mansi'), ' – rövid hangminták, köztük az Emberi Jogok Nyilatkozatának 1. cikke manysiul.'),
          h('li', null, ext('https://khanty-yasang.ru/luima-seripos', 'Лӯима̄ сэ̄рипос'), ' – a manysi nyelvű újság, a cikkek egy részéhez hangfelvétellel.'),
          h('li', null, ext('https://mansitranslator.ru', 'mansitranslator.ru'), ' – orosz–manysi szótár anyanyelvi beszélők felvételeivel.')),
        h('p', { class: 'muted small' }, 'Ezek tőlünk független oldalak. Az orosz oldalak egy része külföldről időnként nem érhető el.')));
  }

  /* ================= források ================= */
  function forrasok() {
    return h('div', { class: 'stack' },
      h('section', { class: 'card' },
        h('h1', null, 'Források'),
        h('p', null, 'A program az északi manysi szoszvai irodalmi normáját követi. A szóalakok két szabad licencű szólistából származnak, egymással és további forrásokkal egyeztetve.'),
        h('ul', { class: 'list' },
          h('li', null, ext('https://github.com/giellalt/dict-mns-hun', 'Northern Mansi – Hungarian dictionary'), ', GiellaLT / UiT, CC BY 4.0.'),
          h('li', null, 'Dellert, J. és mtsai (2020): ', ext('http://www.northeuralex.org', 'NorthEuraLex 0.9'), ', CC BY 4.0.'),
          h('li', null, 'A rokon szavak igazolása: ', ext('https://github.com/lexibank/uralex', 'UraLex'), ' uráli alapszókincs-adatbázis (CC BY 4.0), a ',  mns('лув, ня̄л, тӯя, во̄й'), ' szavaknál a Wiktionary (CC BY-SA).'),
          h('li', null, 'A ragozott alakok: ', ext('https://github.com/giellalt/lang-mns', 'GiellaLT lang-mns'), ' nyelvtani elemző ellenőrző táblái és a Wikipédia Northern Mansi szócikke.'),
          h('li', null, 'A tízesek: NorthEuraLex és ', ext('https://webnyelv.hu/manysi-szamok/', 'webnyelv.hu'), '.'),
          h('li', null, 'Gugán Katalin (főszerk.): ', ext('https://store.nytud.hun-ren.hu/wp-content/uploads/2024/07/Hanti_hadak.pdf', 'Hanti hadak, manysi mesék'), ' – kalauz legközelebbi nyelvrokonainkhoz.'),
          h('li', null, ext('https://en.wikipedia.org/wiki/Mansi_alphabets', 'Wikipédia: Mansi alphabets'), ' és ', ext('https://en.wikipedia.org/wiki/Northern_Mansi', 'Northern Mansi'), ' (CC BY-SA) – ábécé, köszönések.'))),
      h('section', { class: 'card' },
        h('h2', null, 'Mennyire megbízható?'),
        h('ul', { class: 'list' },
          h('li', null, 'A cirill gyakorló szavas feladatai csak olyan szót használnak, amelyet legalább két forrás egyformán ad meg. A leckékben olyan szó is előfordul, amelynek írásmódja forrásonként eltér.'),
          h('li', null, 'A magánhangzók hosszúságának jelölésében a források több szónál eltérnek.'),
          h('li', null, 'A köszönések egyetlen forrásból származnak.'),
          h('li', null, 'A tananyagot nyelvész még nem lektorálta. Ha hibát találsz, jelezd!')),
        h('p', { class: 'small' }, 'A részletes jegyzék és a teljes szólista: ', h('a', { href: 'adatok/manysi-forrasok.md' }, 'manysi-forrasok.md'), ', ', h('a', { href: 'adatok/manysi-alapszokincs.csv' }, 'manysi-alapszokincs.csv'), '.')));
  }

  /* ================= háttér: a rajz kivágása a képernyő arányához ================= */
  var scene = document.getElementById('hatter');
  function fitScene() {
    var w = window.innerWidth, ht = window.innerHeight;
    if (!scene || !w || !ht) return;
    var a = w / ht;
    /* álló képernyőn több ég látszik; a két alak és az állataik (kb. 570 egység) mindig beférnek */
    var vh = Math.max(a < 0.8 ? 1140 : a < 1.3 ? 1000 : 900, 570 / a);
    vh = Math.min(vh, 1500);
    var vw = Math.min(vh * a, 2440);
    var x0 = 600 - vw / 2, y0 = 800 - vh;
    scene.setAttribute('viewBox', Math.round(x0) + ' ' + Math.round(y0) + ' ' + Math.round(vw) + ' ' + Math.round(vh));
    /* ami a kivágáson kívül esik (hópelyhek, csillagok), azt nem animáljuk: telefonon ez a rajz nagyobbik fele */
    Array.prototype.forEach.call(scene.querySelectorAll('.sc-f,.sc-tw'), function (c) {
      var x = +c.getAttribute('cx'), y = +c.getAttribute('cy');
      var out = x < x0 - 70 || x > x0 + vw + 70 || (c.getAttribute('class').indexOf('sc-tw') >= 0 && y < y0 - 10);
      c.style.display = out ? 'none' : '';
    });
  }
  fitScene();
  window.addEventListener('resize', fitScene);

  /* ================= információ (i gomb a fejlécben) ================= */
  var info = document.getElementById('info');
  document.getElementById('info-paypal').textContent = ['csdani8507', 'gmail.com'].join('@');
  document.getElementById('info-btn').addEventListener('click', function () {
    if (info.showModal) info.showModal(); else info.setAttribute('open', '');
  });
  info.addEventListener('click', function (e) {
    if (e.target === info || e.target.hasAttribute('data-close')) { if (info.close) info.close(); else info.removeAttribute('open'); }
  });

  /* Indulás. Ha a lapot olyan helyen nézik, amely frissítéskor visszaadja az állapotot, azt is átvesszük. */
  var hot = window.claude && window.claude.hot;
  function start(d) {
    if (d && d.state && typeof d.state === 'object') {
      ['seen', 'best'].forEach(function (k) { if (d.state[k] && typeof d.state[k] === 'object') state[k] = d.state[k]; });
      if (Array.isArray(d.state.scope)) state.scope = d.state.scope;
    }
    route();
  }
  if (hot && hot.snapshot) hot.snapshot(function () { return { state: state }; });
  if (hot && hot.ready) hot.ready(start); else start(hot && hot.data);
})();
