// Surūr's garden, playable in the browser. Nothing is saved or sent: the garden lives in this tab.
// Growth rules are the app's (src/domain/garden.ts): each ayah grows from its own count of distinct
// revision days through eight stages; its light is full for 3 days and fades to nothing at 30.
// Plants never shrink. Drawing is ported from the app's garden prototypes.
// Surah names, ayah counts, juz starts, English meanings and Meccan/Medinan are from Tanzil's metadata.
(function () {
  'use strict';
  var root = document.getElementById('gd');
  if (!root) return;
  document.documentElement.classList.add('js');

  // ---------- Reference data (Tanzil) ----------
  var AYAHS = [7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];
  var NAMES = ["Al-Faatiha","Al-Baqara","Aal-i-Imraan","An-Nisaa","Al-Maaida","Al-An'aam","Al-A'raaf","Al-Anfaal","At-Tawba","Yunus","Hud","Yusuf","Ar-Ra'd","Ibrahim","Al-Hijr","An-Nahl","Al-Israa","Al-Kahf","Maryam","Taa-Haa","Al-Anbiyaa","Al-Hajj","Al-Muminoon","An-Noor","Al-Furqaan","Ash-Shu'araa","An-Naml","Al-Qasas","Al-Ankaboot","Ar-Room","Luqman","As-Sajda","Al-Ahzaab","Saba","Faatir","Yaseen","As-Saaffaat","Saad","Az-Zumar","Al-Ghaafir","Fussilat","Ash-Shura","Az-Zukhruf","Ad-Dukhaan","Al-Jaathiya","Al-Ahqaf","Muhammad","Al-Fath","Al-Hujuraat","Qaaf","Adh-Dhaariyat","At-Tur","An-Najm","Al-Qamar","Ar-Rahmaan","Al-Waaqia","Al-Hadid","Al-Mujaadila","Al-Hashr","Al-Mumtahana","As-Saff","Al-Jumu'a","Al-Munaafiqoon","At-Taghaabun","At-Talaaq","At-Tahrim","Al-Mulk","Al-Qalam","Al-Haaqqa","Al-Ma'aarij","Nooh","Al-Jinn","Al-Muzzammil","Al-Muddaththir","Al-Qiyaama","Al-Insaan","Al-Mursalaat","An-Naba","An-Naazi'aat","Abasa","At-Takwir","Al-Infitaar","Al-Mutaffifin","Al-Inshiqaaq","Al-Burooj","At-Taariq","Al-A'laa","Al-Ghaashiya","Al-Fajr","Al-Balad","Ash-Shams","Al-Lail","Ad-Dhuhaa","Ash-Sharh","At-Tin","Al-Alaq","Al-Qadr","Al-Bayyina","Az-Zalzala","Al-Aadiyaat","Al-Qaari'a","At-Takaathur","Al-Asr","Al-Humaza","Al-Fil","Quraish","Al-Maa'un","Al-Kawthar","Al-Kaafiroon","An-Nasr","Al-Masad","Al-Ikhlaas","Al-Falaq","An-Naas"];
  var ARABIC = ["الفاتحة","البقرة","آل عمران","النساء","المائدة","الأنعام","الأعراف","الأنفال","التوبة","يونس","هود","يوسف","الرعد","ابراهيم","الحجر","النحل","الإسراء","الكهف","مريم","طه","الأنبياء","الحج","المؤمنون","النور","الفرقان","الشعراء","النمل","القصص","العنكبوت","الروم","لقمان","السجدة","الأحزاب","سبإ","فاطر","يس","الصافات","ص","الزمر","غافر","فصلت","الشورى","الزخرف","الدخان","الجاثية","الأحقاف","محمد","الفتح","الحجرات","ق","الذاريات","الطور","النجم","القمر","الرحمن","الواقعة","الحديد","المجادلة","الحشر","الممتحنة","الصف","الجمعة","المنافقون","التغابن","الطلاق","التحريم","الملك","القلم","الحاقة","المعارج","نوح","الجن","المزمل","المدثر","القيامة","الانسان","المرسلات","النبإ","النازعات","عبس","التكوير","الإنفطار","المطففين","الإنشقاق","البروج","الطارق","الأعلى","الغاشية","الفجر","البلد","الشمس","الليل","الضحى","الشرح","التين","العلق","القدر","البينة","الزلزلة","العاديات","القارعة","التكاثر","العصر","الهمزة","الفيل","قريش","الماعون","الكوثر","الكافرون","النصر","المسد","الإخلاص","الفلق","الناس"];
  var ENGLISH = ["The Opening","The Cow","The Family of Imraan","The Women","The Table","The Cattle","The Heights","The Spoils of War","The Repentance","Jonas","Hud","Joseph","The Thunder","Abraham","The Rock","The Bee","The Night Journey","The Cave","Mary","Taa-Haa","The Prophets","The Pilgrimage","The Believers","The Light","The Criterion","The Poets","The Ant","The Stories","The Spider","The Romans","Luqman","The Prostration","The Clans","Sheba","The Originator","Yaseen","Those drawn up in Ranks","The letter Saad","The Groups","The Forgiver","Explained in detail","Consultation","Ornaments of gold","The Smoke","Crouching","The Dunes","Muhammad","The Victory","The Inner Apartments","The letter Qaaf","The Winnowing Winds","The Mount","The Star","The Moon","The Beneficent","The Inevitable","The Iron","The Pleading Woman","The Exile","She that is to be examined","The Ranks","Friday","The Hypocrites","Mutual Disillusion","Divorce","The Prohibition","The Sovereignty","The Pen","The Reality","The Ascending Stairways","Noah","The Jinn","The Enshrouded One","The Cloaked One","The Resurrection","Man","The Emissaries","The Announcement","Those who drag forth","He frowned","The Overthrowing","The Cleaving","Defrauding","The Splitting Open","The Constellations","The Morning Star","The Most High","The Overwhelming","The Dawn","The City","The Sun","The Night","The Morning Hours","The Consolation","The Fig","The Clot","The Power, Fate","The Evidence","The Earthquake","The Chargers","The Calamity","Competition","The Declining Day, Epoch","The Traducer","The Elephant","Quraysh","Almsgiving","Abundance","The Disbelievers","Divine Support","The Palm Fibre","Sincerity","The Dawn","Mankind"];
  var MEDINAN = [2,3,4,5,8,9,13,22,24,33,47,48,49,57,58,59,60,61,62,63,64,65,66,76,98,99,110];
  var JUZ = [[1,1],[2,142],[2,253],[3,93],[4,24],[4,148],[5,82],[6,111],[7,88],[8,41],[9,93],[11,6],[12,53],[15,1],[17,1],[18,75],[21,1],[23,1],[25,21],[27,56],[29,46],[33,31],[36,28],[39,32],[41,47],[46,1],[51,31],[58,1],[67,1],[78,1]];
  var TOTAL = 6236, START = [0];
  for (var si = 0; si < 114; si++) START.push(START[si] + AYAHS[si]);
  if (START[114] !== TOTAL) return;
  function aid(s, a) { return START[s - 1] + a - 1; } // 0-based
  var SURAH_OF = new Uint8Array(TOTAL);
  for (var s0 = 1; s0 <= 114; s0++) for (var a0 = START[s0 - 1]; a0 < START[s0]; a0++) SURAH_OF[a0] = s0;
  var JUZ_START = JUZ.map(function (j) { return aid(j[0], j[1]); });
  function juzOf(idx) { var j = 0; while (j < 29 && JUZ_START[j + 1] <= idx) j++; return j + 1; }
  function juzRange(n) { return [JUZ_START[n - 1], n < 30 ? JUZ_START[n] - 1 : TOTAL - 1]; }

  // ---------- Growth rules ----------
  function ayahGrowth(d) { if (!(d >= 0)) return 0; return 0.1 + 0.9 * Math.min(1, Math.log2(1 + d) / Math.log2(121)); }
  var STAGES = [['Seedling', 0], ['Sprout', 1], ['Young', 3], ['Growing', 7], ['Flowering', 15], ['Mature', 30], ['Established', 60], ['Ancient', 120]];
  function stageIndex(d) { var k = 0; for (var i = 0; i < STAGES.length; i++) if (d >= STAGES[i][1]) k = i; return k; }
  function ayahLight(since) { if (since === null || since < 0) return 0; if (since <= 3) return 1; if (since >= 30) return 0; var t = (since - 3) / 27; return 1 - t * t * (3 - 2 * t); }

  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(x) { return 1 - Math.pow(1 - x, 3); }
  function easeIO(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function fmt(n) { return n.toLocaleString('en-GB'); }
  function plural(n, one, many) { return fmt(n) + ' ' + (n === 1 ? one : (many || one + 's')); }

  // ---------- Skins (from the prototypes) ----------
  var SKINS = {
    qiyam: { cypress: '#0E1830', shadow: [0.25, 1, 'rgba(0,0,0,.28)'], bloomGlow: '216,180,101', bloomGlowA: .35, lampGlow: true, vignette: .42, name: 'Qiyam', desc: 'Night garden, lamp-gold light', swatch: '#1E2A4A', bg: '#0A1124', ground: '#1A2442', path: '#27324F', wallTop: '#3A4772', wallFace: '#151D38', water: '#0F2540', waterHi: 'rgba(216,180,101,.55)', soil: '#202A48', soilEdge: '#121A33', furrow: 'rgba(255,255,255,.05)', grass: '#1F3040', leaf: ['#35574F', '#44695F', '#2C4A45'], leafHi: 'rgba(216,180,101,.55)', bloom: ['#F4E6BF', '#D8B465', '#EBD7A0'], trunk: '#5C4B36', lamp: '216,180,101', label: 'rgba(244,230,191,.9)', labelBg: '#0A1124', night: true, ui: 'dark' },
    riwaya: { style: 'ink', lit: 'gilt', litColor: '214,150,50', cypress: '#8C8A5E', shadow: [0.9, 1.5, 'rgba(90,60,40,.20)'], wash: true, sun: '255,190,110', vignette: .16, seeds: true, name: 'Riwaya', desc: 'Ink and watercolour, gold leaf', swatch: '#8E4329', bg: '#EFE5D3', ground: '#EADFC8', path: '#E2D4B8', wallTop: '#D2BC97', wallFace: '#A88E69', water: '#A8C3BC', waterHi: 'rgba(255,255,255,.6)', soil: '#BFA27E', soilEdge: '#8F7555', furrow: 'rgba(58,46,42,.12)', grass: '#C9C99A', leaf: ['#8FA35A', '#B3C07A', '#6F8A4A'], bloom: ['#C2603F', '#E0A84E', '#B14B3C'], trunk: '#5A4636', ink: '#3A2E2A', lamp: '142,67,41', label: 'rgba(42,33,28,.85)', labelBg: '#EFE5D3', outline: true, grain: true, ui: 'light' },
    hajar: { style: 'topiary', lit: 'brass', litColor: '222,176,74', cypress: '#7D8270', shadow: [1.6, 2.2, 'rgba(30,30,28,.24)'], shafts: true, glints: true, vignette: .2, name: 'Hajar', desc: 'Stone courtyard, brass light', swatch: '#2F3439', bg: '#DCDBD5', ground: '#D3D2CB', path: '#CBCAC3', wallTop: '#B3B2AA', wallFace: '#86857E', water: '#9DB0B4', waterHi: 'rgba(255,255,255,.55)', soil: '#8F8778', soilEdge: '#67625A', furrow: 'rgba(0,0,0,.08)', grass: '#A9AD95', leaf: ['#4E5E45', '#6F7F5E', '#3F4D38'], leafLight: '#93A17C', bloom: ['#C9A55C', '#D9B96F', '#B08A3E'], trunk: '#45403A', lamp: '201,165,92', label: 'rgba(28,31,34,.85)', labelBg: '#DCDBD5', geometric: true, tiles: true, ui: 'light' },
    ward: { cypress: '#8C6F7A', shadow: [0.6, 1.3, 'rgba(80,30,50,.18)'], bloomGlow: '240,150,180', bloomGlowA: .32, lampGlow: true, dusk: true, vignette: .2, name: 'Ward', desc: 'Rose garden at dusk', swatch: '#803354', bg: '#F1DFE5', ground: '#EBD3DB', path: '#E3C4CF', wallTop: '#D7A7BA', wallFace: '#B07F94', water: '#B5CFD8', waterHi: 'rgba(255,255,255,.6)', soil: '#A47A84', soilEdge: '#7F5664', furrow: 'rgba(0,0,0,.07)', grass: '#B7C3A0', leaf: ['#6A8865', '#82A079', '#5A7656'], bloom: ['#E59BB8', '#C8577F', '#F2BED0'], trunk: '#5A3A44', lamp: '232,185,138', label: 'rgba(46,28,37,.85)', labelBg: '#F1DFE5', petals: true, ui: 'light' },
    bahr: { cypress: '#6E9C94', shadow: [0.4, 1.1, 'rgba(10,50,60,.18)'], bloomGlow: '200,240,230', bloomGlowA: .28, caustics: true, vignette: .16, name: 'Bahr', desc: 'Water garden, sea glass', swatch: '#14596A', bg: '#D6E7E5', ground: '#CFE1DC', path: '#E4EEE9', wallTop: '#A7C9C8', wallFace: '#7AA4A6', water: '#5C9FA5', waterHi: 'rgba(255,255,255,.7)', soil: '#9A8E77', soilEdge: '#776C5A', furrow: 'rgba(0,0,0,.07)', grass: '#A7CBB5', leaf: ['#4A948E', '#6FB5AB', '#3C7E79'], bloom: ['#E0BC7A', '#F2E3B8', '#A9D8CF'], trunk: '#3E4A44', lamp: '224,188,122', label: 'rgba(22,38,42,.85)', labelBg: '#D6E7E5', ui: 'light' }
  };
  var SKIN_ORDER = ['qiyam', 'riwaya', 'hajar', 'ward', 'bahr'];

  function hexRgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }); }
  function mix(a, b, k) { var pa = hexRgb(a), pb = hexRgb(b); return '#' + pa.map(function (v, i) { var c = Math.round(v + (pb[i] - v) * k); return (c < 16 ? '0' : '') + c.toString(16); }).join(''); }

  // Seasons only recolour. Sizes come from revision days alone.
  var SEASONS = {
    spring: { leaf: ['#8FCB7A', 0.22], bloomMix: ['#FFFFFF', 0.12], fall: 'blossom' },
    summer: { leaf: ['#3F7F3A', 0.10], warm: true },
    autumn: { leaf: ['#C47A2C', 0.5], bloomMix: ['#C9762B', 0.25], fall: 'leaves' },
    winter: { leaf: ['#A7B8BE', 0.38], bloomMix: ['#E8EEF2', 0.3], fall: 'snow', frost: true }
  };
  var SEASON_ORDER = ['spring', 'summer', 'autumn', 'winter'];
  var skinCache = {};
  function seasonSkin(key, season) {
    var id = key + ':' + season;
    if (skinCache[id]) return skinCache[id];
    var b = SKINS[key], s = SEASONS[season], o = {};
    for (var k in b) o[k] = b[k];
    if (s.leaf) o.leaf = b.leaf.map(function (c) { return mix(c, s.leaf[0], s.leaf[1]); });
    if (s.bloomMix) o.bloom = b.bloom.map(function (c) { return mix(c, s.bloomMix[0], s.bloomMix[1]); });
    if (s.leaf && b.leafLight) o.leafLight = mix(b.leafLight, s.leaf[0], s.leaf[1]);
    o.season = season; o.fall = s.fall; o.frost = s.frost; o.warm = s.warm;
    skinCache[id] = o;
    return o;
  }

  // ---------- The walled garden's world (units as in the prototypes) ----------
  var FOUNT = { x: 195, y: 245 };
  var VIEW = { x: 0, y: 0, w: 390, h: 492 };
  var QUADS = (function () { var half = 7; return [[22, 32, 195 - half - 4 - 22, 245 - half - 4 - 32], [195 + half + 4, 32, 368 - 195 - half - 4, 245 - half - 4 - 32], [22, 245 + half + 4, 195 - half - 4 - 22, 458 - 245 - half - 4], [195 + half + 4, 245 + half + 4, 368 - 195 - half - 4, 458 - 245 - half - 4]]; })();

  // Beds for a list of surahs, in the list's order, split into four quarters around the channels.
  function computeBeds(order) {
    var beds = {};
    if (!order.length) return beds;
    var wt = order.map(function (n) { return Math.pow(AYAHS[n - 1], 0.6) + 1.5; });
    var groups = [[], [], [], []];
    if (order.length < 4) order.forEach(function (n, i) { groups[i].push(i); });
    else {
      var total = wt.reduce(function (a, b) { return a + b; }, 0), acc = 0;
      wt.forEach(function (w, i) { var q = Math.min(3, Math.floor((acc + w / 2) / total * 4)); groups[q].push(i); acc += w; });
      // Never leave a quarter empty.
      for (var q = 0; q < 4; q++) if (!groups[q].length) { for (var d = 1; d < 4; d++) { var src = groups[(q + d) % 4]; if (src.length > 1) { groups[q].push(q < (q + d) % 4 ? src.shift() : src.pop()); break; } } }
    }
    function split(idx, x, y, w, h) {
      if (idx.length === 1) { beds[order[idx[0]]] = { x: x + 1.6, y: y + 1.6, w: w - 3.2, h: h - 3.2 }; return; }
      var sum = idx.reduce(function (a, i) { return a + wt[i]; }, 0), run = 0, k = 1, best = 1e9;
      for (var j = 1; j < idx.length; j++) { run += wt[idx[j - 1]]; var dd = Math.abs(run - sum / 2); if (dd < best) { best = dd; k = j; } }
      var left = idx.slice(0, k), right = idx.slice(k), share = left.reduce(function (a, i) { return a + wt[i]; }, 0) / sum;
      if (w >= h) { split(left, x, y, w * share, h); split(right, x + w * share, y, w * (1 - share), h); }
      else { split(left, x, y, w, h * share); split(right, x, y + h * share, w, h * (1 - share)); }
    }
    groups.forEach(function (idx, q) { if (idx.length) { var r = QUADS[q]; split(idx, r[0], r[1], r[2], r[3]); } });
    return beds;
  }

  // One plant per ayah, in order, left to right and top to bottom inside its bed.
  function computePlants(beds) {
    var pos = new Float32Array(TOTAL * 3).fill(NaN);
    for (var n = 1; n <= 114; n++) {
      var b = beds[n]; if (!b) continue;
      var count = AYAHS[n - 1], iw = b.w - 3, ih = b.h - 3;
      var cols = Math.max(1, Math.round(Math.sqrt(count * iw / ih))), rows = Math.ceil(count / cols);
      while (cols * rows < count) cols++;
      var cw = Math.min(iw / cols, 22), ch = Math.min(ih / rows, 26), ox = b.x + 1.5 + (iw - cw * cols) / 2, oy = b.y + 1.5 + (ih - ch * rows) / 2;
      var r = Math.min(cw * 0.5, ch * 0.62) * 0.9;
      for (var i = 0; i < count; i++) {
        var c = i % cols, rw = Math.floor(i / cols), R = rng(n * 1000 + i), k = (START[n - 1] + i) * 3;
        pos[k] = ox + (c + 0.5) * cw + (R() - 0.5) * cw * 0.25;
        pos[k + 1] = oy + (rw + 0.9) * ch;
        pos[k + 2] = r * (0.85 + R() * 0.3);
      }
    }
    return pos;
  }
  var KIND = new Uint8Array(TOTAL), SEED = new Uint32Array(TOTAL); // 0 flower, 1 shrub, 2 tree
  for (var ka = 0; ka < TOTAL; ka++) { var kn = SURAH_OF[ka], kc = AYAHS[kn - 1]; KIND[ka] = kc >= 60 ? 2 : kc >= 20 ? 1 : 0; SEED[ka] = kn * 31 + (ka - START[kn - 1]); }
  var KIND_NAME = ['flower', 'shrub', 'tree'];

  var DRIFT = (function () { var r = rng(23), out = []; for (var i = 0; i < 40; i++) out.push({ x: r(), y: r(), v: 0.5 + r(), ph: r() * 6.28, s: 0.7 + r() * 0.8 }); return out; })();
  var GRAIN = (function () { var r = rng(11), out = []; for (var i = 0; i < 700; i++) out.push({ x: r(), y: r(), a: 0.03 + r() * 0.05 }); return out; })();
  var FROST = (function () { var r = rng(5), out = []; for (var i = 0; i < 900; i++) out.push([r(), r(), 0.2 + r() * 0.5]); return out; })();

  // ---------- State ----------
  var S = {
    planted: new Uint8Array(TOTAL), days: new Uint16Array(TOTAL), last: new Int32Array(TOTAL).fill(-1),
    count: new Uint16Array(115), today: 0,
    skin: 'qiyam', sky: 'night', skyTouched: false, season: 'turning', layout: 'mine',
    sel: 0, open: false, revisions: 0, keepShown: false
  };
  var plantAt = new Float64Array(TOTAL), growAt = new Float64Array(TOTAL);
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var dirty = true;

  function setPlanted(idx, on) {
    if (!!S.planted[idx] === !!on) return;
    S.planted[idx] = on ? 1 : 0; S.count[SURAH_OF[idx]] += on ? 1 : -1;
    if (!on) { S.days[idx] = 0; S.last[idx] = -1; }
  }
  function plantedTotal() { var t = 0; for (var n = 1; n <= 114; n++) t += S.count[n]; return t; }
  function surahsPlanted() { var t = 0; for (var n = 1; n <= 114; n++) if (S.count[n]) t++; return t; }
  function season() { return S.season === 'turning' ? SEASON_ORDER[Math.floor((S.today % 364) / 91)] : S.season; }
  function skin() { return seasonSkin(S.skin, season()); }
  function since(idx) { return S.last[idx] < 0 ? null : S.today - S.last[idx]; }

  // ---------- Elements ----------
  function q(sel) { return root.querySelector(sel); }
  function qa(sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); }
  var el = {
    plantSec: q('.gd-plant'), playSec: q('.gd-play'), grid: q('[data-surah-grid]'), juzGrid: q('[data-juz-grid]'), filter: q('[data-filter]'),
    picked: q('[data-picked]'), plant: q('[data-plant]'), canvas: q('[data-canvas]'), stage: q('[data-stage]'), day: q('[data-day]'),
    whole: q('[data-whole]'), toast: q('[data-toast]'), card: q('[data-card]'), ladder: q('[data-ladder]'),
    days: q('[data-days]'), daysOut: q('[data-days-out]'), since: q('[data-since]'), sinceOut: q('[data-since-out]'),
    revise: q('[data-revise]'), pass: q('[data-pass]'), year: q('[data-year]'), miss: q('[data-miss]'), keep: q('[data-keep]')
  };

  // ---------- Picker ----------
  var surahButtons = [];
  (function buildPicker() {
    var frag = document.createDocumentFragment();
    for (var n = 1; n <= 114; n++) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'gd-surah'; b.dataset.n = n;
      b.innerHTML = '<span class="gd-sn num">' + n + '</span><span class="gd-sname">' + NAMES[n - 1] + '</span><span class="gd-sar ar" lang="ar">' + ARABIC[n - 1] + '</span><span class="gd-scount num"><span class="gd-sn2">' + n + ' · </span>' + AYAHS[n - 1] + '</span>';
      b.setAttribute('aria-label', n + ', ' + NAMES[n - 1] + ', ' + plural(AYAHS[n - 1], 'ayah'));
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', onSurahTap);
      surahButtons.push(b); frag.appendChild(b);
    }
    el.grid.innerHTML = ''; el.grid.appendChild(frag);
    for (var j = 1; j <= 30; j++) {
      var jb = document.createElement('button');
      jb.type = 'button'; jb.className = 'gd-juzb num'; jb.dataset.juz = j; jb.textContent = j;
      jb.setAttribute('aria-label', 'Juz ' + j); jb.setAttribute('aria-pressed', 'false');
      jb.addEventListener('click', function (e) { toggleRange(juzRange(+e.currentTarget.dataset.juz)); });
      el.juzGrid.appendChild(jb);
    }
  })();
  function surahRange(n) { return [START[n - 1], START[n] - 1]; }
  function rangeState(r) { var c = 0; for (var i = r[0]; i <= r[1]; i++) c += S.planted[i]; return c === 0 ? 'false' : c === r[1] - r[0] + 1 ? 'true' : 'mixed'; }
  function toggleRange(r) { var on = rangeState(r) !== 'true'; for (var i = r[0]; i <= r[1]; i++) setPlanted(i, on); syncPicker(); }
  function onSurahTap(e) { toggleRange(surahRange(+e.currentTarget.dataset.n)); }
  function syncPicker() {
    surahButtons.forEach(function (b, i) { b.setAttribute('aria-pressed', rangeState(surahRange(i + 1))); });
    qa('.gd-juzb').forEach(function (b) { b.setAttribute('aria-pressed', rangeState(juzRange(+b.dataset.juz))); });
    qa('[data-pick]').forEach(function (b) {
      var p = b.dataset.pick; if (p === 'none') return;
      var r = p === 'all' ? [0, TOTAL - 1] : p.indexOf('juz') === 0 ? juzRange(+p.slice(3)) : surahRange(+p.slice(1));
      b.setAttribute('aria-pressed', rangeState(r) === 'true' ? 'true' : 'false');
    });
    var t = plantedTotal(), s = surahsPlanted();
    el.picked.textContent = t ? plural(s, 'surah') + ' · ' + plural(t, 'ayah') : 'Nothing picked yet';
    el.plant.disabled = !t;
    el.plant.textContent = t ? 'Plant ' + plural(t, 'ayah') : 'Plant';
  }
  qa('[data-pick]').forEach(function (b) {
    b.addEventListener('click', function () {
      var p = b.dataset.pick, i;
      if (p === 'all' || p === 'none') { for (i = 0; i < TOTAL; i++) setPlanted(i, p === 'all'); syncPicker(); return; }
      if (p.indexOf('juz') === 0) toggleRange(juzRange(+p.slice(3)));
      else toggleRange(surahRange(+p.slice(1)));
    });
  });
  el.filter.addEventListener('input', function () {
    var v = el.filter.value.trim().toLowerCase().replace(/[-'\s]/g, '');
    surahButtons.forEach(function (b, i) {
      var hay = (String(i + 1) + NAMES[i] + ENGLISH[i] + ARABIC[i]).toLowerCase().replace(/[-'\s]/g, '');
      b.hidden = v !== '' && hay.indexOf(v) < 0;
    });
  });
  el.plant.addEventListener('click', function () { enterGarden(); });
  q('[data-replant]').addEventListener('click', function () {
    stopYear(); root.dataset.step = 'plant'; el.playSec.hidden = true; el.plantSec.hidden = false; syncPicker();
    window.scrollTo(0, 0); el.plant.focus();
  });

  // ---------- Layout and camera ----------
  var LAYOUT = { beds: {}, pos: null, order: [] }, FROM = null, layoutT0 = 0;
  var cam = { s: 1, cx: 195, cy: 246 }, camTarget = null, freeCam = false;
  var W = 0, H = 0, DPR = 1;

  function layoutOrder(mode) {
    var all = []; for (var n = 1; n <= 114; n++) all.push(n);
    if (mode === 'mine') return all.filter(function (n) { return S.count[n] > 0; });
    if (mode === 'long') return all.slice().sort(function (a, b) { return AYAHS[b - 1] - AYAHS[a - 1] || a - b; });
    return all;
  }
  function applyLayout(animate) {
    var order = layoutOrder(S.layout), beds = computeBeds(order), pos = computePlants(beds);
    if (animate && LAYOUT.pos && !reduced.matches) { FROM = { beds: currentBeds(), pos: currentPos() }; layoutT0 = performance.now(); }
    else FROM = null;
    LAYOUT = { beds: beds, pos: pos, order: order };
    // Draw back to front.
    var idx = []; for (var i = 0; i < TOTAL; i++) if (!isNaN(pos[i * 3])) idx.push(i);
    idx.sort(function (a, b) { return pos[a * 3 + 1] - pos[b * 3 + 1]; });
    LAYOUT.drawOrder = idx;
    if (S.sel && !beds[S.sel]) { S.sel = 0; S.open = false; }
    dirty = true;
  }
  function layoutK() { if (!FROM) return 1; var k = (performance.now() - layoutT0) / 900; if (k >= 1) { FROM = null; return 1; } return easeIO(k); }
  var _curBeds = null, _curBedsAt = -1;
  function currentBeds() {
    var k = layoutK(); if (k >= 1) return LAYOUT.beds;
    var out = {}, n, a, b;
    for (n = 1; n <= 114; n++) {
      a = FROM.beds[n]; b = LAYOUT.beds[n];
      if (a && b) out[n] = { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, w: a.w + (b.w - a.w) * k, h: a.h + (b.h - a.h) * k, a: 1 };
      else if (b) out[n] = { x: b.x, y: b.y, w: b.w, h: b.h, a: k };
      else if (a) out[n] = { x: a.x, y: a.y, w: a.w, h: a.h, a: 1 - k };
    }
    return out;
  }
  function currentPos() {
    var k = layoutK(); if (k >= 1) return LAYOUT.pos;
    var p = new Float32Array(TOTAL * 3), A = FROM.pos, B = LAYOUT.pos;
    for (var i = 0; i < TOTAL * 3; i++) { var a = A[i], b = B[i]; p[i] = isNaN(a) ? b : isNaN(b) ? a : a + (b - a) * k; }
    return p;
  }

  function fitScale() { return Math.min(W / VIEW.w, H / VIEW.h) * 0.98; }
  function targetCam() {
    if (S.open && S.sel && LAYOUT.beds[S.sel]) {
      var b = LAYOUT.beds[S.sel], cardH = el.card.hidden || getComputedStyle(el.card).position !== 'absolute' ? 0 : el.card.offsetHeight + 24, avail = Math.max(120, H - cardH - 60);
      var sc = Math.min(W * 0.8 / b.w, avail * 0.8 / b.h, fitScale() * 14); sc = Math.max(sc, fitScale() * 1.2);
      return { s: sc, cx: b.x + b.w / 2, cy: b.y + b.h / 2 + (cardH / 2 - 10) / sc };
    }
    if (freeCam && camTarget) return camTarget;
    return { s: fitScale(), cx: VIEW.x + VIEW.w / 2, cy: VIEW.y + VIEW.h / 2 };
  }
  function xf() { return { s: cam.s, tx: W / 2 - cam.cx * cam.s, ty: H / 2 - cam.cy * cam.s }; }
  function resize() {
    var r = el.canvas.getBoundingClientRect();
    DPR = Math.min(2, window.devicePixelRatio || 1);
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    el.canvas.width = Math.round(W * DPR); el.canvas.height = Math.round(H * DPR);
    if (!freeCam && !S.open) { var t = targetCam(); cam.s = t.s; cam.cx = t.cx; cam.cy = t.cy; }
    dirty = true;
    drawLadder();
  }

  // ---------- Drawing ----------
  var ctx = el.canvas.getContext('2d');
  var touch = null, touchFade = 0, touchW = null, lit = [];

  function draw(t) {
    var sk = skin(), x = xf(), zoom = clamp01((x.s / fitScale() - 1) / 2), beds = currentBeds(), pos = currentPos();
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.fillStyle = sk.bg; ctx.fillRect(0, 0, W, H);
    ctx.setTransform(DPR * x.s, 0, 0, DPR * x.s, DPR * x.tx, DPR * x.ty);
    surroundings(sk, x);
    grounds(sk, t, beds);
    lit.length = 0;
    plants(sk, t, x, pos, beds);
    wallsFront(sk);
    if (sk.caustics && t) caustics(t);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    light(sk, t);
    sky(sk, t, x);
    if (zoom > 0.15 || S.layout !== 'mine') labels(sk, x, beds, S.layout !== 'mine' ? Math.max(0.8, clamp01((zoom - 0.15) / 0.5)) : clamp01((zoom - 0.15) / 0.5));
    highlight(sk, t, x, beds);
    atmosphere(sk, t);
    touchLight(sk);
  }

  function surroundings(sk) {
    var R = rng(41), i, cy;
    ctx.fillStyle = sk.path; ctx.fillRect(172, 476, 46, 520);
    ctx.fillStyle = sk.wallTop; ctx.fillRect(184, 500, 22, 470);
    ctx.fillStyle = sk.water; ctx.fillRect(186.5, 502, 17, 466);
    ctx.fillStyle = sk.cypress;
    for (i = 0; i < 20; i++) { cy = 500 + i * 24; [160, 230].forEach(function (cx) { ctx.beginPath(); ctx.ellipse(cx, cy - 8, 4.4, 11, 0, 0, 6.283); ctx.fill(); }); }
    for (i = 0; i < 40; i++) { cy = -200 + i * 18; [[-4 - R() * 3, cy], [394 + R() * 3, cy + 9]].forEach(function (c) { ctx.beginPath(); ctx.ellipse(c[0], c[1] - 9, 4.2, 11, 0, 0, 6.283); ctx.fill(); }); }
    for (i = 0; i < 22; i++) { ctx.beginPath(); ctx.ellipse(14 + i * 17.5, -6, 4.2, 11, 0, 0, 6.283); ctx.fill(); }
  }
  function caustics(t) {
    ctx.save(); ctx.globalAlpha = 0.07; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 0.7;
    for (var k = 0; k < 24; k++) { ctx.beginPath(); for (var xx = 10; xx <= 380; xx += 10) { var yy = 20 + k * 19 + Math.sin(xx * 0.045 + t * 0.7 + k) * 4 + Math.sin(xx * 0.11 - t * 0.5) * 2; if (xx === 10) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy); } ctx.stroke(); }
    ctx.globalAlpha = 0.35; ctx.fillStyle = '#FFFFFF';
    for (var i = 0; i < 18; i++) { var a = i * 0.349 + t * 0.3, rr = 6 + (i % 3) * 3; ctx.beginPath(); ctx.arc(FOUNT.x + Math.cos(a) * rr, FOUNT.y + Math.sin(a) * rr, 0.5 + 0.4 * Math.sin(t * 3 + i), 0, 6.283); ctx.fill(); }
    ctx.restore();
  }
  function light(sk, t) {
    var g, i;
    if (sk.sun) { g = ctx.createRadialGradient(-30, -40, 0, -30, -40, Math.max(W, H) * 1.1); g.addColorStop(0, 'rgba(' + sk.sun + ',.32)'); g.addColorStop(0.55, 'rgba(' + sk.sun + ',.08)'); g.addColorStop(1, 'rgba(' + sk.sun + ',0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    if (sk.warm) { g = ctx.createRadialGradient(W * 0.8, -H * 0.1, 0, W * 0.8, -H * 0.1, Math.max(W, H)); g.addColorStop(0, 'rgba(255,214,140,.22)'); g.addColorStop(1, 'rgba(255,214,140,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    if (sk.dusk) { g = ctx.createLinearGradient(0, H, 0, 0); g.addColorStop(0, 'rgba(255,170,120,.34)'); g.addColorStop(0.5, 'rgba(255,170,140,.08)'); g.addColorStop(1, 'rgba(120,60,110,.16)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    if (sk.shafts) { ctx.save(); ctx.globalAlpha = 0.09; ctx.fillStyle = '#FFF8E6'; var off = t ? (t * 6) % 120 : 0; for (i = -3; i < Math.ceil(W / 120) + 4; i++) { var x0 = i * 120 + off; ctx.beginPath(); ctx.moveTo(x0, 0); ctx.lineTo(x0 + 46, 0); ctx.lineTo(x0 + 46 - 260, H); ctx.lineTo(x0 - 260, H); ctx.closePath(); ctx.fill(); } ctx.restore(); }
    g = ctx.createRadialGradient(W / 2, H * 0.48, Math.min(W, H) * 0.3, W / 2, H * 0.48, Math.max(W, H) * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,' + sk.vignette + ')'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  // Night over a day skin, or morning over Qiyam. At night, revised plants glow.
  function sky(sk, t, x) {
    var night = S.sky === 'night';
    if (night && !sk.night) {
      ctx.fillStyle = 'rgba(10,14,38,.5)'; ctx.fillRect(0, 0, W, H);
    } else if (!night && sk.night) {
      ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = 'rgba(120,135,180,.42)'; ctx.fillRect(0, 0, W, H);
      var g = ctx.createRadialGradient(W * 0.85, -H * 0.15, 0, W * 0.85, -H * 0.15, Math.max(W, H)); g.addColorStop(0, 'rgba(255,220,160,.35)'); g.addColorStop(1, 'rgba(255,220,160,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
    }
    if (!(night && !sk.night) || !lit.length) return;
    // Drawn at a third of the size, then scaled up: soft light needs no detail, and it keeps a whole Qur'an fast.
    var gw = Math.max(1, Math.ceil(W / 3)), gh = Math.max(1, Math.ceil(H / 3));
    if (glowCv.width !== gw || glowCv.height !== gh) { glowCv.width = gw; glowCv.height = gh; }
    var g2 = glowCv.getContext('2d');
    g2.setTransform(1, 0, 0, 1, 0, 0); g2.clearRect(0, 0, gw, gh);
    g2.setTransform(x.s / 3, 0, 0, x.s / 3, x.tx / 3, x.ty / 3); g2.globalCompositeOperation = 'lighter';
    var spr = glowSprite(sk.litColor || sk.lamp), flick, rr;
    for (var i = 0; i < lit.length; i += 4) {
      flick = t ? 0.85 + 0.15 * Math.sin(t * 2.3 + i) : 1; rr = lit[i + 2] * 2.6;
      g2.globalAlpha = 0.55 * lit[i + 3] * flick; g2.drawImage(spr, lit[i] - rr, lit[i + 1] - rr, rr * 2, rr * 2);
    }
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(glowCv, 0, 0, gw * 3, gh * 3); ctx.restore();
  }
  var sprites = {}, glowCv = document.createElement('canvas');
  function glowSprite(c) {
    if (sprites[c]) return sprites[c];
    var cv = document.createElement('canvas'); cv.width = cv.height = 64;
    var g2 = cv.getContext('2d'), gr = g2.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(' + c + ',1)'); gr.addColorStop(0.25, 'rgba(' + c + ',.55)'); gr.addColorStop(0.6, 'rgba(' + c + ',.14)'); gr.addColorStop(1, 'rgba(' + c + ',0)');
    g2.fillStyle = gr; g2.fillRect(0, 0, 64, 64);
    return (sprites[c] = cv);
  }
  function touchLight(sk) {
    if (!touch || touchFade <= 0) return;
    var c = sk.lamp, r = S.sky === 'night' || sk.night ? 110 : 80, g = ctx.createRadialGradient(touch.x, touch.y, 0, touch.x, touch.y, r);
    ctx.save(); if (S.sky === 'night' && !sk.night) ctx.globalCompositeOperation = 'lighter';
    g.addColorStop(0, 'rgba(' + c + ',' + (0.34 * touchFade) + ')'); g.addColorStop(1, 'rgba(' + c + ',0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(touch.x, touch.y, r, 0, 6.283); ctx.fill();
    ctx.restore();
  }
  function grounds(sk, t, beds) {
    var i, j;
    ctx.fillStyle = sk.path; ctx.fillRect(18, 28, 354, 434);
    if (sk.tiles) { ctx.strokeStyle = 'rgba(0,0,0,.06)'; ctx.lineWidth = 0.4; for (i = 18; i < 372; i += 7) { ctx.beginPath(); ctx.moveTo(i, 28); ctx.lineTo(i, 462); ctx.stroke(); } for (j = 28; j < 462; j += 7) { ctx.beginPath(); ctx.moveTo(18, j); ctx.lineTo(372, j); ctx.stroke(); } }
    ctx.fillStyle = sk.wallTop; ctx.fillRect(8, 8, 374, 12); ctx.fillStyle = sk.wallFace; ctx.fillRect(18, 20, 354, 8);
    ctx.fillStyle = sk.wallTop; ctx.fillRect(8, 8, 10, 466); ctx.fillRect(372, 8, 10, 466);
    var cw = 14, half = cw / 2;
    ctx.fillStyle = sk.water; ctx.fillRect(FOUNT.x - half, 28, cw, 434); ctx.fillRect(18, FOUNT.y - half, 354, cw);
    ctx.strokeStyle = sk.wallTop; ctx.lineWidth = 1.2; ctx.strokeRect(FOUNT.x - half, 28, cw, 434); ctx.strokeRect(18, FOUNT.y - half, 354, cw);
    ctx.fillStyle = sk.waterHi; for (i = 0; i < 26; i++) { var ph = ((t * 6 + i * 17) % 434); ctx.globalAlpha = t ? 0.5 + 0.5 * Math.sin(t * 1.5 + i) : 0.6; ctx.fillRect(FOUNT.x - 2 + (i % 3) * 2, 28 + ph, 0.8, 3); ctx.fillRect(18 + ((t * 6 + i * 13.6) % 354), FOUNT.y - 3 + (i % 3) * 2.5, 3, 0.8); }
    ctx.globalAlpha = 1;
    ctx.fillStyle = sk.wallTop; ctx.beginPath(); ctx.arc(FOUNT.x, FOUNT.y, 17, 0, 6.283); ctx.fill();
    ctx.fillStyle = sk.water; ctx.beginPath(); ctx.arc(FOUNT.x, FOUNT.y, 14, 0, 6.283); ctx.fill();
    ctx.strokeStyle = sk.waterHi; ctx.lineWidth = 0.6;
    for (i = 0; i < 3; i++) { var rr = ((t * 4 + i * 4.5) % 13.5); ctx.globalAlpha = 1 - rr / 13.5; ctx.beginPath(); ctx.arc(FOUNT.x, FOUNT.y, rr, 0, 6.283); ctx.stroke(); }
    ctx.globalAlpha = 1; ctx.fillStyle = sk.wallTop; ctx.beginPath(); ctx.arc(FOUNT.x, FOUNT.y, 3, 0, 6.283); ctx.fill();
    // Lawns where no bed sits (a garden with fewer than four surahs).
    QUADS.forEach(function (Q) {
      var used = false; for (var n in beds) { var b = beds[n]; if (b.x >= Q[0] - 2 && b.x < Q[0] + Q[2] && b.y >= Q[1] - 2 && b.y < Q[1] + Q[3]) { used = true; break; } }
      if (!used) { ctx.fillStyle = sk.grass; ctx.globalAlpha = 0.55; ctx.fillRect(Q[0] + 4, Q[1] + 4, Q[2] - 8, Q[3] - 8); ctx.globalAlpha = 1; }
    });
    for (var n2 in beds) {
      var bd = beds[n2]; ctx.globalAlpha = bd.a === undefined ? 1 : bd.a;
      ctx.fillStyle = sk.soilEdge; ctx.fillRect(bd.x, bd.y + 0.9, bd.w, bd.h);
      ctx.fillStyle = sk.soil; ctx.fillRect(bd.x, bd.y, bd.w, bd.h);
      if (sk.outline) { ctx.strokeStyle = sk.ink; ctx.globalAlpha *= 0.45; ctx.lineWidth = 0.4; ctx.strokeRect(bd.x, bd.y, bd.w, bd.h + 0.9); }
      if (sk.frost) { ctx.fillStyle = '#F4F8FA'; ctx.globalAlpha = 0.35; var R = rng(+n2 * 7), cnt = Math.min(60, Math.ceil(bd.w * bd.h / 18)); for (i = 0; i < cnt; i++) ctx.fillRect(bd.x + R() * bd.w, bd.y + R() * bd.h, 0.6, 0.6); }
      if (+n2 === S.sel) { ctx.globalAlpha = 1; ctx.strokeStyle = 'rgb(' + sk.lamp + ')'; ctx.lineWidth = 0.8; ctx.strokeRect(bd.x - 1.6, bd.y - 1.6, bd.w + 3.2, bd.h + 4.1); }
    }
    ctx.globalAlpha = 1;
    var lamps = [[FOUNT.x - 22, FOUNT.y - 13], [FOUNT.x + 22, FOUNT.y - 13], [FOUNT.x - 22, FOUNT.y + 13], [FOUNT.x + 22, FOUNT.y + 13], [170, 455], [220, 455]];
    var glow = sk.lampGlow || S.sky === 'night';
    lamps.forEach(function (l) {
      if (glow) { var g = ctx.createRadialGradient(l[0], l[1], 0, l[0], l[1], 16); g.addColorStop(0, 'rgba(' + sk.lamp + ',.35)'); g.addColorStop(1, 'rgba(' + sk.lamp + ',0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(l[0], l[1], 16, 0, 6.283); ctx.fill(); }
      ctx.fillStyle = sk.wallFace; ctx.fillRect(l[0] - 0.6, l[1] - 5, 1.2, 5);
      ctx.fillStyle = 'rgb(' + sk.lamp + ')'; ctx.beginPath(); ctx.arc(l[0], l[1] - 6, 1.6, 0, 6.283); ctx.fill();
    });
  }
  function wallsFront(sk) {
    ctx.fillStyle = sk.wallTop; ctx.fillRect(8, 462, 162, 8); ctx.fillRect(220, 462, 162, 8);
    ctx.fillStyle = sk.wallFace; ctx.fillRect(8, 470, 162, 6); ctx.fillRect(220, 470, 162, 6);
    ctx.fillStyle = sk.wallTop; ctx.fillRect(164, 452, 9, 18); ctx.fillRect(217, 452, 9, 18);
    ctx.fillStyle = sk.wallFace; ctx.fillRect(164, 470, 9, 6); ctx.fillRect(217, 470, 9, 6);
    ctx.strokeStyle = sk.wallTop; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(168.5, 453); ctx.quadraticCurveTo(195, 447, 221.5, 453); ctx.stroke();
  }
  function blob(sk, x, y, r, color) {
    ctx.fillStyle = color; ctx.beginPath();
    if (sk.geometric) { for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3 + Math.PI / 6; if (i) ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); else ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } ctx.closePath(); }
    else ctx.arc(x, y, r, 0, 6.283);
    ctx.fill();
    if (sk.outline) { ctx.strokeStyle = sk.ink; ctx.globalAlpha *= 0.55; ctx.lineWidth = Math.max(0.15, r * 0.09); ctx.stroke(); ctx.globalAlpha /= 0.55; }
  }

  var curLight = 0;
  function plants(sk, t, x, pos, beds) {
    var vx0 = -x.tx / x.s - 10, vx1 = (W - x.tx) / x.s + 10, vy0 = -x.ty / x.s - 10, vy1 = (H - x.ty) / x.s + 30;
    var now = performance.now(), order = LAYOUT.drawOrder, detailAt = 3.4;
    for (var k = 0; k < order.length; k++) {
      var i = order[k]; if (!S.planted[i]) continue;
      var px = pos[i * 3], py = pos[i * 3 + 1], pr = pos[i * 3 + 2];
      if (isNaN(px) || px < vx0 || px > vx1 || py < vy0 || py > vy1) continue;
      var bd = beds[SURAH_OF[i]], alpha = bd && bd.a !== undefined ? bd.a : 1;
      var appear = reduced.matches ? 1 : clamp01((now - plantAt[i]) / 450); if (appear <= 0) continue;
      var d = S.days[i], g = ayahGrowth(d) * ease(appear), lt = ayahLight(since(i));
      var ga = now - growAt[i];
      if (ga >= 0 && ga < 1400 && !reduced.matches && d > 0) { var gk = ease(ga / 1400); g = ayahGrowth(d - 1) + (ayahGrowth(d) - ayahGrowth(d - 1)) * gk; lt *= gk; }
      curLight = lt;
      ctx.globalAlpha = alpha;
      var p = { x: px, y: py, r: pr * (appear < 1 ? 0.6 + 0.4 * appear : 1), kind: KIND_NAME[KIND[i]], seed: SEED[i] };
      if (pr * x.s < detailAt) {
        ctx.fillStyle = p.kind === 'flower' ? sk.bloom[p.seed % sk.bloom.length] : sk.leaf[p.seed % sk.leaf.length];
        var rr = pr * (0.55 + 0.45 * g); ctx.fillRect(px - rr, py - rr * 2.2, rr * 2, rr * 2);
        if (lt > 0.02) { ctx.fillStyle = 'rgb(' + (sk.litColor || sk.lamp) + ')'; ctx.globalAlpha = alpha * (sk.lit ? 0.42 : 0.3) * lt; ctx.beginPath(); ctx.arc(px, py - rr * 1.2, rr * 2.1, 0, 6.283); ctx.fill(); ctx.globalAlpha = alpha; }
      } else { plant(sk, p, g, t); if (lt > 0.02 && g > 0) lightOn(sk, p, g, lt, t); }
      if (lt > 0.02) lit.push(px, py - pr * 1.2, pr, lt * alpha);
    }
    ctx.globalAlpha = 1;
  }
  // Light on a recently revised ayah: lamp-coloured where the skin glows, gold leaf on Riwaya, brass on Hajar.
  function lightOn(sk, p, g, lt, t) {
    var a = ctx.globalAlpha, x = p.x, y = p.y - p.r * (p.kind === 'tree' ? 2.2 : 1.0) * (0.45 + 0.55 * g), r = p.r * (p.kind === 'tree' ? 1.2 : 0.9) * (0.45 + 0.55 * g);
    var flick = t ? 0.9 + 0.1 * Math.sin(t * 2.1 + p.seed) : 1;
    if (sk.bloomGlow || sk.night) { ctx.fillStyle = 'rgb(' + sk.lamp + ')'; ctx.globalAlpha = a * 0.16 * lt * flick; ctx.beginPath(); ctx.arc(x, y, r * 1.5, 0, 6.283); ctx.fill(); ctx.globalAlpha = a * 0.22 * lt * flick; ctx.beginPath(); ctx.arc(x, y, r * 0.8, 0, 6.283); ctx.fill(); }
    else if (sk.lit === 'gilt') {
      var gold = 'rgb(' + sk.litColor + ')', off = r * 0.15;
      ctx.fillStyle = gold; ctx.globalAlpha = a * 0.26 * lt; ctx.beginPath(); ctx.arc(x + off, y + off, r * 1.55, 0, 6.283); ctx.fill();
      ctx.globalAlpha = a * 0.3 * lt; ctx.beginPath(); ctx.arc(x - off * 0.5, y, r * 0.95, 0, 6.283); ctx.fill();
      ctx.strokeStyle = gold; ctx.lineWidth = Math.max(0.12, r * 0.07); ctx.globalAlpha = a * 0.75 * lt; ctx.beginPath(); ctx.arc(x, y, r * 1.3, 0, 6.283); ctx.stroke();
      for (var f = 0; f < 3; f++) { var fy = ((t || 0) * 0.25 + f / 3 + p.seed * 0.13) % 1, fx = x + Math.sin(p.seed + f * 2.1 + (t || 0) * 0.6) * r * 0.9; ctx.globalAlpha = a * 0.9 * lt * Math.sin(fy * Math.PI); ctx.beginPath(); ctx.arc(fx, y - r * 0.6 - fy * r * 1.6, Math.max(0.15, r * 0.09), 0, 6.283); ctx.fill(); }
    } else {
      var brass = 'rgb(' + sk.litColor + ')', gy = p.y + p.r * 0.05;
      ctx.fillStyle = 'rgb(246,214,140)'; ctx.globalAlpha = a * 0.45 * lt; ctx.beginPath(); ctx.ellipse(p.x, gy, r * 1.5, r * 0.5, 0, 0, 6.283); ctx.fill();
      ctx.fillStyle = brass; ctx.globalAlpha = a * 0.24 * lt * flick; ctx.beginPath(); ctx.arc(x, y, r * 1.45, 0, 6.283); ctx.fill();
      ctx.globalAlpha = a * 0.28 * lt * flick; ctx.beginPath(); ctx.arc(x, y, r * 0.8, 0, 6.283); ctx.fill();
      var gx = x - r * 0.25, gy2 = y - r * 0.55, sp = r * (0.32 + 0.1 * Math.sin((t || 0) * 1.4 + p.seed)), rot = (t || 0) * 0.3 + p.seed;
      ctx.fillStyle = 'rgb(255,244,214)'; ctx.globalAlpha = a * 0.95 * lt; ctx.beginPath();
      for (var qq = 0; qq < 8; qq++) { var ang = rot + qq * Math.PI / 4, rad = qq % 2 ? sp * 0.28 : sp; if (qq) ctx.lineTo(gx + Math.cos(ang) * rad, gy2 + Math.sin(ang) * rad); else ctx.moveTo(gx + Math.cos(ang) * rad, gy2 + Math.sin(ang) * rad); }
      ctx.closePath(); ctx.fill();
    }
    ctx.globalAlpha = a;
  }
  function plant(sk, p, g, t) {
    var x = p.x, y = p.y, r = p.r, R = rng(p.seed), i;
    if (g <= 0) return;
    var gust = t ? Math.pow(Math.max(0, Math.sin(t * 0.45 - (x + y * 0.4) * 0.02)), 4) : 0;
    var sway = t ? (Math.sin(t * 0.9 + p.seed) * 0.05 + gust * 0.28) * r : 0, a = ctx.globalAlpha;
    if (touchW && touchFade > 0) { var tdx = x - touchW.x, tdy = y - touchW.y, td = Math.hypot(tdx, tdy), reach = touchW.reach; if (td < reach && td > 0.01) sway += tdx / td * (1 - td / reach) * r * 0.7 * touchFade; }
    var sh = sk.shadow, sz = 0.45 + 0.55 * g;
    ctx.fillStyle = sh[2]; ctx.beginPath(); ctx.ellipse(x + r * sh[0] * sz, y + r * 0.08, r * (p.kind === 'tree' ? 1.15 : 0.85) * sz * sh[1], r * 0.3 * sz, 0, 0, 6.283); ctx.fill();
    if (sk.style === 'ink') { inkPlant(sk, p, g, sz, sway, R, a); ctx.globalAlpha = a; return; }
    if (sk.style === 'topiary') { topiary(sk, p, g, sz, sway * 0.3, R, a, t); ctx.globalAlpha = a; return; }
    if (p.kind === 'flower') {
      var stems = g > 0.66 ? 3 : g > 0.33 ? 2 : 1;
      for (var k = 0; k < stems; k++) {
        var off = (k - (stems - 1) / 2) * r * 0.55 + (R() - 0.5) * r * 0.2, h = r * 1.65 * sz * (1 - 0.18 * Math.abs(k - (stems - 1) / 2)), tx = x + off + sway, ty = y - h;
        ctx.strokeStyle = sk.leaf[0]; ctx.lineWidth = Math.max(0.12, r * 0.12); ctx.beginPath(); ctx.moveTo(x + off * 0.3, y); ctx.quadraticCurveTo(x + off * 0.6, y - h * 0.5, tx, ty); ctx.stroke();
        ctx.fillStyle = sk.leaf[1]; ctx.beginPath(); ctx.ellipse(x + off * 0.5 + r * 0.22, y - h * 0.4, r * 0.28, r * 0.12, -0.6, 0, 6.283); ctx.fill();
        var col = sk.bloom[(p.seed + k) % sk.bloom.length];
        if (sk.wash) { var a1 = ctx.globalAlpha; ctx.globalAlpha = a1 * 0.22; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(tx + r * 0.1, ty + r * 0.1, r * 0.95 * sz, 0, 6.283); ctx.fill(); ctx.globalAlpha = a1; }
        if (g < 0.3) { blob(sk, tx, ty, r * 0.28, col); continue; }
        for (i = 0; i < 5; i++) { var pa = i * 1.2566 + p.seed; blob(sk, tx + Math.cos(pa) * r * 0.3 * sz, ty + Math.sin(pa) * r * 0.24 * sz, r * 0.27 * sz, col); }
        blob(sk, tx, ty, r * 0.14 * sz, sk.night ? '#FFF6DA' : sk.trunk);
        if (sk.glints && t && Math.sin(t * 1.3 + p.seed * 1.7) > 0.93) { ctx.fillStyle = '#FFFBEA'; ctx.beginPath(); ctx.arc(tx - r * 0.12, ty - r * 0.12, r * 0.12, 0, 6.283); ctx.fill(); }
        if (sk.bloomGlow && curLight > 0.02) { var a2 = ctx.globalAlpha; ctx.fillStyle = 'rgb(' + sk.bloomGlow + ')'; ctx.globalAlpha = a2 * curLight * sk.bloomGlowA * 0.35; ctx.beginPath(); ctx.arc(tx, ty, r * 1.05, 0, 6.283); ctx.fill(); ctx.globalAlpha = a2 * curLight * sk.bloomGlowA * 0.5; ctx.beginPath(); ctx.arc(tx, ty, r * 0.62, 0, 6.283); ctx.fill(); ctx.globalAlpha = a2; }
      }
    } else if (p.kind === 'shrub') {
      var n = 7;
      for (i = 0; i < n; i++) { var an = Math.PI * (i / (n - 1)), cx = x + Math.cos(an) * r * 0.95 * sz + (i > 3 ? sway : 0), cy = y - r * 0.45 * sz - Math.sin(an) * r * 0.85 * sz; blob(sk, cx, cy, r * (0.5 + R() * 0.12) * sz, sk.leaf[i % sk.leaf.length]); }
      blob(sk, x + sway, y - r * 0.85 * sz, r * 0.55 * sz, sk.leaf[1]);
      if (sk.night) { ctx.strokeStyle = sk.leafHi; ctx.lineWidth = Math.max(0.1, r * 0.06); ctx.beginPath(); ctx.arc(x + sway, y - r * 0.85 * sz, r * 0.55 * sz, 3.6, 5.8); ctx.stroke(); }
      var blooms = Math.floor(Math.max(0, g - 0.45) * 12);
      for (i = 0; i < blooms; i++) blob(sk, x + (R() - 0.5) * r * 1.6 * sz + sway * 0.5, y - r * (0.4 + R() * 0.9) * sz, r * 0.13, sk.bloom[i % sk.bloom.length]);
    } else {
      var th = r * 1.7 * sz, cy2 = y - th - r * 0.55 * sz;
      ctx.fillStyle = sk.trunk; ctx.beginPath(); ctx.moveTo(x - r * 0.16, y); ctx.lineTo(x - r * 0.08 + sway * 0.4, y - th); ctx.lineTo(x + r * 0.08 + sway * 0.4, y - th); ctx.lineTo(x + r * 0.16, y); ctx.closePath(); ctx.fill();
      for (i = 0; i < 7; i++) { var at = i * 0.8976 + p.seed, dd = i === 6 ? 0 : r * 0.55 * sz; blob(sk, x + sway + Math.cos(at) * dd, cy2 + Math.sin(at) * dd * 0.75, r * (0.62 + R() * 0.12) * sz, sk.leaf[i % sk.leaf.length]); }
      if (sk.night) { ctx.strokeStyle = sk.leafHi; ctx.lineWidth = Math.max(0.1, r * 0.06); ctx.beginPath(); ctx.arc(x + sway, cy2 - r * 0.1, r * 0.95 * sz, 3.5, 5.9); ctx.stroke(); }
      var fruit = Math.floor(Math.max(0, g - 0.55) * 16);
      for (i = 0; i < fruit; i++) { var fa = R() * 6.283, fd = R() * r * 0.9 * sz; blob(sk, x + sway + Math.cos(fa) * fd, cy2 + Math.sin(fa) * fd * 0.75, r * 0.11, sk.bloom[i % sk.bloom.length]); }
    }
    ctx.globalAlpha = a;
  }
  function inkPlant(sk, p, g, sz, sway, R, a) {
    var x = p.x, y = p.y, r = p.r, i, k, lw = Math.max(0.1, r * 0.07);
    function wash(cx, cy, rx, ry, col, al) { ctx.globalAlpha = a * al; ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, 6.283); ctx.fill(); }
    function sketch(cx, cy, rx, ry) { ctx.globalAlpha = a * 0.8; ctx.strokeStyle = sk.ink; ctx.lineWidth = lw; ctx.beginPath(); var gap = Math.floor(R() * 12); for (var qq = 0; qq <= 12; qq++) { if (qq === gap) { ctx.stroke(); ctx.beginPath(); continue; } var an = qq / 12 * 6.283, w = 0.9 + 0.14 * Math.sin(an * 3 + p.seed), px = cx + Math.cos(an) * rx * w, py = cy + Math.sin(an) * ry * w; if (qq === 0 || qq === gap + 1) ctx.moveTo(px, py); else ctx.lineTo(px, py); } ctx.stroke(); }
    if (p.kind === 'tree') {
      var th = r * 1.5 * sz, cx = x + sway, cy = y - th - r * 0.5 * sz, R0 = r * 0.95 * sz;
      ctx.globalAlpha = a * 0.85; ctx.strokeStyle = sk.ink; ctx.lineWidth = Math.max(0.12, r * 0.11); ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + sway * 0.2, y - th * 0.5, cx, y - th); ctx.stroke();
      wash(cx + R0 * 0.1, cy + R0 * 0.08, R0, R0 * 0.92, sk.leaf[p.seed % 3], 0.62);
      wash(cx - R0 * 0.28, cy - R0 * 0.22, R0 * 0.6, R0 * 0.55, sk.leaf[1], 0.5);
      sketch(cx - R0 * 0.06, cy - R0 * 0.06, R0 * 0.95, R0 * 0.88);
      ctx.globalAlpha = a * 0.6; ctx.lineWidth = lw * 0.8; for (k = 0; k < 4; k++) { var lx = cx + (R() - 0.5) * R0, ly = cy + (R() - 0.5) * R0 * 0.8; ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + R0 * 0.14, ly - R0 * 0.08); ctx.stroke(); }
      var fruit = Math.floor(Math.max(0, g - 0.55) * 14);
      for (i = 0; i < fruit; i++) wash(cx + (R() - 0.5) * R0 * 1.4, cy + (R() - 0.5) * R0 * 1.2, r * 0.12, r * 0.12, sk.bloom[i % 3], 0.9);
    } else if (p.kind === 'shrub') {
      var sy = y - r * 0.55 * sz;
      wash(x + sway * 0.5, sy, r * 1.1 * sz, r * 0.62 * sz, sk.leaf[p.seed % 3], 0.62);
      wash(x - r * 0.3 * sz + sway * 0.5, sy - r * 0.18 * sz, r * 0.6 * sz, r * 0.36 * sz, sk.leaf[1], 0.5);
      ctx.globalAlpha = a * 0.8; ctx.strokeStyle = sk.ink; ctx.lineWidth = lw; ctx.beginPath();
      for (k = 0; k < 5; k++) ctx.arc(x - r * 0.8 * sz + k * r * 0.4 * sz + sway * 0.5, sy - r * 0.25 * sz - Math.sin(k / 4 * Math.PI) * r * 0.2 * sz, r * 0.22 * sz, Math.PI * 1.05, Math.PI * 1.95);
      ctx.stroke();
      var blooms = Math.floor(Math.max(0, g - 0.45) * 10);
      for (i = 0; i < blooms; i++) wash(x + (R() - 0.5) * r * 1.6 * sz, sy + (R() - 0.6) * r * 0.8 * sz, r * 0.15, r * 0.15, sk.bloom[i % 3], 0.85);
    } else {
      var stems = g > 0.66 ? 3 : g > 0.33 ? 2 : 1;
      for (k = 0; k < stems; k++) {
        var off = (k - (stems - 1) / 2) * r * 0.55 + (R() - 0.5) * r * 0.2, h = r * 2.2 * sz * (1 - 0.18 * Math.abs(k - (stems - 1) / 2)), tx = x + off + sway, ty = y - h, col = sk.bloom[(p.seed + k) % 3];
        ctx.globalAlpha = a * 0.85; ctx.strokeStyle = sk.ink; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x + off * 0.3, y); ctx.quadraticCurveTo(x + off * 0.6, y - h * 0.5, tx, ty); ctx.stroke();
        wash(x + off * 0.5 + r * 0.25, y - h * 0.4, r * 0.3, r * 0.13, sk.leaf[0], 0.7);
        if (g < 0.3) { wash(tx, ty, r * 0.22, r * 0.26, col, 0.85); continue; }
        wash(tx + r * 0.08, ty + r * 0.06, r * 0.8 * sz, r * 0.72 * sz, col, 0.2);
        wash(tx, ty, r * 0.44 * sz, r * 0.4 * sz, col, 0.8);
        sketch(tx - r * 0.04, ty - r * 0.04, r * 0.4 * sz, r * 0.36 * sz);
        ctx.globalAlpha = a * 0.9; ctx.fillStyle = sk.ink; ctx.beginPath(); ctx.arc(tx, ty, r * 0.07 * sz, 0, 6.283); ctx.fill();
      }
    }
  }
  function topiary(sk, p, g, sz, sway, R, a, t) {
    var x = p.x, y = p.y, r = p.r, i, k;
    function star8(cx, cy, rr, col) { ctx.fillStyle = col; for (var qq = 0; qq < 2; qq++) { ctx.beginPath(); for (var v = 0; v < 4; v++) { var an = v * Math.PI / 2 + qq * Math.PI / 4; if (v) ctx.lineTo(cx + Math.cos(an) * rr, cy + Math.sin(an) * rr); else ctx.moveTo(cx + Math.cos(an) * rr, cy + Math.sin(an) * rr); } ctx.closePath(); ctx.fill(); } }
    ctx.globalAlpha = a;
    if (p.kind === 'tree') {
      var th = r * 1.3 * sz, cx = x + sway, R0 = r * 0.82 * sz;
      ctx.fillStyle = sk.trunk; ctx.fillRect(x - r * 0.07, y - th, r * 0.14, th);
      if (p.seed % 3 === 0) {
        var cy = y - th - R0 * 0.9;
        ctx.fillStyle = sk.leaf[2]; ctx.beginPath(); ctx.ellipse(cx, cy, R0 * 0.56, R0 * 1.3, 0, 0, 6.283); ctx.fill();
        ctx.fillStyle = sk.leaf[1]; ctx.beginPath(); ctx.ellipse(cx - R0 * 0.16, cy - R0 * 0.1, R0 * 0.34, R0 * 1.12, 0, 0, 6.283); ctx.fill();
        ctx.fillStyle = sk.leafLight; ctx.beginPath(); ctx.ellipse(cx - R0 * 0.26, cy - R0 * 0.35, R0 * 0.12, R0 * 0.6, 0, 0, 6.283); ctx.fill();
      } else {
        var cy2 = y - th - R0 * 0.7;
        ctx.fillStyle = sk.leaf[0]; ctx.beginPath(); ctx.arc(cx, cy2, R0, 0, 6.283); ctx.fill();
        ctx.fillStyle = sk.leaf[1]; ctx.beginPath(); ctx.arc(cx - R0 * 0.2, cy2 - R0 * 0.2, R0 * 0.72, 0, 6.283); ctx.fill();
        ctx.fillStyle = sk.leafLight; ctx.beginPath(); ctx.arc(cx - R0 * 0.38, cy2 - R0 * 0.38, R0 * 0.3, 0, 6.283); ctx.fill();
        var fruit = Math.floor(Math.max(0, g - 0.55) * 12);
        for (i = 0; i < fruit; i++) { var fa = R() * 6.283, fd = R() * R0 * 0.8; star8(cx + Math.cos(fa) * fd, cy2 + Math.sin(fa) * fd, r * 0.1, sk.bloom[i % 3]); }
      }
    } else if (p.kind === 'shrub') {
      var w = r * 1.9 * sz, hf = r * 0.55 * sz, ht = r * 0.55 * sz, bx = x - w / 2 + sway;
      ctx.fillStyle = sk.leaf[2]; ctx.fillRect(bx, y - hf, w, hf);
      ctx.fillStyle = sk.leaf[1]; ctx.fillRect(bx, y - hf - ht, w, ht);
      ctx.fillStyle = sk.leafLight; ctx.fillRect(bx, y - hf - ht, w, Math.max(0.2, r * 0.07));
      var blooms = Math.floor(Math.max(0, g - 0.45) * 10);
      for (i = 0; i < blooms; i++) star8(bx + r * 0.2 + R() * (w - r * 0.4), y - hf - ht * (0.2 + R() * 0.6), r * 0.12, sk.bloom[i % 3]);
    } else {
      var stems = g > 0.66 ? 3 : g > 0.33 ? 2 : 1;
      for (k = 0; k < stems; k++) {
        var off = (k - (stems - 1) / 2) * r * 0.6, h = r * 2.1 * sz * (1 - 0.15 * Math.abs(k - (stems - 1) / 2)), tx = x + off + sway, ty = y - h;
        ctx.strokeStyle = sk.trunk; ctx.lineWidth = Math.max(0.1, r * 0.07); ctx.beginPath(); ctx.moveTo(x + off * 0.4, y); ctx.lineTo(tx, ty); ctx.stroke();
        ctx.fillStyle = sk.leaf[1]; ctx.beginPath(); ctx.moveTo(x + off * 0.55, y - h * 0.4); ctx.lineTo(x + off * 0.55 + r * 0.32, y - h * 0.52); ctx.lineTo(x + off * 0.55 + r * 0.1, y - h * 0.3); ctx.closePath(); ctx.fill();
        if (g < 0.3) { star8(tx, ty, r * 0.2, sk.bloom[(p.seed + k) % 3]); continue; }
        star8(tx, ty, r * 0.44 * sz, sk.bloom[(p.seed + k) % 3]);
        star8(tx, ty, r * 0.22 * sz, sk.bloom[(p.seed + k + 1) % 3]);
        ctx.fillStyle = sk.trunk; ctx.beginPath(); ctx.arc(tx, ty, r * 0.07 * sz, 0, 6.283); ctx.fill();
        if (t && Math.sin(t * 1.3 + p.seed * 1.7 + k) > 0.92) { ctx.fillStyle = '#FFFBEA'; ctx.beginPath(); ctx.arc(tx - r * 0.16, ty - r * 0.16, r * 0.1, 0, 6.283); ctx.fill(); }
      }
    }
  }
  function labels(sk, x, beds, alpha) {
    ctx.textAlign = 'left'; ctx.lineJoin = 'round';
    for (var n in beds) {
      var b = beds[n], sx = b.x * x.s + x.tx, sy = (b.y + b.h) * x.s + x.ty, sw = b.w * x.s, sh = b.h * x.s;
      if (sx + sw < 0 || sx > W || sy < 0 || sy - sh > H || sw < 18 || sh < 14) continue;
      var text = sw > 110 ? n + '  ' + NAMES[n - 1] : String(n);
      ctx.globalAlpha = alpha * (b.a === undefined ? 1 : b.a);
      ctx.font = (+n === S.sel ? '700 ' : '600 ') + '12px "Source Sans 3", system-ui, sans-serif';
      ctx.strokeStyle = sk.labelBg; ctx.lineWidth = 3; ctx.strokeText(text, sx + 4, sy - 5);
      ctx.fillStyle = sk.label; ctx.fillText(text, sx + 4, sy - 5);
    }
    ctx.globalAlpha = 1;
  }
  function highlight(sk, t, x, beds) {
    var list = [];
    if (find && find.hintOn) list = find.targets;
    if (find && find.found) list = [find.found];
    list.forEach(function (n) {
      var b = beds[n]; if (!b) return;
      var pulse = t ? 0.5 + 0.5 * Math.sin(t * 3) : 0.8, bx = b.x * x.s + x.tx, by = b.y * x.s + x.ty, bw = b.w * x.s, bh = b.h * x.s, pad = 4 + 4 * pulse;
      ctx.fillStyle = 'rgba(255,236,170,' + (0.18 + 0.2 * pulse) + ')'; ctx.fillRect(bx, by, bw, bh);
      ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 5; ctx.strokeRect(bx - pad, by - pad, bw + pad * 2, bh + pad * 2);
      ctx.strokeStyle = '#F2C75C'; ctx.lineWidth = 2.5; ctx.strokeRect(bx - pad, by - pad, bw + pad * 2, bh + pad * 2);
    });
  }
  function atmosphere(sk, t) {
    var i, d, nightish = sk.night || S.sky === 'night';
    if (!t) {
      if (sk.grain) { ctx.fillStyle = '#3A2E2A'; for (i = 0; i < GRAIN.length; i++) { ctx.globalAlpha = GRAIN[i].a; ctx.fillRect(GRAIN[i].x * W, GRAIN[i].y * H, 1, 1); } ctx.globalAlpha = 1; }
      return;
    }
    if (nightish) { ctx.fillStyle = '#F4E6BF'; for (i = 0; i < 24; i++) { d = DRIFT[i]; ctx.globalAlpha = 0.2 + 0.45 * (0.5 + 0.5 * Math.sin(t * 2 + d.ph)); ctx.beginPath(); ctx.arc((d.x * W + Math.sin(t * 0.4 + d.ph) * 26 + W) % W, d.y * H + Math.sin(t * 0.6 + d.ph) * 14, 1.4, 0, 6.283); ctx.fill(); } }
    if (sk.seeds && !sk.fall) { ctx.fillStyle = '#FFF6E0'; for (i = 0; i < 24; i++) { d = DRIFT[i]; ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.arc((d.x * W + t * d.v * 16 + Math.sin(t + d.ph) * 10) % W, (d.y * H + Math.sin(t * 0.5 + d.ph) * 20 + H) % H, 1.1 * d.s, 0, 6.283); ctx.fill(); } }
    if (sk.petals && !sk.fall) fallers(t, 'petal', sk);
    if (sk.fall) fallers(t, sk.fall, sk);
    if (sk.grain) { ctx.fillStyle = '#3A2E2A'; for (i = 0; i < GRAIN.length; i++) { ctx.globalAlpha = GRAIN[i].a; ctx.fillRect(GRAIN[i].x * W, GRAIN[i].y * H, 1, 1); } }
    ctx.globalAlpha = 1;
  }
  function fallers(t, kind, sk) {
    var n = kind === 'snow' ? 40 : 26;
    for (var i = 0; i < n; i++) {
      var d = DRIFT[i], speed = kind === 'snow' ? 18 : kind === 'leaves' ? 26 : 16;
      var x = (d.x * W + Math.sin(t * 0.6 + d.ph) * 30 + W) % W, y = (d.y * H + t * d.v * speed) % (H + 20) - 10;
      ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.9 * d.s + d.ph);
      if (kind === 'snow') { ctx.globalAlpha = 0.75; ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(0, 0, 1.3 * d.s + 0.4, 0, 6.283); ctx.fill(); }
      else if (kind === 'leaves') { ctx.globalAlpha = 0.8; ctx.fillStyle = ['#C9762B', '#B5562A', '#D9A441'][i % 3]; ctx.beginPath(); ctx.ellipse(0, 0, 3.6 * d.s, 1.7 * d.s, 0, 0, 6.283); ctx.fill(); }
      else if (kind === 'blossom') { ctx.globalAlpha = 0.75; ctx.fillStyle = ['#FFFFFF', '#F7D3DE', '#FBE8EE'][i % 3]; ctx.beginPath(); ctx.ellipse(0, 0, 2.6 * d.s, 1.6 * d.s, 0, 0, 6.283); ctx.fill(); }
      else { ctx.globalAlpha = 0.55; ctx.fillStyle = sk.bloom[i % 3]; ctx.beginPath(); ctx.ellipse(0, 0, 3 * d.s, 1.7 * d.s, 0, 0, 6.283); ctx.fill(); }
      ctx.restore();
    }
  }

  // The eight stages in the current skin, with the garden's middle stage marked.
  function drawLadder() {
    var cv = el.ladder; if (!cv || !cv.offsetWidth) return;
    var w = cv.offsetWidth, h = Math.round(w * 0.34), dpr = DPR || 1, c = cv.getContext('2d'), sk = skin();
    cv.style.height = h + 'px'; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    var save = ctx; ctx = c;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = sk.soil; c.fillRect(0, 0, w, h);
    c.fillStyle = sk.furrow; for (var fy = 10; fy < h - 18; fy += 7) c.fillRect(0, fy, w, 1);
    var cur = medianStage(), col = w / 8, days = [0, 1, 3, 7, 15, 30, 60, 120];
    for (var i = 0; i < 8; i++) {
      var cx = col * (i + 0.5), g = ayahGrowth(days[i]), r = Math.min(col * 0.24, h * 0.11);
      if (i === cur) { c.fillStyle = 'rgba(' + sk.lamp + ',.22)'; c.fillRect(col * i + 1, 0, col - 2, h); }
      var p = { x: cx, y: h * 0.52, r: r * 1.25, kind: 'tree', seed: 7 + i * 3 };
      c.globalAlpha = 1; curLight = 1; plant(sk, p, g, 0); lightOn(sk, p, g, 1, 0);
      p = { x: cx, y: h * 0.78, r: r * 0.95, kind: 'flower', seed: 9 + i * 3 };
      plant(sk, p, g, 0);
      c.globalAlpha = 1; c.fillStyle = sk.night ? '#F4E6BF' : '#FFFFFF'; c.font = '600 ' + Math.max(9, Math.min(12, col * 0.2)) + 'px "Source Sans 3", system-ui, sans-serif'; c.textAlign = 'center';
      c.fillText(String(days[i]), cx, h - 6);
    }
    ctx = save;
  }
  function medianStage() {
    var list = []; for (var i = 0; i < TOTAL; i++) if (S.planted[i]) list.push(S.days[i]);
    if (!list.length) return -1; list.sort(function (a, b) { return a - b; });
    return stageIndex(list[Math.floor((list.length - 1) / 2)]);
  }

  // ---------- Frame loop ----------
  var last = performance.now(), raf = 0, running = false;
  function frame(now) {
    raf = 0;
    var rdt = Math.min(1, (now - last) / 1000), dt = Math.min(0.05, rdt); last = now;
    var anim = !reduced.matches, t = anim ? now / 1000 : 0;
    var tg = targetCam(), k = anim ? 1 - Math.exp(-rdt * 7) : 1;
    var moving = Math.abs(Math.log(cam.s / tg.s)) > 0.002 || Math.abs(tg.cx - cam.cx) > 0.05 || Math.abs(tg.cy - cam.cy) > 0.05;
    cam.s = Math.exp(Math.log(cam.s) + (Math.log(tg.s) - Math.log(cam.s)) * k); cam.cx += (tg.cx - cam.cx) * k; cam.cy += (tg.cy - cam.cy) * k;
    var tf = touchFade; touchFade = touch && touch.on ? Math.min(1, touchFade + dt * 5) : Math.max(0, touchFade - dt * 1.6);
    if (year) stepYear(now);
    if (anim || dirty || moving || tf !== touchFade || FROM) { draw(t); dirty = false; }
    if (running && (anim || moving || FROM || touchFade > 0 || year)) raf = requestAnimationFrame(frame);
  }
  function kick() { dirty = true; if (running && !raf) raf = requestAnimationFrame(frame); }
  function setRunning(on) { running = on; if (on) { last = performance.now(); kick(); } else if (raf) { cancelAnimationFrame(raf); raf = 0; } }
  document.addEventListener('visibilitychange', function () { if (!el.playSec.hidden) setRunning(!document.hidden); });
  if (reduced.addEventListener) reduced.addEventListener('change', kick);

  // ---------- Entering the garden ----------
  function enterGarden() {
    root.dataset.step = 'play'; el.plantSec.hidden = true; el.playSec.hidden = false;
    var now = performance.now(), order = [], i;
    for (i = 0; i < TOTAL; i++) if (S.planted[i]) order.push(i);
    var span = Math.min(2600, order.length * 40);
    order.forEach(function (idx, k) { plantAt[idx] = now + (order.length > 1 ? span * k / (order.length - 1) : 0); });
    freeCam = false; S.sel = 0; S.open = false; closeCard();
    applyLayout(false);
    window.scrollTo(0, 0);
    resize(); setRunning(true); syncAll();
    el.canvas.focus({ preventScroll: true });
    say(plural(surahsPlanted(), 'surah') + ' planted, ' + plural(plantedTotal(), 'ayah') + '.');
  }

  // ---------- Revising ----------
  function reviseRange(list) {
    var now = performance.now(), changed = 0;
    list.forEach(function (i) {
      if (!S.planted[i] || S.last[i] === S.today) return;
      S.days[i] = Math.min(9999, S.days[i] + 1); S.last[i] = S.today; growAt[i] = now + (changed % 400) * 3; changed++;
    });
    return changed;
  }
  function plantedIn(n) { var out = []; for (var i = START[n - 1]; i < START[n]; i++) if (S.planted[i]) out.push(i); return out; }
  function allPlanted() { var out = []; for (var i = 0; i < TOTAL; i++) if (S.planted[i]) out.push(i); return out; }
  function revise() {
    stopYear();
    var scope = S.open && S.sel ? plantedIn(S.sel) : allPlanted();
    var already = scope.length && scope.every(function (i) { return S.last[i] === S.today; });
    if (already) { S.today++; }
    var before = medianStageOf(scope);
    reviseRange(scope);
    S.revisions++;
    var after = medianStageOf(scope);
    say((already ? 'Day ' + (S.today + 1) + '. ' : '') + (S.open && S.sel ? NAMES[S.sel - 1] + ' revised.' : 'Revised.') + (after > before ? ' Now ' + STAGES[after][0] + '.' : ''));
    maybeKeep();
    syncAll(); kick();
  }
  function medianStageOf(list) { if (!list.length) return -1; var d = list.map(function (i) { return S.days[i]; }).sort(function (a, b) { return a - b; }); return stageIndex(d[Math.floor((d.length - 1) / 2)]); }
  el.revise.addEventListener('click', revise);
  q('[data-c-revise]').addEventListener('click', revise);
  el.pass.addEventListener('click', function () { stopYear(); S.today++; say('Day ' + (S.today + 1) + '.'); syncAll(); kick(); });

  el.days.addEventListener('input', function () {
    stopYear(); var v = +el.days.value;
    for (var i = 0; i < TOTAL; i++) if (S.planted[i]) { S.days[i] = v; S.last[i] = v > 0 ? S.today - Math.min(+el.since.value, 9999) : -1; growAt[i] = 0; }
    syncAll(true); kick();
  });
  el.since.addEventListener('input', function () {
    stopYear(); var v = +el.since.value;
    for (var i = 0; i < TOTAL; i++) if (S.planted[i] && S.days[i] > 0) S.last[i] = S.today - v;
    syncAll(true); kick();
  });

  // ---------- A year in a minute ----------
  var year = null, rhythm = 7;
  function startYear() {
    var list = allPlanted(); if (!list.length) return;
    S.open = false; closeCard(); freeCam = false;
    year = { t0: performance.now(), d0: S.today, list: list, done: 0, miss: el.miss.checked, R: rng(S.today + 99) };
    el.year.textContent = 'Stop'; el.year.setAttribute('aria-pressed', 'true');
    say('Playing a year.'); kick();
  }
  function stopYear(finished) {
    if (!year) return;
    year = null; el.year.textContent = 'Play a year'; el.year.removeAttribute('aria-pressed');
    if (finished) { say('A year of revision, day ' + (S.today + 1) + '.'); maybeKeep(true); }
    syncAll();
  }
  function stepYear(now) {
    var per = reduced.matches ? 7 : 1; // under Reduce Motion, a week at a time
    var want = Math.min(365, Math.floor((now - year.t0) / 1000 * 10 / per) * per);
    while (year.done < want) {
      var day = year.done;
      S.today++; year.done++;
      if (year.miss && year.R() < 0.3) continue;
      var L = year.list, chunk = Math.ceil(L.length / rhythm), from = (day % rhythm) * chunk;
      for (var k = from; k < Math.min(L.length, from + chunk); k++) { var i = L[k]; if (S.last[i] !== S.today) { S.days[i]++; S.last[i] = S.today; } }
    }
    syncHud();
    if (year.done % 7 === 0) syncSliders();
    if (year.done >= 365) stopYear(true);
  }
  el.year.addEventListener('click', function () { if (year) stopYear(); else startYear(); });

  // ---------- Segmented controls ----------
  function radios(sel, cur, onPick) {
    var group = q(sel); if (!group) return;
    var btns = Array.prototype.slice.call(group.querySelectorAll('[role="radio"]'));
    function set(v) { btns.forEach(function (b) { var on = b.dataset.v === String(v); b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; }); }
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () { set(b.dataset.v); onPick(b.dataset.v); });
      b.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
        if (!d) return; e.preventDefault(); var nb = btns[(i + d + btns.length) % btns.length]; nb.focus(); nb.click();
      });
    });
    set(cur);
    return set;
  }
  radios('[data-rhythm]', 7, function (v) { rhythm = +v; });
  var setSky = radios('[data-sky]', 'night', function (v) { S.sky = v; S.skyTouched = true; kick(); });
  radios('[data-season]', 'turning', function (v) { S.season = v; syncAll(); kick(); });
  radios('[data-layout]', 'mine', function (v) { S.layout = v; freeCam = false; applyLayout(true); syncFind(); kick(); });

  (function buildSkins() {
    var box = q('[data-skins]');
    SKIN_ORDER.forEach(function (k) {
      var s = SKINS[k], b = document.createElement('button');
      b.type = 'button'; b.setAttribute('role', 'radio'); b.dataset.v = k; b.className = 'gd-skin';
      b.innerHTML = '<span class="gd-swatch" style="background:' + s.swatch + '"></span><span><span class="gd-skin-name">' + s.name + '</span><span class="gd-skin-desc">' + s.desc + '</span></span>';
      box.appendChild(b);
    });
    radios('[data-skins]', 'qiyam', function (v) {
      S.skin = v;
      if (!S.skyTouched) { S.sky = SKINS[v].night ? 'night' : 'day'; setSky(S.sky); }
      root.dataset.skin = v; syncAll(); kick();
    });
    root.dataset.skin = 'qiyam';
  })();

  // Tabs
  var tabs = qa('[role="tab"]');
  function pickTab(tab) {
    tabs.forEach(function (t) { var on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; document.getElementById(t.getAttribute('aria-controls')).hidden = !on; });
    if (tab.dataset.tab === 'learn') { if (!find) newFind(); } else if (find) { find.hintOn = false; }
    if (tab.dataset.tab !== 'learn') { find = null; }
    if (tab.dataset.tab === 'grow') drawLadder();
    kick();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { pickTab(t); });
    t.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
      e.preventDefault(); var n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); pickTab(n);
    });
  });

  // ---------- Find it ----------
  var find = null;
  function bedsNow() { return LAYOUT.order.slice(); }
  function newFind() {
    var beds = bedsNow(); if (!beds.length) return;
    var R = Math.random, kind = Math.floor(R() * 5), n = beds[Math.floor(R() * beds.length)], f = { hintOn: false, found: 0, tries: 0 };
    if (beds.length < 3 && kind > 1) kind = 0;
    if (kind === 0) { f.ask = 'Find ' + NAMES[n - 1]; f.ar = ARABIC[n - 1]; f.targets = [n]; }
    else if (kind === 1) { f.ask = 'Find surah ' + n; f.targets = [n]; }
    else if (kind === 2) { var c = AYAHS[n - 1]; f.ask = 'Find a surah with ' + plural(c, 'ayah'); f.targets = beds.filter(function (m) { return AYAHS[m - 1] === c; }); }
    else if (kind === 3) { f.ask = 'Find “' + ENGLISH[n - 1] + '”'; f.targets = beds.filter(function (m) { return ENGLISH[m - 1] === ENGLISH[n - 1]; }); }
    else {
      var longest = R() < 0.5, best = beds.reduce(function (a, m) { return longest ? (AYAHS[m - 1] > AYAHS[a - 1] ? m : a) : (AYAHS[m - 1] < AYAHS[a - 1] ? m : a); }, beds[0]);
      f.ask = 'Find the ' + (longest ? 'longest' : 'shortest') + ' surah here';
      f.targets = beds.filter(function (m) { return AYAHS[m - 1] === AYAHS[best - 1]; });
    }
    find = f; S.open = false; closeCard(); freeCam = false; syncFind(); kick();
  }
  function syncFind() {
    var box = q('[data-find]'); if (!find) return;
    q('[data-find-ask]').textContent = find.ask;
    q('[data-find-ar]').textContent = find.ar || '';
    if (!find.found && !find.tries) q('[data-find-say]').textContent = '';
    q('[data-find-note]').textContent = S.layout === 'mine' && LAYOUT.order.length < 20 ? 'Tap a bed in the garden. For more to find, show all 114 beds under Look.' : 'Tap a bed in the garden.';
    box.dataset.found = find.found ? 'true' : 'false';
  }
  function answer(n) {
    if (!find || find.found) return false;
    var line = n + ' · ' + NAMES[n - 1] + ', ' + plural(AYAHS[n - 1], 'ayah') + ', “' + ENGLISH[n - 1] + '”';
    if (find.targets.indexOf(n) >= 0) {
      find.found = n; find.hintOn = false;
      q('[data-find-say]').textContent = 'Yes. ' + line + '.';
      S.sel = n; S.open = true; openCard(); syncFind();
    } else {
      find.tries++;
      q('[data-find-say]').textContent = 'That one is ' + line + '.';
      S.sel = n;
      if (find.tries >= 3) find.hintOn = true;
    }
    kick(); return true;
  }
  q('[data-find-next]').addEventListener('click', newFind);
  q('[data-find-hint]').addEventListener('click', function () { if (find && !find.found) { find.hintOn = true; kick(); } });

  // ---------- Bed card ----------
  function openCard() {
    var n = S.sel; if (!n) return;
    var list = plantedIn(n), cnt = AYAHS[n - 1], j0 = juzOf(START[n - 1]), j1 = juzOf(START[n] - 1);
    q('[data-c-ar]').textContent = ARABIC[n - 1];
    q('[data-c-name]').textContent = n + ' · ' + NAMES[n - 1];
    q('[data-c-en]').textContent = ENGLISH[n - 1];
    q('[data-c-facts]').textContent = plural(cnt, 'ayah') + ' · ' + (j0 === j1 ? 'Juz ' + j0 : 'Juz ' + j0 + '–' + j1) + ' · ' + (MEDINAN.indexOf(n) >= 0 ? 'Medinan' : 'Meccan') + ' · surah ' + n + ' of 114';
    var mark = q('[data-c-mark]'); mark.style.left = (START[n - 1] / TOTAL * 100) + '%'; mark.style.width = Math.max(0.5, cnt / TOTAL * 100) + '%';
    var g;
    if (!list.length) g = 'Not planted.';
    else {
      var st = medianStageOf(list), d = list.map(function (i) { return S.days[i]; }).sort(function (a, b) { return a - b; })[Math.floor((list.length - 1) / 2)];
      var sn = list.map(function (i) { return since(i); }).filter(function (v) { return v !== null; });
      var lastTxt = sn.length ? (Math.min.apply(null, sn) === 0 ? 'Last revised today' : 'Last revised ' + plural(Math.min.apply(null, sn), 'day') + ' ago') : 'Not revised yet';
      g = (list.length < cnt ? plural(list.length, 'ayah') + ' planted · ' : '') + STAGES[st][0] + ' · revised on ' + plural(d, 'day') + ' · ' + lastTxt;
    }
    q('[data-c-growth]').textContent = g;
    q('[data-c-revise]').hidden = !list.length;
    q('[data-c-revise]').textContent = 'Revise ' + NAMES[n - 1];
    el.card.hidden = false; el.whole.hidden = false;
    el.revise.textContent = 'Revise ' + NAMES[n - 1];
  }
  function closeCard() { el.card.hidden = true; el.whole.hidden = true; el.revise.textContent = 'Revise all'; }
  function step(d) {
    var order = LAYOUT.order; if (!order.length) return;
    var i = order.indexOf(S.sel); i = i < 0 ? 0 : (i + d + order.length) % order.length;
    S.sel = order[i]; S.open = true; openCard(); announceBed(); kick();
  }
  q('[data-prev]').addEventListener('click', function () { step(-1); });
  q('[data-next]').addEventListener('click', function () { step(1); });
  q('[data-c-close]').addEventListener('click', function () { S.open = false; closeCard(); kick(); el.canvas.focus({ preventScroll: true }); });
  el.whole.addEventListener('click', function () { S.open = false; freeCam = false; closeCard(); kick(); });
  function announceBed() {
    var n = S.sel, list = plantedIn(n);
    say(NAMES[n - 1] + ', ' + plural(AYAHS[n - 1], 'ayah') + (list.length ? ', ' + STAGES[medianStageOf(list)][0] : ', not planted') + '.');
  }

  // ---------- Pointer, wheel, keys ----------
  var pointers = {}, drag = null, pinch = null;
  function local(e) { var r = el.canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  function setTouch(pt, on) { var x = xf(); touch = { x: pt.x, y: pt.y, on: on }; touchW = { x: (pt.x - x.tx) / x.s, y: (pt.y - x.ty) / x.s, reach: 60 / x.s + 6 }; }
  function bedAt(pt) {
    var x = xf(), wx = (pt.x - x.tx) / x.s, wy = (pt.y - x.ty) / x.s, best = 0, bd = 1e9, tol = 10 / x.s;
    for (var n in LAYOUT.beds) { var b = LAYOUT.beds[n], dx = Math.max(b.x - wx, 0, wx - b.x - b.w), dy = Math.max(b.y - wy, 0, wy - b.y - b.h), d = Math.hypot(dx, dy); if (d < bd) { bd = d; best = +n; } }
    return best && bd <= tol ? best : 0;
  }
  function tap(pt) {
    var n = bedAt(pt);
    if (find) { if (n) answer(n); return; }
    if (!n) { if (S.open) { S.open = false; closeCard(); } kick(); return; }
    S.sel = n; S.open = true; openCard(); announceBed(); kick();
  }
  function freeze() { if (!freeCam) { freeCam = true; } S.open = false; closeCard(); camTarget = { s: cam.s, cx: cam.cx, cy: cam.cy }; }
  function clampCam(c) { var f = fitScale(); c.s = Math.max(f * 0.9, Math.min(f * 16, c.s)); c.cx = Math.max(0, Math.min(390, c.cx)); c.cy = Math.max(0, Math.min(492, c.cy)); return c; }
  el.canvas.addEventListener('pointerdown', function (e) {
    var pt = local(e); pointers[e.pointerId] = pt;
    try { el.canvas.setPointerCapture(e.pointerId); } catch (err) {}
    var ids = Object.keys(pointers);
    if (ids.length === 2) { var a = pointers[ids[0]], b = pointers[ids[1]]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s: cam.s, cx: cam.cx, cy: cam.cy, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 }; drag = null; return; }
    drag = { x: pt.x, y: pt.y, cx: cam.cx, cy: cam.cy, moved: false };
    setTouch(pt, true); kick();
  });
  el.canvas.addEventListener('pointermove', function (e) {
    var pt = local(e);
    if (pointers[e.pointerId]) pointers[e.pointerId] = pt;
    if (pinch) {
      var ids = Object.keys(pointers); if (ids.length < 2) return;
      var a = pointers[ids[0]], b = pointers[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y);
      freeze(); var ns = pinch.s * d / Math.max(10, pinch.d), wx = (pinch.mx - W / 2) / pinch.s + pinch.cx, wy = (pinch.my - H / 2) / pinch.s + pinch.cy;
      camTarget = clampCam({ s: ns, cx: wx - (pinch.mx - W / 2) / ns, cy: wy - (pinch.my - H / 2) / ns }); cam.s = camTarget.s; cam.cx = camTarget.cx; cam.cy = camTarget.cy; kick(); return;
    }
    if (drag) {
      var dx = pt.x - drag.x, dy = pt.y - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) > 7) { drag.moved = true; if (!freeCam || S.open) freeze(); drag.cx = cam.cx; drag.cy = cam.cy; drag.x = pt.x; drag.y = pt.y; dx = dy = 0; }
      if (drag.moved && cam.s > fitScale() * 1.05) { camTarget = clampCam({ s: cam.s, cx: drag.cx - dx / cam.s, cy: drag.cy - dy / cam.s }); cam.cx = camTarget.cx; cam.cy = camTarget.cy; }
      setTouch(pt, true);
    } else if (e.pointerType === 'mouse') setTouch(pt, true);
    kick();
  });
  function up(e) {
    delete pointers[e.pointerId];
    if (pinch) { if (Object.keys(pointers).length < 2) pinch = null; return; }
    var dr = drag; drag = null;
    if (touch && e.pointerType !== 'mouse') touch.on = false;
    if (dr && !dr.moved && e.type === 'pointerup') tap(local(e));
    kick();
  }
  el.canvas.addEventListener('pointerup', up);
  el.canvas.addEventListener('pointercancel', up);
  el.canvas.addEventListener('pointerleave', function () { if (touch) touch.on = false; kick(); });
  el.canvas.addEventListener('wheel', function (e) {
    e.preventDefault();
    var pt = local(e); freeze();
    var ns = cam.s * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0018)), wx = (pt.x - W / 2) / cam.s + cam.cx, wy = (pt.y - H / 2) / cam.s + cam.cy;
    camTarget = clampCam({ s: ns, cx: wx - (pt.x - W / 2) / ns, cy: wy - (pt.y - H / 2) / ns });
    if (camTarget.s <= fitScale() * 1.0) { freeCam = false; }
    cam.s = camTarget.s; cam.cx = camTarget.cx; cam.cy = camTarget.cy; kick();
  }, { passive: false });
  el.canvas.addEventListener('keydown', function (e) {
    var order = LAYOUT.order; if (!order.length) return;
    var k = e.key;
    if (k === 'ArrowRight' || k === 'ArrowLeft') { e.preventDefault(); keyMove(k === 'ArrowRight' ? 1 : -1, 0); }
    else if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); keyMove(0, k === 'ArrowDown' ? 1 : -1); }
    else if (k === 'Enter' || k === ' ') { e.preventDefault(); if (!S.sel) S.sel = order[0]; if (find) answer(S.sel); else { S.open = true; openCard(); announceBed(); } kick(); }
    else if (k === 'Escape') { S.open = false; freeCam = false; closeCard(); kick(); }
    else if (k === 'r' || k === 'R') { if (!S.open && S.sel) { S.open = true; openCard(); } revise(); }
  });
  function keyMove(dx, dy) {
    var order = LAYOUT.order, beds = LAYOUT.beds;
    if (!S.sel || !beds[S.sel]) { S.sel = order[0]; }
    else if (dx) { var i = order.indexOf(S.sel); S.sel = order[(i + dx + order.length) % order.length]; }
    else {
      var b = beds[S.sel], cx = b.x + b.w / 2, cy = b.y + b.h / 2, best = 0, bd = 1e9;
      for (var n in beds) { var c = beds[n], ny = c.y + c.h / 2, nx = c.x + c.w / 2; if (dy > 0 ? ny <= cy + 1 : ny >= cy - 1) continue; var d = Math.abs(ny - cy) + Math.abs(nx - cx) * 2; if (d < bd) { bd = d; best = +n; } }
      if (best) S.sel = best;
    }
    if (S.open) openCard();
    announceBed(); kick();
  }

  // ---------- Text ----------
  var toastTimer = 0;
  function say(text) {
    el.toast.textContent = text; el.toast.classList.add('on');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.toast.classList.remove('on'); }, 2600);
  }
  function syncHud() {
    var tot = plantedTotal();
    el.day.textContent = 'Day ' + fmt(S.today + 1) + ' · ' + season().charAt(0).toUpperCase() + season().slice(1);
    el.canvas.setAttribute('aria-label', 'Your walled garden: ' + plural(LAYOUT.order.length, 'bed') + ', ' + plural(tot, 'plant') + '. ' + (medianStage() >= 0 ? 'Most plants are at ' + STAGES[medianStage()][0] + '.' : '') + (S.sel ? ' Selected: ' + NAMES[S.sel - 1] + '.' : ''));
  }
  function median(arr) { if (!arr.length) return 0; arr.sort(function (a, b) { return a - b; }); return arr[Math.floor((arr.length - 1) / 2)]; }
  function syncSliders() {
    var d = [], s = [];
    for (var i = 0; i < TOTAL; i++) if (S.planted[i]) { d.push(S.days[i]); var v = since(i); if (v !== null) s.push(v); }
    var md = median(d), ms = s.length ? median(s) : 0;
    el.days.value = Math.min(150, md); el.since.value = Math.min(40, ms);
    outputs(md, s.length ? ms : null);
  }
  function outputs(md, ms) {
    el.daysOut.textContent = fmt(md) + ' · ' + STAGES[stageIndex(md)][0];
    el.sinceOut.textContent = ms === null ? 'Not revised' : ms === 0 ? 'Today' : ms >= 30 ? plural(ms, 'day') + ' · no light' : plural(ms, 'day');
  }
  function syncAll(fromSlider) {
    syncHud();
    if (fromSlider) outputs(+el.days.value, +el.days.value > 0 ? +el.since.value : null); else syncSliders();
    if (S.open && S.sel) openCard();
    drawLadder();
  }
  function maybeKeep(force) {
    if (S.keepShown) return;
    if (force || S.revisions >= 6) { S.keepShown = true; el.keep.hidden = false; }
  }
  q('[data-keep-close]').addEventListener('click', function () { el.keep.hidden = true; el.revise.focus(); });

  window.addEventListener('resize', function () { if (!el.playSec.hidden) resize(); });
  syncPicker();
})();
