// The home page: one scene behind the words. The story is one ayah, one surah, then the whole Qur'an.
(function () {
  'use strict';
  var S = window.SururGarden, Q = window.SururQuran, cv = document.getElementById('grove'), root = document.documentElement;
  if (!S || !cv) return;
  var w = new S.Garden(cv, { ground: true, size: 512 }); if (!w.ok) { root.classList.add('is-plain'); return; }
  var MULK = 67, HELD = Q.TOTAL - Q.START[57], secs = [].slice.call(document.querySelectorAll('.scene')), words = secs.map(function (s) { return s.querySelector('.words'); }); // HELD: Juz 28 to 30
  w.first(MULK, 58); // the garden spreads out from here, Juz 28 to 30 before the rest
  var cur = -1, staged = false, tops = [], VH = 0, VW = 0, name = '', device = document.querySelector('.device');
  function el(q) { return document.querySelector(q); }
  function out(n, t) { var o = el('[data-out="' + n + '"]'); if (o.textContent !== t) o.textContent = t; }
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }
  function chance(n) { var v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); }

  // ---------- The scenes: one swipe moves one screen, and each scene plays by itself once you arrive. p runs from 0 to 1 over its time. ----------
  var TIME = { record: 5000, whole: 5500 }, began = 0, times = 0, revised = 0, HOLD = 1300, MONTH = 4200, DAYS = [3, 9, 20, 40, 75, 120];
  function index(n) { return secs.findIndex(function (s) { return s.dataset.scene === n; }); }
  function room(n) { var y = under(index(n)) + 8; return { x: 12, y: y, w: VW - 24, h: VH - y - 70 }; } // the space below a scene's words
  function grown() { return S.growth(DAYS[Math.min(DAYS.length - 1, times)]); }
  function age(now) { return S.calm() ? (revised ? 0 : 30) : 30 * clamp((now - revised - HOLD) / MONTH); } // days since the last revision
  function days(n) { n = Math.floor(n); return n < 1 ? 'Revised today' : 'Revised ' + n + (n === 1 ? ' day ago' : ' days ago'); }
  // The other beds: revised on different days, so some are deeper than others.
  function others() { for (var n = 1; n <= 114; n++) if (n !== MULK) w.set(n, { grow: S.growth(4 + chance(n) * 50), fresh: S.fresh(chance(n + 9) * 24), now: false }); }
  function wide(n) { var b = room(n); return w.beds(58, 114, { x: b.x, y: b.y, w: b.w, h: b.h + 60 }, true); }
  var enter = {
    hero: function () { others(); w.set(MULK, { count: 30, grow: S.growth(40), fresh: 1 }); w.crowd(HELD); },
    record: function () { w.crowd(0); w.set(MULK, { count: 1, grow: grown(), fresh: 1, marks: true }); },
    revise: function () { w.crowd(0); revised = S.calm() ? 0 : began; w.set(MULK, { count: 30, grow: grown(), fresh: 1, again: true, ms: 600 }); },
    progress: function () { others(); w.set(MULK, { count: 30, grow: Math.max(0.6, grown()), fresh: 1 }); w.crowd(HELD); },
    whole: function () { w.set(MULK, { count: 30, grow: Math.max(0.6, grown()), fresh: 1 }); },
    end: function () { w.set(MULK, { count: 30, grow: Math.max(0.6, grown()), fresh: 1 }); w.crowd(Q.TOTAL); }
  };
  var view = {
    record: function (q) { var b = room('record'), tall = Math.min(b.h * 0.7, 330); return w.between(w.tree(MULK, 0, { x: b.x, y: b.y + (b.h - tall) / 2, w: b.w, h: tall }), w.bed(MULK, b), ease((q || 0) * 1.1)); },
    hero: function () { return wide('hero'); }, revise: function () { return w.bed(MULK, room('revise')); }, progress: function () { return wide('progress'); },
    whole: function () { return w.whole(); }, end: function () { var v = w.whole(); return { scale: v.scale, x: v.x, y: Math.max(v.y, room('end').y) }; }
  };
  var scenes = {
    record: function (p) {
      var q = clamp((p - 0.26) / 0.68), n = 1 + Math.round(29 * q);
      w.set(MULK, { count: n }); w.look(view.record(q)); out('record', 'Al\u2011Mulk: ' + n + ' of 30 ayahs');
    },
    // In the app a tree's colour pales over about a month. Here that passes in a few seconds. Growth is never taken away.
    revise: function (p, now) { var a = age(now); w.set(MULK, { grow: grown(), fresh: S.fresh(a) }); out('revise', days(a)); el('[data-act="revise"]').classList.toggle('is-due', a >= 30); },
    whole: function (p) { var q = clamp((p - 0.2) / 0.76), n = Math.round(HELD + (Q.TOTAL - HELD) * Math.pow(q, 1.5)); w.crowd(n); out('whole', n.toLocaleString('en-GB') + ' of 6,236 ayahs'); }
  };
  // Draws the scene for this moment and says whether it is still playing.
  function play(now) {
    if (!staged || !name) return false; var p = S.calm() ? 1 : clamp((now - began) / (TIME[name] || 1)); if (scenes[name]) scenes[name](p, now);
    var on = p < 1 || (name === 'revise' && !S.calm() && age(now) < 30); root.classList.toggle('is-ready', !on); return on;
  }
  function revise() {
    var now = S.clock(); if (age(now) >= 1) times++; revised = now; w.set(MULK, { grow: grown(), fresh: 1, again: true, ms: 600 }); play(now); el('#live').textContent = 'Revised today';
  }
  el('[data-act="revise"]').addEventListener('click', revise);

  // ---------- Scrolling ----------
  function low() { var b = el('.scene .hero-links'); return b.offsetTop + b.offsetHeight + (b.offsetParent === words[0] ? words[0].offsetTop : 0) + 24; } // the end of the first words, when the page is not staged
  function under(k) { return words[k].offsetTop + words[k].offsetHeight + 14; }
  function go(k) {
    if (k === cur) return; var first = cur < 0; cur = k; name = secs[k].dataset.scene; var tone = secs[k].dataset.tone;
    words.forEach(function (d, i) { d.classList.toggle('is-on', i === k); d.style.opacity = d.style.transform = ''; });
    root.dataset.tone = tone; el('meta[name="theme-color"]').content = tone === 'night' ? '#1A2036' : '#E0E5F0'; w.light(tone); w.roof(under(k), first);
    device.dataset.show = name; device.style.top = under(k) + 12 + 'px';
    began = S.clock(); enter[name](); w.look(view[name](), first ? 0 : name === 'record' ? 1100 : 1500);
    play(began); document.dispatchEvent(new Event('scene'));
  }
  // The words follow the finger and fade towards the halfway point, where the next words take over.
  function scroll() {
    if (!staged) return; var y = window.scrollY, k = 0; while (k < secs.length - 1 && y + VH * 0.5 >= tops[k + 1]) k++;
    go(k); var off = k === secs.length - 1 ? Math.min(0, y - tops[k]) : y - tops[k], d = words[k].style; d.opacity = clamp(1.05 - Math.abs(off) / (VH * 0.42)).toFixed(3); d.transform = S.calm() || !off ? '' : 'translateY(' + (-off * 0.45).toFixed(1) + 'px)';
  }
  w.ontick = play;
  function to(k) { window.scrollTo({ top: tops[k], behavior: S.calm() ? 'auto' : 'smooth' }); }
  // A mouse wheel or trackpad also moves one screen at a time; the last screen scrolls on to the footer as usual.
  var moved = 0, wheelAt = 0, wheelBy = 0;
  window.addEventListener('wheel', function (e) {
    if (!staged || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY) return; var last = secs.length - 1, down = e.deltaY > 0;
    if (window.scrollY > tops[last] + 2 || (cur === last && down && window.scrollY >= tops[last] - 2 && performance.now() - moved > 700)) return;
    e.preventDefault(); var now = performance.now(), size = Math.abs(e.deltaY), fresh = now - wheelAt > 140 || size > wheelBy * 1.6 + 8; wheelAt = now; wheelBy = size;
    if (now - moved < 700 || !fresh) return; var k = Math.max(0, Math.min(last, cur + (down ? 1 : -1))); if (k !== cur) { moved = now; to(k); }
  }, { passive: false });
  function measure() {
    root.classList.add('is-staged'); VH = el('#svh').offsetHeight;
    staged = VH >= 480 && words.every(function (d) { return d.offsetTop + d.offsetHeight < VH * 0.62; });
    root.classList.toggle('is-staged', staged); VW = cv.clientWidth; tops = secs.map(function (s) { return s.offsetTop; });
    w.resize(function (W, H) { if (staged) return room('whole'); var y = low(); return { x: 12, y: y, w: W - 24, h: Math.max(120, H - y - 14) }; });
    if (!staged) { cur = -1; name = ''; root.dataset.tone = 'night'; w.light('night'); w.roof(low(), true); enter.hero(); w.crowd(Q.TOTAL); w.look(w.whole(), 0); words.forEach(function (d) { d.style.opacity = d.style.transform = ''; }); return; }
    if (cur >= 0) { w.roof(under(cur)); device.style.top = under(cur) + 12 + 'px'; if (name !== 'record') w.look(view[name](), 0); } scroll();
  }
  secs.forEach(function (s, i) { s.addEventListener('focusin', function () { if (staged && i !== cur) { window.scrollTo(0, tops[i]); scroll(); } }); });
  var lastW = 0, lastH = 0; window.addEventListener('resize', function () { var W = window.innerWidth, h = el('#svh').offsetHeight; if (W === lastW && h === lastH) return; lastW = W; lastH = h; measure(); });
  setTimeout(function () { w.ready(['night', 'morning'].map(function (t) { return t === 'night' ? 0 : 1; })); }, 1200);
  window.addEventListener('scroll', scroll, { passive: true }); measure(); requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('is-live'); }); }); lastW = window.innerWidth; lastH = el('#svh').offsetHeight;
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  if (new URLSearchParams(location.search).has('debug')) window.__home = { w: w, step: w.step, at: function (i) { window.scrollTo({ top: tops[i], behavior: 'instant' }); scroll(); }, state: function () { var s = w.state(); s.name = name; s.staged = staged; return s; } };
})();
