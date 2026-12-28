// Makes assets/cycle-data.js: how many printed lines each ayah takes, from the app's verified 15-line Madani layout. No Qur'an text.
// Run from the repository root, with the app beside it:  node tools/cycle-from-app.mjs
// It then checks assets/cycle.js against the app's own revision cycle for many choices of juz.
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
const APP = path.resolve(process.env.SURUR_APP ?? '../surur');
const { mushafLayout, ayahNewLines, formatRangePosition } = await import(APP + '/src/domain/mushaf.ts');
const { splitIntoCycle, lengthForPages, CYCLE_LENGTHS, PAGES_A_DAY } = await import(APP + '/src/domain/revision-cycle.ts');
const { amountIn } = await import(APP + '/src/domain/progress-units.ts');
const { describeSelection } = await import(APP + '/src/domain/quran-labels.ts');
const { pagePlace } = await import(APP + '/src/domain/range-pick.ts');
const M = 'madani_15', L = mushafLayout(M), per = L.linesPerPage;
let ayahs = '', on = Array(L.pages).fill(0), seen = new Set();
L.ayahGlobalLines.forEach((lines, i) => {
  const fresh = ayahNewLines(i + 1, i ? i : null, M), shared = fresh < lines.length ? 1 : 0;
  ayahs += String.fromCharCode(48 + fresh * 2 + shared);
  lines.forEach((l) => { if (!seen.has(l)) { seen.add(l); on[Math.floor((l - 1) / per)] |= 1 << (l - 1) % per; } });
});
if (/['\\]/.test(ayahs)) ayahs = ayahs.replace(/\\/g, '\\\\');
fs.writeFileSync('assets/cycle-data.js', `// Made by tools/cycle-from-app.mjs from the app's 15-line Madani page layout (Quran Foundation API, KFGQPC V2). Do not edit by hand.\n// AYAHS: for each ayah, its new printed lines times two, plus one if it starts on the line before it ends. PAGES: which of the 15 lines on each page hold text, as four hex digits a page.\nwindow.SururLines = { AYAHS: '${ayahs}', PAGES: '${on.map((n) => n.toString(16).padStart(4, '0')).join('')}' };\n`);

const w = { window: {} }; vm.createContext(w);
for (const f of ['quran-data', 'cycle-data', 'cycle']) vm.runInContext(fs.readFileSync(`assets/${f}.js`, 'utf8'), w);
const { SururCycle: C, SururQuran: Q } = w.window;
const surahs = Q.AYAHS.map((n, i) => ({ number: i + 1, name_transliterated: Q.NAMES[i], first_ayah_id: Q.START[i] + 1, last_ayah_id: Q.START[i + 1], ayah_count: n }));
const sets = [[30], [28, 29, 30], [1], [1, 30], [2, 9, 17], Array.from({ length: 30 }, (_, i) => i + 1), [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25, 27, 29]];
let r = 7; for (let i = 0; i < 300; i++) { const s = []; for (let j = 1; j <= 30; j++) { r = (r * 48271) % 2147483647; if (r % 100 < 5 + (i % 90)) s.push(j); } if (s.length) sets.push(s); }
const same = (a, b, at = '') => { if (a !== b) throw new Error(`${at}: ${a} is not ${b}`); };
for (let p = 1; p <= L.pages; p++) { const a = C.page(p), b = pagePlace(p, M); same(a[0] + 1, b.firstAyahId, 'Page ' + p); same(a[1] + 1, b.lastAyahId, 'Page ' + p); }
for (let i = 0, q = 11; i < 3000; i++) { q = (q * 48271) % 2147483647; const a = q % 6236, b = Math.min(6235, a + (q >> 8) % (i % 3 ? 40 : 400)); same(C.place([a, b]), formatRangePosition({ startAyahId: a + 1, endAyahId: b + 1 }, M), 'Place'); if (i < 400 && b < 6200) { const c = Math.min(6235, b + 5), list = [[a, b], [c, Math.min(6235, c + 9)], [0, 3]], ids = list.map(([x, y]) => ({ startAyahId: x + 1, endAyahId: y + 1 })); same(C.name(C.join(list), 2), describeSelection(ids, surahs, 2), 'Name'); same(C.pages([[a, b]]), amountIn('pages', [ids[0]], M).text, 'Pages'); same(C.split([[a, b]], 13).map((x) => C.name(x) || 'Nothing selected').join('|'), splitIntoCycle([ids[0]], 13, (id, prev) => ayahNewLines(id, prev, M)).map((d) => describeSelection(d.ranges, surahs)).join('|'), 'Split'); } }
let most = 0;
for (const juz of sets) {
  const ranges = []; juz.forEach((j) => { const [a, b] = Q.juzRange(j); ranges.push({ startAyahId: a + 1, endAyahId: b + 1 }); });
  let lines = 0; const merged = []; for (const x of ranges) { const l = merged.at(-1); if (l && l.endAyahId === x.startAyahId - 1) l.endAyahId = x.endAyahId; else merged.push({ ...x }); }
  for (const x of merged) for (let id = x.startAyahId; id <= x.endAyahId; id++) lines += ayahNewLines(id, id === x.startAyahId ? null : id - 1, M);
  const mine = C.plan(juz), fits = [7, 10, 14, 30].find((d) => lines / d <= 150), days = fits ?? lengthForPages(lines, 10, per);
  const theirs = splitIntoCycle(ranges, days, (id, prev) => ayahNewLines(id, prev, M)), all = amountIn('pages', ranges, M).text;
  same(mine.days, days, juz); same(mine.pages, all, juz);
  const t = theirs[0].ranges; same(mine.today.name, describeSelection(t, surahs)); same(mine.today.pages, amountIn('pages', t, M).text);
  most = Math.max(most, amountIn('pages', t, M).value);
}
// What the revision planner shows (assets/planner.js), for every length the app offers.
let plans = 0;
const surah = (n) => [Q.START[n - 1], Q.START[n] - 1], weight = (id, prev) => ayahNewLines(id, prev, M);
const chosen = { 'Juz 30': [Q.juzRange(30)], 'Several surahs': [18, 36, 55, 56, 67].map(surah), 'Al-Kawthar': [surah(108)], 'Al-Baqara': [surah(2)], 'Juz 30 and Al-Mulk': [surah(67), Q.juzRange(30)], 'Every other surah': Array.from({ length: 57 }, (_, i) => surah(i * 2 + 1)), 'The whole Qur\u2019an': [[0, 6235]] };
for (const [what, picked] of Object.entries(chosen)) {
  const held = C.join(picked), ids = held.map(([a, b]) => ({ startAyahId: a + 1, endAyahId: b + 1 })); let total = 0; for (const x of ids) for (let id = x.startAyahId; id <= x.endAyahId; id++) total += weight(id, id === x.startAyahId ? null : id - 1);
  for (const n of PAGES_A_DAY) same(C.length(held, n), lengthForPages(total, n, per), `${what}, ${n} pages a day`);
  for (const days of [...CYCLE_LENGTHS, ...PAGES_A_DAY.map((n) => lengthForPages(total, n, per))]) {
    const mine = C.split(held, days), theirs = splitIntoCycle(ids, days, weight); same(mine.length, theirs.length, what); plans++;
    theirs.forEach((d, i) => { const at = `${what}, day ${i + 1} of ${days}`; same(JSON.stringify(mine[i].map(([a, b]) => [a + 1, b + 1])), JSON.stringify(d.ranges.map((x) => [x.startAyahId, x.endAyahId])), at); same(C.name(mine[i], 999), d.ranges.length ? describeSelection(d.ranges, surahs, 999) : '', at); if (d.ranges.length) same(C.pages(mine[i]), amountIn('pages', d.ranges, M).text, at); });
    for (const r of mine.flat()) { const l = L.ayahGlobalLines; same(C.from(r), Math.floor((l[r[0]][0] - 1) / per) + 1, 'First page'); same(C.to(r), Math.floor((l[r[1]].at(-1) - 1) / per) + 1, 'Last page'); }
  }
}
console.log(`${plans} plans of the revision planner match the app, day by day.`);
console.log(`${sets.length} choices of juz match the app. The longest day shown is ${most} pages.`);
