/* Itqan teacher dashboard (Stage 1): students send a progress code from the app; the teacher pastes it here. Kept on this device only. */
(function () {
  'use strict';
  var D = window.ITQAN_S1, KEY = 'itqan_teacher_v1', app = document.getElementById('app');
  var T; try { T = JSON.parse(localStorage.getItem(KEY)) || { students: {} }; } catch (e) { T = { students: {} }; }
  function save() { localStorage.setItem(KEY, JSON.stringify(T)); }
  var PIDS = D.passages.map(function (p) { return p.id; }), CIDS = D.checkpoints.map(function (c) { return c.id; });
  function decode(code) {
    code = code.trim(); if (code.indexOf('ITQ1:') !== 0) throw new Error('bad');
    return JSON.parse(decodeURIComponent(escape(atob(code.slice(5)))));
  }
  function el(html) { var d = document.createElement('div'); d.innerHTML = html; return d; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function days(t) { return t ? Math.floor((Date.now() - t) / 86400000) : null; }
  function stats(s) {
    var done = PIDS.filter(function (id) { return s.p[id]; }), mean = done.length ? Math.round(done.reduce(function (a, id) { return a + s.p[id][0]; }, 0) / done.length) : null;
    var cp = CIDS.filter(function (id) { return s.k[id] && s.k[id][2]; }).length;
    var last = 0; done.forEach(function (id) { last = Math.max(last, s.p[id][3] || 0); }); CIDS.forEach(function (id) { if (s.k[id]) last = Math.max(last, s.k[id][4] || 0); });
    var flags = [];
    if (mean != null && mean < 70) flags.push('متوسط أقل من 70%');
    CIDS.forEach(function (id) { if (s.k[id] && !s.k[id][2]) flags.push('لم يعبر ' + id.replace('Checkpoint', 'المحطة')); });
    if (last && days(last) >= 7) flags.push('غير نشط ' + days(last) + ' يوم');
    if (!done.length) flags.push('لم يبدأ');
    return { done: done.length, mean: mean, cp: cp, last: last, flags: flags };
  }
  function draw() {
    var ids = Object.keys(T.students).sort(function (a, b) { return (T.students[a].c || '').localeCompare(T.students[b].c || '') || a.localeCompare(b); });
    var all = ids.map(function (k) { return { k: k, s: T.students[k], st: stats(T.students[k]) }; });
    var active = all.filter(function (x) { return x.st.last && days(x.st.last) < 7; }).length;
    var need = all.filter(function (x) { return x.st.flags.length; }).length;
    var means = all.filter(function (x) { return x.st.mean != null; }), cm = means.length ? Math.round(means.reduce(function (a, x) { return a + x.st.mean; }, 0) / means.length) : '–';
    var h = '<div class="top"><h1>لوحة المعلم · Itqan</h1><a class="btn ghost" href="index.html">تطبيق الطالب</a></div>' +
      '<div class="ar" style="margin:0 16px">المرحلة الأولى (Starters): القطع S1-01 إلى S1-10 والمحطتان 1–2. التقدّم يصل من رمز يرسله الطالب من التطبيق، ويُحفظ على هذا الجهاز فقط.</div>' +
      '<div class="cards"><div><b>' + all.length + '</b>طلاب</div><div><b>' + active + '</b>نشطون هذا الأسبوع</div><div><b>' + need + '</b>يحتاجون متابعة</div><div><b>' + cm + (cm === '–' ? '' : '%') + '</b>متوسط الصف</div></div>' +
      '<div class="card"><div class="ar">الصق رمز الطالب (يبدأ بـ ITQ1:). تقدر تلصق أكثر من رمز، كل رمز بسطر.</div><textarea id="codes"></textarea><div class="row" style="margin:8px 0 0"><button class="btn" id="add">أضف</button><button class="btn ghost" id="csv">تنزيل CSV</button><span id="msg" class="mut"></span></div></div>' +
      '<div class="card" style="overflow-x:auto"><table><tr><th>الطالب</th><th>الصف</th><th>القطع</th><th>المتوسط</th><th>المحطات</th><th>فونكس (اختياري)</th><th>كلمات للمراجعة</th><th>آخر نشاط</th><th>تنبيه</th><th></th></tr>';
    function phCell(f) { if (!f) return '<span class="mut">–</span>'; return f.m + '/' + f.of + ' متقن' + '<div class="mut">بدأ ' + f.n + ' · 👨‍👩‍👧 ' + (f.ad || 0) + '</div>' + (f.sec && f.sec.length ? '<div style="direction:ltr;color:#16a34a">' + esc(f.sec.join(' ')) + '</div>' : '') + (f.wk && f.wk.length ? '<div style="direction:ltr;color:#dc2626">' + esc(f.wk.join(' ')) + '</div>' : ''); }
    all.forEach(function (x) {
      var s = x.s, st = x.st;
      var cells = PIDS.map(function (id) { var r = s.p[id]; if (!r) return '<span class="cell">' + id.slice(3) + '</span>'; var c = r[0] >= 90 ? 'g' : r[0] >= 70 ? 'y' : 'r'; return '<span class="cell ' + c + '" title="' + id + '">' + r[0] + '</span>'; }).join('');
      var cps = CIDS.map(function (id) { var r = s.k[id]; if (!r) return '<span class="cell">' + id.slice(-1) + '</span>'; return '<span class="cell ' + (r[2] ? 'g' : 'r') + '">' + r[0] + '/25 · ' + r[1] + '/10</span>'; }).join('');
      h += '<tr><td><b>' + esc(s.n) + '</b><div class="mut">XP ' + (s.xp || 0) + ' · 🔥 ' + (s.st || 0) + '</div></td><td>' + esc(s.c) + '</td><td>' + st.done + '/10<div>' + cells + '</div></td><td>' + (st.mean == null ? '–' : st.mean + '%') + '</td><td>' + st.cp + '/2<div>' + cps + '</div></td><td>' + phCell(s.ph) + '</td><td>' + (s.m || []).length + '<div class="mut" style="direction:ltr">' + esc((s.m || []).slice(0, 8).join(', ')) + '</div></td><td>' + (st.last ? new Date(st.last).toLocaleDateString('ar-IQ') : '–') + '</td><td class="flag">' + st.flags.join('<br>') + '</td><td><button class="btn ghost" data-del="' + esc(x.k) + '" style="padding:4px 8px">حذف</button></td></tr>';
    });
    h += '</table>' + (all.length ? '' : '<div class="ar" style="padding:10px">ما أكو طلاب بعد.</div>') + '</div>';
    var lg = all.slice().sort(function (a1, b1) { return (b1.s.wx || 0) - (a1.s.wx || 0); }).slice(0, 10);
    if (lg.length) h += '<div class="card"><b>🏅 دوري الصف: نقاط الأسبوع</b>' + lg.map(function (x2, k) { return '<div class="ar">' + (k < 3 ? ['🥇', '🥈', '🥉'][k] : (k + 1) + '.') + ' ' + esc(x2.s.n) + ' (' + esc(x2.s.c) + '): ' + (x2.s.wx || 0) + ' XP' + (x2.s.lg ? ' · 🏆' + x2.s.lg : '') + '</div>'; }).join('') + '</div>';
    app.innerHTML = h;
    document.getElementById('add').onclick = function () {
      var n = 0, bad = 0;
      document.getElementById('codes').value.split(/\s+/).filter(Boolean).forEach(function (c) {
        try { var o = decode(c); var k = (o.c || '') + '|' + o.n; var old = T.students[k]; if (!old || (o.t || 0) >= (old.t || 0)) T.students[k] = o; n++; } catch (e) { bad++; }
      });
      save(); draw(); document.getElementById('msg').textContent = 'أُضيف ' + n + (bad ? ' · رمز غير صحيح: ' + bad : '');
    };
    document.getElementById('csv').onclick = function () {
      var rows = [['Student', 'Class', 'Passages done', 'Mean %'].concat(PIDS).concat(CIDS.map(function (c) { return c + ' A-E/25'; })).concat(CIDS.map(function (c) { return c + ' spelling/10'; })).concat(['Phonics mastered', 'Phonics secure letters', 'Phonics weak letters', 'Phonics adult reads', 'Words to review', 'Last active'])];
      all.forEach(function (x) { var s = x.s; rows.push([s.n, s.c, x.st.done, x.st.mean == null ? '' : x.st.mean].concat(PIDS.map(function (id) { return s.p[id] ? s.p[id][0] : ''; })).concat(CIDS.map(function (id) { return s.k[id] ? s.k[id][0] : ''; })).concat(CIDS.map(function (id) { return s.k[id] ? s.k[id][1] : ''; })).concat([s.ph ? s.ph.m + '/' + s.ph.of : '', s.ph ? (s.ph.sec || []).join(' ') : '', s.ph ? (s.ph.wk || []).join(' ') : '', s.ph ? s.ph.ad || 0 : '', (s.m || []).length, x.st.last ? new Date(x.st.last).toISOString().slice(0, 10) : ''])); });
      var csv = '\ufeff' + rows.map(function (r) { return r.map(function (v) { v = String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(','); }).join('\n');
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'itqan-stage1-progress.csv'; a.click();
    };
    Array.prototype.forEach.call(document.querySelectorAll('[data-del]'), function (b) { b.onclick = function () { if (b.getAttribute('data-sure')) { delete T.students[b.getAttribute('data-del')]; save(); draw(); } else { b.setAttribute('data-sure', '1'); b.textContent = 'متأكد؟'; } }; });
  }
  draw();
})();
