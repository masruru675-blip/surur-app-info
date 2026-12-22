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

  // ---------- Drawing ----------
  var touch = null, touchFade = 0, touchW = null, lit = [];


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
  var sprites = {}, glowCv = document.createElement('canvas');
  function glowSprite(c) {
    if (sprites[c]) return sprites[c];
    var cv = document.createElement('canvas'); cv.width = cv.height = 64;
    var g2 = cv.getContext('2d'), gr = g2.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(' + c + ',1)'); gr.addColorStop(0.25, 'rgba(' + c + ',.55)'); gr.addColorStop(0.6, 'rgba(' + c + ',.14)'); gr.addColorStop(1, 'rgba(' + c + ',0)');
    g2.fillStyle = gr; g2.fillRect(0, 0, 64, 64);
    return (sprites[c] = cv);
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

  // ---------- State ----------
  // Time runs on its own: a day every DAY_MS. Holding the time button lets a year pass in seconds,
  // revising the garden in a week's round. Growth comes from distinct days revised; light fades by 30 days.
  var DAY_MS = 10000, FAST_DAYS_PER_S = 12;
  var S = {
    planted: new Uint8Array(TOTAL), days: new Uint16Array(TOTAL), last: new Int32Array(TOTAL).fill(-1),
    count: new Uint16Array(115), time: 0.3, skin: 'qiyam', sky: 'night', sel: 0, revisions: 0, plantedEver: 0
  };
  var plantAt = new Float64Array(TOTAL), growAt = new Float64Array(TOTAL);
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var NIGHT = 1, fast = null, find = null;

  function today() { return Math.floor(S.time); }
  function since(idx) { return S.last[idx] < 0 ? null : today() - S.last[idx]; }
  function season() { return SEASON_ORDER[Math.floor((today() % 364) / 91)]; }
  function skin() { return seasonSkin(S.skin, season()); }
  function plantedTotal() { var t = 0; for (var n = 1; n <= 114; n++) t += S.count[n]; return t; }
  function surahsPlanted() { var t = 0; for (var n = 1; n <= 114; n++) if (S.count[n]) t++; return t; }
  function plantedIn(n) { var out = []; for (var i = START[n - 1]; i < START[n]; i++) if (S.planted[i]) out.push(i); return out; }
  function medianDays(list) { if (!list.length) return -1; var d = list.map(function (i) { return S.days[i]; }).sort(function (a, b) { return a - b; }); return d[Math.floor((d.length - 1) / 2)]; }

  // ---------- Elements ----------
  function q(sel) { return root.querySelector(sel); }
  var el = {
    canvas: q('[data-canvas]'), intro: q('[data-intro]'), whisper: q('[data-whisper]'), label: q('[data-label]'),
    world: q('[data-world]'), time: q('[data-time]'), clock: q('[data-clock]'), live: q('[data-live]')
  };
  var ctx = el.canvas.getContext('2d');

  // ---------- Layout and camera: all 114 beds in muṣḥaf order ----------
  var ORDER = []; for (var on = 1; on <= 114; on++) ORDER.push(on);
  var LAYOUT = (function () {
    var beds = computeBeds(ORDER), pos = computePlants(beds), idx = [];
    for (var i = 0; i < TOTAL; i++) idx.push(i);
    idx.sort(function (a, b) { return pos[a * 3 + 1] - pos[b * 3 + 1]; });
    return { beds: beds, pos: pos, order: ORDER, drawOrder: idx };
  })();
  var W = 1, H = 1, DPR = 1, cam = { s: 1, cx: 195, cy: 246 }, view = null, entering = true;
  function fitScale() { return Math.min(W / VIEW.w, H / (VIEW.h + 30)) * 0.96; }
  function fitView() { var f = fitScale(), free = Math.max(0, H - (VIEW.h + 30) * f); return { s: f, cx: 195, cy: 252 - free * 0.35 / f }; }
  // With nothing chosen by hand, the camera frames the planted beds, up to 2.6 times closer than the whole garden.
  var autoV = null;
  function frameplanted() {
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, any = false;
    for (var n = 1; n <= 114; n++) if (S.count[n]) { var b = LAYOUT.beds[n]; any = true; x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.w); y1 = Math.max(y1, b.y + b.h); }
    if (!any) { autoV = null; return; }
    var pad = 14, w = x1 - x0 + pad * 2, h = y1 - y0 + pad * 2 + 20, f = fitScale();
    var sc = Math.max(f, Math.min(f * 4, Math.min(W / w, (H - 140) / h)));
    autoV = { s: sc, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 + 6 };
  }
  function targetCam() { return view || autoV || fitView(); }
  function xf() { return { s: cam.s, tx: W / 2 - cam.cx * cam.s, ty: H / 2 - cam.cy * cam.s }; }
  function clampView(c) { var f = fitScale(); c.s = Math.max(f * 0.95, Math.min(f * 18, c.s)); c.cx = Math.max(0, Math.min(390, c.cx)); c.cy = Math.max(0, Math.min(500, c.cy)); return c; }
  function zoomed() { return cam.s > fitScale() * 1.5; }
  function resize() {
    DPR = Math.min(2, window.devicePixelRatio || 1);
    W = Math.max(1, window.innerWidth); H = Math.max(1, window.innerHeight);
    el.canvas.width = Math.round(W * DPR); el.canvas.height = Math.round(H * DPR);
    frameplanted();
    if (!view && !entering) { var t = fitView(); cam.s = t.s; cam.cx = t.cx; cam.cy = t.cy; }
    kick();
  }
  function currentBeds() { return LAYOUT.beds; }
  function currentPos() { return LAYOUT.pos; }

  // ---------- Drawing (frame) ----------
  var touch = null, touchFade = 0, touchW = null, lit = [], motes = [], fadeFrom = null, fadeT0 = 0;
  function draw(t) {
    var sk = skin(), x = xf(), beds = LAYOUT.beds, pos = LAYOUT.pos;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.fillStyle = sk.bg; ctx.fillRect(0, 0, W, H);
    ctx.setTransform(DPR * x.s, 0, 0, DPR * x.s, DPR * x.tx, DPR * x.ty);
    surroundings(sk, x);
    grounds(sk, t, beds);
    lit.length = 0;
    plants(sk, t, x, pos, beds);
    wallsFront(sk);
    if (sk.caustics && t) caustics(t);
    drawMotes(sk);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    light(sk, t);
    sky(sk, t, x);
    var zoom = clamp01((x.s / fitScale() - 1.6) / 1.4);
    if (zoom > 0) labels(sk, x, beds, zoom);
    highlight(sk, t, x, beds);
    atmosphere(sk, t);
    touchLight(sk);
    if (fadeFrom) { var k = (performance.now() - fadeT0) / 900; if (k >= 1) fadeFrom = null; else { ctx.globalAlpha = 1 - easeIO(k); ctx.drawImage(fadeFrom, 0, 0, W, H); ctx.globalAlpha = 1; } }
  }
  // Day skins darken at night and their revised plants glow. Qiyam is always night.
  function sky(sk, t, x) {
    if (sk.night || NIGHT <= 0.01) return;
    var dusk = Math.sin(Math.PI * clamp01(NIGHT * 1.6));
    if (dusk > 0.01) { var g = ctx.createLinearGradient(0, H, 0, 0); g.addColorStop(0, 'rgba(255,150,100,' + (0.22 * dusk) + ')'); g.addColorStop(1, 'rgba(110,60,120,' + (0.18 * dusk) + ')'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    ctx.save(); ctx.globalCompositeOperation = 'multiply';
    var mr = Math.round(255 - (255 - 70) * NIGHT), mg = Math.round(255 - (255 - 82) * NIGHT), mb = Math.round(255 - (255 - 140) * NIGHT);
    ctx.fillStyle = 'rgb(' + mr + ',' + mg + ',' + mb + ')'; ctx.fillRect(0, 0, W, H); ctx.restore();
    if (!lit.length) return;
    var gw = Math.max(1, Math.ceil(W / 3)), gh = Math.max(1, Math.ceil(H / 3));
    if (glowCv.width !== gw || glowCv.height !== gh) { glowCv.width = gw; glowCv.height = gh; }
    var g2 = glowCv.getContext('2d');
    g2.setTransform(1, 0, 0, 1, 0, 0); g2.clearRect(0, 0, gw, gh);
    g2.setTransform(x.s / 3, 0, 0, x.s / 3, x.tx / 3, x.ty / 3); g2.globalCompositeOperation = 'lighter';
    var spr = glowSprite(sk.litColor || sk.lamp), flick, rr;
    for (var i = 0; i < lit.length; i += 4) {
      flick = t ? 0.85 + 0.15 * Math.sin(t * 2.3 + i) : 1; rr = lit[i + 2] * 1.9;
      g2.globalAlpha = 0.42 * NIGHT * lit[i + 3] * flick; g2.drawImage(spr, lit[i] - rr, lit[i + 1] - rr, rr * 2, rr * 2);
    }
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(glowCv, 0, 0, gw * 3, gh * 3); ctx.restore();
  }
  function touchLight(sk) {
    if (!touch || touchFade <= 0) return;
    var dark = sk.night || NIGHT > 0.5, r = dark ? 120 : 90, g = ctx.createRadialGradient(touch.x, touch.y, 0, touch.x, touch.y, r);
    ctx.save(); if (!sk.night && NIGHT > 0.3) ctx.globalCompositeOperation = 'lighter';
    g.addColorStop(0, 'rgba(' + sk.lamp + ',' + (0.34 * touchFade) + ')'); g.addColorStop(1, 'rgba(' + sk.lamp + ',0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(touch.x, touch.y, r, 0, 6.283); ctx.fill();
    ctx.restore();
  }
  function highlight(sk, t, x, beds) {
    var list = find ? (find.found ? [find.found] : find.hint ? find.targets : []) : [];
    list.forEach(function (n) {
      var b = beds[n]; if (!b) return;
      var pulse = t ? 0.5 + 0.5 * Math.sin(t * 3) : 0.8, bx = b.x * x.s + x.tx, by = b.y * x.s + x.ty, bw = b.w * x.s, bh = b.h * x.s, pad = 4 + 4 * pulse;
      ctx.fillStyle = 'rgba(255,236,170,' + (0.18 + 0.2 * pulse) + ')'; ctx.fillRect(bx, by, bw, bh);
      ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 5; ctx.strokeRect(bx - pad, by - pad, bw + pad * 2, bh + pad * 2);
      ctx.strokeStyle = '#F2C75C'; ctx.lineWidth = 2.5; ctx.strokeRect(bx - pad, by - pad, bw + pad * 2, bh + pad * 2);
    });
  }
  // Motes of light rising from a bed just revised, and seeds falling into a bed just planted.
  function burst(n, kind) {
    if (reduced.matches) return;
    var b = LAYOUT.beds[n], now = performance.now(), cnt = Math.min(40, 8 + Math.round(Math.sqrt(AYAHS[n - 1]) * 3)), R = Math.random;
    for (var i = 0; i < cnt; i++) motes.push({ x: b.x + R() * b.w, y: b.y + R() * b.h, t0: now + R() * 400, life: 1200 + R() * 900, kind: kind, r: 0.5 + R() * 0.9, dx: (R() - 0.5) * 4 });
    if (motes.length > 900) motes.splice(0, motes.length - 900);
  }
  function drawMotes(sk) {
    if (!motes.length) return;
    var now = performance.now(), keep = [];
    ctx.save();
    for (var i = 0; i < motes.length; i++) {
      var m = motes[i], k = (now - m.t0) / m.life; if (k >= 1) continue; keep.push(m); if (k < 0) continue;
      if (m.kind === 'light') { ctx.fillStyle = 'rgb(' + (sk.litColor || sk.lamp) + ')'; ctx.globalAlpha = Math.sin(k * Math.PI) * 0.9; ctx.beginPath(); ctx.arc(m.x + m.dx * k, m.y - k * 22, m.r * (1 - k * 0.5), 0, 6.283); ctx.fill(); }
      else { ctx.fillStyle = sk.night ? '#F4E6BF' : sk.trunk; ctx.globalAlpha = 1 - k; var fy = m.y - 30 * (1 - k) * (1 - k); ctx.beginPath(); ctx.arc(m.x, fy, m.r * 0.6, 0, 6.283); ctx.fill(); }
    }
    ctx.restore(); motes = keep;
  }

  // ---------- Frame loop ----------
  var last = performance.now(), raf = 0, running = true, prevDay = -1;
  function nightTarget() {
    if (SKINS[S.skin].night) return 1;
    if (reduced.matches || fast) return 0.15;
    var ph = S.time % 1, n = 0.5 + 0.5 * Math.cos(2 * Math.PI * (ph - 0.82));
    var e = clamp01((n - 0.55) / 0.4); return e * e * (3 - 2 * e);
  }
  function frame(now) {
    raf = 0;
    var rdt = Math.min(1, (now - last) / 1000), dt = Math.min(0.05, rdt); last = now;
    var anim = !reduced.matches, t = anim ? now / 1000 : 0;
    // Time
    if (plantedTotal()) S.time += fast ? FAST_DAYS_PER_S * rdt : rdt * 1000 / DAY_MS;
    if (today() !== prevDay) { var from = prevDay; prevDay = today(); if (fast && from >= 0) for (var d = from + 1; d <= prevDay; d++) fastRevise(d); onNewDay(); }
    var nt = nightTarget(); NIGHT += (nt - NIGHT) * (anim ? 1 - Math.exp(-rdt * 1.5) : 1);
    S.sky = NIGHT > 0.5 ? 'night' : 'day';
    // Camera
    var tg = targetCam(), k = anim ? 1 - Math.exp(-rdt * (entering ? 1.1 : 7)) : 1;
    cam.s = Math.exp(Math.log(cam.s) + (Math.log(tg.s) - Math.log(cam.s)) * k); cam.cx += (tg.cx - cam.cx) * k; cam.cy += (tg.cy - cam.cy) * k;
    if (entering && Math.abs(Math.log(cam.s / tg.s)) < 0.01) entering = false;
    touchFade = touch && touch.on ? Math.min(1, touchFade + dt * 5) : Math.max(0, touchFade - dt * 1.6);
    draw(t);
    if (fast) el.time.style.setProperty('--p', ((S.time - fast.t0) / 365).toFixed(3));
    if (running) raf = requestAnimationFrame(frame);
  }
  function kick() { if (running && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  document.addEventListener('visibilitychange', function () { running = !document.hidden; if (running) kick(); });

  // ---------- Planting and revising ----------
  function plantSurah(n) {
    var now = performance.now(), list = [], i;
    for (i = START[n - 1]; i < START[n]; i++) if (!S.planted[i]) list.push(i);
    if (!list.length) return false;
    list.forEach(function (idx, k) { S.planted[idx] = 1; S.days[idx] = 0; S.last[idx] = -1; plantAt[idx] = now + k * Math.min(40, 1400 / list.length); });
    S.count[n] += list.length; burst(n, 'seed'); frameplanted();
    return true;
  }
  function reviseSurah(n) {
    var list = plantedIn(n), now = performance.now(), changed = 0, d = today();
    list.forEach(function (i, k) { if (S.last[i] === d) return; S.days[i] = Math.min(9999, S.days[i] + 1); S.last[i] = d; growAt[i] = now + k * 6; changed++; });
    if (changed) burst(n, 'light');
    return changed;
  }
  var stroke = null;
  function act(n) {
    if (!n) return;
    if (find) { answer(n); return; }
    if (!stroke) stroke = { mode: S.count[n] ? 'revise' : 'plant', done: {} };
    if (stroke.done[n]) return; stroke.done[n] = true;
    if (stroke.mode === 'plant') {
      if (S.count[n]) return;
      plantSurah(n); S.plantedEver++;
      if (S.plantedEver === 1) { hideIntro(); later('first', 2200, 'Tap it again to revise.'); }
    } else {
      if (!S.count[n]) return;
      var before = medianDays(plantedIn(n));
      if (reviseSurah(n)) {
        S.revisions++;
        var after = medianDays(plantedIn(n));
        if (stageIndex(after) > stageIndex(before)) whisperOnce(null, STAGES[stageIndex(after)][0] + '. ' + NAMES[n - 1] + ' has been revised on ' + plural(after, 'day') + '.');
        guide();
      } else whisperOnce('again', 'Revised today. Growth counts days, not taps.');
    }
    showLabel(n);
  }
  function onNewDay() {
    el.clock.textContent = 'Day ' + fmt(today() + 1) + ' · ' + season().charAt(0).toUpperCase() + season().slice(1);
    if (S.sel) showLabel(S.sel, true);
  }

  // ---------- A year, held ----------
  function fastRevise(d) {
    var L = fast.list; if (!L.length) return;
    var chunk = Math.ceil(L.length / 7), from = (d % 7) * chunk;
    for (var k = from; k < Math.min(L.length, from + chunk); k++) { var i = L[k]; if (S.last[i] !== d) { S.days[i]++; S.last[i] = d; } }
  }
  function startFast() {
    if (fast || !plantedTotal()) { if (!plantedTotal()) whisperOnce('plantfirst', 'Plant a surah first.'); return; }
    var list = []; for (var i = 0; i < TOTAL; i++) if (S.planted[i]) list.push(i);
    fast = { t0: S.time, list: list }; root.classList.add('is-fast'); el.time.setAttribute('aria-pressed', 'true');
    say('A year passes, revised in a week’s round.');
  }
  function stopFast() {
    if (!fast) return;
    var days = Math.round(S.time - fast.t0); fast = null; root.classList.remove('is-fast'); el.time.setAttribute('aria-pressed', 'false'); el.time.style.setProperty('--p', 0);
    if (days > 0) { say(plural(days, 'day') + ' passed.'); S.yearsHeld = (S.yearsHeld || 0) + days; guide(); }
  }
  el.time.addEventListener('pointerdown', function (e) { e.preventDefault(); try { el.time.setPointerCapture(e.pointerId); } catch (err) {} startFast(); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (ev) { el.time.addEventListener(ev, stopFast); });
  el.time.addEventListener('keydown', function (e) { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); startFast(); } });
  el.time.addEventListener('keyup', function (e) { if (e.key === ' ' || e.key === 'Enter') stopFast(); });
  el.time.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  // ---------- Worlds ----------
  function setWorld(k) {
    if (!reduced.matches && W > 1) { var snap = document.createElement('canvas'); snap.width = el.canvas.width; snap.height = el.canvas.height; snap.getContext('2d').drawImage(el.canvas, 0, 0); fadeFrom = snap; fadeT0 = performance.now(); }
    S.skin = k; root.dataset.skin = k; NIGHT = SKINS[k].night ? 1 : nightTarget();
    var nx = SKINS[SKIN_ORDER[(SKIN_ORDER.indexOf(k) + 1) % SKIN_ORDER.length]];
    el.world.style.setProperty('--sw', SKINS[k].swatch); el.world.style.setProperty('--sw2', nx.swatch);
    el.world.setAttribute('aria-label', 'World: ' + SKINS[k].name + '. Change to ' + nx.name);
    if (S.sel) showLabel(S.sel, true);
  }
  el.world.addEventListener('click', function () {
    var k = SKIN_ORDER[(SKIN_ORDER.indexOf(S.skin) + 1) % SKIN_ORDER.length]; setWorld(k);
    whisper(SKINS[k].name + ' · ' + SKINS[k].desc.charAt(0).toLowerCase() + SKINS[k].desc.slice(1));
  });

  // ---------- Words: one at a time ----------
  var wTimer = 0, seen = {}, laterTimers = {};
  function say(text) { el.live.textContent = text; }
  function whisper(text, opts) {
    opts = opts || {};
    el.whisper.innerHTML = ''; var p = document.createElement('p'); p.textContent = text; el.whisper.appendChild(p);
    if (opts.action) { var b = document.createElement('button'); b.type = 'button'; b.className = 'gd-wlink'; b.textContent = opts.action[0]; b.addEventListener('click', opts.action[1]); el.whisper.appendChild(b); }
    if (opts.link) { var a = document.createElement('a'); a.className = 'gd-wlink'; a.href = opts.link[1]; a.textContent = opts.link[0]; el.whisper.appendChild(a); }
    el.whisper.classList.add('on'); say(text);
    clearTimeout(wTimer); if (!opts.stay) wTimer = setTimeout(function () { el.whisper.classList.remove('on'); }, opts.ms || 3600);
  }
  function whisperOnce(key, text, opts) { if (key && seen[key]) return; if (key) seen[key] = 1; whisper(text, opts); }
  function later(key, ms, text, opts) { if (seen[key]) return; clearTimeout(laterTimers[key]); laterTimers[key] = setTimeout(function () { whisperOnce(key, text, opts); }, ms); }
  function guide() {
    if (S.revisions === 3) later('fade', 800, 'Light fades between revisions. Plants never shrink.', { ms: 4800 });
    if (S.revisions === 6) later('hold', 800, 'Hold the sun to let a year pass.', { ms: 5000 });
    if ((S.yearsHeld || 0) >= 120 || S.revisions >= 14) later('surur', 1400, 'In Surūr, this garden grows from your real revision.', { link: ['About Surūr', 'about.html'], ms: 9000 });
    if (S.revisions === 9 || S.revisions === 20) setTimeout(offerFind, 3000);
  }
  // A question, sometimes: find a surah in the garden.
  function offerFind() {
    if (find || fast) return;
    var R = Math.random, n = 1 + Math.floor(R() * 114), kind = Math.floor(R() * 4), f = { found: 0, tries: 0, hint: false };
    if (kind === 0) { f.ask = 'Where is ' + NAMES[n - 1] + '?'; f.targets = [n]; }
    else if (kind === 1) { f.ask = 'Where is surah ' + n + '?'; f.targets = [n]; }
    else if (kind === 2) { var c = AYAHS[n - 1]; f.ask = 'Which surahs have ' + plural(c, 'ayah') + '?'; f.targets = ORDER.filter(function (m) { return AYAHS[m - 1] === c; }); }
    else { f.ask = 'Where is “' + ENGLISH[n - 1] + '”?'; f.targets = ORDER.filter(function (m) { return ENGLISH[m - 1] === ENGLISH[n - 1]; }); }
    whisper(f.ask, { action: ['Find it', function () { find = f; whisper(f.ask + ' Tap its bed.', { action: ['Show me', function () { if (find) { find.hint = true; kick(); } }], stay: true }); }], ms: 7000 });
  }
  function answer(n) {
    var line = NAMES[n - 1] + ', ' + plural(AYAHS[n - 1], 'ayah');
    showLabel(n);
    if (find.targets.indexOf(n) >= 0) {
      find.found = n; whisper('Yes. ' + line + '.', { ms: 3200 });
      var f = find; setTimeout(function () { if (find === f) find = null; }, 2600);
    } else {
      find.tries++; if (find.tries >= 3) find.hint = true;
      whisper('That is ' + line + '. ' + find.ask, { action: ['Show me', function () { if (find) { find.hint = true; kick(); } }], stay: true });
    }
  }
  // The question comes after a quiet minute of play.
  var idleTimer = 0;
  function poke() { clearTimeout(idleTimer); idleTimer = setTimeout(function () { if (S.plantedEver) offerFind(); poke(); }, 45000); }

  // ---------- The name under your finger ----------
  var labelTimer = 0;
  function showLabel(n, quiet) {
    if (!n) return;
    S.sel = n;
    var list = plantedIn(n), cnt = AYAHS[n - 1], j0 = juzOf(START[n - 1]), j1 = juzOf(START[n] - 1);
    var grow = '';
    if (list.length) {
      var md = medianDays(list), sn = list.map(since).filter(function (v) { return v !== null; }), mn = sn.length ? Math.min.apply(null, sn) : null;
      grow = STAGES[stageIndex(md)][0] + (md > 0 ? ' · revised on ' + plural(md, 'day') : '') + (mn === null ? '' : mn === 0 ? ' · today' : ' · ' + plural(mn, 'day') + ' ago');
    }
    el.label.innerHTML = '<span class="ar" lang="ar" dir="rtl"></span><span class="gd-l-name"></span><span class="gd-l-en"></span><span class="gd-l-facts"></span>' + (grow ? '<span class="gd-l-grow"></span>' : '');
    var parts = el.label.children;
    parts[0].textContent = ARABIC[n - 1];
    parts[1].textContent = n + ' · ' + NAMES[n - 1];
    parts[2].textContent = ENGLISH[n - 1];
    parts[3].textContent = plural(cnt, 'ayah') + ' · ' + (j0 === j1 ? 'Juz ' + j0 : 'Juz ' + j0 + '–' + j1) + ' · ' + (MEDINAN.indexOf(n) >= 0 ? 'Medinan' : 'Meccan');
    if (grow) parts[4].textContent = grow;
    placeLabel();
    el.label.classList.add('on');
    if (!quiet) say(NAMES[n - 1] + ', ' + plural(cnt, 'ayah') + (grow ? ', ' + grow : ', not planted') + '.');
    clearTimeout(labelTimer); labelTimer = setTimeout(function () { el.label.classList.remove('on'); }, 3200);
  }
  function placeLabel() {
    var b = LAYOUT.beds[S.sel]; if (!b) return;
    var x = xf(), cx = (b.x + b.w / 2) * x.s + x.tx, top = b.y * x.s + x.ty, bottom = (b.y + b.h) * x.s + x.ty;
    var lw = el.label.offsetWidth || 220, lh = el.label.offsetHeight || 120;
    var y = top - lh - 14; if (y < 70) y = Math.min(H - lh - 90, bottom + 14);
    el.label.style.transform = 'translate(' + Math.round(Math.max(10, Math.min(W - lw - 10, cx - lw / 2))) + 'px,' + Math.round(Math.max(10, y)) + 'px)';
  }

  // ---------- Pointer, wheel, keys ----------
  var pointers = {}, drag = null, pinch = null;
  function local(e) { return { x: e.clientX, y: e.clientY }; }
  function setTouch(pt, on) { var x = xf(); touch = { x: pt.x, y: pt.y, on: on }; touchW = { x: (pt.x - x.tx) / x.s, y: (pt.y - x.ty) / x.s, reach: 60 / x.s + 6 }; }
  function bedAt(pt) {
    var x = xf(), wx = (pt.x - x.tx) / x.s, wy = (pt.y - x.ty) / x.s, best = 0, bd = 1e9, tol = 6 / x.s;
    for (var n = 1; n <= 114; n++) { var b = LAYOUT.beds[n], dx = Math.max(b.x - wx, 0, wx - b.x - b.w), dy = Math.max(b.y - wy, 0, wy - b.y - b.h), d = Math.hypot(dx, dy); if (d < bd) { bd = d; best = n; } }
    return best && bd <= tol ? best : 0;
  }
  function setView(v) { view = clampView(v); entering = false; }
  function paintScale() { return Math.max(fitScale() * 1.5, autoV ? autoV.s * 1.08 : 0); }
  el.canvas.addEventListener('pointerdown', function (e) {
    var pt = local(e); pointers[e.pointerId] = pt; poke();
    try { el.canvas.setPointerCapture(e.pointerId); } catch (err) {}
    var ids = Object.keys(pointers);
    if (ids.length === 2) { var a = pointers[ids[0]], b = pointers[ids[1]]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s: cam.s, cx: cam.cx, cy: cam.cy, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 }; drag = null; stroke = null; return; }
    var n = bedAt(pt);
    // At the whole-garden view a drag paints; zoomed in, a drag moves the view.
    drag = { x: pt.x, y: pt.y, cx: cam.cx, cy: cam.cy, moved: false, paint: !!n && cam.s <= paintScale(), start: n };
    stroke = null; setTouch(pt, true); kick();
  });
  el.canvas.addEventListener('pointermove', function (e) {
    var pt = local(e);
    if (pointers[e.pointerId]) pointers[e.pointerId] = pt;
    if (pinch) {
      var ids = Object.keys(pointers); if (ids.length < 2) return;
      var a = pointers[ids[0]], b = pointers[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y), ns = pinch.s * d / Math.max(10, pinch.d);
      var wx = (pinch.mx - W / 2) / pinch.s + pinch.cx, wy = (pinch.my - H / 2) / pinch.s + pinch.cy;
      setView({ s: ns, cx: wx - (pinch.mx - W / 2) / ns, cy: wy - (pinch.my - H / 2) / ns }); var tv = targetCam(); cam.s = tv.s; cam.cx = tv.cx; cam.cy = tv.cy; return;
    }
    setTouch(pt, !!drag || e.pointerType === 'mouse');
    if (drag) {
      var dx = pt.x - drag.x, dy = pt.y - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) > 6) { drag.moved = true; if (drag.paint) act(drag.start); }
      if (drag.moved) {
        if (drag.paint) { var n = bedAt(pt); if (n) act(n); }
        else { setView({ s: cam.s, cx: drag.cx - dx / cam.s, cy: drag.cy - dy / cam.s }); cam.cx = view ? view.cx : cam.cx; cam.cy = view ? view.cy : cam.cy; }
      }
    } else if (e.pointerType === 'mouse') {
      var h = bedAt(pt); el.canvas.style.cursor = h ? 'pointer' : 'default';
      if (h && h !== hoverBed) { hoverBed = h; showLabel(h, true); }
    }
  });
  var hoverBed = 0;
  function up(e) {
    delete pointers[e.pointerId];
    if (pinch) { if (Object.keys(pointers).length < 2) pinch = null; return; }
    var dr = drag; drag = null;
    if (touch && e.pointerType !== 'mouse') touch.on = false;
    if (dr && !dr.moved && e.type === 'pointerup') { stroke = null; act(bedAt(local(e))); }
    stroke = null;
  }
  el.canvas.addEventListener('pointerup', up);
  el.canvas.addEventListener('pointercancel', up);
  el.canvas.addEventListener('pointerleave', function () { if (touch) touch.on = false; hoverBed = 0; });
  el.canvas.addEventListener('wheel', function (e) {
    e.preventDefault(); poke();
    var pt = local(e), ns = cam.s * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0018));
    var wx = (pt.x - W / 2) / cam.s + cam.cx, wy = (pt.y - H / 2) / cam.s + cam.cy;
    setView({ s: ns, cx: wx - (pt.x - W / 2) / ns, cy: wy - (pt.y - H / 2) / ns });
    var tv = targetCam(); cam.s = tv.s; cam.cx = tv.cx; cam.cy = tv.cy;
  }, { passive: false });
  el.canvas.addEventListener('dblclick', function (e) { zoomTo(bedAt(local(e))); });
  function zoomTo(n) {
    if (!n || cam.s > paintScale()) { view = null; return; }
    var b = LAYOUT.beds[n], s = Math.min(W * 0.7 / b.w, H * 0.55 / b.h, fitScale() * 12);
    setView({ s: Math.max(s, fitScale() * 2), cx: b.x + b.w / 2, cy: b.y + b.h / 2 });
  }
  el.canvas.addEventListener('keydown', function (e) {
    var k = e.key; poke();
    if (k === 'ArrowRight' || k === 'ArrowLeft') { e.preventDefault(); keyMove(k === 'ArrowRight' ? 1 : -1, 0); }
    else if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); keyMove(0, k === 'ArrowDown' ? 1 : -1); }
    else if (k === 'Enter' || k === ' ') { e.preventDefault(); if (!S.sel) keyMove(0, 0); stroke = null; act(S.sel); stroke = null; }
    else if (k === '+' || k === '=') { zoomTo(S.sel || 1); }
    else if (k === '-' || k === 'Escape') { if (view) view = null; else if (autoV) view = fitView(); }
  });
  function keyMove(dx, dy) {
    var beds = LAYOUT.beds;
    if (!S.sel) S.sel = 1;
    else if (dx) S.sel = ((S.sel - 1 + dx + 114) % 114) + 1;
    else if (dy) {
      var b = beds[S.sel], cx = b.x + b.w / 2, cy = b.y + b.h / 2, best = 0, bd = 1e9;
      for (var n = 1; n <= 114; n++) { var c = beds[n], ny = c.y + c.h / 2, nx = c.x + c.w / 2; if (dy > 0 ? ny <= cy + 1 : ny >= cy - 1) continue; var d = Math.abs(ny - cy) + Math.abs(nx - cx) * 2; if (d < bd) { bd = d; best = n; } }
      if (best) S.sel = best;
    }
    showLabel(S.sel);
  }

  // ---------- Opening ----------
  function hideIntro() { el.intro.classList.add('gone'); setTimeout(function () { el.intro.hidden = true; }, 900); }
  function plantMany(list, label) {
    var k = 0;
    hideIntro();
    if (reduced.matches) { list.forEach(plantSurah); S.plantedEver += list.length; done(); return; }
    (function next() { if (k >= list.length) { done(); return; } plantSurah(list[k]); k++; setTimeout(next, Math.max(12, 900 / list.length)); })();
    function done() { S.plantedEver += 1; later('first', 1200, label + ' planted. Tap a bed to revise it.'); }
  }
  root.querySelectorAll('[data-plant]').forEach(function (b) {
    b.addEventListener('click', function () {
      var v = b.dataset.plant, list = [];
      if (v === 'juz30') for (var n = 78; n <= 114; n++) list.push(n);
      else for (var m = 1; m <= 114; m++) list.push(m);
      plantMany(list, v === 'juz30' ? 'Juz 30' : 'The whole Qur’an');
      el.canvas.focus({ preventScroll: true });
    });
  });

  window.addEventListener('resize', function () { resize(); if (S.sel) placeLabel(); });
  if (reduced.addEventListener) reduced.addEventListener('change', kick);
  resize();
  setWorld('qiyam'); fadeFrom = null;
  if (reduced.matches) entering = false;
  else { var f0 = fitScale(); cam = { s: f0 * 3.2, cx: 195, cy: 470 }; }
  onNewDay(); poke(); kick();
})();
