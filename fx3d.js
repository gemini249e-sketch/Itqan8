/* Itqan 3D celebrations: confetti, fireworks and stars drawn on one canvas with real 3D maths
   (position in depth, perspective, two shaded sides that flip as each piece turns, gravity, air drag).
   Many variants; each kind of moment takes them in turn so the same one does not come back soon.
   Original code for Itqan. Skipped in automatic tests and when the phone asks for reduced motion. */
(function () {
  if (window.__ITQAN_TEST) { window.ITQANFX = { play: function () { return false; } }; return; }
  var cv = null, cx = null, W = 0, H = 0, DPR = 1, P = [], running = false, last = 0;
  var FOV = 520; // perspective strength
  var POW = ((navigator.hardwareConcurrency || 4) >= 6 && (navigator.deviceMemory || 4) >= 4) ? 1.5 : 1; // stronger phones get more pieces
  var PAL = [
    ['#ff4d6d', '#ffb703', '#06d6a0', '#118ab2', '#8338ec', '#fb5607'],
    ['#f72585', '#7209b7', '#3a0ca3', '#4361ee', '#4cc9f0', '#ffd60a'],
    ['#ffd700', '#ffb703', '#fff1a8', '#f4a261', '#ffffff', '#ffe066'],
    ['#2ec4b6', '#cbf3f0', '#ff9f1c', '#ffbf69', '#e71d36', '#ffffff'],
    ['#ff99c8', '#fcf6bd', '#d0f4de', '#a9def9', '#e4c1f9', '#ffd6a5'],
    ['#00f5d4', '#00bbf9', '#fee440', '#f15bb5', '#9b5de5', '#ffffff'],
    ['#e63946', '#f1faee', '#a8dadc', '#457b9d', '#ffbe0b', '#fb8500']
  ];
  function reduced() { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function setup() {
    if (cv) return true;
    cv = document.createElement('canvas'); cx = cv.getContext && cv.getContext('2d'); if (!cx) { cv = null; return false; }
    cv.className = 'fx3d'; cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:63';
    document.body.appendChild(cv); size(); window.addEventListener('resize', size); return true;
  }
  function size() { DPR = Math.min(2, window.devicePixelRatio || 1); W = window.innerWidth; H = window.innerHeight; cv.width = W * DPR; cv.height = H * DPR; cx.setTransform(DPR, 0, 0, DPR, 0, 0); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shade(hex, k) { // k > 0 lighter, < 0 darker
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    var f = function (c) { return Math.max(0, Math.min(255, Math.round(k > 0 ? c + (255 - c) * k : c * (1 + k)))); };
    return 'rgb(' + f(r) + ',' + f(g) + ',' + f(b) + ')';
  }
  // a piece: 3D position (x, y in screen px around the centre, z depth), velocity, spin on 3 axes, shape, colour
  function piece(o) {
    var c = o.col; return { x: o.x, y: o.y, z: o.z || 0, vx: o.vx, vy: o.vy, vz: o.vz || 0, g: o.g == null ? 0.18 : o.g, drag: o.drag || 0.985,
      rx: rnd(0, 6.3), ry: rnd(0, 6.3), rz: rnd(0, 6.3), sx: rnd(-0.2, 0.2), sy: rnd(-0.25, 0.25), sz: rnd(-0.15, 0.15),
      w: o.w || rnd(7, 13), h: o.h || rnd(10, 18), shape: o.shape, front: shade(c, 0.25), back: shade(c, -0.35), col: c,
      life: o.life || rnd(150, 230), age: 0, trail: o.trail || 0, hist: [], wob: rnd(0, 6.3), glow: !!o.glow };
  }
  function proj(p) { var s = FOV / (FOV + p.z); return { x: W / 2 + p.x * s, y: H / 2 + p.y * s, s: s }; }
  function star(ctx, r, n, inner) { ctx.beginPath(); for (var i = 0; i < n * 2; i++) { var a = Math.PI * i / n - Math.PI / 2, rr = i % 2 ? r * inner : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); }
  function heart(ctx, r) { ctx.beginPath(); ctx.moveTo(0, r * 0.35); ctx.bezierCurveTo(r * 1.1, -r * 0.4, r * 0.45, -r * 1.1, 0, -r * 0.45); ctx.bezierCurveTo(-r * 0.45, -r * 1.1, -r * 1.1, -r * 0.4, 0, r * 0.35); ctx.closePath(); }
  function draw(p) {
    var q = proj(p); if (q.s <= 0) return;
    var fade = p.age > p.life - 40 ? Math.max(0, (p.life - p.age) / 40) : 1;
    var depthA = Math.max(0.35, Math.min(1, q.s)); // far pieces are fainter
    if (p.trail && p.hist.length > 1) { // fireworks: a glowing trail
      cx.globalAlpha = 0.5 * fade * depthA; cx.strokeStyle = p.col; cx.lineWidth = Math.max(1, 2.2 * q.s); cx.beginPath();
      for (var i = 0; i < p.hist.length; i++) { var h = proj(p.hist[i]); if (i) cx.lineTo(h.x, h.y); else cx.moveTo(h.x, h.y); } cx.stroke();
    }
    cx.save(); cx.translate(q.x, q.y); cx.rotate(p.rz);
    var cosx = Math.cos(p.rx), cosy = Math.cos(p.ry); // turning about x and y squashes the piece, and shows its back when negative
    var face = cosx * cosy >= 0, sc = q.s;
    cx.scale(sc * Math.max(0.08, Math.abs(cosy)), sc * Math.max(0.08, Math.abs(cosx)));
    cx.globalAlpha = fade * depthA;
    // light from the top left: brightness follows how much the piece faces us
    var lit = Math.abs(cosx * cosy), col = face ? p.front : p.back;
    if (p.glow) { cx.shadowColor = p.col; cx.shadowBlur = 12; }
    if (p.shape === 'rect') { cx.fillStyle = col; cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); cx.fillStyle = 'rgba(255,255,255,' + (0.35 * lit).toFixed(2) + ')'; cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * 0.28); }
    else if (p.shape === 'circle') { var gr = cx.createRadialGradient(-p.w * 0.2, -p.w * 0.2, 1, 0, 0, p.w * 0.6); gr.addColorStop(0, '#fff'); gr.addColorStop(0.35, face ? p.front : p.col); gr.addColorStop(1, p.back); cx.fillStyle = gr; cx.beginPath(); cx.arc(0, 0, p.w * 0.55, 0, 6.29); cx.fill(); }
    else if (p.shape === 'tri') { cx.fillStyle = col; cx.beginPath(); cx.moveTo(0, -p.h / 2); cx.lineTo(p.w / 2, p.h / 2); cx.lineTo(-p.w / 2, p.h / 2); cx.closePath(); cx.fill(); }
    else if (p.shape === 'ribbon') { cx.strokeStyle = col; cx.lineWidth = p.w * 0.45; cx.lineCap = 'round'; cx.beginPath(); for (var k = 0; k <= 6; k++) { var yy = -p.h + k * p.h / 3, xx = Math.sin(p.wob + k) * p.w * 0.6; if (k) cx.lineTo(xx, yy); else cx.moveTo(xx, yy); } cx.stroke(); }
    else if (p.shape === 'star') { var gs = cx.createLinearGradient(-p.w, -p.w, p.w, p.w); gs.addColorStop(0, '#fffbe6'); gs.addColorStop(0.4, face ? p.front : p.col); gs.addColorStop(1, p.back); cx.fillStyle = gs; star(cx, p.w, 5, 0.45); cx.fill(); cx.lineWidth = 1; cx.strokeStyle = 'rgba(255,255,255,.7)'; cx.stroke(); }
    else if (p.shape === 'spark') { cx.fillStyle = '#fff'; star(cx, p.w, 4, 0.22); cx.fill(); }
    else if (p.shape === 'heart') { cx.fillStyle = col; heart(cx, p.w); cx.fill(); cx.fillStyle = 'rgba(255,255,255,' + (0.4 * lit).toFixed(2) + ')'; cx.beginPath(); cx.arc(-p.w * 0.35, -p.w * 0.45, p.w * 0.18, 0, 6.29); cx.fill(); }
    else if (p.shape === 'dot') { cx.fillStyle = p.col; cx.beginPath(); cx.arc(0, 0, p.w / 2, 0, 6.29); cx.fill(); }
    cx.restore(); cx.shadowBlur = 0;
  }
  function step(t) {
    var dt = last ? Math.min(2.5, (t - last) / 16.7) : 1; last = t;
    cx.clearRect(0, 0, W, H);
    P.sort(function (a, b) { return b.z - a.z; }); // far pieces first
    for (var i = P.length - 1; i >= 0; i--) {
      var p = P[i]; p.age += dt;
      if (p.trail) { p.hist.push({ x: p.x, y: p.y, z: p.z }); if (p.hist.length > p.trail) p.hist.shift(); }
      p.vx *= Math.pow(p.drag, dt); p.vy = p.vy * Math.pow(p.drag, dt) + p.g * dt; p.vz *= Math.pow(p.drag, dt);
      if (p.shape === 'rect' || p.shape === 'ribbon' || p.shape === 'heart') p.vx += Math.sin(p.age * 0.08 + p.wob) * 0.05 * dt; // paper flutters
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rx += p.sx * dt; p.ry += p.sy * dt; p.rz += p.sz * dt; p.wob += 0.1 * dt;
      if (p.age > p.life || p.y > H * 0.75 + 200 || p.z < -FOV + 20) { P.splice(i, 1); continue; }
    }
    for (var j = 0; j < P.length; j++) draw(P[j]);
    if (P.length) requestAnimationFrame(step); else { running = false; last = 0; cx.clearRect(0, 0, W, H); }
  }
  function go() { if (!running) { running = true; requestAnimationFrame(step); } }
  function at(o) { return o && o.at ? { x: o.at.x - W / 2, y: o.at.y - H / 2 } : { x: 0, y: -H * 0.05 }; }
  var SHAPES = [['rect'], ['rect', 'ribbon'], ['rect', 'circle'], ['tri', 'rect'], ['heart', 'circle'], ['star', 'rect'], ['circle', 'ribbon'], ['rect', 'tri', 'circle', 'ribbon']];
  // ---------- variants ----------
  var V = {
    rain: function (o, pal, sh, n) { for (var i = 0; i < n; i++) P.push(piece({ x: rnd(-W / 2 - 20, W / 2 + 20), y: -H / 2 - rnd(-H * 0.18, 260), z: rnd(-220, 380), vx: rnd(-1.2, 1.2), vy: rnd(2.5, 5), vz: rnd(-0.5, 0.5), g: 0.06, drag: 0.992, shape: pick(sh), col: pick(pal), life: rnd(220, 320) })); },
    cannons: function (o, pal, sh, n) { [-1, 1].forEach(function (s) { for (var i = 0; i < n / 2; i++) { var a = rnd(0.8, 1.45), sp = rnd(15, 27); P.push(piece({ x: s * W / 2, y: H / 2, z: rnd(-150, 250), vx: -s * Math.cos(a) * sp, vy: -Math.sin(a) * sp, vz: rnd(-3, 3), g: 0.28, drag: 0.975, shape: pick(sh), col: pick(pal) })); } }); },
    burst: function (o, pal, sh, n) { var c = at(o); for (var i = 0; i < n; i++) { var th = rnd(0, 6.28), ph = Math.acos(rnd(-1, 1)), sp = rnd(5, 12); P.push(piece({ x: c.x, y: c.y, z: 0, vx: sp * Math.sin(ph) * Math.cos(th), vy: sp * Math.cos(ph) - 4, vz: sp * Math.sin(ph) * Math.sin(th) * 1.4, g: 0.22, drag: 0.965, shape: pick(sh), col: pick(pal) })); } },
    fountain: function (o, pal, sh, n) { var c = at(o); for (var i = 0; i < n; i++) { var a = rnd(-0.4, 0.4) - Math.PI / 2, sp = rnd(10, 17); P.push(piece({ x: c.x + rnd(-10, 10), y: H / 2, z: rnd(-100, 100), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, vz: rnd(-3, 3), g: 0.3, drag: 0.98, shape: pick(sh), col: pick(pal) })); } },
    spiral: function (o, pal, sh, n) { var c = at(o); for (var i = 0; i < n; i++) { var a = i / n * 12.6, sp = 3 + i / n * 8; P.push(piece({ x: c.x, y: c.y, z: 0, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2, vz: Math.sin(a * 0.5) * 5, g: 0.12, drag: 0.97, shape: pick(sh), col: pick(pal), life: rnd(120, 170) })); } }
  };
  function fireworks(o, pal, n, type) {
    for (var b = 0; b < n; b++) (function (b) { setTimeout(function () {
      var cx0 = rnd(-W * 0.32, W * 0.32), cy0 = rnd(-H * 0.36, -H * 0.12), cz = rnd(-120, 200), col = pick(pal), col2 = pick(pal), m = type === 'ring2' ? 2 : 1;
      for (var r = 0; r < m; r++) { var cnt = type === 'willow' ? 46 : 54, sp = type === 'willow' ? 4.5 : (r ? 4.2 : 7.2), tilt = rnd(-1, 1);
        for (var i = 0; i < cnt; i++) { var th = rnd(0, 6.28), ph = Math.acos(rnd(-1, 1)), vx, vy, vz;
          if (type === 'ring' || type === 'ring2') { var a = i / cnt * 6.283; vx = Math.cos(a) * sp; vy = Math.sin(a) * sp * Math.cos(tilt); vz = Math.sin(a) * sp * Math.sin(tilt) * 2; }
          else if (type === 'heart') { var t2 = i / cnt * 6.283; vx = 16 * Math.pow(Math.sin(t2), 3) * 0.42; vy = -(13 * Math.cos(t2) - 5 * Math.cos(2 * t2) - 2 * Math.cos(3 * t2) - Math.cos(4 * t2)) * 0.42; vz = rnd(-1, 1); }
          else { vx = sp * Math.sin(ph) * Math.cos(th); vy = sp * Math.cos(ph); vz = sp * Math.sin(ph) * Math.sin(th) * 1.5; }
          P.push(piece({ x: cx0, y: cy0, z: cz, vx: vx, vy: vy, vz: vz, g: type === 'willow' ? 0.07 : 0.1, drag: type === 'willow' ? 0.985 : 0.955, shape: 'dot', w: rnd(3, 5), col: r ? col2 : col, life: type === 'willow' ? rnd(120, 160) : rnd(70, 100), trail: type === 'willow' ? 14 : 7, glow: true }));
        }
        for (var s = 0; s < 8; s++) P.push(piece({ x: cx0, y: cy0, z: cz, vx: rnd(-3, 3), vy: rnd(-3, 3), vz: rnd(-3, 3), g: 0.04, drag: 0.96, shape: 'spark', w: rnd(6, 10), col: '#ffffff', life: rnd(40, 70), glow: true }));
      }
      go();
    }, b * rnd(260, 420)); })(b);
  }
  function stars(o, pal, n, mode) {
    var c = at(o);
    for (var i = 0; i < n; i++) {
      if (mode === 'fall') P.push(piece({ x: rnd(-W / 2, W / 2), y: -H / 2 - rnd(0, 200), z: rnd(-150, 300), vx: rnd(-1, 1), vy: rnd(2, 4), vz: 0, g: 0.06, drag: 0.99, shape: 'star', w: rnd(9, 17), col: pick(['#ffd700', '#ffe066', '#ffb703', '#fff1a8']), life: rnd(180, 260) }));
      else { var th = rnd(0, 6.28), sp = rnd(4, 9); P.push(piece({ x: c.x, y: c.y, z: 0, vx: Math.cos(th) * sp, vy: Math.sin(th) * sp - 2, vz: rnd(-4, 4), g: 0.15, drag: 0.96, shape: i % 3 ? 'star' : 'spark', w: rnd(8, 15), col: pick(['#ffd700', '#ffe066', '#ffb703', pick(pal)]), glow: i % 3 === 0 })); }
    }
  }
  // each moment has its own list of looks, taken in turn
  var LOOKS = {
    ok: [['burst', 26], ['spiral', 28], ['stars', 14], ['burst', 22, 'hearts'], ['fountainS', 22]],
    streak: [['fountain+cannons', 120], ['stars+cannons', 110, 'burst'], ['spiral+rain', 120], ['cannons', 160]],
    win: [['rain+cannons+fw', 240], ['cannons+rain+stars', 220], ['rain+cannons+heart', 230], ['rain+fw', 300, 'willow'], ['cannons+fw', 260, 'ring2'], ['rain+cannons', 320]], // Max: fill the whole screen, from the top and from the sides
    reward: [['burst+stars', 60], ['fountain+stars', 60], ['stars', 40, 'fall']],
    trans: [['spiral', 22], ['burst', 18], ['stars', 10]]
  };
  var TURN = {};
  function nextLook(k) { var L = LOOKS[k] || LOOKS.ok, t = TURN[k]; if (!t || !t.length) { t = TURN[k] = L.map(function (x, i) { return i; }).sort(function () { return Math.random() - 0.5; }); } return L[t.shift()]; }
  var palTurn = [];
  function nextPal() { if (!palTurn.length) palTurn = PAL.map(function (x, i) { return i; }).sort(function () { return Math.random() - 0.5; }); return PAL[palTurn.shift()]; }
  function play(kind, o) {
    o = o || {};
    if (reduced() || !document.body || !setup()) return false;
    if (P.length > 760) return true; // enough on screen already
    var lk = nextLook(kind), pal = nextPal(), sh = pick(SHAPES), name = lk[0], n = Math.round(lk[1] * POW);
    if (lk[2] === 'hearts') sh = ['heart'];
    name.split('+').forEach(function (part) {
      if (part === 'fw') fireworks(o, pal, 3, lk[2] || pick(['sphere', 'ring', 'ring2', 'willow', 'heart']));
      else if (part === 'heart') fireworks(o, pal, 1, 'heart');
      else if (part === 'stars') stars(o, pal, kind === 'win' ? 30 : (n || 16), lk[2] === 'fall' || kind === 'win' ? 'fall' : 'burst');
      else if (part === 'fountainS') V.fountain(o, pal, sh, n);
      else if (V[part]) V[part](o, pal, sh, n);
    });
    go(); return true;
  }
  window.ITQANFX = { play: play };
})();
