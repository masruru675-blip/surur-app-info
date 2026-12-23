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
    tour('today'); var asked = location.hash.slice(1); setTimeout(function () { if (/^(record|today|cycle|progress)$/.test(asked) && open(asked)) document.getElementById('tour').scrollIntoView(); }, 0);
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
