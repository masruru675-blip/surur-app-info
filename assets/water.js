// Surūr: tulips on still water, one for each ayah, in the app's own flat colours. A plain 2D canvas; nothing is saved or sent.
// Water(canvas) draws one scene. The home page runs one behind the whole page; other pages have a still one at the top and the end.
(function () {
  'use strict';
  var Q = window.SururQuran, AY = Q.AYAHS, ST = Q.START;
  var params = new URLSearchParams(location.search), debug = params.has('debug');
  var rq = window.matchMedia('(prefers-reduced-motion: reduce)');
  function calm() { return rq.matches || (debug && params.has('reduce')); }
  var skew = 0; function clock() { return performance.now() + skew; }

  function clamp(v, a, b) { return Math.max(a === undefined ? 0 : a, Math.min(b === undefined ? 1 : b, v)); }
  function io(u) { u = clamp(u); return u * u * (3 - 2 * u); }
  function out(u) { return 1 - Math.pow(1 - clamp(u), 3); }
  function hex(h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }); }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function css(c, a) { return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + (a === undefined ? 1 : clamp(a)) + ')'; }
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  // The app's Qiyam colours for night, morning and day.
  var TONES = {
    night: { c: '#0C0F1A', s: '#232A3E', leaf: '#AFC0F0', deep: '#6F86CC', hi: '#EEF0F7', stem: '#6F86CC', gold: '#D8B465', goldHi: '#F6E7BC', mark: '#D8B465', line: '#2E3550', disc: '#1E2A4A' },
    morning: { c: '#F2EFEA', s: '#E6E2DC', leaf: '#2E3F73', deep: '#3F5290', hi: '#AEBBE6', stem: '#5267AE', gold: '#C2933A', goldHi: '#EBCB82', mark: '#A07A2C', line: '#D6D0C6', disc: '#F6E7BC' },
    day: { c: '#EEF0F5', s: '#E1E5EE', leaf: '#2E3F73', deep: '#3F5290', hi: '#AEBBE6', stem: '#5267AE', gold: '#C2933A', goldHi: '#EBCB82', mark: '#A07A2C', line: '#CDD3E0', disc: '#FFFFFF' },
    // The other four skins at night, for the picker on How it works.
    ward: { c: '#140D11', s: '#30232A', leaf: '#F0B3CB', deep: '#B3678A', hi: '#F9EEF2', stem: '#B3678A', gold: '#E8B98A', goldHi: '#FBE6D0', mark: '#E8B98A', line: '#4A2A3B', disc: '#4A2338' },
    riwaya: { c: '#14100D', s: '#2F2620', leaf: '#EBB194', deep: '#B9714F', hi: '#F7EFE2', stem: '#A98468', gold: '#D9A55A', goldHi: '#F6E3BE', mark: '#D9A55A', line: '#4A3226', disc: '#3B2A22' },
    hajar: { c: '#0E0F11', s: '#25282C', leaf: '#D9BE85', deep: '#8F7C52', hi: '#F1EEE6', stem: '#7E8790', gold: '#C9A55C', goldHi: '#F3E3BC', mark: '#D9BE85', line: '#34383D', disc: '#2A3038' },
    bahr: { c: '#0A1114', s: '#1F2C31', leaf: '#95D3DC', deep: '#3F8795', hi: '#EEF6F4', stem: '#3F8795', gold: '#E0BC7A', goldHi: '#F8EACB', mark: '#E0BC7A', line: '#1E4650', disc: '#123F4A' }
  };
  Object.keys(TONES).forEach(function (k) { var t = TONES[k]; Object.keys(t).forEach(function (n) { t[n] = hex(t[n]); }); });

  function growth(days) { return 0.1 + 0.9 * Math.min(1, Math.log2(1 + days) / Math.log2(121)); }

  // ---------- Shapes ----------
  function petal(g, L, w, tip, col, cut, s) {
    g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-w * 1.3, -L * 0.06, -w * 1.16, -L * 0.64, tip, -L); g.bezierCurveTo(w * 1.16, -L * 0.64, w * 1.3, -L * 0.06, 0, 0);
    g.fillStyle = col; g.fill(); if (cut && s > 9) { g.strokeStyle = cut; g.lineWidth = Math.min(1.1, s * 0.028); g.stroke(); }
  }
  // A tulip: a closed cup when young, its outer petals turning out as it is revised.
  function tulip(g, x, y, s, open, lean, c1, c2, c3, cut) {
    g.save(); g.translate(x, y); g.rotate(lean); var L = s * 1.28, o = clamp(open), d;
    if (s < 5) { petal(g, L, s * 0.5, 0, c2, 0, s); g.restore(); return; }
    if (o > 0.5) for (d = -1; d < 2; d += 2) { g.save(); g.rotate(d * (0.2 + o * 0.52)); petal(g, L * 0.88, s * 0.26, d * s * 0.16 * o, c3, cut, s); g.restore(); }
    for (d = -1; d < 2; d += 2) { g.save(); g.translate(d * s * 0.12, 0); g.rotate(d * (0.02 + o * 0.08)); petal(g, L * 0.8, s * 0.22, 0, c3, cut, s); g.restore(); }
    for (d = -1; d < 2; d += 2) { g.save(); g.translate(d * s * 0.08, 0); g.rotate(d * (0.12 + o * 0.24)); petal(g, L * 0.97, s * 0.34, d * s * 0.1 * o, c1, cut, s); g.restore(); }
    petal(g, L * (0.9 + 0.05 * o), s * 0.35, 0, c2, cut, s); g.restore();
  }
  // A long leaf from the foot of the stem.
  function blade(g, x, y, len, dir, bend, col, dark) {
    var tx = x + dir * len * (0.26 + bend), ty = y - len * (0.96 - Math.abs(bend) * 0.5), w = len * 0.085, mx = x + dir * w * 1.1;
    g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x - dir * w * 0.5, y - len * 0.4, x + dir * w * 0.2, y - len * 0.78, tx, ty);
    g.bezierCurveTo(x + dir * w * 2.9, y - len * 0.6, x + dir * w * 2.2, y - len * 0.22, x, y); g.fillStyle = col; g.fill();
    if (len < 40) return;
    g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(mx, y - len * 0.35, mx + dir * w * 0.3, y - len * 0.7, tx, ty);
    g.bezierCurveTo(x + dir * w * 2.9, y - len * 0.6, x + dir * w * 2.2, y - len * 0.22, x, y); g.fillStyle = dark; g.fill();
  }

  // ---------- Beds: every surah in order, in rows either side of a path ----------
  function weight(n) { return Math.pow(AY[n - 1], 0.55) + 2.2; }
  function layBeds(W, H) {
    var N = 114, gap = Math.max(10, W * 0.02), half = (W - gap) / 2, most = Math.ceil(clamp(W / 34, 10, 34)), total = 0, beds = [], n, k;
    for (n = 1; n <= N; n++) total += weight(n);
    var ar = 2 * half * H / total, best = [0], from = [0];
    for (var e = 1; e <= N; e++) {
      best[e] = Infinity; var sum = 0;
      for (var b = e - 1; b >= 0 && e - b <= most; b--) {
        sum += weight(b + 1) * ar; if (e - b < 2) continue;
        var h = sum / (2 * half), cost = 0; for (k = b; k < e; k++) cost += Math.pow(Math.log(weight(k + 1) * ar / h / h), 2);
        if (best[b] + cost < best[e]) { best[e] = best[b] + cost; from[e] = b; }
      }
    }
    var rows = []; for (e = N; e > 0; e = from[e]) rows.unshift([from[e], e]);
    var y = 0, g = W < 500 ? 1.4 : 2;
    rows.forEach(function (r) {
      var all = 0, s = 0, cut = r[0] + 1, off = 9; for (k = r[0]; k < r[1]; k++) all += weight(k + 1);
      var h = all * ar / (2 * half); for (k = r[0]; k < r[1] - 1; k++) { s += weight(k + 1); if (Math.abs(s / all - 0.5) < off) { off = Math.abs(s / all - 0.5); cut = k + 1; } }
      [[r[0], cut, 0], [cut, r[1], half + gap]].forEach(function (side) {
        var sm = 0, x = side[2]; for (k = side[0]; k < side[1]; k++) sm += weight(k + 1);
        for (k = side[0]; k < side[1]; k++) { var w = half * weight(k + 1) / sm; beds.push({ n: k + 1, x: x + g, y: y + g, w: w - 2 * g, h: h - 2 * g }); x += w; }
      });
      y += h;
    });
    beds.forEach(function (b) {
      var count = AY[b.n - 1], pad = Math.min(4, b.w * 0.1), w = b.w - 2 * pad, h = b.h - 2 * pad, c = 1, size = 0;
      for (k = 1; k <= count; k++) { var R = Math.ceil(count / k), q = Math.min(w / k, h / R); if (q > size) { size = q; c = k; } }
      var rowsIn = Math.ceil(count / c); b.size = Math.min(size, 15); b.p = new Float32Array(count * 2);
      for (k = 0; k < count; k++) { b.p[k * 2] = pad + w * (k % c + 0.5) / c; b.p[k * 2 + 1] = pad + h * (Math.floor(k / c) + 0.5) / rowsIn; }
    });
    return beds.sort(function (a, b) { return a.n - b.n; });
  }

  // ---------- One scene ----------
  function Water(cv, opts) {
    opts = opts || {};
    var g = cv.getContext('2d'), W = 0, H = 0, me = this, raf = 0, last = 0, seen = true;
    var tone = {}, toneTo = TONES[opts.tone || 'night']; Object.keys(toneTo).forEach(function (k) { tone[k] = toneTo[k].slice(); });
    var surah = 0, stems = [], old = [], beds = null, region = null, page = 0, pageTo = 0, disc = 0, discTo = 0, marks = 0, marksTo = 0;
    var phone = 0, phoneTo = 0, pic = null, picReady = false, ripples = [], pointer = null, nextGust = clock() + 5000, gust = null;
    var leafOn = new Float32Array(6236), leafAt = new Float64Array(6236).fill(Infinity), leafGold = new Float32Array(6236), goldFor = null;
    var roof = 0, roofTo = 0; // flowers and the disc keep below this, so words are never covered
    // The camera: zoom is about the horizon, so everything on the water grows or shrinks as if we moved towards it. cx is the flower it faces.
    var zoom = 1, zoomTo = 1, face = 0, faceTo = 0, rise = 0, riseTo = 0, sun = 0, sunTo = 0, crowd = 0, crowdTo = 0, field = null, rows = [], baked = {}, sharp = 2, slowFor = 0, toneIs = opts.tone || 'night', toneWas = toneIs;
    function hb() { return H * (opts.horizon || (W < 700 ? 0.7 : 0.66)); }
    function hy() { return hb() - H * (W < 700 ? 0.17 : 0.14) * rise; }
    function closest() { return stems[0] ? Math.min(6, H * (W < 700 ? 0.3 : 0.36) / (1.28 * stems[0].S)) : 1; }

    // Where each ayah stands: the first at the front, rows running back to the horizon.
    function place(list, n) {
      var N = AY[n - 1], wide = W >= 700, cols = N <= 8 ? N : Math.min(wide ? 40 : 18, Math.ceil(Math.sqrt(N * clamp(W / H * 2.1, 1.25, 4)))), rows = Math.ceil(N / cols), r = rng(n * 131);
      var front = H * (opts.front || 0.955), back = hb() + (front - hb()) * (rows === 1 ? 0.62 : 0.1), far = rows === 1 ? 0 : 1.25, sBack = 1 / (1 + far);
      var S = Math.min(H * (rows === 1 ? 0.115 : 0.088), W * 0.96 / cols * 0.56 + 5);
      for (var i = 0; i < N; i++) {
        var row = Math.floor(i / cols), inRow = row === rows - 1 ? N - row * cols : cols, z = rows === 1 ? 0 : row / (rows - 1), s = 1 / (1 + far * z), f = list[i];
        var jx = N <= 8 ? (r() - 0.5) * 0.16 / cols : (r() - 0.5) * 0.62 / cols, jz = rows === 1 ? (r() - 0.5) * 0.5 : (r() - 0.5) * 0.35, tall = 0.78 + r() * 0.44;
        var u = (i % cols + 0.5) / inRow - 0.5 + jx + (row % 2 ? 0.22 / cols : 0), spread = rows === 1 ? Math.min(0.9, cols * S * 4.4 / W) : 0.98;
        f.z = z; f.s = s; f.S = S * s; f.x = W / 2 + u * W * spread * (0.7 + 0.3 * s) * Math.min(1, inRow / cols + 0.3);
        f.y = rows === 1 ? back + jz * H * 0.08 : back + (front - back) * (s - sBack) / (1 - sBack) + jz * (front - back) / rows * s;
        f.tall = tall * (H * (rows === 1 ? 0.2 : 0.15) + S * 2.1) * s;
      }
      list.order = list.slice().sort(function (a, b) { return a.y - b.y; });
    }
    function make(n) {
      var r = rng(n * 77 + 5), list = [];
      for (var i = 0; i < AY[n - 1]; i++) list.push({ i: i, on: 0, onTo: 0, onAt: 0, gr: 0.1, grTo: 0.1, grAt: 0, gold: 0, goldTo: 0, goldAt: 0, k: r(), hue: r(), a: 0, v: 0, hit: 0 });
      return list;
    }
    function size(again) {
      var r = cv.getBoundingClientRect(), w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
      if (w === W && h === H && !again) return; W = w; H = h; field = null;
      var d = Math.min(sharp, window.devicePixelRatio || 1); if (W * H * d * d > 5e6) d = Math.sqrt(5e6 / (W * H));
      cv.width = Math.round(W * d); cv.height = Math.round(H * d); me.dpr = d;
      if (surah) place(stems, surah); if (old.n) place(old, old.n);
    }

    // ---------- Drawing ----------
    function drawDisc(w) {
      var y0 = hy(), R = Math.min(W * (W < 700 ? 0.43 : 0.3), H * 0.27) * (1 + 0.35 * sun), cy = y0 + R - 2 * R * disc;
      if (disc > 0.005 && w > 0) {
        g.save(); g.beginPath(); g.rect(0, 0, W, y0); g.clip(); g.fillStyle = css(tone.disc, w); g.beginPath(); g.arc(W / 2, cy, R, 0, 7); g.fill(); g.restore();
        var by = 2 * y0 - cy; g.fillStyle = css(tone.disc, 0.5 * w);
        for (var yy = 0; yy < 2 * R && y0 + yy < H; yy += 6) { var q = R * R - (y0 + yy - by) * (y0 + yy - by); if (q > 0) { var hw = Math.sqrt(q) * (1 - yy / R * 0.12); g.fillRect(W / 2 - hw, y0 + yy + 1, hw * 2, Math.max(0.8, 4.6 - yy * 0.02)); } }
      }
      g.strokeStyle = css(tone.line, w); g.lineWidth = 1; g.beginPath(); g.moveTo(0, y0); g.lineTo(W, y0); g.stroke();
    }
    function drawRipples(now, w) {
      ripples.forEach(function (p) {
        var q = (now - p.t) / p.d; if (q < 0 || q > 1) return;
        for (var j = 0; j < 3; j++) { var e = q - j * 0.13; if (e <= 0) continue; g.strokeStyle = css(p.gold ? tone.gold : tone.leaf, (1 - q) * 0.45 * w); g.lineWidth = 1; g.beginPath(); g.ellipse(p.x, p.y, p.r * out(e), p.r * 0.2 * out(e), 0, 0, 7); g.stroke(); }
      });
    }
    function drawStem(f, w, bed, reflect) {
      if (f.on < 0.004) return;
      var fold = io((w - 0.12 * f.i / 60) / 0.88), up = out(f.on) * (1 - phone * (f.z < 0.55 && Math.abs(f.x - W / 2) < phoneW() / 2 + (W < 700 ? 24 : 70) ? 1 : 0)), part = 1; if (up < 0.004) return;
      var h = f.tall * (0.5 + f.gr * 0.62) * up * part * (1 + 0.05 * f.gold), room = f.y - (hb() + (roof - hy()) / zoom) - f.S * 1.5, near1 = f.i === 0 && face > 0 ? face : 0, lean = f.a * (1 - 0.8 * near1) + (f.k - 0.5) * 0.26 * (1 - near1), S = f.S * (0.62 + f.gr * 0.42) * (0.3 + 0.7 * up); if (h > room * (0.8 + 0.2 * f.hue)) h = Math.max(f.S, room * (0.8 + 0.2 * f.hue)); if (zoom < 1) { var away = clamp((1 - zoom) / (1 - far())); h *= 1 - 0.62 * away; S *= 1 - 0.45 * away; } if (near1) h += ((f.y - hb() - H * 0.012) * up - h) * near1;
      var X = f.x + Math.sin(lean) * h, Y = f.y - Math.cos(lean) * h, fog = f.z * (0.34 - 0.1 * f.gold), op = (0.1 + f.gr * 0.95) * io((up - 0.5) / 0.5);
      var kind = f.hue > 0.66 ? 0.5 : 0, base = mix(tone.leaf, tone.deep, kind), a = mix(mix(base, tone.gold, f.gold), tone.c, fog), b = mix(mix(mix(tone.hi, tone.leaf, Math.min(1, kind + 0.14 + f.z * 0.9)), mix(tone.goldHi, tone.gold, f.z * 0.8), f.gold), tone.c, fog);
      var c = mix(mix(tone.deep, tone.gold, f.gold), tone.c, fog + 0.16), green = mix(tone.stem, tone.c, 0.42 + fog * 0.75), shade = mix(tone.stem, tone.c, 0.58 + fog * 0.6);
      if (bed && fold < 1) { X = bed.x0 + bed.p[f.i * 2] + (X - bed.x0 - bed.p[f.i * 2]) * fold; Y = bed.y0 + bed.p[f.i * 2 + 1] + (Y - bed.y0 - bed.p[f.i * 2 + 1]) * fold - Math.sin(fold * 3.14) * 22; S = bed.size * 0.4 + (S - bed.size * 0.4) * fold; }
      var st = io((fold - 0.4) / 0.6);
      if (reflect) {
        if (st <= 0 || f.y > H) return;
        // The mirrored stem, then the flower as a few short strokes on the water.
        var L = (f.y - Y) * 0.7, y0 = f.y + L, wide = S * 0.52; g.strokeStyle = css(mix(tone.c, green, 0.45 * st)); g.lineWidth = Math.max(0.6, 2.2 * f.s); g.beginPath(); g.moveTo(f.x, f.y); g.lineTo(X, y0); g.stroke(); if (y0 > H + S) return;
        g.lineCap = 'round'; g.lineWidth = Math.max(1, 3.4 * f.s); g.strokeStyle = css(mix(tone.c, a, 0.36 * st));
        for (var q = 0; q < 4; q++) { var bw = wide * [0.55, 1, 0.8, 0.36][q], bx = X + (q % 2 ? 1 : -1) * S * 0.07, yy = y0 + q * S * 0.27; g.beginPath(); g.moveTo(bx - bw, yy); g.lineTo(bx + bw, yy); g.stroke(); }
        return;
      }
      if (st > 0) {
        var mx = f.x + (X - f.x) * 0.2, my = f.y + (Y - f.y) * 0.6, col = css(green, st);
        if (f.S > 7) { var grow = up * st * (0.55 + f.gr * 0.45); blade(g, f.x, f.y, h * (0.5 + f.k * 0.24) * grow, f.k > 0.5 ? 1 : -1, lean * 0.6, col, css(shade, st)); blade(g, f.x, f.y, h * (0.36 + f.hue * 0.2) * grow, f.k > 0.5 ? -1 : 1, lean * 0.4, col, css(shade, st)); }
        g.strokeStyle = col; g.lineCap = 'round'; g.lineWidth = Math.max(0.7, 2.6 * f.s); g.beginPath(); g.moveTo(f.x, f.y); g.quadraticCurveTo(mx, my, X, Y); g.stroke();
      }
      tulip(g, X, Y, S, op * fold, lean * 1.15, css(a), css(b), css(c), css(mix(c, tone.c, 0.35), fold));
    }
    // Fine lines of still water across the reflections, wider apart towards the front.
    function drawWater(w) {
      g.fillStyle = css(tone.c, 0.9 * w); for (var y = hy() + 2, d = 3; y < H; y += d, d += 0.16) g.fillRect(0, y, W, d * 0.42);
    }
    function phoneW() { return Math.min(W * (W < 700 ? 0.63 : 0.74), H * 0.42, 370); }
    function drawPhone() {
      if (!picReady || phone < 0.004) return;
      var w = phoneW(), h = w * 1311 / 603, water = H * 0.9, y = water - (water - Math.max(roof + 14, H * 0.32)) * out(phone), x = W / 2 - w / 2, r = w * 0.13, b = w * 0.022;
      function body(img) { g.fillStyle = css(tone.line); g.beginPath(); g.roundRect(x - b - 1, y - b - 1, w + 2 * b + 2, h + 2 * b, r + b); g.fill(); g.fillStyle = '#05070F'; g.beginPath(); g.roundRect(x - b, y - b, w + 2 * b, h + 2 * b, r + b); g.fill(); g.save(); g.beginPath(); g.roundRect(x, y, w, h, r); g.clip(); g.drawImage(img, x, y, w, h); g.restore(); }
      g.save(); g.beginPath(); g.rect(0, 0, W, water); g.clip(); body(pic); g.restore();
      g.save(); g.beginPath(); for (var yy = 0; water + yy < H; yy += 5) g.rect(0, water + yy, W, Math.max(1, 3.6 - yy * 0.03)); g.clip(); g.globalAlpha = 0.22; g.translate(0, 2 * water); g.scale(1, -1); body(pic); g.restore();
    }
    // The whole Qur'an: 6,236 small tulips to the horizon, blooming from the front backwards. Each row is drawn once as a strip and moved whole; only rows still blooming are drawn flower by flower.
    function layField() {
      field = []; rows = []; baked = {}; var r = rng(6236), small = W < 700, s0 = small ? 15 : 24, gap = s0 * 1.5, G = H * 1.03 - (hb() - H * (small ? 0.17 : 0.14)), d = 1;
      while (field.length < 6236) {
        var n = Math.min(6236 - field.length, Math.ceil(W * 1.1 * d / gap)), row = [], from = field.length;
        for (var i = 0; i < n; i++) row.push({ x: ((i + 0.5) / n - 0.5 + (r() - 0.5) * 0.7 / n) * W * 1.1, y: G / (d * (1 + (r() - 0.5) * 0.1)), s: s0 / d / 26, tall: 0.8 + r() * 0.4, kind: r() < 0.16 ? 2 : r() < 0.4 ? 1 : 0, key: r() });
        row.sort(function (a, b) { return a.key - b.key; }); field = field.concat(row); rows.push({ from: from, to: from + n, far: Math.min(3, Math.floor((d - 1) / 2.6)) }); d += small ? 0.17 : 0.2;
      }
      var last = G / d; field.forEach(function (f) { f.y = Math.max(1, (f.y - last) * G / (G - last)); }); // the last row meets the horizon
      rows.forEach(function (o) { o.top = Infinity; o.low = 0; for (var i = o.from; i < o.to; i++) { var f = field[i]; o.top = Math.min(o.top, f.y - 128 * f.s * f.tall); o.low = Math.max(o.low, f.y); } });
    }
    function stamps(T) {
      return [0, 1, 2, 3].map(function (far) { return [0, 1, 2].map(function (kind) {
        var c = document.createElement('canvas'), k = me.dpr * [1, 0.5, 0.3, 0.2][far], x = c.getContext('2d'), fog = far * 0.13, gold = kind === 2, low = gold ? T.gold : T.deep; c.width = 64 * k; c.height = 128 * k; x.scale(k, k);
        var m = function (a) { return css(mix(a, T.c, fog)); }, st = css(mix(T.stem, T.c, 0.4 + fog)), sh = css(mix(T.stem, T.c, 0.56 + fog));
        blade(x, 32, 126, 62, 1, 0, st, sh); blade(x, 32, 126, 48, -1, 0, st, sh); x.strokeStyle = st; x.lineWidth = 3; x.beginPath(); x.moveTo(32, 126); x.lineTo(32, 42); x.stroke();
        tulip(x, 32, 44, 26, 0.75, 0, m(gold ? T.gold : kind ? mix(T.leaf, T.deep, 0.5) : T.leaf), m(gold ? T.goldHi : mix(T.hi, T.leaf, kind ? 0.6 : 0.15)), css(mix(low, T.c, fog + 0.16)), 0); return c;
      }); });
    }
    function flower(c, set, o, f, x, y, z, up) { var w = 64 * f.s * z * (0.4 + 0.6 * up), h = 128 * f.s * z * f.tall * up; c.drawImage(set[o.far][f.kind], x - w / 2, y - h, w, h); }
    function bake(name) {
      if (!field) layField(); if (baked[name]) return baked[name];
      var set = stamps(TONES[name]), k = Math.min(me.dpr, 2400 / W) * 0.8;
      return baked[name] = { set: set, rows: rows.map(function (o) {
        var c = document.createElement('canvas'), x = c.getContext('2d'); c.width = Math.ceil(W * 1.1 * k); c.height = Math.max(1, Math.ceil((o.low - o.top) * k)); x.scale(k, k);
        for (var i = o.to - 1; i >= o.from; i--) flower(x, set, o, field[i], W * 0.55 + field[i].x, field[i].y - o.top, 1, 1); return c;
      }) };
    }
    function drawField(front) {
      if (crowd < 1) return; if (!field) layField();
      var z = zoom / far(), y0 = hy(), split = (H * 0.955 - hb()) * zoom, a = TONES[toneWas].c[0], b = toneTo.c[0], q = a === b ? 1 : clamp((tone.c[0] - a) / (b - a));
      function paint(name, alpha) {
        var art = bake(name); g.globalAlpha = alpha;
        for (var j = rows.length - 1; j >= 0; j--) {
          var o = rows[j]; if (o.from >= crowd || (o.low * z > split) !== front || y0 + o.top * z > H) continue;
          var span = Math.max(24, Math.min(520, crowd * 0.2));
          if (crowd - o.to >= span * 0.9 && z < 1.4) { g.drawImage(art.rows[j], W / 2 - W * 0.55 * z, y0 + o.top * z, W * 1.1 * z, (o.low - o.top) * z); continue; }
          for (var i = Math.min(o.to, Math.ceil(crowd)) - 1; i >= o.from; i--) { var f = field[i], x = W / 2 + f.x * z; if (x > -40 * z && x < W + 40 * z) flower(g, art.set, o, f, x, y0 + f.y * z, z, out((crowd - i) / span)); }
        }
        g.globalAlpha = 1;
      }
      if (q < 1) paint(toneWas, 1); if (q > 0) paint(toneIs, q);
    }
    function far() { return W < 700 ? 0.42 : 0.36; } // how far the camera pulls back for the whole field
    function drawBeds(alpha, now) {
      g.save(); g.globalAlpha = alpha; var paths = [], i, b, gone = page < 1 ? surah : 0;
      beds.forEach(function (b) {
        var any = leafOn[ST[b.n - 1]] > 0.02; g.fillStyle = css(tone.s, any ? 1 : 0.5); g.beginPath(); g.roundRect(b.x0, b.y0, b.w, b.h, Math.min(6, b.w * 0.16)); g.fill();
        if (me.due && me.due.indexOf(b.n) >= 0) { g.strokeStyle = css(tone.mark); g.lineWidth = 1.5; g.stroke(); }
      });
      for (i = 0; i < 6; i++) paths.push(new Path2D());
      for (var n = 1; n <= 114; n++) {
        if (n === gone) continue; b = beds[n - 1]; var o = ST[n - 1], c = AY[n - 1], s0 = b.size * 0.46;
        for (i = 0; i < c; i++) {
          var on = leafOn[o + i]; if (on < 0.02) continue;
          var gl = leafGold[o + i], s = s0 * on * (1 + 0.25 * Math.sin(Math.PI * gl)), x = b.x0 + b.p[i * 2], y = b.y0 + b.p[i * 2 + 1], ang = (i % 2 ? 0.62 : -0.62) + (gust ? gustAt(x, now) * 0.5 : 0), cs = Math.cos(ang) * s, sn = Math.sin(ang) * s, P = paths[Math.round(gl * 5)];
          P.moveTo(x - sn, y + cs); P.quadraticCurveTo(x - cs * 0.95, y - sn * 0.95, x + sn, y - cs); P.quadraticCurveTo(x + cs * 0.95, y + sn * 0.95, x - sn, y + cs);
        }
      }
      paths.forEach(function (P, k) { g.fillStyle = css(mix(tone.leaf, tone.gold, k / 5)); g.fill(P); });
      g.restore();
    }
    function draw(now) {
      g.setTransform(me.dpr, 0, 0, me.dpr, 0, 0); g.fillStyle = css(tone.c); g.fillRect(0, 0, W, H);
      var w = 1 - page, bed = beds && surah ? beds[surah - 1] : null, wa = io((w - 0.3) / 0.7);
      if (beds && page > 0.3) drawBeds(io((page - 0.3) / 0.7), now);
      if (page >= 1) return;
      drawDisc(wa); if (!stems.order) return;
      var x0 = W / 2 + (stems[0].x - W / 2) * face;
      function cam() { g.save(); g.translate(W / 2, hy()); g.scale(zoom, zoom); g.translate(-x0, -hb()); }
      function each(list, fold, b, reflect) { list.order.forEach(function (f) { drawStem(f, fold, b, reflect); }); }
      cam(); drawRipples(now, wa);
      if (marks > 0.01) stems.forEach(function (f) { if (f.on > 0.5) return; g.fillStyle = css(tone.leaf, 0.5 * marks * wa * (1 - f.on * 2) * (1 - f.z * 0.5)); g.beginPath(); g.ellipse(f.x, f.y, 5 * f.s, 1.8 * f.s, 0, 0, 7); g.fill(); });
      if (old.order) each(old, 1, null, true); each(stems, w, bed, true); g.restore(); drawWater(wa); drawField(false);
      cam(); if (old.order) each(old, 1, null, false);
      var stood = false; stems.order.forEach(function (f) { if (!stood && f.z < 0.45) { stood = true; g.restore(); drawPhone(); cam(); } drawStem(f, w, bed, false); }); g.restore(); if (!stood) drawPhone();
      drawField(true);
    }

    // ---------- Time ----------
    function gustAt(x, now) { var q = (now - gust) / 2600 * 1.5 - x / W; return q > 0 && q < 0.5 ? Math.sin(q * 6.283) * 0.5 : 0; }
    function near(v, to, k) { return Math.abs(to - v) < 0.002 ? to : v + (to - v) * k; }
    function tick() {
      raf = 0; var now = clock(), gap = now - (last || now - 16), dt = Math.min(50, gap), still = calm(), busy = false; last = now;
      // A phone that cannot keep up gets a slightly softer picture instead of a jerky one. Low Power Mode's steady 30 frames a second does not count.
      if (gap < 150 && !skew) { slowFor = Math.max(0, slowFor + (gap > 42 ? 1 : -1)); if (slowFor > 24 && sharp > 1.2) { slowFor = 0; sharp = sharp > 1.6 ? 1.5 : 1.2; size(true); } }
      var k = still ? 1 : 1 - Math.exp(-dt / 260), slow = still ? 1 : 1 - Math.exp(-dt / 420), before;
      Object.keys(tone).forEach(function (n) { for (var j = 0; j < 3; j++) { before = tone[n][j]; tone[n][j] = Math.abs(toneTo[n][j] - before) < 0.4 ? toneTo[n][j] : before + (toneTo[n][j] - before) * k; if (tone[n][j] !== before) busy = true; } });
      if (page !== pageTo) { page = still ? pageTo : clamp(page + (pageTo > page ? 1 : -1) * dt / 1150); busy = true; }
      [disc, marks, phone, roof].forEach(function (v, i) { var to = [discTo, marksTo, phoneTo, roofTo][i], n = near(v, to, slow); if (n !== v) busy = true; if (i === 0) disc = n; else if (i === 1) marks = n; else if (i === 2) phone = n; else roof = n; });
      var pan = still ? 1 : 1 - Math.exp(-dt / 520); // the camera moves more slowly than the flowers
      [zoom, face, rise, sun].forEach(function (v, i) { var n = near(v, [zoomTo, faceTo, riseTo, sunTo][i], pan); if (n !== v) busy = true; if (i === 0) zoom = n; else if (i === 1) face = n; else if (i === 2) rise = n; else sun = n; });
      if (crowd !== crowdTo) { crowd = Math.abs(crowdTo - crowd) < 2 ? crowdTo : crowd + (crowdTo - crowd) * slow; busy = true; }
      if (!gust && !still && opts.breeze !== false && now > nextGust) { gust = now; nextGust = now + 9000; }
      if (gust) { busy = true; if (now - gust > 2600) gust = null; }
      [stems, old].forEach(function (list) {
        for (var i = 0; i < list.length; i++) {
          var f = list[i], a = f.on, b = f.gr, c = f.gold;
          if (now >= f.onAt || still) f.on = near(f.on, f.onTo, slow); if (now >= f.grAt || still) f.gr = near(f.gr, f.grTo, slow); if (now >= f.goldAt || still) f.gold = near(f.gold, f.goldTo, k);
          if (f.goldTo && f.gold > 0.25 && now >= f.goldAt && !f.hit && !still && w1()) { f.hit = 1; f.v += (f.k - 0.5) * 0.0011; if (list.length < 60 || i % 6 === 0) ripples.push({ x: f.x, y: f.y, r: 62 * f.s, t: now, d: 1700, gold: 1 }); }
          if (gust) f.v += gustAt(f.x, now) * 0.0000085 * dt;
          f.v += -f.a * 0.000022 * dt - f.v * 0.0021 * dt; f.a = clamp(f.a + f.v * dt, -0.6, 0.6);
          if (Math.abs(f.a) > 0.0015 || Math.abs(f.v) > 0.00001) busy = true; else f.a = f.v = 0;
          if (a !== f.on || b !== f.gr || c !== f.gold || (!still && ((f.on !== f.onTo && now < f.onAt) || (f.gr !== f.grTo && now < f.grAt) || (f.gold !== f.goldTo && now < f.goldAt)))) busy = true;
        }
      });
      if (old.length && old.every(function (f) { return f.on < 0.01; })) old = [];
      if (beds) for (var i = 0; i < 6236; i++) {
        var o = leafOn[i], l = leafGold[i], want = goldFor ? goldFor(i, now) : 0;
        if (now >= leafAt[i]) leafOn[i] = near(o, 1, slow); else if (leafAt[i] < Infinity) busy = true;
        if (l !== want) leafGold[i] = near(l, want, k); if (o !== leafOn[i] || l !== leafGold[i]) busy = true;
      }
      ripples = ripples.filter(function (p) { return now - p.t < p.d; }); if (ripples.length) busy = true;
      if (me.ontick && me.ontick(now)) busy = true;
      draw(now); if (busy) kick(); else { last = 0; if (!still && opts.breeze !== false) { clearTimeout(me.wait); me.wait = setTimeout(kick, Math.max(100, nextGust - clock())); } }
    }
    function w1() { return page < 0.2; }
    function kick() { if (!raf && seen && !document.hidden) raf = requestAnimationFrame(tick); }

    // ---------- What a page can ask for ----------
    me.show = function (n) { if (n === surah) return; old = stems; old.n = surah; old.forEach(function (f) { f.onTo = 0; f.onAt = 0; }); if (pageTo || page > 0.5) old = []; surah = n; stems = make(n); place(stems, n); kick(); };
    // Grow the first `count` flowers in ayah order. Everything after is a target, so it can be changed at any moment.
    me.set = function (o) {
      var now = clock() + (o.wait || 0), N = stems.length;
      stems.forEach(function (f, i) {
        var at = now + (o.ms || 0) * i / N, on = i < (o.count === undefined ? N : o.count) ? 1 : 0, gr = clamp((o.grow === undefined ? 0.6 : o.grow) * (0.85 + f.hue * 0.3)), gold = typeof o.gold === 'function' ? o.gold(i) : o.gold ? 1 : 0;
        if (f.onTo !== on) { f.onTo = on; f.onAt = at; } if (f.grTo !== gr) { f.grTo = gr; f.grAt = at; }
        if (f.goldTo !== gold || (o.again && gold)) { if (gold > f.goldTo || o.again) f.hit = 0; f.goldTo = gold; f.goldAt = at; }
        if (o.now) { f.on = on; f.gr = gr; }
      });
      if (o.disc !== undefined) discTo = o.disc; marksTo = o.marks ? 1 : 0; kick();
    };
    // near: 1 faces the first flower up close, 0 shows the whole surah, -1 pulls back for the field. crowd: how many of the 6,236 are in bloom.
    me.camera = function (o) { faceTo = Math.max(0, o.near); zoomTo = o.near > 0 ? Math.pow(closest(), o.near) : Math.pow(far(), -o.near); riseTo = o.rise || 0; sunTo = o.sun || 0; crowdTo = o.crowd ? o.crowd + 540 : 0; kick(); };
    me.tone = function (name) { if (name !== toneIs) { toneWas = toneIs; toneIs = name; } toneTo = TONES[name]; kick(); };
    me.warm = function (names) { names.forEach(function (n, i) { setTimeout(function () { bake(n); }, 60 * i); }); }; // draws the rows ahead of time, so scrolling never waits for them
    me.phone = function (on, src) { if (src && (!pic || pic.name !== src)) { pic = new Image(); pic.name = src; picReady = false; pic.onload = function () { picReady = true; kick(); }; pic.src = src; } phoneTo = on ? 1 : 0; kick(); };
    me.beds = function (on, box, now) { if (now) page = on ? 1 : 0; if (box && (!region || ['x', 'y', 'w', 'h'].some(function (k) { return Math.abs(region[k] - box[k]) > 1; }))) { region = box; beds = layBeds(box.w, box.h); beds.forEach(function (b) { b.x0 = b.x + box.x; b.y0 = b.y + box.y; }); } pageTo = on ? 1 : 0; kick(); };
    me.know = function (a, b, ms) { var now = clock(); for (var i = a; i <= b; i++) if (leafAt[i] === Infinity) leafAt[i] = now + ms * (i - a) / (b - a + 1); kick(); };
    me.goldFor = function (fn) { goldFor = fn; kick(); };
    me.touch = function (x, y) {
      if (calm()) return; var dx = pointer ? clamp(x - pointer[0], -24, 24) : 0; pointer = [x, y]; if (!dx || page > 0.2) return;
      var bx = (x - W / 2) / zoom + W / 2 + ((stems[0] ? stems[0].x : W / 2) - W / 2) * face, by = (y - hy()) / zoom + hb();
      stems.forEach(function (f) { var d = Math.hypot(f.x - bx, (f.y - f.tall * 0.6 - by) * 0.6); if (d < 170) f.v += dx * (1 - d / 170) * 0.000085; }); kick();
    };
    me.roof = function (y, now) { roofTo = y; if (now) roof = y; kick(); };
    me.leave = function () { pointer = null; };
    me.push = function (v) { if (calm() || page > 0.2) return; stems.forEach(function (f) { f.v += v * (0.6 + f.k * 0.8) * (f.k > 0.5 ? 1 : 0.7); }); kick(); };
    me.drop = function (x, y) { if (!calm() && page < 0.2 && y > hy()) { ripples.push({ x: (x - W / 2) / zoom + W / 2 + ((stems[0] ? stems[0].x : W / 2) - W / 2) * face, y: (y - hy()) / zoom + hb(), r: Math.min(220, W * 0.4) / zoom, t: clock(), d: 1900 }); kick(); } };
    me.resize = function () { size(); draw(clock()); kick(); };
    me.step = function (ms) { for (var t = 0; t < ms; t += 32) { skew += 32; cancelAnimationFrame(raf); raf = 0; tick(); } cancelAnimationFrame(raf); raf = 0; };
    me.state = function () { return { zoom: +zoom.toFixed(2), crowd: Math.round(crowd), page: page, disc: +disc.toFixed(2), phone: +phone.toFixed(2), on: stems.filter(function (f) { return f.on > 0.5; }).length, gold: stems.filter(function (f) { return f.gold > 0.5; }).length, leafGold: leafGold.reduce(function (a, v) { return a + (v > 0.5 ? 1 : 0); }, 0), leaves: leafOn.reduce(function (a, v) { return a + (v > 0.5 ? 1 : 0); }, 0), busy: !!raf }; };
    if (!g || !g.roundRect || !window.Path2D) return; // the page reads fine without its drawing
    size();
    document.addEventListener('visibilitychange', function () { if (!document.hidden) { last = 0; kick(); } });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; if (seen) { last = 0; kick(); } }).observe(cv);
    function local(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    window.addEventListener('pointermove', function (e) { if (seen) { var p = local(e); me.touch(p[0], p[1]); } }, { passive: true });
    window.addEventListener('pointerdown', function (e) { if (seen && !(e.target.closest && e.target.closest('a, button, summary'))) { var p = local(e); pointer = p; me.drop(p[0], p[1]); } }, { passive: true });
    window.addEventListener('pointerup', me.leave, { passive: true }); window.addEventListener('pointercancel', me.leave, { passive: true });
  }

  window.SururWater = { Water: Water, growth: growth, clock: clock, calm: calm };

  // ---------- Scenes on the other pages ----------
  var all = [], root = document.documentElement;
  function start(cv, opts) { var w = new Water(cv, opts); if (w.dpr) all.push(w); return w.dpr ? w : null; }
  function onsize(fn) { fn(); window.addEventListener('resize', fn); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fn); }
  [].forEach.call(document.querySelectorAll('canvas[data-water]'), function (cv) {
    var d = cv.dataset, w = start(cv, { tone: 'night' }), n = +d.water; if (!w) return;
    w.show(n); w.set({ count: d.count === undefined ? AY[n - 1] : +d.count, grow: +(d.grow || 0.6), ms: 900, wait: 100, disc: +(d.disc || 0), marks: d.marks !== undefined, gold: d.gold ? function (i) { return (i * 7) % 10 < +d.gold ? 1 : 0; } : 0 });
    onsize(function () { w.resize(); var t = cv.nextElementSibling; w.roof(t.offsetTop + t.offsetHeight + 14, true); });
  });
  [].forEach.call(document.querySelectorAll('canvas[data-beds]'), function (cv) {
    var w = start(cv, { tone: 'night', breeze: false }); if (!w) return; w.due = [58, 62, 69, 76, 85];
    var gold = [59, 67, 73, 78, 79, 80, 112, 113, 114]; w.goldFor(function (i) { return gold.some(function (n) { return i >= ST[n - 1] && i < ST[n]; }) ? 1 : 0; });
    w.show(67); onsize(function () { w.resize(); w.beds(true, { x: 2, y: 2, w: cv.clientWidth - 4, h: cv.clientHeight - 4 }, true); }); w.know(Q.juzRange(28)[0], 6235, 1400);
  });
  // A chosen skin colours every scene, and the page, at night.
  var skins = document.querySelector('[data-seg="skin"]');
  if (skins && all.length) skins.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { root.dataset.skin = b.dataset.v; all.forEach(function (w) { w.tone(b.dataset.v); }); } });
  // The light changes down the page, as it does through the day in the app.
  var toned = [].slice.call(document.querySelectorAll('main > [data-tone]'));
  if (toned.length && 'IntersectionObserver' in window) {
    var eye = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; var t = e.target.dataset.tone; root.dataset.tone = t; document.querySelector('meta[name="theme-color"]').content = { night: '#0C0F1A', morning: '#F2EFEA', day: '#EEF0F5' }[t]; all.forEach(function (w) { w.tone(t === 'night' && root.dataset.skin || t); }); }); }, { rootMargin: '-50% 0px -50% 0px' });
    if (!document.querySelector('.scene')) toned.forEach(function (s) { eye.observe(s); });
  }
  if (debug) window.__water = { all: all, step: function (ms) { all.forEach(function (w) { w.step(ms); }); } };
})();
