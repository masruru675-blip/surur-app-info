// Copies the app's look into the site: each skin's colours by night and by day, the pattern on its panels, its icons and title faces.
// Run from this folder when the app's skins change: node tools/look-from-app.mjs [path to the app]
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { execFileSync } from 'node:child_process';
const app = path.resolve(process.argv[2] || '../surur'), read = (f) => fs.readFileSync(path.join(app, f), 'utf8');
const ts = createRequire(import.meta.url)(path.join(app, 'node_modules/typescript'));
const { SKINS, SKIN_GARDENS } = await import(path.join(app, 'src/theme/skins.ts')), { TEXTURE_DRIFTS } = await import(path.join(app, 'src/theme/feel.ts'));

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), hex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
const mix = (a, b, k) => hex(rgb(a).map((v, i) => v + (rgb(b)[i] - v) * k));
const light = (h) => { const [r, g, b] = rgb(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

// The panels' patterns, drawn by the app's own code.
const source = read('src/components/GeometricTexture.tsx'), from = source.indexOf('/** The eight-fold khatam lattice'), rest = source.indexOf('/** An eight-point star path'), end = source.indexOf('/**\n * The current skin');
const tiles = new Function(ts.transpileModule(source.slice(from, source.indexOf('function drawLayer')) + source.slice(rest, end) + '\nfunction periodOf(k) { const s = 44, r = s * 0.42; return { khatam: [s, s], stars: [354, 320], lattice: [r * Math.sqrt(3), r * 3], rosette: [s * 1.5, s * 3], waves: [s, s * 0.6] }[k]; }',
  { compilerOptions: { target: 'ES2020' } }).outputText + '\nreturn { khatam, stars: starField, lattice: hexLattice, rosette: rosettes, waves, periodOf };')();
function texture(skin, palette) {
  const { kind, opacity, tone } = skin.texture, [w, h] = tiles.periodOf(kind), drift = TEXTURE_DRIFTS[kind], o = Math.min(1, opacity * drift.strength), color = tone === 'accent' ? palette.spineLearning : palette.textOnDeep, filled = kind === 'stars' || kind === 'rosette';
  const list = kind === 'stars' ? tiles.stars(w, h, o, true).filter((t) => t.key[0] === 's') : tiles[kind](w * 2, h * 2, 44, o, true);
  const body = list.map((t) => `<path d="${t.d.replace(/(\d+\.\d)\d+/g, '$1')}"${filled ? ` fill-opacity="${t.o.toFixed(2)}"` : ''}/>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w.toFixed(2)}" height="${h.toFixed(2)}" viewBox="0 0 ${w.toFixed(2)} ${h.toFixed(2)}"><g ${filled ? `fill="${color}"` : `fill="none" stroke="${color}" stroke-opacity="${o.toFixed(2)}"`}>${body}</g></svg>`;
  const go = { khatam: [-w, h], stars: [-w, 0], lattice: [w, 0], rosette: [0, h], waves: [w, 0] }[kind], ms = Math.hypot(...go) / drift.speed;
  return `--tex: url("data:image/svg+xml,${encodeURIComponent(svg).replace(/%20/g, ' ').replace(/%3D/g, '=').replace(/%3A/g, ':').replace(/%2F/g, '/').replace(/%2C/g, ',').replace(/%22/g, "'")}"); --tex-w: ${(w / 16).toFixed(4)}em; --tex-h: ${(h / 16).toFixed(4)}em; --tex-x: ${(go[0] / 16).toFixed(4)}em; --tex-y: ${(go[1] / 16).toFixed(4)}em; --tex-s: ${ms.toFixed(1)}s;`;
}
const FACE = { LiterataSemibold: ['Literata', 600], LiterataRegular: ['Literata', 400], SourceSansSemibold: ['Source Sans 3', 600], SourceSansMedium: ['Source Sans 3', 500], NewsreaderRegular: ['Newsreader', 400] };
const APP = { canvas: 'canvas', top: 'surfacePrimary', low: 'surfaceSecondary', read: 'surfaceReading', deep: 'recommendation', night: 'deepNight', ink: 'textPrimary', soft: 'textSecondary', faint: 'textTertiary', arabic: 'textArabic', on: 'textOnDeep', 'on-soft': 'textOnDeepSecondary', line: 'divider', 'line-strong': 'dividerStrong', act: 'primaryAction', 'on-act': 'primaryActionForeground', tab: 'activeNavigation', 'on-tab': 'activeNavigationForeground', 'off-tab': 'inactiveNavigationForeground', link: 'linkAction', gold: 'focusIndicator', known: 'statusMemorised', track: 'spineTrack', mark: 'spineMemorised', new: 'spineLearning', revision: 'revisionInk', memorised: 'memorisationInk', recitation: 'recitationInk' };
let css = '/* Made by tools/look-from-app.mjs from the app\'s own skins. Do not edit by hand. */\n', sky = {}, names = new Set();
for (const skin of Object.values(SKINS)) {
  const face = FACE[skin.type.display]; if (!face) throw new Error('No site font for ' + skin.type.display);
  css += `:root[data-skin="${skin.id}"] { --display: "${face[0]}", ${face[0] === 'Source Sans 3' ? '-apple-system, sans-serif' : 'Georgia, serif'}; --display-weight: ${face[1]}; --a-corner: ${skin.feel.corner / 16}em; ${texture(skin, skin.palettes.dark)} }\n`;
  for (const [tone, mode] of [['night', 'dark'], ['day', 'light']]) {
    const p = skin.palettes[mode], ground = SKIN_GARDENS[skin.id][mode === 'dark' ? 'night' : 'day'].path, night = mode === 'dark'; (sky[skin.id] ||= {})[tone] = ground;
    const site = { canvas: ground, title: p.textPrimary, text: p.textSecondary, link: p.linkAction, gold: night ? p.spineLearning : mix(p.focusIndicator, p.textPrimary, 0.4), line: mix(ground, night ? p.linkAction : p.textSecondary, night ? 0.24 : 0.28), fill: mix(ground, p.linkAction, night ? 0.13 : 0.04), surface: night ? mix(ground, p.canvas, 0.55) : p.surfacePrimary, go: night ? p.spineMemorised : p.primaryAction, 'on-go': night ? p.recommendation : p.onPrimaryAction, petal: p.linkAction, arabic: p.textArabic };
    for (const [k, on] of [['title', 'canvas'], ['text', 'canvas'], ['link', 'canvas'], ['gold', 'canvas'], ['on-go', 'go'], ['text', 'fill'], ['text', 'surface']]) { const c = contrast(site[k], site[on]); if (c < 4.5) console.log('low contrast', skin.id, tone, k, 'on', on, c.toFixed(2)); }
    Object.keys(site).forEach((k) => names.add('--' + k)); Object.keys(APP).forEach((k) => names.add('--a-' + k));
    css += `:root[data-skin="${skin.id}"][data-tone="${tone}"] { color-scheme: ${night ? 'dark' : 'light'}; ${Object.entries(site).map(([k, v]) => `--${k}: ${v};`).join(' ')} ${Object.entries(APP).map(([k, v]) => { if (!p[v]) throw new Error('Missing ' + v); return `--a-${k}: ${p[v]};`; }).join(' ')} }\n`;
  }
}
// Registered as colours, so a new skin or time of day fades in everywhere at once.
css += [...names].map((n) => `@property ${n} { syntax: "<color>"; inherits: true; initial-value: #1A2036; }`).join('\n') + `\n:root.is-turning { transition: ${[...names].map((n) => n + ' .5s').join(', ')}; }\n:root.is-turning.is-bare { transition: ${[...names].filter((n) => !n.startsWith('--a-')).map((n) => n + ' .5s').join(', ')}; }\n`;
fs.writeFileSync('assets/skins.css', css);

// Emblems people choose, and the app's icons and title faces.
const { EMBLEM_ART } = await import('data:text/javascript,' + encodeURIComponent(ts.transpileModule(read('src/components/emblem-paths.ts'), { compilerOptions: { target: 'ES2020', module: 'ESNext' } }).outputText));
const tones = read('src/theme/tokens.ts').match(/emblemTones = Object\.freeze\((\{[\s\S]*?\}) as const\)/)[1];
const glyphs = JSON.parse(read('node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/glyphmaps/Ionicons.json'));
const ICONS = ['notifications-outline', 'leaf-outline', 'checkmark-circle', 'chevron-forward', 'chevron-back', 'close', 'add', 'sunny', 'sunny-outline', 'moon', 'analytics', 'analytics-outline', 'people', 'people-outline', 'person-outline', 'options-outline', 'book-outline', 'ellipsis-horizontal', 'list', 'list-outline', 'grid-outline', 'document-outline', 'cloud-offline-outline', 'chevron-down', 'arrow-forward', 'add-circle-outline', 'sparkles-outline', 'repeat-outline', 'create-outline', 'checkmark-done-outline', 'ellipse-outline', 'person', 'leaf'];
fs.writeFileSync('tools/look.json', JSON.stringify({ sky, icons: Object.fromEntries(ICONS.map((n) => { if (!glyphs[n]) throw new Error('No icon ' + n); return [n, glyphs[n].toString(16)]; })), emblems: EMBLEM_ART, tones: new Function('return ' + tones)() }) + '\n');
execFileSync('python3', ['-c', `
import sys
from fontTools import subset
app, codes = sys.argv[1], sys.argv[2]
latin = "U+20-7E,U+A0-FF,U+100-17F,U+1E24,U+1E25,U+1E62,U+1E63,U+1E6C,U+1E6D,U+2010-2015,U+2018-201D,U+2022,U+2026,U+2032,U+203A,U+2192"
for src, out, uni in [("node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Ionicons.ttf", "icons.woff", codes), ("node_modules/@expo-google-fonts/newsreader/400Regular/Newsreader_400Regular.ttf", "newsreader-400.woff", latin), ("assets/fonts/SourceSans3-Medium.ttf", "source-sans-3-500.woff", latin)]:
    subset.main([app + "/" + src, "--unicodes=" + uni, "--flavor=woff", "--layout-features=kern,liga,lnum,pnum,tnum,ccmp,locl,mark", "--output-file=assets/fonts/" + out])
`, app, ICONS.map((n) => 'U+' + glyphs[n].toString(16)).join(',')], { stdio: 'inherit' });
fs.copyFileSync(path.join(app, 'assets/fonts/Newsreader-OFL.txt'), 'assets/fonts/Newsreader-OFL.txt');
console.log('assets/skins.css', fs.statSync('assets/skins.css').size, 'bytes', sky);
