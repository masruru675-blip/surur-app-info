// The skin and time of day. The choice goes along in the address of each page, after a ~, and is never saved or sent.
(function () {
  'use strict';
  var root = document.documentElement, d = root.dataset, sky = window.SururSky || {}, timer = 0, moon = document.querySelector('[data-tone-switch]');
  function mark() { return d.skin === 'qiyam' && d.tone === 'night' ? '' : '~' + d.skin + '.' + d.tone; }
  function bare(h) { return h.replace(/~\w+\.\w+$/, '').replace(/#$/, ''); }
  function address() { var h = bare(location.hash) + (mark() && !bare(location.hash) ? '#' : '') + mark(); if (h !== location.hash) history.replaceState(history.state, '', location.pathname + location.search + h); }
  function carry() {
    [].forEach.call(document.querySelectorAll('a[href]'), function (a) { var h = a.getAttribute('href'); if (/^(\w+:|#)/.test(h)) return; h = bare(h); a.setAttribute('href', h + (mark() && h.indexOf('#') < 0 ? '#' : '') + mark()); });
    if (moon) moon.setAttribute('aria-pressed', d.tone === 'day'); var m = document.querySelector('meta[name="theme-color"]'); if (m && sky[d.skin]) m.content = sky[d.skin][d.tone];
    [].forEach.call(document.querySelectorAll('[data-tone-set]'), function (b) { b.setAttribute('aria-pressed', b.dataset.toneSet === d.tone); });
    [].forEach.call(document.querySelectorAll('[data-look]'), function (b) { b.setAttribute(b.getAttribute('role') === 'radio' ? 'aria-checked' : 'aria-pressed', b.dataset.look === d.skin); if (b.dataset.plant && b.dataset.look === d.skin) document.querySelector('[data-skin-plant]').textContent = b.dataset.plant; if (b.dataset.about && b.dataset.look === d.skin) document.querySelector('[data-skin-about]').textContent = b.dataset.about; });
  }
  var FACE = { qiyam: '600 20px Literata', riwaya: '400 20px Literata', hajar: '600 20px "Source Sans 3"', ward: '400 20px Newsreader', bahr: '500 20px "Source Sans 3"' }, turn = 0, want = { skin: d.skin, tone: d.tone }; // what was asked for last, which a font may still be holding up
  function wear(skin, tone) {
    want = { skin: skin, tone: tone }; if (skin === d.skin && tone === d.tone && !turn) return; var id = ++turn; document.dispatchEvent(new CustomEvent('look', { detail: { skin: skin, tone: tone } }));
    function put() { if (id !== turn) return; turn = 0; root.classList.add('is-turning'); clearTimeout(timer); timer = setTimeout(function () { root.classList.remove('is-turning'); }, 620); void root.offsetWidth; d.skin = skin; d.tone = tone; carry(); address(); document.dispatchEvent(new Event('worn')); }
    // The skin's own title face first, so the headings change once.
    if (skin === d.skin || !document.fonts || !document.fonts.load) put(); else Promise.race([document.fonts.load(FACE[skin]), new Promise(function (r) { setTimeout(r, 600); })]).then(put, put);
  }
  if (moon) { moon.hidden = false; moon.addEventListener('click', function () { wear(want.skin, want.tone === 'day' ? 'night' : 'day'); }); }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-look]'); if (b) wear(b.dataset.look, want.tone); b = e.target.closest && e.target.closest('[data-tone-set]'); if (b) wear(want.skin, b.dataset.toneSet); });
  document.addEventListener('keydown', function (e) { var b = e.target.closest && e.target.closest('[role="radio"][data-look]'), by = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!b || !by) return; var all = [].slice.call(b.parentNode.children), to = all[(all.indexOf(b) + by + all.length) % all.length]; e.preventDefault(); to.focus(); to.click(); });
  window.addEventListener('hashchange', address); carry();
  if (mark()) { address(); var at = bare(location.hash).slice(1), el = at && document.getElementById(at); if (el) setTimeout(function () { el.scrollIntoView(); }, 0); }
})();

// The bar at the top of every page, and rows of choices. Both work without the drawing.
(function () {
  'use strict';
  var bar = document.querySelector('[data-bar]');
  var solid = function () { bar.classList.toggle('is-solid', window.scrollY > 24); };
  window.addEventListener('scroll', solid, { passive: true }); solid();
  // Download shows in the bar only while no other download button is on screen.
  var others = [].slice.call(document.querySelectorAll('[data-store]')), join = bar.querySelector('.join'), seen = new Set();
  function away(el) { var d = document.documentElement.classList.contains('is-staged') && el.closest('.words'); return d && !d.classList.contains('is-on'); } // on the home page only the section showing counts
  function show() { var on = !others.some(function (o) { return seen.has(o) && !away(o); }); bar.classList.toggle('has-join', on); join.tabIndex = on ? 0 : -1; }
  if (!join) bar.classList.add('is-early'); // before the app is released there is no download button
  else if (!others.length || !('IntersectionObserver' in window)) show();
  else {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); }); show(); });
    others.forEach(function (o) { io.observe(o); }); document.addEventListener('scene', show);
  }
  // The app's screens on How it works: a tap on the phone goes where it goes in the app.
  function tour(to) { [].forEach.call(document.querySelectorAll('.is-tour [data-show]'), function (e) { e.dataset.show = to; }); [].forEach.call(document.querySelectorAll('[data-shot]'), function (e) { e.inert = e.dataset.shot !== to; }); }
  if (document.querySelector('.is-tour')) {
    var open = function (to) { var b = document.querySelector('[data-seg="tour"] [data-v="' + to + '"]'); if (b) b.click(); return !!b; };
    document.querySelector('.phone[data-show]').addEventListener('click', function (e) { var b = e.target.closest('[data-go]'); if (b) { e.currentTarget.classList.add('is-used'); open(b.dataset.go); } });
    tour('today'); var asked = location.hash.slice(1).replace(/~.*$/, ''); setTimeout(function () { if (/^(record|today|cycle|progress)$/.test(asked) && open(asked)) document.getElementById('tour').scrollIntoView(); }, 0);
  }
  [].forEach.call(document.querySelectorAll('[data-seg]'), function (seg) {
    var all = [].slice.call(seg.querySelectorAll('button'));
    all.forEach(function (b) { b.addEventListener('click', function () {
      all.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
      if (seg.dataset.seg === 'tour') tour(b.dataset.v);
      if (seg.dataset.seg === 'share') seg.nextElementSibling.dataset.share = b.dataset.v;
    }); });
  });
  // Each part of a page rises gently the first time it is reached.
  if (document.body.classList.contains('sub') && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var parts = [].slice.call(document.querySelectorAll('.top-scene > div, .row > *, .panel, .end > div, .asks, .read')), rise = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); rise.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    document.documentElement.classList.add('is-moving'); parts.forEach(function (p) { if (p.getBoundingClientRect().top < window.innerHeight * 0.9) return; /* what is on screen already stays put */ p.classList.add('rise'); rise.observe(p); });
  }
})();
