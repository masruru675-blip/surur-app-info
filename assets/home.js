// The home page: one scene behind the words. Scrolling tells the story: one ayah, one surah, then the whole Qur'an.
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

  // ---------- The scenes: each is drawn from how far through it we have scrolled, 0 to 1 ----------
  var scenes = {
    hero: function () { w.show(36); w.set({ grow: 0.78, gold: function (i) { return (i * 7) % 5 === 1 ? 1 : 0; }, ms: 1700, wait: 150, disc: 1 }); w.camera({ near: 0 }); w.phone(true, cv.dataset.today); },
    record: function (p) {
      var q = clamp((p - 0.34) / 0.5), n = 1 + Math.round(29 * q);
      w.show(MULK); w.set({ count: n, grow: 0.62, disc: 0.4 + 0.6 * n / 30, marks: true }); w.camera({ near: 1 - ease(q * 1.15) }); out('record', 'Al\u2011Mulk: ' + n + ' of 30 ayahs');
    },
    revise: function (p) {
      var q = clamp((p - 0.12) / 0.66), days = 1 + Math.round(29 * q);
      w.show(MULK); w.set({ grow: 0.34 + 0.76 * q, gold: function (i) { return i < 30 * clamp(q * 2.4 + 0.04) ? 1 : 0; }, disc: 1 }); w.camera({ near: 0.2 * q, sun: q }); out('revise', 'Revised on ' + days + (days === 1 ? ' day' : ' days'));
    },
    progress: function () { w.show(MULK); w.set({ grow: 0.7, gold: 1, disc: 1 }); w.camera({ near: 0 }); w.phone(true, cv.dataset.progress); },
    whole: function (p) {
      var q = clamp((p - 0.1) / 0.66), n = Math.round(30 + 6206 * Math.pow(q, 1.6));
      w.show(MULK); w.set({ grow: 0.8, gold: 1, disc: 1 }); w.camera({ near: -ease(q * 1.6), rise: ease(q * 1.4), crowd: q ? n : 0, sun: 0.3 * q }); out('whole', n.toLocaleString('en-GB') + ' of 6,236 ayahs');
    },
    end: function () { w.show(MULK); w.set({ grow: 0.8, gold: 1, disc: 1 }); w.camera({ near: -1, rise: 0.8, crowd: 6236, sun: 0.7 }); }
  };

  // ---------- Scrolling ----------
  function under(k) { return words[k].offsetTop + words[k].offsetHeight + 14; }
  function through(k) { return S.calm() ? 1 : clamp((window.scrollY + VH * 0.5 - tops[k]) / secs[k].offsetHeight); }
  function go(k) {
    if (k === cur) return; var first = cur < 0; cur = k; name = secs[k].dataset.scene; var tone = secs[k].dataset.tone;
    words.forEach(function (d, i) { d.classList.toggle('is-on', i === k); });
    root.dataset.tone = tone; el('meta[name="theme-color"]').content = tone === 'night' ? '#0C0F1A' : '#F2EFEA'; w.tone(tone); w.roof(under(k), first);
    if (name !== 'hero' && name !== 'progress') w.phone(false);
    document.dispatchEvent(new Event('scene'));
  }
  function scroll() {
    if (!staged) return; var y = window.scrollY, k = 0; while (k < secs.length - 1 && y + VH * 0.5 >= tops[k + 1]) k++;
    go(k); scenes[name](through(k));
  }
  function measure() {
    root.classList.add('is-staged'); VH = el('#svh').offsetHeight;
    staged = VH >= 480 && words.every(function (d) { return d.offsetTop + d.offsetHeight < VH * 0.62; });
    root.classList.toggle('is-staged', staged); w.resize(); tops = secs.map(function (s) { return s.offsetTop; });
    if (!staged) { cur = -1; name = ''; root.dataset.tone = 'night'; w.tone('night'); w.roof(under(0), true); scenes.hero(); w.phone(false); return; }
    if (cur >= 0) w.roof(under(cur)); scroll();
  }
  secs.forEach(function (s, i) { s.addEventListener('focusin', function () { if (staged && i !== cur) { window.scrollTo(0, tops[i]); scroll(); } }); });
  var lastW = 0, lastH = 0; window.addEventListener('resize', function () { var W = window.innerWidth, h = el('#svh').offsetHeight; if (W === lastW && h === lastH) return; lastW = W; lastH = h; measure(); warm(); });
  var warming = 0; function warm() { clearTimeout(warming); warming = setTimeout(function () { if (staged) w.warm(['night', 'morning']); }, 900); } warm();
  window.addEventListener('scroll', scroll, { passive: true }); measure(); requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('is-live'); }); }); lastW = window.innerWidth; lastH = el('#svh').offsetHeight;
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  if (new URLSearchParams(location.search).has('debug')) window.__home = { w: w, step: w.step, at: function (i, p) { window.scrollTo(0, tops[i] + secs[i].offsetHeight * (p || 0) - (p ? VH * 0.5 : 0)); scroll(); }, state: function () { var s = w.state(); s.name = name; s.staged = staged; return s; } };
})();
