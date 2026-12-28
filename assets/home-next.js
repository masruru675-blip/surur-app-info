// PREVIEW of the home page (preview.html), made from home.js. If the owner chooses it, it takes the place of home.js.
// One scene behind the words. The skin, what you know, one pass over it, today's revision, one surah's trees, then a small garden with a bed for each part of the app. Nothing chosen here is kept or sent.
(function () {
  'use strict';
  var S = window.SururGarden, Q = window.SururQuran, C = window.SururCycle, cv = document.getElementById('grove'), root = document.documentElement;
  if (!S || !cv) return;
  var TWO = true, PL = window.SururPlanner; // the garden's two views: what is known, and the whole Qur'an
  var w = new S.Garden(cv, { four: TWO, ground: true, size: 512, extra: [12, 12, 12, 12, 12, 12] }); if (!w.ok) { root.classList.add('is-plain'); return; } root.classList.add('is-drawn');
  var MULK = 67, secs = [].slice.call(document.querySelectorAll('.scene')), words = secs.map(function (s) { return s.querySelector('.words'); });
  w.first(MULK, 58); // the garden spreads out from here, Juz 28 to 30 before the rest
  var cur = -1, staged = false, tops = [], VH = 0, VW = 0, wide = false, name = '', device = el('.device'), scrub = false, poses = {}, unders = [], closer = false, grownTo = 0, cycle = el('.is-cycle'), spot = -1, PLOT = 115, length = 0, dayOf = new Int16Array(Q.TOTAL), waveAt = 0, waveDay = -1;
  function el(q) { return document.querySelector(q); }
  function out(n, t) { var o = el('[data-out="' + n + '"]'); if (o.textContent !== t) o.textContent = t; }
  function all(q, t) { [].forEach.call(document.querySelectorAll(q), function (e) { e.textContent = t; }); }
  function say(t) { el('#live').textContent = t; }
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }
  function chance(n) { var v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); }
  var surahOf = new Uint8Array(Q.TOTAL); for (var n = 1; n <= 114; n++) surahOf.fill(n, Q.START[n - 1], Q.START[n]);

  // ---------- The juz someone picks. Any of them, in any order. ----------
  var kept = [], EXAMPLE = [28, 29, 30], known = {}, held = new Uint8Array(Q.TOTAL), plan = null, done = 0, cells = [].slice.call(document.querySelectorAll('[data-juz]'));
  EXAMPLE.forEach(function (j) { known[j] = true; });
  function list() { var l = []; for (var j = 1; j <= 30; j++) if (known[j]) l.push(j); return l; }
  function today(i) { return plan.today.ranges.some(function (r) { return i >= r[0] && i <= r[1]; }); }
  function mulk(i) { return i >= Q.START[MULK - 1] && i < Q.START[MULK]; }
  function choose() {
    var l = list(); held.fill(0); (l.length ? l : EXAMPLE).forEach(function (j) { var r = Q.juzRange(j); held.fill(1, r[0], r[1] + 1); });
    plan = C.plan(l.length ? l : EXAMPLE, length); if (plan.choices.indexOf(plan.days) < 0) plan = C.plan(l.length ? l : EXAMPLE, plan.choices[0]); dayOf.fill(-1); plan.parts.forEach(function (d, k) { d.forEach(function (r) { dayOf.fill(k, r[0], r[1] + 1); }); }); done = 0; closer = false; poses = {}; if (!l.length) held.fill(0);
    cells.forEach(function (c) { c.setAttribute('aria-pressed', known[+c.dataset.juz] ? 'true' : 'false'); });
    var many = l.length || EXAMPLE.length; out('know', l.length ? many + ' juz, ' + plan.pages + ' of 604 pages' : 'None yet'); keep(); fill();
  }
  // Which surahs have a bed of their own in `what you know`. The rest is bare ground, seen in the whole Qur'an.
  function keep() {
    if (!TWO) return; var has = {}, l = list(), late = name === 'garden' || name === 'end' || name === 'spot', n;
    (l.length || name === 'know' ? l : EXAMPLE).concat(name === 'skin' ? EXAMPLE : []).forEach(function (j) { var r = Q.juzRange(j); for (var i = r[0]; i <= r[1]; i++) has[surahOf[i]] = true; }); if (late) has[MULK] = true;
    kept = []; for (n = 1; n <= 114; n++) if (has[n]) kept.push(n); w.keep(kept);
  }
  // What is planted: each surah was last revised on a different day, and today's part has waited longest.
  // With no juz picked, the garden after the picker is the example's, so its beds are never empty.
  function stands(i) { return held[i] || (TWO && name !== 'know' && !list().length && i >= Q.juzRange(EXAMPLE[0])[0]); }
  function plant() {
    w.set(0, { on: stands, at: function (i) { return chance(i) * 520; }, grow: function (i) { return S.growth(4 + chance(surahOf[i]) * 50); },
      fresh: function (i) { return plan && today(i) ? (done ? 1 : 0.04) : S.fresh(chance(surahOf[i] + 9) * 20); } });
  }
  var drag = null, grid = el('.juz');
  function set(j, on) { if (!!known[j] === on) return; known[j] = on; choose(); plant(); }
  grid.addEventListener('pointerdown', function (e) { var b = e.target.closest('[data-juz]'); if (!b || e.button) return; if (b.releasePointerCapture && b.hasPointerCapture && b.hasPointerCapture(e.pointerId)) b.releasePointerCapture(e.pointerId); drag = { from: +b.dataset.juz, on: !known[+b.dataset.juz], id: e.pointerId, touch: e.pointerType !== 'mouse', moved: false }; if (!drag.touch) { set(drag.from, drag.on); } });
  window.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return; var t = document.elementFromPoint(e.clientX, e.clientY), b = t && t.closest && t.closest('[data-juz]'); if (!b || (!drag.moved && +b.dataset.juz === drag.from)) return; if (scrub && drag.touch && !drag.moved && Math.ceil(+b.dataset.juz / 10) !== Math.ceil(drag.from / 10)) return; // up or down is a swipe, not a choice
   
    if (!drag.moved) { drag.moved = true; set(drag.from, drag.on); } set(+b.dataset.juz, drag.on);
  });
  ['pointerup', 'pointercancel'].forEach(function (k) { window.addEventListener(k, function () { if (drag) { var d = drag; setTimeout(function () { if (drag === d) drag = null; }, 0); } }); });
  // A tap or a key. A mouse has already changed it on the way down, and a drag as it passed.
  grid.addEventListener('click', function (e) { var b = e.target.closest('[data-juz]'); if (!b) return; var j = +b.dataset.juz; if (drag && (drag.moved || !drag.touch)) return; set(j, !known[j]); });

  // ---------- The phone ----------
  var LEFT = 98, R = 85;
  function arc(a, b, r) { function at(d) { var t = (d - 90) * Math.PI / 180; return (LEFT + Math.cos(t) * r).toFixed(2) + ' ' + (LEFT + Math.sin(t) * r).toFixed(2); } return 'M' + at(a) + 'A' + r + ' ' + r + ' 0 0 1 ' + at(b); }
  function fill() {
    var N = plan.days, gap = N > 30 ? 0.6 : N > 14 ? 1.5 : 3, h = ''; for (var i = 0; i < N; i++) h += '<path class="seg-off" d="' + arc(360 / N * i + gap / 2, 360 / N * (i + 1) - gap / 2, R) + '"/>';
    h += '<path class="seg-on" pathLength="1" d="' + arc(gap / 2, 360 / N - gap / 2, R) + '"/><path class="seg-now" d="' + arc(gap / 2, 360 / N - gap / 2, R + 11) + '"/>';
    el('[data-ring]').innerHTML = h; el('[data-of]').textContent = 'of ' + N; all('[data-size]', plan.today.pages + ' pages'); all('[data-passage]', plan.today.name); all('[data-held]', plan.name); all('[data-held-size]', plan.pages + ' pages');
    plan.next.forEach(function (d, i) { el('[data-size' + (i + 2) + ']').textContent = d.pages + ' pages'; el('[data-passage' + (i + 2) + ']').textContent = d.name; }); out('passage', 'Today: ' + plan.today.name + ', ' + plan.today.pages + ' pages.'); mark(); lengths();
  }
  function mark() { cycle.classList.toggle('is-done', !!done); el('[data-share]').textContent = (done ? Math.round(100 / plan.days) : 0) + '%'; var l = list().length; out('today', done ? 'Day 1 of ' + plan.days + ' done' : (l ? l : 'Example: ' + EXAMPLE.length) + ' juz in ' + plan.days + ' days'); }
  el('[data-act="record"]').addEventListener('click', function () {
    if (done) return; done = S.clock(); mark(); say('Recorded. ' + plan.today.name + ' revised today.');
    var first = plan.today.ranges[0][0], wait = S.calm() ? 0 : wide ? 250 : 900, many = plan.today.ranges.reduce(function (s, r) { return s + r[1] - r[0] + 1; }, 0), at = 0;
    setTimeout(function () { if (name !== 'today') return; if (scrub) leave(); closer = true; poses = {}; if (!wide) device.classList.remove('is-up'); if (scrub) fly(); else w.look(near(1), 1500); if (!wide) w.wall(-999); }, wait);
    w.set(0, { fresh: function (i) { return today(i) ? 1 : S.fresh(chance(surahOf[i] + 9) * 20); }, at: function (i) { return today(i) && i >= first ? wait + 500 + 1100 * (at++ / many) : 0; } }); play(S.clock());
  });

  // ---------- The scenes: one swipe moves one screen, and each scene plays by itself once you arrive. p runs from 0 to 1 over its time. ----------
  var GROW = 1900, HOLD = 400, MONTH = 1500, TIME = { hero: 2600, skin: 2600, garden: GROW + HOLD + MONTH, pass: 7600, end: 1500 }, began = 0, came = false, times = 0, revised = 0, DAYS = [3, 9, 20, 40, 75, 120], PHONE = { hero: 'today', today: 'cycle', spot: true };
  function index(n) { return secs.findIndex(function (s) { return s.dataset.scene === n; }); }
  // Where a scene's garden goes: below its words, or beside them on a wide screen.
  function room(n) {
    if (wide) { if (n === 'end') return { x: Math.round(VW * 0.4), y: 84, w: Math.round(VW * 0.95) - Math.round(VW * 0.4), h: VH - 174 }; var x = PHONE[n] ? device.offsetLeft + device.offsetWidth + 26 : Math.round(VW * 0.43); return { x: x, y: 84, w: VW - x - 26, h: VH - 112 }; }
    var y = (n === 'spot' ? spotUnder(spot) : under(index(n))) + 8; if (n === 'end') return { x: Math.round(VW * 0.45), y: y + 8, w: Math.round(VW * 0.55) - 20, h: VH - y - 84 }; return { x: 12, y: y, w: VW - 24, h: VH - y - 70 };
  }
  function grown() { return S.growth(DAYS[Math.min(DAYS.length - 1, times)]); }
  function age(now) { return S.calm() ? (times ? 0 : 30) : 30 * clamp((now - revised - HOLD) / MONTH); } // days since the last revision
  function days(n) { n = Math.floor(n); return n < 1 ? 'Revised today' : 'Revised ' + n + (n === 1 ? ' day ago' : ' days ago'); }
  function about(v, b, s) { var k = s / v.scale, x = b.x + b.w / 2, y = b.y + b.h / 2; return { scale: s, x: x - (x - v.x) * k, y: y - (y - v.y) * k }; }
  // The beds of today's part: near them at first, then right up to them.
  function near(close) { var b = room('today'), v = w.beds(plan.today.from, plan.today.to, b), most = wide ? 2.6 : 3.2; v = about(v, b, Math.min(most, v.scale * 0.94) * (close ? 1 : 0.7)); if (wide && kept.length) { var gap = w.box(kept[0], v).y - b.y; if (gap > 0) v.y -= gap; gap = kept.reduce(function (x, n) { return Math.min(x, w.box(n, v).x); }, 1e9) - b.x; if (gap > 0) v.x -= gap; } return v; }
  function crop(n) { var b = room(n), a = 58, many; if (wide) b = { x: Math.round(VW * 0.33), y: b.y, w: VW * 0.67, h: b.h }; /* it goes on behind the phone, and out of the dark beside the words */ if (TWO) return w.beds(kept[Math.max(0, kept.length - 56)], kept[kept.length - 1], { x: b.x, y: b.y, w: b.w, h: b.h + 60 }, true); many = 56; if (!held[Q.START[57]]) { many = 22; for (var k = 1, best = -1; k <= 92; k++) { var full = 0; for (var s = k; s < k + many; s++) if (held[Q.START[s] - 1] || held[Q.START[s - 1]]) full++; if (full > best) { best = full; a = k; } } } return w.beds(a, a + many, { x: b.x, y: b.y, w: b.w, h: b.h + 60 }, true); }
  function whole(n) { return w.beds(1, 114, room(n)); }
  // The six beds of the last scene: a row of tall ones on a wide screen, a list on a phone, each with its name beside it. Each one's trees are pale until it has been visited.
  function plots() { return w.beds(PLOT, PLOT + 5, room('end')); }
  var visited = [];
  function tend() { for (var i = 0; i < 6; i++) w.set(PLOT + i, { count: 12, grow: wide ? 0.55 : 0.9, fresh: visited[i] ? 1 : 0.42 }); }
  // On the opening, up to four pale surahs in plain sight are revised one after another, as on the app's welcome page. It plays once, and stands still with less motion.
  var revival = 0;
  function revive() {
    var mine = ++revival; if (S.calm() || came) return; var v = view.hero(), all4 = [], L = device.offsetLeft, D = device.offsetWidth, top = wide ? 116 : room('hero').y; /* on a wide screen, room for the name under the bar */
    for (var n = 1; n <= 114; n++) if (held[Q.START[n - 1]]) {
      var r = w.box(n, v), x = Math.max(0, r.x), X = Math.min(VW, r.x + r.w), free = r.y < top || r.y + r.h > VH - (wide ? 10 : 60) ? 0 : wide ? Math.max(0, X - Math.max(x, L + D)) : Math.max(0, Math.min(X, L) - x) + Math.max(0, X - Math.max(x, L + D));
      if (free > r.w * (wide ? 0.95 : 0.45) && Q.AYAHS[n - 1] > 7) all4.push({ n: n, x: r.x + r.w / 2, y: Math.round(r.y), r: r });
    }
    var rows = all4.map(function (b) { return b.y; }).filter(function (y, i, l) { return l.indexOf(y) === i; }).sort(function (a, b) { return a - b; }), four = [], from = wide ? L + D : 0;
    for (var i = 0; rows.length && i < 4; i++) { var aim = from + (VW - from) * (i % 2 ? 0.75 : 0.25), row = rows[Math.min(rows.length - 1, Math.floor((i + 0.5) * rows.length / 4))], best = all4.filter(function (b) { return b.y === row && four.indexOf(b) < 0; }).sort(function (a, b) { return Math.abs(a.x - aim) - Math.abs(b.x - aim); })[0]; if (best) four.push(best); }
    four.forEach(function (b, i) {
      w.set(b.n, { fresh: 0.04 });
      setTimeout(function () { if (mine !== revival || name !== 'hero') return; w.set(b.n, { fresh: 1, ms: 1500 }); if (wide) { tag(b.n, b.r); setTimeout(function () { if (mine === revival && shown === b.n) hush(); }, 2000); } }, 2000 + i * 2400);
    });
  }
  var enter = {
    hero: function () { plant(); revive(); }, skin: function () { plant(); w.set(0, { on: function (i) { return held[i] || i >= Q.juzRange(28)[0]; }, grow: S.growth(60), fresh: 1 }); }, know: function () { plant(); }, today: function () { plant(); },
    garden: function () { plant(); times = 0; if (came || S.calm()) began -= GROW; revised = began + GROW; w.set(MULK, { count: came || S.calm() ? 30 : 1, grow: grown(), fresh: 1, marks: true, now: scrub && !came }); w.open(MULK, 0.62); },
    pass: function () { plant(); waveDay = -1; out('pass', total()); if (came || S.calm()) { waveAt = 0; began -= TIME.pass; revived(plan.days - 1, true); } else { waveAt = began + PALE; w.set(0, { grow: S.growth(40), fresh: 0.04, at: function (i) { return chance(i) * 420; } }); } }, end: function () { plant(); w.set(MULK, { count: 30, grow: Math.max(0.6, grown()), fresh: 1 }); tend(); }
  };
  var view = {
    hero: function () { return crop('hero'); }, skin: function () { var b = room('skin'); if (wide) return w.beds(75, 76, b, true); var v = TWO ? w.full(room('pass')) : w.whole(), best = 76, far = 1e9; for (var n = 68; n < 78; n++) { var r = w.box(n, v), d = Math.abs(r.x + r.w / 2 - VW / 2); if (d < far) { far = d; best = n; } } return w.bed(best, b); /* one with a neighbour on each side */ }, know: function () { return whole('know'); }, today: function () { return wide || done ? near(done) : crop('today'); },
    garden: function (q) { var b = room('garden'), tall = Math.min(b.h * 0.7, 330); return w.between(w.tree(MULK, 0, { x: b.x, y: b.y + (b.h - tall) / 2, w: b.w, h: tall }), w.bed(MULK, b), ease((q || 0) * 1.1)); },
    pass: function () { return w.full(room('pass')); }, end: plots, spot: function () { var b = room('spot'); return wide ? w.bed(PLOT + spot, { x: b.x, y: b.y - b.h, w: b.w, h: b.h * 3 }) : w.bed(PLOT + spot, { x: -VW * 0.4, y: b.y - 24, w: VW * 1.8, h: b.h + 60 }); }
  };
  // ---------- One pass ----------
  // What is known fills the screen, pale. Then each day of the pass is revised in turn, and by the app's own rule a tree pales again over the month after its day.
  var PALE = 1500, WAVE = 5200, days4 = el('[data-seg="pass"]'), sheet = el('#plan-sheet');
  function total() { return PL.sheets(plan.pages) + ' in ' + PL.count(plan.days); }
  function lengths() {
    days4.textContent = ''; plan.choices.forEach(function (d) { var b = document.createElement('button'); b.type = 'button'; b.dataset.v = d; b.textContent = d; b.setAttribute('aria-pressed', d === plan.days ? 'true' : 'false'); b.setAttribute('aria-label', d + ' days'); days4.appendChild(b); }); out('pass', total());
  }
  /** The garden at the end of a day: that day's trees colour one after another, and the earlier ones are as many days older. */
  function revived(d, all) {
    var first = -1, many = 0, step = WAVE / plan.days; if (d < 0) return; plan.parts[d].forEach(function (r) { if (first < 0) first = r[0]; many += r[1] - r[0] + 1; }); var k = 0;
    w.set(0, { grow: S.growth(40), fresh: function (i) { return dayOf[i] < 0 || dayOf[i] > d ? 0.04 : S.fresh(d - dayOf[i]); }, at: function (i) { return !all && dayOf[i] === d ? step * 0.8 * (k++ / many) : 0; } });
  }
  days4.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; length = +b.dataset.v; choose(); [].forEach.call(days4.children, function (x) { if (+x.dataset.v === length) x.focus({ preventScroll: true }); }); say(total());
    if (name !== 'pass') return; came = false; began = S.clock(); hush(); enter.pass(); if (waveAt) waveAt -= PALE - 700; play(S.clock());
  });
  el('[data-act="plan"]').addEventListener('click', function () {
    el('[data-out="sheet-sum"]').textContent = (list().length ? '' : 'Example: ') + total(); el('[data-out="sheet-name"]').textContent = plan.name; PL.rows(el('[data-out="sheet-days"]'), plan.parts); sheet.scrollTop = 0; hush(); sheet.showModal();
  });
  el('[data-act="shut"]').addEventListener('click', function () { sheet.close(); }); el('[data-act="print"]').addEventListener('click', function () { window.print(); });
  sheet.addEventListener('click', function (e) { if (e.target === sheet) { var r = sheet.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) sheet.close(); } });
  PL.copier(el('[data-act="copy"]'), function () { return PL.text({ name: plan.name, size: plan.pages, length: plan.days, days: plan.parts }); }, function (t) { el('[data-out="sheet-said"]').textContent = t; });
  /** Sets the garden to the view a scene is seen in. */
  function lay2(first) { keep(); var to = name === 'know' ? 1 : name === 'end' || name === 'spot' ? w.way() : 0; if (name === 'know' || name === 'pass') w.rooms(room('pass'), null); w.glide(to, first || scrub ? 0 : 1700); }
  var scenes = {
    pass: function (p, now) {
      if (!waveAt) return; var e = now - waveAt; if (e < 0) { out('pass', total()); return; } if (e > WAVE + 900) { out('pass', total()); return; }
      var d = Math.min(plan.days - 1, Math.floor(e / WAVE * plan.days)); if (d !== waveDay) { waveDay = d; revived(d); } if (e > 450) out('pass', 'Day ' + Math.min(plan.days, 1 + Math.floor((e - 450) / WAVE * plan.days)) + ' of ' + plan.days); // the trees take a moment to colour
    },
    // An ayah at a time, then a month without revision. In the app a tree's colour pales over about a month; here that passes in seconds. Growth is never taken away.
    garden: function (p, now) {
      var e = now - began, b = el('[data-act="revise"]'); if (e < GROW) { var q = clamp(e / GROW / 0.94), n = 1 + Math.round(29 * q); w.set(MULK, { count: n }); grownTo = q; if (!scrub) w.look(view.garden(q)); out('garden', 'Al\u2011Mulk: ' + n + ' of 30 ayahs'); b.classList.remove('is-near', 'is-due'); return; }
      if (grownTo !== 1) { grownTo = 1; if (!scrub) w.look(view.garden(1)); } var a = age(now); w.set(MULK, { count: 30, grow: grown(), fresh: S.fresh(a) }); out('garden', now < revised + HOLD && !times ? 'Al\u2011Mulk: 30 of 30 ayahs' : days(a)); if (a > 6 || times) b.classList.add('is-near'); b.classList.toggle('is-due', a >= 30);
    }
  };
  // On a phone each swipe is one slow flight through the garden. In Low Power Mode an iPhone lets a page draw only 30 times a second, but moves finished
  // pictures at full speed. So the garden is drawn where the flight starts and ends (and halfway, on a long one) and the browser moves those pictures.
  // The closest picture lies on top with soft edges, and shows once it is large enough. `flight` is the one under way.
  // The light and the pattern are in those pictures too, so the first and last moments blend from and into the live garden. A short move has no zoom
  // to hide a sliding background, so there the garden itself is drawn moving and the background stays where it is.
  var sky = null, veil = null, shots = [], flight = null;
  // Once, if someone stays on the first screen: it rises a little, the way it would under a thumb, and sinks back. Moving on or touching it first means it is not needed.
  var LIFT = { after: 4200, ms: 2300, by: 20 }, lifted = false, risen = 0, liftAt = 0;
  function rise(t) { return t < 0.4 ? ease(t / 0.4) : 1 - ease((t - 0.4) / 0.6); }
  function lift(now) {
    if (liftAt) { var t = clamp((now - liftAt) / LIFT.ms); risen = LIFT.by * rise(t); if (t === 1) liftAt = 0; if (!scrub) w.look(raised(view.hero())); return; }
    if (lifted || name !== 'hero' || S.calm() || now - began < LIFT.after) return; lifted = true; liftAt = now;
    [words[0], device, el('.on')].forEach(function (d) { if (!d.animate) return; var y = d === words[0] && wide ? '-50%' : '0px', f = []; for (var i = 0; i <= 24; i++) f.push({ translate: '0px calc(' + y + ' - ' + (LIFT.by * rise(i / 24)).toFixed(2) + 'px)' }); d.animate(f, { duration: LIFT.ms, easing: 'linear' }); });
  }
  function raised(v) { return risen ? { scale: v.scale, x: v.x, y: v.y - risen } : v; }
  ['touchstart', 'wheel', 'keydown', 'pointerdown'].forEach(function (k) { window.addEventListener(k, function () { lifted = true; }, { passive: true }); });
  function pose(n) { if (n === 'hero' && risen) return raised(view.hero()); if (n === 'garden') return view.garden(grownTo); if (n === 'spot') n += spot; if (!poses[n]) poses[n] = n.slice(0, 4) === 'spot' ? view.spot() : n === 'today' ? (closer ? near(1) : crop('today')) : view[n](); return poses[n]; }
  function follow() { w.look(pose(name)); }
  function land() { if (!flight) return; flight.moves.forEach(function (m) { m.cancel(); }); clearTimeout(flight.end); flight = null; sky.classList.remove('is-flying'); }
  // Before anything in the garden changes: a picture of it as it is now, from wherever the last flight has got to.
  var left = null;
  function leave() {
    if (!sky) { sky = document.createElement('div'); sky.className = 'sky'; cv.parentNode.insertBefore(sky, cv); sky.appendChild(cv); for (var n = 0; n < 3; n++) { shots.push(document.createElement('canvas')); shots[n].className = 'shot-of'; shots[n].setAttribute('aria-hidden', 'true'); sky.appendChild(shots[n]); } veil = document.createElement('div'); veil.className = 'veil'; sky.appendChild(veil); }
    var from = pose(name), moving = !!flight; if (moving) { var p = Math.min(1, (performance.now() - flight.start) / flight.ms); from = w.between(flight.from, flight.to, flight.curve(p)); land(); }
    w.shot(from, shots[0]); left = { view: from, moving: moving, name: name, way: w.spread() };
  }
  function fly() {
    var from = left.view, moving = left.moving, to = pose(name), top = headroom();
    var far = Math.abs(Math.log(to.scale / from.scale)); if (far < 0.01 && Math.hypot(to.x - from.x, to.y - from.y) < 4) { w.look(to, 0); w.roof(top, true); return; }
    var brisk = name === 'spot' || left.name === 'spot', glide = brisk ? 1300 : 2100 + 350 * far; if (far < 0.6) { if (moving) w.shot(from); if (left.way !== w.way()) w.glide(w.way(), glide, left.way); /* the beds travel to their new places, instead of being there at once */ w.look(to, glide); w.roof(top); flight = { from: from, to: to, start: performance.now(), ms: glide, curve: ease, moves: [], end: setTimeout(land, glide + 30) }; return; }
    var list = [{ el: shots[0], view: from }], closing = to.scale > from.scale; if (far > 1.7) { list.push({ el: shots[1], view: w.between(from, to, 0.5) }); w.shot(list[1].view, shots[1]); } shots[1].style.display = far > 1.7 ? '' : 'none';
    w.look(to, 0); w.roof(top, true); w.shot(to, closing ? shots[2] : null); if (!closing) { var g = shots[2]; g.width = shots[0].width; g.height = shots[0].height; g.getContext('2d').drawImage(shots[0], 0, 0); }
    list.push({ el: closing ? shots[2] : cv, view: to }); list.sort(function (a, b) { return a.view.scale - b.view.scale; });
    list.push(closing ? { el: cv, view: to, show: function (t) { return ease((t - 0.7) / 0.3); } } : { el: shots[2], view: from, show: function (t) { return 1 - ease(t / 0.3); } });
    var ms = brisk ? 1700 : Math.min(3200, 2100 + 350 * far), curve = moving ? function (t) { return 1 - Math.pow(1 - t, 3); } : function (t) { return t * t * (6 - 8 * t + 3 * t * t); }, many = 36;
    var moves = list.map(function (l, z) {
      l.el.style.zIndex = z; l.el.classList.toggle('is-soft', z > 0 && !l.show); var f = [];
      for (var i = 0; i <= many; i++) { var c = w.between(from, to, curve(i / many)), k = c.scale / l.view.scale; f.push({ transform: 'translate(' + (c.x - l.view.x * k).toFixed(2) + 'px,' + (c.y - l.view.y * k).toFixed(2) + 'px) scale(' + k.toFixed(5) + ')', opacity: l.show ? l.show(i / many).toFixed(3) : z ? (ease((k - 0.3) / 0.55) * (closing ? ease(i / many / 0.35) : 1 - ease((i / many - 0.6) / 0.4))).toFixed(3) : 1 }); }
      return l.el.animate(f, { duration: ms, easing: 'linear', fill: 'both' });
    });
    veil.style.height = top + 24 + 'px'; moves.push(veil.animate([{ opacity: 0 }, { opacity: 0.9, offset: 0.25 }, { opacity: 0.9, offset: 0.6 }, { opacity: 0 }], { duration: ms, fill: 'both' }));
    sky.classList.add('is-flying'); flight = { from: from, to: to, start: performance.now(), ms: ms, curve: curve, moves: moves, end: setTimeout(land, ms + 30) };
  }
  // Draws the scene for this moment and says whether it is still playing.
  function play(now) {
    if (!staged || !name) return false; var p = S.calm() ? 1 : clamp((now - began) / (TIME[name] || 1)); if (scenes[name]) scenes[name](p, now);
    var on = p < 1 || (name === 'garden' && !S.calm() && age(now) < 30) || (name === 'today' && !done && now - began < 6000); root.classList.toggle('is-ready', !on); return on;
  }
  el('[data-act="revise"]').addEventListener('click', function () { var now = S.clock(); if (age(now) >= 1 || S.calm()) times++; revised = now; w.set(MULK, { grow: grown(), fresh: 1, again: true, ms: 600 }); play(now); say('Revised today'); });

  // ---------- Names: point at a bed, or hold a finger on it ----------
  var label = el('.bed-name'), shown = 0, hold = 0, press = null;
  function tell(x, y) {
    var b = staged && w.at(x, y); if (!b || b.surah > 114 || (wide && PHONE[name] && x < device.offsetLeft + device.offsetWidth)) return hush(); tag(b.surah, b);
  }
  function tag(n, b) {
    if (n !== shown) { shown = n; label.firstChild.textContent = Q.NAMES[n - 1]; label.children[1].textContent = Q.ARABIC[n - 1]; label.lastChild.textContent = name === 'pass' ? when(n) : ''; }
    label.classList.add('is-on'); var half = label.offsetWidth / 2 + 8, top = Math.max(b.y, wide ? 70 : headroom()) - 8; label.style.transform = 'translate(' + Math.round(Math.max(half, Math.min(VW - half, b.x + b.w / 2))) + 'px,' + Math.round(top) + 'px) translate(-50%, -100%)';
  }
  // The day, or days, of the pass a surah is revised on.
  function when(n) { var a = 1e9, b = -1; for (var i = Q.START[n - 1]; i < Q.START[n]; i++) if (dayOf[i] >= 0) { a = Math.min(a, dayOf[i]); b = Math.max(b, dayOf[i]); } return b < 0 ? '' : a === b ? 'Day ' + (a + 1) : 'Days ' + (a + 1) + '\u2013' + (b + 1); }
  function hush() { shown = 0; label.classList.remove('is-on'); }
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') { if (press && Math.hypot(e.clientX - press[0], e.clientY - press[1]) > 10) { clearTimeout(hold); press = null; hush(); } return; }
    var clear = !e.target.closest || !e.target.closest('a, button, dialog, .device, .words > *, .foot, .bar'); w.hand(e.clientX, e.clientY, clear); if (clear) tell(e.clientX, e.clientY); else hush();
  }, { passive: true });
  document.addEventListener('pointerleave', function () { w.hand(0, 0, false); hush(); });
  window.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' || (e.target.closest && e.target.closest('a, button, dialog'))) return; press = [e.clientX, e.clientY]; clearTimeout(hold); hold = setTimeout(function () { if (press) tell(press[0], press[1]); }, 280); }, { passive: true });
  ['pointerup', 'pointercancel'].forEach(function (k) { window.addEventListener(k, function (e) { if (e.pointerType === 'mouse') return; clearTimeout(hold); press = null; setTimeout(hush, 700); }); });

  // ---------- Scrolling ----------
  function low() { var b = el('.scene .hero-links'); return b.offsetTop + b.offsetHeight + (b.offsetParent === words[0] ? words[0].offsetTop : 0) + 24; } // the end of the first words, when the page is not staged
  function under(k) { return words[k].offsetTop + words[k].offsetHeight + 14; }
  function spotUnder(k) { var e = spots[k]; return e.offsetTop + e.offsetHeight + 14; }
  function headroom() { return spot < 0 ? unders[cur] || under(cur) : spotUnder(spot); }
  // Beds stop at the words: above them on a phone, to their right on a wide screen.
  var ENDS = { progress: 506, classes: 460 }; // where these screens' content ends inside the phone
  function edge(first) {
    var ends = !wide && spot >= 0 && ENDS[spots[spot].dataset.spot]; device.style.setProperty('--fit', ends ? Math.max(0.72, Math.min(1, (VH - 74 - headroom() - 12) / ends)).toFixed(3) : 1); // small enough to end above the buttons
    if (!scrub) w.roof(wide ? 62 : headroom(), first); w.wall(!wide ? (name === 'end' ? VW * 0.45 - 14 : -999) : PHONE[name] ? device.offsetLeft + device.offsetWidth : VW * (name === 'end' ? 0.39 : 0.42), first || scrub, !wide ? 50 : PHONE[name] ? device.offsetWidth + VW * 0.06 : 100);
    if (wide) { device.style.setProperty('--y', '0px'); device.style.setProperty('--cut', '0px'); } else if (PHONE[name]) { var y = headroom() + 12; device.style.setProperty('--y', y - 180 + 'px'); device.style.setProperty('--cut', Math.max(0, y + device.offsetHeight - VH + (name === 'spot' ? 66 : 0)) + 'px'); } // 180 is its place in site.css: Safari colours the clock's strip from anything fixed at the very top
  }
  /** Moves to a scene, or within the last one to one of its beds. */
  function go(k, s) {
    if (s === undefined) { if (k === cur) return; s = -1; } else if (k === cur && s === spot) return;
    var first = cur < 0, back = k < cur, was = spot, up = device.classList.contains('is-up'); came = back; if (scrub && !first) leave(); if (!first) { lifted = true; liftAt = risen = 0; } if (closer) { closer = false; poses = {}; }
    cur = k; spot = s; name = s < 0 ? secs[k].dataset.scene : 'spot'; if (name === 'garden') grownTo = back || S.calm() ? 1 : 0; hush(); lay2(first);
    words.forEach(function (d, i) { d.classList.toggle('is-on', i === k && s < 0); d.classList.toggle('is-past', i < k || (i === k && s >= 0)); d.style.opacity = d.style.transform = ''; d.inert = i !== k || s >= 0; });
    spots.forEach(function (d, i) { d.classList.toggle('is-on', i === s); d.inert = i !== s; }); root.classList.toggle('is-spot', s >= 0); root.classList.toggle('is-last', name === 'end'); nav.inert = s < 0; root.classList.remove('is-plots');
    device.classList.toggle('is-cut', !up); device.classList.toggle('is-brisk', s >= 0 || was >= 0); screen(s >= 0 ? spots[s].dataset.spot : PHONE[name]); root.classList.toggle('is-bare', !PHONE[name]); cycle.inert = name !== 'today'; holder.inert = name !== 'end' || s >= 0; w.open(s < 0 ? 0 : PLOT + s, 0.5); edge(first);
    if (name === 'today' && done && !wide) { done = 0; mark(); }
    began = S.clock(); if (scrub && !first) began += name === 'garden' ? (back ? 1300 : 2300) : name === 'spot' ? 700 : 1700; /* a scene plays once the garden is nearly there */
    if (name === 'spot') { if (!visited[s]) { visited[s] = true; w.set(PLOT + s, { fresh: 1, wait: 700, ms: 900 }); } } else if (was < 0 || name !== 'end') enter[name]();
    if (scrub) { if (first) { w.look(pose(name), 0); w.roof(headroom(), true); } else fly(); } else w.look(view[name](), first ? 0 : name === 'spot' || was >= 0 ? 1300 : name === 'garden' || !wide ? 1050 : 1500);
    if (name === 'end') { clearTimeout(signs); signs = setTimeout(function () { if (name !== 'end') return; label6(); setTimeout(function () { if (name === 'end' && window.SururApp) window.SururApp.early(); }, 700); }, S.calm() || first ? 0 : scrub ? (flight ? flight.ms : 0) + 40 : was >= 0 ? 1300 : 1500); }
    play(began); document.dispatchEvent(new Event('scene'));
  }

  // ---------- The beds to explore ----------
  var spots = [].slice.call(document.querySelectorAll('.spot')), nav = el('.spot-nav'), holder = el('.plots'), signs = 0;
  spots.forEach(function (e, i) { var b = document.createElement('button'), t = document.createElement('span'); b.type = 'button'; t.textContent = e.querySelector('h2').textContent; b.appendChild(t); b.addEventListener('click', function () { open(i); }); holder.appendChild(b); e.inert = true; });
  function label6() { var v = view.end(); [].forEach.call(holder.children, function (b, i) { var r = w.box(PLOT + i, v); var left = wide ? r.x : 20; b.style.width = r.x + r.w - left + 'px'; b.style.height = r.h + (wide ? 46 : 0) + 'px'; b.style.transform = 'translate(' + left.toFixed(1) + 'px,' + r.y.toFixed(1) + 'px)'; }); root.classList.add('is-plots'); }
  function open(i) { go(secs.length - 1, i); el('[data-spot-go="next"]').textContent = i < 5 ? spots[i + 1].querySelector('h2').textContent : 'Done'; spots[i].querySelector('h2').focus({ preventScroll: true }); }
  function shut() { var i = spot; if (i < 0) return; go(secs.length - 1, -1); holder.children[i].focus({ preventScroll: true }); }
  function next() { if (spot < 5) open(spot + 1); else shut(); }
  nav.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { if (b.dataset.spotGo === 'back') shut(); else next(); } });
  // The words follow the finger and fade towards the halfway point, where the next words take over.
  function scroll() {
    if (!staged) return; var y = window.scrollY, k = 0;
    if (scrub) { try { go(Math.max(0, Math.min(secs.length - 1, Math.round(y / VH)))); } catch (e) { plainly(e); } return; }
    while (k < secs.length - 1 && y + VH * 0.5 >= tops[k + 1]) k++;
    try { go(k); } catch (e) { return plainly(e); } if (spot >= 0) return; var off = k === secs.length - 1 ? Math.min(0, y - tops[k]) : y - tops[k], d = words[k].style; d.opacity = clamp(1.05 - Math.abs(off) / (VH * 0.3)).toFixed(3); d.transform = S.calm() || !off ? '' : 'translateY(' + (-off * 0.12).toFixed(1) + 'px)';
  }
  w.ontick = function (now) { play(now); lift(now); if (scrub && cur >= 0) follow(); };
  // On a phone one swipe is one scene, and the next waits until this one has had time to arrive. Left to itself, an iPhone scrolls on to the next
  // screen in half a second and every movement is cut short. A swipe made while waiting is kept, so it is never lost.
  var broken = false, finger = null, ready = 0, asked = 0, later = 0;
  // If a scene ever fails, the page goes back to ordinary scrolling and stays usable.
  function plainly(e) { broken = true; staged = scrub = false; root.classList.remove('is-staged', 'is-scrub', 'is-wide-view', 'is-spot', 'is-last'); console.error(e); }
  function turn(by) {
    var wait = ready - performance.now(); if (wait > 0) { asked = by; clearTimeout(later); later = setTimeout(function () { if (scrub && asked) { var b = asked; asked = 0; turn(b); } }, wait); return; }
    asked = 0; if (spot >= 0) { if (by > 0) next(); else shut(); ready = performance.now() + 900; return; } var last = secs.length - 1, k = cur + by; if (k < 0 || k > last) return;
    try { go(k); } catch (e) { return plainly(e); } window.scrollTo(0, tops[k]); ready = performance.now() + (flight ? flight.ms * 0.85 : 1500);
  }
  window.addEventListener('touchstart', function (e) { finger = scrub && !sheet.open && e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
  window.addEventListener('touchmove', function (e) {
    if (sheet.open) return; if (!scrub || e.touches.length !== 1) { finger = null; return; } if (e.cancelable) e.preventDefault(); if (!finger || (drag && drag.moved)) return;
    var x = e.touches[0].clientX - finger[0], y = e.touches[0].clientY - finger[1]; if (name === 'skin' && Math.abs(x) > 36 && Math.abs(x) > Math.abs(y) * 1.4) { finger = null; skinBy(x < 0 ? 1 : -1); return; } if (Math.abs(y) < 24 || Math.abs(y) < Math.abs(x) * 1.2) return; finger = null; drag = null; turn(y < 0 ? 1 : -1);
  }, { passive: false });
  function to(k) { window.scrollTo({ top: tops[k], behavior: S.calm() ? 'auto' : 'smooth' }); }
  // A mouse wheel or trackpad also moves one screen at a time. The site's links stand at the foot of the last one, so nothing scrolls over the beds.
  var moved = 0, wheelAt = 0, wheelBy = 0;
  window.addEventListener('wheel', function (e) {
    if (!staged || sheet.open || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY) return; var last = secs.length - 1, down = e.deltaY > 0;
    e.preventDefault(); var now = performance.now(), size = Math.abs(e.deltaY), fresh = now - wheelAt > 140 || size > wheelBy * 1.6 + 8; wheelAt = now; wheelBy = size;
    if (now - moved < 700 || !fresh) return; if (spot >= 0) { moved = now; if (down) next(); else shut(); return; } var k = Math.max(0, Math.min(last, cur + (down ? 1 : -1))); if (k !== cur) { moved = now; to(k); }
  }, { passive: false });
  // So does the arrow at the foot of the screen, which gives way to the links on the last.
  el('.on').addEventListener('click', function () { if (scrub) turn(1); else if (cur < secs.length - 1) to(cur + 1); });
  el('.foot').addEventListener('focusin', function () { if (staged && name !== 'end') { if (spot >= 0) shut(); window.scrollTo(0, tops[secs.length - 1]); scroll(); } });
  // On the skins, sideways goes to the next one.
  var worn = root.dataset.skin; document.addEventListener('look', function (e) { worn = e.detail.skin; });
  function skinBy(by) { var all = [].slice.call(document.querySelectorAll('.is-skin .skins button')), i = all.findIndex(function (b) { return b.dataset.look === worn; }); all[(i + by + all.length) % all.length].click(); }
  // The arrow and page keys do the same, except where they already have a job.
  window.addEventListener('keydown', function (e) {
    if (!staged || sheet.open || e.altKey || e.ctrlKey || e.metaKey) return; var j = e.target.closest && e.target.closest('[data-juz]'), step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 10, ArrowUp: -10 }[e.key];
    if (j && step) { var c = cells[+j.dataset.juz - 1 + step]; if (c) { e.preventDefault(); c.focus(); } return; }
    if (e.target.closest && e.target.closest('[data-look]') && /^Arrow(Left|Right)$/.test(e.key)) return; if (name === 'skin' && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); skinBy(e.key === 'ArrowRight' ? 1 : -1); return; } if (spot >= 0) { var d = { ArrowDown: 1, PageDown: 1, ArrowRight: 1, ArrowUp: -1, PageUp: -1, ArrowLeft: -1, Escape: -1 }[e.key]; if (d) { e.preventDefault(); if (d > 0) next(); else shut(); } return; }
    var by = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key]; if (!by || (cur === secs.length - 1 && by > 0)) return; var k = Math.max(0, cur + by); if (k !== cur) { e.preventDefault(); to(k); }
  });
  function measure() {
    if (broken) return; land(); root.classList.remove('is-still'); root.classList.add('is-staged'); VH = el('#svh').offsetHeight; VW = cv.clientWidth; wide = VW >= 820 && VW > VH * 1.15; root.classList.toggle('is-wide-view', wide); PHONE.skin = wide ? 'today' : ''; // on a phone the trees have the room
    staged = VH >= 480 && words.every(function (d, i) { return wide ? d.offsetHeight < VH - 130 : d.offsetTop + d.offsetHeight < VH * (i ? 0.62 : 0.72); }); // beside the garden the words are centred, so only their height counts
   
    root.classList.toggle('is-staged', staged); if (!staged) root.classList.remove('is-wide-view'); tops = secs.map(function (s) { return s.offsetTop; });
    // One size of garden for both full views, between the room each leaves.
    w.resize(function (W, H) { if (!staged) { var y = low(); return { x: 12, y: y, w: W - 24, h: Math.max(120, H - y - 14) }; } var a = room('know'), b = room('end'); w.rooms(room('pass'), null); return { x: a.x, y: a.y, w: a.w, h: a.h, plots: { w: b.w, h: b.h, across: wide ? 6 : 1, gap: wide ? 14 : 9 } }; });
    if (!staged) { holder.inert = false; scrub = false; root.classList.remove('is-scrub'); cur = -1; name = ''; if (TWO) { w.rooms(null, null); w.glide(1, 0); keep(); } cycle.inert = true; w.open(0); w.wall(-999, true); w.roof(low(), true); plant(); w.crowd(Q.TOTAL, function (i) { return held[i]; }); w.look(w.whole(), 0); words.forEach(function (d) { d.style.opacity = d.style.transform = ''; d.inert = false; }); return; }
    scrub = !wide && !S.calm(); root.classList.toggle('is-scrub', scrub); poses = {}; unders = words.map(function (_, i) { return under(i); });
    if (cur >= 0) { edge(false); if (scrub) { land(); w.look(pose(name), 0); w.roof(headroom(), true); } else w.look(view[name](name === 'garden' ? grownTo : undefined), 0); if (name === 'end') label6(); } scroll();
  }
  secs.forEach(function (s, i) { s.addEventListener('focusin', function (e) { if (spot >= 0 || (e.target.closest && e.target.closest('.spot'))) return; if (staged && i !== cur) { window.scrollTo(0, tops[i]); scroll(); } }); });
  var lastW = 0, lastH = 0; window.addEventListener('resize', function () { var W = window.innerWidth, h = el('#svh').offsetHeight; if (W === lastW && h === lastH) return; lastW = W; lastH = h; measure(); });
  function screen(id) { if (window.SururApp) window.SururApp.show(id, name === 'hero' || name === 'skin', name === 'spot' && !S.calm() ? (device.classList.contains('is-up') ? 500 : 1100) : 0); }
  // Five small plants to choose from, drawn like the garden's own. The choice itself is made in site.js.
  var drawn = '', still = 0; // while the colours fade, only what is on screen fades with them
  function samples() { if (drawn === root.dataset.tone) return; drawn = root.dataset.tone; [].forEach.call(document.querySelectorAll('.is-skin .skins button'), function (b) { var c = b.firstChild, g = c.getContext('2d'), k = b.dataset.look; c.width = c.height = 132; g.drawImage(S.plant(132, k, root.dataset.tone !== 'day', true, 1), 0, 0); }); }
  samples(); document.addEventListener('look', function (e) { land(); w.light(e.detail.tone); w.skin(e.detail.skin); }); document.addEventListener('worn', function () { samples(); poses = {}; measure(); root.classList.add('is-still'); clearTimeout(still); still = setTimeout(function () { root.classList.remove('is-still'); }, 640); });
  setTimeout(function () { w.ready([0, 1]); root.classList.add('is-faced'); }, 1800); // the skins' own lettering, once the page has settled
  choose(); window.addEventListener('scroll', scroll, { passive: true }); measure(); requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('is-live'); }); }); lastW = window.innerWidth; lastH = el('#svh').offsetHeight;
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  if (new URLSearchParams(location.search).has('debug')) window.__home = { w: w, open: open, shut: shut, step: w.step, at: function (i) { window.scrollTo({ top: tops[i], behavior: 'instant' }); scroll(); }, state: function () { var s = w.state(); s.name = name; s.spot = spot; s.staged = staged; s.wide = wide; return s; } };
})();
