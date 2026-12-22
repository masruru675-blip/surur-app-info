// The home page: one scene behind the words. The story is one ayah, one surah, then the whole Qur'an.
(function () {
  'use strict';
  var S = window.SururWater, cv = document.getElementById('water'), root = document.documentElement;
  if (!S || !cv) return;
  var w = new S.Water(cv, { tone: 'night' }); if (!w.dpr) return;
  var MULK = 67, secs = [].slice.call(document.querySelectorAll('.scene')), words = secs.map(function (s) { return s.querySelector('.words'); });
  var cur = -1, staged = false, tops = [], VH = 0, name = '';
  function el(q) { return document.querySelector(q); }
  function out(n, t) { var o = el('[data-out="' + n + '"]'); if (o.textContent !== t) o.textContent = t; }
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }

  // ---------- The scenes: one swipe moves one screen, and each scene plays by itself once you arrive. p runs from 0 to 1 over its time. ----------
  var TIME = { record: 5000, whole: 5500 }, began = 0, times = 0, revised = 0, HOLD = 1300, WEEK = 3800;
  function grown() { return Math.min(1.1, 0.42 + times * 0.17); }
  function age(now) { return S.calm() ? (revised ? 0 : 7) : 7 * clamp((now - revised - HOLD) / WEEK); } // days since the last revision
  function days(n) { return n < 1 ? 'Revised today' : n < 2 ? 'Revised 1 day ago' : 'Revised ' + Math.floor(n) + ' days ago'; }
  var scenes = {
    hero: function () { w.show(36); w.set({ grow: 0.78, gold: function (i) { return (i * 7) % 5 === 1 ? 1 : 0; }, ms: 1700, wait: 150, disc: 1 }); w.camera({ near: 0 }); w.phone(true, cv.dataset.today); },
    record: function (p) {
      var q = clamp((p - 0.24) / 0.7), n = 1 + Math.round(29 * q);
      w.show(MULK); w.set({ count: n, grow: grown(), disc: 0.4 + 0.6 * n / 30, marks: true }); w.camera({ near: 1 - ease(q * 1.15) }); out('record', 'Al\u2011Mulk: ' + n + ' of 30 ayahs');
    },
    // Gold lasts 7 days, as it does in the app. Here a week passes in a few seconds. Growth is never taken away.
    revise: function (p, now) {
      var a = age(now), left = 1 - ease(a / 7); w.show(MULK); w.set({ grow: grown(), gold: function () { return left; }, disc: 1 }); w.camera({ near: 0, sun: Math.min(1, times * 0.2) });
      out('revise', days(a)); el('[data-act="revise"]').classList.toggle('is-due', a >= 7);
    },
    progress: function () { w.show(MULK); w.set({ grow: Math.max(0.7, grown()), gold: 1, disc: 1 }); w.camera({ near: 0 }); w.phone(true, cv.dataset.progress); },
    whole: function (p) {
      var q = clamp((p - 0.12) / 0.8), n = Math.round(30 + 6206 * Math.pow(q, 1.6));
      w.show(MULK); w.set({ grow: Math.max(0.8, grown()), gold: 1, disc: 1 }); w.camera({ near: -ease(q * 1.6), rise: ease(q * 1.4), crowd: q ? n : 0, sun: 0.3 * q }); out('whole', n.toLocaleString('en-GB') + ' of 6,236 ayahs');
    },
    end: function () { w.show(MULK); w.set({ grow: Math.max(0.8, grown()), gold: 1, disc: 1 }); w.camera({ near: -1, rise: 0.8, crowd: 6236, sun: 0.7 }); }
  };
  // Draws the scene for this moment and says whether it is still playing.
  function play(now) {
    if (!staged || !name) return false; var p = S.calm() ? 1 : clamp((now - began) / (TIME[name] || 1)); scenes[name](p, now);
    var on = p < 1 || (name === 'revise' && !S.calm() && age(now) < 7); root.classList.toggle('is-ready', !on); return on;
  }
  function revise() {
    var now = S.clock(); if (age(now) >= 1) times++; revised = now; w.set({ grow: grown(), gold: 1, again: true, ms: 600, disc: 1 }); play(now); el('#live').textContent = 'Revised today';
  }
  el('[data-act="revise"]').addEventListener('click', revise);

  // ---------- Scrolling ----------
  function under(k) { return words[k].offsetTop + words[k].offsetHeight + 14; }
  function go(k) {
    if (k === cur) return; var first = cur < 0; cur = k; name = secs[k].dataset.scene; var tone = secs[k].dataset.tone;
    words.forEach(function (d, i) { d.classList.toggle('is-on', i === k); d.style.opacity = d.style.transform = ''; });
    root.dataset.tone = tone; el('meta[name="theme-color"]').content = tone === 'night' ? '#0C0F1A' : '#F2EFEA'; w.tone(tone); w.roof(under(k), first);
    if (name !== 'hero' && name !== 'progress') w.phone(false);
    began = S.clock(); if (name === 'revise') { revised = S.calm() ? 0 : began; w.set({ gold: 1, grow: grown(), again: true, ms: 600, disc: 1 }); }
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
    root.classList.toggle('is-staged', staged); w.resize(); tops = secs.map(function (s) { return s.offsetTop; });
    if (!staged) { cur = -1; name = ''; root.dataset.tone = 'night'; w.tone('night'); w.roof(under(0), true); scenes.hero(); w.phone(false); words.forEach(function (d) { d.style.opacity = d.style.transform = ''; }); return; }
    if (cur >= 0) w.roof(under(cur)); scroll();
  }
  secs.forEach(function (s, i) { s.addEventListener('focusin', function () { if (staged && i !== cur) { window.scrollTo(0, tops[i]); scroll(); } }); });
  var lastW = 0, lastH = 0; window.addEventListener('resize', function () { var W = window.innerWidth, h = el('#svh').offsetHeight; if (W === lastW && h === lastH) return; lastW = W; lastH = h; measure(); warm(); });
  var warming = 0; function warm() { clearTimeout(warming); warming = setTimeout(function () { if (staged) w.warm(['night', 'morning']); }, 900); } warm();
  window.addEventListener('scroll', scroll, { passive: true }); measure(); requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('is-live'); }); }); lastW = window.innerWidth; lastH = el('#svh').offsetHeight;
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  if (new URLSearchParams(location.search).has('debug')) window.__home = { w: w, step: w.step, at: function (i) { window.scrollTo({ top: tops[i], behavior: 'instant' }); scroll(); }, state: function () { var s = w.state(); s.name = name; s.staged = staged; return s; } };
})();
