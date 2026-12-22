// Surūr garden: shared reference data, growth rules and layout.
// Surah names, ayah counts, juz starts, English meanings, Meccan/Medinan and revelation order are Tanzil metadata
// (tanzil.net quran-data.js, CC BY 3.0). No Qur'an text is used anywhere.
window.SururCore = (function () {
  'use strict';
  // ---------- Reference data (Tanzil) ----------
  var AYAHS = [7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];
  var NAMES = ["Al-Faatiha","Al-Baqara","Aal-i-Imraan","An-Nisaa","Al-Maaida","Al-An'aam","Al-A'raaf","Al-Anfaal","At-Tawba","Yunus","Hud","Yusuf","Ar-Ra'd","Ibrahim","Al-Hijr","An-Nahl","Al-Israa","Al-Kahf","Maryam","Taa-Haa","Al-Anbiyaa","Al-Hajj","Al-Muminoon","An-Noor","Al-Furqaan","Ash-Shu'araa","An-Naml","Al-Qasas","Al-Ankaboot","Ar-Room","Luqman","As-Sajda","Al-Ahzaab","Saba","Faatir","Yaseen","As-Saaffaat","Saad","Az-Zumar","Al-Ghaafir","Fussilat","Ash-Shura","Az-Zukhruf","Ad-Dukhaan","Al-Jaathiya","Al-Ahqaf","Muhammad","Al-Fath","Al-Hujuraat","Qaaf","Adh-Dhaariyat","At-Tur","An-Najm","Al-Qamar","Ar-Rahmaan","Al-Waaqia","Al-Hadid","Al-Mujaadila","Al-Hashr","Al-Mumtahana","As-Saff","Al-Jumu'a","Al-Munaafiqoon","At-Taghaabun","At-Talaaq","At-Tahrim","Al-Mulk","Al-Qalam","Al-Haaqqa","Al-Ma'aarij","Nooh","Al-Jinn","Al-Muzzammil","Al-Muddaththir","Al-Qiyaama","Al-Insaan","Al-Mursalaat","An-Naba","An-Naazi'aat","Abasa","At-Takwir","Al-Infitaar","Al-Mutaffifin","Al-Inshiqaaq","Al-Burooj","At-Taariq","Al-A'laa","Al-Ghaashiya","Al-Fajr","Al-Balad","Ash-Shams","Al-Lail","Ad-Dhuhaa","Ash-Sharh","At-Tin","Al-Alaq","Al-Qadr","Al-Bayyina","Az-Zalzala","Al-Aadiyaat","Al-Qaari'a","At-Takaathur","Al-Asr","Al-Humaza","Al-Fil","Quraish","Al-Maa'un","Al-Kawthar","Al-Kaafiroon","An-Nasr","Al-Masad","Al-Ikhlaas","Al-Falaq","An-Naas"];
  var ARABIC = ["الفاتحة","البقرة","آل عمران","النساء","المائدة","الأنعام","الأعراف","الأنفال","التوبة","يونس","هود","يوسف","الرعد","ابراهيم","الحجر","النحل","الإسراء","الكهف","مريم","طه","الأنبياء","الحج","المؤمنون","النور","الفرقان","الشعراء","النمل","القصص","العنكبوت","الروم","لقمان","السجدة","الأحزاب","سبإ","فاطر","يس","الصافات","ص","الزمر","غافر","فصلت","الشورى","الزخرف","الدخان","الجاثية","الأحقاف","محمد","الفتح","الحجرات","ق","الذاريات","الطور","النجم","القمر","الرحمن","الواقعة","الحديد","المجادلة","الحشر","الممتحنة","الصف","الجمعة","المنافقون","التغابن","الطلاق","التحريم","الملك","القلم","الحاقة","المعارج","نوح","الجن","المزمل","المدثر","القيامة","الانسان","المرسلات","النبإ","النازعات","عبس","التكوير","الإنفطار","المطففين","الإنشقاق","البروج","الطارق","الأعلى","الغاشية","الفجر","البلد","الشمس","الليل","الضحى","الشرح","التين","العلق","القدر","البينة","الزلزلة","العاديات","القارعة","التكاثر","العصر","الهمزة","الفيل","قريش","الماعون","الكوثر","الكافرون","النصر","المسد","الإخلاص","الفلق","الناس"];
  var ENGLISH = ["The Opening","The Cow","The Family of Imraan","The Women","The Table","The Cattle","The Heights","The Spoils of War","The Repentance","Jonas","Hud","Joseph","The Thunder","Abraham","The Rock","The Bee","The Night Journey","The Cave","Mary","Taa-Haa","The Prophets","The Pilgrimage","The Believers","The Light","The Criterion","The Poets","The Ant","The Stories","The Spider","The Romans","Luqman","The Prostration","The Clans","Sheba","The Originator","Yaseen","Those drawn up in Ranks","The letter Saad","The Groups","The Forgiver","Explained in detail","Consultation","Ornaments of gold","The Smoke","Crouching","The Dunes","Muhammad","The Victory","The Inner Apartments","The letter Qaaf","The Winnowing Winds","The Mount","The Star","The Moon","The Beneficent","The Inevitable","The Iron","The Pleading Woman","The Exile","She that is to be examined","The Ranks","Friday","The Hypocrites","Mutual Disillusion","Divorce","The Prohibition","The Sovereignty","The Pen","The Reality","The Ascending Stairways","Noah","The Jinn","The Enshrouded One","The Cloaked One","The Resurrection","Man","The Emissaries","The Announcement","Those who drag forth","He frowned","The Overthrowing","The Cleaving","Defrauding","The Splitting Open","The Constellations","The Morning Star","The Most High","The Overwhelming","The Dawn","The City","The Sun","The Night","The Morning Hours","The Consolation","The Fig","The Clot","The Power, Fate","The Evidence","The Earthquake","The Chargers","The Calamity","Competition","The Declining Day, Epoch","The Traducer","The Elephant","Quraysh","Almsgiving","Abundance","The Disbelievers","Divine Support","The Palm Fibre","Sincerity","The Dawn","Mankind"];
  var MEDINAN = [2,3,4,5,8,9,13,22,24,33,47,48,49,57,58,59,60,61,62,63,64,65,66,76,98,99,110];
  var JUZ = [[1,1],[2,142],[2,253],[3,93],[4,24],[4,148],[5,82],[6,111],[7,88],[8,41],[9,93],[11,6],[12,53],[15,1],[17,1],[18,75],[21,1],[23,1],[25,21],[27,56],[29,46],[33,31],[36,28],[39,32],[41,47],[46,1],[51,31],[58,1],[67,1],[78,1]];
  var TOTAL = 6236, START = [0];
  for (var si = 0; si < 114; si++) START.push(START[si] + AYAHS[si]);
  if (START[114] !== TOTAL) throw new Error('ayah total');
  function aid(s, a) { return START[s - 1] + a - 1; } // 0-based
  var SURAH_OF = new Uint8Array(TOTAL);
  for (var s0 = 1; s0 <= 114; s0++) for (var a0 = START[s0 - 1]; a0 < START[s0]; a0++) SURAH_OF[a0] = s0;
  var JUZ_START = JUZ.map(function (j) { return aid(j[0], j[1]); });
  function juzOf(idx) { var j = 0; while (j < 29 && JUZ_START[j + 1] <= idx) j++; return j + 1; }
  function juzRange(n) { return [JUZ_START[n - 1], n < 30 ? JUZ_START[n] - 1 : TOTAL - 1]; }
  var REVELATION = [5,87,89,92,112,55,39,88,113,51,52,53,96,72,54,70,50,69,44,45,73,103,74,102,42,47,48,49,85,84,57,75,90,58,43,41,56,38,59,60,61,62,63,64,65,66,95,111,106,34,67,76,23,37,97,46,94,105,101,91,109,110,104,108,99,107,77,2,78,79,71,40,3,4,31,98,33,80,81,24,7,82,86,83,27,36,8,68,10,35,26,9,11,12,28,1,25,100,93,14,30,16,13,32,19,29,17,15,18,114,6,22,20,21]; // Tanzil QuranData.Sura[i][2]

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
  return { AYAHS: AYAHS, NAMES: NAMES, ARABIC: ARABIC, ENGLISH: ENGLISH, MEDINAN: MEDINAN, REVELATION: REVELATION, JUZ_START: JUZ_START, TOTAL: TOTAL, START: START,
    SURAH_OF: SURAH_OF, juzOf: juzOf, juzRange: juzRange, ayahGrowth: ayahGrowth, ayahLight: ayahLight, STAGES: STAGES, stageIndex: stageIndex,
    rng: rng, clamp01: clamp01, ease: ease, easeIO: easeIO, fmt: fmt, plural: plural, FOUNT: FOUNT, VIEW: VIEW, QUADS: QUADS,
    computeBeds: computeBeds, computePlants: computePlants, KIND: KIND, SEED: SEED };
})();
