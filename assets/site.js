// The bar at the top of every page. It works without the 3D garden.
(function () {
  'use strict';
  var bar = document.querySelector('[data-bar]');
  if (!bar) return;
  var solid = function () { bar.classList.toggle('is-solid', window.scrollY > 40); };
  window.addEventListener('scroll', solid, { passive: true }); solid();
  // Download shows in the bar only while no other download button is on screen.
  var others = [].slice.call(document.querySelectorAll('[data-store]')), join = bar.querySelector('.gs-join'), seen = new Set();
  function show() { var on = seen.size === 0; bar.classList.toggle('has-join', on); join.tabIndex = on ? 0 : -1; }
  if (!others.length || !('IntersectionObserver' in window)) { show(); return; }
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); }); show(); });
  others.forEach(function (o) { io.observe(o); });
})();

// A row of choices, one pressed at a time. The sharing example is plain text, so it works without the garden.
(function () {
  'use strict';
  [].forEach.call(document.querySelectorAll('[data-seg]'), function (seg) {
    var all = [].slice.call(seg.querySelectorAll('button'));
    all.forEach(function (b) { b.addEventListener('click', function () {
      all.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
      if (seg.dataset.seg === 'share') seg.nextElementSibling.dataset.share = b.dataset.v;
    }); });
  });
})();
