// Makes assets/cycle-data.js: how many printed lines each ayah takes, from the app's verified 15-line Madani layout. No Qur'an text.
// Run from the repository root, with the app beside it:  node tools/cycle-from-app.mjs
// It then checks assets/cycle.js against the app's own revision cycle for many choices of juz.
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
const APP = path.resolve(process.env.SURUR_APP ?? '../surur');
const { mushafLayout, ayahNewLines } = await import(APP + '/src/domain/mushaf.ts');
const { splitIntoCycle, lengthForPages } = await import(APP + '/src/domain/revision-cycle.ts');
const { amountIn } = await import(APP + '/src/domain/progress-units.ts');
const { describeSelection } = await import(APP + '/src/domain/quran-labels.ts');
const M = 'madani_15', L = mushafLayout(M), per = L.linesPerPage;
let ayahs = '', on = Array(L.pages).fill(0), seen = new Set();
L.ayahGlobalLines.forEach((lines, i) => {
  const fresh = ayahNewLines(i + 1, i ? i : null, M), shared = fresh < lines.length ? 1 : 0;
  ayahs += String.fromCharCode(48 + fresh * 2 + shared);
  lines.forEach((l) => { if (!seen.has(l)) { seen.add(l); on[Math.floor((l - 1) / per)]++; } });
});
if (/['\\]/.test(ayahs)) ayahs = ayahs.replace(/\\/g, '\\\\');
fs.writeFileSync('assets/cycle-data.js', `// Made by tools/cycle-from-app.mjs from the app's 15-line Madani page layout (Quran Foundation API, KFGQPC V2). Do not edit by hand.\n// AYAHS: for each ayah, its new printed lines times two, plus one if it starts on the line before it ends. PAGES: the lines of text on each page.\nwindow.SururLines = { AYAHS: '${ayahs}', PAGES: '${on.map((n) => n.toString(16)).join('')}' };\n`);

const w = { window: {} }; vm.createContext(w);
for (const f of ['quran-data', 'cycle-data', 'cycle']) vm.runInContext(fs.readFileSync(`assets/${f}.js`, 'utf8'), w);
const { SururCycle: C, SururQuran: Q } = w.window;
const surahs = Q.AYAHS.map((n, i) => ({ number: i + 1, name_transliterated: Q.NAMES[i], first_ayah_id: Q.START[i] + 1, last_ayah_id: Q.START[i + 1], ayah_count: n }));
const sets = [[30], [28, 29, 30], [1], [1, 30], [2, 9, 17], Array.from({ length: 30 }, (_, i) => i + 1), [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25, 27, 29]];
let r = 7; for (let i = 0; i < 300; i++) { const s = []; for (let j = 1; j <= 30; j++) { r = (r * 48271) % 2147483647; if (r % 100 < 5 + (i % 90)) s.push(j); } if (s.length) sets.push(s); }
let most = 0;
for (const juz of sets) {
  const ranges = []; juz.forEach((j) => { const [a, b] = Q.juzRange(j); ranges.push({ startAyahId: a + 1, endAyahId: b + 1 }); });
  let lines = 0; const merged = []; for (const x of ranges) { const l = merged.at(-1); if (l && l.endAyahId === x.startAyahId - 1) l.endAyahId = x.endAyahId; else merged.push({ ...x }); }
  for (const x of merged) for (let id = x.startAyahId; id <= x.endAyahId; id++) lines += ayahNewLines(id, id === x.startAyahId ? null : id - 1, M);
  const mine = C.plan(juz), fits = [7, 10, 14, 30].find((d) => lines / d <= 150), days = fits ?? lengthForPages(lines, 10, per);
  const theirs = splitIntoCycle(ranges, days, (id, prev) => ayahNewLines(id, prev, M)), all = amountIn('pages', ranges, M).text;
  const same = (a, b) => { if (a !== b) throw new Error(`Juz ${juz}: ${a} is not ${b}`); };
  same(mine.days, days); same(mine.pages, all);
  const t = theirs[0].ranges; same(mine.today.name, describeSelection(t, surahs)); same(mine.today.pages, amountIn('pages', t, M).text);
  most = Math.max(most, amountIn('pages', t, M).value);
}
console.log(`${sets.length} choices of juz match the app. The longest day shown is ${most} pages.`);
