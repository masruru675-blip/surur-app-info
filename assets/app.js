// The phone on the home page: the app's screens, and what each one does when it is opened. Sizes, wording and timings follow the app.
(function () {
  'use strict';
  var S = window.SururGarden, Q = window.SururQuran, device = document.querySelector('.device, .is-tour .phone'), root = document.documentElement; if (!S || !device) return;
  var screens = {}, now = '', timers = [], count = 0, small = null, MULK = 67, LIST = [1, 18, 36].concat(Array.from({ length: 57 }, function (_, i) { return 58 + i; })), FIRST = LIST, TWO = !!device.querySelector('[data-do="way"]'), ALL = Array.from({ length: 114 }, function (_, i) { return i + 1; });
  [].forEach.call(device.querySelectorAll('[data-screen]'), function (e) { screens[e.dataset.screen] = e; });
  function at(ms, fn) { timers.push(setTimeout(fn, ms)); }
  function part(id, state) { [].forEach.call(screens.today.querySelectorAll('.part'), function (p) { if (p.dataset.part === id) p.className = 'part ' + state; }); clearTimeout(part.next); part.next = setTimeout(today, 0); }
  function parts(a, b, c, d) { part('new', a); part('recent', b); part('weak', c); part('older', d); }
  function hit(e) { e.classList.remove('is-hit'); void e.offsetWidth; e.classList.add('is-hit'); }
  function step(id, n, held) { [].forEach.call(screens[id].querySelectorAll('.step'), function (e, i) { e.classList.toggle('is-on', i === n); e.classList.toggle('is-gone', i < n); if (i === n) play(e, held); }); }
  // Bars and figures start again each time they come into view. Held, they wait at their first frame while the phone rises, and the next call lets them run.
  function play(e, held) {
    if (held || !e.classList.contains('is-held')) { e.classList.remove('play'); void e.offsetWidth; e.classList.toggle('is-held', !!held); e.classList.add('play'); } else e.classList.remove('is-held');
    if (held) { [].forEach.call(e.querySelectorAll('[data-count]'), function (f) { f.dataset.run = ++count; f.textContent = '0'; }); return; }
    [].forEach.call(e.querySelectorAll('[data-count]'), function (f) { var to = +f.dataset.count, dot = to % 1 ? 1 : 0, id = ++count, t0 = performance.now(); if (S.calm()) { f.textContent = to.toFixed(dot); return; } f.dataset.run = id; (function tick() { if (+f.dataset.run !== id) return; var p = Math.min(1, (performance.now() - t0) / 850); f.textContent = (to * (1 - Math.pow(1 - p, 3))).toFixed(dot); if (p < 1) requestAnimationFrame(tick); })(); });
  }
  function page(n) { [].forEach.call(screens.recording.querySelectorAll('[data-page]'), function (e) { e.textContent = n; }); [].forEach.call(screens.recording.querySelectorAll('[data-strip] span'), function (e) { e.classList.toggle('is-now', +e.textContent === n); }); }

  // The garden inside the phone is a real one, drawn by the same engine. It is made the first time it is needed.
  function plot(id) {
    var into = id === 'garden' ? screens.garden : screens.buddies.querySelector('.is-theirs'), theirs = id === 'buddies';
    if (!small) { var cv = document.createElement('canvas'); cv.className = 'plot'; into.insertBefore(cv, into.firstChild); small = new S.Garden(cv, { surahs: TWO ? ALL : LIST, four: TWO, ground: true, size: 256, air: false }); if (!small.ok) { cv.remove(); small = null; return null; } small.cv = cv; }
    else if (small.cv.parentNode !== into) into.insertBefore(small.cv, into.firstChild);
    var H = small.cv.offsetHeight, em = small.cv.offsetWidth / 25.125; small.resize(function (W, H) { return { x: em * 0.75, y: em * (theirs ? 7.4 : 4.75), w: W - em * 1.5, h: H - em * (theirs ? 12.4 : 9.75) }; });
    if (TWO) { small.keep(theirs ? LIST.filter(function (n) { return n !== 18; }) : LIST); small.glide(0, 0); }
    small.ago = {}; LIST.forEach(function (n, k) { var last = small.ago[n] = theirs ? 4 : ago(n); small.set(n, { count: n === 18 ? (theirs ? 0 : 49) : n === 36 ? (theirs ? 83 : 41) : Q.AYAHS[n - 1], grow: theirs ? 0.75 : S.growth(8 + (n % 5) * 9), fresh: S.fresh(last), now: !theirs, wait: theirs ? 300 + k * 14 : 0, ms: 200 }); });
    small.due(theirs ? [] : [MULK]); small.open(0); small.look(small.whole(), 0); return { em: em, H: H };
  }
  var PLAY = {
    today: function (hero) {
      var s = screens.today, note = s.querySelector('.note-a'), go = s.querySelectorAll('.part .fab'); note.classList.remove('is-in');
      if (hero || S.calm()) { parts('is-done', 'is-open', 'is-done', 'is-later'); return; }
      parts('is-open', 'is-later', 'is-later', 'is-later'); at(500, function () { note.classList.add('is-in'); }); at(2100, function () { note.classList.remove('is-in'); });
      ['new', 'recent', 'weak'].forEach(function (id, i) { at(2500 + i * 1150, function () { hit(go[i]); }); at(2850 + i * 1150, function () { part(id, 'is-done'); part(['recent', 'weak', 'older'][i], 'is-open'); }); });
    },
    recording: function () {
      var s = screens.recording; if (S.calm()) { page(562); step('recording', 1); return; } page(558); step('recording', 0); [559, 560, 561, 562].forEach(function (n, i) { at(900 + i * 230, function () { page(n); }); });
      at(2100, function () { hit(s.querySelector('.step .fab')); }); at(2400, function () { step('recording', 1); }); at(3900, function () { hit(s.querySelector('.btn')); }); at(4200, function () { step('recording', 2); memorised(); });
    },
    progress: function () { still(); if (S.calm()) { step('progress', 1); return; } step('progress', 0); at(3000, function () { step('progress', 1); }); },
    garden: function () {
      var s = screens.garden, g = plot('garden'); s.classList.remove('is-carded', 'is-after'); if (!g) { s.classList.add('is-carded'); return; } var cut = parseFloat(device.style.getPropertyValue('--cut')) || 0, W = small.cv.offsetWidth, day = new Date(Date.now() - 30 * 864e5); s.querySelector('[data-ago]').textContent = day.getDate() + ' ' + day.toLocaleDateString('en-GB', { month: 'short' }).slice(0, 3);
      var closer = small.bed(MULK, { x: g.em * 0.4, y: g.em * 5, w: W - g.em * 0.8, h: g.H - cut - g.em * 17 });
      function end() { small.set(MULK, { fresh: 1, grow: S.growth(45), again: true, ms: 500 }); small.due([]); s.classList.add('is-after'); }
      if (S.calm()) { small.look(closer, 0); s.classList.add('is-carded'); return; } at(1200, function () { small.look(closer, 1000); small.open(MULK, 0.55); }); at(1500, function () { s.classList.add('is-carded'); }); at(3300, function () { hit(s.querySelector('.btn')); }); at(3650, end);
    },
    buddies: function () { var s = screens.buddies; s.classList.toggle('is-approved', S.calm()); step('buddies', 0); if (S.calm()) return; at(1500, function () { s.classList.add('is-approved'); }); at(3200, function () { step('buddies', 1); plot('buddies'); }); },
    classes: function () { play(screens.classes); }
  };
  /** Builds the phone's own garden ahead of time, so opening it never holds up a frame. */
  function early() { if (small) return; var e = screens.garden; e.classList.add('is-early'); plot('garden'); e.classList.remove('is-early'); still(); }
  /** Shows a screen and plays it. Nothing given leaves the last one there while the phone goes away. */
  window.SururApp = { early: early, plot: function (id, list) { // a surah new to the list needs its own bed, so the garden is laid out again
    if (list && list.length !== LIST.length) { LIST = list; if (small && !TWO) { var gl = small.cv.getContext('webgl2'), end = gl && gl.getExtension('WEBGL_lose_context'); small.cv.remove(); small = null; if (end) end.loseContext(); } } var g = plot(id); if (g) g.garden = small; return g;
  }, show: function (id, hero, wait) {
    timers.forEach(clearTimeout); timers = []; device.classList.toggle('is-up', !!id); if (!id) return; for (var k in screens) screens[k].classList.toggle('is-shown', k === id); now = id; if (!PLAY[id]) return;
    if (S.calm() || !wait) PLAY[id](hero); else { var s = screens[id]; s.classList.add('is-snap'); if (id === 'today') { parts('is-open', 'is-later', 'is-later', 'is-later'); s.querySelector('.note-a').classList.remove('is-in'); } else if (id === 'recording') { page(558); step(id, 0, true); } else if (id === 'progress' || id === 'buddies') { screens.buddies.classList.remove('is-approved'); step(id, 0, true); } else if (id === 'classes') play(s, true); else if (id === 'garden') { s.classList.remove('is-carded', 'is-after'); if (small) plot('garden'); } void s.offsetWidth; s.classList.remove('is-snap'); at(wait, function () { PLAY[id](hero); }); }
  } };

  // ---------- A person's own trees, standing on the panels of Today, Progress and You ----------
  // Each one is a real memorised ayah, placed and coloured by the app's own rules. After a revision their colour comes back from left to right.
  var N = Q.TOTAL, TALL = { orange: 3.2, olive: 2.45, cypress: 3.3, rose: 1.75, palm: 3.15 }, P = window.SururPlan, touring = !!device.closest('.is-tour'), pics = {}, stands = [], stills = [], running = false, seen = true;
  function kind() { return P.SKINS[root.dataset.skin].plant; }
  function sprites(night) { var k = root.dataset.skin + night; if (!pics[k]) pics[k] = [0, 1, 2, 3].map(function (v) { return [S.plant(150, root.dataset.skin, night, false, v), S.plant(150, root.dataset.skin, night, true, v)]; }); return pics[k]; }
  function r(a, i, b, j) { return [Q.START[a - 1] + i - 1, Q.START[b - 1] + j - 1]; }
  function surahOf(i) { var s = 1; while (Q.START[s] <= i) s++; return s; }
  function ago(n) { return n === MULK ? 30 : [2, 9, 16, 5, 12, 20, 7][FIRST.indexOf(n) % 7] || null; }
  function tree(i, now) { var n = surahOf(i); return { id: i, f: now ? 1 : S.fresh(ago(n) || 35), g: S.growth(FIRST.indexOf(n) < 0 ? 7 : 8 + (n % 5) * 9), v: (i + 1) % 4 }; }
  /** Up to `most` ayahs, spread evenly through these ranges. */
  function across(list, most) { var total = list.reduce(function (s, x) { return s + x[1] - x[0] + 1; }, 0), out = [], n = Math.min(total, most); for (var k = 0; k < n; k++) { var at = Math.floor((k + 0.5) * total / n); for (var m = 0; m < list.length; m++) { var size = list[m][1] - list[m][0] + 1; if (at < size) { out.push(list[m][0] + at); break; } at -= size; } } return out; }
  /** One for each sixteenth of the Qur'an that holds something memorised. */
  function along(list) { var out = []; for (var k = 0; k < 16; k++) { var a = Math.floor(k * N / 16), b = Math.floor((k + 1) * N / 16) - 1, mid = (a + b) / 2, best = null; list.forEach(function (x) { if (x[1] < a || x[0] > b) return; var id = Math.round(Math.min(Math.max(mid, x[0], a), x[1], b)); if (best === null || Math.abs(id - mid) < Math.abs(best - mid)) best = id; }); if (best !== null) out.push([best, (k + 0.5) / 16]); } return out; }
  function places(n, W, H, tall) {
    if (!n) return []; var front = n > 7 ? Math.ceil(n / 2) : n, back = n - front, full = H * 0.92 / (tall + 0.2) * (back ? 0.86 : 1), room = W / (front + 0.3), z = Math.min(full, room * 0.62), step = Math.min(room, z * 3), start = W / 2 - (front - 1 + (back === front ? 0.5 : 0)) * step / 2, out = [];
    function put(i, x, y, size) { var w = Math.sin((i + 1) * 12.9898) * 0.5; out.push([x + w * step * 0.12, y, size * (0.95 + w * 0.1)]); }
    for (var i = 0; i < back; i++) put(i + 40, start + (i + 0.5) * step, H * 0.78, z * 0.86); for (i = 0; i < front; i++) put(i, start + i * step, H * 0.96, z); return out.sort(function (p, q) { return p[0] - q[0]; }); // in the passage's own order, left to right
  }
  function stand(cv, list, o) {
    var s = cv.stand; if (!s) { s = cv.stand = { cv: cv }; stands.push(s); new ResizeObserver(function () { draw(s, performance.now()); }).observe(cv); }
    var key = list.map(function (t) { return t.id; }).join(), same = s.key === key, change = false; list.forEach(function (t, k) { if (t.was === undefined) t.was = same ? s.list[k].f : t.f; if (t.born || Math.abs(t.was - t.f) > 0.01) change = true; });
    s.key = key; s.list = list; s.o = o || {}; s.from = change && !S.calm() ? performance.now() + 350 : 0; if (!change || S.calm()) settle(s); draw(s, performance.now()); go();
  }
  function settle(s) { s.from = 0; s.list.forEach(function (t) { t.was = t.f; t.born = false; }); }
  function soft(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }
  function draw(s, now) {
    var cv = s.cv, W = cv.offsetWidth, H = cv.offsetHeight, d = Math.min(3, window.devicePixelRatio || 1); if (!W || !H) return; if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
    var g = cv.getContext('2d'), o = s.o, k = kind(), tall = TALL[k], night = !o.bed || root.dataset.tone !== 'day', art = sprites(night), p = s.from ? Math.max(0, Math.min(1, (now - s.from) / 1500)) : 1, come = p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p), t = now / 1000, at, em = H / 2.125;
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H);
    if (o.bed) { at = soil(g, W, H, o.bed, night, k); } else at = o.at ? o.at.map(function (x) { return [x * (W - 1.5 * em) + 0.75 * em, H * 0.97, H * 0.92 / (tall + 0.2)]; }) : places(s.list.length, W - em, H, tall).map(function (q) { return [q[0] + em / 2, q[1], q[2]]; }); // room at each end, so an end plant is whole
    s.list.map(function (e, i) { return i; }).sort(function (i, j) { return at[i][1] - at[j][1] || i - j; }).forEach(function (i) {
      var e = s.list[i], x = at[i][0], y = at[i][1], size = 0.45 + 0.55 * e.g, c = p === 1 ? 1 : soft((come * 1.4 - x / W) / 0.4), z = at[i][2] * (o.bed ? size : 0.72 + 0.28 * size); if (o.bed && !e.on) { g.setTransform(d, 0, 0, d, x * d, y * d); g.drawImage(o.mark, -1.75 * z, -3.55 * z, 3.85 * z, 3.95 * z); return; }
      if (e.born) z *= c * (1 + 0.5 * c * (1 - c)); if (z < 0.2) return; var f = e.was + (e.f - e.was) * c, gust = touring && !S.calm() && !o.bed ? Math.sin(x * 0.017 - t * 1.05) * 0.62 + Math.sin(x * 0.052 - t * 1.9) * 0.38 : 0;
      g.setTransform(d, 0, -gust * 0.045 * d, d, x * d, y * d); var pair = art[e.v]; if (f < 0.995) { g.globalAlpha = 1; g.drawImage(pair[0], -1.75 * z, -3.55 * z, 3.85 * z, 3.95 * z); } if (f > 0.005) { g.globalAlpha = f; g.drawImage(pair[1], -1.75 * z, -3.55 * z, 3.85 * z, 3.95 * z); } g.globalAlpha = 1;
    });
  }
  /** One surah's bed, as it stands on the page after saving. */
  function soil(g, W, H, n, night, k) {
    var c = P.SKINS[root.dataset.skin][night ? 'night' : 'day'], hue = g.createLinearGradient(0, 0, W * 0.8, H * 1.2); hue.addColorStop(0, c.soil); hue.addColorStop(1, c.soilEdge); g.beginPath(); g.roundRect(0.5, 0.5, W - 1, H - 1, H * 0.065); g.fillStyle = c.soil; g.fill(); g.globalAlpha = night ? 0.8 : 0.35; g.fillStyle = hue; g.fill(); g.globalAlpha = 1; g.strokeStyle = c.soilEdge; g.lineWidth = 1; g.stroke();
    return P.grove(n, Q.AYAHS[n - 1], { x: 0, y: 0, width: W, height: H }, k).map(function (p) { return [p.x, p.y, p.r]; });
  }
  function bed(cv, n, list) { stand(cv, list, { bed: n, mark: S.plant(150, root.dataset.skin, root.dataset.tone !== 'day', false, -1) }); }
  /** The whole garden as Progress shows it: every surah with something memorised, standing still. `known` says which ayahs are, `look` how each one stands. */
  function picture(cv, known, look) {
    var s = cv.still; if (!s) { s = cv.still = {}; stills.push(s); s.draw = function () {
      var W = cv.offsetWidth, H = cv.offsetHeight, d = Math.min(3, window.devicePixelRatio || 1); if (!W || !H) return; cv.width = Math.round(W * d); cv.height = Math.round(H * d);
      var g = cv.getContext('2d'), k = kind(), night = root.dataset.tone !== 'day', art = sprites(night), mark = S.plant(150, root.dataset.skin, night, false, -1), u = H / 148, list = []; for (var n = 1; n <= 114; n++) for (var i = Q.START[n - 1]; i < Q.START[n]; i++) if (s.known(i)) { list.push(n); break; }
      g.imageSmoothingQuality = 'high'; g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = P.SKINS[root.dataset.skin][night ? 'night' : 'day'].path; g.fillRect(0, 0, W, H);
      P.fitGarden(list.map(function (n) { return Q.AYAHS[n - 1]; }), { x: 8, y: 8, width: W / u - 16, height: 132 }, list.length > 30 ? 3 : 5).forEach(function (b, j) {
        var n = list[j]; g.setTransform(d * u, 0, 0, d * u, b.x * d * u, b.y * d * u);
        soil(g, b.width, b.height, n, night, k).forEach(function (p, i) {
          var id = Q.START[n - 1] + i, z = p[2]; function put(c, a) { g.globalAlpha = a; g.drawImage(c, p[0] - 1.75 * z, p[1] - 3.55 * z, 3.85 * z, 3.95 * z); } if (!s.known(id)) { put(mark, 1); g.globalAlpha = 1; return; }
          var e = s.look(id); z *= 0.45 + 0.55 * e.g; if (e.f < 0.995) put(art[e.v][0], 1); if (e.f > 0.005) put(art[e.v][1], e.f); g.globalAlpha = 1;
        });
      });
    }; new ResizeObserver(s.draw).observe(cv); }
    s.known = known; s.look = look; s.draw();
  }
  function shown(s) { var e = s.cv.closest('[data-shot]'); return e && e.classList.contains('is-on'); }
  function go() { if (running) return; running = true; var last = 0; requestAnimationFrame(function tick(now) {
    var busy = false; stands.forEach(function (s) { if (s.from) busy = true; else if (touring && seen && !S.calm() && !s.o.bed && shown(s)) busy = true; }); if (!busy) { running = false; return; } requestAnimationFrame(tick); if (now - last < 30) return; last = now;
    stands.forEach(function (s) { if (s.from) { if (now > s.from + 1500) settle(s); draw(s, now); } else if (touring && seen && !s.o.bed && shown(s)) draw(s, now); });
  }); }
  function repaint() { stands.forEach(function (s) { if (s.o.bed) s.o.mark = S.plant(150, root.dataset.skin, root.dataset.tone !== 'day', false, -1); draw(s, performance.now()); }); stills.forEach(function (s) { s.draw(); }); go(); }
  if (touring) new IntersectionObserver(function (l) { seen = l[l.length - 1].isIntersecting; if (seen) go(); }).observe(device);
  window.SururApp.trees = { stand: stand, picture: picture, bed: bed, tree: tree, across: across, along: along, go: go, pictures: function () { return sprites(root.dataset.tone !== 'day').map(function (p) { return p.map(function (c) { return c.toDataURL(); }); }); } };
  // On the home page: what is revised on Today, and the whole of what is known on Progress.
  var DAY = { recent: [r(18, 22, 18, 49), r(36, 1, 36, 24)], weak: [r(58, 1, 58, 22)], older: [r(18, 1, 18, 13), r(59, 3, 60, 4)] };
  function today() { var cv = screens.today.querySelector('[data-trees]'), done = []; if (touring || !cv) return; for (var id in DAY) if (screens.today.querySelector('[data-part="' + id + '"]').classList.contains('is-done')) done = done.concat(DAY[id]); stand(cv, across(DAY.recent.concat(DAY.weak, DAY.older), 13).map(function (i) { return tree(i, done.some(function (x) { return i >= x[0] && i <= x[1]; })); })); }
  function memorised() { bed(screens.recording.querySelector('[data-trees]'), MULK, Array.from({ length: 30 }, function (_, i) { return { id: i, on: i < 12, f: 1, was: 1, g: S.growth(1), v: i % 4, born: i < 12 }; })); }
  function still() { var cv = screens.progress && screens.progress.querySelector('[data-still]'); if (touring || !cv || cv.still) return; picture(cv, function (i) { var n = surahOf(i), a = i - Q.START[n - 1]; return n === 1 || n >= 58 || (n === 18 && a < 49) || (n === 36 && a < 41); }, function (i) { return tree(i, surahOf(i) === 58); }); }
  if (!touring) { today(); var ends = along([r(1, 1, 1, 7), r(18, 1, 18, 49), r(36, 1, 36, 41), r(58, 1, 114, 6)]); stand(screens.progress.querySelector('[data-trees]'), ends.map(function (x) { return tree(x[0], surahOf(x[0]) === 58); }), { at: ends.map(function (x) { return x[1]; }) }); }
  var date = device.querySelector('[data-date]'); try { var d = new Date(), h = new Intl.DateTimeFormat('en-GB-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(d).replace(/ AH$/, ''); if (/^\d+ \D+ 1\d{3}$/.test(h)) date.innerHTML = d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '') + '<br>' + h; } catch (e) { /* the example date stays */ }
  [].forEach.call(device.querySelectorAll('[data-cells]'), function (e) { var on = e.dataset.cells.split(','); for (var i = 1; i <= 30; i++) { var c = document.createElement('i'); if (on.indexOf(String(i)) >= 0) c.className = 'is-on'; e.appendChild(c); } });
  var tones = { 1: 3, 15: 2, 22: 2, 23: 2, 28: 3, 29: 3, 30: 2 }, box = device.querySelector('[data-lasts]') || document.createElement('div'); for (var i = 1; i <= 30; i++) { var c = document.createElement('i'); c.textContent = i; c.style.setProperty('--k', i); if (tones[i]) c.className = 't' + tones[i]; box.appendChild(c); }
  document.addEventListener('look', function (e) { if (small) { small.light(e.detail.tone); small.skin(e.detail.skin); } }); document.addEventListener('worn', repaint);
})();
