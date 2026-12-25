window.ITQAN_E3D=["1f43c", "1f98a", "1f438", "1f989", "2600-fe0f", "2602-fe0f", "26aa", "26ab", "26bd", "26f8-fe0f", "2702-fe0f", "2708-fe0f", "270b", "270f-fe0f", "2714-fe0f", "2716-fe0f", "2728", "2764-fe0f", "1f308", "1f311", "1f319", "1f31f", "1f333", "1f334", "1f338", "1f33a", "1f33c", "1f33f", "1f345", "1f347", "1f349", "1f34b", "1f34c", "1f34e", "1f350", "1f355", "1f35e", "1f368", "1f36c", "1f36d", "1f372", "1f373", "1f375", "1f37d-fe0f", "1f381", "1f382", "1f388", "1f389", "1f38a", "1f392", "1f393", "1f399-fe0f", "1f39f-fe0f", "1f3a4", "1f3a8", "1f3ad", "1f3af", "1f3b5", "1f3b6", "1f3bb", "1f3c5", "1f3c6", "1f3ca", "1f3e0", "1f3ea", "1f3eb", "1f40d", "1f410", "1f412", "1f418", "1f41c", "1f41f", "1f427", "1f42b", "1f42f", "1f430", "1f431", "1f434", "1f436", "1f43b", "1f43e", "1f440", "1f441-fe0f", "1f442", "1f443", "1f444", "1f44f", "1f451", "1f466", "1f467", "1f468", "1f468-200d-1f469-200d-1f467", "1f468-200d-1f469-200d-1f467-200d-1f466", "1f469", "1f474", "1f475", "1f478", "1f47e", "1f487", "1f494", "1f496", "1f499", "1f49b", "1f49c", "1f4a1", "1f4a7", "1f4aa", "1f4ab", "1f4cf", "1f4d5", "1f4d6", "1f4d7", "1f4d8", "1f4f1", "1f507", "1f508", "1f50a", "1f511", "1f512", "1f514", "1f51f", "1f522", "1f525", "1f534", "1f535", "1f56f-fe0f", "1f576-fe0f", "1f58a-fe0f", "1f58d-fe0f", "1f5bc-fe0f", "1f5e3-fe0f", "1f602", "1f604", "1f628", "1f634", "1f642", "1f68c", "1f690", "1f695", "1f697", "1f6aa", "1f6b2", "1f6cf-fe0f", "1f7e0", "1f7e1", "1f7e2", "1f7e3", "1f7e4", "1f916", "1f91d", "1f921", "1f945", "1f947", "1f95a", "1f95b", "1f96a", "1f96d", "1f973", "1f981", "1f986", "1f98b", "1f992", "1f993", "1f9b5", "1f9b6", "1f9c0", "1f9c1", "1f9c3", "1f9ca", "1f9cd", "1f9d1-200d-1f3eb", "1f9d2", "1f9e5", "1f9e9", "1f9f8", "1f9fa", "1f9fc", "1fa76", "1fa77", "1fa7b", "1fa80", "1fa81", "1fa86", "1fa9f", "1fad2", "1fae7"];

/* Itqan 3D look: every emoji in the app is shown as a 3D picture (Microsoft Fluent Emoji 3D, MIT licence),
   with a small bounce when tapped. Skipped in automatic tests. */
(function () {
  if (window.__ITQAN_TEST) return;
  var HAVE = {}; (window.ITQAN_E3D || []).forEach(function (n) { HAVE[n] = 1; });
  var RX = /(?:[\u{1F1E6}-\u{1F1FF}]{2})|(?:[\u2600-\u27BF\u{1F300}-\u{1FAFF}]\uFE0F?(?:\u200D[\u2600-\u27BF\u{1F300}-\u{1FAFF}]\uFE0F?)*)/gu;
  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, OPTION: 1, svg: 1, SVG: 1 };
  function file(e) {
    var cps = Array.from(e).map(function (c) { return c.codePointAt(0).toString(16); }).join('-');
    var a = [cps, cps.replace(/-fe0f/g, ''), cps + '-fe0f'];
    for (var i = 0; i < a.length; i++) if (HAVE[a[i]]) return 'img3d/' + a[i] + '.webp';
    return null;
  }
  function fix(node) {
    if (node.nodeType === 3) {
      var t = node.nodeValue; if (!t || !RX.test(t)) return; RX.lastIndex = 0;
      var p = node.parentNode; if (!p || SKIP[p.nodeName] || (p.closest && p.closest('svg,.noe3d,textarea'))) return;
      var frag = document.createDocumentFragment(), last = 0, m, any = false;
      while ((m = RX.exec(t))) {
        var src = file(m[0]); if (!src) continue;
        if (m.index > last) frag.appendChild(document.createTextNode(t.slice(last, m.index)));
        var im = document.createElement('img'); im.className = 'e3d'; im.src = src; im.alt = m[0]; im.draggable = false; im.setAttribute('aria-label', m[0]);
        frag.appendChild(im); last = m.index + m[0].length; any = true;
      }
      if (!any) return;
      if (last < t.length) frag.appendChild(document.createTextNode(t.slice(last)));
      p.replaceChild(frag, node); return;
    }
    if (node.nodeType !== 1 || SKIP[node.nodeName]) return;
    var kids = Array.prototype.slice.call(node.childNodes); for (var i = 0; i < kids.length; i++) fix(kids[i]);
  }
  function start() {
    fix(document.body);
    new MutationObserver(function (ms) { ms.forEach(function (m) { if (m.type === 'characterData') fix(m.target); else m.addedNodes.forEach(fix); }); })
      .observe(document.body, { childList: true, subtree: true, characterData: true });
    // a little 3D press and bounce on every tap
    document.addEventListener('pointerdown', function (ev) {
      var b = ev.target.closest && ev.target.closest('button'); if (!b) return;
      b.classList.remove('press3d'); void b.offsetWidth; b.classList.add('press3d');
      var im = b.querySelector('img.e3d'); if (im) { im.classList.remove('boing'); void im.offsetWidth; im.classList.add('boing'); }
    }, true);
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
