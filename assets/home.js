// The home page: one scene behind the words. What you know, today's revision, a buddy, the garden, then the whole Qur'an. Nothing chosen here is kept or sent.
(function () {
  'use strict';
  var S = window.SururGarden, Q = window.SururQuran, C = window.SururCycle, cv = document.getElementById('grove'), root = document.documentElement;
  if (!S || !cv) return;
  var w = new S.Garden(cv, { ground: true, size: 512 }); if (!w.ok) { root.classList.add('is-plain'); return; }
  var MULK = 67, secs = [].slice.call(document.querySelectorAll('.scene')), words = secs.map(function (s) { return s.querySelector('.words'); });
  w.first(MULK, 58); // the garden spreads out from here, Juz 28 to 30 before the rest
  var cur = -1, staged = false, tops = [], VH = 0, VW = 0, wide = false, name = '', device = el('.device'), scrub = false, poses = {}, unders = [], closer = false, grownTo = 0, cycle = el('.is-cycle');
  function el(q) { return document.querySelector(q); }
  function out(n, t) { var o = el('[data-out="' + n + '"]'); if (o.textContent !== t) o.textContent = t; }
  function all(q, t) { [].forEach.call(document.querySelectorAll(q), function (e) { e.textContent = t; }); }
  function say(t) { el('#live').textContent = t; }
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }
  function chance(n) { var v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); }
  var surahOf = new Uint8Array(Q.TOTAL); for (var n = 1; n <= 114; n++) surahOf.fill(n, Q.START[n - 1], Q.START[n]);

  // ---------- The juz someone picks. Any of them, in any order. ----------
  var EXAMPLE = [28, 29, 30], known = {}, held = new Uint8Array(Q.TOTAL), plan = null, done = 0, cells = [].slice.call(document.querySelectorAll('[data-juz]'));
  EXAMPLE.forEach(function (j) { known[j] = true; });
  function list() { var l = []; for (var j = 1; j <= 30; j++) if (known[j]) l.push(j); return l; }
  function today(i) { return plan.today.ranges.some(function (r) { return i >= r[0] && i <= r[1]; }); }
  function mulk(i) { return i >= Q.START[MULK - 1] && i < Q.START[MULK]; }
  function choose() {
    var l = list(); held.fill(0); (l.length ? l : EXAMPLE).forEach(function (j) { var r = Q.juzRange(j); held.fill(1, r[0], r[1] + 1); });
    plan = C.plan(l.length ? l : EXAMPLE); done = 0; closer = false; poses = {}; if (!l.length) held.fill(0);
    cells.forEach(function (c) { c.setAttribute('aria-pressed', known[+c.dataset.juz] ? 'true' : 'false'); });
    var many = l.length || EXAMPLE.length; out('know', l.length ? many + ' juz, ' + plan.pages + ' of 604 pages' : 'None yet'); el('[data-from]').textContent = l.length ? 'It’s from the juz you picked, and the rest is spread over the days after.' : 'An example with the last 3 juz.'; fill();
  }
  // What is planted: each surah was last revised on a different day, and today's part has waited longest.
  function plant() {
    w.set(0, { on: function (i) { return held[i]; }, at: function (i) { return chance(i) * 520; }, grow: function (i) { return S.growth(4 + chance(surahOf[i]) * 50); },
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
    plan.next.forEach(function (d, i) { el('[data-size' + (i + 2) + ']').textContent = d.pages + ' pages'; el('[data-passage' + (i + 2) + ']').textContent = d.name; }); out('passage', 'Today: ' + plan.today.name + ', ' + plan.today.pages + ' pages.'); mark();
  }
  function mark() { cycle.classList.toggle('is-done', !!done); el('[data-share]').textContent = (done ? Math.round(100 / plan.days) : 0) + '%'; var l = list().length || EXAMPLE.length; out('today', done ? 'Day 1 of ' + plan.days + ' done' : l + ' juz in ' + plan.days + ' days'); }
  el('[data-act="record"]').addEventListener('click', function () {
    if (done) return; done = S.clock(); mark(); say('Recorded. ' + plan.today.name + ' revised today.');
    var first = plan.today.ranges[0][0], wait = S.calm() ? 0 : wide ? 250 : 900, many = plan.today.ranges.reduce(function (s, r) { return s + r[1] - r[0] + 1; }, 0), at = 0;
    setTimeout(function () { if (name !== 'today') return; if (scrub) leave(); closer = true; poses = {}; device.classList.toggle('is-away', !wide); if (scrub) fly(); else w.look(near(1), 1500); if (!wide) w.wall(-999); }, wait);
    w.set(0, { fresh: function (i) { return today(i) ? 1 : S.fresh(chance(surahOf[i] + 9) * 20); }, at: function (i) { return today(i) && i >= first ? wait + 500 + 1100 * (at++ / many) : 0; } }); play(S.clock());
  });

  // ---------- The scenes: one swipe moves one screen, and each scene plays by itself once you arrive. p runs from 0 to 1 over its time. ----------
  var TIME = { hero: 2600, check: 2200, record: 2200, end: 5000 }, began = 0, came = false, times = 0, revised = 0, HOLD = 700, MONTH = 1500, DAYS = [3, 9, 20, 40, 75, 120], PHONE = { hero: 1, today: 1, check: 1 };
  function index(n) { return secs.findIndex(function (s) { return s.dataset.scene === n; }); }
  // Where a scene's garden goes: below its words, or beside them on a wide screen.
  function room(n) {
    if (wide) { var x = PHONE[n] ? device.offsetLeft + device.offsetWidth + 26 : Math.round(VW * 0.43); return { x: x, y: 84, w: VW - x - 26, h: VH - 112 }; }
    var y = under(index(n)) + 8; return { x: 12, y: y, w: VW - 24, h: VH - y - 70 };
  }
  function grown() { return S.growth(DAYS[Math.min(DAYS.length - 1, times)]); }
  function age(now) { return S.calm() ? (revised ? 0 : 30) : 30 * clamp((now - revised - HOLD) / MONTH); } // days since the last revision
  function days(n) { n = Math.floor(n); return n < 1 ? 'Revised today' : 'Revised ' + n + (n === 1 ? ' day ago' : ' days ago'); }
  function about(v, b, s) { var k = s / v.scale, x = b.x + b.w / 2, y = b.y + b.h / 2; return { scale: s, x: x - (x - v.x) * k, y: y - (y - v.y) * k }; }
  // The beds of today's part: near them at first, then right up to them.
  function near(close) { var b = room('today'), v = w.beds(plan.today.from, plan.today.to, b), most = wide ? 2.6 : 3.2; return about(v, b, Math.min(most, v.scale * 0.94) * (close ? 1 : 0.7)); }
  function crop(n) { var b = room(n), a = 58, many = 56; if (!held[Q.START[57]]) { many = 22; for (var k = 1, best = -1; k <= 92; k++) { var full = 0; for (var s = k; s < k + many; s++) if (held[Q.START[s] - 1] || held[Q.START[s - 1]]) full++; if (full > best) { best = full; a = k; } } } return w.beds(a, a + many, { x: b.x, y: b.y, w: b.w, h: b.h + 60 }, true); }
  function whole(n) { return w.beds(1, 114, room(n)); }
  var enter = {
    hero: function () { plant(); }, know: function () { plant(); }, today: function () { plant(); }, check: function () { if (!done) { done = S.clock(); setTimeout(mark, 450); } plant(); },
    record: function () { plant(); w.set(MULK, { count: 1, grow: grown(), fresh: 1, marks: true, now: scrub }); w.open(MULK, 0.62); },
    revise: function () { plant(); revised = S.calm() ? 0 : S.clock() - HOLD + (came ? 1300 : 0); /* the fading starts with the move; coming back from the whole garden, once the trees can be seen */ w.set(MULK, { count: 30, grow: grown(), fresh: 1, again: true, ms: 600 }); w.open(MULK, 0.62); },
    end: function () { plant(); w.set(MULK, { count: 30, grow: Math.max(0.6, grown()), fresh: 1 }); }
  };
  var view = {
    hero: function () { return crop('hero'); }, know: function () { return whole('know'); }, today: function () { return wide || done ? near(done) : crop('today'); }, check: function () { return wide ? near(true) : crop('today'); }, // on a phone the garden stays still behind the screens
   
    record: function (q) { var b = room('record'), tall = Math.min(b.h * 0.7, 330); return w.between(w.tree(MULK, 0, { x: b.x, y: b.y + (b.h - tall) / 2, w: b.w, h: tall }), w.bed(MULK, b), ease((q || 0) * 1.1)); },
    revise: function () { return w.bed(MULK, room('revise')); }, end: function () { return whole('end'); }
  };
  var scenes = {
    check: function (p) { device.classList.toggle('is-approved', p > 0.72); },
    record: function (p) { var q = clamp((p - 0.1) / 0.85), n = 1 + Math.round(29 * q); w.set(MULK, { count: n }); grownTo = q; if (!scrub) w.look(view.record(q)); out('record', 'Al\u2011Mulk: ' + n + ' of 30 ayahs'); },
    // In the app a tree's colour pales over about a month. Here that passes in a few seconds. Growth is never taken away.
    revise: function (p, now) { var a = age(now); w.set(MULK, { grow: grown(), fresh: S.fresh(a) }); out('revise', days(a)); el('[data-act="revise"]').classList.toggle('is-due', a >= 30); },
    // The rest of the Qur'an fills in through the night, then it is morning.
    end: function (p) { var q = clamp((p - 0.16) / 0.72), start = 0; function keep(i) { return held[i] || mulk(i); } for (var i = 0; i < Q.TOTAL; i++) if (keep(i)) start++; var n = Math.round(start + (Q.TOTAL - start) * Math.pow(q, 1.5)); w.crowd(n, keep); out('end', n.toLocaleString('en-GB') + ' of 6,236 ayahs'); tone(q < 1 ? 'night' : 'morning'); }
  };
  // On a phone each swipe is one slow flight through the garden. In Low Power Mode an iPhone lets a page draw only 30 times a second, but moves finished
  // pictures at full speed. So the garden is drawn where the flight starts and ends (and halfway, on a long one) and the browser moves those pictures.
  // The closest picture lies on top with soft edges, and shows once it is large enough. `flight` is the one under way.
  // The mist and the pattern are in those pictures too, so the first and last moments blend from and into the live garden. A short move has no zoom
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
  function pose(n) { if (n === 'hero' && risen) return raised(view.hero()); if (n === 'record') return view.record(grownTo); if (!poses[n]) poses[n] = n === 'today' ? (closer ? near(1) : crop('today')) : view[n](); return poses[n]; }
  function follow() { w.look(pose(name)); }
  function land() { if (!flight) return; flight.moves.forEach(function (m) { m.cancel(); }); clearTimeout(flight.end); flight = null; sky.classList.remove('is-flying'); }
  // Before anything in the garden changes: a picture of it as it is now, from wherever the last flight has got to.
  var left = null;
  function leave() {
    if (!sky) { sky = document.createElement('div'); sky.className = 'sky'; cv.parentNode.insertBefore(sky, cv); sky.appendChild(cv); for (var n = 0; n < 3; n++) { shots.push(document.createElement('canvas')); shots[n].className = 'shot-of'; shots[n].setAttribute('aria-hidden', 'true'); sky.appendChild(shots[n]); } veil = document.createElement('div'); veil.className = 'veil'; sky.appendChild(veil); }
    var from = pose(name), moving = !!flight; if (moving) { var p = Math.min(1, (performance.now() - flight.start) / flight.ms); from = w.between(flight.from, flight.to, flight.curve(p)); land(); }
    w.shot(from, shots[0]); left = { view: from, moving: moving, name: name };
  }
  function fly() {
    var from = left.view, moving = left.moving, to = pose(name), top = unders[cur];
    var far = Math.abs(Math.log(to.scale / from.scale)); if (far < 0.01 && Math.hypot(to.x - from.x, to.y - from.y) < 4) { w.look(to, 0); w.roof(top, true); return; }
    var bed = { record: 1, revise: 1 }, glide = 2100 + 350 * far; if (far < 0.6 || (bed[left.name] && bed[name])) { w.look(to, glide); w.roof(top); flight = { from: from, to: to, start: performance.now(), ms: glide, curve: ease, moves: [], end: setTimeout(land, glide + 30) }; return; }
    var list = [{ el: shots[0], view: from }], closing = to.scale > from.scale; if (far > 1.7) { list.push({ el: shots[1], view: w.between(from, to, 0.5) }); w.shot(list[1].view, shots[1]); } shots[1].style.display = far > 1.7 ? '' : 'none';
    w.look(to, 0); w.roof(top, true); w.shot(to, closing ? shots[2] : null); if (!closing) { var g = shots[2]; g.width = shots[0].width; g.height = shots[0].height; g.getContext('2d').drawImage(shots[0], 0, 0); }
    list.push({ el: closing ? shots[2] : cv, view: to }); list.sort(function (a, b) { return a.view.scale - b.view.scale; });
    list.push(closing ? { el: cv, view: to, show: function (t) { return ease((t - 0.7) / 0.3); } } : { el: shots[2], view: from, show: function (t) { return 1 - ease(t / 0.3); } });
    var ms = Math.min(3200, 2100 + 350 * far), curve = moving ? function (t) { return 1 - Math.pow(1 - t, 3); } : function (t) { return t * t * (6 - 8 * t + 3 * t * t); }, many = 36;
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
    var on = p < 1 || (name === 'revise' && !S.calm() && age(now) < 30) || (name === 'today' && !done && now - began < 6000); root.classList.toggle('is-ready', !on); return on;
  }
  el('[data-act="revise"]').addEventListener('click', function () { var now = S.clock(); if (age(now) >= 1) times++; revised = now; w.set(MULK, { grow: grown(), fresh: 1, again: true, ms: 600 }); play(now); say('Revised today'); });

  // ---------- Names: point at a bed, or hold a finger on it ----------
  var label = el('.bed-name'), shown = 0, hold = 0, press = null;
  function tell(x, y) {
    var b = staged && w.at(x, y); if (!b || (wide && PHONE[name] && x < device.offsetLeft + device.offsetWidth)) return hush(); if (b.surah !== shown) { shown = b.surah; label.firstChild.textContent = Q.NAMES[b.surah - 1]; label.lastChild.textContent = Q.ARABIC[b.surah - 1]; }
    label.classList.add('is-on'); var half = label.offsetWidth / 2 + 8, top = Math.max(b.y, wide ? 70 : under(cur)) - 8; label.style.transform = 'translate(' + Math.round(Math.max(half, Math.min(VW - half, b.x + b.w / 2))) + 'px,' + Math.round(top) + 'px) translate(-50%, -100%)';
  }
  function hush() { shown = 0; label.classList.remove('is-on'); }
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') { if (press && Math.hypot(e.clientX - press[0], e.clientY - press[1]) > 10) { clearTimeout(hold); press = null; hush(); } return; }
    var clear = !e.target.closest || !e.target.closest('a, button, .device, .words > *, .foot, .bar'); w.hand(e.clientX, e.clientY, clear); if (clear) tell(e.clientX, e.clientY); else hush();
  }, { passive: true });
  document.addEventListener('pointerleave', function () { w.hand(0, 0, false); hush(); });
  window.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' || (e.target.closest && e.target.closest('a, button'))) return; press = [e.clientX, e.clientY]; clearTimeout(hold); hold = setTimeout(function () { if (press) tell(press[0], press[1]); }, 280); }, { passive: true });
  ['pointerup', 'pointercancel'].forEach(function (k) { window.addEventListener(k, function (e) { if (e.pointerType === 'mouse') return; clearTimeout(hold); press = null; setTimeout(hush, 700); }); });

  // ---------- Scrolling ----------
  function low() { var b = el('.scene .hero-links'); return b.offsetTop + b.offsetHeight + (b.offsetParent === words[0] ? words[0].offsetTop : 0) + 24; } // the end of the first words, when the page is not staged
  function under(k) { return words[k].offsetTop + words[k].offsetHeight + 14; }
  function tone(t) { if (root.dataset.tone === t) return; root.dataset.tone = t; el('meta[name="theme-color"]').content = t === 'night' ? '#1A2036' : '#E0E5F0'; w.light(t); }
  // Beds stop at the words: above them on a phone, to their right on a wide screen.
  function edge(first) { if (!scrub) w.roof(wide ? 62 : under(cur), first); w.wall(!wide ? -999 : PHONE[name] ? device.offsetLeft + device.offsetWidth * 0.5 : VW * 0.42, first); if (wide) device.style.setProperty('--y', '0px'); else if (PHONE[name]) device.style.setProperty('--y', (name === 'hero' ? under(cur) : Math.max(under(index('today')), under(index('check')))) + 12 - 180 + 'px'); // 180 is its place in site.css: Safari colours the clock's strip from anything fixed at the very top
   }
  function go(k) {
    if (k === cur) return; var first = cur < 0, back = k < cur; came = back; if (scrub && !first) leave(); if (!first) { lifted = true; liftAt = risen = 0; } if (scrub) grownTo = back ? 1 : 0; if (closer) { closer = false; poses = {}; } device.classList.toggle('is-cut', !PHONE[name] || device.classList.contains('is-away')); cur = k; name = secs[k].dataset.scene; hush();
    words.forEach(function (d, i) { d.classList.toggle('is-on', i === k); d.classList.toggle('is-past', i < k); d.style.opacity = d.style.transform = ''; d.inert = i !== k; });
    device.dataset.show = name; device.classList.remove('is-away'); cycle.inert = name !== 'today'; tone('night'); w.open(0); edge(first);
    if (name === 'today' && done && !wide) { done = 0; mark(); }
    began = S.clock(); if (scrub && !first) began += name === 'record' ? (back ? -TIME.record : 2600) : 1700; /* a scene plays once the garden is nearly there */ enter[name](); if (scrub) { if (first) { w.look(pose(name), 0); w.roof(unders[cur], true); } else fly(); } else w.look(view[name](), first ? 0 : name === 'record' || !wide ? 1050 : 1500);
    play(began); document.dispatchEvent(new Event('scene'));
  }
  // The words follow the finger and fade towards the halfway point, where the next words take over.
  function scroll() {
    if (!staged) return; var y = window.scrollY, k = 0; root.classList.toggle('is-below', y > tops[secs.length - 1] + 2);
    if (scrub) { go(Math.max(0, Math.min(secs.length - 1, Math.round(y / VH)))); return; }
    while (k < secs.length - 1 && y + VH * 0.5 >= tops[k + 1]) k++;
    go(k);  var off = k === secs.length - 1 ? Math.min(0, y - tops[k]) : y - tops[k], d = words[k].style; d.opacity = clamp(1.05 - Math.abs(off) / (VH * 0.3)).toFixed(3); d.transform = S.calm() || !off ? '' : 'translateY(' + (-off * 0.12).toFixed(1) + 'px)';
  }
  w.ontick = function (now) { play(now); lift(now); if (scrub && cur >= 0) follow(); };
  // On a phone one swipe is one scene, and the next waits until this one has had time to arrive. Left to itself, an iPhone scrolls on to the next
  // screen in half a second and every movement is cut short. A swipe made while waiting is kept, so it is never lost.
  var finger = null, ready = 0, asked = 0, later = 0, below = false;
  function slide(y) { var a = window.scrollY, t = performance.now(); (function step() { var p = clamp((performance.now() - t) / 450); window.scrollTo(0, a + (y - a) * ease(p)); if (p < 1) requestAnimationFrame(step); })(); }
  function turn(by) {
    var wait = ready - performance.now(); if (wait > 0) { asked = by; clearTimeout(later); later = setTimeout(function () { if (scrub && asked) { var b = asked; asked = 0; turn(b); } }, wait); return; }
    asked = 0; var last = secs.length - 1, k = cur + by; below = window.scrollY > tops[last] + 2; if (k < 0) return;
    if (k > last || (below && by < 0)) { below = by > 0; slide(below ? document.documentElement.scrollHeight - window.innerHeight : tops[last]); return; } // the links under the last scene
    go(k); window.scrollTo(0, tops[k]); ready = performance.now() + (flight ? flight.ms * 0.85 : 1500);
  }
  window.addEventListener('touchstart', function (e) { finger = scrub && e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
  window.addEventListener('touchmove', function (e) {
    if (!scrub || e.touches.length !== 1) { finger = null; return; } if (e.cancelable) e.preventDefault(); if (!finger || (drag && drag.moved)) return;
    var x = e.touches[0].clientX - finger[0], y = e.touches[0].clientY - finger[1]; if (Math.abs(y) < 24 || Math.abs(y) < Math.abs(x) * 1.2) return; finger = null; drag = null; turn(y < 0 ? 1 : -1);
  }, { passive: false });
  function to(k) { window.scrollTo({ top: tops[k], behavior: S.calm() ? 'auto' : 'smooth' }); }
  // A mouse wheel or trackpad also moves one screen at a time; the last screen scrolls on to the footer as usual.
  var moved = 0, wheelAt = 0, wheelBy = 0;
  window.addEventListener('wheel', function (e) {
    if (!staged || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY) return; var last = secs.length - 1, down = e.deltaY > 0;
    if (window.scrollY > tops[last] + 2 || (cur === last && down && window.scrollY >= tops[last] - 2 && performance.now() - moved > 700)) return;
    e.preventDefault(); var now = performance.now(), size = Math.abs(e.deltaY), fresh = now - wheelAt > 140 || size > wheelBy * 1.6 + 8; wheelAt = now; wheelBy = size;
    if (now - moved < 700 || !fresh) return; var k = Math.max(0, Math.min(last, cur + (down ? 1 : -1))); if (k !== cur) { moved = now; to(k); }
  }, { passive: false });
  // So does the arrow at the foot of the screen; from the last scene it goes to the links.
  el('.on').addEventListener('click', function () { if (scrub) turn(1); else if (cur < secs.length - 1) to(cur + 1); else window.scrollTo({ top: document.documentElement.scrollHeight, behavior: S.calm() ? 'auto' : 'smooth' }); });
  // The arrow and page keys do the same, except where they already have a job.
  window.addEventListener('keydown', function (e) {
    if (!staged || e.altKey || e.ctrlKey || e.metaKey) return; var j = e.target.closest && e.target.closest('[data-juz]'), step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 10, ArrowUp: -10 }[e.key];
    if (j && step) { var c = cells[+j.dataset.juz - 1 + step]; if (c) { e.preventDefault(); c.focus(); } return; }
    var by = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key]; if (!by || (cur === secs.length - 1 && by > 0) || window.scrollY > tops[secs.length - 1] + 2) return; var k = Math.max(0, cur + by); if (k !== cur) { e.preventDefault(); to(k); }
  });
  function measure() {
    land();    root.classList.add('is-staged'); VH = el('#svh').offsetHeight; VW = cv.clientWidth; wide = VW >= 820 && VW > VH * 1.15; root.classList.toggle('is-wide-view', wide);
    staged = VH >= 480 && words.every(function (d) { return wide ? d.offsetHeight < VH - 130 : d.offsetTop + d.offsetHeight < VH * 0.62; }); // beside the garden the words are centred, so only their height counts
   
    root.classList.toggle('is-staged', staged); if (!staged) root.classList.remove('is-wide-view'); tops = secs.map(function (s) { return s.offsetTop; });
    // One size of garden for both full views, between the room each leaves.
    w.resize(function (W, H) { if (staged && wide) return room('know'); if (staged) { var a = room('know'), b = room('end'); return { x: a.x, y: (a.y + b.y) / 2, w: a.w, h: (a.h + b.h) / 2 }; } var y = low(); return { x: 12, y: y, w: W - 24, h: Math.max(120, H - y - 14) }; });
    if (!staged) { scrub = false; root.classList.remove('is-scrub'); cur = -1; name = ''; cycle.inert = true; root.dataset.tone = 'night'; w.light('night'); w.open(0); w.wall(-999, true); w.roof(low(), true); plant(); w.crowd(Q.TOTAL, function (i) { return held[i]; }); w.look(w.whole(), 0); words.forEach(function (d) { d.style.opacity = d.style.transform = ''; d.inert = false; }); return; }
    scrub = !wide && !S.calm(); root.classList.toggle('is-scrub', scrub); poses = {}; unders = words.map(function (_, i) { return under(i); });
    if (cur >= 0) { edge(false); if (scrub) { land(); w.look(pose(name), 0); w.roof(unders[cur], true); } else if (name !== 'record') w.look(view[name](), 0); } scroll();
  }
  secs.forEach(function (s, i) { s.addEventListener('focusin', function () { if (staged && i !== cur) { window.scrollTo(0, tops[i]); scroll(); } }); });
  var lastW = 0, lastH = 0; window.addEventListener('resize', function () { var W = window.innerWidth, h = el('#svh').offsetHeight; if (W === lastW && h === lastH) return; lastW = W; lastH = h; measure(); });
  setTimeout(function () { w.ready([0, 1]); }, 1200);
  choose(); window.addEventListener('scroll', scroll, { passive: true }); measure(); requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('is-live'); }); }); lastW = window.innerWidth; lastH = el('#svh').offsetHeight;
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  if (new URLSearchParams(location.search).has('debug')) window.__home = { w: w, step: w.step, at: function (i) { window.scrollTo({ top: tops[i], behavior: 'instant' }); scroll(); }, state: function () { var s = w.state(); s.name = name; s.staged = staged; s.wide = wide; return s; } };
})();
