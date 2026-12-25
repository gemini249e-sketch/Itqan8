/* Itqan Phonics (optional section), Stage 1 batch 1. Data: phonics.js (window.ITQAN_PH). Uses the app helpers in window.__itqan.
   Kept apart from the lessons: it never touches S.p, S.c, unlocking or the stage progress. */
(function () {
  'use strict';
  var P = window.ITQAN_PH, I = window.__itqan;
  if (!P || !I) return;
  var MORE = window.ITQAN_PH_MORE; if (MORE && MORE.lessons) P.lessons = P.lessons.concat(MORE.lessons);
  var STAGES = [[1, 'المرحلة 1', 'Starters'], [2, 'المرحلة 2', 'Explorers'], [3, 'المرحلة 3', 'Communicators'], [4, 'المرحلة 4', 'Achievers']];
  function lStage(l) { return l.stage || 1; }
  var h = I.h, ar = I.ar, en = I.en;
  var css = '.phx .phbig{font-size:64px;font-weight:800;text-align:center;direction:ltr;margin:6px 0;color:#111}' +
    '.phx .phhi{color:#e11d48}.phx .phrow{display:flex;gap:8px;align-items:center;margin:8px 0}' +
    '.phx .phsnd{min-width:52px;height:52px;border-radius:14px;border:1.5px solid #c4b5fd;background:#f5f3ff;font-size:22px}' +
    '.phx .phopt{flex:1;padding:14px;border-radius:14px;border:1.5px solid #e5e7eb;font-size:18px;text-align:center;background:#fff}' +
    '.phx .phopt.en{direction:ltr;font-size:22px;font-weight:700}.phx .phopt.ok{border-color:#16a34a;background:#dcfce7}.phx .phopt.bad{border-color:#dc2626;background:#fee2e2}' +
    '.phx .phbox{display:flex;gap:8px;justify-content:center;direction:ltr;margin:14px 0}' +
    '.phx .phbox button{width:64px;height:72px;border-radius:14px;border:2px solid #93c5fd;font-size:34px;font-weight:800;background:#eff6ff}' +
    '.phx .phbox button.hi{border-color:#e11d48;color:#e11d48;background:#fff1f2}' +
    '.phx .phq{font-size:18px;font-weight:700;margin:10px 16px}.phx .phfb{margin:10px 16px;font-size:17px;font-weight:700}' +
    '.phx .phline{font-size:24px;direction:ltr;text-align:center;margin:10px 0;font-weight:700}.phx .phsrc{font-size:12px;color:#6b7280;text-align:center}' +
    '.phx .phsec{margin:14px 16px 4px;font-weight:800;font-size:17px}.phx .phnode{display:flex;align-items:center;gap:10px;margin:6px 16px;padding:12px 14px;border-radius:16px;border:1.5px solid #e5e7eb;width:calc(100% - 32px);text-align:right;background:#fff}' +
    '.phx .phnode .dot{width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;flex:none}' +
    '.phx .phnode .r{margin-inline-start:auto;font-size:13px;color:#6b7280}.phx .phnode.cur{border-color:#7c3aed;box-shadow:0 0 0 3px #ede9fe}' +
    '.phx .phtiles{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0}.phx .phtile{position:relative}' +
    '.phx .phtile .phopt{width:100%;padding:10px 4px;display:flex;flex-direction:column;align-items:center;gap:2px}' +
    '.phx .phpic{font-size:44px;line-height:1.1}.phx .phpic img{width:56px;height:56px}.phx .phw{direction:ltr;font-size:20px;font-weight:800;color:#111}.phx .phar{font-size:12px;color:#6b7280}' +
    '.phx .phtile .phsnd{position:absolute;top:4px;left:4px;min-width:30px;height:30px;font-size:15px;border-radius:10px;z-index:2}' +
    '.phx .phprompt{text-align:center;font-size:64px;line-height:1.1;margin:4px 0}.phx .phprompt img{width:84px;height:84px}' +
    '.phx .phslots{display:flex;gap:8px;justify-content:center;direction:ltr;margin:10px 0}.phx .phslots span{width:52px;height:60px;border-bottom:3px solid #7c3aed;font-size:34px;font-weight:800;text-align:center}' +
    '.phx .phpool{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;direction:ltr}.phx .phpool button{width:56px;height:60px;border-radius:14px;border:2px solid #fbbf24;background:#fffbeb;font-size:30px;font-weight:800}.phx .phpool button[disabled]{opacity:.25}' +
    '.phx .phbins{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}.phx .phbins .phopt{font-size:26px;font-weight:800;direction:ltr;padding:18px}' +
    '.phx canvas{display:block;margin:8px auto;border:2px dashed #c4b5fd;border-radius:16px;touch-action:none;background:#fff}.phx .phgoal{background:#f5f3ff;border-radius:14px;padding:10px 12px;margin:6px 0}' +
    '.phx .phface{font-size:40px;padding:8px 14px;border-radius:14px;border:1.5px solid #e5e7eb;background:#fff}' +
    '.phx .phv{color:#d97706}.phx .phslots span.v,.phx .phbox button.v{border-color:#f59e0b;background:#fffbeb}.phx .phpool button.v{color:#d97706}' +
    '.phx .phmn{position:relative;display:inline-block;font-size:150px;font-weight:900;line-height:1.05;direction:ltr;font-family:Arial,Helvetica,sans-serif}.phx .phmnb{color:#111}' +
    '.phx .phmnf{position:absolute;left:0;top:0;color:transparent;-webkit-background-clip:text;background-clip:text;background-size:cover;background-position:center}' +
    '.phx .phmne{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:80px;pointer-events:none}.phx .phmne img{width:90px;height:90px}' +
    '.phx .phmouth{display:flex;align-items:center;gap:10px;justify-content:center;margin:6px 0;font-size:14px;color:#374151}.phx .phmouth svg{width:74px;height:74px;flex:none}' +
    '.phx .puff{animation:phpuff 1s ease-in-out infinite;transform-origin:left center}@keyframes phpuff{0%,60%,100%{transform:rotate(0)}30%{transform:rotate(-28deg)}}' +
    '.phx .buzz{animation:phbuzz .18s linear infinite}@keyframes phbuzz{50%{transform:translateX(2px)}}' +
    '.phx .phrail{display:flex;gap:6px;justify-content:center;direction:ltr;margin:12px auto 0;padding:10px 14px;border-radius:18px;background:#f8fafc;border:2px solid #e5e7eb;touch-action:none;user-select:none;width:max-content}' +
    '.phx .phrc{position:relative;font-size:46px;font-weight:800;min-width:46px;text-align:center;color:#111;transition:color .15s}.phx .phrc.v{color:#d97706}.phx .phrc.on{color:#16a34a}' +
    '.phx .phdot{position:absolute;left:50%;bottom:-6px;width:10px;height:10px;margin-left:-5px;border-radius:50%;background:#7c3aed}.phx .phrc.on .phdot{background:#16a34a}' +
    '.phx .phltr{text-align:center;direction:ltr;color:#16a34a;font-size:26px;animation:phltr 1.4s ease-in-out infinite}@keyframes phltr{0%{transform:translateX(-40px);opacity:.3}100%{transform:translateX(40px);opacity:1}}' +
    '.phx .phopt.ok{animation:phpop .35s ease}@keyframes phpop{50%{transform:scale(1.06)}}.phx .phslots.bare span{border-bottom-color:transparent}' +
    '.phx .phheart{color:#e11d48;font-size:13px;vertical-align:super}.phx .phadult{background:#ecfeff;border:1.5px solid #67e8f9;border-radius:16px;padding:12px;margin:10px 16px}' +
    '.stage.phbtn{border-style:dashed;background:#fffbeb;border-color:#f59e0b}';
  var stl = document.createElement('style'); stl.textContent = css; document.head.appendChild(stl);
  var PHPIC = {pin:'📌',bin:'🗑️',few:'🤏',view:'🏞️',safe:'🛡️',save:'💾',bad:'👎',fan:'🪭',beg:'🙏',hit:'🥊',pea:'🫛',bee:'🐝',bear:'🐻',pear:'🍐',van:'🚐',back:'🔙',bit:'🤏',but:'🔄',can:'💪',cap:'🧢',cup:'☕',end:'🏁',frog:'🐸',fun:'🎉',get:'🤲',hop:'🐇',in:'📥',it:'👉',jam:'🍓',jug:'🫗',king:'👑',let:'🙌',lot:'🔢',not:'🚫',nut:'🥜',off:'📴',on:'🔛',pack:'🎒',pet:'🐶',quiet:'🤫',run:'🏃',set:'🧩',sit:'🪑',stop:'🛑',tin:'🥫',top:'🔝',up:'⬆️',us:'👫',very:'💯',we:'👨‍👩‍👧',win:'🏆',hot:'🔥'};
  function picOf(w) { return PHPIC[w] || (window.ITQAN_PIC && window.ITQAN_PIC(w)) || '🔤'; }
  function promptPic(w) { return h('div', { cls: 'phprompt' }, [picOf(w)]); }
  var HAVE3 = {}; (window.ITQAN_E3D || []).forEach(function (n) { HAVE3[n] = 1; });
  function img3d(e) { try { var c = Array.from(e).map(function (x) { return x.codePointAt(0).toString(16); }).join('-'), a = [c, c.replace(/-fe0f/g, ''), c + '-fe0f']; for (var i = 0; i < a.length; i++) if (HAVE3[a[i]]) return 'img3d/' + a[i] + '.webp'; } catch (e2) {} return null; }
  function isV(g) { return /^[aeiou]/.test(g); }
  function vowelSpan(w) { var sp = h('span', { style: 'direction:ltr' }, []); String(w).split('').forEach(function (c) { sp.appendChild(isV(c) ? h('span', { cls: 'phv' }, [c]) : document.createTextNode(c)); }); return sp; }
  // mouth pictures (8 shapes, after Boyer & Ehri, 2011), drawn for Itqan
  var MOUTH = { p: 'lips', b: 'lips', m: 'lips', f: 'teeth', v: 'teeth', 'θ': 'tongue', 'ð': 'tongue', t: 'tip', d: 'tip', n: 'tip', l: 'tip', s: 'tip', z: 'tip', ks: 'back', k: 'back', 'ɡ': 'back', 'ŋ': 'back', h: 'open', 'æ': 'open', 'ɑ': 'open', 'ʌ': 'open', 'ɪ': 'smile', 'ɛ': 'smile', j: 'smile', A: 'smile', I: 'open', w: 'round', kw: 'round', 'ʊ': 'round', O: 'round', 'ɹ': 'round', 'ʃ': 'pout', 'ʧ': 'pout', 'ʤ': 'pout' };
  var MTIP = { lips: 'الشفتين يتسكرن وبعدين ينفتحن', teeth: 'سنونك الفوگ على شفتك التحت', tongue: 'لسانك بين سنونك', tip: 'رأس لسانك ورا سنونك الفوگ', back: 'الصوت يطلع من ورا بالحلگ', open: 'افتح حلگك', smile: 'ابتسم وحلگك نص مفتوح', round: 'دوّر شفتيك', pout: 'شفتيك لگدّام' };
  var MNOTE = { p: '💨 بيها نفخة هوا: الورقة تتحرك.', b: '🔇 بدون نفخة، وحلگك يرتج شوي.', f: 'بدون رجّة بالحلگ.', v: '〰️ حلگك يرتج، حط إيدك على رگبتك وحس.' };
  function mouthEl(ph) {
    var c = MOUTH[ph]; if (!c) return null;
    var M = { lips: '<path d="M22 46 Q37 50 52 46" stroke="#be123c" stroke-width="5" fill="none" stroke-linecap="round"/>',
      teeth: '<path d="M22 44 Q37 54 52 44 Q37 50 22 44Z" fill="#be123c"/><rect x="27" y="40" width="20" height="6" rx="2" fill="#fff" stroke="#9ca3af"/>',
      tongue: '<ellipse cx="37" cy="47" rx="14" ry="6" fill="#7f1d1d"/><rect x="27" y="41" width="20" height="4" fill="#fff"/><ellipse cx="37" cy="47" rx="7" ry="3" fill="#f472b6"/>',
      tip: '<ellipse cx="37" cy="47" rx="13" ry="5" fill="#7f1d1d"/><rect x="26" y="42" width="22" height="4" fill="#fff"/>',
      back: '<ellipse cx="37" cy="47" rx="12" ry="7" fill="#7f1d1d"/><ellipse cx="37" cy="51" rx="8" ry="3" fill="#f472b6"/>',
      open: '<ellipse cx="37" cy="48" rx="13" ry="11" fill="#7f1d1d"/><ellipse cx="37" cy="55" rx="8" ry="3" fill="#f472b6"/>',
      smile: '<path d="M20 44 Q37 58 54 44 Z" fill="#7f1d1d"/><rect x="25" y="44" width="24" height="3" fill="#fff"/>',
      round: '<ellipse cx="37" cy="48" rx="7" ry="7" fill="#7f1d1d" stroke="#be123c" stroke-width="3"/>',
      pout: '<ellipse cx="37" cy="48" rx="10" ry="7" fill="#7f1d1d" stroke="#be123c" stroke-width="4"/>' }[c];
    var extra = ph === 'p' ? '<rect class="puff" x="58" y="38" width="12" height="18" rx="2" fill="#fde68a" stroke="#d97706"/>' : ph === 'v' || ph === 'b' ? '<g class="buzz"><path d="M8 30 q3 3 0 6 q-3 3 0 6" stroke="#7c3aed" fill="none" stroke-width="2"/></g>' : '';
    var box = h('div', { cls: 'phmouth' }, []);
    box.innerHTML = '<svg viewBox="0 0 74 74"><circle cx="37" cy="37" r="33" fill="#fde7d4" stroke="#e5b896" stroke-width="2"/><circle cx="26" cy="27" r="3" fill="#374151"/><circle cx="48" cy="27" r="3" fill="#374151"/>' + M + extra + '</svg>';
    box.appendChild(h('span', null, ['👄 ' + MTIP[c] + (MNOTE[ph] ? ' · ' + MNOTE[ph] : '')]));
    return box;
  }
  function mnLetter(l, w) { // the keyword's picture inside the letter; it fades after 3 right answers on that letter (no fading picture once known)
    var e = picOf(w), u = img3d(e), c = (st().mn || {})[l] || 0, op = c < 1 ? 1 : c < 3 ? 0.35 : 0;
    var wrap = h('div', { cls: 'phmn', style: l.length > 1 ? 'font-size:' + (l.length > 2 ? 90 : 120) + 'px' : '' }, [h('span', { cls: 'phmnb' }, [l])]);
    if (op > 0) wrap.appendChild(u ? h('span', { cls: 'phmnf', style: 'background-image:url(' + u + ');opacity:' + op }, [l]) : h('span', { cls: 'phmne', style: 'opacity:' + (op * 0.45) }, [e]));
    return wrap;
  }
  function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function level() { var a = st().acc || []; if (a.length < 8) return 0; var r = a.reduce(function (x, y) { return x + y; }, 0) / a.length; return r < 0.7 ? 0 : r < 0.9 ? 1 : 2; }
  function letterOf(sc) { if (sc.k === 'firstletter' || sc.k === 'chain' || sc.k === 'missing') return sc.ans; if (sc.k === 'lettersound') return sc.l; if (sc.k === 'yesno') return sc.g; return null; }
  function secureLetters() { var g = st().g || {}, out = []; Object.keys(g).forEach(function (l) { var d = g[l], good = Object.keys(d).filter(function (k) { return d[k][1] >= 1 && d[k][0] / d[k][1] >= 0.9; }); if (good.length >= 2) out.push(l); }); return out; }
  function weakLetters() { var g = st().g || {}, out = []; Object.keys(g).forEach(function (l) { var r = 0, t = 0; Object.keys(g[l]).forEach(function (k) { r += g[l][k][0]; t += g[l][k][1]; }); if (t >= 2 && r / t < 0.7) out.push(l); }); return out; }
  function mastered(r) { if (!r || !r.days) return false; return Object.keys(r.days).filter(function (k) { return r.days[k] >= 90; }).length >= 2; }
  var COL = { pa: '#7c3aed', gpc: '#2563eb', hw: '#e11d48', syl: '#16a34a', mor: '#d97706' };
  var DAY = 864e5;
  window.ITQAN_PH_SND = { s: 's', a: 'æ', t: 't', p: 'p', i: 'ɪ', n: 'n', m: 'm', d: 'd', g: 'ɡ', o: 'ɑ', c: 'k', k: 'k', e: 'ɛ', u: 'ʌ', r: 'ɹ', h: 'h', b: 'b', f: 'f', l: 'l', j: 'ʤ', v: 'v', w: 'w', x: 'ks', y: 'j', z: 'z', qu: 'kw' };
  function st() { var S = I.S(); if (!S.ph) S.ph = { pl: null, p: {} }; if (!S.ph.p) S.ph.p = {}; return S.ph; }
  function sayW(w) { if (w) I.speak(w, 0.85, ''); }
  function sayPh(p) { if (p) I.speak(p, 0.85, 'PH'); }
  function SQ(list, done) { I.speakQueue((list || []).filter(function (x) { return x && (typeof x === 'string' ? x : x.t); }), done); }
  function sayPhs(list, then) { SQ((list || []).filter(function (p) { return p; }).map(function (p) { return { t: p, s: 'PH' }; }), then); }
  function L(id) { for (var i = 0; i < P.lessons.length; i++) if (P.lessons[i].id === id) return P.lessons[i]; return null; }
  function hdr(title, back) { return h('div', { cls: 'hdr' }, [h('button', { cls: 'x', on: { click: back } }, ['→']), h('b', null, [title])]); }
  function plOf(sg) { var S0 = st(); if (sg === 1) return S0.pl; return (S0.pls || {})[sg] || null; }
  function setPl(sg, v) { var S0 = st(); if (sg === 1) S0.pl = v; else { S0.pls = S0.pls || {}; S0.pls[sg] = v; } }
  function known(id) { var l0 = L(id), pl = plOf(l0 ? lStage(l0) : 1); return !!(pl && pl.known && pl.known.indexOf(id) >= 0); }
  function done(id) { var r = st().p[id]; return !!(r && r.best >= 80) || known(id); }
  // ---------- path ----------
  function path() {
    I.stopAll(); var S = st(), now = Date.now();
    var kids = [h('div', { cls: 'phx' }, [])], box = kids[0];
    var SG = S.stg || 1, LS = P.lessons.filter(function (l) { return lStage(l) === SG; });
    box.appendChild(hdr('🔤 فونكس · ' + STAGES[SG - 1][1], I.home));
    box.appendChild(h('div', { cls: 'row', style: 'margin:8px 16px;gap:6px;flex-wrap:wrap' }, STAGES.filter(function (x) { return P.lessons.some(function (l) { return lStage(l) === x[0]; }); }).map(function (x) {
      return h('button', { cls: 'btn' + (x[0] === SG ? '' : ' ghost'), style: 'padding:6px 10px;font-size:14px', on: { click: function () { S.stg = x[0]; I.save(); path(); } } }, [x[1] + ' · ' + x[2]]); })));
    box.appendChild(h('div', { cls: 'card' }, [ar('قسم اختياري لتقوية القراءة: نسمع الأصوات، نربطها بالحروف، ونقرأ كلمات الكتاب. ' + P.note + '.')]));
    var PLI = SG === 1 ? P.placement : (MORE && MORE.placement && MORE.placement[SG]) || [];
    if (!plOf(SG) && PLI.length) {
      box.appendChild(h('div', { cls: 'card' }, [ar('اختبار قصير يشوف شنو تعرف بهذي المرحلة، حتى ما تعيد الدروس اللي تعرفها.'),
        h('div', { cls: 'row', style: 'margin:10px 0 0' }, [h('button', { cls: 'btn', on: { click: function () { placement(SG); } } }, ['ابدأ الاختبار']),
          h('button', { cls: 'btn ghost', on: { click: function () { setPl(SG, { known: [], date: now }); I.save(); path(); } } }, ['أبدأ من الأول'])])]));
    }
    var due = LS.filter(function (l) { var r = S.p[l.id]; return r && r.due && r.due <= now; });
    if (due.length) box.appendChild(h('div', { cls: 'card' }, [ar('🔁 مراجعة اليوم: ' + due.map(function (l) { return l.title; }).join('، '))]));
    var sec = secureLetters(), wk = weakLetters();
    if (SG === 1 && (sec.length || wk.length)) box.appendChild(h('div', { cls: 'card' }, [sec.length ? ar('✅ حروف متقنة (90% بيومين): ' + sec.join(' ')) : null, wk.length ? ar('🔁 حروف تحتاج تمرين: ' + wk.join(' ')) : null]));
    var cur = null; LS.forEach(function (l) { if (!cur && !done(l.id)) cur = l.id; });
    Object.keys(P.skills).filter(function (sk) { return LS.some(function (l) { return l.skill === sk; }); }).forEach(function (sk, si) {
      var K = P.skills[sk]; box.appendChild(h('div', { cls: 'phsec', style: 'color:' + COL[sk] }, [(si + 1) + '. ' + K.ar + ' · ' + K.en]));
      LS.filter(function (l) { return l.skill === sk; }).forEach(function (l, i) {
        var r = S.p[l.id], right = known(l.id) && !r ? 'تعرفها' : r ? (mastered(r) ? '👑 أتقنته · ' : r.best >= 90 ? 'نجح مرة، يحتاج يوم ثاني · ' : '') + r.best + '%' : (l.id === cur ? 'التالي' : '');
        box.appendChild(h('button', { cls: 'phnode' + (l.id === cur ? ' cur' : ''), on: { click: function () { run(l); } } }, [
          h('span', { cls: 'dot', style: 'background:' + COL[sk] }, [String(i + 1)]),
          h('span', null, [h('b', null, [l.title]), h('div', { cls: 'en', style: 'font-size:13px;color:#6b7280' }, [l.en])]),
          h('span', { cls: 'r' }, [right])]));
      });
    });
    box.appendChild(h('div', { cls: 'mut center', style: 'margin:12px 16px 20px;font-size:12px' }, ['كل الكلمات والجمل من كتب المنهج. الأصوات المفردة مولّدة آليًا.']));
    I.render(kids);
  }
  // ---------- one screen ----------
  function optRow(o, onPick) { // a word option: picture, the English word, the Arabic small under it
    var b = h('button', { cls: 'phopt', on: { click: function () { onPick(b); } } }, [h('span', { cls: 'phpic' }, [picOf(o.w)]), h('span', { cls: 'phw' }, [o.w]), h('span', { cls: 'phar' }, [o.ar])]);
    return { row: h('div', { cls: 'phtile' }, [h('button', { cls: 'phsnd', on: { click: function (e) { e.stopPropagation(); sayW(o.w); } } }, ['🔊']), b]), btn: b };
  }
  var PROMPT = {
    rhyme: 'اسمع الكلمة. أي كلمة على قافيتها؟', pa_blend: 'اسمع الأصوات وادمجها. شنو الكلمة؟', count: 'اسمع الكلمة. كم صوت بيها؟',
    first: 'أي كلمة تبدأ بنفس صوت الكلمة؟', firstletter: 'اسمع الكلمة. تبدأ بأي حرف؟', lettersound: 'شنو صوت هذا الحرف؟',
    blend: 'اسمع الأصوات واختر الكلمة.', hearpick: 'اسمع الكلمة واختر كتابتها.', missing: 'اسمع الكلمة وأكمل الحرف الناقص.', pair: 'اسمع الكلمة واختر.'
  };
  function screen(sc, ctx, next) {
    var box = h('div', { cls: 'phx' }, []);
    box.appendChild(h('div', { cls: 'hdr' }, [h('button', { cls: 'x', on: { click: ctx.quit } }, ['✕']), h('div', { cls: 'prog' }, [h('i', { style: 'width:' + Math.round(100 * ctx.i / ctx.n) + '%' })])]));
    var body = h('div', { cls: 'card' }, []); box.appendChild(body);
    var fb = h('div', { cls: 'phfb' }, []), foot = h('div', { cls: 'row', style: 'margin:8px 16px 20px' }, []);
    function nextBtn(lbl) { foot.innerHTML = ''; foot.appendChild(h('button', { cls: 'btn', on: { click: next } }, [lbl || 'التالي'])); }
    var answered = false, tries = 0, replay = null, hintBox = h('div', null, []);
    function tph() { var l0 = letterOf(sc); if (sc.k === 'lettersound') return sc.ans; if (l0) return window.ITQAN_PH_SND[l0]; if (sc.k === 'pair' && sc.contrast) return window.ITQAN_PH_SND[sc.contrast.split('/')[sc.opts[0].w === sc.ans ? 0 : 1]]; return null; }
    function hint() { // replay the target, show how the mouth makes the sound
      hintBox.innerHTML = ''; var p0 = tph(), m0 = p0 && mouthEl(p0); if (m0) hintBox.appendChild(m0);
      setTimeout(function () { if (replay) replay(); else if (sc.w) sayW(sc.w.w); }, 250);
    }
    function check(val, btn, all, good, show) {
      if (answered) return; var ok = val === sc.ans;
      if (!ok && tries === 0 && btn && all.length >= 3) { // first miss: mark it, take two choices away, try again
        tries = 1; ctx.mark(false, sc); I.sfx('bad'); btn.classList.add('bad'); btn.disabled = true;
        var rest = all.filter(function (b) { return b !== btn && b !== good && !b.disabled; }); if (all.length >= 4 && rest.length) { rest[0].disabled = true; (rest[0].closest ? rest[0].closest('.phtile') || rest[0] : rest[0]).style.visibility = 'hidden'; }
        fb.textContent = 'مو هذا. اسمع مرة ثانية وجرّب.'; fb.style.color = '#d97706'; hint(); return;
      }
      answered = true;
      all.forEach(function (b) { b.disabled = true; }); if (good) good.classList.add('ok'); if (!ok && btn) btn.classList.add('bad');
      if (tries === 0) ctx.mark(ok, sc); I.sfx(ok ? 'ok' : 'bad');
      if (ok) { var lt = letterOf(sc), S0 = st(); if (lt && tries === 0) { S0.mn = S0.mn || {}; S0.mn[lt] = (S0.mn[lt] || 0) + 1; } }
      var mine = btn && btn.querySelector ? (btn.querySelector('.phw') || btn).textContent : '';
      fb.textContent = ok ? (tries ? 'أحسنت، بالمحاولة الثانية.' : 'أحسنت!') : (mine && mine !== show ? 'اخترت: ' + mine + ' · الجواب: ' + show : 'الجواب: ' + show); fb.style.color = ok ? '#16a34a' : '#dc2626';
      if (!ok) hint();
      if (!ok && /^[a-z]+$/.test(String(val)) && /^[a-z]+$/.test(String(sc.ans)) && val !== sc.ans) setTimeout(function () { SQ([String(val), String(sc.ans)]); }, 200);
      nextBtn();
    }
    var k = sc.k;
    if (PROMPT[k]) box.insertBefore(h('div', { cls: 'phq' }, [PROMPT[k]]), body);
    if (k === 'letter' || k === 'vowel') {
      var kw = sc.words && sc.words[0] ? sc.words[0].w : null, taps = 0, tc = h('span', { cls: 'phsrc' }, ['اضغط الحرف 3 مرات: الصوت ثم الكلمة']);
      var mnB = h('button', { style: 'background:none;border:0;padding:0', on: { click: function () { taps++; tc.textContent = 'ضغطت ' + Math.min(taps, 3) + ' من 3'; SQ(kw ? [{ t: sc.ph, s: 'PH' }, kw] : [{ t: sc.ph, s: 'PH' }]); } } }, [kw ? mnLetter(sc.l, kw) : h('span', { cls: 'phmn', style: sc.l.length > 3 ? 'font-size:54px' : '' }, [sc.l])]);
      body.appendChild(h('div', { cls: 'center' }, [mnB, sc.l.length > 3 ? null : h('span', { cls: 'en', style: 'font-size:40px;margin:0 10px;color:#6b7280' }, [sc.l.toUpperCase()])])); body.appendChild(h('div', { cls: 'center' }, [tc]));
      var mo = mouthEl(sc.ph); if (mo) body.appendChild(mo);
      body.appendChild(h('div', { cls: 'center' }, [h('button', { cls: 'btn ghost', on: { click: function () { sayPh(sc.ph); } } }, ['🔊 اسمع الصوت'])]));
      if (sc.say) body.appendChild(ar(sc.say));
      (sc.words || []).forEach(function (o) {
        var w = o.w, i0 = sc.end ? w.lastIndexOf(sc.l) : w.indexOf(sc.l);
        var lab = h('span', { cls: 'en', style: 'font-size:24px;direction:ltr' }, []);
        lab.innerHTML = w.slice(0, i0) + '<b class="phhi">' + w.slice(i0, i0 + sc.l.length) + '</b>' + w.slice(i0 + sc.l.length);
        body.appendChild(h('div', { cls: 'phrow' }, [h('button', { cls: 'phsnd', on: { click: function () { sayW(w); } } }, ['🔊']), h('span', { cls: 'phpic' }, [picOf(w)]), lab, h('span', { cls: 'mut' }, [o.ar + (o.from ? ' · من ' + o.from : '')])]));
      });
      setTimeout(function () { sayPh(sc.ph); }, 300); nextBtn();
    } else if (k === 'boxes') {
      var row = h('div', { cls: 'phbox' }, []);
      sc.seg.forEach(function (g, i) { row.appendChild(h('button', { cls: (sc.hi.indexOf(i) >= 0 ? 'hi' : '') + (isV(g) ? ' v' : ''), style: (sc.silent || []).indexOf(i) >= 0 ? 'opacity:.45;border-style:dashed' : '', on: { click: function () { if (sc.ph[i]) sayPh(sc.ph[i]); } } }, [g])); });
      body.appendChild(promptPic(sc.w.w)); body.appendChild(row); body.appendChild(ar('المعنى: ' + sc.w.ar));
      if (sc.syl) { row.innerHTML = ''; sc.seg.forEach(function (g) { row.appendChild(h('button', { style: 'width:auto;padding:0 14px', on: { click: function () { sayW(g); } } }, [g])); }); }
      var go = sc.syl ? function () { SQ(sc.seg.concat([sc.w.w])); } : function () { sayPhs(sc.ph.filter(function (x) { return x; }), function () { setTimeout(function () { sayW(sc.w.w); }, 250); }); };
      body.appendChild(h('div', { cls: 'center' }, [h('button', { cls: 'btn ghost', on: { click: go } }, [sc.syl ? '▶ اسمع المقاطع' : '▶ ادمج الأصوات'])]));
      setTimeout(go, 300); nextBtn();
    } else if (k === 'mcq') { // a question with written answers (stress, schwa, meaning of a word part)
      var q2 = h('div', { cls: 'phq', style: 'text-align:center' }, [sc.q]); body.appendChild(q2);
      if (sc.w) { body.appendChild(promptPic(sc.w.w)); body.appendChild(ar('المعنى: ' + sc.w.ar)); }
      var playM = function () { if (sc.say) I.speak(sc.say, 0.85, sc.sayS || ''); }; replay = playM;
      if (sc.say) body.appendChild(h('div', { cls: 'center' }, [h('button', { cls: 'btn ghost', on: { click: playM } }, ['🔊 اسمع'])]));
      var mb = [], mg = null, mrow = h('div', { cls: 'phrow', style: 'flex-wrap:wrap' }, []);
      sc.opts.forEach(function (o) {
        var b = h('button', { cls: 'phopt' + (sc.en ? ' en' : ''), on: { click: function () { check(o, b, mb, mg, sc.ans); } } }, [o]); mb.push(b); if (o === sc.ans) mg = b;
        if (sc.sayS) { var lab = o.split(': ').pop(); mrow.appendChild(h('div', { cls: 'phrow', style: 'width:100%' }, [h('button', { cls: 'phsnd', on: { click: function () { I.speak(lab, 0.85, sc.sayS); } } }, ['🔊']), b])); } else mrow.appendChild(b);
      });
      body.appendChild(mrow); setTimeout(playM, 300);
    } else if (k === 'heart') { // heart word: regular parts read with the sounds, the ♥ part is learned by heart
      body.appendChild(ar('كلمة نحفظها: الأجزاء الزرگ نقراها بالأصوات، والجزء اللي عليه ♥ نحفظه.'));
      var hw = h('div', { cls: 'phbig', style: 'font-size:56px' }, []);
      sc.parts.forEach(function (pt) { hw.appendChild(h('span', { style: pt[1] ? 'color:#2563eb' : 'color:#e11d48' }, [pt[0], pt[1] ? '' : h('span', { cls: 'phheart' }, ['♥'])])); });
      body.appendChild(promptPic(sc.w.w)); body.appendChild(hw); body.appendChild(ar('المعنى: ' + sc.w.ar));
      body.appendChild(h('div', { cls: 'center' }, [h('button', { cls: 'btn ghost', on: { click: function () { sayW(sc.w.w); } } }, ['🔊 اسمع الكلمة'])]));
      setTimeout(function () { sayW(sc.w.w); }, 300); nextBtn();
    } else if (k === 'magic') { // a word and its magic-e partner
      body.appendChild(ar(sc.note || 'حرف e بالآخر ما ينلفظ، بس يخلّي العلة تلفظ اسمها.'));
      [sc.a, sc.b].forEach(function (o, ix) {
        body.appendChild(h('div', { cls: 'phrow', style: 'justify-content:center' }, [h('button', { cls: 'phsnd', on: { click: function () { sayW(o.w); } } }, ['🔊']), h('span', { cls: 'phpic' }, [picOf(o.w)]),
          h('span', { cls: 'phw', style: 'font-size:30px' }, [vowelSpan(o.w)]), h('span', { cls: 'phar' }, [o.ar])]));
        if (!ix) body.appendChild(h('div', { cls: 'center', style: 'font-size:22px;color:#d97706;font-weight:800' }, [sc.plus || '+ e ⬇']));
      });
      setTimeout(function () { SQ([sc.a.w, sc.b.w]); }, 300); nextBtn();
    } else if (k === 'echo') {
      body.appendChild(ar('اسمع الجملة من الكتاب وقلها وراه.'));
      if (sc.oral) body.appendChild(h('div', { cls: 'phline', style: 'font-size:54px' }, ['🎧']));
      else { var ln = h('div', { cls: 'phline' }, []), hs = (sc.line.heart || []).map(function (x) { return x.toLowerCase(); });
        sc.line.t.split(' ').forEach(function (tok, ti) { var bare = tok.replace(/[^A-Za-z']/g, '').toLowerCase(); if (ti) ln.appendChild(document.createTextNode(' ')); ln.appendChild(document.createTextNode(tok)); if (hs.indexOf(bare) >= 0) ln.appendChild(h('span', { cls: 'phheart' }, ['♥'])); });
        body.appendChild(ln); if (hs.length) body.appendChild(h('div', { cls: 'phsrc' }, ['♥ كلمة نحفظها: ما تنقرا بالأصوات اللي تعلمناها']));
      }
      body.appendChild(h('div', { cls: 'phsrc' }, ['📘 ' + sc.line.src]));
      body.appendChild(h('div', { cls: 'center' }, [h('button', { cls: 'btn ghost', on: { click: function () { sayW(sc.line.t); } } }, ['🔊 اسمع'])]));
      var R = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (R) body.appendChild(h('div', { cls: 'center', style: 'margin-top:8px' }, [h('button', { cls: 'btn ghost', on: { click: function () { mic(sc.line.t, fb); } } }, ['🎙️ جرّب تقولها'])]));
      var reps = sc.reps || 1, heard = 0, cnt = h('div', { cls: 'phsrc' }, ['']);
      var once = function () { heard++; cnt.textContent = 'سمعتها ' + Math.min(heard, reps) + ' من ' + reps + (heard >= reps ? ' · هسه قلها لوحدك' : ' · قلها وياه'); sayW(sc.line.t); };
      body.appendChild(cnt); body.firstChild.textContent = sc.oral ? 'اسمع الجملة من الكتاب ' + reps + ' مرات وردّدها. بعده ما نقرا، بس نسمع ونقول.' : 'اقرأ الجملة من الكتاب ويا الصوت ' + reps + ' مرات، وبعدين قلها لوحدك.';
      body.querySelector('.btn.ghost').onclick = function (e) { e.preventDefault(); once(); };
      setTimeout(once, 300); nextBtn('قلتها ✓');
    } else if (k === 'meet') {
      body.appendChild(h('div', { cls: 'phgoal' }, [ar('🎯 ' + sc.goal), ar('✅ ' + sc.crit)]));
      body.appendChild(ar('تعرّف على كلمات الدرس: اسمع كل كلمة وشوف صورتها ومعناها.'));
      var mg = h('div', { cls: 'phtiles' }, []);
      sc.words.forEach(function (o) { mg.appendChild(optRow(o, function () { sayW(o.w); }).row); });
      body.appendChild(mg); nextBtn('يلا نبدأ');
    } else if (k === 'chant') {
      body.appendChild(ar('ردّد ويا التطبيق: الصوت، الصوت، الكلمة.'));
      body.appendChild(h('div', { cls: 'phbig' }, [sc.l]));
      var seq = []; sc.words.forEach(function (o) { seq.push({ t: sc.ph, s: 'PH' }, { t: sc.ph, s: 'PH' }, o.w); });
      sc.words.forEach(function (o) { body.appendChild(h('div', { cls: 'phrow', style: 'justify-content:center' }, [h('span', { cls: 'phpic' }, [picOf(o.w)]), h('span', { cls: 'phw' }, [sc.l + ', ' + sc.l + ', ' + o.w])])); });
      var goC = function () { SQ(seq); };
      body.appendChild(h('div', { cls: 'center' }, [h('button', { cls: 'btn ghost', on: { click: goC } }, ['🔁 مرة ثانية'])]));
      setTimeout(goC, 300); nextBtn('ردّدتها ✓');
    } else if (k === 'write') {
      body.appendChild(ar('اكتب الحرف بإصبعك تحت النموذج. الكتابة باليد تساعد المخ يحفظ شكل الحرف.'));
      body.appendChild(h('div', { cls: 'phbig' }, [sc.l]));
      var cv = document.createElement('canvas'); cv.width = 260; cv.height = 200; body.appendChild(cv);
      var cx = cv.getContext && cv.getContext('2d'), down = false;
      if (cx) { cx.lineWidth = 10; cx.lineCap = 'round'; cx.strokeStyle = '#7c3aed'; cx.fillStyle = '#16a34a'; cx.beginPath(); cx.arc(40, 40, 9, 0, 7); cx.fill(); }
      var DIR = { b: 'b: خط نازل من فوگ، وبعدين الدائرة على اليمين (الخفاش والطوبة).', d: 'd: الدائرة أول، وبعدين خط طويل على يمينها.', p: 'p: خط نازل لتحت السطر، والدائرة على اليمين.', q: 'q: الدائرة أول، والخط لتحت على يمينها.' };
      body.appendChild(ar('🟢 ابدأ من النقطة الخضرة، ومن اليسار لليمين.' + (DIR[sc.l] ? ' ' + DIR[sc.l] : '')));
      function pt(e) { var r = cv.getBoundingClientRect(), t = e.touches ? e.touches[0] : e; return [(t.clientX - r.left) * cv.width / (r.width || 1), (t.clientY - r.top) * cv.height / (r.height || 1)]; }
      function st0(e) { if (!cx) return; down = true; var q = pt(e); cx.beginPath(); cx.moveTo(q[0], q[1]); e.preventDefault(); }
      function mv(e) { if (!down || !cx) return; var q = pt(e); cx.lineTo(q[0], q[1]); cx.stroke(); e.preventDefault(); }
      function up0() { down = false; }
      ['mousedown', 'touchstart'].forEach(function (n) { cv.addEventListener(n, st0); }); ['mousemove', 'touchmove'].forEach(function (n) { cv.addEventListener(n, mv); }); ['mouseup', 'mouseleave', 'touchend'].forEach(function (n) { cv.addEventListener(n, up0); });
      body.appendChild(h('div', { cls: 'center' }, [h('button', { cls: 'btn ghost', on: { click: function () { if (cx) cx.clearRect(0, 0, cv.width, cv.height); } } }, ['🧽 امسح']), ' ', h('button', { cls: 'btn ghost', on: { click: function () { sayPh(window.ITQAN_PH_SND[sc.l] || sc.l); } } }, ['🔊 صوته'])]));
      nextBtn('كتبته ✓');
    } else if (k === 'yesno') {
      body.appendChild(promptPic(sc.w.w)); body.appendChild(h('div', { cls: 'center phw', style: 'direction:ltr;font-size:24px;font-weight:800' }, [sc.w.w]));
      body.appendChild(h('div', { cls: 'phq', style: 'text-align:center' }, ['تسمع صوت الحرف ' + sc.g + ' بالكلمة؟']));
      body.appendChild(h('div', { cls: 'center' }, [h('button', { cls: 'btn ghost', on: { click: function () { sayW(sc.w.w); } } }, ['🔊 الكلمة']), ' ', h('button', { cls: 'btn ghost', on: { click: function () { sayPh(sc.ph); } } }, ['🔊 الصوت ' + sc.g])]));
      var yb = [], yg = null, yrow = h('div', { cls: 'phbins' }, []);
      [['yes', 'نعم ✔'], ['no', 'لا ✖']].forEach(function (p) { var b = h('button', { cls: 'phopt', on: { click: function () { check(p[0], b, yb, yg, sc.ans === 'yes' ? 'نعم' : 'لا'); } } }, [p[1]]); yb.push(b); if (p[0] === sc.ans) yg = b; yrow.appendChild(b); });
      body.appendChild(yrow); setTimeout(function () { sayW(sc.w.w); }, 300);
    } else if (k === 'sort') {
      body.appendChild(ar('حط الكلمة بمكانها الصحيح.'));
      body.appendChild(promptPic(sc.w.w)); body.appendChild(h('div', { cls: 'center phw', style: 'direction:ltr;font-size:24px;font-weight:800' }, [sc.w.w]));
      body.appendChild(h('div', { cls: 'center' }, [h('button', { cls: 'btn ghost', on: { click: function () { sayW(sc.w.w); } } }, ['🔊 اسمع'])]));
      var sb = [], sg = null, srow = h('div', { cls: 'phbins' }, []);
      sc.bins.forEach(function (bn) { var b = h('button', { cls: 'phopt', on: { click: function () { check(bn, b, sb, sg, bn); } } }, ['🧺 ' + bn]); sb.push(b); if (bn === sc.ans) sg = b; srow.appendChild(b); });
      body.appendChild(srow); setTimeout(function () { sayW(sc.w.w); }, 300);
    } else if (k === 'oddone') {
      body.appendChild(ar('اسمع الكلمات. أي وحدة مو مثل البقية؟'));
      var orows = sc.opts.map(function (o) { var r = optRow(o, function (b) { check(o.w, b, obtns, ogood, sc.ans); if (answered) fb.textContent += ' · ' + sc.why; }); r.o = o; return r; });
      var obtns = orows.map(function (r) { return r.btn; }), ogood = orows.filter(function (r) { return r.o.w === sc.ans; })[0].btn;
      var og = h('div', { cls: 'phtiles', style: 'grid-template-columns:repeat(2,1fr)' }, []); orows.forEach(function (r) { og.appendChild(r.row); }); body.appendChild(og);
      replay = function () { SQ(sc.opts.map(function (o) { return o.w; })); }; setTimeout(replay, 300);
    } else if (k === 'swipe') { // connected blending: the finger moves left to right and the sounds run into the word
      var lvS = level();
      body.appendChild(ar('اسحب إصبعك تحت الحروف من اليسار لليمين، واسمع الأصوات تندمج وتصير كلمة.'));
      var rail = h('div', { cls: 'phrail' }, []), cells = [], lastI = -1, doneS = false;
      sc.seg.forEach(function (g) { var c = h('span', { cls: 'phrc' + (isV(g) ? ' v' : '') }, [g]); if (lvS < 2) c.appendChild(h('i', { cls: 'phdot' }, [])); cells.push(c); rail.appendChild(c); });
      body.appendChild(rail); body.appendChild(h('div', { cls: 'phltr' }, ['➜']));
      var optsBox = h('div', null, []);
      var showOpts = function () {
        optsBox.appendChild(h('div', { cls: 'phq', style: 'text-align:center' }, ['شنو الكلمة؟']));
        var rs = sc.opts.map(function (o) { var r = optRow(o, function (b) { check(o.w, b, sb2, sg2, sc.ans); if (answered) sayW(sc.ans); }); r.o = o; return r; });
        var sb2 = rs.map(function (r) { return r.btn; }), sg2 = rs.filter(function (r) { return r.o.w === sc.ans; })[0].btn;
        var gg = h('div', { cls: 'phtiles' }, []); rs.forEach(function (r) { gg.appendChild(r.row); }); optsBox.appendChild(gg);
      };
      var reach = function (i) {
        if (i <= lastI || doneS) return; for (var j = lastI + 1; j <= i; j++) cells[j].classList.add('on'); lastI = i; if (sc.ph[i]) sayPh(sc.ph[i]);
        if (i === cells.length - 1) { doneS = true; setTimeout(function () { sayW(sc.w.w); showOpts(); }, 650); }
      };
      var at = function (e) { var r = rail.getBoundingClientRect(), t = e.touches ? e.touches[0] : e; if (!r.width) return; var x = (t.clientX - r.left) / r.width; reach(Math.max(0, Math.min(cells.length - 1, Math.floor(x * cells.length)))); };
      var downS = false;
      rail.addEventListener('pointerdown', function (e) { downS = true; at(e); }); rail.addEventListener('pointermove', function (e) { if (downS) at(e); });
      rail.addEventListener('touchmove', function (e) { at(e); e.preventDefault(); }); ['pointerup', 'pointerleave'].forEach(function (n) { rail.addEventListener(n, function () { downS = false; }); });
      var auto = function () { if (doneS) return; var j = lastI + 1; (function stepA() { if (doneS) return; reach(j++); if (j < cells.length) setTimeout(stepA, 450); })(); };
      replay = function () { sayPhs(sc.ph.filter(function (x) { return x; }), function () { sayW(sc.w.w); }); };
      body.appendChild(h('div', { cls: 'center', style: 'margin-top:8px' }, [h('button', { cls: 'btn ghost', on: { click: auto } }, ['▶ شوفني'])]));
      body.appendChild(optsBox); if (lvS === 0) setTimeout(auto, 600);
    } else if (k === 'tiles' || k === 'chain') {
      var target = k === 'chain' ? sc.to : sc.w;
      body.appendChild(ar(k === 'chain' ? 'غيّر حرف واحد: ' + sc.from.w + ' تصير ' + sc.to.w : 'اسمع الكلمة وركّبها من الحروف.'));
      body.appendChild(promptPic(target.w)); body.appendChild(ar('المعنى: ' + target.ar));
      body.appendChild(h('div', { cls: 'center' }, [h('button', { cls: 'btn ghost', on: { click: function () { sayW(target.w); } } }, ['🔊 اسمع'])]));
      if (k === 'chain') {
        var cw = sc.from.w.split(''), slots = h('div', { cls: 'phslots' }, []);
        cw.forEach(function (c, i) { slots.appendChild(h('span', { cls: (i === sc.pos ? 'phhi' : '') + (isV(c) ? ' v' : '') }, [i === sc.pos ? '?' : c])); });
        body.appendChild(slots);
        var chb = [], chg = null, prow = h('div', { cls: 'phpool' }, []);
        replay = function () { sayW(target.w); };
        sc.opts.forEach(function (c) { var b = h('button', { cls: isV(c) ? 'v' : '', on: { click: function () { slots.children[sc.pos].textContent = c; check(c, b, chb, chg, sc.ans); if (answered) sayW(target.w); } } }, [c]); chb.push(b); if (c === sc.ans) chg = b; prow.appendChild(b); });
        body.appendChild(prow);
      } else {
        var lvT = level(), got = [], sl = h('div', { cls: 'phslots' + (lvT >= 2 ? ' bare' : '') }, []), pool = h('div', { cls: 'phpool' }, []), tb = [];
        var poolL = sc.pool.slice(), EXT = 'bdfghjlmnprstvw'.split('').filter(function (c) { return sc.seg.indexOf(c) < 0 && poolL.indexOf(c) < 0; });
        for (var ex = 0; ex < lvT && EXT.length; ex++) poolL.splice(Math.floor(Math.random() * (poolL.length + 1)), 0, EXT.splice(Math.floor(Math.random() * EXT.length), 1)[0]);
        sc.seg.forEach(function (g) { sl.appendChild(h('span', { cls: isV(g) ? 'v' : '' }, [''])); });
        var resetT = function () { got = []; tb.forEach(function (b) { b.disabled = false; }); Array.prototype.forEach.call(sl.children, function (x) { x.textContent = ''; }); };
        replay = function () { sayW(target.w); };
        var TPH = {}; (sc.pool || []).forEach(function (c, ci) { if (sc.tph && sc.tph[ci]) TPH[c] = sc.tph[ci]; });
        poolL.forEach(function (c) { var b = h('button', { cls: isV(c) ? 'v' : '', on: { click: function () {
          if (answered || b.disabled || got.length >= sc.seg.length) return; got.push(c); b.disabled = true; sl.children[got.length - 1].textContent = c; var tp = TPH[c] || window.ITQAN_PH_SND[c]; if (tp) sayPh(tp);
          if (got.length === sc.seg.length) { var word = got.join('');
            if (word !== sc.ans && tries === 0) { tries = 1; ctx.mark(false, sc); I.sfx('bad'); fb.textContent = 'مو هيج. اسمع الكلمة ورتبها مرة ثانية.'; fb.style.color = '#d97706'; tb.forEach(function (x) { x.disabled = true; }); setTimeout(resetT, 500); hint(); return; }
            check(word, null, tb, null, sc.ans); if (word === sc.ans) sayW(sc.ans); }
        } } }, [c]); tb.push(b); pool.appendChild(b); });
        body.appendChild(sl); body.appendChild(h('div', { cls: 'phltr' }, ['➜'])); body.appendChild(pool);
        body.appendChild(h('div', { cls: 'center', style: 'margin-top:8px' }, [h('button', { cls: 'btn ghost', on: { click: function () { if (!answered) resetT(); } } }, ['↺ من جديد'])]));
      }
      setTimeout(function () { sayW(target.w); }, 300);
    } else if (k === 'rhyme' || k === 'pa_blend' || k === 'first') {
      var play = k === 'pa_blend' ? function () { sayPhs(sc.ph); } : function () { sayW(sc.target); }; replay = play;
      if (sc.target) { body.appendChild(promptPic(sc.target)); body.appendChild(h('div', { cls: 'center phw', style: 'direction:ltr;font-size:24px;font-weight:800' }, [sc.target])); }
      body.appendChild(h('div', { cls: 'center' }, [h('button', { cls: 'btn ghost', on: { click: play } }, [k === 'pa_blend' ? '🔊 اسمع الأصوات' : '🔊 اسمع الكلمة'])]));
      var ansAr = sc.opts.filter(function (o) { return o.w === sc.ans; })[0].ar;
      var rows = sc.opts.map(function (o) { var r = optRow(o, function (b) { check(o.w, b, btns, good, sc.ans + ' (' + ansAr + ')'); if (answered) sayW(sc.ans); }); r.o = o; return r; });
      var btns = rows.map(function (r) { return r.btn; }), good = rows.filter(function (r) { return r.o.w === sc.ans; })[0].btn;
      var grid = h('div', { cls: 'phtiles' }, []); rows.forEach(function (r) { grid.appendChild(r.row); }); body.appendChild(grid); setTimeout(play, 300);
    } else if (k === 'count') {
      if (sc.syl) { var q1 = box.querySelector('.phq'); if (q1) q1.textContent = 'اسمع الكلمة وصفّق لكل مقطع. كم مقطع بيها؟'; }
      body.appendChild(h('div', { cls: 'center' }, [h('button', { cls: 'btn ghost', on: { click: function () { sayW(sc.w.w); } } }, ['🔊 اسمع الكلمة'])]));
      body.appendChild(promptPic(sc.w.w)); body.appendChild(h('div', { cls: 'center', style: 'direction:ltr;font-size:24px;font-weight:800' }, [sc.w.w])); body.appendChild(ar('المعنى: ' + sc.w.ar));
      var cb = [], cg = null, crow = h('div', { cls: 'phrow' }, []);
      sc.opts.forEach(function (n) { var b = h('button', { cls: 'phopt en', on: { click: function () { check(n, b, cb, cg, String(sc.ans)); if (answered) sayPhs(sc.ph); } } }, [String(n)]); cb.push(b); if (n === sc.ans) cg = b; crow.appendChild(b); });
      body.appendChild(crow); setTimeout(function () { sayW(sc.w.w); }, 300);
    } else if (k === 'lettersound') {
      body.appendChild(h('div', { cls: 'phbig' }, [sc.l]));
      var lb = [], lg = null, NUM = ['١', '٢', '٣'];
      sc.opts.forEach(function (p, i) {
        var b = h('button', { cls: 'phopt', on: { click: function () { check(p, b, lb, lg, 'الصوت ' + NUM[sc.opts.indexOf(sc.ans)]); if (answered) sayPh(sc.ans); } } }, ['الصوت ' + NUM[i]]);
        lb.push(b); if (p === sc.ans) lg = b;
        body.appendChild(h('div', { cls: 'phrow' }, [h('button', { cls: 'phsnd', on: { click: function () { sayPh(p); } } }, ['🔊']), b]));
      });
    } else { // firstletter, blend, hearpick, missing, pair: written options
      var playW = k === 'blend' ? function () { sayPhs(sc.ph); } : function () { sayW(sc.w.w); };
      body.appendChild(h('div', { cls: 'center' }, [h('button', { cls: 'btn ghost', on: { click: playW } }, [k === 'blend' ? '🔊 اسمع الأصوات' : '🔊 اسمع الكلمة'])]));
      if (sc.w && k !== 'pair') { body.appendChild(promptPic(sc.w.w)); body.appendChild(ar('المعنى: ' + sc.w.ar)); }
      if (k === 'pair') {
        if (sc.voice) { var S1 = I.S(), oldVg = S1.vg; S1.vg = sc.voice === 'm' ? 'm' : 'f'; ctx.after = function () { S1.vg = oldVg; }; body.insertBefore(h('div', { cls: 'phsrc' }, [sc.voice === 'm' ? '🧔 صوت رجل' : '👩 صوت امرأة']), body.firstChild); }
        replay = playW;
        var pr = sc.opts.map(function (o) { var r = optRow(o, function (b) { check(o.w, b, pb, pg, sc.ans); }); r.o = o; return r; });
        var pb = pr.map(function (r) { return r.btn; }), pg = pr.filter(function (r) { return r.o.w === sc.ans; })[0].btn;
        var pgrid = h('div', { cls: 'phtiles', style: 'grid-template-columns:repeat(2,1fr)' }, []); pr.forEach(function (r) { pgrid.appendChild(r.row); }); body.appendChild(pgrid);
        setTimeout(playW, 300); box.appendChild(hintBox); box.appendChild(fb); box.appendChild(foot); I.render([box]); return;
      }
      if (k === 'missing') { var mpat = h('div', { cls: 'phbig', style: 'font-size:48px' }, []); sc.pat.split('').forEach(function (c) { mpat.appendChild(c === '_' ? h('span', { cls: 'phv' }, ['＿']) : document.createTextNode(c)); }); body.appendChild(mpat); }
      var wb = [], wg = null, wrow = h('div', { cls: 'phrow', style: 'flex-wrap:wrap' }, []);
      sc.opts.forEach(function (o) {
        var val = typeof o === 'string' ? o : o.w, lab = typeof o === 'string' ? o : o.w;
        var b = h('button', { cls: 'phopt en', on: { click: function () { check(val, b, wb, wg, sc.ans); if (k === 'blend' && answered) sayW(sc.ans); } } }, [/^[a-z]+$/.test(lab) && k !== 'lettersound' ? vowelSpan(lab) : lab]);
        wb.push(b); if (val === sc.ans) wg = b; wrow.appendChild(b);
      });
      body.appendChild(wrow); replay = playW; setTimeout(playW, 300);
    }
    box.appendChild(hintBox); box.appendChild(fb); box.appendChild(foot); I.render([box]);
  }
  function mic(text, fb) {
    var R = window.SpeechRecognition || window.webkitSpeechRecognition; if (!R) return;
    try {
      var r = new R(); r.lang = 'en-US'; r.interimResults = false; r.maxAlternatives = 3;
      fb.textContent = '🎙️ أسمعك...'; fb.style.color = '#7c3aed';
      r.onresult = function (e) {
        var said = Array.prototype.map.call(e.results[0], function (a) { return a.transcript.toLowerCase(); }).join(' ');
        var want = text.toLowerCase().match(/[a-z']+/g) || [], hit = want.filter(function (w) { return said.indexOf(w) >= 0; }).length;
        fb.textContent = hit / want.length >= 0.6 ? '👏 حلو! (تدريب، ما تنحسب درجة)' : 'جرّب مرة ثانية بعد ما تسمعها.'; fb.style.color = '#16a34a';
      };
      r.onerror = function () { fb.textContent = 'المايك ما اشتغل هنا. اسمع الجملة وقلها بصوتك.'; fb.style.color = '#6b7280'; };
      r.start();
    } catch (e) {}
  }
  // ---------- lesson runner ----------
  var GRADED = { mcq: 1, swipe: 1, yesno: 1, sort: 1, oddone: 1, tiles: 1, chain: 1, rhyme: 1, pa_blend: 1, count: 1, first: 1, firstletter: 1, lettersound: 1, blend: 1, hearpick: 1, missing: 1, pair: 1 };
  function run(l) {
    var idx = P.lessons.indexOf(l), prevG = [];
    P.lessons.slice(0, idx).forEach(function (pl) { pl.screens.forEach(function (x) { if (GRADED[x.k] && x.k !== 'oddone') prevG.push(x); }); });
    var PHS = st(); PHS.q = PHS.q || {};
    function warmItems() { // spaced review: items due in their review box (errors first), then other earlier items, 6 to 8 in all
      var now = Date.now(), out = [], seen = {};
      Object.keys(PHS.q).map(function (key) { return PHS.q[key]; }).filter(function (q) { return q.due <= now && q.l !== l.id; })
        .sort(function (a, b) { return a.box - b.box || a.due - b.due; }).forEach(function (q) { var L0 = L(q.l), y = L0 && L0.screens[q.i]; if (y && GRADED[y.k] && out.length < 8 && !seen[q.l + q.i]) { seen[q.l + q.i] = 1; out.push({ y: y, l: q.l, i: q.i }); } });
      var pool = []; P.lessons.slice(0, idx).forEach(function (pl) { pl.screens.forEach(function (x, xi) { if (GRADED[x.k] && x.k !== 'oddone' && !seen[pl.id + xi]) pool.push({ y: x, l: pl.id, i: xi }); }); });
      while (out.length < 6 && pool.length) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
      return out.map(function (o) { var c = {}; for (var kk in o.y) c[kk] = o.y[kk]; c.__warm = 1; c.__src = [o.l, o.i]; return c; });
    }
    var list = []; l.screens.forEach(function (x, xi) {
      if (x.k !== 'warm') { var c = {}; for (var kk in x) c[kk] = x[kk]; c.__src = [l.id, xi]; list.push(c); return; }
      if (idx > 0) list = list.concat(warmItems());
    });
    var i = 0, right = 0, total = 0, t0 = Date.now(), asked = 0;
    var BOXD = [1, 2, 4, 8, 16];
    var ctx = { n: list.length, quit: function () { if (ctx.after) { ctx.after(); ctx.after = null; } I.stopAll(); path(); }, mark: function (ok, sc) {
      total++; if (ok) right++;
      var A = PHS.acc = PHS.acc || []; A.push(ok ? 1 : 0); if (A.length > 20) A.shift();
      if (sc && sc.__src) { var key = sc.__src[0] + '#' + sc.__src[1], q = PHS.q[key] || { l: sc.__src[0], i: sc.__src[1], box: 0 };
        q.box = ok ? Math.min(q.box + 1, 5) : 0; q.due = Date.now() + (ok ? BOXD[q.box - 1] * DAY : 0); PHS.q[key] = q; }
      var lt = sc && letterOf(sc); if (lt) { PHS.g = PHS.g || {}; var gd = PHS.g[lt] = PHS.g[lt] || {}, d0 = gd[today()] = gd[today()] || [0, 0]; d0[1]++; if (ok) d0[0]++; }
    } };
    (function step() {
      if (ctx.after) { ctx.after(); ctx.after = null; }
      if (i >= list.length) { finish(); return; }
      ctx.i = i; var sc = list[i++]; screen(sc, ctx, step);
      if (sc.__warm) { var q0 = document.querySelector('.phx .phq'); if (q0) q0.textContent = '🔁 تذكّر من دروس قبل: ' + q0.textContent; }
    })();
    function finish() {
      I.stopAll();
      if (!asked) { asked = 1; var qb = h('div', { cls: 'phx' }, [hdr(l.title, path), h('div', { cls: 'card center' }, [ar('قبل ما تشوف النتيجة: شلون حسّيت بالدرس؟'),
        h('div', { cls: 'row', style: 'justify-content:center;gap:10px;margin-top:10px' }, [['😟', 'صعب'], ['😐', 'نص ونص'], ['😀', 'سهل']].map(function (f) { return h('button', { cls: 'phface', on: { click: function () { finish.feel = f[1]; finish(); } } }, [f[0]]); }))])]);
        I.render([qb]); return; }
      var S = I.S(), ph = st(), score = total ? Math.round(100 * right / total) : 100, r = ph.p[l.id] || { best: 0 };
      r.best = Math.max(r.best || 0, score); r.last = Date.now(); r.n = (r.n || 0) + 1;
      r.days = r.days || {}; r.days[today()] = Math.max(r.days[today()] || 0, score); ph.nl = (ph.nl || 0) + 1;
      r.box = score >= 80 ? Math.min((r.box || 0) + 1, 3) : 0; r.due = Date.now() + [1, 3, 7, 21][r.box] * DAY; ph.p[l.id] = r;
      S.xp = (S.xp || 0) + right + 5; I.touchStreak(); if (score >= 80) I.addGems(5); I.save();
      I.sfx(score >= 80 ? 'bell' : 'ok'); if (score >= 80) try { I.celebrate(true); } catch (e) {}
      var nx = null; for (var k = P.lessons.indexOf(l) + 1; k < P.lessons.length; k++) if (lStage(P.lessons[k]) === lStage(l) && !done(P.lessons[k].id)) { nx = P.lessons[k]; break; }
      var box = h('div', { cls: 'phx' }, [hdr(l.title, path), h('div', { cls: 'card center' }, [
        h('div', { style: 'font-size:48px' }, [score >= 80 ? '👑' : '💪']),
        h('b', { style: 'font-size:22px' }, [score + '%']), ar(right + ' من ' + total + ' صح · +' + (right + 5) + ' XP' + (score >= 80 ? ' · +5 💎' : '')),
        ar(score >= 80 ? 'أتقنت هذا الدرس. يرجع لك بمراجعة قصيرة بعد ' + [1, 3, 7, 21][r.box] + ' أيام.' : 'الدرس يرجع لك بالمراجعة باجر. تقدر تعيده هسه هم.'),
        ar('قلت إن الدرس «' + finish.feel + '»، ونتيجتك ' + score + '%. ' + (finish.feel === 'سهل' && score < 80 ? 'يعني يحتاج تركيز أكثر.' : finish.feel === 'صعب' && score >= 80 ? 'يعني تعرف أكثر مما تتوقع!' : 'تقديرك قريب من نتيجتك.')),
        h('div', { cls: 'mut', style: 'font-size:12px;margin-top:6px' }, ['الفونكس اختياري: هذي النتيجة ما تدخل بدرجات الدروس.'])]),
        ph.nl % 3 === 0 ? adultCard(l, ph) : null,
        h('div', { cls: 'row', style: 'margin:8px 16px 20px' }, [nx ? h('button', { cls: 'btn', on: { click: function () { run(nx); } } }, ['الدرس التالي: ' + nx.title]) : null,
          h('button', { cls: 'btn ghost', on: { click: function () { run(l); } } }, ['أعد الدرس']), h('button', { cls: 'btn ghost', on: { click: path } }, ['المسار'])])]);
      I.render([box]);
    }
  }
  function adultCard(l, ph) { // every third lesson: read three words to a grown-up (adult involvement, McTigue et al., 2020)
    var ws = l.words.filter(function (o) { return /^[a-z]+$/.test(o.w) && o.w.length <= 4; }).slice(0, 3); if (ws.length < 3) ws = l.words.slice(0, 3);
    var btn = h('button', { cls: 'btn', on: { click: function () { ph.ad = (ph.ad || 0) + 1; ph.adLast = Date.now(); I.save(); btn.textContent = 'شكرًا! 👏'; btn.disabled = true; } } }, ['قريتها لشخص كبير ✓']);
    return h('div', { cls: 'phadult' }, [ar('👨‍👩‍👧 اقرأ هذي الكلمات الثلاث لأبوك أو أمك أو معلمك:'), h('div', { cls: 'phline' }, [ws.map(function (o) { return o.w; }).join('  ·  ')]), h('div', { cls: 'center' }, [btn])]);
  }
  function summary() { // for the progress code and the teacher dashboard
    var S = st(), p = S.p || {}, ids = Object.keys(p);
    return { n: ids.length, m: ids.filter(function (k) { return mastered(p[k]); }).length, of: P.lessons.length, sec: secureLetters(), wk: weakLetters(), ad: S.ad || 0, last: ids.reduce(function (a, k) { return Math.max(a, p[k].last || 0); }, 0) || null };
  }
  // ---------- placement ----------
  function placement(sg) {
    sg = sg || 1; var items = (sg === 1 ? P.placement : (MORE && MORE.placement[sg]) || []).slice(), i = 0, res = {}, skip = {};
    var ctx = { n: items.length, quit: function () { I.stopAll(); path(); }, mark: function (ok) { var p = ctx.pat; res[p] = res[p] || { r: 0, t: 0, w: 0 }; res[p].t++; if (ok) res[p].r++; else { res[p].w++; if (res[p].w >= 2) skip[p] = 1; } } };
    (function step() {
      while (i < items.length && skip[items[i].pat]) { var p0 = items[i].pat; res[p0].t++; i++; }
      if (i >= items.length) { finish(); return; }
      ctx.i = i; ctx.pat = items[i].pat; screen(items[i++], ctx, step);
    })();
    function finish() {
      var known = Object.keys(res).filter(function (p) { return res[p].t && res[p].r / res[p].t >= 0.8; });
      setPl(sg, { known: known, date: Date.now() }); I.save();
      var box = h('div', { cls: 'phx' }, [hdr('نتيجة الاختبار', path), h('div', { cls: 'card' }, [
        ar(known.length ? 'تعرف ' + known.length + ' من الدروس، وراح تنعلّم «تعرفها» بالمسار. تقدر تدخلها للمراجعة وقت ما تريد.' : 'نبدأ من الدرس الأول. كل درس قصير.'),
        h('div', { cls: 'row', style: 'margin-top:10px' }, [h('button', { cls: 'btn', on: { click: path } }, ['ابدأ'])])])]);
      I.render([box]);
    }
  }
  window.ITQAN_PH_UI = { open: path, run: run, placement: placement, summary: summary };
})();
