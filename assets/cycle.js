// The app's revision cycle, for whichever juz someone picks: the same lengths, split and wording as the app. A day is about half a juz at most.
(function () {
  'use strict';
  var Q = window.SururQuran, L = window.SururLines, N = Q.TOTAL, fresh = new Uint8Array(N), shared = new Uint8Array(N), upTo = new Int32Array(N + 1), share = [];
  for (var i = 0; i < N; i++) { var v = L.AYAHS.charCodeAt(i) - 48; fresh[i] = v >> 1; shared[i] = v & 1; upTo[i + 1] = upTo[i] + fresh[i]; }
  L.PAGES.split('').forEach(function (h) { var n = parseInt(h, 16); for (var k = 0; k < n; k++) share.push(1 / n); }); // each printed line as a part of its page
  function join(list) { var out = []; list.forEach(function (r) { var l = out[out.length - 1]; if (l && l[1] === r[0] - 1) l[1] = r[1]; else out.push([r[0], r[1]]); }); return out; }
  function pages(list) { var used = {}, sum = 0; list.forEach(function (r) { for (var k = upTo[r[0]] - shared[r[0]]; k < upTo[r[1] + 1]; k++) if (!used[k]) { used[k] = 1; sum += share[k]; } }); return (Math.floor(sum * 10 + 1e-9) / 10).toLocaleString('en-GB'); }
  function place(i) { var s = 0; while (Q.START[s + 1] <= i) s++; return [s, i - Q.START[s] + 1]; }
  function name(r) {
    var a = place(r[0]), b = place(r[1]), A = Q.NAMES[a[0]], B = Q.NAMES[b[0]];
    if (a[0] !== b[0]) return A + ' ' + a[1] + ' \u2013 ' + B + ' ' + b[1];
    return a[1] === 1 && b[1] === Q.AYAHS[a[0]] ? A + ' (complete)' : a[1] === b[1] ? A + ' ' + a[1] : A + ' ' + a[1] + '\u2013' + b[1];
  }
  function names(list) { var all = list.map(name); return all.length <= 3 ? all.join(', ') : all.slice(0, 3).join(', ') + ' and ' + (all.length - 3) + ' more'; }
  window.SururCycle = {
    /** `juz`: numbers from 1 to 30, in order. Ayahs count from 0. */
    plan: function (juz) {
      var held = join(juz.map(Q.juzRange)), total = 0, parts = [];
      function lines(i, first) { return fresh[i] + (first ? shared[i] : 0); }
      held.forEach(function (r) { for (var i = r[0]; i <= r[1]; i++) total += lines(i, i === r[0]); });
      var days = [7, 10, 14, 30].filter(function (d) { return total / d <= 150; })[0] || Math.ceil(total / 150), day = 0, sum = 0; for (var d = 0; d < days; d++) parts.push([]);
      held.forEach(function (r) { for (var i = r[0]; i <= r[1]; i++) {
        while (day < days - 1 && parts[day].length && sum >= total * (day + 1) / days) day++;
        var p = parts[day], l = p[p.length - 1]; if (l && l[1] === i - 1) l[1] = i; else p.push([i, i]); sum += lines(i, i === r[0]);
      } });
      return { days: days, held: held, name: names(held), pages: pages(held), next: [1, 2].map(function (d) { return { name: names(parts[d]), pages: pages(parts[d]) }; }), today: { ranges: parts[0], name: names(parts[0]), pages: pages(parts[0]), from: place(parts[0][0][0])[0] + 1, to: place(parts[0][parts[0].length - 1][1])[0] + 1 } };
    }
  };
})();
