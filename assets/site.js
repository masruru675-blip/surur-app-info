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
    [].forEach.call(document.querySelectorAll('[data-look]'), function (b) { b.setAttribute(b.getAttribute('role') === 'radio' ? 'aria-checked' : 'aria-pressed', b.dataset.look === d.skin); });
  }
  // Every plant is a tree but the roses, so the words follow the garden.
  function words() { var w = d.skin === 'ward' ? 'rose' : 'tree'; [].forEach.call(document.querySelectorAll('[data-word]'), function (e) { e.textContent = e.dataset.word === 'one' ? w : w + 's'; }); }
  var FACE = { qiyam: '600 20px Literata', riwaya: '400 20px Literata', hajar: '600 20px "Source Sans 3"', ward: '400 20px Newsreader', bahr: '500 20px "Source Sans 3"' }, turn = 0, want = { skin: d.skin, tone: d.tone }; // what was asked for last, which a font may still be holding up
  function wear(skin, tone) {
    want = { skin: skin, tone: tone }; if (skin === d.skin && tone === d.tone && !turn) return; var id = ++turn; document.dispatchEvent(new CustomEvent('look', { detail: { skin: skin, tone: tone } }));
    function put() { if (id !== turn) return; turn = 0; root.classList.add('is-turning'); clearTimeout(timer); timer = setTimeout(function () { root.classList.remove('is-turning'); }, 620); void root.offsetWidth; d.skin = skin; d.tone = tone; carry(); words(); address(); document.dispatchEvent(new Event('worn')); }
    // The skin's own title face first, so the headings change once.
    if (skin === d.skin || !document.fonts || !document.fonts.load) put(); else Promise.race([document.fonts.load(FACE[skin]), new Promise(function (r) { setTimeout(r, 600); })]).then(put, put);
  }
  if (moon) { moon.hidden = false; moon.addEventListener('click', function () { wear(want.skin, want.tone === 'day' ? 'night' : 'day'); }); }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-look]'); if (b) wear(b.dataset.look, want.tone); b = e.target.closest && e.target.closest('[data-tone-set]'); if (b) wear(want.skin, b.dataset.toneSet); });
  document.addEventListener('keydown', function (e) { var b = e.target.closest && e.target.closest('[role="radio"][data-look]'), by = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!b || !by) return; var all = [].slice.call(b.parentNode.children), to = all[(all.indexOf(b) + by + all.length) % all.length]; e.preventDefault(); to.focus(); to.click(); });
  // The skin button on every page opens the five to choose from, and they stay open while they are tried.
  var opener = document.querySelector('[data-skins-open]'), box = document.getElementById('skins');
  function wardrobe(on) { if (box.hidden === !on) return; box.hidden = !on; opener.setAttribute('aria-expanded', on); if (on) { root.classList.add('is-faced'); document.dispatchEvent(new Event('wardrobe')); } }
  function outside(e) { return !box.hidden && !(e.target.closest && e.target.closest('.wardrobe, .wearing, .tone')); }
  if (opener) {
    opener.hidden = false; opener.addEventListener('click', function () { wardrobe(box.hidden); });
    document.addEventListener('pointerdown', function (e) { if (outside(e)) wardrobe(false); }, true); document.addEventListener('focusin', function (e) { if (outside(e)) wardrobe(false); }); document.addEventListener('scene', function () { wardrobe(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden) { wardrobe(false); opener.focus(); } });
  }
  document.addEventListener('wear', function (e) { wear(e.detail.skin || want.skin, e.detail.tone || want.tone); }); // from the sample phone
  window.addEventListener('hashchange', address); carry(); words();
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
  // What folds open, and a card whose tabs hold more or less, grows and shrinks to its new height instead of jumping there.
  var still = matchMedia('(prefers-reduced-motion: reduce)');
  function stretch(e, from, to, then) {
    if (e.stretching) e.stretching.cancel(); if (!e.animate || still.matches || from === to) { if (then) then(); return; }
    e.style.overflow = 'hidden'; var a = e.stretching = e.animate([{ height: from + 'px' }, { height: to + 'px' }], { duration: 340, easing: 'cubic-bezier(.2, .7, .2, 1)' });
    a.onfinish = function () { e.stretching = null; e.style.overflow = ''; if (then) then(); }; a.oncancel = function () { e.style.overflow = ''; };
  }
  [].forEach.call(document.querySelectorAll('details'), function (d) {
    var group = d.getAttribute('name'), head = d.querySelector('summary'); d.removeAttribute('name'); if (group) d.dataset.group = group; // one open at a time, folded here so the last one can close gently
    function fold() { d.folding = true; d.classList.add('is-folding'); stretch(d, d.offsetHeight, head.offsetHeight + d.offsetHeight - d.clientHeight, function () { d.open = d.folding = false; d.classList.remove('is-folding'); }); }
    d.fold = fold;
    head.addEventListener('click', function (e) {
      e.preventDefault(); if (d.open && !d.folding) return fold();
      if (group) [].forEach.call(document.querySelectorAll('details[data-group="' + group + '"]'), function (o) { if (o !== d && o.open && !o.folding) o.fold(); });
      var from = d.offsetHeight; if (d.stretching) { d.stretching.cancel(); d.stretching = null; } d.folding = false; d.classList.remove('is-folding'); d.open = true; stretch(d, from, d.offsetHeight);
    });
  });
  [].forEach.call(document.querySelectorAll('[data-seg]:not([data-seg="tour"])'), function (seg) {
    var all = [].slice.call(seg.querySelectorAll('button'));
    all.forEach(function (b) { b.addEventListener('click', function () {
      all.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
      if (seg.dataset.seg === 'share') { var card = seg.nextElementSibling, from = card.offsetHeight; if (card.stretching) { card.stretching.cancel(); card.stretching = null; } card.dataset.share = b.dataset.v; stretch(card, from, card.offsetHeight); }
    }); });
  });
  [].forEach.call(document.querySelectorAll('[data-today]'), function (e) { e.textContent = ' \u00b7 ' + new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); });
  // The app screens on a page wait at their first frame, and play once they are reached.
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io2 = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.remove('is-held'); io2.unobserve(e.target); } }); }, { threshold: 0.35 });
    [].forEach.call(document.querySelectorAll('.glimpse .step, .glimpse .is-classes'), function (e) { e.classList.add('play', 'is-held'); io2.observe(e); });
  }
  // Each part of a page rises gently the first time it is reached.
  if (document.body.classList.contains('sub') && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var parts = [].slice.call(document.querySelectorAll('.top-scene > div, .row > *, .ledger dl > div, .is-help > div, .group, .end > div, .read')), rise = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); rise.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    document.documentElement.classList.add('is-moving'); parts.forEach(function (p) { if (p.getBoundingClientRect().top < window.innerHeight * 0.9) return; /* what is on screen already stays put */ p.classList.add('rise'); rise.observe(p); });
  }
})();
