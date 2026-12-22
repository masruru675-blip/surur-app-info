// The home page: one scene of water behind the words. Each section's words appear in the same place while the scene changes under them.
(function () {
  'use strict';
  var S = window.SururWater, Q = window.SururQuran, cv = document.getElementById('water'), root = document.documentElement;
  if (!S || !cv) return;
  var w = new S.Water(cv, { tone: 'night' }); if (!w.dpr) return;
  var MULK = 67, JUZ = [Q.juzRange(28)[0], Q.juzRange(30)[1]], PAGES = 831 / 15; // Juz 28 to 30: 831 lines of the 15-line Madani muṣḥaf, as the app measures them
  var secs = [].slice.call(document.querySelectorAll('.scene')), words = secs.map(function (s) { return s.querySelector('.words'); });
  var cur = -1, staged = false, tops = [], VH = 0, name = '', timer = 0;
  function el(q) { return document.querySelector(q); }
  function say(t) { el('#live').textContent = t; }
  function out(n, t) { var o = el('[data-out="' + n + '"]'); if (o.textContent !== t) o.textContent = t; }
  function count(n, one) { return n + ' ' + one + (n === 1 ? '' : 's'); }

  // ---------- The scenes ----------
  var memo = 0, days = 2, known = false, opened = 0, length = 7, played = 0, share = 'totals';
  function mulk(o) { var folded = w.state().page > 0.5; w.show(MULK); if (folded) o.now = true; w.set(o); }
  function memorise(wait) {
    memo = Math.min(30, memo + 10); w.set({ count: memo, grow: 0.42, gold: function (i) { return i >= memo - 10 && i < memo ? 1 : 0; }, ms: 1500, wait: wait, disc: memo / 30, marks: true });
    out('memo', memo + ' of 30 ayahs'); var b = el('[data-act="memo"]');
    if (memo < 30) b.textContent = 'Record ' + (memo + 1) + '–' + (memo + 10); else { b.textContent = 'Al‑Mulk recorded'; b.setAttribute('aria-disabled', 'true'); }
  }
  function revise(wait, day) { if (day) days++; w.set({ grow: S.growth(days) + 0.12, gold: 1, again: true, ms: 1000, wait: wait, disc: 1 }); out('days', 'Revised on ' + count(days, 'day')); }
  function addKnown(ms) { if (known) return; known = true; w.know(JUZ[0], JUZ[1], ms); el('[data-act="add"]').textContent = 'Open Al‑Mulk'; }
  function litAt(i) { var f = (i - JUZ[0]) / (JUZ[1] - JUZ[0] + 1) * length, d = Math.floor(f); return played + 700 + (d + (f - d) * 0.7) * 4600 / length; }
  function cycle(wait) { played = S.clock() + wait; w.goldFor(function (i, now) { return i >= JUZ[0] && (S.calm() || now >= litAt(i)) ? 1 : 0; }); }
  function sayCycle(now) { var d = S.calm() ? length : Math.min(length, Math.max(1, Math.floor((now - played - 700) / (4600 / length)) + 1)); out('cycle', (PAGES / length).toFixed(1) + ' pages a day. Day ' + d + ' of ' + length + '.'); return d < length; }
  function sharing() { if (share === 'nothing') w.set({ count: 0, disc: 0 }); else w.set({ grow: 0.62, gold: share === 'sessions' ? 1 : 0, ms: 800, disc: 1 }); }
  var enter = {
    hero: function () { w.show(36); w.set({ grow: 0.78, gold: function (i) { return (i * 7) % 5 === 1 ? 1 : 0; }, ms: 1700, wait: 150, disc: 1 }); },
    memorise: function () { w.show(MULK); if (!memo) { w.set({ count: 0, disc: 0, marks: true }); memorise(900); } else { memo -= 10; memorise(300); } },
    revise: function () { mulk({ grow: S.growth(days) + 0.12, gold: 0, ms: 500, disc: 1 }); revise(1100, days === 2); },
    today: function () { mulk({ grow: 0.62, gold: 0, ms: 400, disc: 1 }); w.phone(true, cv.dataset.today); },
    all: function () { w.goldFor(null); if (opened) close(); w.show(MULK); w.set({ grow: 0.62, gold: 0, disc: 1 }); w.beds(true, box()); },
    cycle: function () { addKnown(700); w.beds(true, box()); cycle(500); },
    share: function () { mulk({ disc: 1 }); sharing(); },
    yours: function () { w.show(108); w.set({ grow: 0.8, ms: 900, wait: 300, disc: 1 }); },
    skins: function () { w.show(55); w.set({ grow: 0.8, gold: function (i) { return (i * 7) % 5 === 1 ? 1 : 0; }, ms: 1200, wait: 200, disc: 1 }); },
    end: function () { w.show(56); w.set({ grow: 0.8, gold: function (i) { return (i * 7) % 5 < 2 ? 1 : 0; }, ms: 1300, wait: 200, disc: 1 }); }
  };
  function light(t) { return t === 'night' && root.dataset.skin || t; }
  function under(k) { return words[k].offsetTop + words[k].offsetHeight + 14; }
  function go(k) {
    if (k === cur) return; var first = cur < 0; cur = k; name = secs[k].dataset.scene;
    words.forEach(function (d, i) { d.classList.toggle('is-on', i === k); });
    root.dataset.tone = secs[k].dataset.tone; el('meta[name="theme-color"]').content = { night: '#0C0F1A', morning: '#F2EFEA', day: '#EEF0F5' }[secs[k].dataset.tone]; w.tone(light(secs[k].dataset.tone)); w.roof(under(k), first);
    if (opened) close(true); tip(0);
    if (name !== 'today') w.phone(false); if (name !== 'all' && name !== 'cycle') { w.beds(false); w.goldFor(null); }
    // Passing through quickly changes the light but starts nothing; a scene begins once the page settles on it.
    clearTimeout(timer); if (first) enter[name](); else timer = setTimeout(function () { enter[name](); }, 140);
    document.dispatchEvent(new Event('scene'));
  }
  w.ontick = function (now) { return name === 'cycle' && played ? sayCycle(now) : false; };

  // ---------- Every surah, and one opened ----------
  function box() {
    var top = 0; words.forEach(function (d, i) { if (/^(all|cycle)$/.test(secs[i].dataset.scene)) top = Math.max(top, d.offsetTop + d.offsetHeight); });
    var W = window.innerWidth, m = W < 700 ? 14 : Math.max(W * 0.06, (W - 1240) / 2); return { x: m, y: top + (W < 700 ? 16 : 30), w: W - 2 * m, h: VH - top - (W < 700 ? 34 : 62) };
  }
  var peek = el('.peek'), tipEl = el('#tip');
  function open(n) {
    var has = n === MULK || (known && n >= 58), about = count(Q.AYAHS[n - 1], 'ayah') + (has ? ' memorised' : ', none memorised'); // Juz 28 starts at surah 58
    opened = n; tip(0); peek.parentNode.classList.add('is-open'); peek.querySelector('[lang]').textContent = Q.ARABIC[n - 1]; peek.querySelector('h3').textContent = Q.NAMES[n - 1]; peek.querySelector('p').textContent = about;
    w.show(n); w.set({ grow: 0.7, gold: function (i) { return i % 4 === 1 ? 1 : 0; }, now: true, count: has ? undefined : 0, marks: !has, disc: has ? 1 : 0 }); w.beds(false); say(Q.NAMES[n - 1] + ', ' + about);
  }
  function close(leaving) { opened = 0; peek.parentNode.classList.remove('is-open'); if (!leaving) w.beds(true, box()); }
  function tip(n) { w.hover(n); tipEl.hidden = !n; cv.style.cursor = ''; root.style.cursor = n ? 'pointer' : ''; if (n) { var b = w.bed(n); tipEl.textContent = Q.NAMES[n - 1]; tipEl.style.left = Math.max(70, Math.min(window.innerWidth - 70, b.x0 + b.w / 2)) + 'px'; tipEl.style.top = b.y0 - 6 + 'px'; } }
  function bedUnder(e) { return staged && name === 'all' && !opened && !(e.target.closest && e.target.closest('a, button')) ? w.bedAt(e.clientX, e.clientY) : 0; }
  window.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') tip(bedUnder(e)); }, { passive: true });
  window.addEventListener('click', function (e) { var n = bedUnder(e); if (n) open(n); });
  window.addEventListener('keydown', function (e) { if (e.key === 'Escape' && opened) { close(); el('[data-act="add"]').focus({ preventScroll: true }); } });

  // ---------- Buttons ----------
  var act = {
    memo: function () { if (memo < 30) { memorise(0); say(memo + ' of 30 ayahs recorded'); } },
    revise: function () { revise(0, true); say('Al-Mulk revised on ' + count(days, 'day')); },
    add: function () { if (known) { open(MULK); peek.querySelector('button').focus({ preventScroll: true }); } else { addKnown(1800); say('Juz 28 to 30 added'); } },
    back: function () { close(); el('[data-act="add"]').focus({ preventScroll: true }); }
  };
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button'); if (!b || !staged) return;
    if (b.dataset.act) act[b.dataset.act]();
    var seg = b.closest('[data-seg]'); if (!seg) return;
    if (seg.dataset.seg === 'cycle') { length = +b.dataset.v; cycle(300); say((PAGES / length).toFixed(1) + ' pages a day for ' + length + ' days'); } else if (seg.dataset.seg === 'skin') { root.dataset.skin = b.dataset.v; w.tone(b.dataset.v); } else { share = b.dataset.v; sharing(); w.roof(under(cur)); }
  });

  // ---------- Scrolling ----------
  var lastY = 0;
  function scroll() {
    if (!staged) return; var y = window.scrollY, k = 0; while (k < secs.length - 1 && y + VH * 0.5 >= tops[k + 1]) k++;
    go(k); if (!S.calm()) { var d = (y - tops[k]) / secs[k].offsetHeight; words[k].style.transform = 'translateY(' + (-Math.max(-0.5, Math.min(0.5, d)) * 34).toFixed(1) + 'px)'; w.push(Math.max(-0.0005, Math.min(0.0005, (y - lastY) * 0.000008))); }
    lastY = y;
  }
  function measure() {
    root.classList.add('is-staged'); VH = el('#svh').offsetHeight; var wide = window.innerWidth >= 700;
    staged = VH >= 480 && words.every(function (d) { var n = d.closest('.scene').dataset.scene, end = d.offsetTop + d.offsetHeight; return end < VH * (/^(all|cycle)$/.test(n) ? 0.62 : wide ? 0.8 : 0.75); });
    root.classList.toggle('is-staged', staged); w.resize(); tops = secs.map(function (s) { return s.offsetTop; });
    if (!staged) { cur = -1; name = ''; root.dataset.tone = 'night'; w.tone(light('night')); w.beds(false); w.phone(false); w.roof(under(0), true); enter.hero(); return; }
    cur >= 0 && (name === 'all' || name === 'cycle') && !opened && w.beds(true, box()); if (cur >= 0) w.roof(under(cur)); scroll();
  }
  secs.forEach(function (s, i) { s.addEventListener('focusin', function () { if (staged && i !== cur) { window.scrollTo(0, tops[i]); scroll(); } }); });
  w.know(Q.START[MULK - 1], Q.START[MULK] - 1, 0);
  var lastW = 0, lastH = 0; window.addEventListener('resize', function () { var W = window.innerWidth, h = el('#svh').offsetHeight; if (W === lastW && h === lastH) return; lastW = W; lastH = h; measure(); });
  window.addEventListener('scroll', scroll, { passive: true }); measure(); requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('is-live'); }); }); lastW = window.innerWidth; lastH = el('#svh').offsetHeight;
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  if (new URLSearchParams(location.search).has('debug')) window.__home = { w: w, step: w.step, at: function (i) { window.scrollTo(0, tops[i]); scroll(); clearTimeout(timer); enter[name](); }, state: function () { var s = w.state(); s.name = name; s.staged = staged; return s; } };
})();
