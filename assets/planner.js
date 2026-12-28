// The revision planner. The sums are the app's own (cycle.js). What is chosen lives in this page only: it is never saved, sent or put in the address.
(function () {
  'use strict';
  var Q = window.SururQuran, C = window.SururCycle; if (!C) return;
  function make(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function sheets(n) { return n + (n === '1' || n === 'less than 0.1' ? ' page' : ' pages'); }
  function count(n) { return n + (n === 1 ? ' day' : ' days'); }
  function where(r) { var a = C.from(r), b = C.to(r); return a === b ? 'page ' + a : 'pages ' + a + '\u2013' + b; }
  /** Shows each day in a list, keeping the rows that are already there. */
  function rows(list, days) {
    var had = list.children.length; while (list.children.length > days.length) list.lastChild.remove();
    days.forEach(function (d, i) {
      var li = list.children[i]; if (!li) { li = make('li'); if (i >= had) li.style.animationDelay = Math.min(i - had, 12) * 35 + 'ms'; li.appendChild(make('b', '', 'Day ' + (i + 1))); li.appendChild(make('div')); li.appendChild(make('em')); list.appendChild(li); }
      var div = li.children[1]; div.textContent = ''; d.forEach(function (r) { var p = make('p', '', C.name([r])); p.appendChild(make('small', '', where(r).replace('p', 'P'))); div.appendChild(p); }); li.children[2].textContent = sheets(C.pages(d));
    });
  }
  function text(plan, empty) {
    return ['Revision plan', plan.name, sheets(plan.size) + ' in ' + count(plan.length), ''].concat(plan.days.map(function (d, i) { return 'Day ' + (i + 1) + ': ' + d.map(function (r) { return C.name([r]) + ' (' + where(r) + ')'; }).join('; ') + ', ' + sheets(C.pages(d)); }), empty ? [empty] : [], ['', 'Pages: 15-line Madani mu\u1e63\u1e25af', 'surur.app/revision-planner']).join('\n');
  }
  /** Copies what `words` gives when the button is pressed, and says so on it. */
  function copier(copy, words, said) {
    var again = 0; function told(ok) { copy.textContent = ok ? 'Copied' : 'Couldn\u2019t copy'; said(copy.textContent); clearTimeout(again); again = setTimeout(function () { copy.textContent = 'Copy as text'; }, 2200); }
    function byHand(t) { var a = make('textarea'), ok = false; a.value = t; a.readOnly = true; a.style.cssText = 'position:fixed;top:0;opacity:0'; (copy.closest('dialog') || document.body).appendChild(a); a.select(); try { ok = document.execCommand('copy'); } catch (e) { ok = false; } a.remove(); copy.focus({ preventScroll: true }); return ok; }
    copy.addEventListener('click', function () { var t = words(); if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { told(true); }, function () { told(byHand(t)); }); else told(byHand(t)); });
  }
  window.SururPlanner = { sheets: sheets, count: count, rows: rows, text: text, copier: copier };

  var box = document.getElementById('planner'); if (!box) return;
  var N = Q.TOTAL, know = new Uint8Array(N), by = 'days', days = 7, pages = 3, plan = null;
  function $(s) { return box.querySelector(s); }
  function out(n) { return $('[data-out="' + n + '"]'); }

  // ---------- What is known: one set of ayahs, chosen by whole juz or whole surahs ----------
  function range(b) { return b.dataset.juz ? Q.juzRange(+b.dataset.juz) : [Q.START[b.dataset.surah - 1], Q.START[b.dataset.surah] - 1]; }
  function state(r) { for (var n = 0, i = r[0]; i <= r[1]; i++) n += know[i]; return !n ? 'false' : n === r[1] - r[0] + 1 ? 'true' : 'mixed'; }
  function held() { var list = [], l = null; for (var i = 0; i < N; i++) if (know[i]) { if (l) l[1] = i; else list.push(l = [i, i]); } else l = null; return list; }
  var juz = $('[data-list="juz"]'), surahs = $('[data-list="surahs"]');
  for (var j = 1; j <= 30; j++) { var b = make('button', '', j); b.type = 'button'; b.dataset.juz = j; b.setAttribute('aria-label', 'Juz ' + j); juz.appendChild(b); }
  Q.NAMES.forEach(function (n, i) { var b = make('button'); b.type = 'button'; b.dataset.surah = i + 1; b.setAttribute('aria-label', n + ', surah ' + (i + 1)); b.appendChild(make('small', '', i + 1)); b.appendChild(make('span', '', n)); surahs.appendChild(b); });
  var all = [].slice.call(box.querySelectorAll('[data-list] button'));
  function shown(list) { return [].filter.call(list.children, function (b) { return !b.hidden; }); }
  // One stop for the Tab key in each list. The arrow keys move within it.
  function stop(list, b) { [].forEach.call(list.children, function (x) { x.tabIndex = -1; }); b = b || shown(list)[0]; if (b) b.tabIndex = 0; }
  [juz, surahs].forEach(function (list) {
    stop(list);
    list.addEventListener('focusin', function (e) { stop(list, e.target); });
    list.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var r = range(b), on = state(r) === 'true' ? 0 : 1; for (var i = r[0]; i <= r[1]; i++) know[i] = on; draw(); });
    list.addEventListener('keydown', function (e) {
      var l = shown(list), at = l.indexOf(document.activeElement), wide = l.filter(function (b) { return b.offsetTop === l[0].offsetTop; }).length, to = { ArrowRight: at + 1, ArrowLeft: at - 1, ArrowDown: at + wide, ArrowUp: at - wide, Home: 0, End: l.length - 1 }[e.key];
      if (at < 0 || to === undefined || e.metaKey || e.ctrlKey || e.altKey) return; e.preventDefault(); if (l[to]) l[to].focus();
    });
  });
  // Names are written many ways: Yaseen, Yasin, Ya-Sin.
  function plain(s) { return s.toLowerCase().normalize('NFD').replace(/[^a-z0-9\u0621-\u064a]/g, '').replace(/ee|ii/g, 'i').replace(/oo|uu|ou/g, 'u').replace(/(.)\1+/g, '$1').replace(/q/g, 'k').replace(/th/g, 't').replace(/dh/g, 'd').replace(/h$/, ''); }
  function bare(s) { return s.toLowerCase().replace(/^(?:surah?|surat)\s+/, '').replace(/^(?:al|an|ar|as|at|az|ad|ash|ath|adh|aal|aali)[-\s]+/, ''); }
  var KEYS = Q.NAMES.map(function (n, i) { return [plain(n), plain(bare(n)), plain(Q.ARABIC[i])]; });
  $('#find').addEventListener('input', function () {
    var v = this.value.trim(), a = plain(v), b = plain(bare(v)), number = /^\d+$/.test(v);
    [].forEach.call(surahs.children, function (e, i) { e.hidden = !!v && (number ? String(i + 1).indexOf(v) !== 0 : !a || !(KEYS[i][0].indexOf(a) >= 0 || (b && KEYS[i][1].indexOf(b) >= 0) || KEYS[i][2].indexOf(a) >= 0)); });
    var none = !shown(surahs).length; surahs.hidden = none; out('none').hidden = !none; surahs.scrollTop = 0; stop(surahs);
  });

  // ---------- The plan ----------
  function work() {
    var h = held(); if (!h.length) return null; var n = by === 'days' ? days : C.length(h, pages);
    return { held: h, name: C.name(h, 999), size: C.pages(h), length: n, capped: by === 'pages' && n === 120 && parseFloat(C.pages(h)) > 120 * pages, ayahs: h.reduce(function (s, r) { return s + r[1] - r[0] + 1; }, 0), days: C.split(h, n).filter(function (d) { return d.length; }) }; // only the last days can be empty
  }
  function draw() {
    plan = work();
    all.forEach(function (b) { b.setAttribute('aria-pressed', state(range(b))); });
    out('picked').textContent = plan ? plan.name : 'Nothing chosen'; $('[data-act="clear"]').hidden = !plan; box.classList.toggle('is-empty', !plan);
    out('sum').textContent = plan ? sheets(plan.size) + ' in ' + count(plan.length) + (plan.capped ? '. 120 days is the longest pass, so each day is about ' + Math.round(parseFloat(plan.size) / 120) + ' pages.' : '') : 'Choose a juz or a surah.'; out('known').textContent = plan ? plan.name : '';
    rows(out('days'), plan ? plan.days : []);
    var left = plan ? plan.length - plan.days.length : 0; out('empty').hidden = !left; if (left) out('empty').textContent = (left === 1 ? 'Day ' + plan.length + ' is' : 'Days ' + (plan.days.length + 1) + ' to ' + plan.length + ' are') + ' empty.' + (plan.ayahs === plan.days.length ? ' There ' + (plan.ayahs === 1 ? 'is 1 ayah.' : 'are ' + plan.ayahs + ' ayahs.') : '');
    out('said').textContent = plan ? sheets(plan.size) + ' in ' + count(plan.length) : 'Nothing chosen';
  }

  // ---------- Choices ----------
  function press(seg, v) { [].forEach.call($('[data-seg="' + seg + '"]').children, function (b) { b.setAttribute('aria-pressed', b.dataset.v === v); }); }
  ['know', 'by', 'days', 'pages'].forEach(function (name) { $('[data-seg="' + name + '"]').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; var v = b.dataset.v; press(name, v);
    if (name === 'know') { [].forEach.call(box.querySelectorAll('[data-by]'), function (d) { d.hidden = d.dataset.by !== v; }); return; }
    if (name === 'by') { by = v; $('[data-seg="days"]').hidden = v !== 'days'; $('[data-seg="pages"]').hidden = v !== 'pages'; } else if (name === 'days') days = +v; else pages = +v;
    draw();
  }); });
  $('[data-act="clear"]').addEventListener('click', function () { know.fill(0); draw(); var list = juz.parentNode.hidden ? surahs : juz; if (shown(list).length) list.querySelector('[tabindex="0"]').focus({ preventScroll: true }); });
  $('[data-act="print"]').addEventListener('click', function () { window.print(); });
  copier($('[data-act="copy"]'), function () { return text(plan, out('empty').hidden ? '' : out('empty').textContent); }, function (t) { out('said').textContent = t; });

  var last = Q.juzRange(30); for (var k = last[0]; k <= last[1]; k++) know[k] = 1; // it opens on Juz 30
  box.hidden = false; draw();
})();
