// The phone on the home page: the app's screens, and what each one does when it is opened. Sizes, wording and timings follow the app.
(function () {
  'use strict';
  var S = window.SururGarden, Q = window.SururQuran, device = document.querySelector('.device, .is-tour .phone'), root = document.documentElement; if (!S || !device) return;
  var screens = {}, now = '', timers = [], count = 0, small = null, MULK = 67, LIST = [1, 18, 36].concat(Array.from({ length: 57 }, function (_, i) { return 58 + i; })), FIRST = LIST;
  [].forEach.call(device.querySelectorAll('[data-screen]'), function (e) { screens[e.dataset.screen] = e; });
  function at(ms, fn) { timers.push(setTimeout(fn, ms)); }
  function part(id, state) { [].forEach.call(screens.today.querySelectorAll('.part'), function (p) { if (p.dataset.part === id) p.className = 'part ' + state; }); }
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
    if (!small) { var cv = document.createElement('canvas'); cv.className = 'plot'; into.insertBefore(cv, into.firstChild); small = new S.Garden(cv, { surahs: LIST, ground: true, size: 256, air: false }); if (!small.ok) { cv.remove(); small = null; return null; } small.cv = cv; }
    else if (small.cv.parentNode !== into) into.insertBefore(small.cv, into.firstChild);
    var H = small.cv.offsetHeight, em = small.cv.offsetWidth / 25.125; small.resize(function (W, H) { return { x: em * 0.75, y: em * (theirs ? 7.4 : 4.75), w: W - em * 1.5, h: H - em * (theirs ? 12.4 : 9.75) }; });
    small.ago = {}; LIST.forEach(function (n, k) { var ago = small.ago[n] = theirs ? 4 : n === MULK ? 30 : [2, 9, 16, 5, 12, 20, 7][FIRST.indexOf(n) % 7] || null; small.set(n, { count: n === 18 ? (theirs ? 0 : 49) : n === 36 ? (theirs ? 83 : 41) : Q.AYAHS[n - 1], grow: theirs ? 0.75 : S.growth(8 + (n % 5) * 9), fresh: S.fresh(ago), now: !theirs, wait: theirs ? 300 + k * 14 : 0, ms: 200 }); });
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
      at(2100, function () { hit(s.querySelector('.step .fab')); }); at(2400, function () { step('recording', 1); }); at(3900, function () { hit(s.querySelector('.btn')); }); at(4200, function () { step('recording', 2); });
    },
    progress: function () { if (S.calm()) { step('progress', 1); return; } step('progress', 0); at(3000, function () { step('progress', 1); }); },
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
  function early() { if (small) return; var e = screens.garden; e.classList.add('is-early'); plot('garden'); e.classList.remove('is-early'); }
  /** Shows a screen and plays it. Nothing given leaves the last one there while the phone goes away. */
  window.SururApp = { early: early, plot: function (id, list) { // a surah new to the list needs its own bed, so the garden is laid out again
    if (list && list.length !== LIST.length) { LIST = list; if (small) { var gl = small.cv.getContext('webgl2'), end = gl && gl.getExtension('WEBGL_lose_context'); small.cv.remove(); small = null; if (end) end.loseContext(); } } var g = plot(id); if (g) g.garden = small; return g;
  }, show: function (id, hero, wait) {
    timers.forEach(clearTimeout); timers = []; device.classList.toggle('is-up', !!id); if (!id) return; for (var k in screens) screens[k].classList.toggle('is-shown', k === id); now = id; if (!PLAY[id]) return;
    if (S.calm() || !wait) PLAY[id](hero); else { var s = screens[id]; s.classList.add('is-snap'); if (id === 'today') { parts('is-open', 'is-later', 'is-later', 'is-later'); s.querySelector('.note-a').classList.remove('is-in'); } else if (id === 'recording') { page(558); step(id, 0, true); } else if (id === 'progress' || id === 'buddies') { screens.buddies.classList.remove('is-approved'); step(id, 0, true); } else if (id === 'classes') play(s, true); else if (id === 'garden') { s.classList.remove('is-carded', 'is-after'); if (small) plot('garden'); } void s.offsetWidth; s.classList.remove('is-snap'); at(wait, function () { PLAY[id](hero); }); }
  } };

  // The faint trees on the app's panels.
  function groves() {
    [].forEach.call(device.querySelectorAll('.grove'), function (cv) {
      var W = cv.width = 330, H = cv.height = 560, g = cv.getContext('2d'), art = [0, 1, 2, 3].map(function (v) { return S.plant(150, root.dataset.skin, root.dataset.tone !== 'day', false, v); }), n = 0; g.clearRect(0, 0, W, H);
      for (var y = 70; y < H; y += 96) for (var x = (n % 2 ? 40 : 0); x < W - 60; x += 104) { g.globalAlpha = Math.min(1, 0.35 + x / W); g.drawImage(art[n++ % 4], x, y - 60, 122, 122); }
    });
  }
  var date = device.querySelector('[data-date]'); try { var d = new Date(), h = new Intl.DateTimeFormat('en-GB-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(d).replace(/ AH$/, ''); if (/^\d+ \D+ 1\d{3}$/.test(h)) date.innerHTML = d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '') + '<br>' + h; } catch (e) { /* the example date stays */ }
  [].forEach.call(device.querySelectorAll('[data-cells]'), function (e) { var on = e.dataset.cells.split(','); for (var i = 1; i <= 30; i++) { var c = document.createElement('i'); if (on.indexOf(String(i)) >= 0) c.className = 'is-on'; e.appendChild(c); } });
  var tones = { 1: 3, 15: 2, 22: 2, 23: 2, 28: 3, 29: 3, 30: 2 }, box = device.querySelector('[data-lasts]') || document.createElement('div'); for (var i = 1; i <= 30; i++) { var c = document.createElement('i'); c.textContent = i; c.style.setProperty('--k', i); if (tones[i]) c.className = 't' + tones[i]; box.appendChild(c); }
  document.addEventListener('look', function (e) { if (small) { small.light(e.detail.tone); small.skin(e.detail.skin); } }); document.addEventListener('worn', groves); groves();
})();
