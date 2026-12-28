// The phone on How it works: a small working copy of the app. What is recorded in it changes Today, the cycle, Progress and the garden, by the app's own sums (cycle.js), and is gone when the page is.
(function () {
  'use strict';
  var phone = document.querySelector('.is-tour .phone'), Q = window.SururQuran, C = window.SururCycle, A = window.SururApp, S = window.SururGarden, root = document.documentElement; if (!phone || !C) return;
  var N = Q.TOTAL, shots = {}, calm = matchMedia('(prefers-reduced-motion: reduce)');
  [].forEach.call(phone.querySelectorAll('[data-shot]'), function (e) { shots[e.dataset.shot] = e; });
  function f(shot, name) { return shots[shot].querySelector('[data-f="' + name + '"]'); }
  function put(shot, name, text) { [].forEach.call(shots[shot].querySelectorAll('[data-f="' + name + '"]'), function (e) { e.textContent = text; }); }
  var ON = phone.querySelectorAll('.is-big .i')[1].outerHTML;

  // ---------- What is known, and what has been revised ----------
  function r(a, i, b, j) { return [Q.START[a - 1] + i - 1, Q.START[b - 1] + j - 1]; }
  var known = new Uint8Array(N), done = new Uint8Array(N), early = new Uint8Array(N), T = A && A.trees;
  function fill(set, list) { list.forEach(function (x) { for (var i = x[0]; i <= x[1]; i++) set[i] = 1; }); }
  function ranges(test) { var out = [], l = null; for (var i = 0; i < N; i++) if (test(i)) { if (l) l[1] = i; else out.push(l = [i, i]); } else l = null; return out; }
  function within(list, test) { var on = new Uint8Array(N); fill(on, list); return ranges(function (i) { return on[i] && test(i); }); }
  function left(list) { return within(list, function (i) { return !done[i]; }); }
  function count(list) { return list.reduce(function (n, x) { return n + x[1] - x[0] + 1; }, 0); }
  function ayahs(n) { return n.toLocaleString('en-GB') + (n === 1 ? ' ayah' : ' ayahs'); }
  function place(i) { var s = 0; while (Q.START[s + 1] <= i) s++; return [s + 1, i - Q.START[s] + 1]; }
  function sum(list) { return list.length ? C.pages(list) : '0'; }
  fill(known, [r(1, 1, 1, 7), r(18, 1, 18, 49), r(36, 1, 36, 41), r(58, 1, 114, 6)]); fill(done, [r(58, 1, 58, 22)]);
  var RECENT = [r(18, 22, 18, 49), r(36, 1, 36, 24)], OLDER = [r(18, 1, 18, 13), r(59, 3, 60, 4)], DAY1 = [r(1, 1, 1, 7), r(58, 1, 59, 2)], moved = '', extra = [], start = count(ranges(function (i) { return known[i]; })), fresh = 0;
  var last = { memorised: [r(36, 25, 36, 41)], revision: [r(58, 1, 58, 22)], recitation: [r(18, 50, 18, 110)] }, stopped = { memorised: r(36, 42, 36, 42)[0], recitation: r(19, 1, 19, 1)[0] };
  function tree(i) { return T.tree(i, done[i]); }
  function open() { return moved ? [] : left(DAY1); }
  function older() { return C.join(left(OLDER.concat(extra))); }

  function drawToday() {
    var parts = { new: [], recent: left(RECENT), weak: [], older: older() }, next = parts.recent.length ? 'recent' : parts.older.length ? 'older' : '';
    [].forEach.call(shots.today.querySelectorAll('.part'), function (e) {
      var id = e.dataset.part, l = parts[id]; e.className = 'part ' + (!l.length ? 'is-done' : id === next ? 'is-open' : 'is-later');
      if (id === 'recent' || id === 'older') { e.querySelector('.what').textContent = C.name(l.length ? l : id === 'recent' ? RECENT : OLDER, 2); if (l.length) e.querySelector('.det .cap').textContent = C.pages(l) + ' pages \u00b7 from page ' + C.from(l[0]) + (id === 'older' ? ' \u00b7 day 2 of 14' : ''); }
    });
    shots.today.querySelector('.under').hidden = !open().length;
    if (T) T.stand(shots.today.querySelector('[data-trees]'), T.across(RECENT.concat([r(58, 1, 58, 22)], OLDER, extra), 13).map(tree));
  }
  function drawCycle() {
    var today = older(), day1 = open(), was = count(DAY1), had = f('cycle', 'now').classList.contains('is-done');
    f('cycle', 'now').classList.toggle('is-done', !today.length); put('cycle', 'size', today.length ? C.pages(today) + ' pages' : ''); put('cycle', 'name', C.name(today)); f('cycle', 'name').hidden = !today.length;
    f('cycle', 'open').hidden = !day1.length; shots.cycle.querySelector('[data-seg-open]').style.display = day1.length ? '' : 'none';
    var d1 = !left(DAY1).length, d2 = !left(OLDER).length; [d1, d2].forEach(function (on, i) { shots.cycle.querySelector('[data-seg-day="' + (i + 1) + '"]').style.opacity = on ? 1 : 0; });
    // A day is a fourteenth of the ring. Al-Mujaadila had already covered most of day 1.
    var share = 26 + (d1 ? 100 / 14 * 0.18 : 0) + 100 / 14 * (1 - count(left(OLDER)) / count(OLDER)); put('cycle', 'share', Math.round(share) + '%');
  }
  function spine(el, just) {
    el.textContent = ''; var run = document.createElement('span'); run.className = 'run'; ranges(function (i) { return known[i]; }).forEach(function (x) { bit(run, x); }); el.appendChild(run); (just || []).forEach(function (x) { bit(el, x).className = 'just'; });
    function bit(to, x) { var i = document.createElement('i'); i.style.left = x[0] / N * 100 + '%'; i.style.width = Math.max(0.5, (x[1] - x[0] + 1) / N * 100) + '%'; to.appendChild(i); return i; }
  }
  function drawProgress() {
    var s = shots.progress, all = ranges(function (i) { return known[i]; }), whole = []; for (var j = 1; j <= 30; j++) { var z = Q.juzRange(j), n = 0; for (var i = z[0]; i <= z[1]; i++) n += known[i]; if (n === z[1] - z[0] + 1) whole.push(j); }
    var fig = s.querySelector('.fig'), lines = s.querySelectorAll('.is-sum > p'), tiles = s.querySelectorAll('.tiles > div'), now = left(RECENT.concat(OLDER, extra, open())), day = open().length;
    fig.dataset.count = parseFloat(C.pages(all).replace(/,/g, '')); fig.textContent = C.pages(all); lines[2].textContent = Math.round(count(all) / N * 100) + '% of the Qur’an, ' + whole.length + ' whole juz'; spine(s.querySelector('.spine')); if (T) { var ends = T.along(all); T.stand(s.querySelector('[data-trees]'), ends.map(function (x) { return tree(x[0]); }), { at: ends.map(function (x) { return x[1]; }) }); }
    if (T) T.picture(s.querySelector('[data-still]'), function (i) { return known[i]; }, tree);
    tiles[0].querySelector('b').textContent = sum(now); tiles[0].querySelector('small').textContent = day ? 'pages, 1 open day included' : 'pages';
    tiles[1].querySelector('b').textContent = (8.6 + fresh).toFixed(1); tiles[3].querySelector('b').textContent = whole.length;
    [].forEach.call(tiles[3].querySelectorAll('.cells i'), function (c, k) { c.className = whole.indexOf(k + 1) >= 0 ? 'is-on' : ''; });
  }

  // ---------- Going from page to page ----------
  var MAIN = { today: 'Today', progress: 'Progress', people: 'People', you: 'You' }, FLOW = { type: 1, place: 1, ayahs: 1, confirm: 1, saved: 1 }, PANE = { type: 'record', place: 'record', ayahs: 'record', confirm: 'record', saved: 'record', person: 'people', class: 'class', check: 'class', week: 'class', invite: 'class', report: 'class', notes: 'class', visit: 'people', appearance: 'you', known: 'you', added: 'you' };
  var ROUTE = { record: ['today', 'type'], cycle: ['today', 'cycle'], class: ['people', 'class'], invite: ['people', 'class', 'invite'], check: ['people', 'class', 'check'], week: ['people', 'class', 'week'], report: ['people', 'class', 'report'] };
  var trail = (ROUTE[phone.dataset.start] || ['today']).slice(), now = trail[trail.length - 1], rec = null, leaving = 0;
  function under() { for (var i = trail.length - 1; i >= 0; i--) if (!FLOW[trail[i]]) return trail[i]; return 'today'; }
  function label(before) { return MAIN[before] || (before === 'garden' ? 'Garden' : 'Back'); }
  function show(back) {
    var to = trail[trail.length - 1], was = shots[now], pane = PANE[to] || to, before = trail[trail.length - 2]; if (DRAW[to]) DRAW[to]();
    if (before) put(to, 'back', label(before)); var x = f(to, 'close'); if (x) x.style.visibility = FLOW[before] ? '' : 'hidden';
    phone.classList.toggle('is-back', !!back); clearTimeout(leaving);
    if (to !== now) { [].forEach.call(phone.querySelectorAll('.is-was'), function (e) { e.classList.remove('is-was'); }); was.classList.add('is-was'); leaving = setTimeout(function () { was.classList.remove('is-was'); }, 380); void shots[to].offsetWidth; if (!back) { var roll = shots[to].querySelector('.rolls'); if (roll) roll.scrollTop = 0; } }
    for (var k in shots) { shots[k].classList.toggle('is-on', k === to); shots[k].inert = k !== to; } now = to; if (AFTER[to]) AFTER[to](); if (T) T.go();
    [].forEach.call(document.querySelectorAll('.panes'), function (e) { var p = e.querySelector('[data-pane="' + to + '"]') ? to : pane; if (e.dataset.show !== p) e.dataset.show = p; }); // a page may have words for one screen, or for all of its kind
    [].forEach.call(document.querySelectorAll('[data-seg="tour"] button'), function (b) { b.setAttribute('aria-pressed', b.dataset.v === (b.parentNode.querySelector('[data-v="' + to + '"]') ? to : pane)); });
  }
  function push(to) { trail.push(to); show(); }
  function back() { if (trail.length > 1) trail.pop(); show(true); }
  function home(to) { trail = [to]; show(); }
  function leave() { while (trail.length > 1 && FLOW[trail[trail.length - 1]]) trail.pop(); if (FLOW[trail[0]]) trail = ['today']; show(true); }

  // ---------- Recording ----------
  var WORDS = { memorised: ['Memorised', 'What did you memorise?', 'Record memorisation', 'Memorised', 'Save memorisation', 'Memorisation recorded'], revision: ['Revision', 'What did you revise?', 'Record revision', 'Revised', 'Save revision', 'Revision recorded'], recitation: ['Recitation', 'What did you recite?', 'Record recitation', 'Recited', 'Save recitation', 'Recitation recorded'] };
  function record(kind, list) { rec = { kind: kind, list: list || [], was: '', find: '', page: 0 }; }
  function passage(list) { rec.list = list; rec.was = ''; var at = trail.indexOf('confirm'); trail = at >= 0 ? trail.slice(0, at + 1) : trail.concat('confirm'); show(at >= 0); }
  function pick(z, from, fixed) { rec.zone = z; rec.at = from === undefined ? [z.a, z.a] : from; rec.end = fixed ? 1 : 0; rec.fixed = !!fixed; if (rec.host) { drawPages(); top(); } else push('ayahs'); }
  function surah(n) { return { kind: 'surah', number: n, a: Q.START[n - 1], b: Q.START[n] - 1 }; }
  function button(cls, text, act, say) { var b = document.createElement('button'); b.type = 'button'; b.className = cls; b.dataset.do = act; b.innerHTML = text; if (say) b.setAttribute('aria-label', say); return b; }
  function around(x) { var p = place(x[0]); if (place(x[1])[0] === p[0]) return surah(p[0]); for (var j = 1; j <= 30; j++) { var z = Q.juzRange(j); if (x[0] >= z[0] && x[1] <= z[1]) return { kind: 'juz', number: j, a: z[0], b: z[1] }; } return null; }

  function drawPlace() {
    var w = WORDS[rec.kind], tips = f('place', 'tips'), list = []; put('place', 'ask', w[1]); put('place', 'kind', w[0]); tips.textContent = '';
    if (rec.kind !== 'revision') { var p = place(stopped[rec.kind]); list.push(['Continue from ' + Q.NAMES[p[0] - 1] + ' ' + p[1], 'Where your ' + (rec.kind === 'memorised' ? 'memorisation' : 'recitation') + ' stopped', 'go-on']); } else list.push([C.name(last.memorised), 'What you memorised last', 'last:memorised']);
    list.push([C.name(last[rec.kind]), 'Same as last time', 'last:' + rec.kind]); if (list[0][0] === list[1][0]) list.pop();
    list.forEach(function (t) { tips.appendChild(button('', '<b>' + t[0] + '</b><small>' + t[1] + '</small>' + ON, t[2])); }); drawFound();
  }
  function letter(n) { return n.replace(/^(?:al|an|ar|as|at|az|ad|ash|ath|adh)[-\s]+/i, '').match(/[A-Za-z]/)[0].toUpperCase(); }
  function host(shot) { return rec && rec.host || shot; } // where the pickers stand: recording has pages of its own, Existing memorisation has them on the page
  function drawFound() {
    var box = f(host('place'), 'found'); box.textContent = ''; [].forEach.call(f(host('place'), 'kinds').children, function (e) { var on = e.dataset.do === 'find:' + rec.find; e.classList.toggle('is-now', on); e.querySelector('button').setAttribute('aria-pressed', on); });
    if (rec.find === 'juz') { var g = document.createElement('div'); g.className = 'grid-a many'; for (var j = 1; j <= 30; j++) g.appendChild(button('', j, 'juz:' + j, 'Juz ' + j)); box.appendChild(g); }
    if (rec.find === 'surah') {
      var ls = document.createElement('div'), rows = document.createElement('div'), seen = {}; ls.className = 'jumps many'; rows.className = 'rows many';
      ls.appendChild(button(rec.letter ? '' : 'is-now', 'All', 'letter:')); Q.NAMES.map(letter).sort().forEach(function (l) { if (!seen[l]) { seen[l] = 1; ls.appendChild(button(rec.letter === l ? 'is-now' : '', l, 'letter:' + l)); } });
      Q.NAMES.forEach(function (n, i) { if (!rec.letter || letter(n) === rec.letter) rows.appendChild(button('', '<small>' + (i + 1) + '</small><span><b>' + n + '</b><small>' + Q.AYAHS[i] + ' ayahs</small></span><span lang="ar" dir="rtl">' + Q.ARABIC[i] + '</span>', 'surah:' + (i + 1))); });
      box.appendChild(ls); box.appendChild(rows);
    }
    if (rec.find === 'page') {
      rec.page = rec.page || (rec.host ? 1 : C.from([stopped[rec.kind] || last.memorised[0][0]])); var p = rec.page, row = document.createElement('div'), jump = document.createElement('div'), strip = document.createElement('div'); row.className = 'pager'; jump.className = 'jumps many'; strip.className = 'pages-a many';
      [-10, -1].forEach(function (b) { row.appendChild(button('', '\u2212' + -b, 'by:' + b, -b + ' pages back')); }); var m = document.createElement('p'); m.innerHTML = '<b>' + p + '</b><small>of 604</small>'; row.appendChild(m); [1, 10].forEach(function (b) { row.appendChild(button('', '+' + b, 'by:' + b, b + ' pages on')); });
      [1, 50, 100, 150, 200, 250, 300, 350, 400, 450, 500, 550, 600].forEach(function (n) { jump.appendChild(button('', n, 'page:' + n, 'Page ' + n)); });
      for (var k = Math.max(1, p - 12); k <= Math.min(604, p + 12); k++) strip.appendChild(button(k === p ? 'is-now' : '', k, 'page:' + k, 'Page ' + k));
      box.appendChild(row); box.appendChild(jump); box.appendChild(strip); box.appendChild(button('btn is-deep', 'Choose ayahs on page ' + p, 'paged')); centre(strip);
    }
  }
  function centre(strip) { var on = strip.querySelector('.is-now, .is-end.is-focus'); if (on) strip.scrollLeft = on.offsetLeft - (strip.clientWidth - on.offsetWidth) / 2; }

  function drawAyahs(quick) {
    var z = rec.zone, a = rec.at, whole = a[0] === z.a && a[1] === z.b, many = place(z.a)[0] !== place(z.b)[0], on = host('ayahs'), strip = f(on, 'strip');
    if (!rec.host) { put('ayahs', 'ask', WORDS[rec.kind][1]); f('ayahs', 'going').hidden = !rec.fixed; } put(on, 'which', z.kind === 'surah' ? 'Which ayahs?' : 'Which ayahs ' + (z.kind === 'juz' ? 'of Juz ' : 'on page ') + z.number + '?');
    ['A', 'B'].forEach(function (id, k) { var e = f(on, id), p = place(a[k]), fixed = rec.fixed && !k; e.className = rec.end === k ? 'is-on' : ''; e.innerHTML = '<small><b>' + (k ? 'To' : fixed ? 'From \u00b7 where you stopped' : 'From') + '</b></small><strong>' + p[0] + ':' + p[1] + '</strong><small>' + Q.NAMES[p[0] - 1] + '</small>'; if (!fixed) { var s = document.createElement('span'); s.className = 'steps-a'; [-10, -1, 1, 10].forEach(function (b) { s.appendChild(button('', (b < 0 ? '\u2212' + -b : '+' + b), 'nudge:' + k + ',' + b, (k ? 'Last' : 'First') + ' ayah, ' + Math.abs(b) + (b < 0 ? ' back' : ' on'))); }); e.appendChild(s); if (rec.end !== k) lay(e); } });
    if (!quick || +strip.dataset.a !== z.a || +strip.dataset.b !== z.b) {
      strip.textContent = ''; strip.dataset.a = z.a; strip.dataset.b = z.b; for (var i = z.a; i <= z.b; i++) { var p = place(i), b = button('', (many && (p[1] === 1 || i === z.a) ? '<small>' + Q.NAMES[p[0] - 1] + '</small>' : '') + p[1], 'ayah:' + i, Q.NAMES[p[0] - 1] + ' ayah ' + p[1]); strip.appendChild(b); } strip.classList.toggle('is-named', many);
      var marks = f(on, 'marks'), n = z.b - z.a + 1, step = n <= 80 ? 10 : n <= 200 ? 25 : 50, at = [z.a]; marks.textContent = ''; marks.hidden = n <= 20; if (n > 20) { for (var k = step; k < n; k += step) at.push(z.a + k - 1); at.forEach(function (i) { var p = place(i); marks.appendChild(button('', many ? p[0] + ':' + p[1] : p[1], 'jump:' + i, 'Go to ' + Q.NAMES[p[0] - 1] + ' ayah ' + p[1])); }); }
    }
    [].forEach.call(strip.children, function (b, k) { var i = z.a + k, within = i >= a[0] && i <= a[1], end = i === a[0] || i === a[1]; b.className = (within ? 'is-in' : '') + (end ? ' is-end' : '') + (i === a[rec.end] ? ' is-focus' : ''); });
    f(on, 'sum').innerHTML = '<b>' + C.name([a]) + '</b><small>' + ayahs(a[1] - a[0] + 1) + ' \u00b7 ' + C.place(a) + '</small>';
    var w = f(on, 'whole'); w.hidden = rec.fixed; w.classList.toggle('is-on', whole); w.querySelector('span').textContent = 'Whole ' + z.kind; w.querySelector('button').setAttribute('aria-pressed', whole);
    if (rec.host) return; var use = f('ayahs', 'use'); use.firstChild.nodeValue = rec.fixed ? 'Use this passage' : 'Use these ayahs'; put('ayahs', 'undo', rec.fixed ? 'Back to suggestions' : trail[trail.length - 2] === 'confirm' ? 'Back' : 'Choose another place');
  }
  function drawConfirm() {
    var w = WORDS[rec.kind], gap = rec.kind === 'revision' && within(rec.list, function (i) { return !known[i]; }).length; put('confirm', 'title', w[2]); put('confirm', 'noun', w[3]); put('confirm', 'name', C.name(rec.list)); put('confirm', 'count', ayahs(count(rec.list)));
    f('confirm', 'narrow').style.display = rec.list.length === 1 && around(rec.list[0]) ? '' : 'none'; f('confirm', 'warn').hidden = !gap; f('confirm', 'how').hidden = rec.kind !== 'revision'; put('confirm', 'was', rec.was === 'weak' ? 'Comes back on Today in a few days.' : 'Optional');
    [].forEach.call(shots.confirm.querySelectorAll('.pair > span'), function (e) { var on = e.dataset.do === 'was:' + rec.was; e.classList.toggle('is-on', on); e.querySelector('button').setAttribute('aria-pressed', on); }); f('confirm', 'save').firstChild.nodeValue = w[4];
  }
  function save() {
    if (!f('confirm', 'warn').hidden) return flash('[data-do="mark"]'); var n = count(rec.list), change = new Uint8Array(N), grown = null; within(rec.list, function (i) { if (rec.kind === 'memorised' && !known[i]) change[i] = 2; else if (rec.kind === 'revision' && !done[i]) change[i] = 1; return false; });
    if (rec.kind === 'memorised') { fresh += parseFloat(C.pages(within(rec.list, function (i) { return !known[i]; })) || 0) || 0; fill(known, rec.list); stopped.memorised = Math.min(N - 1, rec.list[rec.list.length - 1][1] + 1); }
    if (rec.kind === 'recitation') stopped.recitation = (rec.list[rec.list.length - 1][1] + 1) % N; if (rec.kind === 'revision') fill(done, rec.list); last[rec.kind] = rec.list; rec.saved = true;
    put('saved', 'recorded', WORDS[rec.kind][5]); put('saved', 'arabic', Q.ARABIC[place(rec.list[0][0])[0] - 1]); put('saved', 'name', C.name(rec.list)); put('saved', 'figure', n.toLocaleString('en-GB')); put('saved', 'unit', n === 1 ? 'ayah' : 'ayahs'); f('saved', 'figure').dataset.count = n; f('saved', 'added').hidden = rec.kind !== 'memorised'; spine(f('saved', 'spine'), rec.list); for (var c = 0; c < N && !change[c]; c++); f('saved', 'grew').hidden = !T || c === N; if (T && c < N) grown = grew(place(c)[0], change);
    while (trail.length > 1 && FLOW[trail[trail.length - 1]]) trail.pop(); var to = label(under()); f('saved', 'leave').textContent = to === 'Back' ? 'Done' : 'Back to ' + to; push('saved'); if (grown) grown();
    var e = shots.saved.firstElementChild; e.classList.remove('play'); void e.offsetWidth; e.classList.add('play'); up(f('saved', 'figure'), n);
  }
  function up(el, to) { if (calm.matches) return; var t0 = performance.now(); (function tick() { var p = Math.min(1, (performance.now() - t0) / 800); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))).toLocaleString('en-GB'); if (p < 1) requestAnimationFrame(tick); })(); }

  // ---------- The garden ----------
  var MULK = 67, bed = 0, plot = null, zone = -1, MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function all(n, set) { for (var i = Q.START[n - 1]; i < Q.START[n]; i++) if (known[i] && !set[i]) return false; return true; }
  function some(n, set) { for (var i = Q.START[n - 1]; i < Q.START[n]; i++) if (set[i]) return true; return false; }
  function mulk() { return !all(MULK, done); }
  // One garden, seen near or whole. In the whole of it a tap on a part goes closer, and a tap there opens a surah.
  function sight(ms) { var w = plot.garden, em = plot.em, W = w.cv.offsetWidth; phone.classList.toggle('is-whole', w.way() > 0.5); [].forEach.call(phone.querySelectorAll('[data-do="way"] button'), function (b) { b.setAttribute('aria-label', w.way() > 0.5 ? 'Memorised surahs' : 'Whole Qur\u2019an'); }); w.look(zone < 0 ? w.whole() : w.part(zone, { x: em * 0.75, y: em * 4.75, w: W - em * 1.5, h: plot.H - em * 9.75 }), ms); }
  function whole() { return plot && plot.garden.way && plot.garden.way() > 0.5; }
  function openGarden() { zone = -1;
    var beds = []; for (var n = 1; n <= 114; n++) if (some(n, known)) beds.push(n); var was = plot && plot.garden.shown; plot = A && A.plot('garden', beds); if (!plot) return; var w = plot.garden, late = w.shown || was; w.list = beds; w.shown = {};
    beds.forEach(function (n) { var base = S.fresh(w.ago[n] || 30), at = Q.START[n - 1]; if (some(n, done)) { w.shown[n] = 1; w.set(n, { fresh: function (i) { return done[at + i] ? (late && !late[n] ? base : 1) : base; }, now: true }); if (late && !late[n]) w.set(n, { fresh: function (i) { return done[at + i] ? 1 : base; }, grow: S.growth(45), again: true, wait: 700, ms: 500 }); } if (!w.ago[n]) w.set(n, { grow: function (i) { return S.growth(early[at + i] ? 7 : 1); }, fresh: function (i) { return done[at + i] ? 1 : base; }, now: true }); w.set(n, { on: function (i) { return known[at + i]; }, now: true }); });
    w.due(mulk() ? [MULK] : []); if (bed) openBed(bed, 0); else shut(0);
  }
  function openBed(n, ms) {
    bed = n; var w = plot.garden, em = plot.em, W = w.cv.offsetWidth, list = within([[Q.START[n - 1], Q.START[n] - 1]], function (i) { return known[i]; }), k = count(list), day = new Date(Date.now() - w.ago[n] * 864e5), left = Q.AYAHS[n - 1];
    w.look(w.bed(n, { x: em * 0.4, y: em * 5, w: W - em * 0.8, h: plot.H - em * 17 }), ms); w.open(n, 0.55); shots.garden.firstElementChild.classList.add('is-carded');
    put('garden', 'bed', Q.NAMES[n - 1]); put('garden', 'arabic', Q.ARABIC[n - 1]); f('garden', 'known').innerHTML = (k === left ? ayahs(k) : k + ' of ' + left + ' ayahs') + (n === MULK && mulk() ? '  \u00b7  <b>Due</b>' : ''); put('garden', 'ago', some(n, done) ? 'Revised today' : w.ago[n] ? 'Revised ' + day.getDate() + ' ' + MONTHS[day.getMonth()] : 'No revision recorded');
  }
  function shut(ms) { bed = 0; plot.garden.open(0); sight(ms); shots.garden.firstElementChild.classList.remove('is-carded'); }

  var DRAW = { today: drawToday, cycle: drawCycle, progress: drawProgress, place: drawPlace, ayahs: function () { drawAyahs(); }, confirm: drawConfirm, known: drawKnown, you: drawYou, people: drawWaiting, class: drawWaiting, check: drawWaiting, week: drawWeek, invite: function () { put('invite', 'until', shortly(30)); }, report: drawReport, notes: drawWaiting };
  // ---------- The class: what waits to be checked, and the week it goes into ----------
  var waits = { aisha: [2, 1], ibrahim: [1] }, agreed = {}, DAY = (new Date().getDay() + 6) % 7;
  function records(n) { return n + (n === 1 ? ' record' : ' records') + ' to check'; }
  function drawWaiting() {
    var n = 0, day = new Date(); for (var w in waits) { n += waits[w].length; put('class', w, waits[w].length ? records(waits[w].length) : 'Nothing to check'); shots.check.querySelector('[data-who="' + w + '"]').hidden = !waits[w].length; }
    ['people', 'class'].forEach(function (p) { f(p, 'needs').hidden = !n; if (n) put(p, 'waiting', records(n)); }); f('check', 'none').hidden = n > 0; f('check', 'all').hidden = waits.aisha.length < 2;
    [].forEach.call(shots.check.querySelectorAll('[data-rec]'), function (e) { var v = e.dataset.rec.split(':'); e.hidden = waits[v[0]].indexOf(+v[1]) < 0; });
    [].forEach.call(phone.querySelectorAll('[data-date]'), function (e) { e.textContent = day.getDate() + ' ' + MONTHS[day.getMonth()]; });
  }
  function shortly(days) { var d = new Date(); d.setDate(d.getDate() + days); return d.getDate() + ' ' + MONTHS[d.getMonth()] + (d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : ''); }
  // Someone who used the class link, waiting to be let in.
  function join(v) { f('class', 'asked').hidden = true; if (v !== 'yes') return; [].forEach.call(phone.querySelectorAll('[data-joined]'), function (e) { e.hidden = false; }); put('class', 'many', '4 students'); put('people', 'many', 'You run it \u00b7 4 students'); }
  // Ayahs memorised, then for each period the new ayahs, sessions of revision and ayahs revised. Example figures.
  var period = 30, FIGURES = { aisha: [431, { 7: [12, 6, 212], 30: [54, 23, 431], 90: [148, 66, 431], 365: [431, 201, 431] }], ibrahim: [264, { 7: [5, 4, 96], 30: [30, 17, 264], 90: [92, 49, 264], 365: [264, 118, 264] }], yusuf: [564, { 7: [18, 6, 240], 30: [61, 25, 564], 90: [170, 71, 564], 365: [492, 240, 564] }] };
  function drawReport() {
    put('report', 'since', shortly(-period)); [].forEach.call(f('report', 'period').children, function (e) { var on = e.dataset.do === 'period:' + period; e.classList.toggle('is-now', on); e.querySelector('button').setAttribute('aria-pressed', on); });
    for (var w in FIGURES) { var e = shots.report.querySelector('[data-of="' + w + '"]'), v = FIGURES[w][1][period], b = e.querySelectorAll('.figs b'); b[0].textContent = ayahs(FIGURES[w][0]); b[1].textContent = ayahs(v[0]); b[2].textContent = v[1] + ' sessions \u00b7 ' + ayahs(v[2]); e.querySelector('[data-last]').textContent = 'Last recorded ' + shortly(-1); }
  }
  function decide(v, yes) { v = v.split(':'); var w = v[0], k = +v[1], l = k ? [k] : waits[w]; if (yes) agreed[w] = l.reduce(function (a, b) { return a | b; }, agreed[w] || 0); waits[w] = waits[w].filter(function (r) { return l.indexOf(r) < 0; }); drawWaiting(); }
  function drawWeek() {
    [].forEach.call(shots.week.querySelectorAll('[data-who]'), function (p) { [].forEach.call(p.querySelectorAll('i'), function (c, k) { if (k > DAY) c.className = 'is-later'; else if (k === DAY && p.dataset.who in waits) c.className = 'd' + (agreed[p.dataset.who] || 0); }); });
    var s = shots.week.firstElementChild; s.classList.remove('play'); void s.offsetWidth; s.classList.add('play');
  }
  // Short surahs show whole, a different one each day.
  function drawYou() { if (!T) return; var short = []; for (var n = 1; n <= 114; n++) if (Q.AYAHS[n - 1] <= 13 && Q.AYAHS[n - 1] > 4 && some(n, known)) short.push(n); var s = short[Math.floor(Date.now() / 864e5) % short.length]; T.stand(shots.you.querySelector('[data-trees]'), T.across([[Q.START[s - 1], Q.START[s] - 1]], 13).filter(function (i) { return known[i]; }).map(tree)); }
  var AFTER = { ayahs: function () { centre(f('ayahs', 'strip')); }, place: function () { var s = shots.place.querySelector('.pages-a'); if (s) centre(s); }, garden: openGarden, visit: function () { zone = -1; plot = A && A.plot('buddies'); if (plot) sight(0); }, person: plants };
  function plants() { var cv = f('person', 'plant'), g = cv.getContext('2d'); if (!S) return; g.clearRect(0, 0, 132, 132); g.drawImage(S.plant(132, root.dataset.skin, root.dataset.tone !== 'day', true, 1), 0, 0); }

  // ---------- Taps ----------
  function half(v) { [].forEach.call(shots.people.querySelectorAll('[data-half]'), function (e) { e.hidden = e.dataset.half !== v; }); [].forEach.call(f('people', 'half').children, function (e) { e.classList.toggle('is-now', e.dataset.do === 'half:' + v); e.querySelector('button').setAttribute('aria-pressed', e.dataset.do === 'half:' + v); }); }
  function set(k, i) { var z = rec.zone, a = rec.at; i = Math.max(z.a, Math.min(z.b, i)); if (k) { if (rec.fixed) i = Math.max(a[0], i); a = [Math.min(a[0], i), i]; } else a = [i, Math.max(a[1], i)]; rec.at = a; drawAyahs(true); centre(f(host('ayahs'), 'strip')); }
  function look(d) { document.dispatchEvent(new CustomEvent('wear', { detail: d })); }
  var DO = {
    tab: home, way: function () { if (!plot) return; var w = plot.garden, to = w.way() > 0.5 ? 0 : 1; if (bed) shut(500); zone = -1; w.glide(to, 1080); sight(700); }, back: function () { if ((now === 'garden' || now === 'visit') && zone >= 0 && plot) { zone = -1; sight(700); return; } if (now === 'known' && by === 'pages' && rec.zone) elsewhere(); else back(); }, elsewhere: elsewhere, leave: leave, new: function () { if (now === 'saved') trail.pop(); push('type'); }, cycle: function () { push('cycle'); }, garden: function () { bed = 0; push('garden'); },
    part: function (id) { var l = id === 'recent' ? left(RECENT) : older(); if (!l.length) return; record('revision', l); push('confirm'); }, cycled: function () { record('revision', older()); push('confirm'); },
    recite: function () { record('recitation'); goOn(); }, kind: function (k) { record(k); push('place'); }, change: function () { var at = trail.lastIndexOf('type'); if (at >= 0) { trail = trail.slice(0, at + 1); show(true); } else { trail = trail.slice(0, -1); push('type'); } },
    'go-on': goOn, last: function (k) { passage(last[k]); }, find: function (k) { rec.find = rec.find === k ? '' : k; rec.letter = ''; drawFound(); var s = shots[host('place')].querySelector('.rolls'); if (rec.find) s.scrollTo({ top: f(host('place'), 'kinds').offsetTop - s.clientWidth * 0.25, behavior: calm.matches ? 'auto' : 'smooth' }); },
    letter: function (l) { rec.letter = l; drawFound(); }, surah: function (n) { pick(surah(+n)); }, juz: function (n) { var z = Q.juzRange(+n); pick({ kind: 'juz', number: +n, a: z[0], b: z[1] }); }, page: function (n) { rec.page = +n; drawFound(); }, by: function (n) { rec.page = Math.max(1, Math.min(604, rec.page + +n)); drawFound(); }, paged: function () { var z = C.page(rec.page); pick({ kind: 'page', number: rec.page, a: z[0], b: z[1] }); },
    end: function (k) { if (rec.fixed) return; rec.end = +k; drawAyahs(true); }, nudge: function (v) { var p = v.split(','); rec.end = +p[0]; set(+p[0], rec.at[+p[0]] + +p[1]); }, ayah: function (i) { var k = rec.end; if (!k) rec.end = 1; set(k, +i); }, jump: function (i) { var s = f(host('ayahs'), 'strip'); s.scrollTo({ left: s.children[+i - rec.zone.a].offsetLeft, behavior: calm.matches ? 'auto' : 'smooth' }); },
    whole: function () { var z = rec.zone; rec.at = rec.at[0] === z.a && rec.at[1] === z.b ? [z.a, z.a] : [z.a, z.b]; drawAyahs(true); }, use: function () { if (rec.host) { listed.push(rec.at.slice()); adding = false; rec.zone = null; relist(); top(); } else passage([rec.at]); }, unlist: function (i) { listed.splice(+i, 1); if (!listed.length) adding = true; relist(); }, another: function () { adding = true; browse(); drawPages(); }, never: function () { adding = false; browse(); drawPages(); },
    narrow: function () { pick(around(rec.list[0]), rec.list[0].slice()); }, swap: function () { push('place'); }, was: function (v) { rec.was = rec.was === v ? '' : v; drawConfirm(); }, mark: function () { fill(known, rec.list); drawConfirm(); }, save: save,
    spread: function () { extra = C.split(left(DAY1), 13)[0]; moved = 'spread'; drawCycle(); }, add: function () { extra = left(DAY1); moved = 'added'; drawCycle(); },
    half: half, person: function () { push('person'); }, class: function () { push('class'); }, check: function () { push('check'); }, week: function () { push('week'); }, invite: function () { push('invite'); }, report: function () { push('report'); }, notes: function () { push('notes'); }, join: join, period: function (n) { period = +n; drawReport(); }, approve: function (v) { decide(v, true); }, refuse: function (v) { decide(v, false); }, visit: function () { push('visit'); }, appearance: function () { push('appearance'); }, known: function () { by = 'juz'; chosen = new Uint8Array(N); strength = 'unknown'; f('known', 'query').value = ''; push('known'); }, 'by-what': function (v) { if (by === v) return; by = v; if (v === 'pages') { listed = ranges(function (i) { return chosen[i]; }); adding = !listed.length; browse(); } f('known', 'query').value = ''; drawKnown(); }, plant: plantUnit, strength: function (v) { strength = v; drawKeep(); }, keep: keep, skin: function (k) { look({ skin: k }); }, tone: function (t) { look({ tone: t }); },
    bed: function (by) { if (!bed) return; var l = plot.garden.list; openBed(l[(l.indexOf(bed) + +by + l.length) % l.length], 700); }, revise: function () { if (!bed) return; record('revision', within([[Q.START[bed - 1], Q.START[bed] - 1]], function (i) { return known[i]; })); push('confirm'); }
  };
  // ---------- What was known before joining: the app's own picker, where a tap plants a bed ----------
  var by = 'juz', chosen = new Uint8Array(N), strength = 'unknown', JUZ = [[0.54, 1, 0.95], [0.18, 1, 0.95], [0.72, 8, 0.8], [0.32, 8, 0.8]], SURAH = [[0.86, 4, 1], [0.74, 4, 0.9]];
  function unit(id) { var v = id.split(' '); return v[0] === 'juz' ? Q.juzRange(+v[1]) : [Q.START[+v[1] - 1], Q.START[+v[1]] - 1]; }
  function how(z, test) { var n = 0; for (var i = z[0]; i <= z[1]; i++) n += test(i) ? 1 : 0; return n === 0 ? 'none' : n === z[1] - z[0] + 1 ? 'all' : 'part'; }
  function drawBed(b, tapped) {
    var id = b.dataset.unit, z = unit(id), saved = how(z, function (i) { return known[i]; }) === 'all', on = !saved && how(z, function (i) { return chosen[i]; }) === 'all', held = saved || on ? 'all' : how(z, function (i) { return known[i] || chosen[i]; }), was = b.dataset.held;
    b.classList.toggle('is-on', on); b.classList.toggle('is-planted', held !== 'none'); b.disabled = saved; b.setAttribute('aria-pressed', held === 'all'); if (was === held) return; b.dataset.held = held; var old = b.querySelector('.plants'); if (old) old.remove(); if (held === 'none') return;
    var n = +id.split(' ')[1], e = document.createElement('span'); e.className = 'plants' + (tapped ? ' is-new' : ''); (id[0] === 'j' ? JUZ : SURAH).slice(0, held === 'part' ? 1 : 4).map(function (s, i) { var t = document.createElement('i'), v = (n + i) % 4; t.style.cssText = 'left:' + s[0] * 100 + '%;bottom:' + (s[1] / 16 - 0.1) + 'em;--z:' + s[2] + ';--p:var(--p' + v + ');--b:var(--b' + v + ');--k:' + i; return t; }).reverse().forEach(function (t) { e.appendChild(t); }); b.appendChild(e);
  }
  function choice() { return ranges(function (i) { return chosen[i] && !known[i]; }); }
  function drawKeep() { var l = choice(), p = l.length ? C.pages(l) : ''; f('known', 'keep').hidden = f('known', 'strength').hidden = !l.length; f('known', 'had').hidden = !!l.length || chosen.indexOf(1) < 0; if (l.length) f('known', 'keeping').firstChild.nodeValue = 'Save ' + p + (p === '1' ? ' page' : ' pages'); [].forEach.call(f('known', 'strength').querySelectorAll('.pick-a'), function (e) { var on = e.dataset.do === 'strength:' + strength; e.classList.toggle('is-on', on); e.querySelector('button').setAttribute('aria-pressed', on); }); }
  function planted() { if (T) T.pictures().forEach(function (p, v) { shots.known.style.setProperty('--p' + v, 'url(' + p[0] + ')'); shots.known.style.setProperty('--b' + v, 'url(' + p[1] + ')'); }); }
  function drawKnown() {
    var box = f('known', 'beds'), pages = by === 'pages'; planted(); fit(); box.textContent = ''; box.classList.toggle('is-wide', by === 'surahs'); box.hidden = pages; f('known', 'pages').hidden = !pages; f('known', 'find').hidden = by !== 'surahs'; [].forEach.call(f('known', 'by').children, function (e) { var on = e.dataset.do === 'by-what:' + by; e.classList.toggle('is-now', on); if (e.firstElementChild) e.firstElementChild.setAttribute('aria-pressed', on); });
    if (by === 'juz') for (var x = 1; x <= 30; x++) add(x, 'juz', x, 'Juz ' + x); else if (pages) drawPages(); else { var l = found(f('known', 'query').value); l.forEach(function (n) { add(n, 'surah', Q.NAMES[n - 1], Q.NAMES[n - 1]); }); if (!l.length) { var none = document.createElement('p'); none.className = 'cap'; none.textContent = 'No surah matches.'; box.appendChild(none); } } drawKeep();
    function add(n, what, text, say) { var b = button('', '<b>' + text + '</b>', 'plant:' + what + ' ' + n, say); b.dataset.unit = what + ' ' + n; box.appendChild(b); drawBed(b); }
  }
  // By name or number, best matches first; with nothing typed, every surah from the last.
  function fold(s) { return s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/^(a[lnrstdz]|at|ad|as|ash|az|ar|an)[-\s]/, '').replace(/[^a-z0-9\u0600-\u06ff]/g, ''); }
  function found(q) {
    var l = [], n; q = q.trim(); for (n = 114; n; n--) l.push(n); if (!q) return l; if (/^\d+$/.test(q)) return l.filter(function (n) { return n === +q; }); q = fold(q); if (!q) return [];
    function score(n) { var a = [fold(Q.NAMES[n - 1]), fold(Q.ARABIC[n - 1])]; return a.some(function (s) { return s.indexOf(q) === 0; }) ? 0 : a.some(function (s) { return s.indexOf(q) > 0; }) ? 1 : 2; }
    return l.filter(function (n) { return score(n) < 2; }).sort(function (a, b) { return score(a) - score(b) || a - b; }).slice(0, 12);
  }
  // An iPhone zooms the page into a field whose letters are under 16px, so the field is 16px and drawn to size.
  function fit() { var e = f('known', 'query'), k = parseFloat(getComputedStyle(shots.known).fontSize) / 16; e.style.transform = 'scale(' + k + ')'; e.style.width = 100 / k + '%'; }
  // Pages: the same choice as a list of passages, each a place and then exact ayahs.
  var listed = [], adding = true;
  function size(l) { return ayahs(count(ranges(function (i) { return l.some(function (x) { return i >= x[0] && i <= x[1]; }); }))) + ' \u00b7 ' + amount(C.join(l)); }
  function amount(l) { var p = C.pages(l); return p + (p === '1' ? ' page' : ' pages'); }
  function browse() { rec = { host: 'known', find: '', letter: '', page: 0, zone: null }; }
  function elsewhere() { browse(); drawPages(); top(); }
  function top() { shots.known.querySelector('.rolls').scrollTop = 0; }
  function relist() { chosen = new Uint8Array(N); fill(chosen, listed); browse(); drawPages(); drawKeep(); }
  function drawPages() {
    var box = f('known', 'picked'); box.textContent = ''; box.hidden = !listed.length;
    listed.forEach(function (x, i) { var p = document.createElement('p'), name = C.name([x]); p.innerHTML = '<b>' + name + '</b><small>' + size([x]) + '</small>'; p.appendChild(button('', CROSS, 'unlist:' + i, 'Remove ' + name)); box.appendChild(p); });
    if (listed.length > 1) { var all = document.createElement('p'); all.className = 'is-total'; all.innerHTML = '<small>' + size(listed) + ' in all</small>'; box.appendChild(all); }
    f('known', 'another').hidden = adding; f('known', 'browse').hidden = !adding || !!rec.zone; f('known', 'exact').hidden = !adding || !rec.zone; f('known', 'never').hidden = !adding || !listed.length;
    if (!adding) return; if (rec.zone) { drawAyahs(); centre(f('known', 'strip')); } else drawFound();
  }
  function plantUnit(id) { var z = unit(id), on = how(z, function (i) { return chosen[i]; }) !== 'all'; for (var i = z[0]; i <= z[1]; i++) chosen[i] = on ? 1 : 0; [].forEach.call(f('known', 'beds').children, function (b) { if (b.dataset.unit === id) drawBed(b, true); }); drawKeep(); }
  function keep() { var l = choice(); if (!l.length) return; fill(early, l); fill(known, l); chosen = new Uint8Array(N); put('added', 'name', C.name(l)); trail.pop(); push('added'); }
  // ---------- After saving: the surah that grew, in its bed ----------
  var STAGES = [['Seedling', 0], ['Sprout', 1], ['Young', 3], ['Growing', 7], ['Flowering', 15], ['Mature', 30], ['Established', 60], ['Fully grown', 120]];
  function grew(n, fresh0) {
    var a = Q.START[n - 1], days = 0, list = []; for (var i = a; i < Q.START[n]; i++) { var t = T.tree(i, done[i]), k = i - a; t.id = k; t.on = known[i]; if (fresh0[i] === 2) { t.born = true; t.g = S.growth(1); t.f = t.was = 1; } else if (fresh0[i] === 1) t.was = T.tree(i, false).f; list.push(t); }
    days = T.tree(a, false).g; var stage = 'Seedling'; if (!list.some(function (t) { return t.born; })) STAGES.forEach(function (s) { if (days >= S.growth(s[1]) - 1e-6) stage = s[0]; }); put('saved', 'grown', Q.NAMES[n - 1]); put('saved', 'stage', stage); return function () { T.bed(shots.saved.querySelector('[data-trees]'), n, list); };
  }
  function goOn() { var i = stopped[rec.kind], p = place(i); pick({ kind: 'surah', number: p[0], a: i, b: Q.START[Math.min(114, p[0] + 1)] - 1 }, [i, i], true); }
  // Today and Progress are longer than the phone, so they scroll under their tabs, as in the app.
  [shots.today, shots.progress].forEach(function (s) { s.firstElementChild.classList.add('rolls', 'has-tabs'); s.appendChild(s.querySelector('.tabs')); });
  // Existing memorisation's Exact ayahs has copies of recording's two pickers.
  var CROSS = shots.type.querySelector('[data-f="close"]').innerHTML;
  ['kinds', 'found'].forEach(function (n) { f('known', 'browse').appendChild(f('place', n).cloneNode(true)); });
  [].forEach.call(shots.ayahs.querySelector('.rolls').children, function (e) { if (!e.matches('.head-row, h3, [data-f="going"]')) f('known', 'exact').appendChild(e.cloneNode(true)); });
  (function () { var e = f('known', 'use'), u = f('known', 'undo'); e.textContent = e.dataset.say = 'Add these ayahs'; u.textContent = 'Choose another place'; u.parentNode.dataset.do = 'elsewhere'; u.parentNode.dataset.say = 'Choose another place'; })();
  f('known', 'query').addEventListener('input', function () { phone.classList.add('is-used'); drawKnown(); });
  // Whatever can be tapped gets a real button laid over it.
  function lay(e) { var b = button('go', '', e.dataset.do, e.dataset.say || ''); if (!e.dataset.say) { b.removeAttribute('aria-label'); if (e.dataset.do === 'back' || e.dataset.f) { b.innerHTML = '<span class="sr-only"></span>'; b.setAttribute('aria-label', 'Back'); } } e.appendChild(b); e.classList.add('has-go'); return b; }
  [].forEach.call(phone.querySelectorAll('[data-do]:not(button)'), function (e) { if (e.dataset.f === 'A' || e.dataset.f === 'B') return; var on = e.classList.contains('go-on') ? e.closest('.part') : e; if (on !== e) { var b = button('go', '', e.dataset.do, e.dataset.say); on.appendChild(b); } else lay(e); });
  ['use', 'save', 'narrow', 'keeping'].forEach(function (n) { var e = f(n === 'use' ? 'ayahs' : n === 'keeping' ? 'known' : 'confirm', n); if (e.firstChild.nodeType !== 3) e.insertBefore(document.createTextNode(''), e.firstChild); }); f('confirm', 'save').querySelector('button').setAttribute('aria-label', 'Save'); f('known', 'keeping').querySelector('button').setAttribute('aria-label', 'Save'); ['ayahs', 'known'].forEach(function (n) { f(n, 'whole').querySelector('button').setAttribute('aria-label', 'All of it'); }); f('confirm', 'narrow').querySelector('button').setAttribute('aria-label', 'Choose ayahs'); f('saved', 'leave').parentNode.querySelector('button').setAttribute('aria-label', 'Back');
  // A tap on something that does nothing here shows what does.
  var flashing = 0; function flash(sel) { var l = [].slice.call(shots[now].querySelectorAll(sel || '.go')).filter(function (e) { return !e.closest('.many'); }); [].forEach.call(phone.querySelectorAll('.is-flash'), function (e) { e.classList.remove('is-flash'); }); void phone.offsetWidth; l.forEach(function (e) { (e.querySelector('.go') || e).classList.add('is-flash'); }); clearTimeout(flashing); flashing = setTimeout(function () { l.forEach(function (e) { (e.querySelector('.go') || e).classList.remove('is-flash'); }); }, 900); }
  phone.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-do]'); if (b) { phone.classList.add('is-used'); var v = b.dataset.do, at = v.indexOf(':'); DO[at < 0 ? v : v.slice(0, at)](at < 0 ? undefined : v.slice(at + 1)); if (!e.detail) follow(v); return; }
    if (e.target.closest('.find-a')) return;
    if ((now === 'garden' || now === 'visit') && whole() && !bed && !e.target.closest('.sheet, .pill')) { var r = plot.garden.cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, on = zone >= 0 && now === 'garden' && plot.garden.at(x, y); phone.classList.add('is-used'); if (on && plot.garden.list.indexOf(on.surah) >= 0) openBed(on.surah, 700); else { zone = zone < 0 ? plot.garden.partAt(x, y) : -1; sight(700); } return; }
    if (now === 'garden' && plot && !e.target.closest('.sheet, .pill')) { var c = plot.garden.cv.getBoundingClientRect(), hit = plot.garden.at(e.clientX - c.left, e.clientY - c.top); phone.classList.add('is-used'); if (hit && hit.surah !== bed) openBed(hit.surah, 800); else if (bed) shut(700); return; }
    flash();
  });
  // By keyboard, the place is kept when the button pressed is drawn again or gone.
  function follow(v) {
    var a = document.activeElement; if (a && a !== document.body && shots[now].contains(a) && a.offsetParent) return; var s = shots[now], b = s.querySelector('button[data-do="' + v + '"]'); if (b && !b.offsetParent) b = null;
    if (!b) { b = s.querySelector(now === 'known' && rec && rec.zone && by === 'pages' ? '[data-f="which"]' : now === 'known' && by === 'pages' && v !== 'by-what:pages' ? '[data-f="by"] .is-now button' : 'h3, h4'); if (b && b.tagName !== 'BUTTON') b.tabIndex = -1; } if (b) b.focus({ preventScroll: true });
  }
  function marks() { [].forEach.call(shots.appearance.querySelectorAll('[data-wear], [data-tone-of]'), function (e) { var on = (e.dataset.wear || e.dataset.toneOf) === (e.dataset.wear ? root.dataset.skin : root.dataset.tone); e.classList.toggle('is-on', on); var b = e.querySelector('button'); if (b) b.setAttribute('aria-pressed', on); }); put('you', 'tone', root.dataset.tone === 'day' ? 'Day' : 'Night'); if (now === 'person') plants(); if (now === 'known') planted(); }
  document.addEventListener('worn', marks); marks(); half(phone.dataset.start ? 'classes' : 'buddies');
  [].forEach.call(document.querySelectorAll('[data-seg="tour"] button'), function (b) { b.addEventListener('click', function () { var v = b.dataset.v; phone.classList.add('is-used'); if (ROUTE[v]) { trail = ROUTE[v].slice(); show(); } else home(v); }); });
  drawProgress(); show();
  var asked = location.hash.slice(1).replace(/~.*$/, ''); setTimeout(function () { var b = /^(record|today|cycle|progress)$/.test(asked) && document.querySelector('[data-seg="tour"] [data-v="' + asked + '"]'); if (b) { b.click(); document.getElementById('tour').scrollIntoView(); } }, 0);
})();
