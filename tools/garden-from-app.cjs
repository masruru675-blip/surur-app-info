// Copies the garden's layout rules, plant shapes and colours out of the app, so the website draws the same garden.
// Run from this folder when the app's garden changes: node tools/garden-from-app.cjs [path to the app]
const fs = require('fs'), path = require('path'), app = path.resolve(process.argv[2] || '../surur');
const ts = require(path.join(app, 'node_modules/typescript'));
const read = (f) => fs.readFileSync(path.join(app, 'src', f), 'utf8');
const js = (s) => ts.transpileModule(s, { compilerOptions: { target: 'ES2017', module: 'ESNext', removeComments: true } }).outputText.replace(/^export /gm, '').replace(/^import .*$/gm, '').trim();
function part(source, from, to) { const a = source.indexOf(from), b = to ? source.indexOf(to, a) : source.length; if (a < 0 || b < 0) throw new Error('Not found in the app: ' + (a < 0 ? from : to)); return source.slice(a, b); }

const fit = js(read('domain/garden-fit.ts')).replace(/ROW_MOST = 12/, 'ROW_MOST = 12, WIDE_ROW = 24').replace(/j - ROW_MOST/, 'j - (w > h ? WIDE_ROW : ROW_MOST)');
const grove = js(part(read('domain/garden-grove.ts'), 'const STAND', 'export type GardenView'));
const random = js(part(read('domain/garden-page.ts'), 'export function seededRandom', '\n}\n') + '\n}');
// The whole Qur'an in four parts, and how a bed travels between there and what is memorised.
const whole = read('domain/garden-whole.ts');
const four = js(part(whole, 'export function quarterCuts', '/** Every surah') + part(whole, 'export const setOff', 'export type Travel') + part(whole, 'export function travel', '/** How far a pinch')).replace(/^\s*'worklet';\n/gm, '');
const plants = read('features/garden/plants.ts');
const draw = js(part(plants, 'const oval =', 'type Draw =') + part(plants, 'const DRAW:', '/** One plant to stamp'));
const skins = js(part(read('theme/skins.ts'), 'export const SKIN_GARDENS', '/** One light over'));
const picture = read('features/garden/picture.ts');
const lattice = js('function lattice(p, kind) {\n  const c = REPEAT / 2, r = c;\n' + part(picture, 'const ring =', 'canvas.scale(FINE') + part(picture, 'for (const [x, y] of', 'const ink') + '}');
const breeze = read('features/garden/breeze.ts');
const bird = js('function bird(p, up) {\n' + part(breeze, 'p.moveTo(0.75', 'canvas.drawPath') + '}');
fs.writeFileSync('assets/garden-plan.js', `// Made by tools/garden-from-app.cjs from the app's own garden: how beds fit, where each ayah stands, the plants, and the skins' colours. Do not edit by hand.
window.SururPlan = (function () {
'use strict';
const TAU = Math.PI * 2, REPEAT = 62;
${[random, fit, grove, draw, skins, lattice, bird, four].join('\n')}
return { fitGarden, grove, seededRandom, DRAW, SKINS: SKIN_GARDENS, lattice, bird, quarterCuts, setOff, travel, REPEAT };
})();
`);
console.log('assets/garden-plan.js', fs.statSync('assets/garden-plan.js').size, 'bytes');
