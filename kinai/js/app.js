/* Nǐ hǎo! – kínai nyelv magyaroknak. Build nélküli, egyoldalas alkalmazás. */
(function () {
  'use strict';

  var C = window.COURSE, P = window.Pinyin;
  var view = document.getElementById('view');
  var dlg = document.getElementById('word');

  /* ================= segédek ================= */
  function h(tag, props) {
    var el = document.createElement(tag), i, k;
    if (props) for (k in props) {
      var v = props[k];
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else if (k === 'style') el.style.cssText = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  function add(el, kid) {
    if (kid == null || kid === false) return;
    if (Array.isArray(kid)) kid.forEach(function (x) { add(el, x); });
    else el.appendChild(kid.nodeType ? kid : document.createTextNode(String(kid)));
  }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function plain(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function dayNow() { var d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5); }

  /* ================= szókincs-index ================= */
  var WORDS = [], BYZH = {};
  C.lessons.forEach(function (L) {
    L.words.forEach(function (w) {
      var o = { zh: w[0], py: w[1], hu: w[2], note: w[3] || '', lesson: L.id };
      WORDS.push(o); BYZH[o.zh] = o;
    });
  });
  var CONF = {};
  C.confusable.forEach(function (g) {
    g.forEach(function (a) { CONF[a] = CONF[a] || {}; g.forEach(function (b) { if (a !== b) CONF[a][b] = 1; }); });
  });
  var SOUND = {};
  WORDS.forEach(function (w) { var k = P.numbered(w.py); SOUND[k] = (SOUND[k] || 0) + 1; });
  function hasHomophone(w) { return SOUND[P.numbered(w.py)] > 1; }
  function lessonById(id) { return C.lessons.filter(function (L) { return L.id === +id; })[0]; }

  /* ================= haladás (localStorage) ================= */
  var KEY = 'nihao.v1';
  function blank() { return { v: 1, words: {}, lessons: {}, days: [], settings: { pinyinInQuiz: true, rate: 0.8, voice: '' } }; }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) { var d = JSON.parse(raw), b = blank(); d.settings = Object.assign(b.settings, d.settings || {}); return Object.assign(b, d); }
    } catch (e) { /* privát mód vagy sérült adat: tiszta lappal indulunk */ }
    return blank();
  }
  var S = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* nem menthető – a munkamenet így is működik */ } }

  var IV = [0, 1, 3, 7, 14, 30]; /* ismétlési közök napokban, dobozonként */
  function grade(zh, ok) {
    var w = S.words[zh] || (S.words[zh] = { b: 0, d: 0, r: 0, x: 0 }), t = dayNow();
    if (ok) { w.b = Math.min(5, w.b + 1); w.r++; w.d = t + IV[w.b]; }
    else { w.b = 0; w.x++; w.d = t; }
    if (S.days[S.days.length - 1] !== t) { S.days.push(t); S.days = S.days.slice(-400); }
    save();
  }
  function box(zh) { return S.words[zh] ? S.words[zh].b : -1; }
  function dueWords() {
    var t = dayNow();
    return WORDS.filter(function (w) { var s = S.words[w.zh]; return s && s.d <= t; });
  }
  function knownCount() { return WORDS.filter(function (w) { return box(w.zh) >= 1; }).length; }
  function streak() {
    var t = dayNow(), n = 0, set = {};
    S.days.forEach(function (d) { set[d] = 1; });
    var d = set[t] ? t : t - 1;
    while (set[d]) { n++; d--; }
    return n;
  }
  function lessonProgress(L) {
    var k = L.words.filter(function (w) { return box(w[0]) >= 1; }).length;
    return { known: k, total: L.words.length, passed: !!(S.lessons[L.id] && S.lessons[L.id].passed) };
  }
  function nextLesson() { return C.lessons.filter(function (L) { return !lessonProgress(L).passed; })[0] || null; }

  /* ================= hang (böngésző beszédszintézise) ================= */
  var Speech = {
    supported: 'speechSynthesis' in window,
    voices: [], voice: null, known: false,
    load: function () {
      if (!this.supported) return;
      var all = window.speechSynthesis.getVoices();
      this.known = all.length > 0;
      this.voices = all.filter(function (v) { return /^(zh|cmn)/i.test(v.lang) && !/HK|yue/i.test(v.lang); });
      var want = S.settings.voice, byName = this.voices.filter(function (v) { return v.name === want; })[0];
      this.voice = byName || this.voices.filter(function (v) { return /CN|Hans/i.test(v.lang); })[0] || this.voices[0] || null;
    },
    usable: function () { return this.supported && (!this.known || this.voices.length > 0); },
    say: function (text, rate) {
      if (!this.supported) return;
      var ss = window.speechSynthesis; ss.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = this.voice ? this.voice.lang : 'zh-CN';
      if (this.voice) u.voice = this.voice;
      u.rate = rate || S.settings.rate;
      ss.speak(u);
    }
  };
  if (Speech.supported) {
    Speech.load();
    window.speechSynthesis.addEventListener && window.speechSynthesis.addEventListener('voiceschanged', function () { Speech.load(); if (/beallitasok/.test(location.hash)) render(); });
  }

  /* ================= közös elemek ================= */
  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
  function sayBtn(text, cls) {
    return h('button', { class: 'say' + (cls ? ' ' + cls : ''), type: 'button', 'aria-label': 'Meghallgatás', title: 'Meghallgatás', html: ICON,
      onclick: function (e) { e.stopPropagation(); Speech.say(text); } });
  }
  function tian(zh, cls) {
    var chars = Array.from(zh), n = chars.length;
    return h('span', { class: 'tian' + (n === 3 ? ' n3' : n >= 4 ? ' n4' : '') + (cls ? ' ' + cls : ''), lang: 'zh-Hans' },
      chars.map(function (c) { return h('i', null, c); }));
  }
  function zhSpan(text) { return h('span', { class: 'zh', lang: 'zh-Hans' }, text); }
  /* Pinjin a hangok színével: 1 kék, 2 zöld, 3 borostyán, 4 piros, semleges szürke. */
  function pyEl(py, tail) {
    var el = h('span', { class: 'py' });
    py.split(' ').forEach(function (chunk, ci) {
      if (ci) add(el, ' ');
      chunk.split("'").forEach(function (part, pi) {
        if (pi) add(el, "'");
        var syl = P.syllables(part);
        if (!syl.length) add(el, part);
        syl.forEach(function (s) { add(el, h('span', { class: 't' + s.tone }, s.text)); });
      });
    });
    if (tail) add(el, tail);
    return el;
  }
  /* {{írásjegy|pinjin|jelentés}} példák a magyarázó szövegben */
  function rich(text) {
    var out = [], re = /\{\{([^|}]+)\|([^|}]+)\|([^}]+)\}\}/g, m, last = 0;
    while ((m = re.exec(text))) {
      if (m.index > last) out.push(text.slice(last, m.index));
      out.push(example(m[1], m[2], m[3]));
      last = m.index + m[0].length;
    }
    if (last < text.length) out.push(text.slice(last));
    return out;
  }
  function example(zh, py, hu) {
    return h('button', { class: 'ex', type: 'button', title: 'Meghallgatás', onclick: function () { Speech.say(zh); } },
      zhSpan(zh), pyEl(py), h('span', { class: 'hu' }, hu));
  }
  var END = { '。': '.', '？': '?', '！': '!', '': '' };
  function sentZh(s) { return s.zh.split('|').join('') + s.end; }
  function sentPy(s) { var t = s.py.split('|').join(' '); return t.charAt(0).toUpperCase() + t.slice(1); }
  function contour(n) {
    var paths = { 1: 'M8 6H56', 2: 'M8 26L56 6', 3: 'M8 32L28 42L56 14', 4: 'M8 6L56 42' };
    var guide = '<path d="M4 6H60M4 24H60M4 42H60" stroke="#b5d8c9" stroke-width="1" stroke-dasharray="3 3"/>';
    var mark = n ? '<path d="' + paths[n] + '" stroke="var(--t' + n + ')" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
      : '<circle cx="32" cy="28" r="5" fill="var(--t0)"/>';
    return h('span', { class: 'contour', html: '<svg viewBox="0 0 64 48" width="64" height="48" aria-hidden="true">' + guide + mark + '</svg>' });
  }
  function seal(big, stamp) { return h('span', { class: 'seal' + (big ? ' big' : '') + (stamp ? ' stamp' : ''), lang: 'zh-Hans', title: 'Teljesítve (合格 hégé: megfelelt)' }, '合格'); }
  function title(t) { document.title = (t ? t + ' – ' : '') + 'Nǐ hǎo! Kínai nyelv magyaroknak'; }

  /* ================= szó részletei: vonássorrend, írás ================= */
  var strokesPromise = null;
  function loadStrokes() {
    if (window.STROKES) return Promise.resolve(true);
    if (!strokesPromise) strokesPromise = new Promise(function (res) {
      var s = document.createElement('script');
      s.src = 'js/strokes.js';
      s.onload = function () { res(!!window.STROKES); };
      s.onerror = function () { strokesPromise = null; res(false); };
      document.head.appendChild(s);
    });
    return strokesPromise;
  }
  function openWord(w) {
    var chars = Array.from(w.zh), writers = [], boxes = [];
    var status = h('p', { class: 'muted small', 'aria-live': 'polite' }, 'Vonásadatok betöltése…');
    var size = chars.length >= 4 ? 108 : 132;
    chars.forEach(function (c) { boxes.push(h('div', { class: 'writer' + (chars.length >= 4 ? ' n4' : ''), lang: 'zh-Hans' }, c)); });
    var bPlay = h('button', { class: 'btn ghost', type: 'button', disabled: true, onclick: play }, 'Vonássorrend');
    var bQuiz = h('button', { class: 'btn ghost', type: 'button', disabled: true, onclick: quiz }, 'Írd le te');
    var st = S.words[w.zh];
    var L = lessonById(w.lesson);
    dlg.innerHTML = '';
    add(dlg, h('div', { class: 'dlg' },
      h('div', { class: 'dlg-top' },
        h('div', null, pyEl(w.py), h('h2', null, w.hu)),
        h('button', { class: 'close', type: 'button', 'aria-label': 'Bezárás', onclick: function () { dlg.close(); } }, '×')),
      h('div', { class: 'writers' }, boxes),
      h('div', { class: 'row' }, sayBtn(w.zh), bPlay, bQuiz),
      status,
      w.note ? h('p', null, w.note) : null,
      h('p', { class: 'muted small' }, L.id + '. lecke: ' + L.title + (st ? ' – ' + ['most tanulod', 'ismétlés 1 nap múlva', 'ismétlés 3 naponta', 'ismétlés hetente', 'ismétlés kéthetente', 'megtanultad'][st.b] : ''))
    ));
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    Speech.say(w.zh);

    var alive = true;
    dlg.addEventListener('close', function () { alive = false; dlg.innerHTML = ''; }, { once: true });

    loadStrokes().then(function (ok) {
      if (!alive) return;
      if (!ok || !window.HanziWriter) { status.textContent = 'A vonásadatok most nem érhetők el.'; return; }
      chars.forEach(function (c, i) {
        if (!window.STROKES[c]) return;
        boxes[i].textContent = '';
        writers[i] = window.HanziWriter.create(boxes[i], c, {
          width: size - 3, height: size - 3, padding: 10,
          strokeColor: '#18212b', outlineColor: '#d3ddd7', drawingColor: '#cf3329', highlightColor: '#2f8f6b',
          strokeAnimationSpeed: 1.1, delayBetweenStrokes: 180, showHintAfterMisses: 2, drawingWidth: 14,
          charDataLoader: function (ch, done) { done(window.STROKES[ch]); }
        });
      });
      if (writers.filter(Boolean).length) { bPlay.disabled = bQuiz.disabled = false; status.textContent = 'Nézd meg a vonások sorrendjét, aztán próbáld meg lerajzolni.'; }
      else status.textContent = '';
    });

    function mark(i) { boxes.forEach(function (b, k) { b.classList.toggle('active', k === i); }); }
    function play() {
      var i = 0;
      writers.forEach(function (wr) { if (wr) { wr.cancelQuiz(); wr.showCharacter(); } });
      status.textContent = 'Így következnek a vonások.';
      (function next() {
        if (!alive) return;
        while (i < writers.length && !writers[i]) i++;
        if (i >= writers.length) { mark(-1); return; }
        mark(i);
        writers[i++].animateCharacter({ onComplete: function () { setTimeout(next, 350); } });
      })();
    }
    function quiz() {
      var i = 0;
      writers.forEach(function (wr) { if (wr) { wr.cancelQuiz(); wr.hideCharacter(); } });
      (function next() {
        if (!alive) return;
        while (i < writers.length && !writers[i]) i++;
        if (i >= writers.length) { mark(-1); status.textContent = 'Megvan! Szép munka.'; return; }
        mark(i);
        status.textContent = 'Húzd meg a vonásokat sorban a kiemelt négyzetben (' + (i + 1) + '/' + writers.length + '). Két hiba után segítséget kapsz.';
        writers[i++].quiz({ onComplete: function () { setTimeout(next, 500); } });
      })();
    }
  }
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });

  /* ================= információ (i gomb a fejlécben) ================= */
  var info = document.getElementById('info');
  /* A cím csak megjelenítéskor áll össze, hogy a forrásból ne lehessen egyszerűen kigyűjteni. */
  document.getElementById('info-paypal').textContent = ['csdani8507', 'gmail.com'].join('@');
  document.getElementById('info-btn').addEventListener('click', function () {
    if (info.showModal) info.showModal(); else info.setAttribute('open', '');
  });
  info.addEventListener('click', function (e) {
    if (e.target === info || e.target.hasAttribute('data-close')) { if (info.close) info.close(); else info.removeAttribute('open'); }
  });

  /* ================= feladatok ================= */
  function distractors(word, pool, n, keyOf) {
    var seen = {}, out = [];
    seen[keyOf(word)] = 1;
    function take(list) {
      shuffle(list).forEach(function (w) {
        if (out.length >= n || w.zh === word.zh) return;
        if (CONF[word.zh] && CONF[word.zh][w.zh]) return;
        var k = keyOf(w); if (seen[k]) return;
        seen[k] = 1; out.push(w);
      });
    }
    take(pool);
    if (out.length < n) take(WORDS);
    return out;
  }
  function toneVariants(py, n) {
    var syl = P.syllables(py), out = [], tries = 0;
    while (out.length < n && tries++ < 40) {
      var i = Math.floor(Math.random() * syl.length), t = pick([1, 2, 3, 4]);
      if (t === syl[i].tone) continue;
      var v = py.replace(syl[i].text, P.setTone(syl[i].text, t));
      if (v !== py && out.indexOf(v) < 0) out.push(v);
    }
    return out;
  }
  function wordQuestion(word, type, pool) {
    if (type === 'listen' && (!Speech.usable() || hasHomophone(word))) type = 'hu-zh';
    var q = { type: type, word: word };
    if (type === 'zh-hu') q.opts = shuffle([word].concat(distractors(word, pool, 3, function (w) { return w.hu; })));
    else if (type === 'hu-zh' || type === 'listen') q.opts = shuffle([word].concat(distractors(word, pool, 3, function (w) { return type === 'listen' ? P.numbered(w.py) : w.zh; })));
    else if (type === 'zh-py') {
      var vars = toneVariants(word.py, 2);
      var others = distractors(word, pool, 3 - vars.length, function (w) { return w.py.toLowerCase(); }).map(function (w) { return w.py; });
      q.opts = shuffle([word.py].concat(vars, others));
    }
    return q;
  }
  var TYPE_ORDER = ['zh-hu', 'hu-zh', 'zh-py', 'listen', 'zh-hu', 'type', 'hu-zh', 'zh-py', 'listen'];
  function makeQuiz(words, pool, sentences, nWords, nBuild) {
    var builds = shuffle(sentences.filter(function (s) { return s.zh.split('|').length >= 3; })).slice(0, nBuild)
      .map(function (s) { return { type: 'build', sent: s }; });
    /* ha kevés az összerakható mondat, szófeladat kerül a helyére */
    var ranked = shuffle(words).sort(function (a, b) { return box(a.zh) - box(b.zh); }).slice(0, nWords + nBuild - builds.length);
    var qs = shuffle(ranked).map(function (w, i) { return wordQuestion(w, TYPE_ORDER[i % TYPE_ORDER.length], pool); });
    builds.forEach(function (b, i) { qs.splice(Math.min(qs.length, 3 + i * 3), 0, b); });
    return qs;
  }

  var keyHandler = null;
  document.addEventListener('keydown', function (e) { if (keyHandler && !dlg.open && !document.getElementById('info').open) keyHandler(e); });

  /* Lefuttat egy kérdéssort a host elemben; a végén done({right,total,missed}). */
  function runQuiz(host, qs, done, onQuit) {
    var i = 0, right = 0, missed = [];
    var bar = h('i'), count = h('span', { class: 'small muted' });
    var stage = h('div');
    host.innerHTML = '';
    add(host, h('div', { class: 'quiz' },
      h('div', { class: 'quiz-top' }, h('div', { class: 'bar' }, bar), count,
        h('button', { type: 'button', onclick: function () { keyHandler = null; onQuit(); } }, 'Kilépés')),
      stage));
    show();

    function show() {
      if (i >= qs.length) { keyHandler = null; done({ right: right, total: qs.length, missed: missed }); return; }
      bar.style.width = (i / qs.length * 100) + '%';
      count.textContent = (i + 1) + ' / ' + qs.length;
      stage.innerHTML = '';
      if (i) host.firstChild.scrollIntoView({ block: 'start' });
      var q = qs[i];
      if (q.type === 'build') buildQ(q); else if (q.type === 'type') typeQ(q); else choiceQ(q);
    }
    function verdict(kind, headline, q) {
      var ok = kind !== 'bad';
      if (ok) right++; else missed.push(q);
      if (q.word) grade(q.word.zh, ok);
      var nextBtn = h('button', { class: 'btn', type: 'button', onclick: function () { i++; show(); } }, i + 1 >= qs.length ? 'Eredmény' : 'Tovább');
      var ans = q.word
        ? h('div', { class: 'ans' }, zhSpan(q.word.zh), pyEl(q.word.py), h('span', null, q.word.hu), sayBtn(q.word.zh))
        : h('div', { class: 'ans' }, zhSpan(sentZh(q.sent)), pyEl(sentPy(q.sent), END[q.sent.end]), h('span', null, q.sent.hu), sayBtn(sentZh(q.sent)));
      add(stage, h('div', { class: 'verdict' + (kind === 'ok' ? '' : ' ' + kind), role: 'status' }, h('b', null, headline), ans, h('div', null, nextBtn)));
      nextBtn.focus({ preventScroll: true });
      nextBtn.parentNode.parentNode.scrollIntoView({ block: 'nearest' });
      keyHandler = function (e) { if (e.key === 'Enter') { e.preventDefault(); nextBtn.click(); } };
      updateBadge();
    }

    function choiceQ(q) {
      var w = q.word, showPy = S.settings.pinyinInQuiz, prompt, ask;
      if (q.type === 'zh-hu') { ask = 'Mit jelent?'; prompt = [tian(w.zh), showPy ? pyEl(w.py) : null, sayBtn(w.zh)]; }
      else if (q.type === 'hu-zh') { ask = 'Hogy mondják kínaiul?'; prompt = [h('span', { class: 'hu-big' }, w.hu)]; }
      else if (q.type === 'zh-py') { ask = 'Melyik a helyes kiejtés? Figyelj a hangokra.'; prompt = [tian(w.zh), h('span', { class: 'muted' }, w.hu)]; }
      else { ask = 'Hallgasd meg, és válaszd ki, mit hallottál.'; prompt = [sayBtn(w.zh, 'big')]; setTimeout(function () { Speech.say(w.zh); }, 250); }
      var buttons = q.opts.map(function (o, k) {
        var isRight = q.type === 'zh-py' ? o === w.py : o.zh === w.zh;
        var body = q.type === 'zh-hu' ? h('span', null, o.hu)
          : q.type === 'zh-py' ? pyEl(o)
          : [zhSpan(o.zh), (q.type === 'hu-zh' && showPy) ? pyEl(o.py) : null];
        var b = h('button', { class: 'opt', type: 'button', onclick: function () { answer(b, isRight); } }, h('kbd', null, k + 1), body);
        b._right = isRight;
        return b;
      });
      add(stage, [h('p', { class: 'ask' }, ask), h('div', { class: 'prompt' }, prompt), h('div', { class: 'opts' }, buttons)]);
      keyHandler = function (e) { var n = +e.key; if (n >= 1 && n <= buttons.length) buttons[n - 1].click(); };
      function answer(b, ok) {
        buttons.forEach(function (x) { x.disabled = true; if (x._right) x.classList.add('right'); });
        if (!ok) b.classList.add('wrong');
        if (q.type !== 'listen') Speech.say(w.zh);
        verdict(ok ? 'ok' : 'bad', ok ? 'Helyes!' : 'Nem egészen – a helyes válasz:', q);
      }
    }

    function typeQ(q) {
      var w = q.word;
      var input = h('input', { type: 'text', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', 'aria-label': 'Pinjin', placeholder: 'pl. ni3 hao3' });
      var go = h('button', { class: 'btn', type: 'submit' }, 'Ellenőrzés');
      var form = h('form', { class: 'type-in', onsubmit: function (e) {
        e.preventDefault(); if (!input.value.trim() || input.disabled) return;
        input.disabled = go.disabled = true;
        var r = P.check(input.value, w.py);
        Speech.say(w.zh);
        if (r === 'exact') verdict('ok', 'Helyes, a hangokkal együtt!', q);
        else if (r === 'letters') verdict('half', 'A betűk jók. Jegyezd meg hozzá a hangokat is:', q);
        else if (r === 'tones') verdict('bad', 'A betűk jók, de a hangok nem ezek:', q);
        else verdict('bad', 'Nem egészen – így írjuk:', q);
      } }, input, go);
      add(stage, [h('p', { class: 'ask' }, 'Írd be pinjinnel. A hangot számmal jelölheted a szótag után (1–4), vagy el is hagyhatod.'),
        h('div', { class: 'prompt' }, tian(w.zh), h('span', { class: 'muted' }, w.hu)), form]);
      keyHandler = null;
      input.focus();
    }

    function buildQ(q) {
      var zs = q.sent.zh.split('|'), ps = q.sent.py.split('|');
      var toks = zs.map(function (z, k) { return { zh: z.replace(/，$/, ''), py: ps[k].replace(/,$/, ''), k: k }; });
      var target = toks.map(function (t) { return t.zh; }).join('|');
      var order = shuffle(toks), guard = 0;
      while (order.map(function (t) { return t.zh; }).join('|') === target && guard++ < 10) order = shuffle(toks);
      var chosen = [], locked = false;
      var ansRow = h('div', { class: 'tiles answer', 'aria-label': 'A mondatod' }), poolRow = h('div', { class: 'tiles' });
      var go = h('button', { class: 'btn', type: 'button', disabled: true, onclick: check }, 'Ellenőrzés');
      function tile(t, fn) {
        return h('button', { class: 'tile', type: 'button', onclick: fn }, zhSpan(t.zh), S.settings.pinyinInQuiz ? pyEl(t.py) : null);
      }
      function draw() {
        ansRow.innerHTML = ''; poolRow.innerHTML = '';
        chosen.forEach(function (t, k) { add(ansRow, tile(t, function () { if (locked) return; chosen.splice(k, 1); draw(); })); });
        order.forEach(function (t) {
          var used = chosen.indexOf(t) >= 0;
          var b = tile(t, function () { if (locked || used) return; chosen.push(t); Speech.say(t.zh); draw(); });
          if (used) { b.classList.add('used'); b.tabIndex = -1; }
          add(poolRow, b);
        });
        go.disabled = chosen.length !== toks.length;
      }
      function check() {
        locked = true; go.disabled = true;
        var ok = chosen.map(function (t) { return t.zh; }).join('|') === target;
        Speech.say(sentZh(q.sent));
        verdict(ok ? 'ok' : 'bad', ok ? 'Helyes!' : 'Nem egészen – a helyes sorrend:', q);
      }
      add(stage, [h('p', { class: 'ask' }, 'Rakd össze a mondatot kínaiul.'),
        h('div', { class: 'prompt' }, h('span', { class: 'hu-big' }, q.sent.hu)), ansRow, poolRow, h('div', { style: 'margin-top:1rem' }, go)]);
      keyHandler = null;
      draw();
    }
  }

  function resultView(host, res, opts) {
    var pct = Math.round(res.right / res.total * 100), passed = pct >= 80;
    host.innerHTML = '';
    setTimeout(function () { if (host.firstChild) host.firstChild.scrollIntoView({ block: 'start' }); }, 0);
    var missed = res.missed.map(function (q) {
      return q.word
        ? h('li', null, zhSpan(q.word.zh), pyEl(q.word.py), h('span', null, q.word.hu), sayBtn(q.word.zh))
        : h('li', null, zhSpan(sentZh(q.sent)), h('span', null, q.sent.hu), sayBtn(sentZh(q.sent)));
    });
    add(host, h('div', { class: 'quiz' }, h('div', { class: 'result' },
      opts.lesson && passed ? seal(true, true) : null,
      h('div', { class: 'score' }, res.right + ' / ' + res.total),
      h('p', null, opts.lesson
        ? (passed ? 'A lecke teljesítve. A szavak bekerültek az ismétlésbe.' : 'A teljesítéshez 80% kell – most ' + pct + '%. Nézd át a hibákat, és próbáld újra.')
        : (pct === 100 ? 'Hibátlan!' : 'A hibás szavakat hamarosan újra megkapod az ismétlésben.')),
      missed.length ? h('ul', { class: 'miss' }, missed) : null,
      h('div', { class: 'row', style: 'justify-content:center' }, opts.actions)
    )));
  }

  /* ================= nézetek ================= */
  function viewHome() {
    title('');
    var next = nextLesson(), started = Object.keys(S.words).length > 0, due = dueWords().length;
    var hero;
    if (!started) {
      hero = h('section', { class: 'hero' },
        h('h1', null, 'Kínai, magyar fejjel'),
        h('div', { class: 'hero-word' }, tian('你好'), h('div', null, pyEl('nǐ hǎo'), h('div', { class: 'muted' }, 'szia; jó napot')), sayBtn('你好')),
        h('p', null, 'Tizenkét lecke az első köszönéstől az első beszélgetésig. Minden szóhoz írásjegy, kiejtés és vonássorrend jár, a nyelvtant pedig a magyarhoz mérve magyarázzuk el.'),
        h('div', { class: 'row' },
          h('a', { class: 'btn', href: '#/lecke/1' }, 'Első lecke'),
          h('a', { class: 'btn ghost', href: '#/kiejtes' }, 'Előbb a kiejtés')));
    } else if (next) {
      hero = h('section', { class: 'hero' },
        h('h1', null, next.id + '. lecke: ' + next.title),
        h('div', { class: 'hero-word' }, tian(next.zh), h('div', null, pyEl(next.zpy)), sayBtn(next.zh)),
        h('p', null, next.intro),
        h('div', { class: 'row' },
          h('a', { class: 'btn', href: '#/lecke/' + next.id }, 'Folytatás'),
          due ? h('a', { class: 'btn ghost', href: '#/ismetles' }, 'Ismétlés: ' + due + ' szó') : null));
    } else {
      hero = h('section', { class: 'hero' },
        h('h1', null, 'Mind a tizenkét lecke megvan'),
        h('div', { class: 'hero-word' }, tian('加油'), h('div', null, pyEl('jiāyóu'), h('div', { class: 'muted' }, 'hajrá!')), sayBtn('加油')),
        h('p', null, 'Az ismétlés tartja életben, amit megtanultál. Napi pár perc elég.'),
        h('div', { class: 'row' }, h('a', { class: 'btn', href: '#/ismetles' }, due ? 'Ismétlés: ' + due + ' szó' : 'Vegyes gyakorlás')));
    }
    var done = C.lessons.filter(function (L) { return lessonProgress(L).passed; }).length;
    var stats = started ? h('section', { class: 'stats', 'aria-label': 'Haladás' },
      h('div', null, h('b', null, knownCount()), h('span', null, 'ismert szó a ' + WORDS.length + '-ből')),
      h('div', null, h('b', null, done + ' / ' + C.lessons.length), h('span', null, 'teljesített lecke')),
      h('div', null, h('b', null, streak()), h('span', null, 'nap egymás után'))) : null;
    var list = h('ol', { class: 'lessons' }, C.lessons.map(function (L) {
      var p = lessonProgress(L);
      return h('li', null, h('a', { href: '#/lecke/' + L.id },
        h('span', { class: 'no' }, L.id + '.'),
        h('span', null,
          h('b', null, L.title), h('span', { class: 'zh', lang: 'zh-Hans' }, L.zh),
          h('span', { class: 'meta', style: 'display:block' }, L.intro),
          p.known ? h('div', { class: 'bar', title: p.known + ' / ' + p.total + ' szó' }, h('i', { style: 'width:' + (p.known / p.total * 100) + '%' })) : null),
        p.passed ? seal() : h('span', { class: 'seal pending', 'aria-hidden': 'true' })));
    }));
    return h('div', { class: 'stack-l' }, hero, stats, h('section', { class: 'stack' }, h('h2', null, 'Leckék'), list));
  }

  function viewLesson(id, tab) {
    var L = lessonById(id);
    if (!L) return viewHome();
    tab = tab || 'szavak';
    title(L.id + '. lecke: ' + L.title);
    var base = '#/lecke/' + L.id;
    var tabs = [['szavak', 'Szavak'], ['nyelvtan', 'Nyelvtan'], ['mondatok', 'Mondatok'], ['gyakorlas', 'Gyakorlás']];
    var body = h('div');
    var head = [
      h('a', { class: 'back', href: '#/' }, 'Vissza a leckékhez'),
      h('div', { class: 'lesson-head' }, tian(L.zh), h('div', null, h('h1', null, L.id + '. ' + L.title), h('p', { class: 'muted' }, L.intro)), lessonProgress(L).passed ? seal() : null),
      h('nav', { class: 'sub', 'aria-label': 'A lecke részei' }, tabs.map(function (t) {
        return h('a', { href: base + '/' + t[0], 'aria-current': t[0] === tab ? 'page' : null }, t[1]);
      }))
    ];

    if (tab === 'szavak') {
      add(body, h('div', { class: 'words' }, L.words.map(function (w) { return wordCard(BYZH[w[0]]); })));
      add(body, h('p', { class: 'muted small', style: 'margin-top:1rem' }, 'Koppints egy szóra a vonássorrendhez és az írásgyakorlathoz.'));
      add(body, h('div', { class: 'row', style: 'margin-top:1.25rem' }, h('a', { class: 'btn', href: base + '/nyelvtan' }, 'Tovább a nyelvtanhoz')));
    } else if (tab === 'nyelvtan') {
      add(body, h('div', { class: 'stack' }, L.grammar.map(function (g) { return h('article', { class: 'note' }, h('h3', null, g.h), h('p', null, rich(g.p))); })));
      add(body, h('div', { class: 'row', style: 'margin-top:1.25rem' }, h('a', { class: 'btn', href: base + '/mondatok' }, 'Tovább a mondatokhoz')));
    } else if (tab === 'mondatok') {
      add(body, h('div', { class: 'talk' }, L.sentences.map(function (s) {
        return h('div', { class: 'line ' + (s.w === 1 ? 'b' : 'a') }, sayBtn(sentZh(s)),
          h('div', null, h('div', { class: 'zh', lang: 'zh-Hans' }, sentZh(s)), h('div', null, pyEl(sentPy(s), END[s.end])), h('div', { class: 'hu' }, s.hu)));
      })));
      add(body, h('div', { class: 'row', style: 'margin-top:1.25rem' }, h('a', { class: 'btn', href: base + '/gyakorlas' }, 'Jöhet a gyakorlás')));
    } else {
      startLessonQuiz(body, L);
    }
    return h('div', null, head, body);
  }
  function wordCard(w) {
    var b = box(w.zh);
    return h('div', { class: 'word' },
      h('button', { class: 'open', type: 'button', onclick: function () { openWord(w); } }, tian(w.zh), pyEl(w.py), h('span', { class: 'hu' }, w.hu)),
      sayBtn(w.zh),
      b >= 0 ? h('span', { class: 'lvl', title: 'Ismétlési szint: ' + b + ' / 5' }, [1, 2, 3, 4, 5].map(function (n) { return h('i', { class: n <= b ? 'on' : '' }); })) : null);
  }
  function startLessonQuiz(host, L) {
    var words = L.words.map(function (w) { return BYZH[w[0]]; });
    var intro = h('div', { class: 'empty' },
      h('h2', null, 'Gyakorlás'),
      h('p', null, 'Tizenkét feladat a lecke szavaiból és mondataiból: jelentés, kiejtés, hallás utáni felismerés és mondatépítés. 80% fölött a lecke teljesítve.'),
      !Speech.usable() ? h('p', { class: 'muted small' }, 'A böngésződben nincs kínai hang, ezért a hallás utáni feladatok kimaradnak.') : null,
      h('button', { class: 'btn', type: 'button', onclick: go }, 'Kezdés'));
    add(host, intro);
    function go() {
      var qs = makeQuiz(words, words, L.sentences, 9, 3);
      runQuiz(host, qs, function (res) {
        var pct = res.right / res.total, rec = S.lessons[L.id] || (S.lessons[L.id] = { best: 0, passed: false });
        rec.best = Math.max(rec.best, pct); if (pct >= 0.8) rec.passed = true; save();
        var nxt = lessonById(L.id + 1);
        resultView(host, res, { lesson: true, actions: [
          h('button', { class: 'btn ghost', type: 'button', onclick: go }, 'Újra'),
          pct >= 0.8 && nxt ? h('a', { class: 'btn', href: '#/lecke/' + nxt.id }, 'Következő lecke') : h('a', { class: 'btn', href: '#/lecke/' + L.id }, 'Vissza a szavakhoz')
        ] });
      }, function () { location.hash = '#/lecke/' + L.id; });
    }
  }

  function viewPinyin(tab) {
    tab = tab || 'hangok';
    title('Kiejtés');
    var PP = C.pinyin, body = h('div');
    var tabs = [['hangok', 'A négy hang'], ['betuk', 'Betűk'], ['szabalyok', 'Szabályok'], ['gyakorlas', 'Gyakorlás']];
    var head = [
      h('h1', null, 'Kiejtés'),
      h('p', { class: 'muted', style: 'max-width:38rem;margin-top:.4rem' }, 'A pinjin a kínai latin betűs átírása. Minden szótagnak dallama van – ugyanaz a szótag más hanggal mást jelent.'),
      h('nav', { class: 'sub', 'aria-label': 'Kiejtés részei' }, tabs.map(function (t) {
        return h('a', { href: '#/kiejtes/' + t[0], 'aria-current': t[0] === tab ? 'page' : null }, t[1]);
      }))
    ];
    if (tab === 'hangok') {
      add(body, h('div', { class: 'tones' }, PP.tones.map(function (t) {
        return h('div', { class: 'tone' }, contour(t.n),
          h('div', null, h('div', { class: 'big' }, zhSpan(t.zh), pyEl(t.py), h('span', { class: 'muted small' }, ' ' + t.hu)),
            h('b', null, t.name + ': ' + t.shape), h('p', { class: 'small' }, t.desc)),
          sayBtn(t.zh));
      })));
      add(body, h('p', { style: 'margin-top:1.25rem;max-width:38rem' }, 'Az alkalmazásban a hangokat szín is jelöli: ',
        pyEl('mā'), ' ', pyEl('má'), ' ', pyEl('mǎ'), ' ', pyEl('mà'), ' ', pyEl('ma'), '.'));
      add(body, h('div', { class: 'row', style: 'margin-top:1.25rem' }, h('a', { class: 'btn', href: '#/kiejtes/gyakorlas' }, 'Próbáld ki: hangfelismerés')));
    } else if (tab === 'betuk') {
      var table = function (rows) {
        return h('div', { class: 'table' }, rows.map(function (r) {
          return h('div', null, h('div', { class: 'k' }, r.k), h('div', null, h('p', null, r.hu),
            h('div', { class: 'exs' }, r.ex.map(function (e) { return example(e[0], e[1], e[2]); }))));
        }));
      };
      add(body, h('div', { class: 'stack' },
        h('h2', null, 'Szótagkezdő mássalhangzók'),
        h('p', { class: 'muted', style: 'max-width:38rem' }, 'A legfontosabb különbség a magyarhoz képest: a kínai nem zöngés–zöngétlen, hanem hehezetes–hehezetlen párokat különböztet meg.'),
        table(PP.initials),
        h('h2', { style: 'margin-top:2rem' }, 'Magánhangzók és szótagvégek'),
        table(PP.finals)));
    } else if (tab === 'szabalyok') {
      add(body, h('div', { class: 'stack' }, PP.rules.map(function (g) { return h('article', { class: 'note' }, h('h3', null, g.h), h('p', null, rich(g.p))); })));
    } else {
      toneDrill(body);
    }
    return h('div', null, head, body);
  }
  function toneDrill(host) {
    var audio = Speech.usable(), total = 10, n = 0, right = 0, stage = h('div');
    var names = ['', 'első', 'második', 'harmadik', 'negyedik'];
    host.innerHTML = '';
    add(host, h('div', { class: 'quiz' }, stage));
    next();
    function next() {
      stage.innerHTML = '';
      if (n >= total) {
        keyHandler = null;
        add(stage, h('div', { class: 'result' }, h('div', { class: 'score' }, right + ' / ' + total),
          h('p', null, right >= 8 ? 'Jó füled van hozzá.' : 'A hangok gyakorlással állnak össze – a harmadik és a második a legnehezebb pár.'),
          h('button', { class: 'btn', type: 'button', onclick: function () { n = 0; right = 0; next(); } }, 'Újabb tíz')));
        return;
      }
      var set = pick(C.pinyin.drill), ti = Math.floor(Math.random() * 4), item = set[ti];
      var buttons = set.map(function (e, k) {
        var b = h('button', { class: 'opt', type: 'button', onclick: function () { answer(k, b); } }, contour(k + 1), audio ? pyEl(e[1]) : h('span', null, names[k + 1] + ' hang'));
        return b;
      });
      add(stage, [
        h('p', { class: 'ask' }, (n + 1) + ' / ' + total + ' – ' + (audio ? 'Melyik hangot hallod?' : 'Melyik hang ez? Nézd meg az ékezetet.')),
        h('div', { class: 'prompt' }, audio ? sayBtn(item[0], 'big') : [tian(item[0]), h('span', { class: 'py', style: 'font-size:2rem' }, item[1])]),
        h('div', { class: 'tone-opts' }, buttons)]);
      if (audio) setTimeout(function () { Speech.say(item[0], 0.7); }, 250);
      keyHandler = function (e) { var k = +e.key; if (k >= 1 && k <= 4 && !buttons[0].disabled) buttons[k - 1].click(); };
      function answer(k, b) {
        var ok = k === ti; n++; if (ok) right++;
        buttons.forEach(function (x, j) { x.disabled = true; if (j === ti) x.classList.add('right'); });
        if (!ok) b.classList.add('wrong');
        var nb = h('button', { class: 'btn', type: 'button', onclick: next }, n >= total ? 'Eredmény' : 'Tovább');
        add(stage, h('div', { class: 'verdict' + (ok ? '' : ' bad'), role: 'status' },
          h('b', null, ok ? 'Helyes!' : 'Ez a ' + names[ti + 1] + ' hang volt.'),
          h('div', { class: 'ans' }, set.map(function (e) { return example(e[0], e[1], ''); })),
          h('p', { class: 'small muted' }, 'Koppints a szótagokra, és hasonlítsd össze őket.'),
          h('div', null, nb)));
        nb.focus({ preventScroll: true });
        nb.parentNode.parentNode.scrollIntoView({ block: 'nearest' });
        keyHandler = function (e) { if (e.key === 'Enter') { e.preventDefault(); nb.click(); } };
      }
    }
  }

  function viewReview() {
    title('Ismétlés');
    var host = h('div'), due = shuffle(dueWords()).slice(0, 30), seen = WORDS.filter(function (w) { return S.words[w.zh]; });
    var head = [h('h1', null, 'Ismétlés'),
      h('p', { class: 'muted', style: 'max-width:38rem;margin:.4rem 0 1.25rem' }, 'A gyakorolt szavak egyre ritkábban térnek vissza: 1, 3, 7, 14, majd 30 nap múlva. Amit elrontasz, az elölről indul.')];
    if (!seen.length) {
      add(host, h('div', { class: 'empty' }, h('h2', null, 'Még nincs mit ismételni'),
        h('p', null, 'Az első lecke gyakorlása után a szavak maguktól megjelennek itt.'),
        h('a', { class: 'btn', href: '#/lecke/1' }, 'Első lecke')));
    } else if (!due.length) {
      menu('Mára minden szót átnéztél', 'A következő adag holnap esedékes. Addig is jöhet egy vegyes kör az eddig tanult szavakból.');
    } else {
      cards();
    }
    return h('div', null, head, host);

    function menu(t, p) {
      host.innerHTML = '';
      var c = [0, 0, 0];
      seen.forEach(function (w) { var b = box(w.zh); c[b <= 1 ? 0 : b < 5 ? 1 : 2]++; });
      add(host, h('div', { class: 'stack' },
        h('div', { class: 'empty' }, h('h2', null, t), h('p', null, p),
          h('button', { class: 'btn', type: 'button', onclick: mixed }, 'Vegyes gyakorlás')),
        h('div', { class: 'stats' },
          h('div', null, h('b', null, c[0]), h('span', null, 'friss szó')),
          h('div', null, h('b', null, c[1]), h('span', null, 'rögzül')),
          h('div', null, h('b', null, c[2]), h('span', null, 'megtanult')))));
    }
    function mixed() {
      var sents = [];
      C.lessons.forEach(function (L) { if (S.lessons[L.id]) sents = sents.concat(L.sentences); });
      runQuiz(host, makeQuiz(seen, seen, sents, 10, 2), function (res) {
        resultView(host, res, { actions: [h('button', { class: 'btn', type: 'button', onclick: mixed }, 'Még egy kör'), h('a', { class: 'btn ghost', href: '#/' }, 'Kezdőlap')] });
      }, function () { render(); });
    }
    function cards() {
      var i = 0, ok = 0;
      show();
      function show() {
        host.innerHTML = '';
        if (i >= due.length) { keyHandler = null; updateBadge(); menu('Kész: ' + ok + ' / ' + due.length + ' szót tudtál', 'A többit ma még egyszer megkapod, ha visszanézel.'); return; }
        var w = due[i], back = h('div', { class: 'stack', hidden: true }, pyEl(w.py), h('div', { class: 'hu' }, w.hu), sayBtn(w.zh));
        var reveal = h('button', { class: 'btn', type: 'button', onclick: flip }, 'Mutasd');
        var judge = h('div', { class: 'row', hidden: true, style: 'justify-content:center' },
          h('button', { class: 'btn ghost', type: 'button', onclick: function () { rate(false); } }, 'Nem tudtam'),
          h('button', { class: 'btn', type: 'button', onclick: function () { rate(true); } }, 'Tudtam'));
        add(host, [h('p', { class: 'muted small', style: 'margin-bottom:.5rem' }, (i + 1) + ' / ' + due.length + ' – mit jelent, és hogyan ejted?'),
          h('div', { class: 'card' }, tian(w.zh), back, reveal, judge)]);
        reveal.focus();
        keyHandler = function (e) {
          if (!back.hidden) { if (e.key === '1') rate(false); else if (e.key === '2') rate(true); }
        };
        function flip() { back.hidden = false; judge.hidden = false; reveal.hidden = true; Speech.say(w.zh); judge.lastChild.focus(); }
        function rate(good) { grade(w.zh, good); if (good) ok++; i++; show(); }
      }
    }
  }

  function viewDict() {
    title('Szótár');
    var list = h('ul', { class: 'dict' }), info = h('p', { class: 'muted small', 'aria-live': 'polite' });
    var input = h('input', { class: 'search', type: 'search', placeholder: 'Keresés: magyarul, pinjinnel vagy írásjeggyel', 'aria-label': 'Keresés a szótárban', oninput: draw });
    var index = WORDS.map(function (w) { return { w: w, hu: plain(w.hu), py: P.letters(w.py) }; });
    function draw() {
      var raw = input.value.trim(), q = plain(raw), qp = P.letters(raw);
      var hits = index.filter(function (e) { return !q || e.w.zh.indexOf(raw) >= 0 || e.hu.indexOf(q) >= 0 || (qp && e.py.indexOf(qp) >= 0); });
      list.innerHTML = '';
      hits.forEach(function (e) {
        var w = e.w;
        add(list, h('li', null, h('button', { type: 'button', onclick: function () { openWord(w); } },
          zhSpan(w.zh), h('span', null, pyEl(w.py), h('span', null, w.hu)), h('span', { class: 'l' }, w.lesson + '. lecke'))));
      });
      list.hidden = !hits.length;
      info.textContent = hits.length ? hits.length + ' szó' : 'Nincs találat erre: „' + raw + '”. A szótár a tizenkét lecke szavait tartalmazza.';
    }
    draw();
    return h('div', { class: 'stack' }, h('h1', null, 'Szótár'), input, info, list);
  }

  function viewSettings() {
    title('Beállítások');
    var st = S.settings;
    var voiceField;
    if (!Speech.supported) voiceField = h('p', null, 'Ez a böngésző nem tud felolvasni. A tananyag hang nélkül is használható.');
    else if (Speech.voices.length) {
      var sel = h('select', { id: 'voice', onchange: function () { st.voice = sel.value; save(); Speech.load(); Speech.say('你好，我叫安娜。'); } },
        Speech.voices.map(function (v) { return h('option', { value: v.name, selected: Speech.voice && v.name === Speech.voice.name }, v.name + ' (' + v.lang + ')'); }));
      voiceField = [h('label', { for: 'voice' }, 'Kínai hang'), sel];
    } else if (Speech.known) {
      voiceField = [h('b', null, 'Nincs kínai hang telepítve'),
        h('p', null, 'A felolvasás a készüléked beépített hangjait használja. Windowson: Gépház, Idő és nyelv, Beszéd, Hangok hozzáadása – válaszd a kínait (egyszerűsített). Androidon, iPhone-on és Macen általában már telepítve van.')];
    } else voiceField = h('p', { class: 'muted' }, 'A böngésző még nem adta meg a hangok listáját. Próbáld ki a meghallgatás gombot.');
    var rateOut = h('span', { class: 'muted' }, Math.round(st.rate * 100) + '%');
    var file = h('input', { type: 'file', accept: 'application/json,.json', hidden: true, onchange: function () {
      var f = file.files[0]; if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        try { var d = JSON.parse(r.result); if (!d || typeof d.words !== 'object') throw 0; localStorage.setItem(KEY, JSON.stringify(d)); S = load(); msg.textContent = 'Haladás betöltve.'; updateBadge(); }
        catch (e) { msg.textContent = 'Ez a fájl nem egy mentett haladás. Olyan fájlt válassz, amelyet itt mentettél ki.'; }
      };
      r.readAsText(f);
    } });
    var msg = h('p', { class: 'small', 'aria-live': 'polite' });
    return h('div', { class: 'stack' },
      h('h1', null, 'Beállítások'),
      h('div', { class: 'field' }, voiceField, h('div', { class: 'row' }, sayBtn('你好，我叫安娜。'), h('span', { class: 'muted small' }, 'Próbamondat'))),
      h('div', { class: 'field' }, h('label', { for: 'rate' }, 'Beszédsebesség'),
        h('div', { class: 'row' }, h('input', { id: 'rate', type: 'range', min: '0.5', max: '1.1', step: '0.05', value: st.rate,
          oninput: function (e) { st.rate = +e.target.value; rateOut.textContent = Math.round(st.rate * 100) + '%'; save(); } }), rateOut)),
      h('div', { class: 'field' }, h('label', { class: 'check' },
        h('input', { type: 'checkbox', checked: st.pinyinInQuiz, onchange: function (e) { st.pinyinInQuiz = e.target.checked; save(); } }),
        'Pinjin mutatása a feladatokban'),
        h('p', { class: 'muted small' }, 'Ha már megy, kapcsold ki: így csak az írásjegyre támaszkodhatsz.')),
      h('div', { class: 'field' }, h('b', null, 'Haladás'),
        h('p', { class: 'muted small' }, 'A haladásod ebben a böngészőben tárolódik. Másik gépre fájlba mentve viheted át.'),
        h('div', { class: 'row' },
          h('button', { class: 'btn ghost', type: 'button', onclick: function () {
            var a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })), download: 'nihao-haladas.json' });
            document.body.appendChild(a); a.click(); a.remove(); msg.textContent = 'Haladás mentve: nihao-haladas.json';
          } }, 'Mentés fájlba'),
          h('button', { class: 'btn ghost', type: 'button', onclick: function () { file.click(); } }, 'Betöltés fájlból'), file,
          h('button', { class: 'btn danger', type: 'button', onclick: function () {
            if (!window.confirm('Biztosan törlöd a teljes haladásodat? Ezt nem lehet visszavonni.')) return;
            var keep = S.settings; S = blank(); S.settings = keep; save(); msg.textContent = 'Haladás törölve.'; updateBadge();
          } }, 'Haladás törlése')),
        msg),
      h('p', { class: 'muted small' }, 'Vonássorrend: Hanzi Writer és Make Me a Hanzi (Arphic Public License). Betűtípus: Andika (SIL Open Font License).'));
  }

  /* ================= útválasztás ================= */
  var ROUTES = [
    [/^\/lecke\/(\d+)(?:\/(szavak|nyelvtan|mondatok|gyakorlas))?$/, viewLesson, 'home'],
    [/^\/kiejtes(?:\/(hangok|betuk|szabalyok|gyakorlas))?$/, viewPinyin, 'kiejtes'],
    [/^\/ismetles$/, viewReview, 'ismetles'],
    [/^\/szotar$/, viewDict, 'szotar'],
    [/^\/beallitasok$/, viewSettings, 'beallitasok'],
    [/^\/?$/, viewHome, 'home']
  ];
  function updateBadge() {
    var a = document.querySelector('.tabs a[data-tab="ismetles"]'), n = dueWords().length, b = a.querySelector('.badge');
    if (n && !b) a.appendChild(h('span', { class: 'badge' }, n));
    else if (n && b) b.textContent = n;
    else if (b) b.remove();
    if (n) a.setAttribute('aria-label', 'Ismétlés, ' + n + ' szó esedékes'); else a.removeAttribute('aria-label');
  }
  function render() {
    var path = location.hash.replace(/^#/, '') || '/', hit = null, m;
    for (var i = 0; i < ROUTES.length && !hit; i++) if ((m = ROUTES[i][0].exec(path))) hit = ROUTES[i];
    if (!hit) { hit = ROUTES[ROUTES.length - 1]; m = ['']; }
    keyHandler = null;
    if (Speech.supported) window.speechSynthesis.cancel();
    view.innerHTML = '';
    add(view, hit[1].apply(null, m.slice(1)));
    document.querySelectorAll('.tabs a').forEach(function (a) {
      if (a.getAttribute('data-tab') === hit[2]) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    updateBadge();
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', render);
  render();
})();
