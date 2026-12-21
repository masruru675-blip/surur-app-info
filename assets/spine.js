// The whole-Qur'an spine, drawn to scale as in the app: every ayah from al-Fātiḥah to an-Nās.
// Ayah counts per surah are from Tanzil's metadata (114 surahs, 6,236 ayahs).
// The records shown are an example, and the page says so.
(function () {
  'use strict';
  document.documentElement.classList.add('js');

  var COUNTS = [7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];
  // First ayah of each juz as [surah, ayah], from Tanzil.
  var JUZ = [[1,1],[2,142],[2,253],[3,93],[4,24],[4,148],[5,82],[6,111],[7,88],[8,41],[9,93],[11,6],[12,53],[15,1],[17,1],[18,75],[21,1],[23,1],[25,21],[27,56],[29,46],[33,31],[36,28],[39,32],[41,47],[46,1],[51,31],[58,1],[67,1],[78,1]];
  var TOTAL = 6236;
  var START = [0];
  for (var i = 0; i < COUNTS.length; i++) START.push(START[i] + COUNTS[i]);
  function id(surah, ayah) { return START[surah - 1] + ayah; } // 1-based ayah id
  if (START[114] !== TOTAL) return;

  var juzStart = JUZ.map(function (j) { return id(j[0], j[1]); });
  function juzRange(n) { return [juzStart[n - 1], n < 30 ? juzStart[n] - 1 : TOTAL]; }

  // Example record.
  var known = [[id(1, 1), id(1, 7)], juzRange(29), juzRange(30)];
  var recorded = [id(36, 1), id(36, 12)];
  var due = juzRange(29);

  // Drawn as the app's QuranSpine (src/components/QuranSpine.tsx): juz marks inside the track,
  // memorised ayahs in cream, and the passage just recorded in gold, pulsing three times.
  var W = 1000, BAR = 60, NS = 'http://www.w3.org/2000/svg';
  function x(a) { return ((a - 1) / TOTAL) * W; }
  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function seg(r, cls, parent, minW, pad) {
    pad = pad || 0;
    var w = Math.max(x(r[1] + 1) - x(r[0]), minW || 0) + pad * 2;
    return el('rect', { x: (x(r[0]) - pad).toFixed(2), y: 0, width: w.toFixed(2), height: BAR, class: cls }, parent);
  }
  function count(ranges) {
    return ranges.reduce(function (s, r) { return s + (r[1] - r[0] + 1); }, 0);
  }

  function build(host) {
    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + BAR, preserveAspectRatio: 'none', role: 'img', 'aria-labelledby': host.id + '-title' });
    el('title', { id: host.id + '-title' }, svg).textContent =
      'The whole Qur’an as one line, 6,236 ayahs drawn to scale, with an example record.';
    var clip = el('clipPath', { id: host.id + '-clip' }, el('defs', {}, svg));
    el('rect', { x: 0, y: 0, width: W, height: BAR, rx: 12 }, clip);
    var bar = el('g', { 'clip-path': 'url(#' + host.id + '-clip)' }, svg);
    el('rect', { x: 0, y: 0, width: W, height: BAR, class: 'track' }, bar);
    juzStart.slice(1).forEach(function (a) {
      var tx = x(a).toFixed(2);
      el('line', { x1: tx, x2: tx, y1: BAR * 0.2, y2: BAR * 0.8, class: 'tick' }, bar);
    });
    var memLayer = el('g', {}, bar);
    known.forEach(function (r) { seg(r, 'mem', memLayer, 2); });
    var newMem = el('g', { class: 'layer', 'data-layer': 'kept' }, bar);
    seg(recorded, 'mem', newMem, 2);
    var gold = el('g', { class: 'layer gold-layer', 'data-layer': 'gold' }, bar);
    seg(recorded, 'gold', gold, 6, 1);
    host.appendChild(svg);
  }

  var base = count(known), after = base + (recorded[1] - recorded[0] + 1);
  var nf = new Intl.NumberFormat('en-GB');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  // Whole juz memorised, and the share worded as Progress words it.
  var wholeJuz = 0;
  for (var n = 1; n <= 30; n++) {
    var jr = juzRange(n), covered = 0;
    known.forEach(function (r) { covered += Math.max(0, Math.min(r[1], jr[1]) - Math.max(r[0], jr[0]) + 1); });
    if (covered === jr[1] - jr[0] + 1) wholeJuz++;
  }
  function shareText(value) {
    var share = value / TOTAL * 100;
    return (share < 10 ? share.toFixed(1) : Math.round(share)) + '% of the Qur’an' +
      (wholeJuz > 0 ? ', ' + wholeJuz + ' whole juz' : '');
  }

  function setFigure(panel, value) {
    var fig = panel.querySelector('[data-figure]'), share = panel.querySelector('[data-share]');
    if (!fig) return;
    var from = Number(fig.getAttribute('data-value') || value);
    fig.setAttribute('data-value', value);
    if (share) share.textContent = shareText(value);
    if (reduce.matches || from === value) { fig.textContent = nf.format(value); return; }
    var t0 = performance.now(), dur = 600;
    (function tick(now) {
      var p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      fig.textContent = nf.format(Math.round(from + (value - from) * e));
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  }

  // Which layers each story step shows. Keys are the app's: "Just recorded" after saving, "New" on Progress.
  var STATES = {
    known: { kept: 0, gold: 0, due: 0, key: '', value: base },
    recorded: { kept: 0, gold: 1, due: 0, key: 'Just recorded', value: base },
    kept: { kept: 1, gold: 1, due: 0, key: 'New', value: after },
    due: { kept: 1, gold: 0, due: 1, key: '', value: after }
  };
  function show(panel, name) {
    var s = STATES[name] || STATES.due;
    panel.querySelectorAll('[data-layer]').forEach(function (g) {
      var on = !!s[g.getAttribute('data-layer')];
      var was = g.style.opacity === '1';
      g.style.opacity = on ? 1 : 0;
      if (g.classList.contains('gold-layer') && on && !was && !reduce.matches) {
        g.classList.remove('pulse'); void g.getBoundingClientRect(); g.classList.add('pulse');
      }
    });
    var key = panel.querySelector('[data-key]');
    if (key) {
      if (s.key) key.querySelector('span:last-child').textContent = s.key;
      key.style.opacity = s.key ? 1 : 0;
    }
    setFigure(panel, s.value);
  }

  document.querySelectorAll('[data-spine]').forEach(function (host) {
    build(host);
    var panel = host.closest('.spine-panel');
    show(panel, host.getAttribute('data-state') || 'due');
  });

  // The story's line draws itself in the first time it is on screen.
  var storySpine = document.querySelector('.story-figure .spine');
  if (storySpine && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      if (entries.some(function (e) { return e.isIntersecting; })) { storySpine.classList.add('drawn'); io.disconnect(); }
    }, { threshold: 0.6 });
    io.observe(storySpine);
  } else if (storySpine) storySpine.classList.add('drawn');

  // Scroll story: the step nearest the middle of the screen sets the spine.
  var steps = Array.prototype.slice.call(document.querySelectorAll('[data-step]'));
  var storyPanel = document.querySelector('.story-figure .spine-panel');
  if (steps.length && storyPanel) {
    // The step nearest the middle of the screen sets the spine.
    var current = null, queued = false;
    var update = function () {
      queued = false;
      // On a phone the panel sits stuck at the top, so the reading point is a third of the way down the space below it.
      var mid = window.innerHeight / 2, best = steps[0], bestD = Infinity;
      if (window.innerWidth < 960) {
        var pb = storyPanel.getBoundingClientRect().bottom;
        if (pb > 0 && pb < window.innerHeight) mid = pb + (window.innerHeight - pb) / 3;
      }
      steps.forEach(function (st) {
        var r = st.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - mid);
        if (d < bestD) { bestD = d; best = st; }
      });
      var name = best.getAttribute('data-step');
      if (name === current) return;
      current = name;
      steps.forEach(function (st) { st.classList.toggle('active', st === best); });
      show(storyPanel, name);
    };
    var onMove = function () { if (!queued) { queued = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', onMove, { passive: true });
    window.addEventListener('resize', onMove);
    update();
  }

  // Header: a rule once the page has scrolled; on the home page it stays midnight until the opening has passed.
  var header = document.querySelector('.site-header');
  var opening = document.querySelector('.opening');
  var device = document.querySelector('[data-tilt]');
  var pointerX = 0, pointerY = 0, frame = false;
  function headerState() {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 8);
    if (opening) header.classList.toggle('past', opening.getBoundingClientRect().bottom <= header.offsetHeight);
  }
  function paint() {
    frame = false;
    var y = window.scrollY;
    // The phone leans back a little as the opening scrolls away, and follows the pointer slightly.
    if (device && !reduce.matches) {
      var h = opening ? opening.offsetHeight : window.innerHeight;
      var p = Math.max(0, Math.min(1, y / h));
      device.style.setProperty('--rx', (p * 10 + pointerY * -4).toFixed(2) + 'deg');
      device.style.setProperty('--ry', (-8 + pointerX * 6).toFixed(2) + 'deg');
      device.style.setProperty('--ty', (p * -30).toFixed(1) + 'px');
    }
  }
  function queue() { headerState(); if (!frame) { frame = true; requestAnimationFrame(paint); } }
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  if (device && opening && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    opening.addEventListener('pointermove', function (e) {
      var r = opening.getBoundingClientRect();
      pointerX = (e.clientX - r.left) / r.width - 0.5;
      pointerY = (e.clientY - r.top) / r.height - 0.5;
      queue();
    });
    opening.addEventListener('pointerleave', function () { pointerX = pointerY = 0; queue(); });
  }
  headerState();
  paint();
})();
