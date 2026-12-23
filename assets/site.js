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
  [].forEach.call(document.querySelectorAll('[data-seg]'), function (seg) {
    var all = [].slice.call(seg.querySelectorAll('button'));
    all.forEach(function (b) { b.addEventListener('click', function () {
      all.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
      if (seg.dataset.seg === 'share') seg.nextElementSibling.dataset.share = b.dataset.v;
    }); });
  });
})();
