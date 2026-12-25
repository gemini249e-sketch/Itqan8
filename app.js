/* Itqan English: Stage 1 reading-based lessons (S1-01 to S1-10, Checkpoints 1-2). Data in data.js (window.ITQAN_S1). */
(function () {
  'use strict';
  var D = window.ITQAN_S1;
  var KEY = 'itqan_s1_v1';
  var STAGES = [
    { n: 1, en: 'Starters', ar: 'المرحلة الأولى: الأول – الثالث الابتدائي', on: true },
    { n: 2, en: 'Explorers', ar: 'المرحلة الثانية: الرابع – السادس الابتدائي', on: false },
    { n: 3, en: 'Communicators', ar: 'المرحلة الثالثة: الأول – الثالث المتوسط', on: false },
    { n: 4, en: 'Achievers', ar: 'المرحلة الرابعة: الرابع – السادس الإعدادي', on: false }
  ];
  var FUNC = { a: 1, an: 1, the: 1, i: 1, be: 1, and: 1, at: 1, to: 1, for: 1, on: 1, in: 1, with: 1, of: 1, or: 1, this: 1, what: 1, who: 1, you: 1, your: 1, it: 1, after: 1, only: 1, own: 1, odd: 1, out: 1, up: 1, down: 1, around: 1, here: 1, again: 1, another: 1, back: 1 };

  // ---------- sequence ----------
  var SEQ = [];
  D.passages.forEach(function (p) {
    SEQ.push({ kind: 'p', id: p.id, data: p });
    D.checkpoints.forEach(function (c) { if (c.after === p.id) SEQ.push({ kind: 'c', id: c.id, data: c }); });
  });

  // ---------- state ----------
  function blank() { return { name: '', cls: '', xp: 0, streak: 0, lastDay: '', p: {}, c: {}, missed: {}, wd: {}, freeze: 1, done: 0, placement: null, created: Date.now() }; }
  var S;
  try { S = JSON.parse(localStorage.getItem(KEY)) || blank(); } catch (e) { S = blank(); }
  function weekKey() { var d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 1) % 7)); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); } // weeks start on Saturday
  function weekXp() { return S.wk && S.wk.k === weekKey() ? S.xp - S.wk.b : 0; }
  function save() { if (S.wk && S.wk.k !== weekKey() && S.wk.k) { S.lgh = (S.lgh || []).filter(function (x) { return x.k !== S.wk.k; }); S.lgh.push({ k: S.wk.k, wx: Math.max(0, S.xp - S.wk.b) }); S.lgh = S.lgh.slice(-12); } if (!S.wk || S.wk.k !== weekKey()) S.wk = { k: weekKey(), b: (S.wk && S.wk.k) || (S.created && Date.now() - S.created > 7 * 864e5) ? S.xp : 0 }; if ((S.streak || 0) > (S.bestStreak || 0)) S.bestStreak = S.streak; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function touchStreak() {
    var t = today(); if (S.lastDay === t) return;
    var y = new Date(); y.setDate(y.getDate() - 1);
    var ys = y.getFullYear() + '-' + (y.getMonth() + 1) + '-' + y.getDate();
    if (S.freeze == null) S.freeze = 1;
    var gapD = 1; if (S.lastDay) { var lp = S.lastDay.split('-'); gapD = Math.round((new Date(new Date().toDateString()) - new Date(+lp[0], +lp[1] - 1, +lp[2])) / 864e5); }
    if (S.lastDay === ys || !S.lastDay) S.streak = (S.lastDay ? S.streak : 0) + 1;
    else if (gapD >= 2 && gapD - 1 <= S.freeze && S.streak > 0) { S.freeze -= gapD - 1; S.frozeUsed = gapD - 1; S.streak += 1; } // streak freeze covered the missed days
    else S.streak = 1;
    if (S.streak > 0 && S.streak % 7 === 0 && S.freeze < 2) S.freeze++; // one freeze earned for each week in a row, two at most
    S.lastDay = t;
  }
  function isDone(item) { return item.kind === 'p' ? !!S.p[item.id] : !!(S.c[item.id] && S.c[item.id].passed); }
  function known(id) { return !!(S.placement && S.placement.open.indexOf(id) >= 0); }
  var OPEN_ALL = true; // Max, 23 Dec: every lesson and checkpoint open while he checks them. Set to false to lock again.
  function unlocked(i) {
    if (OPEN_ALL && !window.__ITQAN_TEST) return true;
    if (i === 0) return true;
    for (var j = 0; j < i; j++) { if (SEQ[j].kind === 'c' && !isDone(SEQ[j])) return false; } // a checkpoint not passed closes everything after it
    var prev = SEQ[i - 1];
    if (isDone(prev)) return true;
    if (prev.kind === 'p' && known(prev.id)) return true; // placement: known passages count as passed, checkpoints never do
    return false;
  }
  function stageProgress() { var n = 0; SEQ.forEach(function (it) { if (isDone(it)) n++; }); return n; }
  function crownsTotal() { var n = 0; Object.keys(S.p).forEach(function (k) { n += S.p[k].crowns || 0; }); return n; }
  function wordsLearned() { var n = 0; D.passages.forEach(function (p) { if (S.p[p.id]) n += p.new.length; }); return n; }

  // ---------- speech ----------
  var voice = null;
  function pickVoice() {
    if (!window.speechSynthesis) return;
    var vs = speechSynthesis.getVoices();
    voice = vs.filter(function (v) { return /en-GB/i.test(v.lang); })[0] || vs.filter(function (v) { return /^en/i.test(v.lang); })[0] || null;
  }
  if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  function clean(t) { return t.replace(/\(([^)]*)\)/g, function (m, x) { return /[\u0600-\u06FF]/.test(x) ? '' : x; }).replace(/[\u0600-\u06FF،]+/g, '').trim(); }
  // Natural-voice files (audio.js) play first; the phone's own voice is the backup.
  var AUD = window.ITQAN_AUDIO || {}, gen = 0, player = null;
  function akey(s, t) { return (s || '') + '|' + clean(t).replace(/\s+/g, ' '); }
  function audioFor(t, s) { return AUD[akey(s, t)] || AUD[akey('', t)] || null; }
  // voice files come packed one file per passage (audiopack/<folder>.js); loose mp3 files are the backup
  var PACKQ = [], packState = {};
  // Third Primary folders share one pack per batch (the preview keeps to 512 files)
  var PGROUP = (function () { var g = {}, B = [[74, 78, 16], [79, 83, 17], [84, 88, 18], [89, 93, 19], [94, 98, 20], [99, 103, 21], [104, 108, 22], [109, 113, 23], [114, 117, 24], [118, 123, 25]];
    B.forEach(function (b) { for (var n = b[0]; n <= b[1]; n++) { g['s1-' + n] = 'g' + b[2]; g['s1-' + n + '-m'] = 'g' + b[2] + '-m'; } g['cp' + b[2]] = 'g' + b[2]; g['cp' + b[2] + '-m'] = 'g' + b[2] + '-m'; }); return g; })();
  function phCount() { var s = {}; ((window.ITQAN_PH || {}).lessons || []).concat((window.ITQAN_PH_MORE || {}).lessons || []).forEach(function (l) { s[l.id] = 1; }); return Object.keys(s).length; }
  function ensurePack(folder) {
    if (!folder || packState[folder]) return; var file = PGROUP[folder] || folder;
    var mates = Object.keys(PGROUP).filter(function (k) { return PGROUP[k] === file; }); if (!mates.length) mates = [folder];
    mates.forEach(function (k) { packState[k] = 'loading'; });
    var sc = document.createElement('script'); sc.src = 'audiopack/' + file + '.js'; sc.async = true;
    sc.onload = function () { mates.forEach(function (k) { packState[k] = 'done'; }); nextPack(); }; sc.onerror = function () { mates.forEach(function (k) { packState[k] = 'failed'; }); nextPack(); };
    document.head.appendChild(sc);
  }
  function nextPack() { while (PACKQ.length) { var f = PACKQ.shift(); if (!packState[f]) { ensurePack(f); return; } } }
  function packUrl(url) {
    var m = /^audio\/([^\/]+)\/([^\/]+)$/.exec(url || ''); if (!m) return url;
    var P = window.ITQAN_PACKS && window.ITQAN_PACKS[m[1]];
    if (P && P[m[2]]) return 'data:audio/mpeg;base64,' + P[m[2]];
    ensurePack(m[1]); return url;
  }
  (function () { var seen = { words: 1 }; PACKQ.push('words'); Object.keys(AUD).forEach(function (k) { var m = /^audio\/([^\/]+)\//.exec(AUD[k]); if (m && !seen[m[1]]) { seen[m[1]] = 1; PACKQ.push(m[1]); } }); setTimeout(nextPack, 400); })();
  function stopAll() { gen++; if (player) { try { player.pause(); } catch (e) {} player = null; } if (window.speechSynthesis) speechSynthesis.cancel(); }
  function ttsOne(t, rate, done, g) {
    if (!window.speechSynthesis) { if (done) done(); return; }
    var u = new SpeechSynthesisUtterance(t); u.lang = 'en-GB'; u.rate = rate || 0.85; if (voice) u.voice = voice;
    u.onend = function () { if (g === gen && done) done(); }; u.onerror = function () { if (g === gen && done) done(); };
    speechSynthesis.speak(u);
  }
  var BLOBS = {};
  function sources(url) { // packed voice as a blob, then as a data address, then the loose file
    var out = [], m = /^audio\/([^\/]+)\/([^\/]+)$/.exec(url || ''), P = m && window.ITQAN_PACKS && window.ITQAN_PACKS[m[1]];
    if (P && P[m[2]]) {
      if (!BLOBS[url] && window.Blob && window.URL && URL.createObjectURL) {
        try { var b = atob(P[m[2]]), u8 = new Uint8Array(b.length); for (var k = 0; k < b.length; k++) u8[k] = b.charCodeAt(k); BLOBS[url] = URL.createObjectURL(new Blob([u8], { type: 'audio/mpeg' })); } catch (e) {}
      }
      if (BLOBS[url]) out.push(BLOBS[url]);
      out.push('data:audio/mpeg;base64,' + P[m[2]]);
    } else if (m) ensurePack(m[1]);
    out.push(url);
    return out;
  }
  var vctx = null, BUFS = {};
  function voiceCtx() { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; try { if (!vctx) vctx = new C(); if (vctx.state === 'suspended') vctx.resume(); } catch (e) { return null; } return vctx; }
  function b64buf(b64) { var b = atob(b64), u8 = new Uint8Array(b.length); for (var k = 0; k < b.length; k++) u8[k] = b.charCodeAt(k); return u8.buffer; }
  function playB64(key, b64, vol, rate, done, fallback, g) { // decode and play through Web Audio
    var c = voiceCtx(); if (!c || !c.decodeAudioData) { fallback(); return; }
    function go(buf) {
      if (g !== undefined && g !== gen) return;
      try {
        var src = c.createBufferSource(), gn = c.createGain(); src.buffer = buf; gn.gain.value = vol == null ? 1 : vol;
        if (rate && rate < 0.8) src.playbackRate.value = 0.85;
        src.connect(gn); gn.connect(c.destination);
        src.onended = function () { if ((g === undefined || g === gen) && done) done(); };
        if (g !== undefined) player = { pause: function () { try { src.onended = null; src.stop(); } catch (e) {} } };
        src.start(0);
      } catch (e) { fallback(); }
    }
    if (BUFS[key]) { go(BUFS[key]); return; }
    var settled = false;
    function ok(buf) { if (settled) return; settled = true; BUFS[key] = buf; go(buf); }
    function bad() { if (settled) return; settled = true; fallback(); }
    try { var pr = c.decodeAudioData(b64buf(b64), ok, bad); if (pr && pr.then) pr.then(ok, bad); } catch (e) { bad(); }
  }
  function packB64(url) { var m = /^audio\/([^\/]+)\/([^\/]+)$/.exec(url || ''), P = m && window.ITQAN_PACKS && window.ITQAN_PACKS[m[1]]; return P && P[m[2]] ? P[m[2]] : null; }
  function maleUrl(url) { var m = /^audio\/([^\/]+)\/([^\/]+)$/.exec(url || ''); return m ? 'audio/' + m[1] + '-m/' + m[2] : null; }
  function malePack(url) { var mu = maleUrl(url), m = mu && /^audio\/([^\/]+)\//.exec(mu); return m ? m[1] : null; }
  function preloadMale() { if (!(S && S.vg === 'm')) return; var seen = {}; Object.keys(AUD).forEach(function (k) { if (k.charAt(0) !== '|') return; var f = malePack(AUD[k]); if (f && !seen[f]) { seen[f] = 1; PACKQ.unshift(f); } }); nextPack(); }
  function playOne(text, s, rate, done, tries) {
    var t = clean(text), g = gen; if (!t) { if (done) done(); return; }
    var url = audioFor(text, s);
    if (!url) { ttsOne(t, S && S.vs === 's' ? 0.65 : rate, done, g); return; }
    if (S && S.vg === 'm' && !(s && AUD[akey(s, text)])) { // the man's voice for the narrator's words and sentences
      var mp = malePack(url), MP = mp && window.ITQAN_PACKS && window.ITQAN_PACKS[mp];
      if (MP && MP[url.split('/').pop()]) url = maleUrl(url);
      else if (mp && packState[mp] !== 'failed' && (tries || 0) < 15) { ensurePack(mp); setTimeout(function () { if (g === gen) playOne(text, s, rate, done, (tries || 0) + 1); }, 100); return; }
    }
    var slow = S && S.vs === 's';
    var b64 = packB64(url);
    if (b64 && !slow) { playB64(url, b64, 1, rate, done, function () { if (g === gen) playEl(); }, g); return; }
    playEl();
    function playEl() {
    if (typeof Audio === 'undefined') { ttsOne(t, rate, done, g); return; }
    var list = sources(url), n = 0;
    (function tryNext() {
      if (g !== gen) return;
      if (n >= list.length) { ttsOne(t, rate, done, g); return; }
      var a = new Audio(list[n++]), moved = false; player = a;
      if (slow) { a.playbackRate = 0.72; a.preservesPitch = a.mozPreservesPitch = a.webkitPreservesPitch = true; } else if (rate && rate < 0.8) a.playbackRate = 0.85;
      function fail(e) { if (moved || g !== gen) return; moved = true; if (e && e.name === 'NotAllowedError') { ttsOne(t, rate, done, g); return; } tryNext(); }
      a.onended = function () { if (g === gen && done) done(); };
      a.onerror = function () { fail(); };
      var pr = a.play(); if (pr && pr.catch) pr.catch(fail);
    })();
    }
  }
  function speak(text, rate, s) { stopAll(); playOne(text, s, rate); }
  function speakQueue(list, done) { // items: text, or {t: text, s: speaker}
    stopAll(); var i = 0, g = gen;
    (function next() {
      if (g !== gen) return;
      if (i >= list.length) { if (done) done(); return; }
      var it = list[i++], t = typeof it === 'string' ? it : it.t, s = typeof it === 'string' ? '' : it.s;
      playOne(t, s, 0.85, function () { setTimeout(next, 350); });
    })();
  }

  // ---------- tiny DOM helpers ----------
  var app = document.getElementById('app');
  function h(tag, attrs, kids) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'on') Object.keys(attrs.on).forEach(function (ev) { e.addEventListener(ev, attrs.on[ev]); });
      else if (k === 'html') e.innerHTML = attrs.html;
      else if (k === 'cls') e.className = attrs.cls;
      else e.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c == null) return; e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function en(t, cls) { return h('div', { cls: 'en' + (cls ? ' ' + cls : '') }, [t]); }
  function ar(t) { return h('div', { cls: 'ar' }, [t]); }
  function esc(s) { return s.replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
  function highlight(text, words) {
    var set = {}; words.forEach(function (w) { set[w] = 1; });
    if (set.be) { set.am = set.is = set.are = 1; }
    return esc(text).replace(/[A-Za-z]+(?:['’][A-Za-z]+)?/g, function (w) {
      var b = w.toLowerCase().split(/['’]/)[0];
      var base = b.replace(/(es|s)$/, '');
      return (set[b] || set[base] || (b === 'children' && set.child)) ? '<span class="k">' + w + '</span>' : w;
    });
  }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function mixed(q) { // Arabic part + English part shown on two lines
    var m = q.search(/[A-Za-z_]/), n = q.search(/[\u0600-\u06FF]/);
    if (m < 0) return [ar(q)];
    if (n < 0) return [en(q)];
    if (n > m) return [ar(q.slice(n).replace(/^[\s—:-]+/, '')), en(q.slice(0, n).replace(/[\s—:-]+$/, ''))];
    return [ar(q.slice(0, m).replace(/[\s:—-]+$/, '')), en(q.slice(m))];
  }


  // ---------- coloured questions: key words in their own colours ----------
  var AR_KEYS = /(مَن|من|ما|ماذا|أين|كم|كيف|هل|صحيح|خطأ|الجواب|رتّب|اختر|أكمل|املأ|تحية|وداع)/g;
  function qAr(t) { return h('div', { cls: 'ar qa', html: esc(t).replace(AR_KEYS, '<span class="kq">$1</span>') }); }
  function qEn(t, words) {
    var keys = {}; (words || []).forEach(function (w) { keys[String(w).toLowerCase()] = 1; });
    var k = 0;
    var html = esc(t).replace(/_{2,}/g, '<span class="kb">____</span>').replace(/[A-Za-z']+/g, function (w) {
      var lw = w.toLowerCase().replace(/'s$|'m$/, '');
      var hh = hintOf(w), da = hh ? ' data-en="' + w + '" data-ar="' + esc(hh).replace(/"/g, '&quot;') + '"' : '';
      if (keys[lw] || (D.lexicon[lw] && !FUNC[lw] && w.length > 2)) { k++; return '<span class="' + (hh ? 'tw ' : '') + 'k' + (k % 2 ? '1' : '2') + '"' + da + '>' + w + '</span>'; }
      return hh ? '<span class="tw"' + da + '>' + w + '</span>' : w;
    });
    return h('div', { cls: 'en qe', html: html });
  }
  function qParts(q, words) {
    var m = q.search(/[A-Za-z_]/), n = q.search(/[\u0600-\u06FF]/);
    if (m < 0) return [qAr(q)];
    if (n < 0) return [qEn(q, words)];
    if (n > m) return [qAr(q.slice(n).replace(/^[\s—:-]+/, '')), qEn(q.slice(0, n).replace(/[\s—:-]+$/, ''), words)];
    return [qAr(q.slice(0, m).replace(/[\s:—-]+$/, '')), qEn(q.slice(m), words)];
  }

  // ---------- name screen ----------
  function nameScreen() {
    var n = h('input', { cls: 'typed', placeholder: 'Your name / اسمك', value: S.name || '' });
    var c = h('input', { cls: 'typed', placeholder: 'Class / الصف والشعبة', value: S.cls || '' });
    n.style.direction = c.style.direction = 'rtl';
    render([
      h('div', { cls: 'top' }, [h('h1', null, ['Itqan English'])]),
      h('div', { cls: 'card' }, [ar('أهلًا بك في إتقان. اكتب اسمك وصفّك حتى يتابع المعلم تقدّمك.'), h('div', { style: 'height:10px' }), n, h('div', { style: 'height:8px' }), c]),
      h('button', { cls: 'btn wide', on: { click: function () { if (!n.value.trim()) { n.focus(); return; } S.name = n.value.trim(); S.cls = c.value.trim(); save(); home(); } } }, ['ابدأ'])
    ]);
  }

  // ---------- home ----------
  function render(kids) { app.innerHTML = ''; kids.forEach(function (k) { if (k) app.appendChild(k); }); window.scrollTo(0, 0); }

  // ---------- gems: a coin of the app, earned by lessons, puzzles and coming back after a break ----------
  function gemSvg(z) { return '<svg viewBox="0 0 24 24" width="' + z + '" height="' + z + '" aria-hidden="true"><path d="M6 3h12l4 6-10 12L2 9z" fill="#22d3ee" stroke="#0e7490" stroke-width="1.4" stroke-linejoin="round"/><path d="M2 9h20M8 3l4 18 4-18M6 3l2 6 4-6 4 6 2-6" fill="none" stroke="#0e7490" stroke-width="1" opacity=".55"/><path d="M7 5l2 3" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg>'; }
  function gemTag() { return h('span', { cls: 'gemtag', html: gemSvg(20) + '<b>' + (S.gems || 0) + '</b>' }); }
  function addGems(n) { S.gems = (S.gems || 0) + n; save(); }
  function gemPile() {
    var c = ['#22d3ee', '#a78bfa', '#f472b6', '#34d399', '#fbbf24', '#60a5fa'], s = '<svg viewBox="0 0 220 150" width="220" height="150" aria-hidden="true">';
    [[40, 110], [80, 120], [120, 112], [160, 120], [60, 85], [100, 92], [140, 86], [180, 100], [80, 62], [120, 66], [100, 40]].forEach(function (p, k) {
      var x = p[0], y = p[1], col = c[k % c.length];
      s += '<g transform="translate(' + x + ' ' + y + ') scale(1.6)"><path d="M-9 -6h18l5 7-14 15-14-15z" fill="' + col + '" stroke="#1e293b" stroke-width="1.2" stroke-linejoin="round"/><path d="M-14 1h28" stroke="#1e293b" stroke-width=".8" opacity=".5"/><path d="M-6 -4l3 4" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></g>';
    });
    return s + '</svg>';
  }
  function welcomeBack(then) { // a bonus for coming back to learning after a break of 2 days or more
    var t = today(); if (!S.lastDay || S.lastDay === t || S.backDay === t) { then(); return; }
    var p = S.lastDay.split('-'), last = new Date(+p[0], +p[1] - 1, +p[2]), gap = Math.round((new Date(new Date().toDateString()) - last) / 864e5);
    if (gap < 2) { then(); return; }
    var n = gap >= 7 ? 100 : 50; S.backDay = t; addGems(n);
    render([h('div', { cls: 'endscr gems' }, [h('div', { cls: 'gemcorner' }, [gemTag()]), h('div', { cls: 'gempile', html: gemPile() }),
      h('h1', { cls: 'end-t' }, ['أهلًا برجوعك يا ' + S.name + '!']),
      h('div', { cls: 'end-s' }, ['تستاهل ' + n + ' جوهرة لأنك رجعت للتعلّم!']),
      h('button', { cls: 'btn end-go', on: { click: then } }, ['المتابعة'])])]);
    sfx('fanfare'); setTimeout(function () { celebrate(true); }, 80);
  }

  // ---------- 7-day rewards calendar for coming back every day ----------
  var DAILY = [
    { g: 10, t: 'gem' }, { g: 15, t: 'gem' }, { g: 25, t: 'chest' }, { g: 30, t: 'dates' }, { g: 35, t: 'gem' }, { g: 40, t: 'gold' }, { g: 100, t: 'palm' }
  ];
  function prizeSvg(t, z) {
    var s = '<svg viewBox="0 0 48 48" width="' + z + '" height="' + z + '" aria-hidden="true">';
    if (t === 'gem') s += '<path d="M12 10h24l8 10-20 22L4 20z" fill="#22d3ee" stroke="#0e7490" stroke-width="2" stroke-linejoin="round"/><path d="M4 20h40M16 10l8 32 8-32" fill="none" stroke="#0e7490" stroke-width="1.4" opacity=".5"/>';
    if (t === 'chest' || t === 'gold') { var c1 = t === 'gold' ? '#fbbf24' : '#b45309', c2 = t === 'gold' ? '#f59e0b' : '#92400e';
      s += '<rect x="6" y="20" width="36" height="20" rx="3" fill="' + c1 + '" stroke="#451a03" stroke-width="2"/><path d="M6 22 Q24 4 42 22 Z" fill="' + c2 + '" stroke="#451a03" stroke-width="2"/><rect x="20" y="22" width="8" height="9" rx="2" fill="#fde047" stroke="#451a03" stroke-width="1.6"/><path d="M6 30h36" stroke="#451a03" stroke-width="1.6"/>'; }
    if (t === 'dates') s += '<path d="M6 24h36l-5 16H11z" fill="#d97706" stroke="#78350f" stroke-width="2"/><path d="M8 30h32M10 36h28" stroke="#92400e" stroke-width="1.5"/>' + [[14, 20], [21, 17], [28, 19], [35, 21], [18, 23], [31, 23]].map(function (p) { return '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="4" ry="6" fill="#7c2d12" stroke="#451a03" stroke-width="1"/>'; }).join('');
    if (t === 'palm') s += '<circle cx="24" cy="24" r="22" fill="#f5f3ff" stroke="#7c3aed" stroke-width="2"/><path d="M22 42 Q22 28 25 16 h2 Q25 28 26 42z" fill="#92400e"/><path d="M26 16 Q14 8 6 16 Q16 12 26 18z M26 16 Q38 8 44 16 Q34 12 26 18z M26 15 Q18 4 10 6 Q20 8 26 17z M26 15 Q34 4 42 6 Q32 8 26 17z" fill="#16a34a"/><circle cx="24" cy="18" r="2.4" fill="#b45309"/><circle cx="28" cy="18" r="2.4" fill="#b45309"/><path d="M8 40 l3 -6 l3 6 l-3 -2z M36 40 l3 -6 l3 6 l-3 -2z" fill="#fbbf24"/>';
    return s + '</svg>';
  }
  function dailyRewards(then) {
    var t = today(); S.login = S.login || { n: 0, last: '' };
    if (S.login.last === t) { then(); return; }
    var y = new Date(); y.setDate(y.getDate() - 1);
    var n = S.login.last === dayKey(y) ? (S.login.n % 7) + 1 : 1;
    S.login = { n: n, last: t }; var R = DAILY[n - 1]; addGems(R.g);
    var grid = h('div', { cls: 'dgrid' });
    DAILY.forEach(function (d, k) {
      var cls = 'dcard' + (k + 1 < n ? ' past' : '') + (k + 1 === n ? ' now' : '') + (k === 6 ? ' big' : '');
      grid.appendChild(h('div', { cls: cls }, [h('div', { cls: 'dday' }, ['اليوم ' + (k + 1)]), h('div', { cls: 'dprize', html: prizeSvg(d.t, k === 6 ? 64 : 40) }), h('div', { cls: 'dgem', html: gemSvg(14) + '<b>' + d.g + '</b>' }), k + 1 <= n ? h('div', { cls: 'dtick' }, ['✔']) : null]));
    });
    render([h('div', { cls: 'endscr daily' }, [
      h('div', { cls: 'gemcorner' }, [gemTag()]),
      h('h1', { cls: 'end-t' }, ['جائزة اليوم ' + n + ': ' + R.g + ' جوهرة!']),
      grid,
      h('div', { cls: 'end-s' }, ['ارجع كل يوم وخذ جائزة أكبر. اليوم السابع جائزته الكبرى: كنز النخلة!']),
      h('button', { cls: 'btn end-go', on: { click: function () { S.remind = dayKey(new Date(Date.now() + 864e5)); save(); then(); } } }, ['ذكّرني بكرة']),
      h('button', { cls: 'btn ghost wide2', on: { click: then } }, ['مو هسه'])
    ])]);
    sfx('fanfare'); setTimeout(function () { celebrate(true); }, 80);
  }

  // ---------- daily quests: three small goals a day, and a chest of gems when all are done ----------
  var QUESTS = [
    { k: 'lessons', n: 1, t: 'أكمل درسًا واحدًا' },
    { k: 'right', n: 10, t: 'أجب 10 أجوبة صحيحة' },
    { k: 'best', n: 5, t: 'جاوب 5 صح ورا بعض' }
  ];
  function qs() { var t = today(); if (!S.q || S.q.day !== t) S.q = { day: t, lessons: 0, right: 0, best: 0, opened: false }; return S.q; }
  function questTick(k, v) { var q = qs(); if (k === 'best') q.best = Math.max(q.best, v); else q[k] = (q[k] || 0) + (v || 1); save(); }
  function questsAllDone() { var q = qs(); return QUESTS.every(function (x) { return (q[x.k] || 0) >= x.n; }); }
  function chestSvg(open, z) {
    return '<svg viewBox="0 0 64 56" width="' + z + '" height="' + Math.round(z * .875) + '" aria-hidden="true">' +
      (open ? '<g fill="#fde047"><circle cx="20" cy="14" r="2.5"/><circle cx="44" cy="10" r="3"/><circle cx="32" cy="6" r="2"/></g><path d="M10 22 L54 22 L50 6 L14 6 Z" fill="#a855f7" stroke="#3b0764" stroke-width="2.5" transform="rotate(-18 10 22)"/>'
        : '<path d="M8 26 Q32 4 56 26 Z" fill="#a855f7" stroke="#3b0764" stroke-width="2.5"/>') +
      '<rect x="8" y="24" width="48" height="26" rx="4" fill="#7c3aed" stroke="#3b0764" stroke-width="2.5"/>' + (open ? '<path d="M12 26 h40 v6 h-40z" fill="#fde047"/>' : '') +
      '<rect x="27" y="24" width="10" height="13" rx="2" fill="#fbbf24" stroke="#3b0764" stroke-width="2"/><path d="M8 36h48" stroke="#3b0764" stroke-width="2"/></svg>';
  }
  function questsCard() {
    var q = qs(), card = h('div', { cls: 'qcard' }, [h('div', { cls: 'qh' }, [h('b', null, ['🎯 مهمات اليوم']), h('span', { html: chestSvg(q.opened, 34) })])]);
    QUESTS.forEach(function (x) { var v = Math.min(q[x.k] || 0, x.n); card.appendChild(h('div', { cls: 'qrow' }, [h('div', { cls: 'qt' }, [x.t]), h('div', { cls: 'qbar' }, [h('i', { style: 'width:' + Math.round(100 * v / x.n) + '%' }), h('b', null, [v + ' / ' + x.n])])])); });
    return card;
  }
  function questsDoneScreen(then) {
    var q = qs(); if (q.opened || !questsAllDone()) { then(); return; }
    var chest = h('div', { cls: 'qchest', html: chestSvg(false, 150) });
    var btn = h('button', { cls: 'btn end-go purple', on: { click: function () { chestOpen(then); } } }, ['افتح الصندوق']);
    var msg = h('div', { cls: 'end-s' }, ['خلّصت كل مهمات اليوم. الصندوق إلك!']);
    var bars = h('div', { cls: 'qcard' }, [h('div', { cls: 'qh' }, [h('b', null, ['مهمات اليوم'])]), h('div', { cls: 'qbar big' }, [h('i', { style: 'width:100%' }), h('b', null, [QUESTS.length + ' / ' + QUESTS.length])])]);
    render([h('div', { cls: 'endscr quests' }, [h('div', { cls: 'gemcorner' }, [gemTag()]), h('h1', { cls: 'end-t', style: 'color:#7c3aed' }, ['أكملت كل مهمات اليوم!']), chest, bars, msg, btn])]);
    sfx('fanfare');
  }


  function gemResult(n, then) { // after a chest: the counter counts up to the new total
    var to = S.gems || 0, from = Math.max(0, to - n), tag = h('span', { cls: 'gemtag big', html: gemSvg(26) + '<b>' + from + '</b>' });
    render([h('div', { cls: 'endscr gems' }, [h('div', { cls: 'gemcorner' }, [tag]), h('h1', { cls: 'end-t', style: 'color:#0891b2' }, ['+' + n + ' جوهرة']), h('div', { cls: 'gempile pop', html: gemPile() }),
      h('div', { cls: 'end-s' }, ['جواهرك صارت ' + to + '. اجمع أكثر بالدروس والمهمات اليومية!']), h('button', { cls: 'btn end-go', on: { click: then } }, ['المتابعة'])])]);
    var b = tag.querySelector('b'), steps = 24, k = 0;
    var tm = setInterval(function () { k++; b.textContent = String(Math.round(from + (to - from) * k / steps)); if (k % 4 === 0) sfx('next'); if (k >= steps) { clearInterval(tm); tag.classList.add('pulse'); sfx('ok'); } }, 45);
  }
  var RARITY = [{ n: 'عادي', g: 20, c: 'r1', p: 0.6 }, { n: 'نادر', g: 40, c: 'r2', p: 0.3 }, { n: 'أسطوري', g: 80, c: 'r3', p: 0.1 }];
  function chestOpen(then) {
    var q = qs(); if (q.opened) { then(); return; }
    var x = Math.random(), R = x < RARITY[2].p ? RARITY[2] : x < RARITY[2].p + RARITY[1].p ? RARITY[1] : RARITY[0];
    var opened = false;
    var chest = h('button', { cls: 'qchest wob', html: chestSvg(false, 190) });
    var sp = h('div', { cls: 'sparks' }); for (var k = 0; k < 10; k++) sp.appendChild(h('i', { style: '--a:' + (k * 36) + 'deg;--d:' + (k % 3) * .2 + 's' }));
    var msg = h('div', { cls: 'tapme' }, ['اضغط لفتحه!']);
    var go = h('button', { cls: 'btn end-go', style: 'visibility:hidden', on: { click: function () { gemResult(R.g, then); } } }, ['متابعة']);
    chest.addEventListener('click', function () {
      if (opened) return; opened = true; q.opened = true; addGems(R.g); save();
      chest.classList.remove('wob'); chest.classList.add('open'); chest.innerHTML = chestSvg(true, 190);
      var burst = h('div', { cls: 'gburst' }); for (var j = 0; j < 12; j++) burst.appendChild(h('span', { style: '--a:' + (j * 30) + 'deg', html: gemSvg(22) }));
      chest.appendChild(burst);
      msg.innerHTML = ''; msg.appendChild(h('span', { cls: 'won', html: '+' + R.g + ' ' + gemSvg(30) }));
      go.style.visibility = 'visible'; sfx('reward'); fx3('reward'); lottieFx('reward', { size: 170 });
    });
    render([h('div', { cls: 'chestscr ' + R.c }, [h('div', { cls: 'gemcorner' }, [gemTag()]), h('div', { cls: 'rar' }, [R.n]), h('div', { cls: 'chestwrap' }, [sp, chest]), msg, go])]);
    sfx('next');
  }
  var backChecked = false;
  function home() {
    setTimeout(function () { try { remindSync(); remindCheck(); } catch (e) {} }, 400);
    if (!S.name) { nameScreen(); return; }
    if (!backChecked) { backChecked = true; welcomeBack(function () { dailyRewards(home); }); return; }
    var total = SEQ.length, done = stageProgress();
    var kids = [
      h('div', { cls: 'top' }, [h('div', { cls: 'brand' }, [h('span', { cls: 'brandp' }, [panda('happy', 44), S.outfit ? h('span', { cls: 'outfit' }, [S.outfit]) : null]), h('h1', null, ['Itqan English'])]), h('div', { cls: 'who' }, [gemTag(), ' ', S.name + (S.cls ? ' · ' + S.cls : '')])]),
      S.remind === today() ? h('div', { cls: 'remind' }, ['🎁 أخذت جائزة اليوم من تقويم الجوائز. ارجع بكرة لجائزة أكبر!']) : null,
      h('div', { cls: 'stats' }, [
        h('div', null, [h('b', null, [String(S.xp)]), h('small', null, ['نقاط XP'])]),
        h('div', null, [h('b', null, ['🔥 ' + S.streak]), h('small', null, ['أيام متتالية' + (S.freeze ? ' · ❄️' + S.freeze : '')])]),
        h('div', null, [h('b', null, ['👑 ' + crownsTotal()]), h('small', null, ['تيجان'])]),
        h('div', null, [h('b', null, [String(wordsLearned())]), h('small', null, ['كلمة'])])
      ])
    ];
    kids.push(badgesRow());
    STAGES.forEach(function (st) {
      var bar = st.on ? h('div', { cls: 'bar' }, [h('i', { style: 'width:' + Math.round(100 * done / total) + '%' })]) : null;
      kids.push(h('button', { cls: 'stage ' + (st.on ? 'on' : 'off'), on: { click: function () { if (st.on) stage1(); } } }, [
        h('h2', null, [st.ar]), en('Stage ' + st.n + ' · ' + st.en),
        st.on ? ar('القطع 1–' + D.passages.length + ' والمحطات 1–' + D.checkpoints.length + ' جاهزة للتجربة · ' + done + ' من ' + total) : ar('قريبًا'), bar
      ]));
      if (st.n === 1 && window.ITQAN_PH) kids.push(h('button', { cls: 'stage on phbtn', on: { click: function () { if (window.ITQAN_PH_UI) window.ITQAN_PH_UI.open(); } } }, [h('h2', null, ['🔤 فونكس · اختياري']), en('Phonics · 4 stages'), ar('من أصوات الحروف لحد الجذور والنبر · ' + phCount() + ' درسًا بأربع مراحل · ما يأثر على درجات الدروس')]));
    });
    kids.push(h('div', { cls: 'row' }, [
      h('button', { cls: 'btn ghost', on: { click: shareScreen } }, ['أرسل تقدّمي للمعلم']),
      h('button', { cls: 'btn ghost', on: { click: profileScreen } }, ['👤 ملفي']),
      h('button', { cls: 'btn ghost', on: { click: leagueScreen } }, ['🏅 دوري الصف']),
      h('button', { cls: 'btn ghost', on: { click: shopScreen } }, ['🛒 المتجر · 💎' + (S.gems || 0)]),
      h('button', { cls: 'btn ghost', on: { click: reminderScreen } }, ['⏰ تذكير يومي']),
      h('button', { cls: 'btn ghost', on: { click: backupScreen } }, ['💾 نسخة احتياطية']),
      h('a', { cls: 'btn ghost', href: 'teacher.html' }, ['لوحة المعلم']),
      h('button', { cls: 'btn ghost', on: { click: tuneGallery } }, ['🎵 النغمات'])
    ]));
    kids.push(h('div', { cls: 'mut center credits', style: 'direction:ltr;font-size:11px;margin:10px 16px 18px' }, ['Animations: Google Noto Emoji (CC BY 4.0), played with lottie-web (MIT). 3D pictures: Microsoft Fluent Emoji (MIT). Sounds: Mixkit (free licence), tonejs-instruments (MIT).']));
    render(kids);
  }

  // ---------- stage 1 path ----------
  function stage1() {
    var kids = [h('div', { cls: 'hdr' }, [h('button', { cls: 'x', on: { click: home } }, ['→']), h('b', null, ['Stage 1 · Starters']), h('span', { style: 'margin-inline-start:auto' }, [gemTag()])])];
    if (window.ITQAN_PH) kids.push(h('button', { cls: 'stage on phbtn', on: { click: function () { if (window.ITQAN_PH_UI) window.ITQAN_PH_UI.open(); } } }, [h('h2', null, ['🔤 فونكس · اختياري']), ar('اضغط هنا لدروس الأصوات والحروف · ' + phCount() + ' درسًا')]));
    if (!S.placement && stageProgress() === 0) {
      kids.push(h('div', { cls: 'card' }, [ar('اختبار تحديد المستوى: 20 كلمة سريعة. الكلمات اللي تعرفها ما تعيدها، وتبدأ من أول قطعة بيها كلمات جديدة عليك.'),
        h('div', { cls: 'row', style: 'margin:10px 0 0' }, [h('button', { cls: 'btn', on: { click: placement } }, ['ابدأ الاختبار']), h('button', { cls: 'btn ghost', on: { click: function () { S.placement = { open: [], known: [] }; save(); stage1(); } } }, ['أبدأ من الأول'])])]));
    }
    if (S.frozeUsed) { kids.push(h('div', { cls: 'card frozen' }, [ar('❄️ غبت ' + (S.frozeUsed === 1 ? 'يوم' : 'يومين') + '، وتجميد السلسلة حافظ على أيامك المتتالية. هسه عندك 🔥 ' + S.streak + '.')])); S.frozeUsed = 0; save(); }
    kids.push(questsCard());
    var path = h('div', { cls: 'path' }), lastU = '', curSet = false;
    SEQ.forEach(function (it, i) {
      if (it.kind === 'p') { var uk = (it.data.grade || 'P1') + '-' + it.data.unit; if (uk !== lastU) { lastU = uk; path.appendChild(unitHead(it.data)); } }
      var open = unlocked(i), done = isDone(it), cur = !done && open && !curSet; if (cur) curSet = true;
      var label, sub, right = '';
      if (it.kind === 'p') {
        label = it.id + '  ' + it.data.title; sub = it.data.topic;
        if (S.p[it.id]) right = (S.p[it.id].leg ? '🏆 ' : '') + '👑'.repeat(S.p[it.id].crowns) + ' ' + S.p[it.id].score + '%';
        else if (S.placement && S.placement.open.indexOf(it.id) >= 0) right = 'تعرفها';
      } else {
        label = it.id.replace('Checkpoint', 'المحطة'); sub = 'اختبار شامل: النجاح 70% ، والإملاء 60%';
        var r = S.c[it.id]; if (r) right = (r.passed ? '✔ ' : '✖ ') + r.a + '/25 · ' + r.f + '/10';
      }
      path.appendChild(h('button', { cls: 'node' + (done ? ' done' : '') + (open ? '' : ' lock') + (it.kind === 'c' ? ' cp' : '') + (cur ? ' cur' : ''), on: { click: function () { if (!open) return; if (it.kind === 'p') replayChoice(it.data); else checkpoint(it.data); } } }, [
        h('div', { cls: 'dot' }, [done ? '✔' : (open ? (it.kind === 'c' ? '★' : String(i + 1 - SEQ.slice(0, i).filter(function (x) { return x.kind === 'c'; }).length)) : '🔒')]),
        h('div', null, [en(label), ar(sub)]), h('div', { cls: 'crowns' }, [right])
      ]));
    });
    kids.push(path);
    if (curSet) kids.push(h('button', { cls: 'jumpbtn', title: 'مكاني', on: { click: function () { var c = document.querySelector('.node.cur'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'center' }); } } }, ['⬇️ مكاني']));
    kids.push(h('button', { cls: 'btn ghost wide focusbtn', on: { click: function () { S.focus = !S.focus; save(); stage1(); } } }, [S.focus ? '🎯 وضع التركيز شغّال: بدون ألعاب ولا احتفالات كبيرة' : '🎯 وضع التركيز مطفي: اضغط لتشغيله']));
    kids.push(h('button', { cls: 'btn wide hubbtn', on: { click: practiceHub } }, ['🏋️ ركن التدريب' + (dueWords(50).length + (S.mis || []).length ? ' (' + (dueWords(50).length + (S.mis || []).length) + ')' : '')]));
    var due = []; if (due.length) kids.push(h('button', { cls: 'btn ghost wide', on: { click: function () { practice(); } } }, ['🔁 مراجعة الكلمات (' + due.length + ')' + (strongWords() ? ' · ثبتت ' + strongWords() + ' كلمة' : '')]));
    render(kids);
  }

  // ---------- spaced review ----------
  // Each word keeps: right answers (c), wrong answers (x), last review (t) and its half-life in days (hl).
  // Right: the half-life doubles. Wrong: it halves. A word is due when half its half-life memory is gone (time since t >= hl).
  var DAY = 864e5;
  if (!S.wd) { S.wd = {}; Object.keys(S.missed || {}).forEach(function (w) { S.wd[w] = { c: 0, x: 1, t: Date.now() - DAY, hl: 0.5 }; }); }
  function memWord(w, ok) {
    w = String(w || '').toLowerCase(); if (!D.lexicon[w] || FUNC[w]) return;
    var m = S.wd[w] || { c: 0, x: 0, t: 0, hl: 1 }, was = m.hl;
    if (ok) { m.c++; if (m.t && Date.now() - m.t >= Math.min(m.hl, 1) * DAY / 2) m.hl = Math.min(m.hl * 2, 180); } // doubles only on a real spaced review, not on repeats inside one lesson else { m.x++; m.hl = Math.max(m.hl / 2, 0.25); }
    m.t = Date.now(); S.wd[w] = m;
    if (was < 7 && m.hl >= 7) { S.mastered = (S.mastered || 0) + 1; S.xp += 3; } // points for a word that stays, not for the number of exercises
  }
  function recallOf(w) { var m = S.wd[w]; return m ? Math.pow(2, -(Date.now() - m.t) / (m.hl * DAY)) : 1; }
  function addMissed(words) { words.forEach(function (w) { var m = S.wd[String(w).toLowerCase()]; if (m) m.t = Math.min(m.t, Date.now() - m.hl * DAY); }); } // a word missed in a lesson is due at once
  function dueWords(max) {
    return Object.keys(S.wd || {}).filter(function (w) { return D.lexicon[w] && !FUNC[w] && recallOf(w) <= 0.5; })
      .sort(function (a1, b1) { return recallOf(a1) - recallOf(b1); }).slice(0, max);
  }
  function strongWords() { return Object.keys(S.wd || {}).filter(function (w) { return S.wd[w].hl >= 7; }).length; }
  function reviewed(w, ok) {} // the runner records every word itself now (memWord)
  function meaningItem(w) {
    var others = shuffle(Object.keys(D.lexicon).filter(function (x) { return x !== w && D.lexicon[x] !== D.lexicon[w] && !FUNC[x]; })).slice(0, 2);
    var opts = shuffle([w].concat(others));
    return { kind: 'mc', q: w, qEn: true, speakQ: true, options: opts.map(function (o) { return D.lexicon[o]; }), answer: opts.indexOf(w), optAr: true, word: w };
  }


  // ---------- celebration and sounds (made in the app, no sound files) ----------
  var actx = null;
  function ac() {
    if (S.mute) return null;
    var C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
    try { if (!actx) actx = new C(); if (actx.state === 'suspended') actx.resume(); } catch (e) { return null; }
    return actx;
  }
  function tone(c, f, t0, dur, vol, type) {
    var o = c.createOscillator(), g = c.createGain(), t = c.currentTime + t0;
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.05);
  }
  var SND = {
    ok: function (c) { tone(c, 1046.5, 0, 0.4, 0.14); tone(c, 1760, 0.09, 0.6, 0.14); },
    bad: function (c) { tone(c, 330, 0, 0.22, 0.12, 'triangle'); tone(c, 262, 0.12, 0.3, 0.10, 'triangle'); },
    next: function (c) { tone(c, 659.3, 0, 0.12, 0.07); tone(c, 880, 0.06, 0.16, 0.06); },
    swoosh: function (c) { tone(c, 880, 0, 0.16, 0.035); tone(c, 1318.5, 0.05, 0.22, 0.025); },
    win: function (c) { [523.3, 659.3, 784, 1046.5].forEach(function (f, k) { tone(c, f, k * 0.11, 0.45, 0.3); }); tone(c, 1568, 0.44, 0.9, 0.26); tone(c, 2093, 0.5, 0.9, 0.12, 'triangle'); }
  };
  var POOLMAP = { ok: 'ok', bad: 'bad', fanfare: 'win', bell: 'match', next: 'tap', tap: 'tap', pop: 'pop', flip: 'tap', match: 'match', streak: 'streak', fail: 'fail', reward: 'reward', step: 'step', animal: 'animal', win: 'win', swoosh: 'trans' }; // Max: the sound between one question and the next changes every time
  var DECK = {};
  function fromPool(p) { var L = window.ITQAN_SFX && window.ITQAN_SFX.P && window.ITQAN_SFX.P[p]; if (!L || !L.length) return null;
    var d = DECK[p]; if (!d || !d.left.length) { var last = d ? d.last : -1, o = shuffle(L.map(function (x, k) { return k; })); if (o.length > 1 && o[0] === last) o.push(o.shift()); d = DECK[p] = { left: o, last: last }; }
    var k = d.left.shift(); d.last = k; return { k: k, b: L[k] }; }
  function sfx(name) {
    var pool = POOLMAP[name], pk = pool && !S.mute ? fromPool(pool) : null;
    if (pk) { playB64('mx:' + pool + pk.k, pk.b, sv() * (pool === 'tap' ? 0.55 : pool === 'step' || pool === 'trans' ? 0.6 : 1), 0, null, function () {}); return; }
    if (S.mute && pool) return;
    if (/^(ok|bad|fanfare|swoosh|streak|tap|pop|flip|match)$/.test(name) && !S.mute && window.ITQAN_SFX && window.ITQAN_SFX[name]) { var nm0 = name; playB64('sfx:' + nm0, window.ITQAN_SFX[nm0], sv() * (nm0 === 'tap' ? 0.6 : 1), 0, null, function () { var c1 = ac(); if (c1) try { (SND[nm0] || SND.win)(c1); } catch (e) {} }); return; }
    if (name === 'bell') { if (S.mute) return; var B = window.ITQAN_SFX && window.ITQAN_SFX.win; if (B) { playB64('sfx:win', B, sv(), 0, null, function () { var c0 = ac(); if (c0) try { SND.win(c0); } catch (e) {} }); return; } name = 'win'; }
    var c = ac(); if (c) try { SND[name](c); } catch (e) {}
  }
  function calm() { return !!S.focus || window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
  // 12 short melodies, all old public-domain tunes, played on bells and marimba (made for Itqan)
  var TUNES = [['Jingle Bells', 'أجراس العيد'], ['Ode to Joy', 'أنشودة الفرح'], ['Twinkle Twinkle Little Star', 'نجمة صغيرة'], ['Deck the Halls', 'زيّنوا القاعات'], ['We Wish You a Merry Christmas', 'نتمنى لكم عيدًا سعيدًا'], ['Auld Lang Syne', 'الأيام الخوالي'], ['Joy to the World', 'فرح للعالم'], ['Frère Jacques', 'الأخ جاك'], ['Old MacDonald', 'مزرعة العم ماكدونالد'], ['Eine kleine Nachtmusik', 'موسيقى ليلية صغيرة (موتسارت)'], ['London Bridge', 'جسر لندن'], ['Row, Row, Row Your Boat', 'جدّف بقاربك'], ['Mary Had a Little Lamb', 'ماري عندها خروف صغير'], ['Yankee Doodle', 'يانكي دودل'], ['Brahms\' Lullaby', 'تهويدة برامز'], ['Für Elise', 'من أجل إليزا (بيتهوفن)'], ['Can-can', 'الكانكان (أوفنباخ)'], ['Hot Cross Buns', 'كعكات ساخنة'], ['This Old Man', 'هذا الرجل العجوز'], ['Oh! Susanna', 'أوه سوزانا'], ['Pop Goes the Weasel', 'قفز ابن عرس'], ['Minuet in G', 'مينويت (باخ)'], ['Itsy Bitsy Spider', 'العنكبوت الصغير'], ['Skip to My Lou', 'اقفز يا لو'], ['Festive melody', 'لحن الاحتفال'], ['Funny cartoon melody', 'لحن كرتوني مضحك'], ['Happy logo tune', 'نغمة البداية'], ['Magic marimba', 'ماريمبا سحرية'], ['Marimba ring', 'رنّة الماريمبا'], ['Reveal tones', 'نغمات المفاجأة']];
  function sv() { return S.sfxVol == null ? 0.35 : S.sfxVol; } // tones volume, lower than the voices
  var TDECK = [];
  function playTuneNext() { // all 30 tunes in a shuffled order, none comes back until every one has played (Max: no boring repeats)
    var L = window.ITQAN_SFX && window.ITQAN_SFX.tunes, n = (L ? L.length : 0) + ((window.ITQAN_SFX && window.ITQAN_SFX.P && window.ITQAN_SFX.P.melody) || []).length;
    if (!n) { playTune(0); return; }
    if (!TDECK.length) { for (var i = 0; i < n; i++) TDECK.push(i); TDECK = shuffle(TDECK); if (TDECK.length > 1 && TDECK[0] === S.lastTune) TDECK.push(TDECK.shift()); }
    var k = TDECK.shift(); S.lastTune = k; playTune(k);
  }
  function playTune(k) {
    if (S.mute) return; var L = window.ITQAN_SFX && window.ITQAN_SFX.tunes; if (!L || !L.length) { sfx('bell'); return; } L = L.concat((window.ITQAN_SFX.P && window.ITQAN_SFX.P.melody) || []);
    var n = ((Math.floor(k) % L.length) + L.length) % L.length;
    playB64('tune:' + n, L[n], sv(), 0, null, function () { sfx('bell'); });
  }
  function tuneGallery() {
    var rows = TUNES.map(function (t, k) {
      return h('button', { cls: 'tunerow c' + (k % 6), on: { click: function () { stopAll(); playTune(k); celebrate(false); } } }, [h('span', { cls: 'tnum' }, [String(k + 1)]), h('span', { cls: 'tname' }, [en(t[0]), ar(t[1])]), h('span', { cls: 'tplay' }, ['▶'])]);
    });
    render([h('div', { cls: 'hdr' }, [h('button', { cls: 'x', on: { click: home } }, ['→']), h('b', null, ['🎵 نغمات الاحتفال'])]),
      ar('اضغط أي نغمة حتى تسمعها. كل ثلاث أجوبة صح تطلع نغمة جديدة، وكل درس يخلص بنغمة غير.'),
      h('div', { cls: 'volrow' }, [h('span', null, ['🔈']), (function () { var r = h('input', { type: 'range', min: '0', max: '100', value: String(Math.round(sv() * 100)), 'aria-label': 'صوت النغمات' }); r.addEventListener('change', function () { S.sfxVol = (+r.value) / 100; save(); stopAll(); playTune(0); }); return r; })(), h('span', null, ['🔊'])]),
      ar('حرّك الشريط حتى تعلّي أو توطّي صوت النغمات. صوت القراءة يبقى مثل ما هو.'),
      h('div', { cls: 'tunes' }, rows)]);
  }
  var FXN = 0;
  var FXS = [
    { ch: ['⭐'], cls: 'star' }, { ch: ['🎈', '🎈', '🎈'], cls: 'rise' }, { ch: ['💖', '💛', '💜', '💙'], cls: 'rise' }, { ch: ['🎉', '✨', '🎊'], cls: 'star' },
    { ch: ['🌸', '🌼', '🌺'], cls: 'star sway' }, { ch: ['🫧', '🫧', '✨'], cls: 'rise' }, { ch: ['⭐', '🌟', '💫'], cls: 'star' }, { ch: ['🍬', '🍭', '🧁'], cls: 'star' },
    { ch: ['🦋', '🦋', '🌈'], cls: 'rise sway' }, { ch: ['🏅', '🥇', '🏆'], cls: 'star' }
  ];
  var BITC = ['linear-gradient(135deg,#ffe27a,#f5b301)', 'linear-gradient(135deg,#ff9ad5,#ff3d8b)', 'linear-gradient(135deg,#9be7ff,#2f8cff)', 'linear-gradient(135deg,#b6f09c,#2fbf4a)', 'linear-gradient(135deg,#d6b4ff,#8a3dff)', 'linear-gradient(135deg,#ffc89a,#ff7a1a)'];
  var CONF = ['#ff4d6d', '#ffb703', '#06d6a0', '#118ab2', '#8338ec', '#fb5607', '#ff99c8', '#3a86ff'];
  function party(kind, at) { // kind: 'spark' (right answer), 'confetti', 'fireworks', 'all'
    if (!document.body || calm()) return;
    var layer = h('div', { cls: 'fx party' }), W = window.innerWidth || 400, H = window.innerHeight || 700;
    var cx = at ? at.x : W / 2, cy = at ? at.y : H * 0.45;
    if (kind === 'spark' || kind === 'all') for (var s = 0; s < 9; s++) { var an = Math.PI * 2 * s / 9, rr = 50 + Math.random() * 40;
      layer.appendChild(h('i', { cls: 'spk4', style: 'left:' + cx + 'px;top:' + cy + 'px;--bx:' + Math.round(Math.cos(an) * rr) + 'px;--by:' + Math.round(Math.sin(an) * rr) + 'px;background:' + CONF[s % CONF.length] + ';animation-delay:' + (s * 0.02).toFixed(2) + 's' })); }
    if (kind === 'confetti' || kind === 'all') for (var c = 0; c < (kind === 'all' ? 70 : 40); c++)
      layer.appendChild(h('i', { cls: 'conf', style: 'left:' + Math.round(Math.random() * 100) + '%;background:' + CONF[c % CONF.length] + ';width:' + (6 + Math.round(Math.random() * 6)) + 'px;height:' + (10 + Math.round(Math.random() * 8)) + 'px;animation-duration:' + (1.8 + Math.random() * 1.4).toFixed(2) + 's;animation-delay:' + (Math.random() * 0.6).toFixed(2) + 's;--sw:' + Math.round(-60 + Math.random() * 120) + 'px;--rot:' + Math.round(360 + Math.random() * 720) + 'deg' }));
    if (kind === 'fireworks' || kind === 'all') for (var fw = 0; fw < 3; fw++) { var fx0 = W * (0.2 + 0.3 * fw) + (Math.random() * 40 - 20), fy0 = H * (0.18 + Math.random() * 0.2), col = CONF[(fw * 3) % CONF.length];
      for (var p = 0; p < 18; p++) { var a2 = Math.PI * 2 * p / 18, r2 = 70 + Math.random() * 30;
        layer.appendChild(h('i', { cls: 'fw', style: 'left:' + fx0 + 'px;top:' + fy0 + 'px;--bx:' + Math.round(Math.cos(a2) * r2) + 'px;--by:' + Math.round(Math.sin(a2) * r2) + 'px;background:' + col + ';animation-delay:' + (fw * 0.35).toFixed(2) + 's' })); } }
    if (kind === 'all') for (var t = 0; t < 10; t++) layer.appendChild(h('span', { cls: 'twk', style: 'left:' + Math.round(Math.random() * 94) + '%;top:' + Math.round(5 + Math.random() * 60) + '%;animation-delay:' + (Math.random() * 1.2).toFixed(2) + 's' }, ['✦']));
    document.body.appendChild(layer); setTimeout(function () { if (layer.parentNode) layer.parentNode.removeChild(layer); }, 3600);
  }
  var LDECK = {}, LIVE = [], CURP = null, COMPN = 0;
  // Characters (Max's Lottie set): speakers by name, the passage's own character by topic
  var C3 = { teacher: 'c3_teacher', boy: 'c3_student', girl: 'c3_girl_headphones', doctor: 'c3_doctor', farmer: 'farmer' }; // no bearded farmer
  var CHAR_SPK = { Nada: 'girl', Iman: 'girl', Rosie: 'girl', Deena: 'girl', Goldilocks: 'girl', Ahmed: 'boy', Hani: 'boy', Hasan: 'boy', Zack: 'boy', Hadi: 'boy', Kareem: 'boy', Sami: 'boy', Tom: 'boy', 'Zoo keeper': 'farmer', Hassan: 'boy', Kamal: 'boy', Samir: 'boy', Mazin: 'boy', Reem: 'girl', Zeena: 'girl', Layla: 'girl', Suzy: 'girl', Man: 'chef' };
  var CHAR_P = { 'S1-10': 'teacher_m', 'S1-14': 'boy', 'S1-15': 'girl', 'S1-16': 'boy', 'S1-17': 'teacher_m', 'S1-18': 'photographer', 'S1-19': 'chef', 'S1-20': 'farmer', 'S1-21': 'girl', 'S1-22': 'chef', 'S1-23': 'police', 'S1-24': 'boy', 'S1-25': 'nurse', 'S1-26': 'boy', 'S1-27': 'doctor', 'S1-28': 'farmer', 'S1-29': 'farmer', 'S1-30': 'girl', 'S1-31': 'teacher_f', 'S1-32': 'engineer', 'S1-33': 'photographer', 'S1-34': 'boy', 'S1-35': 'astronaut', 'S1-36': 'doctor', 'S1-37': 'teacher_f', 'S1-38': 'farmer', 'S1-39': 'chef', 'S1-40': 'chef', 'S1-41': 'chef', 'S1-42': 'chef', 'S1-43': 'pilot', 'S1-44': 'police', 'S1-45': 'girl', 'S1-46': 'teacher_m', 'S1-47': 'girl', 'S1-48': 'girl', 'S1-49': 'girl', 'S1-50': 'girl', 'S1-51': 'boy', 'S1-52': 'boy', 'S1-53': 'boy', 'S1-54': 'boy', 'S1-55': 'chef', 'S1-56': 'boy', 'S1-57': 'chef', 'S1-58': 'teacher_f', 'S1-59': 'girl', 'S1-60': 'teacher_m' };
  var CHAR_KW = [[/doctor|hospital|ill\b|sick|medicine|nurse/i, 'doctor'], [/cook|kitchen|food|cake|eat|lunch|dinner|breakfast|cafe|picnic|bread|rice/i, 'chef'], [/farm|cow|sheep|goat|hen|chicken|zoo|garden/i, 'farmer'], [/plane|fly|airport|kite/i, 'pilot'], [/rocket|moon|space|planet/i, 'astronaut'], [/police|lost|find/i, 'police'], [/build|house|bridge|road/i, 'engineer'], [/school|class|teacher|lesson|board|book/i, 'teacher']];
  function passChar(p) {
    if (!p) return null; var k = CHAR_P[p.id];
    if (!k) { var txt = p.title + ' ' + (p.text || []).map(function (l) { return l.t; }).join(' '); for (var i = 0; i < CHAR_KW.length && !k; i++) if (CHAR_KW[i][0].test(txt)) k = CHAR_KW[i][1]; }
    var n = parseInt((p.id || '').replace(/\D/g, ''), 10) || 0;
    if (!k || k === 'teacher' || k === 'teacher_m' || k === 'teacher_f') k = 'TEACH';
    if (k === 'doctor' || k === 'farmer') k = C3[k];
    return k;
  }
  function spkChar(s, p) {
    if (!s) return null; if (s === 'Teacher' || s === 'Miss' || s === 'Mr' || /^(Mr|Mrs|Miss|Ms)\b/.test(s) && /teacher/i.test(s)) return 'TEACH';
    if (s === 'Itqan') return passChar(p); if (s === 'Pupils' || s === 'Children') return 'c3_student';
    return CHAR_SPK[s] || null;
  }
  function charAv(key, size, cls) { // a small looping character; empty span if lottie is off
    var sp = h('span', { cls: cls || 'cav' }); if (!key) return sp;
    var pk = key === 'TEACH' ? YTEACH : 'y_' + key; if (key === 'TEACH' || (window.ITQAN_C3IMG && window.ITQAN_C3IMG[pk] && YPEO.indexOf(pk) >= 0)) { if (window.ITQAN_C3IMG && window.ITQAN_C3IMG[pk]) { var im = document.createElement('img'); im.className = 'cavimg'; im.alt = ''; im.src = window.ITQAN_C3IMG[pk]; im.style.width = im.style.height = (size || 40) + 'px'; sp.appendChild(im); } return sp; }
    setTimeout(function () { lottieFx('people', { code: 'x_' + key, into: sp, size: size || 40, loop: true, ms: 180000 }); }, 60);
    return sp;
  }
  function spkTag(l, p, seen) { // <b>Name:</b> with the speaker's character the first time they speak on a card
    if (!l.s) return null; var k = spkChar(l.s, p), first = seen && k && !seen[l.s]; if (seen) seen[l.s] = 1;
    if (first && (k === 'boy' || k === 'girl')) { seen['#' + k] = (seen['#' + k] || 0) + 1; if (seen['#' + k] % 2) k = C3[k]; }
    return h('b', null, [first ? charAv(k, 40) : null, l.s + ': ']);
  }
  function lottieFx(g, o) { // o: {at:{x,y}, size, loop, into (element), ms}
    o = o || {}; var L = window.ITQAN_LOTTIE, lw = window.lottie || window.bodymovin;
    if (!L || !lw || !L.G[g] || calm() || window.__ITQAN_TEST || !document.body) return null;
    var d = LDECK[g]; if (!d || !d.left.length) { var lst = d ? d.last : null, o2 = shuffle(L.G[g]); if (o2.length > 1 && o2[0] === lst) o2.push(o2.shift()); d = LDECK[g] = { left: o2, last: lst }; }
    var code = d.left.shift(); d.last = code; if (o.code && L.A[o.code]) code = o.code;
    LIVE = LIVE.filter(function (x) { if (document.body.contains(x.b)) return true; try { x.a.destroy(); } catch (e) {} return false; });
    var z = o.size || 110, box = h('div', { cls: 'lfx' + (o.into ? ' lin' : ''), style: o.into ? 'width:' + z + 'px;height:' + z + 'px' : 'width:' + z + 'px;height:' + z + 'px;left:' + Math.round((o.at ? o.at.x : (window.innerWidth || 400) / 2) - z / 2) + 'px;top:' + Math.round((o.at ? o.at.y : (window.innerHeight || 700) * 0.35) - z / 2) + 'px' });
    (o.into || document.body).appendChild(box);
    var an; try { an = lw.loadAnimation({ container: box, renderer: 'svg', loop: !!o.loop, autoplay: true, animationData: JSON.parse(JSON.stringify(L.A[code])) }); } catch (e) { box.remove(); return null; }
    var end = function () { try { an.destroy(); } catch (e) {} if (box.parentNode) box.parentNode.removeChild(box); };
    LIVE.push({ a: an, b: box }); if (!o.loop) an.addEventListener('complete', end);
    setTimeout(end, o.ms || (o.loop ? 9000 : 2600));
    return box;
  }
  function fx3(kind, at) { return !!(window.ITQANFX && window.ITQANFX.play(kind, { at: at })); }
  function celebrate(big, at) {
    if (!document.body) return;
    if (big) { lottieFx('win', { size: 200 }); } 
    if (!fx3(big ? 'win' : 'ok', at)) party(big ? 'all' : 'spark', at);
    var sty = FXS[FXN % FXS.length], bitc = BITC[FXN % BITC.length]; FXN++;
    var layer = h('div', { cls: 'fx' }), n = big ? 26 : 12, dir = Math.random() < 0.5 ? 1 : -1;
    for (var k = 0; k < n; k++) { // golden stars falling, drifting right or left
      var st = h('span', { cls: sty.cls, style: 'left:' + Math.round(Math.random() * 96) + '%;--top:' + Math.round(10 + Math.random() * 60) + '%;font-size:' + (14 + Math.round(Math.random() * (big ? 22 : 14))) + 'px;animation-delay:' + (Math.random() * (big ? 0.6 : 0.25)).toFixed(2) + 's;--dx:' + (dir * (30 + Math.round(Math.random() * 90))) + 'px' }, [sty.ch[k % sty.ch.length]]);
      layer.appendChild(st);
    }
    var cx = at ? at.x : window.innerWidth / 2, cy = at ? at.y : window.innerHeight * 0.6;
    for (var j = 0; j < (big ? 16 : 10); j++) { // burst of gold pieces
      var a = (Math.PI * 2 * j) / (big ? 16 : 10), r = big ? 140 : 90;
      layer.appendChild(h('i', { cls: 'bit', style: 'background:' + bitc + ';left:' + cx + 'px;top:' + cy + 'px;--bx:' + Math.round(Math.cos(a) * r) + 'px;--by:' + Math.round(Math.sin(a) * r) + 'px' }));
    }
    document.body.appendChild(layer);
    setTimeout(function () { if (layer.parentNode) layer.parentNode.removeChild(layer); }, big ? 2600 : 1600);
  }
  function voiceBtns() { // 👩/👨 and 🐢/▶ beside the sound button
    var vb = h('button', { cls: 'mute vch', 'aria-label': 'صوت القراءة', title: 'صوت القراءة: امرأة أو رجل', on: { click: function (ev) { S.vg = S.vg === 'm' ? 'f' : 'm'; save(); ev.currentTarget.textContent = S.vg === 'm' ? '👨' : '👩'; preloadMale(); toast(S.vg === 'm' ? 'صوت القراءة: رجل' : 'صوت القراءة: امرأة'); } } }, [S.vg === 'm' ? '👨' : '👩']);
    var sb = h('button', { cls: 'mute vch', 'aria-label': 'سرعة القراءة', title: 'سرعة القراءة: بطيئة أو عادية', on: { click: function (ev) { S.vs = S.vs === 's' ? 'n' : 's'; save(); ev.currentTarget.textContent = S.vs === 's' ? '🐢' : '▶️'; toast(S.vs === 's' ? 'القراءة: بطيئة' : 'القراءة: عادية'); } } }, [S.vs === 's' ? '🐢' : '▶️']);
    return h('span', { cls: 'vchs' }, [vb, sb]);
  }
  function muteBtn() {
    return h('button', { cls: 'mute', 'aria-label': 'الأصوات', on: { click: function (ev) { S.mute = !S.mute; save(); ev.currentTarget.textContent = S.mute ? '🔇' : '🔔'; } } }, [S.mute ? '🔇' : '🔔']);
  }


  // ---------- panda mascot (original drawing), streak flame, badges ----------
  function panda(mood, size) {
    var m = mood || 'idle', z = size || 64;
    var eyes = m === 'happy'
      ? '<path d="M37 47q5-6 10 0M63 47q5-6 10 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>'
      : '<circle cx="42" cy="47" r="4.5" fill="#fff"/><circle cx="68" cy="47" r="4.5" fill="#fff"/><circle cx="43" cy="48" r="2.2" fill="#222"/><circle cx="69" cy="48" r="2.2" fill="#222"/>';
    var mouth = m === 'happy' ? '<path d="M45 64q10 11 20 0" stroke="#222" stroke-width="3" fill="#f87171" stroke-linecap="round"/>'
      : m === 'sad' ? '<path d="M46 69q9-8 18 0" stroke="#222" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M71 55q3 6 0 9q-3-3 0-9z" fill="#60a5fa"/>'
      : m === 'listen' ? '<ellipse cx="55" cy="67" rx="5" ry="6" fill="#222"/>'
      : m === 'think' ? '<path d="M47 67h16" stroke="#222" stroke-width="3" stroke-linecap="round"/><text x="84" y="30" font-size="22" fill="#d97706" font-weight="700">?</text>'
      : '<path d="M48 65q7 5 14 0" stroke="#222" stroke-width="3" fill="none" stroke-linecap="round"/>';
    var cheeks = m === 'happy' ? '<circle cx="33" cy="60" r="5" fill="#fca5a5" opacity=".7"/><circle cx="77" cy="60" r="5" fill="#fca5a5" opacity=".7"/>' : '';
    var svg = '<svg viewBox="0 0 110 110" width="' + z + '" height="' + z + '" aria-hidden="true">' +
      '<circle cx="24" cy="22" r="14" fill="#222"/><circle cx="86" cy="22" r="14" fill="#222"/>' +
      '<ellipse cx="55" cy="55" rx="42" ry="38" fill="#fff" stroke="#222" stroke-width="3"/>' +
      '<ellipse cx="42" cy="47" rx="10" ry="12" fill="#222" transform="rotate(-20 42 47)"/><ellipse cx="68" cy="47" rx="10" ry="12" fill="#222" transform="rotate(20 68 47)"/>' +
      eyes + '<ellipse cx="55" cy="58" rx="5" ry="3.5" fill="#222"/>' + mouth + cheeks + '</svg>';
    return h('span', { cls: 'panda ' + m, html: svg });
  }

  // ---------- a cartoon character presents each question ----------
  function owl(z) {
    return '<svg viewBox="0 0 110 110" width="' + z + '" height="' + z + '" aria-hidden="true">' +
      '<path d="M22 30 L30 8 L44 24 Z M88 30 L80 8 L66 24 Z" fill="#a16207"/>' +
      '<ellipse cx="55" cy="60" rx="38" ry="40" fill="#ca8a04"/><ellipse cx="55" cy="72" rx="24" ry="24" fill="#fde68a"/>' +
      '<circle cx="40" cy="46" r="15" fill="#fff"/><circle cx="70" cy="46" r="15" fill="#fff"/>' +
      '<circle cx="41" cy="47" r="7" fill="#1f2937"/><circle cx="69" cy="47" r="7" fill="#1f2937"/><circle cx="43" cy="44" r="2.4" fill="#fff"/><circle cx="71" cy="44" r="2.4" fill="#fff"/>' +
      '<path d="M50 58 L60 58 L55 68 Z" fill="#f97316"/>' +
      '<path d="M30 30 Q40 22 50 30 M60 30 Q70 22 80 30" stroke="#713f12" stroke-width="3" fill="none" stroke-linecap="round"/></svg>';
  }
  function cat(z) {
    return '<svg viewBox="0 0 110 110" width="' + z + '" height="' + z + '" aria-hidden="true">' +
      '<path d="M18 44 L22 8 L46 28 Z M92 44 L88 8 L64 28 Z" fill="#fb923c"/><path d="M24 36 L26 18 L38 30 Z M86 36 L84 18 L72 30 Z" fill="#fecaca"/>' +
      '<ellipse cx="55" cy="60" rx="40" ry="36" fill="#fb923c"/><ellipse cx="55" cy="72" rx="20" ry="14" fill="#fff7ed"/>' +
      '<ellipse cx="40" cy="54" rx="6" ry="8" fill="#1f2937"/><ellipse cx="70" cy="54" rx="6" ry="8" fill="#1f2937"/><circle cx="42" cy="51" r="2" fill="#fff"/><circle cx="72" cy="51" r="2" fill="#fff"/>' +
      '<path d="M51 66 L59 66 L55 71 Z" fill="#e11d48"/><path d="M55 71 Q50 77 45 74 M55 71 Q60 77 65 74" stroke="#7c2d12" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
      '<path d="M20 66 L38 68 M20 74 L38 72 M90 66 L72 68 M90 74 L72 72" stroke="#7c2d12" stroke-width="2" stroke-linecap="round"/></svg>';
  }
  function bear(z) {
    return '<svg viewBox="0 0 110 110" width="' + z + '" height="' + z + '" aria-hidden="true">' +
      '<circle cx="24" cy="26" r="15" fill="#92400e"/><circle cx="86" cy="26" r="15" fill="#92400e"/><circle cx="24" cy="26" r="7" fill="#fcd34d"/><circle cx="86" cy="26" r="7" fill="#fcd34d"/>' +
      '<ellipse cx="55" cy="58" rx="40" ry="38" fill="#b45309"/><ellipse cx="55" cy="72" rx="18" ry="14" fill="#fde68a"/>' +
      '<circle cx="40" cy="52" r="6" fill="#1f2937"/><circle cx="70" cy="52" r="6" fill="#1f2937"/><circle cx="42" cy="50" r="2" fill="#fff"/><circle cx="72" cy="50" r="2" fill="#fff"/>' +
      '<ellipse cx="55" cy="66" rx="7" ry="5" fill="#1f2937"/><path d="M49 76 Q55 81 61 76" stroke="#1f2937" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>';
  }
  var HOSTS = [function (z) { return panda('idle', z); }, function (z) { return h('span', { html: owl(z) }); }, function (z) { return h('span', { html: cat(z) }); }, function (z) { return h('span', { html: bear(z) }); }];
  var HOSTC = ['#8b5cf6', '#ca8a04', '#f97316', '#b45309'];

  // ---------- cartoon characters (sharp vector drawings), a new one with each question ----------
  var CRIT = [
    { n: 'panda', body: '#ffffff', line: '#1f2937', belly: '#f3f4f6', ear: 'round', earC: '#1f2937', patch: '#1f2937', cheek: '#fda4af', feet: '#1f2937' },
    { n: 'fox', body: '#f97316', line: '#7c2d12', belly: '#fff7ed', ear: 'point', earC: '#ea580c', earIn: '#fff7ed', cheek: '#fecaca', feet: '#7c2d12' },
    { n: 'bunny', body: '#f5f3ff', line: '#5b21b6', belly: '#ffffff', ear: 'long', earC: '#f5f3ff', earIn: '#f9a8d4', cheek: '#f9a8d4', feet: '#c4b5fd' },
    { n: 'frog', body: '#4ade80', line: '#166534', belly: '#dcfce7', ear: 'eyes', earC: '#4ade80', cheek: '#fca5a5', feet: '#22c55e' },
    { n: 'lion', body: '#fbbf24', line: '#92400e', belly: '#fef3c7', ear: 'mane', earC: '#d97706', cheek: '#fdba74', feet: '#b45309' },
    { n: 'owl', body: '#a78bfa', line: '#4c1d95', belly: '#ede9fe', ear: 'tuft', earC: '#7c3aed', cheek: '#f0abfc', feet: '#f59e0b', beak: true },
    { n: 'bear', body: '#b45309', line: '#451a03', belly: '#fde68a', ear: 'round', earC: '#92400e', earIn: '#fcd34d', cheek: '#fca5a5', feet: '#78350f' },
    { n: 'cat', body: '#38bdf8', line: '#0c4a6e', belly: '#e0f2fe', ear: 'point', earC: '#0ea5e9', earIn: '#fbcfe8', cheek: '#fbcfe8', feet: '#0369a1', whisk: true }
  ];
  var FACE3D = { panda: '🐼', fox: '🦊', bunny: '🐰', frog: '🐸', lion: '🦁', owl: '🦉', bear: '🐻', cat: '🐱' };
  function critter(k, mood, z) { // 3D animal (Fluent 3D picture) that breathes, jumps when right, droops when wrong
    var c0 = CRIT[k % CRIT.length], m0 = mood || 'idle';
    // Max: keep the full-body animals, with the new movement (breathing, blinking, jump, sad droop, wiggle on tap)
    if (window.__ITQAN_TEST) return critter2d(k, mood, z);
    return '<span class="c3d c2 m-' + m0 + '" style="--z:' + Math.round(z * 0.77) + 'px">' + critter2d(k, mood, z).replace('<svg ', '<svg class="cface" ') + '<i class="cshadow"></i>' + (m0 === 'happy' ? '<span class="cfx f1">✨</span><span class="cfx f2">💛</span>' : m0 === 'sad' ? '<span class="cfx tear">💧</span>' : '') + '</span>';
  }
  function critter2d(k, mood, z) {
    var c = CRIT[k % CRIT.length], L = c.line, m = mood || 'idle', s = '';
    var W = 'stroke="' + L + '" stroke-width="3" stroke-linejoin="round"';
    // ears behind the head
    if (c.ear === 'round') s += '<circle cx="38" cy="30" r="13" fill="' + c.earC + '" ' + W + '/><circle cx="82" cy="30" r="13" fill="' + c.earC + '" ' + W + '/>' + (c.earIn ? '<circle cx="38" cy="30" r="6" fill="' + c.earIn + '"/><circle cx="82" cy="30" r="6" fill="' + c.earIn + '"/>' : '');
    if (c.ear === 'point') s += '<path d="M30 46 L34 12 L56 32 Z M90 46 L86 12 L64 32 Z" fill="' + c.earC + '" ' + W + '/><path d="M36 38 L37 22 L48 32 Z M84 38 L83 22 L72 32 Z" fill="' + c.earIn + '"/>';
    if (c.ear === 'long') s += '<ellipse cx="44" cy="16" rx="9" ry="24" fill="' + c.earC + '" ' + W + ' transform="rotate(-10 44 16)"/><ellipse cx="76" cy="16" rx="9" ry="24" fill="' + c.earC + '" ' + W + ' transform="rotate(10 76 16)"/><ellipse cx="44" cy="18" rx="4" ry="16" fill="' + c.earIn + '" transform="rotate(-10 44 18)"/><ellipse cx="76" cy="18" rx="4" ry="16" fill="' + c.earIn + '" transform="rotate(10 76 18)"/>';
    if (c.ear === 'mane') s += '<circle cx="60" cy="50" r="38" fill="' + c.earC + '" ' + W + '/>';
    if (c.ear === 'tuft') s += '<path d="M32 36 L28 14 L48 28 Z M88 36 L92 14 L72 28 Z" fill="' + c.earC + '" ' + W + '/>';
    // body, arms, feet
    s += '<ellipse cx="42" cy="146" rx="13" ry="7" fill="' + c.feet + '" ' + W + '/><ellipse cx="78" cy="146" rx="13" ry="7" fill="' + c.feet + '" ' + W + '/>';
    s += '<path d="M28 96 Q24 140 60 142 Q96 140 92 96 Z" fill="' + c.body + '" ' + W + '/><ellipse cx="60" cy="118" rx="20" ry="19" fill="' + c.belly + '"/>';
    s += '<path d="M28 96 Q24 140 60 142 Q96 140 92 96 Z" fill="url(#cShade)"/><ellipse cx="44" cy="108" rx="7" ry="12" fill="#fff" opacity=".35" transform="rotate(12 44 108)"/>';
    var armUp = m === 'happy';
    s += armUp ? '<path d="M30 104 Q14 88 18 70" fill="none" stroke="' + L + '" stroke-width="9" stroke-linecap="round"/><path d="M30 104 Q14 88 18 70" fill="none" stroke="' + c.body + '" stroke-width="5" stroke-linecap="round"/><path d="M90 104 Q106 88 102 70" fill="none" stroke="' + L + '" stroke-width="9" stroke-linecap="round"/><path d="M90 104 Q106 88 102 70" fill="none" stroke="' + c.body + '" stroke-width="5" stroke-linecap="round"/>'
      : '<path d="M30 104 Q18 116 24 128" fill="none" stroke="' + L + '" stroke-width="9" stroke-linecap="round"/><path d="M30 104 Q18 116 24 128" fill="none" stroke="' + c.body + '" stroke-width="5" stroke-linecap="round"/><path d="M90 104 Q104 100 108 88" fill="none" stroke="' + L + '" stroke-width="9" stroke-linecap="round"/><path d="M90 104 Q104 100 108 88" fill="none" stroke="' + c.body + '" stroke-width="5" stroke-linecap="round"/>';
    // head
    s += '<ellipse cx="60" cy="58" rx="34" ry="31" fill="' + c.body + '" ' + W + '/><ellipse cx="60" cy="58" rx="34" ry="31" fill="url(#cShade)"/><ellipse cx="45" cy="38" rx="12" ry="6" fill="#fff" opacity=".5" transform="rotate(-22 45 38)"/>';
    if (c.ear === 'eyes') s += '<circle cx="44" cy="30" r="13" fill="' + c.body + '" ' + W + '/><circle cx="76" cy="30" r="13" fill="' + c.body + '" ' + W + '/>';
    if (c.patch) s += '<ellipse cx="46" cy="54" rx="9" ry="11" fill="' + c.patch + '" transform="rotate(-18 46 54)"/><ellipse cx="74" cy="54" rx="9" ry="11" fill="' + c.patch + '" transform="rotate(18 74 54)"/>';
    if (c.beak) s += '<ellipse cx="46" cy="54" rx="12" ry="12" fill="#fff" ' + W + '/><ellipse cx="74" cy="54" rx="12" ry="12" fill="#fff" ' + W + '/>';
    var ey = c.ear === 'eyes' ? 30 : 54, ex1 = c.ear === 'eyes' ? 44 : 46, ex2 = c.ear === 'eyes' ? 76 : 74, pupil = c.patch ? '#fff' : '#1f2937';
    if (m === 'happy') s += '<path d="M' + (ex1 - 6) + ' ' + (ey + 1) + ' q6 -8 12 0 M' + (ex2 - 6) + ' ' + (ey + 1) + ' q6 -8 12 0" stroke="' + (c.patch ? '#fff' : L) + '" stroke-width="3.5" fill="none" stroke-linecap="round"/>';
    else s += '<circle cx="' + ex1 + '" cy="' + ey + '" r="5.5" fill="' + pupil + '"/><circle cx="' + ex2 + '" cy="' + ey + '" r="5.5" fill="' + pupil + '"/><circle cx="' + (ex1 + 2) + '" cy="' + (ey - 2) + '" r="2" fill="' + (c.patch ? '#1f2937' : '#fff') + '"/><circle cx="' + (ex2 + 2) + '" cy="' + (ey - 2) + '" r="2" fill="' + (c.patch ? '#1f2937' : '#fff') + '"/>';
    if (m !== 'happy') s += '<g class="clid" style="transform:scaleY(0)"><ellipse cx="' + ex1 + '" cy="' + ey + '" rx="8" ry="7.5" fill="' + (c.patch ? c.patch : c.beak ? '#fff' : c.body) + '"/><ellipse cx="' + ex2 + '" cy="' + ey + '" rx="8" ry="7.5" fill="' + (c.patch ? c.patch : c.beak ? '#fff' : c.body) + '"/></g>';
    if (c.beak) s += '<path d="M54 64 L66 64 L60 74 Z" fill="#f59e0b" ' + W + '/>';
    else s += '<ellipse cx="60" cy="66" rx="5" ry="3.6" fill="' + L + '"/>';
    s += m === 'happy' ? '<path d="M48 74 Q60 88 72 74 Z" fill="#ef4444" stroke="' + L + '" stroke-width="2.5" stroke-linejoin="round"/>'
      : m === 'sad' ? '<path d="M50 82 Q60 74 70 82" fill="none" stroke="' + L + '" stroke-width="3" stroke-linecap="round"/><path d="M84 58 q4 7 0 10 q-4 -3 0 -10z" fill="#60a5fa"/>'
      : '<path d="M52 74 Q60 80 68 74" fill="none" stroke="' + L + '" stroke-width="3" stroke-linecap="round"/>';
    s += '<circle cx="36" cy="70" r="6" fill="' + c.cheek + '" opacity=".75"/><circle cx="84" cy="70" r="6" fill="' + c.cheek + '" opacity=".75"/>';
    if (c.whisk) s += '<path d="M24 66 L40 68 M24 74 L40 72 M96 66 L80 68 M96 74 L80 72" stroke="' + L + '" stroke-width="2" stroke-linecap="round"/>';
    return '<svg viewBox="0 0 120 156" width="' + Math.round(z * 0.77) + '" height="' + z + '" aria-hidden="true" shape-rendering="geometricPrecision"><defs><radialGradient id="cShade" cx="38%" cy="30%" r="78%"><stop offset="55%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#1e1b4b" stop-opacity=".28"/></radialGradient></defs>' + s + '</svg>';
  }

  function host(el, k, sayText) {
    var n = k % CRIT.length, bc = !window.__ITQAN_TEST ? buddyFor(k) : null; // shown also with reduced motion (it is a still picture then)
    var chr = bc ? h('div', { cls: 'chr lot' }, [buddyEl(bc, 112)]) : window.__ITQAN_TEST ? h('div', { cls: 'chr', html: critter(n, 'idle', 120) }) : h('div', { cls: 'chr lot' }); chr.setAttribute('data-k', n); if (bc) chr.setAttribute('data-b', bc);
    if (bc && BUD.fresh) setTimeout(function () { sfx('animal'); }, 250);
    var bub = h('div', { cls: 'bubble', style: 'border-color:' + CRIT[n].line }, [el]);
    if (sayText && /[A-Za-z]/.test(sayText) && audioFor(sayText, '')) bub.appendChild(h('button', { cls: 'spk', on: { click: function () { speak(sayText); } } }, ['🔊']));
    chr.addEventListener('click', function () { sfx('animal'); chr.classList.remove('hop'); void chr.offsetWidth; chr.classList.add('hop'); if (sayText && audioFor(sayText, '')) speak(sayText); });
    return h('div', { cls: 'host' }, [chr, bub]);
  }
  function hostReact(ok) { var c = document.querySelector('.host .chr'); if (!c) return; if (c.classList.contains('lot')) { c.classList.remove('yay', 'oops', 'hop'); void c.offsetWidth; c.classList.add(ok ? 'yay' : 'oops'); return; } c.innerHTML = critter(+c.getAttribute('data-k') || 0, ok ? 'happy' : 'sad', 120); c.classList.remove('yay', 'oops', 'hop'); void c.offsetWidth; c.classList.add(ok ? 'yay' : 'oops'); }

  // ---------- matching in two columns with lines, in sets of 3 to 5 words ----------
  function chunkWords(list) {
    var out = [], n = list.length; if (n < 3) return n ? [list] : [];
    var size = n % 5 === 0 || n % 5 >= 3 ? 5 : (n % 4 === 0 || n % 4 >= 3 ? 4 : 3);
    for (var k = 0; k < n; k += size) out.push(list.slice(k, k + size));
    var last = out[out.length - 1]; if (last.length < 3 && out.length > 1) { out.pop(); out[out.length - 1] = out[out.length - 1].concat(last); }
    return out;
  }
  var LINEC = ['#3b82f6', '#10b981', '#f97316', '#ec4899', '#8b5cf6', '#06b6d4', '#eab308'];

  var TIER = { 1: 'bronze', 2: 'silver', 3: 'gold' };
  function medal(label, tier, size) {
    var t = TIER[tier] || 'locked';
    return h('span', { cls: 'medal ' + t, style: size ? 'width:' + size + 'px;height:' + size + 'px;font-size:' + Math.round(size / 3) + 'px' : '' }, [label]);
  }
  function badgesRow() {
    S.badges = S.badges || {};
    var got = Object.keys(S.badges).length, row = h('div', { cls: 'medals' });
    D.passages.forEach(function (p, k) { row.appendChild(medal(String(k + 1), S.badges[p.id] || 0)); });
    D.checkpoints.forEach(function (c, k) { var b = h('span', { cls: 'medal ' + (S.badges[c.id] ? 'gold' : 'locked') }, ['🏆']); row.appendChild(b); });
    return h('div', { cls: 'card' }, [h('div', { cls: 'row', style: 'justify-content:space-between;align-items:center' }, [h('b', null, ['أوسمتي']), h('span', { cls: 'mut' }, [got + ' من ' + (D.passages.length + D.checkpoints.length)])]), row]);
  }


  // ---------- tap any word in the passage to see its Arabic meaning (like Duolingo) ----------
  var PHR = (function () {
    var seen = {}, out = [];
    D.passages.forEach(function (p) { (p.glosses || []).forEach(function (g) {
      g.en.split(' / ').forEach(function (e) {
        e = e.trim().toLowerCase();
        if (e.indexOf(' ') < 0 || /[,.]/.test(e) || seen[e]) return;
        seen[e] = 1; out.push({ w: e.replace(/[’]/g, "'").split(/\s+/), ar: g.ar, en: e });
      });
    }); });
    return out.sort(function (a, b) { return b.w.length - a.w.length; });
  })();
  function hintOf(t) { return (D.hints || {})[t.toLowerCase().replace(/’/g, "'")] || ''; }
  function tw(text, newWords) {
    var set = {}; (newWords || []).forEach(function (w) { set[w] = 1; });
    if (set.be) { set.am = set.is = set.are = 1; }
    var re = /[A-Za-z]+(?:-[A-Za-z]+)*(?:['’][A-Za-z]+)?/g, m, toks = [];
    while ((m = re.exec(text))) toks.push({ s: m.index, e: m.index + m[0].length, w: m[0] });
    function same(t, pw) { t = t.toLowerCase().replace(/’/g, "'"); return t === pw || (t.indexOf(pw) === 0 && t.length - pw.length <= 2); }
    var html = '', pos = 0, i = 0;
    while (i < toks.length) {
      var t = toks[i], n = 1, ar = '', en = t.w;
      for (var k = 0; k < PHR.length; k++) {
        var P = PHR[k], ok = i + P.w.length <= toks.length;
        for (var j = 0; ok && j < P.w.length; j++) ok = same(toks[i + j].w, P.w[j]);
        if (ok && P.w.length > 1) { n = P.w.length; ar = P.ar; en = text.slice(t.s, toks[i + n - 1].e); break; }
      }
      if (!ar) ar = hintOf(t.w);
      var end = toks[i + n - 1].e;
      html += esc(text.slice(pos, t.s));
      var b = t.w.toLowerCase().split(/['’]/)[0], base = b.replace(/(es|s)$/, '');
      var isNew = set[b] || set[base] || (b === 'children' && set.child);
      html += ar ? '<span class="tw' + (isNew ? ' k' : '') + '" data-en="' + esc(en).replace(/"/g, '&quot;') + '" data-ar="' + esc(ar).replace(/"/g, '&quot;') + '">' + esc(text.slice(t.s, end)) + '</span>' : esc(text.slice(t.s, end));
      pos = end; i += n;
    }
    return html + esc(text.slice(pos));
  }
  var TIP = null, tipTimer = 0, tipOn = null;
  function hideTip() { if (TIP) TIP.style.display = 'none'; if (tipOn) tipOn.classList.remove('on'); tipOn = null; }
  document.addEventListener('click', function (ev) {
    var el = ev.target && ev.target.closest ? ev.target.closest('.tw') : null;
    if (!el) { hideTip(); return; }
    ev.stopPropagation(); ev.preventDefault();
    if (tipOn === el) { hideTip(); return; }
    hideTip();
    if (!TIP) { TIP = document.createElement('div'); TIP.className = 'tip'; document.body.appendChild(TIP); }
    TIP.innerHTML = '<div class="tip-en">' + esc(el.getAttribute('data-en')) + '</div><div class="tip-ar" dir="rtl">' + esc(el.getAttribute('data-ar')) + '</div>';
    TIP.style.display = 'block';
    var r = el.getBoundingClientRect(), sx = window.pageXOffset || 0, sy = window.pageYOffset || 0;
    var w = TIP.offsetWidth || 160, left = Math.max(8, Math.min(r.left + sx + r.width / 2 - w / 2, (document.documentElement.clientWidth || 360) - w - 8));
    TIP.style.left = left + 'px'; TIP.style.top = (r.bottom + sy + 8) + 'px';
    el.classList.add('on'); tipOn = el;
    clearTimeout(tipTimer); tipTimer = setTimeout(hideTip, 5000);
  }, true);

  // ---------- the passage lines a question asks about, shown above it ----------
  var STOPW = { a: 1, an: 1, the: 1, i: 1, m: 1, s: 1, is: 1, and: 1, to: 1, at: 1, of: 1 };
  function toks(t) { return clean(t).toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(function (w) { return w && !STOPW[w]; }); }
  function ctxLines(lines, q, options, answer) {
    var want = toks(q).concat(toks(options[answer] || ''), toks(options[answer] || ''));
    var scored = lines.map(function (l, k) {
      var lw = toks(l.t).concat(toks(l.s)), sc = 0;
      want.forEach(function (w) { if (lw.indexOf(w) >= 0) sc++; });
      return { k: k, sc: sc };
    }).filter(function (x) { return x.sc > 0; }).sort(function (a, b) { return b.sc - a.sc || a.k - b.k; }).slice(0, 2);
    var ks = [];
    scored.forEach(function (x) { if (toks(lines[x.k].t).length <= 2 && x.k > 0 && ks.indexOf(x.k - 1) < 0) ks.push(x.k - 1); if (ks.indexOf(x.k) < 0) ks.push(x.k); }); // a short answer line comes with the line before it
    return ks.sort(function (a, b) { return a - b; }).slice(0, 3).map(function (k) { return lines[k]; });
  }
  function ctxBox(sc) {
    var all = sc.ctxAll || [], pick = sc.ctx && sc.ctx.length ? sc.ctx : all;
    var box = h('div', { cls: 'ctx' });
    function row(l) { return h('button', { cls: 'cline', on: { click: function () { speak(l.t, 0, l.s); } } }, [h('b', null, [l.s + ': ']), h('span', { cls: 'en', html: tw(l.t) })]); }
    var list = h('div'); pick.forEach(function (l) { list.appendChild(row(l)); });
    box.appendChild(h('div', { cls: 'ctxh' }, ['📖 من القطعة']));
    box.appendChild(list);
    if (all.length > pick.length) {
      var open = false, t = h('button', { cls: 'ctxt', on: { click: function () { open = !open; list.innerHTML = ''; (open ? all : pick).forEach(function (l) { list.appendChild(row(l)); }); t.textContent = open ? 'اعرض السطور المطلوبة فقط' : 'اعرض القطعة كاملة'; } } }, ['اعرض القطعة كاملة']);
      box.appendChild(t);
    }
    return box;
  }


  var PRAISE = ['أحسنت!', 'عمل رائع!', 'ممتاز!', 'برافو عليك!', 'جواب صحيح!', 'كفو!', 'عاشت إيدك!', 'تمام التمام!', 'شاطر!', 'واصل التألق!'];
  function praise() { return PRAISE[Math.floor(Math.random() * PRAISE.length)] + ' ✔'; }
  var KIND = ['قريب! الجواب الصحيح:', 'ولا يهمك، تتعلمها هسه:', 'محاولة حلوة. الجواب الصحيح:', 'كلنا نغلط ونتعلم. الجواب الصحيح:'], kindN = 0;
  function kindTry() { return KIND[kindN++ % KIND.length]; } // encouraging, never blaming
  function meaningOf(sc) { // after a right answer on a word, show what it means
    var w = sc.word || (sc.words && sc.words.length === 1 ? sc.words[0] : '');
    if (!w) return '';
    var m = D.lexicon[String(w).toLowerCase()] || hintOf(String(w));
    return m ? 'تعني: ' + w + ' = ' + m : '';
  }

  // ---------- generic runner (lesson, review, placement) ----------
  var B3D = ['x_c3_teacher', 'x_c3_student', 'x_c3_guide', 'x_c3_doctor', 'x_c3_girl_headphones']; // no bearded men (Max 17:16)
  var BANI = ['x_lion', 'x_monkey', 'x_owl', 'x_bunny', 'x_panda', 'x_penguin', 'x_turtle', 'x_zebra', 'x_bear', 'x_elephant', 'x_fox', 'x_giraffe', 'x_cat'];
  var BUD = null, B3N = 0;
  var BPEO = ['x_boy', 'x_girl', 'x_teacher_m', 'x_teacher_f', 'x_doctor', 'x_nurse', 'x_chef', 'x_engineer', 'x_police', 'x_pilot', 'x_astronaut', 'x_farmer'];
  var BANIQ = BANI.filter(function (c) { return c !== 'x_bear'; }); // never the bear beside a question
  var YANI = ['y_tiger_cub', 'y_lion_cub', 'y_baby_panda', 'y_baby_rabbit', 'y_fennec_fox', 'y_baby_elephant', 'y_baby_penguin', 'y_baby_koala', 'y_red_panda', 'y_a_lion', 'y_a_monkey', 'y_a_owl', 'y_a_bunny', 'y_a_panda', 'y_a_penguin', 'y_a_turtle', 'y_a_zebra', 'y_a_bear', 'y_a_elephant']; // 19 3D animals
  var YPEO = ['y_avatar_wave', 'y_avatar_formal', 'y_avatar_casual', 'y_chef', 'y_astronaut', 'y_doctor', 'y_architect', 'y_photographer']; // 8 3D people
  var YTEACH = 'y_avatar_wave'; // the teacher
  function buddyMix(an, pe, last) { // mostly animals: animal, animal, person, animal, animal, person ...
    var A = shuffle(an), P = shuffle(pe), out = [];
    while (A.length || P.length) { if (A.length) out.push(A.shift()); if (A.length) out.push(A.shift()); if (P.length) out.push(P.shift()); }
    if (out.length > 1 && out[0] === last) out.push(out.shift());
    return out;
  }
  function buddyStart() { // Max 24 Dec 15:30: a 3D character opens the lesson, then a new figure with EVERY question, one at a time, no repeats until all 25 are used
    var L = window.ITQAN_LOTTIE, ok = function (c) { return !!((window.ITQAN_C3IMG && window.ITQAN_C3IMG[c]) || (L && L.A && L.A[c])); };
    var ya = YANI.filter(ok), yp = YPEO.filter(ok), c3 = B3D.filter(ok);
    if (!ya.length) { ya = BANIQ.filter(ok); yp = c3; }
    var first = S.buddy && ok(S.buddy) ? S.buddy : ya.length ? ya[(B3N++) % ya.length] : null;
    BUD = { an: ya.filter(function (c) { return c !== first; }), pe: yp, list: first ? [first] : [], k: 0, seen: {}, n: 0 }; // 19 animals and 8 people, 2 animals then 1 person
    BUD.list = BUD.list.concat(buddyMix(BUD.an, BUD.pe, first));
  }
  function buddyFor(i) { // the figure for question screen i: the next one in the list for every new question
    if (!BUD || !BUD.list.length) return null;
    if (!BUD.seen[i]) { BUD.seen[i] = 1; BUD.n++; if (BUD.n > 1) { BUD.k++; if (BUD.k >= BUD.list.length) BUD.list = BUD.list.concat(buddyMix(BUD.an.concat(BUD.list[0] && BUD.an.indexOf(BUD.list[0]) < 0 && BUD.pe.indexOf(BUD.list[0]) < 0 ? [BUD.list[0]] : []), BUD.pe, BUD.list[BUD.list.length - 1])); BUD.fresh = true; } else BUD.fresh = true; }
    return BUD.list[BUD.k];
  }
  function figEl(size, mood) { // one of Max's animated figures in the given size; the drawn animal only inside tests
    if (window.__ITQAN_TEST) return h('span', { html: critter(0, mood || 'happy', size) });
    var code = (BUD && BUD.list && BUD.list[BUD.k]) || YANI[Math.floor(Math.random() * YANI.length)];
    return buddyEl(code, size);
  }
  function buddyEl(code, size, loop) { // whole-body Lottie in a fixed square, never cropped; empty if animation is off
    var sp = h('span', { cls: 'bud' + (BUD && BUD.fresh ? ' bnew' : ''), style: 'width:' + size + 'px;height:' + size + 'px' });
    var ci = null; if (code && window.ITQAN_C3IMG && window.ITQAN_C3IMG[code]) { ci = document.createElement('img'); ci.className = 'b3a'; ci.alt = ''; ci.src = window.ITQAN_C3IMG[code]; sp.appendChild(ci); if (BANI.indexOf(code) < 0) return sp; }
    if (code) { var tries = 0, go = function () { if (!(window.lottie && window.ITQAN_LOTTIE) && tries++ < 300) { setTimeout(go, 100); return; } if (!document.body || !document.body.contains(sp)) return; var bx = lottieFx(BANI.indexOf(code) >= 0 ? 'animal' : 'people', { code: code, into: sp, size: size, loop: loop !== false, ms: 180000 }); if (bx && ci && ci.parentNode) ci.parentNode.removeChild(ci); }; setTimeout(go, 40); }
    return sp;
  }
  function runner(cfg) {
    delete DECK.trans; buddyStart();
    var t0 = Date.now(), screens = cfg.screens, i = 0, hearts = cfg.hearts || 0, right = 0, graded = 0, wrongWords = [], combo = 0, best = 0;
    function bar() {
      return h('div', { cls: 'hdr' }, [
        h('button', { cls: 'x', on: { click: function (ev) { var b = ev.currentTarget; if (b.getAttribute('data-sure')) { stopAll(); cfg.quit(); } else { b.setAttribute('data-sure', '1'); b.textContent = '✕ اضغط مرة ثانية للخروج'; b.style.fontSize = '14px'; } } } }, ['✕']),
        h('div', { cls: 'progw' }, [combo >= 2 ? h('div', { cls: 'inrow' }, [combo + ' على التوالي 🔥']) : null, h('div', { cls: 'prog' }, [h('i', { style: 'width:' + Math.round(100 * i / screens.length) + '%' })])]),
        combo >= 2 ? h('div', { cls: 'combo', style: 'font-size:' + Math.min(16 + combo * 2, 30) + 'px' }, ['🔥', h('small', null, [String(combo)])]) : null,
        hearts ? h('div', { cls: 'hearts' }, ['❤ ' + hearts]) : null,
        voiceBtns(), muteBtn()
      ]);
    }
    function next() { i++; if (i < screens.length) sfx('swoosh'); if (i >= screens.length) { cfg.finish({ right: right, graded: graded, wrong: wrongWords, best: best, secs: Math.round((Date.now() - t0) / 1000) }); return; } show(); }
    function result(ok, sc, correctText) {
      if (sc.graded !== false) { S.ans = S.ans || { r: 0, t: 0 }; S.ans.t++; if (ok) S.ans.r++; }
      if (sc.graded !== false) { graded++; if (ok) right++; else { if (hearts) hearts--; (sc.words || []).forEach(function (w) { wrongWords.push(w); }); } }
      if (sc.graded !== false || sc.retry) { (sc.words || []).concat(sc.word ? [sc.word] : []).forEach(function (w) { memWord(w, ok); }); }
      if (sc.kind === 'mc') {
        var key = (sc.q || '') + '|' + (sc.listenQ || '') + '|' + (sc.picQ || '') + '|' + sc.options.join('/');
        S.mis = (S.mis || []).filter(function (m) { return m.key !== key; });
        if (!ok && (cfg.retry || sc.misKey)) { var keep = { key: key }; ['q', 'qar', 'qEn', 'options', 'answer', 'rule', 'intro', 'listenQ', 'picQ', 'picOpts', 'sayWord', 'words', 'word', 'optAr'].forEach(function (f2) { if (sc[f2] !== undefined) keep[f2] = sc[f2]; }); S.mis.unshift(keep); S.mis = S.mis.slice(0, 40); }
        save();
      }
      if (!ok && cfg.retry && !sc.retry && !sc.fix) repairAfter(sc);
      if (sc.word && cfg.onWord) cfg.onWord(sc.word, ok);
      if (cfg.onResult) cfg.onResult(sc, ok);
      hostReact(ok);
      if (sc.graded !== false) { if (ok) { combo++; if (combo > best) best = combo; questTick('right'); questTick('best', combo); } else combo = 0; }
      var hb = app.querySelector('.hdr'); if (hb) { var nb = bar(); hb.parentNode.replaceChild(nb, hb); if (ok && combo >= 2) { var cf = nb.querySelector('.combo'); if (cf) cf.classList.add('grow'); } }
      var streakMsg = ok && (combo === 3 || combo === 5 || combo === 10 || (combo > 10 && combo % 5 === 0)) ? h('div', { cls: 'combomsg' }, ['🔥 ' + combo + ' أجوبة صح ورا بعض!']) : null;
      var f = h('div', { cls: 'feed ' + (ok ? 'ok' : 'bad') }, [
        h('div', { cls: 'feedrow' }, [(BUD && BUD.list.length && !window.__ITQAN_TEST) ? h('span', { cls: 'fchr lot' + (ok ? ' yay' : ' oops') }, [buddyEl(BUD.list[BUD.k], 72)]) : h('span', { cls: 'fchr', html: critter(i, ok ? 'happy' : 'sad', 70) }), h('div', null, [h('b', null, [ok ? praise() : kindTry()]), ok ? (meaningOf(sc) ? h('div', { cls: 'fmean' }, [meaningOf(sc)]) : null) : en(correctText), (!ok && !sc.rule && meaningOf(sc)) ? h('div', { cls: 'fmean' }, [meaningOf(sc)]) : null, sc.rule ? h('div', { cls: 'frule' }, [h('span', { cls: 'ar' }, ['📘 ' + sc.rule.ar + ' ']), h('span', { cls: 'en' }, [sc.rule.en])]) : null, (!ok && cfg.retry && !sc.retry && sc.kind === 'mc') ? h('div', { cls: 'fagain ar' }, ['🔁 هذا السؤال يرجعلك بآخر الدرس']) : null, ok ? streakMsg : null])]),
        h('button', { cls: 'btn wide', style: 'margin:10px 0 0;width:100%;background:' + (ok ? 'var(--ok)' : 'var(--bad)'), on: { click: function () { if (hearts === 0 && cfg.hearts) { if ((S.refill || 0) > 0) { S.refill--; save(); hearts = cfg.hearts; sfx('reward'); fx3('reward'); var hb2 = app.querySelector('.hdr'); if (hb2) hb2.parentNode.replaceChild(bar(), hb2); toast('❤️ استعملت تعبئة قلوب من المتجر'); next(); return; } cfg.outOfHearts(); return; } next(); } } }, ['متابعة'])
      ]);
      if (ok) f.appendChild(h('i', { cls: 'shine' }));
      app.appendChild(f); f.scrollIntoView({ behavior: 'smooth', block: 'end' });
      if (streakMsg) { sfx('streak'); fx3('streak'); } else if (ok && sc.graded !== false && right > 0 && right % 3 === 0) { stopAll(); playTuneNext(); } else sfx(ok ? 'ok' : 'bad');
      if (ok) { var rc = f.getBoundingClientRect ? f.getBoundingClientRect() : null; var at0 = rc && rc.width ? { x: rc.left + rc.width / 2, y: rc.top + 20 } : null; celebrate(false, at0); if (streakMsg) lottieFx('streak', { at: at0 ? { x: at0.x, y: at0.y - 55 } : null, size: 110 }); } // Max: no second character on a right answer, only the companion reacts
      else if (!calm()) { var rb = f.getBoundingClientRect ? f.getBoundingClientRect() : null; lottieFx('oops', { at: rb && rb.width ? { x: rb.left + 46, y: rb.top - 30 } : null, size: 76 }); } else if (!calm()) f.classList.add('shake');
    }
    function repairAfter(sc) { // the wrong item comes back split up: 1 or 2 missed words at a time, spaced among the next tasks
      var at = i + 3;
      if (sc.kind === 'mc') { var again = {}; for (var kk in sc) again[kk] = sc[kk]; again.retry = true; again._shuf = false; again.step = '🔁 ' + (sc.step || '') + ' · مرة ثانية'; screens.splice(Math.min(at, screens.length), 0, again); return; }
      var miss = (sc._miss && sc._miss.length ? sc._miss : (sc.words || [])).map(function (w) { return String(w).toLowerCase(); }).filter(function (w, k, A) { return A.indexOf(w) === k && D.lexicon[w]; }).slice(0, 4);
      var got = (sc.words || []).map(function (w) { return String(w).toLowerCase(); }).filter(function (w) { return D.lexicon[w] && miss.indexOf(w) < 0; });
      if (!got.length) got = knownWords().filter(function (w) { return miss.indexOf(w) < 0 && D.lexicon[w]; });
      for (var c = 0; c < miss.length; c += 2) {
        var part = miss.slice(c, c + 2), fx;
        if (part.length === 1) { fx = meaningItem(part[0]); fx.step = '🩹 نصلّح الغلط · كلمة ' + part[0]; fx.intro = 'هذي الكلمة غلطت بيها. اسمعها واختر معناها'; }
        else { var ws = part.concat(shuffle(got).slice(0, 1)); fx = { kind: 'pairs', step: '🩹 نصلّح الغلط · ' + part.join(' و '), intro: 'كلمتين غلطت بيهن، ويّا كلمة تعرفها. صِل كل كلمة بمعناها', pairs: ws.map(function (w) { return { en: w, ar: D.lexicon[w] }; }), words: ws }; }
        fx.fix = true; fx.retry = true; fx.graded = false;
        screens.splice(Math.min(at + c, screens.length), 0, fx);
      }
    }
    var lastSec = null;
    function secOf(sc) { var st = sc.step || ''; var m = /^([1-8A-F])\./.exec(st); return m ? m[1] : (st.split(' · ')[0] || ''); }
    function stageBanner(sc) {
      var name = (sc.step || '').split(' · ')[0]; if (!name || window.__ITQAN_TEST) return;
      var b = h('div', { cls: 'stagebn' }, [h('span', { cls: 'sbic' }, [i === 0 ? '🚀' : '⭐']), h('b', null, [i === 0 ? (cfg.openTitle || 'يلا نبدأ!') + ' · ' + name : name])]);
      document.body.appendChild(b); lottieFx('trans', { into: b, size: 44, ms: 1300 });  sfx(i === 0 ? 'reward' : 'step'); if (!fx3('trans', { x: (window.innerWidth || 400) / 2, y: 90 })) party('spark', { x: (window.innerWidth || 400) / 2, y: 90 });
      setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 1300);
    }
    function show() {
      var sc = screens[i], body = [bar()];
      var sec = secOf(sc); if (sec !== lastSec && !sc.fix && !sc.retry) { lastSec = sec; setTimeout(function () { stageBanner(sc); }, 30); }
      var th = 'th' + ((/^([1-8A-F])\./.exec(sc.step || '') || [0, 'x'])[1]);
      if (sc.step) body.push(h('div', { cls: 'step ' + th }, [sc.step]));
      var card = h('div', { cls: 'card ' + th });
      body.push(card);
      if (sc.kind === 'info') {
        sc.build(card);
        body.push(h('button', { cls: 'btn wide', on: { click: next } }, [sc.btn || 'متابعة']));
        render(body); if (sc.onShow) sc.onShow(); return;
      }
      if (sc.kind === 'mc') {
        if (sc.intro) card.appendChild(ar(sc.intro));
        if (sc.ctxAll) card.appendChild(ctxBox(sc));
        var qbox = h('div', { cls: 'q' });
        if (sc.picQ) qbox.appendChild(h('div', { cls: 'bigpic' }, [sc.picQ]));
        if (sc.listenQ) qbox.appendChild(h('div', { cls: 'center' }, [h('button', { cls: 'btn lsn', on: { click: function () { speak(sc.listenQ, 0.8); } } }, ['🔊 استمع'])]));
        if (sc.qar) qbox.appendChild(h('div', { cls: 'ar qar' }, [h('span', { cls: 'qar-l' }, ['المعنى']), sc.qar]));
        if (sc.qEn) { qbox.appendChild(h('div', { cls: 'en', style: 'font-size:24px;font-weight:700' }, [h('span', { html: tw(sc.q) }), ' ', h('button', { cls: 'spk', on: { click: function () { speak(sc.q); } } }, ['🔊'])])); }
        else if (sc.q) { qParts(sc.q, sc.words).forEach(function (e) { qbox.appendChild(e); }); if (!/[\u0600-\u06FF]/.test(sc.q)) { var qp = linePics(sc.q.replace(/_+/g, ' '), 2); if (qp) qbox.appendChild(qp); } }
        card.appendChild(host(qbox, i, sc.listenQ || sc.picQ ? '' : sc.qEn ? sc.q : (/[\u0600-\u06FF]/.test(sc.q) ? '' : sc.q)));
        var opts = h('div', { cls: 'opts' + (sc.picOpts ? ' picgrid' : '') }), answered = false;
        if (!sc._shuf) { var ord = shuffle(sc.options.map(function (o2, k2) { return k2; })), ans0 = sc.answer; sc.options = ord.map(function (k2) { return sc.options[k2]; }); sc.answer = ord.indexOf(ans0); sc._shuf = true; } // Max: the right answer must not sit in the same place every time
        sc.options.forEach(function (o, j) {
          var b = h('button', { cls: 'opt c' + (j % 4) + (sc.picOpts ? ' picopt' : ''), style: sc.optAr ? 'direction:rtl;text-align:right;font-family:Tajawal,sans-serif' : '', on: { click: function () {
            if (answered) return; answered = true;
            b.classList.add(j === sc.answer ? 'ok' : 'bad');
            if (j !== sc.answer) opts.children[sc.answer].classList.add('ok');
            if (sc.groupHint) card.appendChild(h('div', { cls: 'ar ghint' }, ['الكلمات الثانية من مجموعة ' + sc.groupHint]));
            if (sc.sayWord) speak(sc.sayWord); else if (!sc.optAr) speak(sc.options[sc.answer]);
            result(j === sc.answer, sc, sc.options[sc.answer]);
          } } }, [o]);
          opts.appendChild(b);
        });
        if (window.__ITQAN_TEST) opts.setAttribute('data-a', String(sc.answer));
        card.appendChild(opts); render(body);
        if (sc.speakQ) speak(sc.q);
        if (sc.listenQ) setTimeout(function () { speak(sc.listenQ, 0.8); }, 300);
        return;
      }
      if (sc.kind === 'sort') {
        card.appendChild(host(ar('حط كل كلمة بمجموعتها: اضغط الكلمة، وبعدها اضغط المجموعة'), i));
        var picked = null, place = {}, checked = false, all = shuffle(sc.words.slice());
        var bins = h('div', { cls: 'bins' }), pool = h('div', { cls: 'sortpool' });
        var binEls = sc.groups.map(function (g, gi) {
          var list = h('div', { cls: 'binlist' });
          var bin = h('button', { cls: 'bin b' + gi, on: { click: function () { if (!picked || checked) return; place[picked.w] = gi; list.appendChild(picked.el); picked.el.classList.remove('sel'); picked = null; sfx('next'); chk.disabled = Object.keys(place).length < all.length; } } }, [h('div', { cls: 'binh' }, [h('span', { cls: 'binic' }, [g.ic]), ar(g.ar)]), list]);
          bins.appendChild(bin); return bin;
        });
        all.forEach(function (w) {
          var el = h('button', { cls: 'chip en', 'data-w': w, on: { click: function (ev) { ev.stopPropagation(); if (checked) return; speak(w); if (picked) picked.el.classList.remove('sel'); picked = { w: w, el: el }; el.classList.add('sel'); } } }, [pic(w) ? pic(w) + ' ' : '', w]);
          pool.appendChild(el);
        });
        card.appendChild(bins); card.appendChild(pool);
        if (window.__ITQAN_TEST) card.setAttribute('data-sort', JSON.stringify(sc.groups.map(function (g) { return g.w; })));
        var chk = h('button', { cls: 'btn wide', on: { click: function () {
          chk.disabled = true; var ok = true;
          sc.groups.forEach(function (g, gi) { g.w.forEach(function (w) { if (place[w] !== gi) ok = false; }); });
          checked = true; [].forEach.call(card.querySelectorAll('.chip'), function (c) { var w = c.getAttribute('data-w'), gi = -1; sc.groups.forEach(function (g, k) { if (g.w.indexOf(w) >= 0) gi = k; }); c.classList.add(place[w] === gi ? 'good' : 'wrong'); });
          if (ok) setTimeout(function () { sfx('bell'); }, 200);
          result(ok, sc, sc.groups.map(function (g) { return g.ar + ': ' + g.w.join(', '); }).join('   '));
        } } }, ['تحقّق']);
        chk.disabled = true; body.push(chk); render(body); return;
      }
      if (sc.kind === 'memory') {
        card.appendChild(host(ar('اقلب بطاقتين: لاقِ كل صورة وكلمتها'), i));
        var deck = shuffle(sc.words.map(function (w, k) { return { k: k, t: 'p', w: w }; }).concat(sc.words.map(function (w, k) { return { k: k, t: 'w', w: w }; })));
        var mg = h('div', { cls: 'memgrid' }), up = [], found = 0, lock = false, tries = 0;
        deck.forEach(function (c) {
          var face = h('div', { cls: 'mface' }, [c.t === 'p' ? h('span', { cls: 'mpic' }, [pic(c.w)]) : h('span', { cls: 'en mword' }, [c.w])]);
          var b = h('button', { cls: 'mcard mc' + (c.k % 3), 'data-k': String(c.k), on: { click: function () {
            if (lock || b.classList.contains('up') || b.classList.contains('got')) return;
            b.classList.add('up'); sfx('flip'); speak(c.w); up.push(b);
            if (up.length < 2) return;
            tries++; lock = true; var b1 = up[0], b2 = up[1]; up = [];
            if (b1.getAttribute('data-k') === b2.getAttribute('data-k')) { setTimeout(function () { b1.classList.add('got'); b2.classList.add('got'); sfx('match'); found++; lock = false; if (found === sc.words.length) result(true, sc, sc.words.join(' · ')); }, 350); }
            else setTimeout(function () { b1.classList.remove('up'); b2.classList.remove('up'); lock = false; }, 850);
          } } }, [h('div', { cls: 'mback' }, ['🐼']), face]);
          mg.appendChild(b);
        });
        card.appendChild(mg); render(body); return;
      }
      if (sc.kind === 'pop') {
        card.appendChild(host(ar('اسمع الكلمة وفرقع البالون اللي بيه الكلمة'), i));
        var ri = 0, misses = 0, sky = h('div', { cls: 'sky' }), lsnb = h('button', { cls: 'btn lsn', on: { click: function () { speak(sc.rounds[ri].w, 0.8); } } }, ['🔊 استمع']);
        var dots = h('div', { cls: 'popdots' });
        function round() {
          var keepLast = sky.__last; sky.innerHTML = ''; sky.__last = keepLast; dots.textContent = sc.rounds.map(function (r, k) { return k < ri ? '🎈' : '⚪'; }).join(' ');
          var R = sc.rounds[ri], prevAt = sky.__last == null ? -1 : sky.__last;
          for (var tr = 0; tr < 8; tr++) { R.opts = shuffle(R.opts); if (R.opts.indexOf(R.w) !== prevAt) break; }
          sky.__last = R.opts.indexOf(R.w);
          if (window.__ITQAN_TEST) sky.setAttribute('data-a', String(R.opts.indexOf(R.w)));
          R.opts.forEach(function (w, j) {
            var bl = h('button', { cls: 'balloon bl' + ((j + ri) % 5), style: 'animation-delay:-' + (j * 0.7).toFixed(1) + 's', on: { click: function () {
              if (bl.classList.contains('popped')) return;
              if (w === R.w) { bl.classList.add('popped'); sfx('pop'); speak(w); setTimeout(function () { ri++; if (ri < sc.rounds.length) { round(); setTimeout(function () { speak(sc.rounds[ri].w, 0.8); }, 350); } else { dots.textContent = sc.rounds.map(function () { return '🎈'; }).join(' '); result(misses === 0, sc, sc.rounds.map(function (r) { return r.w; }).join(' · ')); } }, 450); }
              else { misses++; bl.classList.remove('wob'); void bl.offsetWidth; bl.classList.add('wob'); sfx('bad'); }
            } } }, [h('span', { cls: 'en' }, [w]), h('i', { cls: 'str' })]);
            sky.appendChild(bl);
          });
        }
        card.appendChild(h('div', { cls: 'center' }, [lsnb])); card.appendChild(dots); card.appendChild(sky);
        round(); render(body); setTimeout(function () { speak(sc.rounds[0].w, 0.8); }, 300); return;
      }
      if (sc.kind === 'pairs') {
        card.appendChild(host(ar(sc.intro || 'صِل الكلمة بمعناها'), i));
        var L = shuffle(sc.pairs.map(function (p, k) { return { t: p.en, k: k, side: 'en' }; }));
        var R2 = shuffle(sc.pairs.map(function (p, k) { return { t: p.ar, k: k, side: 'ar' }; }));
        var grid = h('div', { cls: 'pairs', style: 'margin-top:10px' }), sel = null, left = sc.pairs.length, mistakes = 0;
        for (var r = 0; r < L.length; r++) {
          [L[r], R2[r]].forEach(function (cell, side) {
            var b = h('button', { cls: 'pair pc' + ((r * 2 + side) % 6) + (cell.side === 'en' ? ' en-t' : ''), style: cell.side === 'en' ? 'direction:ltr;font-family:Andika,sans-serif;font-size:17px' : '' , on: { click: function () {
              if (b.classList.contains('gone') || b.classList.contains('match')) return;
              if (cell.side === 'en') { speak(cell.t); b.classList.remove('talk'); void b.offsetWidth; b.classList.add('talk'); }
              if (!sel) { sel = { b: b, c: cell }; b.classList.add('sel'); return; }
              if (sel.c.side === cell.side) { sel.b.classList.remove('sel'); sel = { b: b, c: cell }; b.classList.add('sel'); return; }
              if (sel.c.k === cell.k) { var mb = sel.b; mb.classList.add('match'); b.classList.add('match'); setTimeout(function () { mb.classList.add('gone'); }, 450); (function (bb) { setTimeout(function () { bb.classList.add('gone'); }, 450); })(b); sfx('next'); sel = null; left--; if (left === 0) { var ok = mistakes === 0; if (ok) setTimeout(function () { sfx('bell'); }, 250); result(ok, sc, sc.pairs.map(function (p) { return p.en + ' = ' + p.ar; }).join('   ')); } }
              else { mistakes++; sc._miss = (sc._miss || []).concat([sel.c.side === 'en' ? sel.c.t : cell.t].filter(function (x) { return /[A-Za-z]/.test(x); })); b.classList.add('bad'); var sb = sel.b; setTimeout(function () { b.classList.remove('bad'); sb.classList.remove('sel'); }, 400); sel = null; }
            } } }, [cell.t]);
            grid.appendChild(b);
          });
        }
        card.appendChild(grid); render(body); return;
      }
      if (sc.kind === 'lines') {
        card.appendChild(host(ar(sc.intro || 'صِل كل كلمة إنجليزية بمعناها: اضغط الكلمة ثم معناها'), i));
        var Lw = shuffle(sc.pairs.map(function (p, k) { return { t: p.en, k: k }; })), Rw = shuffle(sc.pairs.map(function (p, k) { return { t: p.ar, k: k }; }));
        var wrap = h('div', { cls: 'lines' }), colL = h('div', { cls: 'lcol' }), colR = h('div', { cls: 'rcol' });
        var svgNS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(svgNS, 'svg'); svg.setAttribute('class', 'lsvg');
        var link = {}, pick = null, used = 0, done = false, lb = [], rb = [];
        function draw() {
          while (svg.firstChild) svg.removeChild(svg.firstChild);
          var wr = wrap.getBoundingClientRect();
          Object.keys(link).forEach(function (li) {
            var a1 = lb[li].getBoundingClientRect(), b1 = rb[link[li]].getBoundingClientRect();
            var ln = document.createElementNS(svgNS, 'line');
            ln.setAttribute('x1', a1.right - wr.left); ln.setAttribute('y1', a1.top + a1.height / 2 - wr.top);
            ln.setAttribute('x2', b1.left - wr.left); ln.setAttribute('y2', b1.top + b1.height / 2 - wr.top);
            var col = done ? (Lw[li].k === Rw[link[li]].k ? '#16a34a' : '#dc2626') : LINEC[li % LINEC.length];
            ln.setAttribute('stroke', col); ln.setAttribute('stroke-width', '4'); ln.setAttribute('stroke-linecap', 'round');
            svg.appendChild(ln);
          });
        }
        function refresh() {
          lb.forEach(function (b, li) { var on = link[li] !== undefined; b.style.background = on ? LINEC[li % LINEC.length] : ''; b.style.color = on ? '#fff' : ''; b.classList.toggle('sel', pick === li); });
          rb.forEach(function (b, ri) { var li = Object.keys(link).filter(function (x) { return link[x] === ri; })[0]; b.style.background = li !== undefined ? LINEC[li % LINEC.length] : ''; b.style.color = li !== undefined ? '#fff' : ''; });
          draw(); chk.disabled = Object.keys(link).length < sc.pairs.length;
        }
        Lw.forEach(function (c, li) {
          var b = h('button', { cls: 'lw en-t pc' + (li % 6), on: { click: function () { if (done) return; speak(c.t); if (link[li] !== undefined) delete link[li]; pick = li; refresh(); } } }, [c.t]);
          lb.push(b); colL.appendChild(b);
        });
        Rw.forEach(function (c, ri) {
          var b = h('button', { cls: 'lw ar-t', on: { click: function () {
            if (done) return;
            Object.keys(link).forEach(function (x) { if (link[x] === ri) delete link[x]; });
            if (pick !== null) { link[pick] = ri; pick = null; sfx('next'); }
            refresh();
          } } }, [c.t]);
          rb.push(b); colR.appendChild(b);
        });
        wrap.appendChild(colL); wrap.appendChild(svg); wrap.appendChild(colR);
        card.appendChild(wrap);
        var chk = h('button', { cls: 'btn wide', on: { click: function () {
          if (done) return; done = true; chk.disabled = true;
          var ok = Object.keys(link).length === Lw.length && Object.keys(link).every(function (li) { return Lw[li].k === Rw[link[li]].k; });
          sc._miss = Lw.filter(function (c2, li) { return link[li] === undefined || Rw[link[li]].k !== c2.k; }).map(function (c2) { return c2.t; });
          draw(); if (ok) setTimeout(function () { sfx('bell'); }, 250);
          result(ok, sc, sc.pairs.map(function (p) { return p.en + ' = ' + p.ar; }).join('   '));
        } } }, ['تحقّق']);
        chk.disabled = true; body.push(chk); render(body);
        window.addEventListener('resize', draw); setTimeout(draw, 30);
        return;
      }
      if (sc.kind === 'build') {
        card.appendChild(host(h('div', null, [ar(sc.intro || 'رتّب الكلمات'), sc.ar ? h('div', { cls: 'ar', style: 'font-size:20px;font-weight:700;color:#1e3a8a;margin-top:4px' }, [sc.ar]) : null, sc.listen ? h('div', { cls: 'center' }, [h('button', { cls: 'btn lsn', on: { click: function () { speak(sc.answer, 0, sc.s); } } }, ['🔊 استمع']), h('button', { cls: 'btn ghost lsn', on: { click: function () { speak(sc.answer, 0.7, sc.s); } } }, ['🐢 أبطأ'])]) : null]), i));
        if (sc.listen) setTimeout(function () { speak(sc.say || sc.answer, 0, sc.s); }, 300);
        var ansRow = h('div', { cls: 'tiles' }), bank = h('div', { cls: 'tiles', style: 'border-bottom:0' }), chosen = [];
        shuffle(sc.tiles).forEach(function (t) {
          var tb = h('button', { cls: 'tile', on: { click: function () {
            if (tb.parentNode === bank) { ansRow.appendChild(tb); chosen.push(t); } else { bank.appendChild(tb); chosen.splice(chosen.indexOf(t), 1); }
          } } }, [t]);
          bank.appendChild(tb);
        });
        card.appendChild(ansRow); card.appendChild(bank);
        var chk = h('button', { cls: 'btn wide', on: { click: function () {
          chk.disabled = true;
          var said = sc.letters ? chosen.join('') : chosen.join(' ').replace(/\s+([?.!,])/g, '$1');
          var ok = said.replace(/\s+/g, ' ') === sc.answer;
          speak(sc.say || sc.answer, 0, sc.s); result(ok, sc, sc.say || sc.answer);
        } } }, ['تحقّق']);
        body.push(chk); render(body); return;
      }
      if (sc.kind === 'say') {
        var misses = 0, sayDone = false;
        var wbig = h('div', { cls: 'en big', style: 'text-align:center;font-size:34px;margin:6px 0' }, [sc.word]);
        card.appendChild(host(h('div', null, [ar('استمع، ثم اضغط الميكروفون وقل الكلمة:'), h('div', { cls: 'ar', style: 'font-size:17px;font-weight:700;color:#1e3a8a' }, [sc.ar])]), i, sc.word));
        card.appendChild(wbig);
        var msg = h('div', { cls: 'ar center', style: 'min-height:22px;margin:6px 0' });
        var row = h('div', { cls: 'center', style: 'display:flex;gap:8px;justify-content:center;flex-wrap:wrap' });
        var again = h('button', { cls: 'btn ghost', on: { click: function () { speak(sc.word); } } }, ['🔊 استمع']);
        var said = h('button', { cls: 'btn ghost', style: 'display:none', on: { click: function () { if (sayDone) return; sayDone = true; result(true, sc, sc.word); } } }, ['✔ قلتها']);
        var mic = h('button', { cls: 'btn', on: { click: function () {
          if (sayDone) return; msg.textContent = '🎤 أسمعك… قل: ' + sc.word;
          listen(function (outs, err) {
            if (sayDone) return;
            if (err) { msg.textContent = err === 'not-allowed' || err === 'blocked' || err === 'unsupported' ? 'الميكروفون غير متاح هنا. قلها بصوت عالٍ ثم اضغط «قلتها».' : 'ما سمعتك. حاول مرة ثانية.'; said.style.display = ''; return; }
            var okk = (outs || []).some(function (o) { return heardOk(sc.word, o); });
            if (okk) { sayDone = true; msg.textContent = '👏 ممتاز! نطقك صحيح'; result(true, sc, sc.word); return; }
            misses++; sfx('bad'); hostReact(false); msg.textContent = 'قريب! استمع وحاول مرة ثانية.'; if (misses >= 2) said.style.display = '';
          });
        } } }, ['🎤 قلها']);
        row.appendChild(again); row.appendChild(mic); row.appendChild(said); card.appendChild(row); card.appendChild(msg);
        if (!SR) { said.style.display = ''; msg.textContent = 'قل الكلمة بصوت عالٍ ثم اضغط «قلتها».'; }
        render(body); setTimeout(function () { speak(sc.word); }, 300); return;
      }
      if (sc.kind === 'type') { // spelling as multiple choice: the right spelling and two wrong ones (no keyboard at this stage)
        var tq = h('div', null, [
          sc.pattern ? h('div', { cls: 'en big' }, [sc.pattern]) : null,
          sc.listen ? h('div', { cls: 'center' }, [h('button', { cls: 'btn', on: { click: function () { speak(sc.answer, 0.7); } } }, ['🔊 استمع'])]) : null
        ]);
        if (sc.intro) card.appendChild(ar(sc.intro));
        card.appendChild(host(tq, i, ''));
        var so = sc.spellOpts || (sc.spellOpts = shuffle([sc.answer].concat(misspell(sc.answer))));
        var sops = h('div', { cls: 'opts' }), sdone = false;
        so.forEach(function (o, j) {
          var b = h('button', { cls: 'opt en c' + (j % 4), style: 'font-size:22px;letter-spacing:1px', on: { click: function () {
            if (sdone) return; sdone = true; var ok = o === sc.answer;
            b.classList.add(ok ? 'ok' : 'bad');
            if (!ok) sops.children[so.indexOf(sc.answer)].classList.add('ok');
            speak(sc.answer, 0, sc.s); result(ok, sc, sc.answer);
          } } }, [o]);
          sops.appendChild(b);
        });
        card.appendChild(sops); render(body); if (sc.listen) setTimeout(function () { speak(sc.answer, 0.7); }, 300); return;
      }
    }
    show();
  }

  function misspell(w) {
    var low = w.toLowerCase(), out = [], seen = {}, V = { a: 'e', e: 'i', i: 'e', o: 'u', u: 'o' };
    var lex = (D && D.lexicon) || {};
    function add(x) { if (!x || x === w || seen[x] || lex[x.toLowerCase()] || x.length < 2) return; seen[x] = 1; out.push(x); }
    var c = [];
    for (var k = w.length <= 3 ? 0 : 1; k < w.length; k++) { var ch = w[k].toLowerCase(); if (V[ch]) c.push(w.slice(0, k) + V[ch] + w.slice(k + 1)); }
    for (k = 1; k < w.length - 1; k++) if (w[k] !== w[k + 1]) c.push(w.slice(0, k) + w[k + 1] + w[k] + w.slice(k + 2));
    for (k = 1; k < w.length; k++) { if (/[bcdfglmnprst]/.test(w[k]) && w[k] !== w[k - 1] && w[k] !== w[k + 1]) c.push(w.slice(0, k + 1) + w[k] + w.slice(k + 1)); }
    for (k = 1; k < w.length; k++) if (w.length >= 3) c.push(w.slice(0, k) + w.slice(k + 1));
    if (/e$/.test(low)) c.push(w.slice(0, -1)); else c.push(w + 'e');
    var hsh = 0; for (k = 0; k < w.length; k++) hsh = (hsh * 31 + w.charCodeAt(k)) % 997;
    var order = c.map(function (x, n) { return [((n + 1) * 7919 + hsh) % 101, x]; }).sort(function (p, q) { return p[0] - q[0]; });
    // first pick a vowel or swap change, then one of another kind, so the two wrong ones differ
    order.forEach(function (p) { if (out.length < 2) add(p[1]); });
    while (out.length < 2) add(w + w[w.length - 1].repeat(out.length + 1));
    return out.slice(0, 2);
  }
  var PICS = {"animal": "🐾", "ant": "🐜", "apple": "🍎", "arm": "💪", "bag": "🎒", "ball": "⚽", "balloon": "🎈", "bear": "🐻", "bed": "🛏️", "bike": "🚲", "birthday": "🎂", "black": "⚫", "blue": "🔵", "board": "🧑‍🏫", "body": "🧍", "book": "📕", "brother": "👦", "brown": "🟤", "bus": "🚌", "cake": "🎂", "camel": "🐫", "candle": "🕯️", "car": "🚗", "cat": "🐱", "child": "🧒", "classroom": "🏫", "clown": "🤡", "dad": "👨", "dog": "🐶", "doll": "🪆", "door": "🚪", "duck": "🦆", "ear": "👂", "egg": "🥚", "eight": "8️⃣", "elephant": "🐘", "eye": "👁️", "face": "🙂", "family": "👨‍👩‍👧‍👦", "fish": "🐟", "five": "5️⃣", "flower": "🌸", "food": "🍽️", "foot": "🦶", "four": "4️⃣", "friend": "🤝", "girl": "👧", "goat": "🐐", "grandma": "👵", "grandpa": "👴", "grass": "🌿", "green": "🟢", "grey": "🩶", "hair": "💇", "hand": "✋", "happy": "😄", "head": "🗣️", "home": "🏠", "horse": "🐴", "house": "🏠", "juice": "🧃", "jumper": "🧥", "key": "🔑", "kite": "🪁", "lemon": "🍋", "light": "💡", "lion": "🦁", "monkey": "🐒", "monster": "👾", "moon": "🌙", "mouth": "👄", "mum": "👩", "music": "🎵", "net": "🥅", "nine": "9️⃣", "nose": "👃", "olive": "🫒", "one": "1️⃣", "orange": "🟠", "party": "🥳", "pen": "🖊️", "pencil": "✏️", "penguin": "🐧", "picture": "🖼️", "pink": "🩷", "pizza": "🍕", "plane": "✈️", "pool": "🏊", "present": "🎁", "puzzle": "🧩", "queen": "👸", "rabbit": "🐰", "red": "🔴", "robot": "🤖", "ruler": "📏", "school": "🏫", "seven": "7️⃣", "sister": "👧", "six": "6️⃣", "skate": "⛸️", "snake": "🐍", "song": "🎶", "sun": "☀️", "surprise": "🎉", "tablet": "📱", "taxi": "🚕", "teacher": "🧑‍🏫", "ten": "🔟", "three": "3️⃣", "ticket": "🎟️", "tiger": "🐯", "toe": "🦶", "tomato": "🍅", "toy": "🧸", "two": "2️⃣", "umbrella": "☂️", "van": "🚐", "violin": "🎻", "water": "💧", "white": "⚪", "window": "🪟", "yellow": "🟡", "yo-yo": "🪀", "zebra": "🦓", "zoo": "🦒", "sing": "🎤", "draw": "🖍️", "read": "📖", "eat": "🍽️", "sleep": "😴", "wash": "🧼", "dark": "🌑", "big": "🐘", "little": "🐜", "funny": "😂", "afraid": "😨", "tired": "😴", "cut": "✂️", "listen": "👂", "look": "👀", "count": "🔢", "time": "⏰", "x-ray": "🩻", "mask": "🎭", "shop": "🏪", "room": "🚪", "number": "🔢", "leg": "🦵", "banana": "🍌", "mango": "🥭", "grape": "🍇", "pear": "🍐", "watermelon": "🍉", "soup": "🍲", "tea": "🍵", "milk": "🥛", "sandwich": "🥪", "cheese": "🧀", "bread": "🍞", "ice cream": "🍨", "basket": "🧺", "sunny": "☀️", "tree": "🌳", "sweets": "🍬", "sweet": "🍬", "clap": "👏", "kitchen": "🍳", "fridge": "🧊", "picnic": "🧺", "date": "🌴", "plum": "🟣", "t-shirt": "👕", "trousers": "👖", "shoe": "👞", "shoes": "👞", "trainers": "👟", "sock": "🧦", "socks": "🧦", "dress": "👗", "shirt": "👔", "hat": "👒", "clothes": "👚", "mother": "👩", "lady": "👩‍🦰", "man": "👨", "boy": "👦", "uncle": "🧔", "aunt": "👩‍🦱", "cousin": "🧒", "old": "👴", "chair": "🪑", "bin": "🗑️", "wall": "🧱", "park": "🏞️", "game": "🎲", "teddy": "🧸", "dream": "💭", "rocket": "🚀", "spaceman": "👨‍🚀", "sad": "😢", "bedroom": "🛏️", "box": "📦", "lunch": "🍱", "bathroom": "🛁", "garden": "🏡", "sofa": "🛋️", "lamp": "💡", "football": "⚽", "woods": "🌳", "cold": "🥶", "hot": "🥵", "bowl": "🥣", "photograph": "📷", "cafe": "☕", "market": "🛒", "cook": "🧑‍🍳", "clean": "🧹", "ink": "🖋️", "poster": "🖼️", "circle": "⭕", "question": "❓", "story": "📖", "word": "🔤", "love": "❤️", "pupil": "🧑‍🎓", "hello": "👋", "thank": "🙏", "yes": "✅", "no": "❌", "yummy": "😋", "sorry": "😔", "icing": "🧁", "knock": "🚪", "week": "📅", "sky": "☁️", "stick": "🪵", "hungry": "🍽️", "fine": "🙂"};
  window.ITQAN_PIC = function (w) { return pic(w); };
  function linePics(t, max) { // small pictures of the book words in a line (Max: more pictures beside the texts)
    var seen = {}, out = [];
    (String(t).match(/[A-Za-z]+(?:-[A-Za-z]+)?/g) || []).forEach(function (w) { var p = pic(w); if (p && !seen[p] && w.length > 2) { seen[p] = 1; out.push(p); } });
    out = out.slice(0, max || 3);
    return out.length ? h('span', { cls: 'lpics', 'aria-hidden': 'true' }, [out.join(' ')]) : null;
  }
  function pic(w) { var l = String(w).toLowerCase().trim(); return PICS[l] || PICS[l.replace(/es$/, '')] || PICS[l.replace(/s$/, '')] || (l === 'feet' ? PICS.foot : '') || (l === 'children' ? PICS.child : ''); }
  var GROUPS = {"colours": {"ar": "الألوان", "ic": "🎨", "w": ["red", "blue", "green", "yellow", "black", "white", "pink", "brown", "orange", "grey"]}, "animals": {"ar": "الحيوانات", "ic": "🐾", "w": ["ant", "bear", "camel", "cat", "dog", "duck", "elephant", "fish", "goat", "horse", "lion", "monkey", "penguin", "rabbit", "snake", "tiger", "zebra"]}, "numbers": {"ar": "الأرقام", "ic": "🔢", "w": ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"]}, "family": {"ar": "العائلة", "ic": "👨‍👩‍👧", "w": ["mum", "dad", "brother", "sister", "grandma", "grandpa"]}, "body": {"ar": "الجسم", "ic": "🧍", "w": ["arm", "ear", "eye", "face", "foot", "hair", "hand", "head", "leg", "mouth", "nose", "toe"]}, "food": {"ar": "الطعام", "ic": "🍽️", "w": ["apple", "cake", "egg", "juice", "lemon", "olive", "pizza", "tomato", "icing", "soup", "sandwich", "cheese", "bread", "milk", "tea"]}, "fruit": {"ar": "الفواكه", "ic": "🍎", "w": ["banana", "mango", "grape", "pear", "plum", "watermelon", "date"]}, "school": {"ar": "أشياء الصف", "ic": "🏫", "w": ["bag", "board", "book", "pen", "pencil", "ruler", "rubber", "picture", "poster"]}, "toys": {"ar": "الألعاب", "ic": "🧸", "w": ["ball", "balloon", "bike", "doll", "kite", "puzzle", "robot", "skate", "toy", "yo-yo"]}, "transport": {"ar": "المواصلات", "ic": "🚌", "w": ["bus", "car", "plane", "taxi", "van"]}};
  // ---------- lesson builder ----------
  function itemsWords(p, texts) { // which new words appear in an item, for spaced review
    var t = texts.join(' ').toLowerCase(); return p.new.filter(function (w) { return !FUNC[w] && new RegExp('\\b' + w).test(t); });
  }
  function replayChoice(p) {
    var r = S.p[p.id];
    if (!r) { render([h('div', { cls: 'hdr' }, [h('button', { cls: 'x', on: { click: stage1 } }, ['→']), h('b', null, [p.id + '  ' + p.title])]),
      h('div', { cls: 'card center' }, [h('div', { cls: 'big' }, ['📖']), ar(p.topic || ''),
        h('button', { cls: 'btn wide', on: { click: function () { lesson(p); } } }, ['▶ ابدأ الدرس كامل']),
        h('button', { cls: 'btn wide grbtn', on: { click: function () { lesson(p, { gram: true }); } } }, ['📘 القواعد: تمارين القواعد بس']),
        ar('الدرس الكامل فيه 8 خطوات، والقواعد هي الخطوة 6. زر القواعد يفتحها مباشرة.')])]); return; }
    render([h('div', { cls: 'hdr' }, [h('button', { cls: 'x', on: { click: stage1 } }, ['→']), h('b', null, [p.id + '  ' + p.title])]),
      h('div', { cls: 'card center' }, [h('div', { cls: 'big' }, [r.leg ? '🏆' : '👑'.repeat(r.crowns)]), ar('خلّصت هذا الدرس بدرجة ' + r.score + '%.' + (r.leg ? ' وعبرت التحدي الأسطوري!' : '')),
        h('button', { cls: 'btn wide', on: { click: function () { lesson(p); } } }, ['🔁 أعِد الدرس']),
        h('button', { cls: 'btn wide grbtn', on: { click: function () { lesson(p, { gram: true }); } } }, ['📘 القواعد: تمارين القواعد بس']),
        h('button', { cls: 'btn wide legbtn', on: { click: function () { lesson(p, { hard: true }); } } }, ['🏆 التحدي الأسطوري: 3 قلوب فقط']),
        ar('التحدي أصعب: ما بيه محطة مراجعة ولا إعادة للأسئلة الغلط، وتحتاج 90% أو أكثر حتى تاخذ الكأس 🏆 و20 نقطة.')])]);
  }
  function listenBuildFrom(p, max) { // listen to a line of the passage, then build it from tiles (book lines only)
    var lines = p.text.filter(function (l) { var n = clean(l.t).split(/\s+/).length; return n >= 3 && n <= 8 && audioFor(l.t, l.s) && !/\d/.test(l.t); });
    return shuffle(lines).slice(0, max || 1).map(function (l) { var t = clean(l.t).replace(/\s+/g, ' ').trim(); return { kind: 'build', listen: true, s: l.s, step: '🎧 اسمع ورتّب', intro: 'اسمع الجملة ورتّب كلماتها', tiles: t.split(' '), answer: t, words: toks(t) }; });
  }
  // ---------- Cognitive Load pilot (S1-01 to S1-10): support fades as the pupil moves on ----------
  // level 3 = full support (passages 1-3), 2 = some (4-7), 1 = little (8-10), 0 = not in the pilot.
  // Expertise reversal: a pupil who scored 90% or more on the passage before gets one level less; a replay gets level 1.
  function cltLevel(p) {
    var idx = D.passages.indexOf(p); if (idx < 0 || idx > 9) return 0;
    var lv = idx < 3 ? 3 : idx < 7 ? 2 : 1, prev = idx ? S.p[D.passages[idx - 1].id] : null;
    if (S.p[p.id]) return 1;
    if (prev && prev.score >= 90 && lv > 1) lv--;
    return lv;
  }
  function cltTag(t) { return h('div', { cls: 'clt' }, [t]); }
  function workedScreen(step, intro, sentence, ar1, why, boxWords) { // worked example: the solved item, spoken, with the answer inside the sentence
    var said = clean(sentence).replace(/\s+/g, ' ').trim(), voiced = !!audioFor(said);
    return { kind: 'info', step: step, btn: 'فهمت، خلّيني أجرّب', build: function (card) {
      card.appendChild(cltTag('📗 مثال محلول'));
      card.appendChild(ar(intro));
      if (boxWords) card.appendChild(h('div', { cls: 'wbox' }, boxWords.map(function (w) { return h('span', { cls: 'wchip' + (w.ans ? ' on' : '') }, [w.t]); })));
      card.appendChild(h('div', { cls: 'en wex' + (voiced ? ' tap' : ''), html: sentence, on: voiced ? { click: function () { speak(said); } } : {} }));
      if (ar1) card.appendChild(h('div', { cls: 'ar qar' }, [h('span', { cls: 'qar-l' }, ['المعنى']), ar1]));
      if (why) card.appendChild(h('div', { cls: 'ar why' }, ['💡 ' + why]));
    }, onShow: voiced ? function () { speak(said); } : null };
  }
  function fill(frame, ans) { return esc(frame).replace(/_{2,}/, '<b class="wans">' + esc(ans) + '</b>'); }
  function lesson(p, mode) {
    CURP = p;
    mode = mode || {};
    var CL = mode.hard ? 0 : cltLevel(p);
    ensurePack(p.id.toLowerCase());
    var sc = [];
    // 2 word meanings first (Max: single words before sentences)
    sc.push({ kind: 'info', step: '1. الكلمات الجديدة', build: function (card) {
      var g = h('div', { cls: 'gl' });
      p.glosses.forEach(function (x) { g.appendChild(h('div', { cls: 'en' }, [pic(x.en) ? pic(x.en) + ' ' : '', x.en])); g.appendChild(ar(x.ar)); g.appendChild(h('button', { cls: 'spk', on: { click: function () { speak(x.en.replace(/'m = am|'s = is/, '')); } } }, ['🔊'])); });
      card.appendChild(g);
    } });
    // picture and sound activities for beginners (Headway picture-word matching, English for Iraq listen-and-point and flashcards, Duolingo listen-and-tap)
    var vw = p.glosses.filter(function (g) { return /^[A-Za-z-]+$/.test(g.en.trim()) && !FUNC[g.en.toLowerCase()]; });
    var withPic = vw.filter(function (g) { return pic(g.en); }), noPic = vw.filter(function (g) { return !pic(g.en); });
    var picPool = []; D.passages.slice(0, D.passages.indexOf(p) + 1).forEach(function (q) { q.glosses.forEach(function (g) { if (/^[A-Za-z-]+$/.test(g.en) && pic(g.en) && picPool.indexOf(g.en) < 0) picPool.push(g.en); }); });
    var wordPool = vw.map(function (g) { return g.en; });
    var cardW = p.glosses.filter(function (g) { return g.en && g.en.trim(); });
    cardW.forEach(function (g, k) { var wd = g.en.replace(/'m = am|'s = is/, '').trim(), pc = pic(g.en);
      sc.push({ kind: 'info', step: '1. الكلمات الجديدة · بطاقة ' + (k + 1) + '/' + cardW.length, words: [g.en.toLowerCase()], taught: true, build: function (card) {
        card.appendChild(h('button', { cls: 'flash', on: { click: function () { speak(wd); } } }, [pc ? h('div', { cls: 'bigpic' }, [pc]) : null, h('div', { cls: 'en fl-w' }, [g.en]), ar(g.ar), h('div', { cls: 'mut' }, ['🔊 اسمع وقلها بعدي بصوت عالي'])]));
      }, onShow: function () { setTimeout(function () { speak(wd); }, 250); } });
    });
    function picOthers(w, n) { return shuffle(picPool.filter(function (x) { return x.toLowerCase() !== w.toLowerCase() && pic(x) !== pic(w); })).slice(0, n); }
    shuffle(withPic.slice()).slice(0, 4).forEach(function (g, k) {
      var o = picOthers(g.en, 2); if (o.length < 2) return;
      var opts = shuffle([g.en].concat(o));
      sc.push({ kind: 'mc', step: '1. الكلمات الجديدة · اسمع واختر الصورة ' + (k + 1), intro: 'اسمع الكلمة واضغط على صورتها', q: '', listenQ: g.en, picOpts: true, sayWord: g.en, options: opts.map(pic), answer: opts.indexOf(g.en), words: [g.en.toLowerCase()] });
    });
    shuffle(withPic.slice()).slice(0, 2).forEach(function (g, k) {
      var o = picOthers(g.en, 2); if (o.length < 2) return;
      var opts = shuffle([g.en].concat(o));
      sc.push({ kind: 'mc', step: '1. الكلمات الجديدة · شوف واختر الكلمة ' + (k + 1), intro: 'ما اسم هذه الصورة بالإنجليزية؟', q: '', picQ: pic(g.en), options: opts, answer: opts.indexOf(g.en), words: [g.en.toLowerCase()] });
    });
    shuffle(noPic.slice()).slice(0, 2).forEach(function (g, k) {
      var o = shuffle(wordPool.filter(function (x) { return x !== g.en; })).slice(0, 2); if (o.length < 2) return;
      var opts = shuffle([g.en].concat(o));
      sc.push({ kind: 'mc', step: '1. الكلمات الجديدة · اسمع واختر الكلمة ' + (k + 1), intro: 'اسمع الكلمة واختر كتابتها', q: '', listenQ: g.en, options: opts, answer: opts.indexOf(g.en), words: [g.en.toLowerCase()] });
    });
    // --- new techniques (Max 24 Dec), each one replaces a repeated screen ---
    var LEX = []; D.passages.slice(0, D.passages.indexOf(p) + 1).forEach(function (q) { q.new.forEach(function (w) { if (/^[a-z]{3,7}$/.test(w) && !FUNC[w] && LEX.indexOf(w) < 0) LEX.push(w); }); });
    function edits(x, y) { var m = [], i, j; for (i = 0; i <= x.length; i++) { m[i] = [i]; } for (j = 0; j <= y.length; j++) m[0][j] = j; for (i = 1; i <= x.length; i++) for (j = 1; j <= y.length; j++) m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1)); return m[x.length][y.length]; }
    var vwl = vw.filter(function (g) { return /^[a-z]{3,7}$/.test(g.en); });
    (function () { // HW-T063 forced-choice auditory discrimination: hear one word, pick it from two look-alike words (perceptual learning; isolated elements, low load)
      var g = shuffle(vwl.slice()).find(function (g) { return LEX.some(function (x) { return x !== g.en && edits(x, g.en) <= (g.en.length >= 6 ? 2 : 1); }); }); if (!g) return;
      var near = shuffle(LEX.filter(function (x) { return x !== g.en && edits(x, g.en) <= (g.en.length >= 6 ? 2 : 1); }))[0], opts = shuffle([g.en, near]);
      sc.push({ kind: 'mc', step: '1. الكلمات الجديدة · ميّز بالسمع', intro: 'اسمع زين: أي كلمة قال؟ الكلمتين متشابهات', q: '', listenQ: g.en, options: opts, answer: opts.indexOf(g.en), words: [g.en] });
    })();
    (function () { // HW-T056 partial-letter cue completion: one missing letter (cued recall, retrieval practice; completion effect)
      var g = shuffle(vwl.filter(function (g) { return g.en.length >= 4; }))[0]; if (!g) return; var w = g.en, i = 1 + Math.floor(Math.random() * (w.length - 2)), L = w.charAt(i);
      var WORDS = {}; Object.keys(D.lexicon || {}).concat(LEX).forEach(function (x) { WORDS[String(x).toLowerCase()] = 1; });
      var pool = 'aeioubcdgmnpst'.split('').filter(function (c) { return c !== L && !WORDS[w.slice(0, i) + c + w.slice(i + 1)]; }), opts = shuffle([L].concat(shuffle(pool).slice(0, 2)));
      sc.push({ kind: 'mc', step: '1. الكلمات الجديدة · الحرف الناقص', intro: 'أي حرف ناقص؟ ' + g.ar, q: w.slice(0, i) + '_' + w.slice(i + 1), qEn: true, options: opts, answer: opts.indexOf(L), sayWord: w, words: [w] });
    })();
    // odd one out and sorting into groups (Headway semantic classification, English for Iraq sorting into sets)
    var known = {}; D.passages.slice(0, D.passages.indexOf(p) + 1).forEach(function (q) { q.glosses.forEach(function (g) { known[g.en.toLowerCase()] = 1; }); });
    var here = {}; p.glosses.forEach(function (g) { here[g.en.toLowerCase()] = 1; });
    function kn(w) { return known[w] || known[w + 's']; }
    var gk = Object.keys(GROUPS).map(function (k) { return { k: k, ws: GROUPS[k].w.filter(kn), hot: GROUPS[k].w.filter(function (w) { return here[w] || here[w + 's']; }).length }; }).filter(function (x) { return x.ws.length >= 3; });
    gk.sort(function (x, y) { return y.hot - x.hot || y.ws.length - x.ws.length; });
    if (gk.length >= 2) {
      var near = function (x, y) { return (x === 'food' && y === 'fruit') || (x === 'fruit' && y === 'food'); };
      var G1 = gk[0], oddFrom = shuffle(Object.keys(GROUPS).filter(function (k) { return k !== G1.k && !near(k, G1.k) && GROUPS[k].w.some(kn); }))[0];
      if (oddFrom) {
        var three = shuffle(G1.ws.slice()).slice(0, 3), odd = shuffle(GROUPS[oddFrom].w.filter(kn))[0];
        var oo = shuffle(three.concat([odd]));
        sc.push({ kind: 'mc', step: '1. الكلمات الجديدة · الكلمة الغريبة', intro: 'أي كلمة مو من نفس المجموعة؟', q: '', groupHint: GROUPS[G1.k].ic + ' ' + GROUPS[G1.k].ar, options: oo, answer: oo.indexOf(odd), sayWord: odd, words: oo });
      }
      var A1 = gk[0], B1 = gk.filter(function (x) { return x.k !== A1.k && !near(x.k, A1.k); })[0] || gk[1], sa = shuffle(A1.ws.slice()).slice(0, 3), sb = shuffle(B1.ws.slice()).slice(0, 3);
      sc.push({ kind: 'sort', step: '1. الكلمات الجديدة · صنّف الكلمات', groups: [{ k: A1.k, ar: GROUPS[A1.k].ar, ic: GROUPS[A1.k].ic, w: sa }, { k: B1.k, ar: GROUPS[B1.k].ar, ic: GROUPS[B1.k].ic, w: sb }], words: sa.concat(sb) });
    }
    // more word games (Max: more attractive techniques so students don't get bored)
    // memory game: turn two cards, find the picture and its word (Headway memory game, English for Iraq picture cards)
    var memW = shuffle(withPic.slice()).slice(0, 3).map(function (g) { return g.en; });
    if (memW.length < 3) memW = memW.concat(shuffle(picPool.filter(function (x) { return memW.indexOf(x) < 0; })).slice(0, 3 - memW.length));
    if (memW.length === 3) sc.push({ kind: 'memory', step: '1. الكلمات الجديدة · لعبة الذاكرة', words: memW, graded: false });
    // pop the balloon you hear (listen and tap, three rounds)
    var popW = shuffle(wordPool.slice()).slice(0, 3);
    if (popW.length === 3 && wordPool.length >= 4) sc.push({ kind: 'pop', step: '1. الكلمات الجديدة · فرقع البالون', rounds: popW.map(function (w) { var o = shuffle([w].concat(shuffle(wordPool.filter(function (x) { return x !== w; })).slice(0, 3))); return { w: w, opts: o }; }), words: popW.map(function (w) { return w.toLowerCase(); }) });
    // look and say Yes or No (Second Primary Tracks 29 and 30), with the book question Is it a ...?
    var COUNT = {}; ['animals', 'toys', 'fruit', 'school', 'transport'].forEach(function (k) { (GROUPS[k] ? GROUPS[k].w : []).forEach(function (w) { COUNT[w] = 1; }); });
    var ynW = shuffle(withPic.filter(function (g) { return COUNT[g.en.toLowerCase()]; })).slice(0, 2);
    ynW.forEach(function (g, k) {
      var yes = k === 0 ? Math.random() < 0.5 : !ynW.__y, other = picOthers(g.en, 1)[0]; ynW.__y = yes;
      if (!yes && !other) return;
      var w = g.en.toLowerCase(), art = /^[aeiou]/.test(w) ? 'an' : 'a';
      sc.push({ kind: 'mc', step: '1. الكلمات الجديدة · Yes أو No', intro: 'شوف الصورة وجاوب: Yes أو No', q: 'Is it ' + art + ' ' + w + '?', qEn: true, picQ: pic(yes ? w : other), options: ['Yes', 'No'], answer: yes ? 0 : 1, sayWord: yes ? 'Yes' : 'No', words: [w] });
    });
    sc.push({ kind: 'pairs', step: '1. الكلمات الجديدة · صِل', pairs: p.match, words: p.match.map(function (m) { return m.en.toLowerCase(); }) });
    var singles = p.glosses.filter(function (g) { return !/[ ,\/]/.test(g.en.trim()) && !/'m = |'s = /.test(g.en); });
    var sets = chunkWords(shuffle(singles.slice()));
    sets.forEach(function (set, k) { sc.push({ kind: 'lines', step: '1. الكلمات الجديدة · وصّل بخط ' + (k + 1) + '/' + sets.length, pairs: set, words: set.map(function (g) { return g.en.toLowerCase(); }) }); });
    var phr = p.glosses.filter(function (g) { var ws = g.en.trim().split(/\s+/); return ws.length >= 2 && ws.length <= 4 && !/[,\/=.?!…]/.test(g.en); }).slice(0, 2);
    (function () { // HW-T094 rhyme discrimination: which word sounds like ...? (phonological awareness; listening and reading together, modality effect)
      var tail = function (w) { return w.length >= 4 ? w.slice(-3) : w.slice(-2); };
      var g = shuffle(vwl.slice()).find(function (g) { return LEX.some(function (x) { return x !== g.en && tail(x) === tail(g.en) && x.charAt(0) !== g.en.charAt(0); }); }); if (!g) return;
      var r = shuffle(LEX.filter(function (x) { return x !== g.en && tail(x) === tail(g.en) && x.charAt(0) !== g.en.charAt(0); }))[0];
      var other = shuffle(LEX.filter(function (x) { return tail(x) !== tail(g.en) && x !== g.en; })).slice(0, 2); if (other.length < 2) return;
      var opts = shuffle([r].concat(other)); if (phr.length > 1) phr = phr.slice(0, 1);
      sc.push({ kind: 'mc', step: '1. الكلمات الجديدة · نفس الرنّة', intro: 'أي كلمة آخرها يرن مثل ' + g.en + '؟', q: g.en, qEn: true, listenQ: g.en, options: opts, answer: opts.indexOf(r), sayWord: r, words: [g.en, r] });
    })();
    phr.forEach(function (g, k) {
      var ws = g.en.trim().split(/\s+/), extra = shuffle(p.new.filter(function (w) { return ws.indexOf(w) < 0 && !FUNC[w]; })).slice(0, 2);
      sc.push({ kind: 'build', step: '1. الكلمات الجديدة · ترجم العبارة ' + (k + 1) + '/' + phr.length, intro: 'ترجم إلى الإنجليزية: رتّب الكلمات', ar: g.ar, tiles: ws.concat(extra), answer: ws.join(' '), words: ws.map(function (w) { return w.toLowerCase(); }) });
    });
    if (!phr.length) singles.slice(0, 2).forEach(function (g, k) {
      var others = shuffle(singles.filter(function (x) { return x.en !== g.en; })).slice(0, 2).map(function (x) { return x.en; });
      var opts = shuffle([g.en].concat(others));
      sc.push({ kind: 'mc', step: '1. الكلمات الجديدة · ترجم ' + (k + 1) + '/2', intro: 'ما الكلمة الإنجليزية لهذا المعنى؟', q: g.ar, options: opts, answer: opts.indexOf(g.en), words: [g.en.toLowerCase()] });
    });
    var practiced = {}; sc.forEach(function (s) { if (s.kind !== 'info' && s.graded !== false || s.kind === 'memory') (s.words || []).forEach(function (w) { practiced[String(w).toLowerCase()] = 1; }); (s.pairs || []).forEach(function (m) { if (m && m.en) practiced[m.en.toLowerCase()] = 1; }); });
    var arPool = p.glosses.map(function (g) { return g.ar; });
    p.glosses.forEach(function (g) { var key = g.en.toLowerCase(); if (practiced[key]) return;
      var wrong = shuffle(arPool.filter(function (x) { return x !== g.ar; })).slice(0, 2); if (wrong.length < 2) return;
      var opts = shuffle([g.ar].concat(wrong));
      sc.push({ kind: 'mc', step: '1. الكلمات الجديدة · شنو معناها؟', intro: 'اسمع الكلمة واختر معناها', q: g.en.replace(/'m = am|'s = is/, ''), qEn: true, speakQ: true, optAr: true, options: opts, answer: opts.indexOf(g.ar), sayWord: g.en.replace(/'m = am|'s = is/, '').trim(), words: [key] }); practiced[key] = 1; });
    // 3 say the new words, 4 write them (Max: meaning, then pronunciation, then writing)
    var core = singles.filter(function (g) { return g.en.length >= 3 && !FUNC[g.en.toLowerCase()] && /^[A-Za-z-]+$/.test(g.en); }).slice(0, 6);
    core.forEach(function (g, k) { sc.push({ kind: 'say', step: '2. انطق الكلمات · ' + (k + 1) + '/' + core.length, word: g.en, ar: g.ar, graded: false }); });
    core.forEach(function (g, k) { if (k >= 4 && g.en.length <= 7) { var lt = g.en.toLowerCase().split(''); sc.push({ kind: 'build', letters: true, step: '3. تهجئة الكلمات · ركّب الحروف ' + (k - 3), intro: 'ركّب حروف الكلمة: ' + g.ar, listen: true, tiles: lt, answer: lt.join(''), say: g.en, words: [g.en.toLowerCase()] }); return; } /* HW-T066 anagram reconstruction: generation effect; one word only, low element interactivity */ sc.push({ kind: 'type', step: '3. تهجئة الكلمات · ' + (k + 1) + '/' + core.length, intro: 'استمع واختر الكتابة الصحيحة: ' + g.ar, listen: true, pattern: g.en.replace(/[aeiou]/gi, '_').split('').join(' '), answer: g.en, words: [g.en.toLowerCase()] }); });
    p.box.items.forEach(function (it, k) {
      var label = it.replace(/\s*\(([\u0600-\u06FF ]+)\)\s*/, function (m, x) { return '  — ' + x; }), ans = p.box.answers[k];
      if (CL >= 3 && k === 0) { sc.push(workedScreen('3. أكمل من الصندوق · مثال محلول', 'شوف كيف ينحل: نقرأ الجملة، ونختار من الصندوق الكلمة اللي تكمّل معناها.', fill(label, ans), (p.box.items_ar || [])[k], 'الكلمة «' + ans + '» هي اللي تخلّي الجملة صحيحة ومفهومة.', p.box.words.map(function (w) { return { t: w, ans: w === ans }; }))); return; }
      var hint = (CL >= 3 && k === 1) || (CL === 2 && k === 0) ? ' · 💡 الجواب يبدأ بحرف ' + ans.charAt(0) : '';
      sc.push({ kind: 'mc', step: '3. تهجئة الكلمات · أكمل من الصندوق ' + (k + 1) + '/4', intro: 'الصندوق: ' + p.box.words.join(' · ') + hint, q: label, qar: (p.box.items_ar || [])[k], options: p.box.words, answer: p.box.words.indexOf(ans), words: [ans.toLowerCase()] });
    });
    if (CL) { var vw = null, vl = [];
      (p.new || []).some(function (w) { var re = new RegExp('\\b' + w + '\\b', 'i'); var ls = []; D.passages.slice(0, D.passages.indexOf(p) + 1).forEach(function (q) { q.text.forEach(function (l) { var t = clean(l.t); if (re.test(t) && t.split(' ').length <= 9 && ls.every(function (x) { return x.t !== t; })) ls.push({ t: t, s: l.s }); }); }); if (ls.length >= 3) { vw = w; vl = ls.slice(-3); return true; } return false; });
      if (vw) {
        sc.push({ kind: 'info', step: '🔄 نفس الكلمة بجمل مختلفة', build: function (card) {
          card.appendChild(cltTag('🔄 الكلمة نفسها بأكثر من جملة'));
          card.appendChild(h('div', { cls: 'en', style: 'font-size:26px;font-weight:700' }, [vw + '  ', h('span', { cls: 'ar', style: 'font-size:18px' }, [D.lexicon[vw] || ''])]));
          vl.forEach(function (l) { card.appendChild(h('button', { cls: 'line', on: { click: function () { speak(l.t, 0, l.s); } } }, [(l.s ? h('b', null, [l.s + ':']) : null), h('div', { cls: 'en', html: esc(l.t).replace(new RegExp('\\b(' + vw + ')\\b', 'i'), '<b class="wans">$1</b>') })])); });
          card.appendChild(h('div', { cls: 'mut' }, ['اضغط على كل جملة حتى تسمعها.']));
        } });
        var vt = vl[vl.length - 1].t, vo = shuffle([vw].concat(shuffle((p.new || []).filter(function (x) { return x !== vw && D.lexicon[x]; })).slice(0, 2)));
        if (vo.length === 3) sc.push({ kind: 'mc', step: '🔄 نفس الكلمة بجمل مختلفة · أكمل', intro: 'أي كلمة تكمّل الجملة؟', q: vt.replace(new RegExp('\\b' + vw + '\\b', 'i'), '___'), options: vo, answer: vo.indexOf(vw), words: [vw.toLowerCase()] });
      } }
    // quick review of older words (recycled), after the new words and before the passage
    var due = mode.hard ? [] : dueWords(3);
    due.forEach(function (w, k) { var it = meaningItem(w); it.step = 'مراجعة سريعة لكلمات قديمة · ' + (k + 1) + '/' + due.length; it.graded = false; sc.push(it); });
    // 1 read
    (function () { // HW-T023/HW-T117 picture-led anticipation and prediction-verification (curiosity and prediction error boost attention; activates prior knowledge, schema)
      var inT = p.new.filter(function (w) { return /^[a-z]{3,8}$/.test(w) && !FUNC[w]; }), all = p.text.map(function (l) { return clean(l.t).toLowerCase(); }).join(' ');
      var yes = shuffle(inT.filter(function (w) { return new RegExp('\\b' + w + '\\b').test(all); }))[0], no = shuffle(LEX.filter(function (w) { return !new RegExp('\\b' + w + '\\b').test(all) && pic(w); })).slice(0, 2); if (!yes || no.length < 2) return;
      var opts = shuffle([yes].concat(no));
      sc.push({ kind: 'mc', step: '4. قبل القراءة · توقّع', intro: 'شوف العنوان: ' + p.title + ' ' + (p.topic ? '(' + p.topic + ')' : '') + '. أي كلمة تتوقع تطلع بالقصة؟', q: '', options: opts, answer: opts.indexOf(yes), sayWord: yes, graded: false, words: [yes] });
    })();
    if (CL >= 2) sc.push({ kind: 'info', step: '4. اقرأ واستمع · سطر سطر', build: function (card) {
      card.appendChild(cltTag('👂 سطر سطر: اسمع، شوف الصورة، بعدين السطر اللي بعده'));
      card.appendChild(h('div', { cls: 'en ptitle', style: 'font-size:22px;font-weight:700' }, [charAv(passChar(p), 76, 'cav big'), p.id + '  ' + p.title]));
      var box = h('div'), k = 0, more, seen = {};
      var show = function () {
        var l = p.text[k]; Array.prototype.forEach.call(box.children, function (c) { c.classList.add('seen'); });
        box.appendChild(h('button', { cls: 'line seg', on: { click: function () { speak(l.t, 0, l.s); } } }, [spkTag(l, p, seen), h('div', { cls: 'en', html: tw(l.t, p.new) }), linePics(l.t, 1)]));
        speak(l.t, 0, l.s); k++;
        if (k >= p.text.length) { more.style.display = 'none'; done1.style.display = ''; }
      };
      more = h('button', { cls: 'btn ghost wide', on: { click: show } }, ['▶ السطر اللي بعده']);
      var done1 = h('div', { cls: 'mut', style: 'display:none;margin-top:6px' }, ['خلصت القطعة. اضغط على أي سطر حتى تسمعه مرة ثانية.']);
      card.appendChild(box); card.appendChild(more); card.appendChild(done1); show();
    } });
    else sc.push({ kind: 'info', step: '4. اقرأ واستمع', build: function (card) {
      card.appendChild(h('div', { cls: 'en ptitle', style: 'font-size:22px;font-weight:700' }, [charAv(passChar(p), 76, 'cav big'), p.id + '  ' + p.title]));
      card.appendChild(ar(p.topic)); var seen = {};
      card.appendChild(h('button', { cls: 'btn ghost say', on: { click: function () { speakQueue(p.text.map(function (l) { return { t: l.t, s: l.s }; })); } } }, ['🔊 استمع للقطعة كلها']));
      p.text.forEach(function (l) {
        var lp = linePics(l.t);
        var row = h('button', { cls: 'line', on: { click: function () { speak(l.t, 0, l.s); } } }, [spkTag(l, p, seen), h('div', { cls: 'en', html: tw(l.t, p.new) }), lp]);
        card.appendChild(row);
      });
      card.appendChild(h('div', { cls: 'mut', style: 'margin-top:8px' }, ['اضغط على أي سطر لتسمعه. الكلمات الملوّنة جديدة.']));
    } });
    // 5 understand: comprehension questions come after the word work
    p.comp.forEach(function (c, k) { sc.push({ kind: 'mc', step: '5. افهم · ' + (k + 1) + '/' + p.comp.length, q: c.q, options: c.options, answer: c.answer, ctx: ctxLines(p.text, c.q, c.options, c.answer), ctxAll: p.text, words: itemsWords(p, c.options.concat([c.q])) }); });
    (function () { // Yes or No about the passage (Max: students answer yes/no on every reading passage)
      var gw = {}; Object.keys(GROUPS).forEach(function (k) { GROUPS[k].w.forEach(function (w) { gw[w] = k; }); });
      var all = p.text.map(function (l) { return clean(l.t).toLowerCase(); }).join(' | ');
      var cand = shuffle(p.text.filter(function (l) { var t = clean(l.t), n = t.split(/\s+/).length; return n >= 3 && n <= 10 && !/\?\s*$/.test(t) && /[A-Za-z]/.test(t); }));
      var made = [], left = [];
      cand.forEach(function (l) { // first one or two lines with a word changed (No)
        var t = clean(l.t).replace(/\s+/g, ' ').trim(), sp = l.s && !/^(You|Itqan)$/.test(l.s) ? l.s + ': ' : '', ws = t.split(' '), done = false;
        if (made.length < (cand.length >= 4 ? 2 : 1)) for (var i = 0; i < ws.length && !done; i++) { var core = ws[i].replace(/[^A-Za-z-]/g, '').toLowerCase(), g = gw[core]; if (!g || !/^(colours|animals|family|body|school|toys|transport)$/.test(g)) continue;
          var alt = shuffle(GROUPS[g].w.filter(function (x) { return x !== core && kn(x) && t.toLowerCase().indexOf(x) < 0; }))[0]; if (!alt) continue;
          var nt = ws.slice(); nt[i] = ws[i].replace(new RegExp(core, 'i'), /^[A-Z]/.test(ws[i]) ? alt.charAt(0).toUpperCase() + alt.slice(1) : alt); var s2 = nt.join(' ');
          if (all.indexOf(s2.toLowerCase()) >= 0) continue;
          made.push({ s: sp + s2, yes: false, from: sp + t, w: core }); done = true; }
        if (!done) left.push({ s: sp + t, yes: true, from: sp + t, w: '' });
      });
      made = made.concat(left.slice(0, Math.max(1, 3 - made.length))).slice(0, 3);
      var spk = []; p.text.forEach(function (l) { if (l.s && !/^(You|Itqan)$/.test(l.s) && spk.indexOf(l.s) < 0) spk.push(l.s); });
      var said = p.text.filter(function (l) { var n = clean(l.t).split(/\s+/).length; return l.s && spk.indexOf(l.s) >= 0 && n >= 2 && n <= 8 && p.text.filter(function (m) { return clean(m.t) === clean(l.t); }).length === 1; });
      if (spk.length >= 2 && said.length && made.length >= 3) { // HW-T037 who says this? (episodic memory of the story; one choice, short line)
        var ln = shuffle(said.slice())[0], so = shuffle([ln.s].concat(shuffle(spk.filter(function (x) { return x !== ln.s; })).slice(0, 2)));
        made.pop(); sc.push({ kind: 'mc', step: '5. افهم · منو قالها؟', intro: 'حسب القصة: منو قال هاي الجملة؟', q: clean(ln.t), qEn: true, listenQ: ln.t, options: so, answer: so.indexOf(ln.s), words: [] });
      } else { // HW-T036 picture to sentence (dual coding: the picture and the words together)
        var pl = shuffle(p.text.filter(function (l) { var t = clean(l.t), n = t.split(/\s+/).length; return n >= 2 && n <= 8 && linePics(t, 1); })), pk = pl[0];
        if (pk && pl.length >= 3 && made.length >= 3) { var ps = pic((clean(pk.t).match(/[A-Za-z]+/g) || []).filter(function (w) { return pic(w) && w.length > 2; })[0] || ''); var others = pl.slice(1).filter(function (l) { return linePics(clean(l.t), 1) && !clean(l.t).toLowerCase().split(/\W+/).some(function (w) { return pic(w) === ps; }); }).slice(0, 2).map(function (l) { return clean(l.t); });
          if (ps && others.length === 2) { var po = shuffle([clean(pk.t)].concat(others)); made.pop(); sc.push({ kind: 'mc', step: '5. افهم · الصورة والجملة', intro: 'أي جملة من القصة تناسب الصورة؟', q: '', picQ: ps, options: po, answer: po.indexOf(clean(pk.t)), words: [] }); } }
      }
      (function () { // HW-T132 paused-turn prediction: what comes next in the dialogue? (prediction, retrieval of the story order; one turn at a time)
        var T = p.text.filter(function (l) { return l.s && clean(l.t).split(/\s+/).length <= 9; }); if (T.length < 4) return;
        var i = 1 + Math.floor(Math.random() * (T.length - 2)), nx = T[i + 1]; if (!nx || nx.s === T[i].s) return;
        var oth = shuffle(T.filter(function (l, j) { return j !== i + 1 && j !== i && clean(l.t) !== clean(nx.t); })).slice(0, 2).map(function (l) { return clean(l.t); }); if (oth.length < 2) return;
        var no = shuffle([clean(nx.t)].concat(oth)), ci = -1; for (var q = sc.length - 1; q >= 0; q--) if (/^5\. افهم · \d/.test(sc[q].step || '')) { ci = q; break; }
        var scr = { kind: 'mc', step: '5. افهم · شنو الجملة الجاية؟', intro: T[i].s + ' قال هاي. ' + nx.s + ' شنو جاوب؟', q: clean(T[i].t), qEn: true, listenQ: T[i].t, options: no, answer: no.indexOf(clean(nx.t)), words: [] };
        if (ci >= 0 && p.comp.length >= 3) sc[ci] = scr; else sc.push(scr);
      })();
      shuffle(made).forEach(function (m, k) {
        sc.push({ kind: 'mc', step: '5. افهم · Yes أو No ' + (k + 1) + '/' + made.length, intro: 'حسب القطعة: هذا صحيح؟', q: m.s, qEn: true, options: ['Yes', 'No'], answer: m.yes ? 0 : 1, sayWord: m.yes ? 'Yes' : 'No', words: m.w ? [m.w] : [], rule: m.yes ? null : { ar: 'بالقطعة:', en: m.from } });
      });
    })();
    // 6 grammar
    sc.push({ kind: 'info', step: '6. القواعد', build: function (card) {
      if (!p.gx || !p.gx.length) { p.rule.forEach(function (r) { card.appendChild(ar(r.ar)); card.appendChild(h('div', { cls: 'en', style: 'font-weight:700;color:var(--blue);margin:2px 0 10px' }, [r.en])); }); return; }
      card.classList.add('grcard');
      card.appendChild(h('div', { cls: 'gr-li' }, [h('b', null, ['🎯 اليوم نتعلّم: ']), ar(p.gx.map(function (r) { return r.ar.replace(/:\s*$/, ''); }).join(' · '))]));
      card.appendChild(h('div', { cls: 'gr-li sc' }, [h('b', null, ['✅ تنجح إذا: ']), ar('تلاحظ الجزء الملوّن، وتختار الشكل الصحيح، وترتّب جملة الكتاب.')]));
      card.appendChild(h('div', { cls: 'gr-top' }, [h('span', { cls: 'gr-ic' }, ['💡']), ar('اقرأ القاعدة، واضغط على كل مثال حتى تسمعه. الجزء الملوّن هو القاعدة.')]));
      p.gx.forEach(function (r, k) { card.appendChild(grRule(r, k)); });
    } });
    (p.gx || []).slice(0, 2).forEach(function (R, ri) { // notice the form: which part of the book sentence is the rule?
      if (!R.re) return; var re; try { re = new RegExp(R.re); } catch (e) { return; }
      var lines = (R.book || []).concat(R.ex || []).map(function (t) { return clean(t).replace(/\s+/g, ' ').trim(); }).filter(function (t) { var n = t.split(' ').length; return n >= 2 && n <= 7; }).sort(function (x, y) { return x.split(' ').length - y.split(' ').length; });
      var t = lines.filter(function (x) { var m = re.exec(x); if (!(m && m.groups && m.groups.k)) return false; return (' ' + x.replace(/[.,!?]/g, ' ') + ' ').indexOf(' ' + m.groups.k + ' ') >= 0; })[0]; if (!t) return; // the rule part must be whole words
      var key = re.exec(t).groups.k, rest = t.replace(key, ' ').replace(/[.,!?]/g, ' ').split(/\s+/).filter(function (w) { return w && w.length > 1 && key.toLowerCase().indexOf(w.toLowerCase()) < 0; });
      var others = shuffle(rest).slice(0, 2); if (others.length < 2) return;
      var opts = shuffle([key].concat(others));
      sc.push({ kind: 'mc', step: '6. القواعد · لاحظ القاعدة ' + (ri + 1), intro: 'أي جزء من جملة الكتاب يبيّن القاعدة؟ (' + R.ar.replace(/:\s*$/, '') + ')', q: t, qEn: true, speakQ: true, options: opts, answer: opts.indexOf(key), rule: { ar: R.ar, en: t } });
    });
    p.gitems.forEach(function (g, k) {
      var st = '6. القواعد · ' + (k + 1) + '/' + p.gitems.length;
      if (g.type === 'build') sc.push({ kind: 'build', step: st, intro: p.task, tiles: g.tiles, answer: g.answer });
      else {
        var R = (p.gx && p.gx[k]) || null, r0 = p.rule[k] || p.rule[0];
        var ruleLine = R ? { ar: R.ar, en: (R.book && R.book[0]) || (R.ex && R.ex[0]) || (r0 && r0.en) || '' } : (r0 ? { ar: r0.ar, en: r0.en } : null);
        if (!mode.hard && k === 0 && g.frame && /_{2,}/.test(g.frame)) { sc.push(workedScreen('6. القواعد · مثال محلول', p.task || 'اختر الجواب الصحيح', fill(g.frame, g.answer), g.ar, ruleLine ? ruleLine.ar : '', g.options.map(function (o) { return { t: o, ans: o === g.answer }; }))); return; }
        var ghint = !mode.hard && k === 1 ? ' · 💡 تذكّر المثال المحلول: الجواب يبدأ بـ ' + String(g.answer).charAt(0) : '';
        sc.push({ kind: 'mc', step: st, intro: (p.task || '') + ghint, q: g.frame || '—', qar: g.ar, options: g.options, answer: g.options.indexOf(g.answer), rule: ruleLine });
      }
    });
    (function () { // which answer goes with this question? (questions and answers next to each other in the passage)
      var qa = []; for (var i = 0; i + 1 < p.text.length; i++) { var q = clean(p.text[i].t).replace(/\s+/g, ' ').trim(), an = clean(p.text[i + 1].t).replace(/\s+/g, ' ').trim();
        if (/\?$/.test(q) && !/\?/.test(an) && q.split(' ').length <= 7 && an.split(' ').length <= 7 && p.text[i].s !== p.text[i + 1].s) qa.push({ q: q, a: an }); }
      if (qa.length < 2) return;
      shuffle(qa).slice(0, 2).forEach(function (x, k) { var wrong = shuffle(qa.filter(function (y) { return y.a !== x.a; }).map(function (y) { return y.a; })).slice(0, 2); if (!wrong.length) return;
        var opts = shuffle([x.a].concat(wrong)); sc.push({ kind: 'mc', step: '6. القواعد · السؤال وجوابه ' + (k + 1), intro: 'اختر الجواب المناسب لهذا السؤال من القطعة', q: x.q, qEn: true, speakQ: true, options: opts, answer: opts.indexOf(x.a) }); });
    })();
    (function () { // grammar practice from the book's own example lines (Max: grammar is a main strand, book examples only)
      var used = {}; p.gitems.forEach(function (g) { if (g.answer) used[clean(String(g.answer)).toLowerCase()] = 1; });
      var lines = []; (p.gx || []).forEach(function (R, ri) { (R.book || []).concat(R.ex || []).forEach(function (b) { var t = clean(b).replace(/\s+/g, ' ').trim(), n = t.split(' ').length; if (n >= 3 && n <= 9 && !used[t.toLowerCase()] && !lines.some(function (x) { return x.t === t; })) lines.push({ t: t, R: R }); }); });
      lines.sort(function (x, y) { return x.t.split(' ').length - y.t.split(' ').length; }); var shortL = lines.filter(function (x) { return x.t.split(' ').length <= 7; }); if (shortL.length < 2) shortL = lines.slice(0, 3);
      var picks = shortL.slice(0, 3), k0 = p.gitems.length;
      picks.forEach(function (x, k) { var ws = x.t.split(' ');
        sc.push({ kind: 'build', step: '6. القواعد · رتّب جملة الكتاب ' + (k + 1) + '/' + picks.length, intro: 'رتّب الكلمات حتى تصير جملة صحيحة: ' + x.R.ar, tiles: shuffle(ws.slice()), answer: x.t, words: [] }); });
      shuffle(shortL.slice()).slice(0, 2).forEach(function (x, k) { var ws = x.t.split(' '), ok = k === 0 ? Math.random() < 0.5 : Math.random() < 0.5;
        var bad = ws.slice(); if (bad.length >= 3) { var j = bad.length >= 4 ? 1 : 0; var tmp = bad[j]; bad[j] = bad[j + 1]; bad[j + 1] = tmp; } var bs = bad.join(' ');
        if (bs === x.t) ok = true;
        sc.push({ kind: 'mc', step: '6. القواعد · صحيحة لو لا؟ ' + (k + 1) + '/2', intro: 'هل ترتيب هذه الجملة صحيح؟ (' + x.R.ar + ')', q: ok ? x.t : bs, qEn: true, options: ['Yes', 'No'], answer: ok ? 0 : 1, sayWord: ok ? 'Yes' : 'No', rule: { ar: 'الصحيحة:', en: x.t } }); });
      var prev = D.passages.slice(0, D.passages.indexOf(p)).filter(function (q) { return q.gx && q.gx.length; });
      if (prev.length) { var q = prev[Math.floor(Math.random() * prev.length)], R = shuffle(q.gx.slice())[0], b = R && shuffle((R.book || []).filter(function (x) { var n = clean(x).split(/\s+/).length; return n >= 3 && n <= 7; }))[0];
        if (b) { var bt = clean(b).replace(/\s+/g, ' ').trim(); sc.push({ kind: 'build', step: '6. القواعد · مراجعة قاعدة من ' + q.id, intro: 'تتذكر هاي القاعدة؟ ' + R.ar + ' رتّب جملة الكتاب:', tiles: shuffle(bt.split(' ')), answer: bt, words: [] }); } }
    })();
    if (CL === 1) { var iml = p.text.filter(function (l) { return audioFor(l.t, l.s); }).slice(0, 2);
      if (iml.length) sc.push({ kind: 'info', step: '🧠 تخيّل', btn: 'تخيّلتها', build: function (card) {
        card.appendChild(cltTag('🧠 تمرين التخيّل'));
        card.appendChild(ar('غمّض عيونك واسمع. تخيّل الصورة والناس اللي يحجون، وقل الجملة بقلبك.'));
        iml.forEach(function (l) { card.appendChild(h('button', { cls: 'line', on: { click: function () { speak(l.t, 0, l.s); } } }, [(l.s ? h('b', null, [l.s + ':']) : null), h('div', { cls: 'en' }, [clean(l.t)])])); });
      }, onShow: function () { speakQueue(iml.map(function (l) { return { t: l.t, s: l.s }; })); } }); }
    // 7 function
    p.func.forEach(function (f, k) { sc.push({ kind: 'mc', step: '7. ماذا تقول؟ · ' + (k + 1) + '/' + p.func.length, intro: p.fname, q: f.q, options: f.options, answer: f.answer }); });
    // 8 dialogue and role-play
    sc.push({ kind: 'info', step: '8. المحاورة: استمع', build: function (card) {
      var seen = {}; p.dialogue.forEach(function (l) { card.appendChild(h('button', { cls: 'line', on: { click: function () { speak(roleText(l, 'app', p), 0, l.s); } } }, [spkTag(l, p, seen), h('div', { cls: 'en', html: tw(roleText(l, 'app', p)) })])); });
      card.appendChild(h('div', { style: 'height:8px' }));
      p.analysis.forEach(function (a) { card.appendChild(ar('• ' + a)); });
    }, onShow: function () { speakQueue(p.dialogue.map(function (l) { return { t: roleText(l, 'app', p), s: l.s }; })); } });
    sc.push(rolePlay(p, 'You', '8. لعب الأدوار: أنتَ You والتطبيق Itqan'));
    sc.push(rolePlay(p, 'Itqan', '8. بدّلوا الأدوار: أنتَ Itqan والتطبيق You'));
    var lb = listenBuildFrom(p, 1); if (lb.length) { var at = sc.map(function (s) { return /^7\./.test(s.step || ''); }).indexOf(true); sc.splice(at < 0 ? sc.length - 3 : at, 0, lb[0]); }
    if (S.focus) sc = sc.filter(function (s) { return !/^(memory|pop|sort)$/.test(s.kind) && !/الكلمة الغريبة/.test(s.step || ''); }); // focus mode: no word games
    if (mode.hard) sc = sc.filter(function (s) { return s.graded !== false && !/^(memory|pop)$/.test(s.kind); });
    if (mode.gram) sc = sc.filter(function (s) { return /^6\. القواعد/.test(s.step || ''); });
    if (window.__ITQAN_DUMP) { window.__ITQAN_DUMP(p, sc); return; }
    runner({ screens: sc, hearts: mode.hard ? 3 : 5, retry: !mode.hard, tune: D.passages.indexOf(p) * 5, quit: stage1,
      onWord: function (w, ok) { reviewed(w, ok); },
      outOfHearts: function () { sfx('fail'); render([h('div', { cls: 'card center' }, [h('div', { cls: 'big' }, ['💔']), ar('خلصت القلوب. راجع القطعة وجرّب مرة ثانية.'), h('button', { cls: 'btn wide', on: { click: function () { lesson(p); } } }, ['أعِد الدرس']), h('button', { cls: 'btn ghost wide', on: { click: stage1 } }, ['رجوع'])])]); addMissed(p.new); save(); },
      finish: function (r) {
        var score = r.graded ? Math.round(100 * r.right / r.graded) : 100;
        if (mode.gram) { celebrate(score >= 75); render([h('div', { cls: 'card center' }, [h('div', { cls: 'big' }, ['📘']), ar('خلّصت تمارين القواعد: ' + r.right + ' من ' + r.graded + ' صح (' + score + '%).'), h('button', { cls: 'btn wide', on: { click: function () { lesson(p, { gram: true }); } } }, ['🔁 أعِد القواعد']), h('button', { cls: 'btn wide ghost', on: { click: stage1 } }, ['→ رجوع للدروس'])])]); return; }
        var crowns = score >= 90 ? 3 : score >= 75 ? 2 : 1;
        var prev = S.p[p.id];
        if (!prev) S.done++;
        var legNow = !!(mode.hard && score >= 90 && !(prev && prev.leg));
        S.p[p.id] = { score: prev ? Math.max(prev.score, score) : score, crowns: prev ? Math.max(prev.crowns, crowns) : crowns, last: score, tries: (prev ? prev.tries : 0) + 1, date: Date.now(), leg: !!((prev && prev.leg) || (mode.hard && score >= 90)) };
        S.badges = S.badges || {}; var oldTier = S.badges[p.id] || 0, newBadge = crowns > oldTier; if (newBadge) S.badges[p.id] = crowns;
        var firstToday = S.lastDay !== today(); questTick('lessons');
        addMissed(r.wrong); touchStreak(); var xp = 10 + Math.round(score / 10);
        var bonus = practiceBonus(firstToday, r.secs); xp += bonus.xp + (legNow ? 20 : 0); S.xp += xp; var gemsWon = 5 + (score >= 90 ? 5 : 0) + (r.best >= 5 ? 5 : 0); addGems(gemsWon); save();
        var idx = D.passages.indexOf(p) + 1;
        var ttl = r.best >= 10 ? 'سلسلة أجوبة صحيحة مذهلة!' : r.best >= 5 ? 'سلسلة أجوبة صحيحة رائعة!' : score >= 90 ? 'أداء ممتاز يا ' + S.name + '!' : 'أحسنت يا ' + S.name + '!';
        var sub = r.best >= 3 ? r.best + ' أجوبة صحيحة ورا بعض! استمر بهذا التألق.' : 'خلّصت درس ' + p.title + ' بدرجة ' + score + '%.';
        endScreen({ title: ttl, sub: sub, secs: r.secs, best: r.best, xp: xp, gems: gemsWon, char: idx - 1, onGo: function () { var pz = score >= 60 ? puzzleEarn() : null; var toQ = function () { questsDoneScreen(stage1); }; var after = pz ? function () { puzzleScreens(pz, toQ); } : toQ; if (firstToday || bonus.goal) streakScreen(bonus, after); else after(); }, extra: [
          h('div', { cls: 'end-crowns' }, [(legNow ? '🏆 ' : '') + '👑'.repeat(crowns)]),
          legNow ? ar('🏆 عبرت التحدي الأسطوري! +20 نقطة') : (mode.hard ? ar('التحدي الأسطوري يحتاج 90%. جرّب مرة ثانية.') : null),
          newBadge ? h('div', { cls: 'unlock' }, [medal(String(idx), crowns, 74), ar((oldTier ? 'وسامك صار ' : 'وسام جديد: ') + ({ 1: 'برونزي', 2: 'فضي', 3: 'ذهبي' })[crowns] + ' · ' + p.topic)]) : null,
          r.wrong.length ? ar('كلمات للمراجعة: ' + r.wrong.filter(function (w, k, a) { return a.indexOf(w) === k; }).join('، ')) : null] });
      } });
  }



  // ---------- puzzle pieces: each finished lesson earns one piece (up to 3 a day); 9 pieces win an outfit for the panda ----------
  var PUZ = [
    { name: 'لوحة النخيل', prize: 'قبعة التخرّج', icon: '🎓' },
    { name: 'لوحة القمر والجمال', prize: 'تاج الأبطال', icon: '👑' },
    { name: 'لوحة الحديقة', prize: 'نظارة الشمس', icon: '🕶️' }
  ];
  function puzPic(k) {
    var s = '<svg viewBox="0 0 300 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">';
    if (k % 3 === 0) s += '<defs><linearGradient id="pz0" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fb923c"/><stop offset=".55" stop-color="#fde68a"/><stop offset="1" stop-color="#fef9c3"/></linearGradient></defs>' +
      '<rect width="300" height="300" fill="url(#pz0)"/><circle cx="210" cy="120" r="42" fill="#fff7ed" opacity=".9"/><circle cx="210" cy="120" r="32" fill="#fdba74"/>' +
      '<path d="M0 190 Q75 170 150 188 T300 184 V300 H0 Z" fill="#38bdf8"/><path d="M0 214 Q80 200 160 214 T300 210" stroke="#e0f2fe" stroke-width="4" fill="none"/>' +
      '<path d="M170 222 h56 l-10 14 h-36 z" fill="#92400e"/><path d="M198 222 v-30 l18 26 z" fill="#fff"/>' +
      '<path d="M0 250 Q150 232 300 252 V300 H0 Z" fill="#a3e635"/>' +
      [[60, 250, 1], [110, 262, .8], [260, 256, .9]].map(function (p) { var x = p[0], y = p[1], c = p[2];
        return '<g transform="translate(' + x + ' ' + y + ') scale(' + c + ')"><path d="M-5 0 Q-2 -60 6 -110 L12 -110 Q6 -60 7 0 Z" fill="#92400e"/>' +
          '<path d="M9 -110 Q-30 -125 -60 -95 Q-30 -112 9 -104 Z M9 -110 Q48 -125 78 -95 Q48 -112 9 -104 Z M9 -112 Q-20 -150 -48 -142 Q-16 -132 9 -108 Z M9 -112 Q38 -150 66 -142 Q34 -132 9 -108 Z M9 -112 Q9 -150 24 -160 Q16 -132 9 -108 Z" fill="#16a34a"/>' +
          '<circle cx="2" cy="-104" r="5" fill="#b45309"/><circle cx="14" cy="-102" r="5" fill="#b45309"/></g>'; }).join('');
    else if (k % 3 === 1) s += '<rect width="300" height="300" fill="#1e1b4b"/>' + [[30, 40], [80, 90], [140, 30], [250, 60], [200, 110], [270, 150], [40, 140], [110, 160]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.5" fill="#fde68a"/>'; }).join('') +
      '<circle cx="220" cy="70" r="30" fill="#fef08a"/><circle cx="232" cy="62" r="26" fill="#1e1b4b"/>' +
      '<path d="M0 210 Q70 170 150 205 T300 190 V300 H0 Z" fill="#f59e0b"/><path d="M0 250 Q120 222 300 248 V300 H0 Z" fill="#fbbf24"/>' +
      '<g fill="#92400e"><path d="M70 214 q10 -26 30 -14 q10 -16 24 -2 q10 0 12 12 l-6 4 l0 26 h-6 l-2 -22 h-34 l-2 22 h-6 z"/><path d="M180 222 q8 -20 24 -11 q8 -12 19 -1 q8 0 9 9 l-5 3 l0 20 h-5 l-1 -17 h-27 l-2 17 h-5 z"/></g></svg>';
    else s += '<rect width="300" height="300" fill="#bae6fd"/><circle cx="60" cy="60" r="30" fill="#fde047"/>' +
      '<path d="M0 200 Q150 150 300 200 V300 H0 Z" fill="#4ade80"/>' + [[50, 230, '#f472b6'], [100, 250, '#facc15'], [160, 235, '#a78bfa'], [220, 255, '#fb7185'], [260, 228, '#38bdf8']].map(function (p) { return '<g transform="translate(' + p[0] + ' ' + p[1] + ')"><path d="M0 0 v30" stroke="#15803d" stroke-width="4"/>' + [0, 72, 144, 216, 288].map(function (r) { return '<ellipse cx="0" cy="-10" rx="7" ry="11" fill="' + p[2] + '" transform="rotate(' + r + ')"/>'; }).join('') + '<circle r="6" fill="#fde047"/></g>'; }).join('');
    return s + (k % 3 === 1 ? '' : '</svg>');
  }
  function puzzleEarn() { // returns {piece, step} or null
    S.puz = S.puz || { pic: 0, got: [], day: '', today: 0, won: [] };
    var P = S.puz, t = today(); if (P.day !== t) { P.day = t; P.today = 0; }
    if (P.today >= 3) return null;
    var left = []; for (var k = 0; k < 9; k++) if (P.got.indexOf(k) < 0) left.push(k);
    if (!left.length) return null;
    var piece = left[Math.floor(Math.random() * left.length)];
    P.got.push(piece); P.today++; save();
    return { piece: piece, step: P.today };
  }
  function puzzleScreens(win, then) {
    var P = S.puz, pic = PUZ[P.pic % PUZ.length], dayN = (S.days || []).length || 1;
    var steps = h('div', { cls: 'pzsteps' });
    [1, 2, 3].forEach(function (n) { steps.appendChild(h('div', { cls: 'pzst' + (n <= win.step ? ' on' : '') }, [String(n)])); if (n < 3) steps.appendChild(h('div', { cls: 'pzln' + (n < win.step ? ' on' : '') })); });
    render([h('div', { cls: 'endscr pz' }, [
      h('h1', { cls: 'end-t' }, [pic.name]),
      h('div', { cls: 'pzday' }, ['اليوم ' + dayN]),
      h('div', { cls: 'pzban', html: puzPic(P.pic) }),
      steps,
      h('div', { cls: 'end-s' }, ['ربحت قطعة من اللوحة لأنك أكملت درسًا. كمّل التعلّم!']),
      h('button', { cls: 'btn end-go', on: { click: board } }, ['خذ القطعة'])
    ])]);
    sfx('ok');
    function board() {
      var grid = h('div', { cls: 'pzgrid' }), full = h('div', { cls: 'pzfull', html: puzPic(P.pic) });
      for (var k = 0; k < 9; k++) {
        var got = P.got.indexOf(k) >= 0;
        grid.appendChild(h('div', { cls: 'pzc' + (got ? ' got' : '') + (k === win.piece ? ' new' : ''), style: 'background-position:' + (k % 3) * 50 + '% ' + Math.floor(k / 3) * 50 + '%' }, [got ? '' : h('span', { cls: 'pzq', html: '<svg viewBox="0 0 24 24" width="26" height="26"><path d="M9 3h6v3a2 2 0 1 0 0 4v3h3a2 2 0 1 1 0 4h-3v4H9v-4a2 2 0 1 0-4 0H3v-6h3a2 2 0 1 0 0-4H3V3z" fill="#cbd5e1"/></svg>' })]));
      }
      var done = P.got.length >= 9;
      var wrap = h('div', { cls: 'pzwrap' }, [h('div', { cls: 'pzpeek' }, [figEl(84)]), h('div', { cls: 'pzboard' }, [full, grid])]);
      var bar = h('div', { cls: 'pzbar' }, [h('i', { style: 'width:' + Math.round(100 * P.got.length / 9) + '%' }), h('b', null, [P.got.length + ' / 9'])]);
      var msg = done ? 'أكملت ' + pic.name + '! ربحت للباندا: ' + pic.prize + ' ' + pic.icon + ' و50 جوهرة' : 'ربحت قطعة من ' + pic.name + '! أكمل اللوحة لتربح للباندا ' + pic.prize + ' ' + pic.icon + '.';
      render([h('div', { cls: 'endscr pz' }, [wrap, bar, h('div', { cls: 'end-s' }, [msg]), h('div', { cls: 'mut center' }, ['كل درس تكمله يعطيك قطعة (لحد 3 قطع باليوم).']),
        h('button', { cls: 'btn end-go', on: { click: function () { if (done) { P.won = P.won || []; P.won.push(P.pic); S.outfit = pic.icon; P.pic++; P.got = []; addGems(50); save(); } then(); } } }, ['استمر'])])]);
      if (done) { sfx('fanfare'); setTimeout(function () { celebrate(true); }, 60); } else sfx('bell');
    }
  }

  // ---------- daily streak and bonus points for regular practice ----------
  var DAYN = ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س']; // Sunday .. Saturday
  function dayKey(d) { return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function practiceBonus(firstToday, secs) { // extra XP: first lesson of the day (grows with the streak), and the daily time goal
    var out = { xp: 0, streakXp: 0, goal: false }, t = today();
    S.days = S.days || []; if (S.days.indexOf(t) < 0) S.days.push(t); if (S.days.length > 60) S.days = S.days.slice(-60);
    S.mins = S.mins || {}; S.mins[t] = (S.mins[t] || 0) + (secs || 0) / 60;
    Object.keys(S.mins).forEach(function (k) { if (S.days.indexOf(k) < 0 && k !== t) delete S.mins[k]; });
    if (firstToday) { out.streakXp = 5 + 2 * Math.min(S.streak || 1, 7); out.xp += out.streakXp; }
    if (S.goal && S.goalDay !== t && S.mins[t] >= S.goal) { S.goalDay = t; out.goal = true; out.xp += 10; }
    return out;
  }
  function flame(z) {
    return '<svg viewBox="0 0 160 180" width="' + z + '" height="' + Math.round(z * 1.12) + '" aria-hidden="true">' +
      '<defs><linearGradient id="fl1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fde047"/><stop offset="1" stop-color="#f97316"/></linearGradient>' +
      '<linearGradient id="fl2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff7cc"/><stop offset="1" stop-color="#fcd34d"/></linearGradient></defs>' +
      '<ellipse cx="80" cy="168" rx="52" ry="9" fill="#fde68a" opacity=".7"/>' +
      '<path d="M80 6 C96 40 132 56 132 104 A52 56 0 0 1 28 104 C28 78 42 64 52 48 C54 64 62 74 72 76 C66 52 70 28 80 6 Z" fill="url(#fl1)" stroke="#ea580c" stroke-width="4" stroke-linejoin="round"/>' +
      '<path d="M80 70 C90 88 108 96 108 120 A28 30 0 0 1 52 120 C52 104 62 94 70 86 C72 96 76 100 80 100 C78 90 76 82 80 70 Z" fill="url(#fl2)"/></svg>';
  }
  function streakScreen(bonus, then) {
    var n = S.streak || 1, now = new Date(), row = h('div', { cls: 'wk' });
    for (var k = 6; k >= 0; k--) {
      var d = new Date(now); d.setDate(now.getDate() - k); var key = dayKey(d), on = (S.days || []).indexOf(key) >= 0;
      row.appendChild(h('div', { cls: 'wkd' + (on ? ' on' : '') + (k === 0 ? ' today' : '') }, [h('small', null, [DAYN[d.getDay()]]), h('span', null, [on ? '✔' : ''])]));
    }
    var goalRow = h('div', { cls: 'goalrow' }, [ar('وقتك اليومي للتدريب (تربح +10 XP كل يوم توصل له):')]);
    var gb = h('div', { cls: 'goalbtns' });
    [5, 10, 15].forEach(function (mn) { gb.appendChild(h('button', { cls: 'gbtn' + (S.goal === mn ? ' on' : ''), on: { click: function () { S.goal = mn; save(); [].forEach.call(gb.children, function (b) { b.classList.remove('on'); }); this.classList.add('on'); sfx('next'); } } }, [mn + ' دقائق'])); });
    goalRow.appendChild(gb);
    var mins = Math.round((S.mins || {})[today()] || 0);
    var lines = [];
    if (bonus.streakXp) lines.push('🔥 مكافأة التدريب اليومي: +' + bonus.streakXp + ' XP');
    if (bonus.goal) lines.push('🎯 وصلت لهدفك اليومي (' + S.goal + ' دقائق): +10 XP');
    else if (S.goal) lines.push('⏱️ تدرّبت اليوم ' + mins + ' من ' + S.goal + ' دقائق');
    render([h('div', { cls: 'endscr strk' }, [
      h('div', { cls: 'sbub' }, [n > 1 ? 'تقدر تكمّل كل يوم؟' : 'تقدر تتدرّب كل يوم؟']),
      h('div', { cls: 'sfl' }, [h('div', { cls: 'sfl-f', html: flame(150) }), h('div', { cls: 'sfl-c' }, [figEl(96)])]),
      h('div', { cls: 'snum' }, [String(n)]),
      h('div', { cls: 'slab' }, [n === 1 ? 'يوم حماسة' : 'أيام حماسة متتالية']),
      row,
      lines.length ? h('div', { cls: 'sbonus' }, lines.map(function (t) { return h('div', null, [t]); })) : null,
      goalRow,
      h('button', { cls: 'btn end-go', on: { click: then } }, ['متابعة'])
    ])]);
    sfx('fanfare'); setTimeout(function () { celebrate(true); }, 80);
  }

  // ---------- the end-of-round celebration screen ----------
  // grammar rule panel: Arabic explanation, a short note, then at least two examples with the key part coloured
  function grMark(text, re) {
    var esc = function (s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
    if (!re) return esc(text);
    try { var m = new RegExp(re).exec(text); } catch (e) { m = null; }
    if (!m) return esc(text);
    var key = (m.groups && (m.groups.k || m.groups.k2)) || m[0], at = text.indexOf(key, m.index);
    if (at < 0) return esc(text);
    return esc(text.slice(0, at)) + '<b class="gk">' + esc(key) + '</b>' + esc(text.slice(at + key.length));
  }
  function grRule(r, k) {
    var exs = [];
    r.ex.forEach(function (t) { exs.push({ t: t, src: '' }); });
    r.book.forEach(function (t) { exs.push({ t: t, src: 'book' }); });
    (r.lesson || []).forEach(function (t) { exs.push({ t: t, src: 'lesson' }); });
    var seenX = {}; exs = exs.filter(function (x) { var c = clean(x.t).toLowerCase(); if (seenX[c]) return false; seenX[c] = 1; return true; }).sort(function (x, y) { return clean(x.t).split(/\s+/).length - clean(y.t).split(/\s+/).length; }).slice(0, 3);
    var list = h('div', { cls: 'gr-exs' }, exs.map(function (x, j) {
      return h('button', { cls: 'gr-x x' + (j % 3), on: { click: function (ev) { ev.stopPropagation(); speak(x.t.replace(/\s*=.*$/, '')); } } }, [
        h('span', { cls: 'gr-sp' }, ['🔊']), h('span', { cls: 'en gr-t', html: grMark(x.t, r.re) }),
        x.src === 'book' ? h('span', { cls: 'gr-src' }, ['📘 من الكتاب']) : x.src === 'lesson' ? h('span', { cls: 'gr-src' }, ['📗 من الدروس']) : null
      ]);
    }));
    return h('div', { cls: 'gr g' + (k % 4) }, [
      h('div', { cls: 'gr-h' }, [h('span', { cls: 'gr-n' }, [String(k + 1)]), h('div', { cls: 'ar gr-ar' }, [r.ar.replace(/:\s*$/, '')])]),
      r.note ? h('div', { cls: 'gr-note en' }, [r.note]) : null,
      h('div', { cls: 'ar gr-lbl' }, ['أمثلة:']),
      list,
      exs.length < 2 ? h('div', { cls: 'ar gr-one' }, ['📘 الكتاب يعطي هذا المثال فقط.']) : null
    ]);
  }
  function endScreen(o) { // o: {title, sub, secs, best, xp, score, extra:[nodes], onGo, char}
    var m = Math.floor((o.secs || 0) / 60), s = (o.secs || 0) % 60, tm = m + ':' + (s < 10 ? '0' : '') + s;
    function stat(cls, label, icon, val) { return h('div', { cls: 'est ' + cls }, [h('div', { cls: 'est-h' }, [label]), h('div', { cls: 'est-b' }, [h('div', { cls: 'est-i', html: icon }), h('div', { cls: 'est-v' }, [val])])]); }
    var ico = {
      time: '<svg viewBox="0 0 24 24" width="30" height="30"><circle cx="12" cy="13" r="8.5" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M12 13 L16 9.5" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M9.5 2.5h5" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
      fire: '<svg viewBox="0 0 24 24" width="30" height="30"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-3-1-6 1-9z" fill="currentColor"/></svg>',
      bolt: '<svg viewBox="0 0 24 24" width="30" height="30"><path d="M13 2 4 14h7l-1 8 9-12h-7z" fill="currentColor"/></svg>'
    };
    var hero = h('div', { cls: 'end-hero dance' }, [window.__ITQAN_TEST ? h('span', { html: critter(o.char || 0, 'happy', 190) }) : figEl(180)]);
    var box = h('div', { cls: 'endscr' }, [
      hero,
      h('h1', { cls: 'end-t' }, [o.title]),
      h('div', { cls: 'end-s' }, [o.sub]),
      h('div', { cls: 'end-stats' }, [stat('e-time', 'الوقت', ico.time, tm), stat('e-fire', 'أطول سلسلة', ico.fire, '×' + (o.best || 0)), stat('e-xp', 'نقاط XP', ico.bolt, '+' + (o.xp || 0))].concat(o.gems ? [stat('e-gem', 'جواهر', gemSvg(30), '+' + o.gems)] : []))
    ].concat(o.extra || []).concat([h('button', { cls: 'btn end-go', on: { click: o.onGo } }, [o.go || 'متابعة'])]));
    render([box]);
    playTuneNext();
    setTimeout(function () { celebrate(true); }, 60); setTimeout(function () { celebrate(true); }, 900);
    setTimeout(function () { var hb = document.querySelector('.end-hero'); if (!hb) return; var bc = BUD && BUD.list.length ? BUD.list[BUD.k] : null; /* the end figure is already in the hero */ }, 300);
  }
  if (window.__ITQAN_TEST) window.__ITQAN_L = lesson; // tests build a lesson's screens directly
  var SAMPLE = ['Ali', 'Hussein', 'Ahmed']; // example names Max gave
  function roleText(l, who, p) { // the app speaks the student's lines with an example name
    var t = l.t, i = p ? D.passages.indexOf(p) : 0; if (i < 0) i = 0;
    if (l.s === 'You' && who === 'app') t = t.replace(/\(اسمك\)/g, SAMPLE[i % 3]).replace(/\(اسم صديقك\)/g, SAMPLE[(i + 1) % 3]).replace(/\(عمرك\)/g, ['six', 'seven', 'eight'][i % 3]);
    return t;
  }
  // ---------- speech check (microphone) ----------
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  function norm(t) {
    return clean(t).toLowerCase().replace(/’/g, "'").replace(/\bi'm\b/g, 'i am').replace(/\b(\w+)'s\b/g, '$1 is').replace(/\b(\w+)'re\b/g, '$1 are')
      .replace(/n't\b/g, ' not').replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function heardOk(target, said) { // lenient: most of the target words; any name where the line has a name slot
    var slot = /\((اسمك|اسم صديقك|عمرك)\)/.test(target);
    var tw = norm(target.replace(/\((اسمك|اسم صديقك|عمرك)\)/g, ' ')).split(' ').filter(Boolean);
    var sw = norm(said).split(' ').filter(Boolean);
    if (!sw.length) return false;
    if (!tw.length) return slot;
    var hit = tw.filter(function (w) { return sw.indexOf(w) >= 0; }).length;
    return hit / tw.length >= (tw.length <= 2 ? 0.5 : 0.6);
  }
  function listen(cb) { // cb(transcripts, errorCode)
    if (!SR) { cb(null, 'unsupported'); return; }
    var r, done = false;
    try { r = new SR(); } catch (e) { cb(null, 'unsupported'); return; }
    r.lang = 'en-US'; r.interimResults = false; r.maxAlternatives = 4;
    r.onresult = function (ev) { if (done) return; done = true; var out = [], res = ev.results[0]; for (var k = 0; k < res.length; k++) out.push(res[k].transcript); cb(out, null); };
    r.onerror = function (ev) { if (done) return; done = true; cb(null, ev.error || 'error'); };
    r.onend = function () { if (done) return; done = true; cb([], null); };
    try { stopAll(); r.start(); } catch (e) { if (!done) { done = true; cb(null, 'blocked'); } }
  }
  function rolePlay(p, mine, step) {
    return { kind: 'info', step: step, btn: 'أكملت المحاورة', build: function (card) {
      var lines = p.dialogue, k = 0, seen = {};
      var box = h('div');
      card.appendChild(ar(mine === 'You' ? 'التطبيق يقول سطور Itqan. أنتَ تقول سطور You بصوت عالٍ ثم تضغط «قلتها».' : 'الآن أنتَ Itqan. قل سطور Itqan، والتطبيق يجاوب بسطور You.'));
      card.appendChild(box);
      function step2() {
        if (k >= lines.length) { box.appendChild(h('div', { cls: 'center', style: 'margin-top:10px' }, [h('b', null, ['✔ أحسنت'])])); S.xp += 2; save(); return; }
        var l = lines[k++], meLine = l.s === mine;
        var row = h('div', { cls: 'line', style: meLine ? 'background:#f5f3ff;border-radius:10px;padding:8px' : '' }, [spkTag(l, p, seen), h('div', { cls: 'en', html: tw(l.t) })]);
        box.appendChild(row);
        if (meLine) {
          if (/\((اسمك|اسم صديقك|عمرك)\)/.test(l.t)) row.appendChild(h('div', { cls: 'mut', style: 'margin-top:2px' }, ['مثال: ' + roleText(l, 'app', p) + (/عمرك/.test(l.t) ? ' · قل عمرك أنتَ' : ' · قل اسمك أنتَ')]));
          var tries = 0, pz = h('div', { cls: 'pz' }, [panda('idle', 54)]), msg = h('div', { cls: 'ar' }, ['اضغط 🎤 وقل السطر بصوت عالٍ.']);
          var mic = h('button', { cls: 'btn say', on: { click: function () {
            mic.disabled = true; msg.textContent = '🎙 أسمعك… قل السطر الآن'; pz.replaceChild(panda('listen', 54), pz.firstChild);
            listen(function (said, err) {
              mic.disabled = false;
              if (err) {
                msg.textContent = (err === 'not-allowed' || err === 'service-not-allowed' || err === 'blocked') ? 'المايك مقفول هنا. اسمح للمايك من المتصفح، أو اضغط «قلتها» وكمّل.' : err === 'unsupported' ? 'هذا المتصفح ما يسمع الكلام. اضغط «قلتها» وكمّل.' : 'ما وصل صوت. جرّب مرة ثانية أو اضغط «قلتها».';
                pz.replaceChild(panda('idle', 54), pz.firstChild); self.style.display = ''; return;
              }
              var ok = (said || []).some(function (x) { return heardOk(l.t, x); });
              if (ok) {
                pz.replaceChild(panda('happy', 54), pz.firstChild); msg.textContent = 'ممتاز! فهمتك: «' + said[0] + '»'; sfx('ok'); celebrate(false);
                setTimeout(function () { w.remove(); step2(); }, 1300);
              } else {
                tries++; pz.replaceChild(panda('think', 54), pz.firstChild);
                msg.textContent = (said && said[0] ? 'سمعت: «' + said[0] + '». ' : '') + 'ما فهمتها زين. اسمعها وجرّب مرة ثانية.';
                sfx('bad'); setTimeout(function () { speak(roleText(l, 'app', p), 0, l.s); }, 450);
                if (tries >= 2) self.style.display = '';
              }
            });
          } } }, ['🎤 قلها']);
          var hear = h('button', { cls: 'btn ghost say', style: 'margin-inline-start:8px', on: { click: function () { speak(roleText(l, 'app', p), 0, l.s); } } }, ['🔊 كيف أقولها؟']);
          var self = h('button', { cls: 'btn ghost say', style: 'margin-inline-start:8px' + (SR ? ';display:none' : ''), on: { click: function () { w.remove(); step2(); } } }, ['✔ قلتها']);
          if (!SR) { msg.textContent = 'هذا المتصفح ما يسمع الكلام. قل السطر بصوت عالٍ ثم اضغط «قلتها».'; mic.style.display = 'none'; }
          var w = h('div', { cls: 'saybox' }, [pz, h('div', { style: 'flex:1' }, [msg, h('div', null, [mic, hear, self])])]); box.appendChild(w);
        } else {
          speakQueue([{ t: roleText(l, 'app', p), s: l.s }], function () { step2(); });
        }
      }
      setTimeout(step2, 300);
    } };
  }

  // ---------- unit heading and unit guidebook (the book's own rules and examples) ----------
  var GRADE_AR = { P1: 'الأول الابتدائي', P2: 'الثاني الابتدائي', P3: 'الثالث الابتدائي' };
  function unitPassages(p) { return D.passages.filter(function (q) { return (q.grade || 'P1') === (p.grade || 'P1') && q.unit === p.unit; }); }
  function unitHead(p) {
    var ps = unitPassages(p);
    return h('div', { cls: 'unithd u' + (p.unit % 6) }, [
      h('div', null, [h('b', null, [GRADE_AR[p.grade || 'P1'] + ' · الوحدة ' + p.unit]), ar(ps.map(function (q) { return q.topic; }).slice(0, 3).join(' · '))]),
      h('button', { cls: 'gbook', on: { click: function () { guidebook(p); } } }, ['📘 دليل الوحدة'])]);
  }
  function guidebook(p) {
    var ps = unitPassages(p), kids = [h('div', { cls: 'hdr' }, [h('button', { cls: 'x', on: { click: stage1 } }, ['→']), h('b', null, ['📘 دليل الوحدة ' + p.unit + ' · ' + GRADE_AR[p.grade || 'P1']])])];
    var words = []; ps.forEach(function (q) { q.new.forEach(function (w) { if (!FUNC[w] && D.lexicon[w] && words.indexOf(w) < 0) words.push(w); }); });
    var wc = h('div', { cls: 'card' }, [h('div', { cls: 'gr-h' }, ['كلمات الوحدة (اضغط حتى تسمع)'])]), wg = h('div', { cls: 'gbwords' });
    words.forEach(function (w) { wg.appendChild(h('button', { cls: 'chip en', on: { click: function () { speak(w); } } }, [pic(w) ? pic(w) + ' ' : '', w, h('small', { cls: 'ar' }, [' ' + (D.lexicon[w] || '')])])); });
    wc.appendChild(wg); kids.push(wc);
    ps.forEach(function (q) {
      var c = h('div', { cls: 'card grcard' }, [h('div', { cls: 'gr-h' }, [q.id + ' · ' + q.title])]);
      if (q.gx && q.gx.length) q.gx.forEach(function (r, k) { c.appendChild(grRule(r, k)); });
      else q.rule.forEach(function (r) { c.appendChild(ar(r.ar)); c.appendChild(h('div', { cls: 'en k' }, [r.en])); });
      kids.push(c);
    });
    kids.push(h('button', { cls: 'btn wide', on: { click: stage1 } }, ['رجوع للمسار']));
    render(kids);
  }

  // ---------- backup and restore: progress never lost when the phone or the app changes ----------
  function backupScreen() {
    var code = 'ITQ1:' + btoa(unescape(encodeURIComponent(JSON.stringify(S))));
    var out = h('textarea', { readonly: 'readonly' }); out.value = code;
    var inp = h('textarea', { placeholder: 'الصق رمز النسخة هنا' }), msg = h('div', { cls: 'ar' });
    render([h('div', { cls: 'hdr' }, [h('button', { cls: 'x', on: { click: home } }, ['→']), h('b', null, ['💾 نسخة احتياطية'])]),
      h('div', { cls: 'card' }, [ar('هذا رمز تقدّمك كله. انسخه واحفظه، أو ابعثه لنفسك. ترجّع بيه تقدّمك على أي موبايل.'), out,
        h('button', { cls: 'btn wide', style: 'margin:8px 0 0;width:100%', on: { click: function () { out.select(); try { navigator.clipboard.writeText(code); msg.textContent = 'انسخ الرمز ✔'; } catch (e) { try { document.execCommand('copy'); msg.textContent = 'انسخ الرمز ✔'; } catch (e2) {} } } } }, ['انسخ الرمز']), msg]),
      h('div', { cls: 'card' }, [ar('عندك رمز من قبل؟ الصقه هنا حتى ترجّع تقدّمك.'), inp,
        h('button', { cls: 'btn ghost wide', style: 'margin:8px 0 0;width:100%', on: { click: function () {
          var t = (inp.value || '').trim();
          try { if (t.indexOf('ITQ1:') !== 0) throw 0; var o = JSON.parse(decodeURIComponent(escape(atob(t.slice(5))))); if (!o || typeof o.p !== 'object') throw 0;
            if (!window.confirm('راح يتبدّل تقدّمك الحالي بالتقدّم اللي بالرمز. أكيد؟')) return;
            S = o; save(); msg.textContent = 'رجع تقدّمك ✔'; setTimeout(home, 600);
          } catch (e) { msg.textContent = 'الرمز مو صحيح. تأكد إنك نسخته كله.'; }
        } } }, ['رجّع تقدّمي'])])]);
  }

  // ---------- practice corner: my mistakes, my words, listen, speak ----------
  function knownWords() { var o = []; D.passages.forEach(function (q) { if (S.p[q.id] || (S.placement && S.placement.open.indexOf(q.id) >= 0)) q.glosses.forEach(function (g) { var w = g.en.toLowerCase(); if (/^[a-z-]+$/.test(w) && D.lexicon[w] && !FUNC[w] && o.indexOf(w) < 0) o.push(w); }); }); Object.keys(S.wd || {}).forEach(function (w) { if (o.indexOf(w) < 0 && D.lexicon[w] && !FUNC[w]) o.push(w); }); return o; }
  function practiceHub() {
    var mis = S.mis || [], due = dueWords(50), kw = knownWords();
    var card = function (ic, t, s, n, go, cls) { var at = { cls: 'hubcard ' + cls + (n ? '' : ' empty'), on: { click: function () { if (n) go(); } } }; return h('button', at, [h('span', { cls: 'hubic' }, [ic]), h('div', null, [h('b', null, [t]), ar(s)]), h('span', { cls: 'hubn' }, [n ? String(n) : '✔'])]); };
    render([h('div', { cls: 'hdr' }, [h('button', { cls: 'x', on: { click: stage1 } }, ['→']), h('b', null, ['🏋️ ركن التدريب'])]),
      h('div', { cls: 'card' }, [ar('تدرّب على كيفك. كل تمرين هنا قصير، والكلمات تجي من الدروس اللي خلّصتها.')]),
      card('❌', 'أخطائي', 'الأسئلة اللي غلطت بيها، لحد ما تصححها', mis.length, practiceMistakes, 'h1c'),
      card('🔁', 'كلماتي', 'الكلمات اللي صار وقت مراجعتها', due.length, practice, 'h2c'),
      card('🎧', 'استمع', 'اسمع الكلمة واختر صورتها أو كتابتها', kw.length >= 3 ? Math.min(8, kw.length) : 0, practiceListen, 'h3c'),
      card('🎤', 'انطق', 'اسمع الكلمة وقلها بصوت عالٍ', kw.length ? Math.min(5, kw.length) : 0, practiceSpeak, 'h4c'),
      card('🧩', 'اسمع ورتّب', 'اسمع جملة من القطع ورتّب كلماتها', D.passages.filter(function (q) { return S.p[q.id]; }).length ? 5 : 0, practiceBuild, 'h1c'),
      h('div', { cls: 'mut center', style: 'margin:8px 16px' }, ['ثبتت ' + strongWords() + ' كلمة بذاكرتك'])]);
  }
  function hubRun(sc, title) {
    runner({ screens: sc, quit: practiceHub, finish: function (r) { touchStreak(); S.xp += 5; save();
      render([h('div', { cls: 'card center' }, [h('div', { cls: 'big' }, ['🏋️']), ar(title + (r.graded ? ': ' + r.right + ' من ' + r.graded : '. أحسنت!')), h('button', { cls: 'btn wide', on: { click: practiceHub } }, ['رجوع لركن التدريب'])])]); } });
  }
  function practiceMistakes() {
    var list = (S.mis || []).slice(0, 10);
    var sc = list.map(function (m, k) { var s = {}; for (var kk in m) s[kk] = m[kk]; s.kind = 'mc'; s.step = '❌ أخطائي · ' + (k + 1) + '/' + list.length; s.misKey = m.key; s.retry = true; return s; });
    hubRun(sc, 'خلصت أخطائي');
  }
  function practiceListen() {
    var kw = shuffle(knownWords()), sc = [];
    kw.slice(0, 8).forEach(function (w, k) {
      var o = shuffle(kw.filter(function (x) { return x !== w && (!pic(w) || pic(x) !== pic(w)); })).slice(0, 2); if (o.length < 2) return;
      var opts = shuffle([w].concat(o)), withPic = pic(w) && o.every(pic);
      sc.push({ kind: 'mc', step: '🎧 استمع · ' + (k + 1), intro: withPic ? 'اسمع الكلمة واضغط على صورتها' : 'اسمع الكلمة واختر كتابتها', q: '', listenQ: w, picOpts: withPic, sayWord: w, options: withPic ? opts.map(pic) : opts, answer: opts.indexOf(w), words: [w] });
    });
    hubRun(sc, 'خلصت الاستماع');
  }
  function practiceBuild() {
    var ps = shuffle(D.passages.filter(function (q) { return S.p[q.id]; })), sc = [];
    ps.forEach(function (q) { if (sc.length < 5) sc = sc.concat(listenBuildFrom(q, 1)); });
    sc.forEach(function (s, k) { s.step = '🧩 اسمع ورتّب · ' + (k + 1) + '/' + sc.length; });
    hubRun(sc, 'خلصت اسمع ورتّب');
  }
  function practiceSpeak() {
    var kw = knownWords().sort(function (a1, b1) { return recallOf(a1) - recallOf(b1); }).slice(0, 5);
    hubRun(kw.map(function (w, k) { return { kind: 'say', step: '🎤 انطق · ' + (k + 1) + '/' + kw.length, word: w, ar: D.lexicon[w] || '', graded: false }; }), 'خلصت النطق');
  }

  // ---------- practice (spaced review on its own) ----------
  function practice() {
    var words = dueWords(10); if (!words.length) { practiceHub(); return; }
    var sc = words.map(function (w, k) { var it = meaningItem(w); it.step = 'مراجعة · ' + (k + 1) + '/' + words.length; return it; });
    runner({ screens: sc, quit: practiceHub, onWord: function (w, ok) { reviewed(w, ok); }, finish: function (r) { touchStreak(); S.xp += 5; save();
      render([h('div', { cls: 'card center' }, [h('div', { cls: 'big' }, ['🌴']), ar('خلصت المراجعة: ' + r.right + ' من ' + r.graded), h('button', { cls: 'btn wide', on: { click: practiceHub } }, ['رجوع لركن التدريب'])])]); } });
  }

  // ---------- placement test ----------
  function placement() {
    var sc = [], map = [];
    D.passages.forEach(function (p) {
      var ws = p.new.filter(function (w) { return !FUNC[w] && D.lexicon[w]; }).slice(0, 2);
      ws.forEach(function (w) { var it = meaningItem(w); it.step = 'تحديد المستوى · ' + p.id; it.graded = true; it.pid = p.id; sc.push(it); map.push(p.id); });
    });
    var known = {}; var wrongBy = {};
    runner({ screens: sc, quit: stage1, onWord: function (w, ok) { var pid = sc.filter(function (s) { return s.word === w; })[0].pid; if (!ok) wrongBy[pid] = 1; else known[w] = 1; },
      finish: function () {
        var open = [];
        for (var i = 0; i < D.passages.length; i++) { var id = D.passages[i].id; if (wrongBy[id]) break; open.push(id); }
        S.placement = { open: open, known: Object.keys(known), date: Date.now() }; save();
        render([h('div', { cls: 'card center' }, [h('div', { cls: 'big' }, ['🎯']),
          ar(open.length ? 'تعرف كلمات ' + open.length + ' قطع. هاي القطع مفتوحة لك، والمحطات تبقى لازم تنجح بيها حتى تعبر.' : 'نبدأ من القطعة الأولى.'),
          h('button', { cls: 'btn wide', on: { click: stage1 } }, ['متابعة'])])]);
      } });
  }

  // ---------- checkpoint ----------
  function checkpoint(c) {
    ensurePack(c.id.toLowerCase().replace('checkpoint ', 'cp'));
    var sc = [];
    sc.push({ kind: 'info', step: 'A. اقرأ', build: function (card) {
      card.appendChild(ar(c.id.replace('Checkpoint', 'المحطة') + ' · النجاح 70% (' + c.passmark + ' من 25)، والإملاء 60% (' + c.spell_pass + ' من 10)'));
      c.reading.forEach(function (l) { card.appendChild(h('button', { cls: 'line', on: { click: function () { speak(l.t, 0, l.s); } } }, [(l.s ? h('b', null, [l.s + ':']) : null), h('div', { cls: 'en', html: tw(l.t) })])); });
    } });
    c.read_items.forEach(function (it, k) { sc.push({ kind: 'mc', part: 'A', step: 'A. اقرأ · ' + (k + 1) + '/5', q: it.q, options: it.options, answer: it.answer, ctx: ctxLines(c.reading, it.q, it.options, it.answer), ctxAll: c.reading }); });
    sc.push({ kind: 'pairs', part: 'A', four: true, step: 'B. صِل (1)', pairs: c.words.slice(0, 4) });
    sc.push({ kind: 'pairs', part: 'A', four: true, step: 'B. صِل (2)', pairs: c.words.slice(4, 8) });
    c.box.items.forEach(function (it, k) { sc.push({ kind: 'mc', part: 'A', step: 'C. الصندوق · ' + (k + 1) + '/4', intro: 'الصندوق: ' + c.box.words.join(' · '), q: it, qar: (c.box.items_ar || [])[k], options: c.box.words, answer: c.box.words.indexOf(c.box.answers[k]) }); });
    c.grammar.forEach(function (it, k) { sc.push({ kind: 'mc', part: 'A', step: 'D. القواعد · ' + (k + 1) + '/4', q: it.q, qar: it.ar, options: it.options, answer: it.answer }); });
    c.func.forEach(function (it, k) { sc.push({ kind: 'mc', part: 'A', step: 'E. ماذا تقول؟ · ' + (k + 1) + '/4', q: it.q, options: it.options, answer: it.answer }); });
    c.spell.forEach(function (it, k) { sc.push({ kind: 'type', part: 'F', step: 'F. الإملاء · ' + (k + 1) + '/10', intro: 'اختر الكلمة الكاملة الصحيحة:', pattern: it.pattern, answer: it.answer, words: [it.answer] }); });
    c.dictation.forEach(function (w, k) { sc.push({ kind: 'type', part: 'F', step: 'F. الإملاء · ' + (k + 6) + '/10', intro: 'استمع واختر الكتابة الصحيحة:', listen: true, answer: w, words: [w] }); });
    var a = 0, f = 0, missedW = [];
    runner({ screens: sc, quit: stage1,
      onResult: function (sx, ok) {
        if (sx.part === 'F') { if (ok) f++; else missedW.push(sx.answer.toLowerCase()); }
        else if (sx.part === 'A') { if (sx.kind === 'pairs') a += ok ? 4 : 2; else if (ok) a++; }
      },
      finish: function () {
        var passed = a >= c.passmark && f >= c.spell_pass;
        var prev = S.c[c.id];
        S.c[c.id] = { a: prev && prev.passed && prev.a > a ? prev.a : a, f: prev && prev.passed && prev.f > f ? prev.f : f, passed: passed || !!(prev && prev.passed), tries: ((prev && prev.tries) || 0) + 1, date: Date.now(), lastA: a, lastF: f };
        if (!passed) addMissed(missedW);
        S.badges = S.badges || {}; var cpNew = passed && !S.badges[c.id]; if (passed) S.badges[c.id] = 'cp';
        touchStreak(); if (passed) S.xp += 30; save();
        if (passed) { sfx('fanfare'); setTimeout(function () { celebrate(true); }, 50); } else sfx('fail');
        render([h('div', { cls: 'card center' }, [h('div', { cls: passed ? 'jump' : '' }, [panda(passed ? 'happy' : 'sad', 96)]), h('div', { cls: 'big' }, [passed ? '🏆' : '📘']),
          cpNew ? h('div', { cls: 'unlock' }, [h('span', { cls: 'medal gold', style: 'width:74px;height:74px;font-size:30px' }, ['🏆']), ar('وسام جديد: ' + c.id.replace('Checkpoint', 'المحطة'))]) : null,
          h('h2', null, [passed ? 'نجحت! انفتحت القطع التالية' : 'ما عبرت المحطة هالمرة']),
          ar('الأقسام A–E: ' + a + ' من 25 (النجاح ' + c.passmark + ') · الإملاء: ' + f + ' من 10 (النجاح ' + c.spell_pass + ')'),
          passed ? null : ar('الكلمات اللي غلطت بيها راحت للمراجعة. راجعها ثم أعِد المحطة.'),
          h('button', { cls: 'btn wide', on: { click: stage1 } }, ['متابعة'])])]);
      } });
  }

  // ---------- share progress ----------
  function profileScreen() {
    var lessons = Object.keys(S.p).length, cps = Object.keys(S.c).filter(function (k) { return S.c[k].passed; }).length, legs = Object.keys(S.p).filter(function (k) { return S.p[k].leg; }).length;
    var perfect = Object.keys(S.p).filter(function (k) { return S.p[k].score === 100; }).length, since = S.created ? new Date(S.created) : null, best = Math.max(S.bestStreak || 0, S.streak || 0);
    var stat = function (ic, n, t) { return h('div', { cls: 'pstat' }, [h('span', { cls: 'pic' }, [ic]), h('b', null, [String(n)]), h('small', null, [t])]); };
    var ach = [['🔥', 'سلسلة 3 أيام', best >= 3], ['🔥', 'سلسلة 7 أيام', best >= 7], ['📚', '10 دروس', lessons >= 10], ['📚', '50 درس', lessons >= 50],
      ['⭐', '100 نقطة', S.xp >= 100], ['⭐', '1000 نقطة', S.xp >= 1000], ['🎯', 'درس بلا غلط', perfect >= 1], ['🧠', '50 كلمة ثابتة', strongWords() >= 50], ['🏁', 'عبرت محطة', cps >= 1], ['🏆', 'تحدي أسطوري', legs >= 1]];
    render([h('div', { cls: 'hdr' }, [h('button', { cls: 'x', on: { click: home } }, ['→']), h('b', null, ['👤 ملفي'])]),
      h('div', { cls: 'card center prof' }, [panda('happy', 90), h('h2', null, [S.name]), S.cls ? ar(S.cls) : null, since ? h('div', { cls: 'mut' }, ['معنا من ' + since.getFullYear() + '/' + (since.getMonth() + 1) + '/' + since.getDate()]) : null]),
      h('div', { cls: 'pgrid' }, [stat('⭐', S.xp, 'كل النقاط'), stat('📅', weekXp(), 'نقاط هذا الأسبوع'), stat('🔥', S.streak, 'أيام متتالية'), stat('🏔️', best, 'أطول سلسلة'), stat('📚', lessons, 'دروس خلّصتها'), stat('👑', crownsTotal(), 'تيجان'), stat('🔤', wordsLearned(), 'كلمة تعلّمتها'), stat('🧠', strongWords(), 'كلمة ثابتة'), stat('🏁', cps, 'محطات عبرتها'), stat('🏆', legs, 'تحدي أسطوري')]),
      h('div', { cls: 'card' }, [h('b', null, ['الإنجازات']), h('div', { cls: 'achs' }, ach.map(function (x) { return h('div', { cls: 'ach' + (x[2] ? ' got' : '') }, [h('span', null, [x[2] ? x[0] : '🔒']), h('small', null, [x[1]])]); }))]),
      h('div', { cls: 'pgrid' }, [stat('🎯', S.ans && S.ans.t ? Math.round(100 * S.ans.r / S.ans.t) + '%' : '–', 'دقة الأجوبة'), stat('💎', S.gems || 0, 'جواهر'), stat('❄️', S.freeze || 0, 'تجميد السلسلة'), stat('❤️', S.refill || 0, 'تعبئة قلوب')]),
      h('div', { cls: 'card' }, [h('b', null, ['القطع اللي خلّصتها (' + lessons + ' من ' + D.passages.length + ')']), h('div', { cls: 'pdone' }, D.passages.map(function (q) { var r = S.p[q.id]; return h('span', { cls: 'pchip' + (r ? ' got' : ''), title: q.title }, [q.id.replace('S1-', ''), r ? h('small', null, [(r.score != null ? r.score + '%' : '✔') + (r.crowns ? ' 👑' + r.crowns : '')]) : null]); }))]),
      h('div', { cls: 'card' }, [h('b', null, ['نقاطي بالدوري أسبوع بأسبوع']), (function () { var hs = (S.lgh || []).concat([{ k: weekKey(), wx: weekXp(), now: true }]).slice(-8), mx = Math.max.apply(null, hs.map(function (x) { return x.wx; }).concat([1]));
        return h('div', { cls: 'lgh' }, hs.map(function (x) { return h('div', { cls: 'lghb' + (x.now ? ' now' : '') }, [h('i', { style: 'height:' + Math.max(4, Math.round(90 * x.wx / mx)) + 'px' }), h('b', null, [String(x.wx)]), h('small', null, [x.now ? 'هذا الأسبوع' : x.k.split('-').slice(1).join('/')])]); })); })()]),
      badgesRow()]);
  }
  // ---------- gem shop: gems only, nothing bought with money ----------
  var SHOP = [
    { id: 'freeze', ic: '❄️', t: 'تجميد السلسلة', d: 'يحفظ سلسلتك إذا فاتك يوم. تكدر تخلي 2 بالأكثر.', g: 20, can: function () { return (S.freeze || 0) < 2; }, buy: function () { S.freeze = (S.freeze || 0) + 1; } },
    { id: 'refill', ic: '❤️', t: 'تعبئة قلوب', d: 'إذا خلصت القلوب بالدرس، تنملي وتكمّل بدون ما تعيد.', g: 15, can: function () { return (S.refill || 0) < 3; }, buy: function () { S.refill = (S.refill || 0) + 1; } }
  ];
  var OUTFITS = [['🎩', 'قبعة', 30], ['🧢', 'كاب', 30], ['🎓', 'قبعة التخرج', 40], ['👑', 'تاج', 60], ['🕶️', 'نظارة', 35], ['🎀', 'شريطة', 30], ['⚽', 'كرة', 35], ['🎧', 'سماعة', 40]];
  var BUDDIES = [['x_c3_teacher', 'المعلم'], ['x_c3_student', 'الطالب'], ['x_c3_guide', 'المرشد'], ['x_c3_doctor', 'الطبيب'], ['x_c3_girl_headphones', 'البنت'], ['x_c3_photographer', 'المصوّر'], ['x_c3_farmer', 'الفلاح']];
  function shopScreen(msg) {
    if (typeof msg !== 'string') msg = ''; S.owned = S.owned || {};
    var pay = function (g, fn, what) { if ((S.gems || 0) < g) { sfx('bad'); shopScreen('ما عندك جواهر كافية. خلّص دروس وكمّل المهمات اليومية حتى تجمع.'); return; } S.gems -= g; fn(); save(); sfx('reward'); fx3('reward'); shopScreen('✔ ' + what); };
    var item = function (ic, t, d, g, ok, onBuy, label) { return h('div', { cls: 'shopi' + (ok ? '' : ' off') }, [h('span', { cls: 'shic' }, [ic]), h('div', { cls: 'shtx' }, [h('b', null, [t]), d ? h('small', null, [d]) : null]),
      h('button', { cls: 'btn shbuy', disabled: ok ? null : 'disabled', on: { click: function () { if (ok) onBuy(); } } }, [label || h('span', { html: gemSvg(16) + ' ' + g })])]); };
    var sec1 = SHOP.map(function (x) { var ok = x.can(); return item(x.ic, x.t + (x.id === 'freeze' ? ' (عندك ' + (S.freeze || 0) + ')' : ' (عندك ' + (S.refill || 0) + ')'), x.d, x.g, ok, function () { pay(x.g, x.buy, x.t); }, ok ? null : 'وصلت الحد'); });
    var sec2 = OUTFITS.map(function (o) { var own = S.owned['o' + o[0]], on = S.outfit === o[0];
      return item(o[0], o[1] + ' للباندا', on ? 'لابسها هسه' : own ? 'عندك. اضغط حتى تلبسها' : '', o[2], true, function () { if (own) { S.outfit = on ? '' : o[0]; save(); shopScreen(on ? 'شلتها' : '✔ لبستها'); } else pay(o[2], function () { S.owned['o' + o[0]] = 1; S.outfit = o[0]; }, o[1]); }, on ? 'شيلها' : own ? 'البسها' : null); });
    var sec3 = BUDDIES.map(function (b) { var own = S.owned['b' + b[0]], on = S.buddy === b[0];
      var av = h('span', { cls: 'shic bud', style: 'width:52px;height:52px' }); if (window.lottie && !window.__ITQAN_TEST && !calm()) setTimeout(function () { lottieFx('people', { code: b[0], into: av, size: 52, loop: true, ms: 120000 }); }, 50);
      var el = item('', b[1], on ? 'يبدي وياك كل درس' : own ? 'عندك. اختاره حتى يبدي وياك كل درس' : 'رفيقك بأول كل درس', 50, true, function () { if (own) { S.buddy = on ? '' : b[0]; save(); shopScreen(on ? 'رجع الرفيق يتبدّل' : '✔ ' + b[1] + ' يبدي وياك'); } else pay(50, function () { S.owned['b' + b[0]] = 1; S.buddy = b[0]; }, b[1]); }, on ? 'إلغاء' : own ? 'اختاره' : null);
      el.replaceChild(av, el.firstChild); return el; });
    render([h('div', { cls: 'hdr' }, [h('button', { cls: 'x', on: { click: home } }, ['→']), h('b', null, ['🛒 المتجر']), h('span', { style: 'margin-inline-start:auto' }, [gemTag()])]),
      msg ? h('div', { cls: 'card center shmsg' }, [ar(msg)]) : null,
      h('div', { cls: 'card' }, [h('b', null, ['تساعدك بالدروس']), h('div', null, sec1)]),
      h('div', { cls: 'card' }, [h('b', null, ['ملابس الباندا']), h('div', null, sec2)]),
      h('div', { cls: 'card' }, [h('b', null, ['رفيقك 3D بأول الدرس']), h('div', null, sec3)]),
      h('div', { cls: 'mut center', style: 'margin:6px 0 16px' }, ['كل شي هنا بالجواهر اللي تجمعها بالتعلّم. ماكو فلوس ولا شراء حقيقي.'])]);
  }
  function leagueScreen(all) { // class league on this phone from progress codes: this week, or all time
    S.league = S.league || {}; all = all === true;
    var me = { n: S.name, c: S.cls, wx: all ? S.xp : weekXp(), me: true };
    var ta = h('textarea', { placeholder: 'ITQ1:...' });
    var rows = Object.keys(S.league).map(function (k) { var o = S.league[k]; return { n: o.n, c: o.c, wx: all ? (o.xp || 0) : o.wk === weekKey() ? (o.wx || 0) : 0 }; }).concat([me]).sort(function (x, y) { return y.wx - x.wx; });
    var tbl = h('div', { cls: 'league' }, rows.map(function (r, k) { return h('div', { cls: 'lrow' + (r.me ? ' me' : '') }, [h('span', { cls: 'lpos' }, [k < 3 ? ['🥇', '🥈', '🥉'][k] : String(k + 1)]), h('b', null, [r.n + (r.me ? ' (أنت)' : '')]), h('span', { cls: 'lxp' }, [r.wx + ' XP'])]); }));
    render([h('div', { cls: 'hdr' }, [h('button', { cls: 'x', on: { click: home } }, ['→']), h('b', null, ['🏅 دوري الصف'])]),
      h('div', { cls: 'row tabs' }, [h('button', { cls: 'btn' + (all ? ' ghost' : ''), on: { click: function () { leagueScreen(); } } }, ['هذا الأسبوع']), h('button', { cls: 'btn' + (all ? '' : ' ghost'), on: { click: function () { leagueScreen(true); } } }, ['كل الوقت'])]),
      h('div', { cls: 'card' }, [ar(all ? 'الترتيب بكل نقاطكم من البداية.' : 'الدوري يرتّب أصدقاءك بنقاط هذا الأسبوع (يبدأ كل سبت). ما يحتاج إنترنت: كل واحد يرسل رمز تقدّمه من «أرسل تقدّمي للمعلم»، وأنت تلصقه هنا.')]), tbl,
      h('div', { cls: 'card' }, [ar('الصق رمز صديقك (يبدأ بـ ITQ1:)، كل رمز بسطر:'), ta, h('div', { cls: 'row', style: 'margin:8px 0 0' }, [h('button', { cls: 'btn', on: { click: function () {
        ta.value.split(/\s+/).filter(Boolean).forEach(function (c) { try { var o = JSON.parse(decodeURIComponent(escape(atob(c.slice(5))))); if (o.n && o.n !== S.name) S.league[(o.c || '') + '|' + o.n] = { n: o.n, c: o.c, wx: o.wx || 0, wk: o.wk || '', t: o.t, xp: o.xp || 0, st: o.st || 0 }; } catch (e) {} });
        save(); leagueScreen(all); } } }, ['أضف']), h('button', { cls: 'btn ghost', on: { click: shareScreen } }, ['رمزي'])])])]);
  }
  function reminderScreen() { // a phone calendar alarm: the honest daily reminder a web app can set without a server
    var tm = h('input', { type: 'time', value: S.remindAt || '17:00', style: 'font-size:22px;padding:6px 10px;border-radius:12px' });
    var mk = function () {
      var t = (tm.value || '17:00').split(':'), d = new Date(), p2 = function (n) { return ('0' + n).slice(-2); };
      var st = d.getFullYear() + p2(d.getMonth() + 1) + p2(d.getDate()) + 'T' + p2(t[0]) + p2(t[1]) + '00';
      var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Itqan//Reminder//AR', 'BEGIN:VEVENT', 'UID:itqan-daily-' + Date.now() + '@itqan', 'DTSTAMP:' + st, 'DTSTART:' + st, 'DURATION:PT10M', 'RRULE:FREQ=DAILY', 'SUMMARY:Itqan English', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Itqan English', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      S.remindAt = tm.value; save();
      if (window.ItqanAndroid && window.ItqanAndroid.addDailyReminder) { window.ItqanAndroid.addDailyReminder(+t[0], +t[1]); return; } // inside the Android app: open the phone calendar with a daily event
      var a2 = document.createElement('a'); a2.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics); a2.download = 'itqan-reminder.ics'; document.body.appendChild(a2); a2.click(); a2.remove();
    };
    render([h('div', { cls: 'hdr' }, [h('button', { cls: 'x', on: { click: home } }, ['→']), h('b', null, ['⏰ تذكير يومي'])]),
      h('div', { cls: 'card center' }, [ar('اختر الوقت، واضغط «أضف للتقويم». ينزل ملف صغير، افتحه وأضفه لتقويم الموبايل، فيرن التقويم كل يوم بهذا الوقت.'), h('div', { style: 'margin:12px 0' }, [tm]),
        h('button', { cls: 'btn wide', on: { click: mk } }, ['📅 أضف للتقويم']),
        h('div', { cls: 'mut', style: 'margin-top:8px' }, ['التقويم هو الطريقة الأكيدة: يرن حتى لو التطبيق مسدود.'])]),
      h('div', { cls: 'card center' }, [h('b', null, ['🔔 إشعار من التطبيق']), ar(!('Notification' in window) ? 'هذا المتصفح ما يدعم الإشعارات. استعمل التقويم فوق.' : Notification.permission === 'granted' ? 'الإشعارات مسموحة. إذا ثبّتت التطبيق على الشاشة الرئيسية، الموبايل يكدر يذكّرك بوقتك حتى لو التطبيق مسدود، إذا سمح بهذا. وكل ما تفتح التطبيق بعد وقتك وما دارست، يذكّرك.' : Notification.permission === 'denied' ? 'الإشعارات ممنوعة من إعدادات المتصفح. استعمل التقويم فوق.' : 'اسمح بالإشعارات حتى يذكّرك التطبيق بوقتك.'),
        ('Notification' in window && Notification.permission !== 'denied') ? h('button', { cls: 'btn wide', style: 'margin-top:8px', on: { click: function () { S.remindAt = tm.value; save(); remindSync(); Notification.requestPermission().then(function (pm) { if (pm === 'granted') { notifyNow('Itqan English', 'هكذا يطلع التذكير بوقت ' + tm.value + ' كل يوم 🐼'); remindSync(); } reminderScreen(); }); } } }, [Notification.permission === 'granted' ? '🔔 جرّب الإشعار' : '🔔 اسمح بالإشعارات']) : null]),
      h('div', { cls: 'card center' }, [h('b', null, ['📌 تذكير داخل التطبيق']), ar('كل ما تفتح التطبيق بعد ' + (S.remindAt || tm.value) + ' وما دارست اليوم، يطلع لك شريط فوق.'), h('label', { cls: 'row', style: 'justify-content:center;gap:8px;margin-top:6px' }, [(function () { var cb = h('input', { type: 'checkbox' }); cb.checked = S.remindIn !== false; cb.addEventListener('change', function () { S.remindIn = cb.checked; save(); }); return cb; })(), h('span', null, ['شغّال'])])])]);
  }
  function toast(t) { var el = h('div', { cls: 'toast' }, [t]); document.body.appendChild(el); setTimeout(function () { el.remove(); }, 2600); }
  function notifyNow(title, body) {
    try { if (navigator.serviceWorker && navigator.serviceWorker.ready) { navigator.serviceWorker.ready.then(function (r) { r.showNotification(title, { body: body, icon: 'icon-192.png', badge: 'icon-192.png', tag: 'itqan-daily', lang: 'ar', dir: 'rtl' }); }).catch(function () { new Notification(title, { body: body, icon: 'icon-192.png' }); }); }
      else new Notification(title, { body: body, icon: 'icon-192.png' }); } catch (e) {}
  }
  function remindSync() { // hand the reminder time to the offline worker and ask the phone for a daily wake-up (only installed apps, where the phone allows)
    try { if (window.caches) caches.open('itqan-remind').then(function (c) { c.put('./__remind', new Response(JSON.stringify({ at: S.remindAt || '', last: S.lastDay || '', name: S.name || '' }), { headers: { 'Content-Type': 'application/json' } })); }); } catch (e) {}
    try { if (navigator.serviceWorker) navigator.serviceWorker.ready.then(function (r) { if (r.periodicSync && S.remindAt) r.periodicSync.register('itqan-remind', { minInterval: 6 * 3600 * 1000 }).catch(function () {}); }); } catch (e) {}
  }
  function remindCheck() { // on opening the app: past the chosen time and nothing done today -> banner, and a notification if allowed
    if (!S.remindAt || S.lastDay === today()) return;
    var t = S.remindAt.split(':'), d = new Date(); if (d.getHours() * 60 + d.getMinutes() < (+t[0]) * 60 + (+t[1])) return;
    if (S.remindIn !== false && !document.querySelector('.rembar')) { var b = h('div', { cls: 'rembar' }, [h('span', null, ['⏰ هذا وقت دراستك اليوم! درس واحد يحفظ سلسلتك 🔥']), h('button', { cls: 'x', on: { click: function () { b.remove(); } } }, ['×'])]); var ap = document.getElementById('app'); if (ap) ap.insertBefore(b, ap.firstChild); }
    if (S.remNote !== today() && window.Notification && Notification.permission === 'granted') { S.remNote = today(); save(); notifyNow('Itqan English', 'هذا وقت دراستك اليوم. درس واحد يحفظ سلسلتك 🔥'); }
  }
  function progressCode() {
    var o = { n: S.name, c: S.cls, xp: S.xp, st: S.streak, t: Date.now(), p: {}, k: {}, m: Object.keys(S.wd || {}).filter(function (w) { return S.wd[w].x > 0 && recallOf(w) <= 0.5; }), ms: strongWords(), pl: S.placement ? S.placement.open.length : null, wx: weekXp(), wk: weekKey(), lg: Object.keys(S.p).filter(function (k) { return S.p[k].leg; }).length };
    Object.keys(S.p).forEach(function (id) { o.p[id] = [S.p[id].score, S.p[id].crowns, S.p[id].tries, S.p[id].date]; });
    Object.keys(S.c).forEach(function (id) { o.k[id] = [S.c[id].a, S.c[id].f, S.c[id].passed ? 1 : 0, S.c[id].tries, S.c[id].date]; });
    try { if (window.ITQAN_PH_UI && window.ITQAN_PH_UI.summary && S.ph) o.ph = window.ITQAN_PH_UI.summary(); } catch (e) {} // optional phonics, summary only
    return 'ITQ1:' + btoa(unescape(encodeURIComponent(JSON.stringify(o))));
  }
  function shareScreen() {
    var code = progressCode();
    var ta = h('textarea', { readonly: 'readonly' }, [code]);
    render([h('div', { cls: 'hdr' }, [h('button', { cls: 'x', on: { click: home } }, ['→']), h('b', null, ['أرسل تقدّمي للمعلم'])]),
      h('div', { cls: 'card' }, [ar('هذا رمز تقدّمك. أرسله لمعلمك (واتساب أو تيليگرام)، والمعلم يلصقه بلوحة المعلم.'), h('div', { style: 'height:8px' }), ta,
        h('div', { cls: 'row', style: 'margin:10px 0 0' }, [
          h('button', { cls: 'btn', on: { click: function () { if (navigator.share) navigator.share({ text: code }).catch(function () {}); else { ta.select(); document.execCommand('copy'); } } } }, ['مشاركة']),
          h('button', { cls: 'btn ghost', on: { click: function () { ta.select(); try { navigator.clipboard.writeText(code); } catch (e) { document.execCommand('copy'); } } } }, ['نسخ'])
        ])])]);
  }

  window.__itqan = { S: function () { return S; }, SEQ: SEQ, h: h, render: render, home: home, save: save, speak: speak, speakQueue: speakQueue, stopAll: stopAll, sfx: sfx, celebrate: celebrate, touchStreak: touchStreak, addGems: addGems, en: en, ar: ar, shuffle: shuffle };
  home();
})();
