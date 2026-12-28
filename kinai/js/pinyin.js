/* Pinjin-segédfüggvények: szótagolás, hangok felismerése, beírt válasz összevetése. */
(function (root) {
  'use strict';

  var MARKED = {
    'ā': 'a1', 'á': 'a2', 'ǎ': 'a3', 'à': 'a4',
    'ē': 'e1', 'é': 'e2', 'ě': 'e3', 'è': 'e4',
    'ī': 'i1', 'í': 'i2', 'ǐ': 'i3', 'ì': 'i4',
    'ō': 'o1', 'ó': 'o2', 'ǒ': 'o3', 'ò': 'o4',
    'ū': 'u1', 'ú': 'u2', 'ǔ': 'u3', 'ù': 'u4',
    'ǖ': 'ü1', 'ǘ': 'ü2', 'ǚ': 'ü3', 'ǜ': 'ü4'
  };
  var TONED = {
    a: ['a', 'ā', 'á', 'ǎ', 'à'], e: ['e', 'ē', 'é', 'ě', 'è'], i: ['i', 'ī', 'í', 'ǐ', 'ì'],
    o: ['o', 'ō', 'ó', 'ǒ', 'ò'], u: ['u', 'ū', 'ú', 'ǔ', 'ù'], 'ü': ['ü', 'ǖ', 'ǘ', 'ǚ', 'ǜ']
  };
  var SYL = /(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?[aeiouü]+(ng(?![aeiouü])|n(?![aeiouü]))?(r(?![aeiouü]))?/g;

  /* Hangjelek nélküli, kisbetűs alak; a karakterek száma nem változik. */
  function strip(s) {
    var out = '';
    for (var i = 0; i < s.length; i++) {
      var c = s[i].toLowerCase();
      out += MARKED[c] ? MARKED[c][0] : c;
    }
    return out;
  }

  function toneOf(s) {
    for (var i = 0; i < s.length; i++) {
      var m = MARKED[s[i].toLowerCase()];
      if (m) return +m[1];
    }
    return 0;
  }

  /* "zàijiàn" -> [{text:"zài",tone:4},{text:"jiàn",tone:4}]; a szóköz és az aposztróf határ. */
  function syllables(py) {
    var res = [];
    py.split(/[\s']+/).forEach(function (chunk) {
      if (!chunk) return;
      var base = strip(chunk), m, last = 0;
      SYL.lastIndex = 0;
      while ((m = SYL.exec(base))) {
        if (m.index > last && res.length) res[res.length - 1].text += chunk.slice(last, m.index);
        var text = chunk.slice(m.index, m.index + m[0].length);
        res.push({ text: text, tone: toneOf(text) });
        last = m.index + m[0].length;
      }
      if (last < chunk.length && res.length) res[res.length - 1].text += chunk.slice(last);
    });
    return res;
  }

  /* Egy szótag átírása másik hangra (0 = semleges). */
  function setTone(syl, tone) {
    var base = strip(syl), idx = -1;
    if (base.indexOf('a') >= 0) idx = base.indexOf('a');
    else if (base.indexOf('e') >= 0) idx = base.indexOf('e');
    else if (base.indexOf('ou') >= 0) idx = base.indexOf('o');
    else {
      for (var i = base.length - 1; i >= 0; i--) if ('iouü'.indexOf(base[i]) >= 0) { idx = i; break; }
    }
    if (idx < 0) return base;
    var out = base.slice(0, idx) + TONED[base[idx]][tone] + base.slice(idx + 1);
    if (syl[0] !== syl[0].toLowerCase()) out = out[0].toUpperCase() + out.slice(1);
    return out;
  }

  /* "nǐ hǎo" -> "ni3hao3"; a semleges hang nem kap számot. */
  function numbered(py) {
    return syllables(py).map(function (s) {
      return strip(s.text).replace(/[^a-zü]/g, '') + (s.tone || '');
    }).join('');
  }

  function letters(s) {
    return strip(s).replace(/u:|v/g, 'ü').replace(/[^a-zü]/g, '').replace(/ü/g, 'u');
  }

  /* Beírt pinjin összevetése az elvárttal.
   * Eredmény: 'exact' (hangok is jók), 'letters' (betűk jók, hang nincs megadva),
   * 'tones' (betűk jók, de a megadott hang hibás), 'wrong'. */
  function check(input, expected) {
    var raw = (input || '').trim().toLowerCase();
    if (!raw) return 'wrong';
    if (letters(raw.replace(/[0-9]/g, '')) !== letters(expected)) return 'wrong';
    var hasDigits = /[1-5]/.test(raw), hasMarks = toneOf(raw) > 0;
    if (!hasDigits && !hasMarks) return 'letters';
    var want = numbered(expected).replace(/ü/g, 'u');
    var got = hasDigits
      ? strip(raw).replace(/u:|v/g, 'ü').replace(/[^a-zü1-5]/g, '').replace(/[05]/g, '').replace(/ü/g, 'u')
      : numbered(raw.replace(/v/g, 'ü')).replace(/ü/g, 'u');
    return got === want ? 'exact' : 'tones';
  }

  var api = { strip: strip, toneOf: toneOf, syllables: syllables, setTone: setTone, numbered: numbered, letters: letters, check: check };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Pinyin = api;
})(typeof window !== 'undefined' ? window : this);
