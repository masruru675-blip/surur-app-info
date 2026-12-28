// The app's revision cycle, for whichever juz someone picks: the same lengths, split and wording as the app. A day is about half a juz at most.
(function () {
  'use strict';
  var Q = window.SururQuran, L = window.SururLines, N = Q.TOTAL, fresh = new Uint8Array(N), shared = new Uint8Array(N), upTo = new Int32Array(N + 1), share = [], at = [];
  for (var i = 0; i < N; i++) { var v = L.AYAHS.charCodeAt(i) - 48; fresh[i] = v >> 1; shared[i] = v & 1; upTo[i + 1] = upTo[i] + fresh[i]; }
  L.PAGES.match(/.{4}/g).forEach(function (h, p) { var on = parseInt(h, 16), l = [], k; for (k = 0; k < 15; k++) if (on >> k & 1) l.push(k + 1); l.forEach(function (n) { share.push(1 / l.length); at.push([p + 1, n]); }); }); // each printed line as a part of its page, and where it is
  function join(list) { var out = []; list.forEach(function (r) { var l = out[out.length - 1]; if (l && l[1] === r[0] - 1) l[1] = r[1]; else out.push([r[0], r[1]]); }); return out; }
  function pages(list) { var used = {}, sum = 0; list.forEach(function (r) { for (var k = upTo[r[0]] - shared[r[0]]; k < upTo[r[1] + 1]; k++) if (!used[k]) { used[k] = 1; sum += share[k]; } }); return sum > 0 && sum < 0.1 ? 'less than 0.1' : (Math.floor(sum * 10 + 1e-9) / 10).toLocaleString('en-GB'); }
  function place(i) { var s = 0; while (Q.START[s + 1] <= i) s++; return [s, i - Q.START[s] + 1]; }
  function name(r) {
    var a = place(r[0]), b = place(r[1]), A = Q.NAMES[a[0]], B = Q.NAMES[b[0]];
    if (a[0] !== b[0]) return A + ' ' + a[1] + ' \u2013 ' + B + ' ' + b[1];
    return a[1] === 1 && b[1] === Q.AYAHS[a[0]] ? A + ' (complete)' : a[1] === b[1] ? A + ' ' + a[1] : A + ' ' + a[1] + '\u2013' + b[1];
  }
  function names(list, most) { var all = list.map(name); most = most || 3; return all.length <= most ? all.join(', ') : all.slice(0, most).join(', ') + ' and ' + (all.length - most) + ' more'; }
  function lines(i, first) { return fresh[i] + (first ? shared[i] : 0); }
  function first(i) { return upTo[i] - shared[i]; }
  function weigh(held) { var n = 0; held.forEach(function (r) { for (var i = r[0]; i <= r[1]; i++) n += lines(i, i === r[0]); }); return n; }
  function split(held, days) {
    var total = weigh(held), parts = [], day = 0, sum = 0; for (var d = 0; d < days; d++) parts.push([]);
    held.forEach(function (r) { for (var i = r[0]; i <= r[1]; i++) {
      while (day < days - 1 && parts[day].length && sum >= total * (day + 1) / days) day++;
      var p = parts[day], l = p[p.length - 1]; if (l && l[1] === i - 1) l[1] = i; else p.push([i, i]); sum += lines(i, i === r[0]);
    } });
    return parts;
  }
  window.SururCycle = {
    // Passages are [first, last], counting from 0. How they are named, measured, joined and shared out over days, as the app does it.
    name: names, pages: pages, join: function (list) { return join(list.slice().sort(function (a, b) { return a[0] - b[0]; })); }, split: split,
    from: function (r) { return at[first(r[0])][0]; }, to: function (r) { return at[upTo[r[1] + 1] - 1][0]; }, // its first and last page
    // How many days a pass takes at so many pages a day: 120 at most.
    length: function (held, pagesADay) { return Math.max(1, Math.min(120, Math.ceil(weigh(held) / (pagesADay * 15)))); },
    place: function (r) { var a = at[first(r[0])], b = at[upTo[r[1] + 1] - 1]; return a[0] !== b[0] ? 'page ' + a[0] + ', line ' + a[1] + ' \u2013 page ' + b[0] + ', line ' + b[1] : a[1] === b[1] ? 'page ' + a[0] + ', line ' + a[1] : 'page ' + a[0] + ', lines ' + a[1] + '\u2013' + b[1]; },
    page: function (p) { var a = -1, b = 0; for (var i = 0; i < N; i++) if (at[upTo[i + 1] - 1][0] >= p && at[first(i)][0] <= p) { if (a < 0) a = i; b = i; } return [a, b]; },
    /** `juz`: numbers from 1 to 30, in order. Ayahs count from 0. `length` is how many days the pass takes, when it is one of `choices`: those with half a juz a day at most. */
    plan: function (juz, length) {
      var held = join(juz.map(Q.juzRange)), total = weigh(held);
      var days = [7, 10, 14, 30].filter(function (d) { return total / d <= 150; })[0] || Math.ceil(total / 150), choices = [7, 10, 14, 30, 60, 90, 120].filter(function (d) { return total / d <= 150; }).slice(0, 4); if (choices.indexOf(length) >= 0) days = length; var parts = split(held, days);
      return { days: days, choices: choices, parts: parts, held: held, name: names(held), pages: pages(held), next: [1, 2, 3].map(function (d) { return { name: names(parts[d]), pages: pages(parts[d]) }; }), today: { ranges: parts[0], name: names(parts[0]), pages: pages(parts[0]), from: place(parts[0][0][0])[0] + 1, to: place(parts[0][parts[0].length - 1][1])[0] + 1 } };
    }
  };
})();
