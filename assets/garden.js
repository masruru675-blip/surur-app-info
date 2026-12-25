// The garden, drawn as the app draws it: a bed for each surah and a tree for each ayah. Shapes, layout and colours come from garden-plan.js.
(function () {
  'use strict';
  var P = window.SururPlan, Q = window.SururQuran, root = document.documentElement, query = new URLSearchParams(location.search), debug = query.has('debug');
  if (!P || !Q) return;
  var AY = Q.AYAHS, reduced = window.matchMedia('(prefers-reduced-motion: reduce)'), phone = window.matchMedia('(pointer: coarse)').matches, busyAt = 0;
  ['touchstart', 'touchmove', 'scroll', 'wheel'].forEach(function (k) { window.addEventListener(k, function () { busyAt = performance.now(); }, { passive: true }); });
  var skew = 0; function clock() { return performance.now() + skew; }
  function calm() { return reduced.matches || (debug && query.has('reduce')); }
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }
  function rgb(hex) { return [1, 3, 5].map(function (i) { return parseInt(hex.slice(i, i + 2), 16) / 255; }); }
  function mix(a, b, k) { return a.map(function (v, i) { return v + (b[i] - v) * k; }); }
  // How far a tree has grown after this many days of revision, and how strong its colour is this many days after the last: the app's own rules.
  function growth(days) { return 0.1 + 0.9 * Math.min(1, Math.log2(1 + days) / Math.log2(121)); }
  function fresh(ago) { return 1 - Math.pow(clamp(ago / 35), 0.6); }

  // ---------- Drawings, made once ----------
  var LEFT = 1.75, UP = 3.55, WIDE = 3.85, HIGH = 3.95;
  function pen(g) { // the app's path calls, on a canvas
    var p = new Path2D();
    return { path: p, moveTo: function (x, y) { p.moveTo(x, y); }, lineTo: function (x, y) { p.lineTo(x, y); }, quadTo: function (a, b, x, y) { p.quadraticCurveTo(a, b, x, y); }, close: function () { p.closePath(); },
      addCircle: function (x, y, r) { p.moveTo(x + r, y); p.arc(x, y, r, 0, 7); }, addOval: function (b) { p.moveTo(b.x + b.width, b.y + b.height / 2); p.ellipse(b.x + b.width / 2, b.y + b.height / 2, b.width / 2, b.height / 2, 0, 0, 7); }, addRect: function (b) { p.rect(b.x, b.y, b.width, b.height); } };
  }
  function plant(size, skin, night, strong, variant) {
    var c = document.createElement('canvas'), g = c.getContext('2d'), k = SKINS[skin], art = night ? k.night : k.day, thin = k.plant === 'cypress' ? 0.75 : 1; c.width = c.height = size;
    g.scale(size / WIDE, size / HIGH); g.translate(LEFT, UP); g.lineCap = 'round';
    g.globalAlpha = variant < 0 ? 0.7 : art.shadow.opacity; g.fillStyle = variant < 0 ? art.soilEdge : art.shadow.color; g.beginPath();
    if (variant < 0) { g.ellipse(0, 0, 0.42, 0.16, 0, 0, 7); g.fill(); return c; } // an ayah not memorised yet: a mark in the soil
    g.ellipse(art.shadow.offset * thin, 0.08, thin * art.shadow.length, 0.26, 0, 0, 7); g.fill();
    var layers = {}, list = [], look = {}; for (var n in art) look[n] = art[n]; if (strong) look.leaves = art.fresh;
    P.DRAW[k.plant]({ get: function (rank, color, alpha, stroke) { var id = [rank, color, alpha, stroke].join(); if (!layers[id]) { layers[id] = pen(g); list.push({ rank: rank, color: color, alpha: alpha === undefined ? 1 : alpha, stroke: stroke || 0, pen: layers[id] }); } return layers[id]; } }, look, variant * 31 + 7, 1);
    list.sort(function (a, b) { return a.rank - b.rank; }).forEach(function (l) { g.globalAlpha = l.alpha; if (l.stroke) { g.strokeStyle = l.color; g.lineWidth = l.stroke; g.stroke(l.pen.path); } else { g.fillStyle = l.color; g.fill(l.pen.path); } });
    // Seen this close, the crown also needs its small leaves: lit from the top left, only where the tree already is.
    if (size > 300 && (k.plant === 'orange' || k.plant === 'olive')) {
      g.globalCompositeOperation = 'source-atop'; var r = P.seededRandom(variant * 977 + 3), top = k.plant === 'orange' ? -1.02 : -1.1;
      for (var i = 0; i < 950; i++) { var x = -1.5 + r() * 3, y = -3.4 + r() * (3.4 + top), lit = (-x * 0.55 - (y + 2) * 0.8) + (r() - 0.5) * 1.5; g.fillStyle = look.leaves[lit > 0.28 ? 1 : lit < -0.32 && r() < 0.6 ? 2 : 0]; g.globalAlpha = lit > 0.28 ? 0.5 : 0.62; g.beginPath(); g.ellipse(x, y, 0.062 + r() * 0.022, 0.03, -0.7 + r() * 1.5, 0, 7); g.fill(); }
    }
    return c;
  }
  var SKINS = P.SKINS;
  function latticeTile(kind) { var c = document.createElement('canvas'), g = c.getContext('2d'), p = pen(g); c.width = c.height = 256; g.scale(256 / P.REPEAT, 256 / P.REPEAT); P.lattice(p, kind); g.strokeStyle = '#fff'; g.lineWidth = 1; g.stroke(p.path); return c; }
  function birdFrame(i) { var c = document.createElement('canvas'), g = c.getContext('2d'), p = pen(g); c.width = c.height = 128; g.translate(64, 64); g.scale(38, 38); P.bird(p, -(0.18 + (i / 7 * 2 - 1) * 0.75)); g.fillStyle = '#fff'; g.fill(p.path); return c; }

  function star() { var c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 128; g.translate(64, 64); g.lineWidth = 3.7; g.strokeStyle = '#fff'; [[1, 0.765], [0.5, 0.3]].forEach(function (r) { g.beginPath(); for (var i = 0; i < 16; i++) { var q = -Math.PI / 2 + i / 16 * Math.PI * 2, d = (i % 2 ? r[1] : r[0]) * 58; g.lineTo(Math.cos(q) * d, Math.sin(q) * d); } g.closePath(); g.stroke(); }); return c; }

  // ---------- On the graphics chip ----------
  var HEAD = '#version 300 es\nprecision highp float; precision highp sampler2DArray;\n';
  var AIR = 'uniform vec2 res; uniform float t, q, roof, wall, still, web; uniform vec3 fresh1, shade, sun, white; uniform sampler2D lines, fog;\n' +
    'float fade(vec2 p) { return smoothstep(roof - 30.0, roof + 4.0, p.y) * smoothstep(wall - 90.0, wall + 10.0, p.x); }\n' +
    // Light from the top left, light through the lattice, and mist over the ground.
    'vec3 lit(vec3 c, vec2 p) { float d = length(p - vec2(res.x * 0.12, -40.0)) / (max(res.x, res.y) * 1.15); c = mix(c, sun, mix(0.14 * max(0.0, 1.0 - d / 0.45), 0.2 * max(0.0, 1.0 - d / 0.5), q)); c = mix(c, shade, mix(0.31 * clamp((d - 0.45) / 0.55, 0.0, 1.0), 0.06 * clamp((d - 0.62) / 0.38, 0.0, 1.0), q));\n' +
    '  float band = 0.5 + 0.5 * sin(p.x * 0.012 + p.y * 0.009 - t * 0.42), l = texture(lines, (p + vec2(t * 2.6, t * 1.7)) / 62.0).a * (0.3 + 0.7 * band * band * band) * mix(0.3, 0.8, fade(p)) * web; c = mix(c + fresh1 * l * 0.2, mix(c, fresh1, l * 0.3), q);\n' +
    '  float m = texture(fog, vec2(p.x / res.x, 1.0 - p.y / res.y)).r; return mix(c + fresh1 * m * (1.0 - c), mix(c, white, m), q); }\n';
  var QUAD = 'const vec2 Z[4] = vec2[4](vec2(0, 0), vec2(1, 0), vec2(0, 1), vec2(1, 1));\nvec4 at(vec2 p, vec2 r) { return vec4(p.x / r.x * 2.0 - 1.0, 1.0 - p.y / r.y * 2.0, 0, 1); }\n';
  // The mist is soft, so it is worked out on a picture an eighth of the size and stretched. Working it out for every dot is what made phones stutter.
  var MIST = [HEAD + 'uniform vec2 res; out vec2 p;\n' + QUAD + 'void main() { p = Z[gl_VertexID] * res; gl_Position = at(p, res); }',
    HEAD + 'uniform vec2 res; uniform float t, q; in vec2 p; out vec4 o;\n' +
    'float dice(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }\n' +
    'float soft(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(dice(i), dice(i + vec2(1, 0)), f.x), mix(dice(i + vec2(0, 1)), dice(i + vec2(1, 1)), f.x), f.y); }\n' +
    'float mist(vec2 p) { vec2 u = p * 0.009 * min(1.0, 620.0 / res.x + 0.25) + 40.0; mat2 turn = mat2(0.8, 0.6, -0.6, 0.8); float fold = soft(turn * u * 1.3 + vec2(-t * 0.05, t * 0.03)); float n = soft(u + vec2(t * 0.07, 0) + fold) * 0.55 + soft(turn * u * 2.3 + vec2(t * 0.11, -t * 0.04) + fold) * 0.3 + soft(turn * turn * u * 4.6 + fold) * 0.15;\n' +
    '  float s = p.x * 0.9 - p.y * 0.5 + sin(t * 0.09) * 70.0, ray = (0.5 + 0.5 * sin(s * 0.021)) * (0.5 + 0.5 * sin(s * 0.047 + t * 0.16));\n' +
    '  return smoothstep(0.25, 0.9, n) * mix(0.2, 0.6, q) * mix(0.55, 1.0, smoothstep(0.0, res.y * 0.3, p.y)) + ray * ray * mix(0.1, 0.45, q) * max(0.0, 1.0 - p.y / (res.y * 0.8)); }\n' + 'void main() { o = vec4(clamp(mist(p), 0.0, 1.0), 0, 0, 1); }'];
  var GROUND = [HEAD + 'uniform vec2 res; out vec2 p;\n' + QUAD + 'void main() { p = Z[gl_VertexID] * res; gl_Position = at(p, res); }',
    HEAD + AIR + 'uniform vec3 path; in vec2 p; out vec4 o; void main() { o = vec4(mix(path, lit(path, p), smoothstep(0.0, 90.0, p.y)), 1); }'];
  var BEDS = [HEAD + 'layout(location=0) in vec4 B; layout(location=1) in vec4 I; uniform vec2 res; uniform vec3 cam; uniform float opened, dim; out vec2 p, l, size; out float due, seen, bare;\n' + QUAD +
    'void main() { bare = I.y; size = B.zw * cam.x; vec2 a = B.xy * cam.x + cam.yz; l = mix(vec2(-14), size + 14.0, Z[gl_VertexID]); p = a + l; due = I.x; seen = (float(gl_InstanceID) == opened ? 1.0 : 1.0 - dim) * I.z; gl_Position = at(p, res); }',
    HEAD + AIR + 'uniform vec3 soil, path, dueLine; uniform float corner; in vec2 p, l, size; in float due, seen, bare; out vec4 o;\n' +
    'float box(vec2 a, float r) { vec2 h = size * 0.5, d = abs(a - h) - h + r; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r; }\n' +
    'void main() { float r = min(corner, 0.24 * min(size.x, size.y)), d = box(l, r), inside = clamp(0.5 - d, 0.0, 1.0);\n' +
    '  vec2 v = vec2(size.x * 0.35, size.y); float g = clamp(dot(l, v) / dot(v, v), 0.0, 1.0); vec3 c = lit(mix(soil, mix(soil, fresh1, 0.125), g < 0.45 ? g * 0.78 : 0.35 + (g - 0.45) * 1.18), p); c = mix(c, lit(mix(path, soil, mix(0.55, 0.22, q)), p), bare);\n' +
    '  float edge = clamp(1.0 - abs(d - 0.3) / 0.8, 0.0, 1.0), lip = clamp(1.0 - abs(d + 0.9) / 0.8, 0.0, 1.0); vec2 w = vec2(size.x * 0.6, size.y); float k = clamp(dot(l, w) / dot(w, w), 0.0, 1.0);\n' +
    '  c = mix(c, vec3(1), (1.0 - bare) * lip * mix(mix(0.3, 0.04, k), mix(0.95, 0.2, k), q)); vec4 a = vec4(c * inside, inside); vec3 e = mix(path, fresh1, 0.46); a = mix(a, vec4(e, 1), edge * mix(0.55, 0.8, q) * (1.0 - 0.45 * bare)); a = mix(a, vec4(dueLine, 1), due * clamp(1.6 - abs(d), 0.0, 1.0));\n' +
    '  float dark = (1.0 - smoothstep(-3.0, 7.0, box(l - vec2(1.5, 3.0), r))) * mix(0.5, 0.2, q) * (1.0 - bare); a += vec4(shade * dark, dark) * (1.0 - a.a); o = a * fade(p) * seen; }'];
  var TREES = [HEAD + 'layout(location=0) in vec4 T; layout(location=1) in vec3 D; layout(location=2) in float bed; uniform vec2 res; uniform vec3 cam, touch, hand; uniform float t, still, opened, dim, halo, q, crown, marks, swell; out vec2 u, p; flat out float leaf; out float strong, seen, glint;\n' + QUAD +
    'void main() { vec2 c = Z[gl_VertexID]; float x = clamp(D.x, 0.0, 1.0), pop = 1.0 + 2.2 * pow(x - 1.0, 3.0) + 1.2 * pow(x - 1.0, 2.0), R = T.z * cam.x; bool bare = D.x < 0.002; vec2 foot = T.xy * cam.x + cam.yz; float s = (0.45 + 0.55 * D.y) * pop * swell;\n' +
    '  float g = sin(foot.x * 0.017 + foot.y * 0.011 - t * 1.05) * 0.62 + sin(foot.x * 0.052 - foot.y * 0.031 - t * 1.9) * 0.38; g *= 0.6 + 0.4 * sin(t * 0.21 + foot.y * 0.006); vec2 f = foot - touch.xy; float far = length(f), ring = (far - touch.z * 260.0) / 46.0, push = touch.z < 0.0 ? 0.0 : exp(-ring * ring) * exp(-touch.z * 1.3); g = still > 0.5 ? 0.0 : g; vec2 away = foot - hand.xy; float lean = still > 0.5 ? 0.0 : hand.z * exp(-dot(away, away) / 7000.0);\n' +
    '  glint = 1.0 + mix(0.1, 0.07, q) * g + 0.35 * push + 0.16 * lean; strong = D.z; leaf = bare ? -1.0 : T.w; seen = bed == opened ? 1.0 : 1.0 - dim; u = c;\n' +
    '  if (halo > 0.5) { p = foot - vec2(0, q < 0.5 ? R * crown * s : 0.0) + (c * 2.0 - 1.0) * R * 2.6 * s; if (bare) p = vec2(-99); }\n' +
    '  else { vec2 l = vec2(-1.75, -3.55) + c * vec2(3.85, 3.95); float h = max(0.0, -l.y) / 3.5; p = foot + l * R * (bare ? 1.0 : s); p.x += pow(h, 1.4) * (g + push * 2.0 * f.x / max(far, 1.0) + lean * 1.9 * away.x / (abs(away.x) + 24.0)) * min(R * 0.24, 13.0) * s; }\n' +
    '  if (bare && marks < 0.004) p = vec2(-99); gl_Position = at(p, res); }',
    HEAD + 'uniform sampler2DArray art; uniform float q, roof, wall, halo, marks, soft; uniform vec3 glow; in vec2 u, p; flat in float leaf; in float strong, seen, glint; out vec4 o;\n' +
    'vec4 one(float k) { return leaf < 0.0 ? texture(art, vec3(u, 16.0 + k)) * marks : mix(texture(art, vec3(u, k * 8.0 + leaf), -0.6), texture(art, vec3(u, k * 8.0 + 4.0 + leaf), -0.6), strong); }\n' +
    'void main() { float f = smoothstep(roof - 30.0, roof + 4.0, p.y) * smoothstep(wall - 90.0, wall + 10.0, p.x) * seen; if (halo > 0.5) { float d = length(u * 2.0 - 1.0), a = d < 0.45 ? mix(1.0, 0.4, d / 0.45) : 0.4 * max(0.0, 1.0 - (d - 0.45) / 0.55); a *= strong * f * soft; o = q < 0.5 ? vec4(glow * a * 0.15 * (1.0 - q * 2.0), 0) : vec4(glow, 1) * a * 0.6 * (q * 2.0 - 1.0); return; }\n' +
    '  vec4 c = q < 0.004 ? one(0.0) : q > 0.996 ? one(1.0) : mix(one(0.0), one(1.0), q); o = vec4(min(c.rgb * glint, vec3(c.a)), c.a) * f; }'];
  var BITS = [HEAD + 'layout(location=0) in vec4 S; layout(location=1) in vec4 K; layout(location=2) in vec3 C; uniform vec2 res; out vec2 u; out vec4 k; out vec3 c;\n' + QUAD + 'void main() { u = Z[gl_VertexID]; k = K; c = C; vec2 l = (u * 2.0 - 1.0) * S.zw; float a = cos(K.z), b = sin(K.z); gl_Position = at(S.xy + vec2(l.x * a - l.y * b, l.x * b + l.y * a), res); }',
    HEAD + 'uniform sampler2DArray birds; in vec2 u; in vec4 k; in vec3 c; out vec4 o; void main() { float d = length(u * 2.0 - 1.0), a = k.x >= 0.0 ? texture(birds, vec3(u, k.x)).a : k.x > -1.5 ? (d < 0.45 ? mix(1.0, 0.4, d / 0.45) : 0.4 * max(0.0, 1.0 - (d - 0.45) / 0.55)) : smoothstep(1.0, 0.8, d); a *= k.y; o = vec4(c * a, a * (1.0 - k.w)); }'];

  // ---------- One garden ----------
  function Garden(cv, opts) {
    opts = opts || {};
    var gl = cv.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'low-power' }), me = this; if (!gl) return;
    var W = 0, H = 0, raf = 0, last = 0, seen = true, sharp = 2, pending = true, planted = 0, slowFor = 0, skin = opts.skin || root.dataset.skin || 'qiyam', skinTo = skin, night = root.dataset.tone === 'day' ? 1 : 0, nightTo = night, touch = [0, 0, -1], area = null, zoomed = 1, bed0 = -1, near0 = 1;
    // `extra`: how many trees stand in each of the beds that are not surahs. They are numbered from 115 and lie well below the garden.
    var AY = Q.AYAHS.concat(opts.extra || []), surahs = opts.surahs || AY.map(function (_, i) { return i + 1; }), main = surahs.length - (opts.extra || []).length, from = [], total = 0; surahs.forEach(function (n) { from.push(total); total += AY[n - 1]; });
    var beds = [], trees = new Float32Array(total * 4), live = new Float32Array(total * 3), whose = new Float32Array(total), due = {}, seq = null;
    var onTo = new Float32Array(total), onAt = new Float64Array(total), grow = new Float32Array(total), growTo = new Float32Array(total).fill(0.4), deep = new Float32Array(total), deepTo = new Float32Array(total), deepAt = new Float64Array(total), stale = true;
    var cam = { scale: 1, x: 0, y: 0 }, was = cam, aim = null, aimAt = 0, aimFor = 0, roof = -99, roofTo = -99, wall = -999, wallTo = -999, hand = [0, 0, 0], handTo = [0, 0, 0], dim = 0, dimTo = 0, opened = -1, marks = 0, marksTo = 0, made = {}, tex = null, kept = {}, swell = 1, web = 1, corner = SKINS[skin].corner, tints = null, tintAt = 0, next = [];
    surahs.forEach(function (n, b) { for (var i = 0; i < AY[n - 1]; i++) whose[from[b] + i] = b; });

    function program(src) {
      var p = gl.createProgram(); src.forEach(function (s, i) { var h = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER); gl.shaderSource(h, s); gl.compileShader(h); if (debug && !gl.getShaderParameter(h, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); });
      gl.linkProgram(p); var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (var i = 0; i < n; i++) { var name = gl.getActiveUniform(p, i).name; u[name] = gl.getUniformLocation(p, name); } return { p: p, u: u };
    }
    function layers(unit, list, size) { var id = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D_ARRAY, id); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.floor(Math.log2(size)) + 1, gl.RGBA8, size, size, list); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (w) { gl.texParameteri(gl.TEXTURE_2D_ARRAY, w, gl.CLAMP_TO_EDGE); }); return id; }
    function put(unit, i, c) { gl.activeTexture(gl.TEXTURE0 + unit); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, c.width, c.height, 1, gl.RGBA, gl.UNSIGNED_BYTE, c); }
    var SIZE = opts.size || 384, buffers = {}, vao = {}, fog = null, veil = null, fogW = 0, fogH = 0;
    // The plants for night or day, drawn when first needed.
    function part(day, i) { if (i < 8) put(0, day * 8 + i, plant(SIZE, skin, !day, i > 3, i % 4)); else { put(0, 16 + day, plant(SIZE, skin, !day, false, -1)); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); } }
    function draw(day) { if (made[day] === true) return; for (var i = made[day] || 0; i < 9; i++) part(day, i); made[day] = true; }
    // The same, one plant at a time, so it never holds up a frame.
    function later(day) { if (made[day] === true || skinTo !== skin) return; if (performance.now() - busyAt < 900) { setTimeout(function () { later(day); }, 300); return; } var i = made[day] || 0; part(day, i); made[day] = i === 8 ? true : i + 1; if (i < 8) setTimeout(function () { later(day); }, 90); }
    function tile() { gl.activeTexture(gl.TEXTURE1); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, latticeTile(SKINS[skin].plant)); gl.generateMipmap(gl.TEXTURE_2D); }
    function setup() {
      made = {}; kept = { mist: program(MIST), ground: program(GROUND), beds: program(BEDS), trees: program(TREES), bits: program(BITS) };
      tex = layers(0, 18, SIZE); layers(2, 9, 128); for (var i = 0; i < 8; i++) put(2, i, birdFrame(i)); put(2, 8, star()); gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
      gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, fog = gl.createTexture()); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(function (f) { gl.texParameteri(gl.TEXTURE_2D, f, gl.LINEAR); }); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (f) { gl.texParameteri(gl.TEXTURE_2D, f, gl.CLAMP_TO_EDGE); }); veil = gl.createFramebuffer(); fogW = 0;
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); tile();
      function lay(name, parts) { vao[name] = gl.createVertexArray(); gl.bindVertexArray(vao[name]); parts.forEach(function (p) { if (!buffers[p[0]]) buffers[p[0]] = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffers[p[0]]); gl.enableVertexAttribArray(p[1]); gl.vertexAttribPointer(p[1], p[2], gl.FLOAT, false, p[3] || 0, p[4] || 0); gl.vertexAttribDivisor(p[1], 1); }); }
      buffers = {}; vao.none = gl.createVertexArray(); lay('beds', [['bed', 0, 4, 32, 0], ['bed', 1, 4, 32, 16]]); lay('trees', [['tree', 0, 4], ['live', 1, 3], ['whose', 2, 1]]); lay('bits', [['bits', 0, 4, 44, 0], ['bits', 1, 4, 44, 16], ['bits', 2, 3, 44, 32]]);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffers.whose); gl.bufferData(gl.ARRAY_BUFFER, whose, gl.STATIC_DRAW);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0); stale = pending = true;
    }

    // ---------- Where everything stands ----------
    function layout() {
      if (!W || !area) return; seq = null; zoomed = surahs.length > 60 ? (W < 700 ? 1.7 : 1.25) : surahs.length > 4 ? 1.15 : 1; // laid out a little larger than shown, so small beds keep room for their trees
      if (opts.four) { layFar(); stale4 = true; } else beds = P.fitGarden(surahs.slice(0, main).map(function (n) { return AY[n - 1]; }), { x: 0, y: 0, width: area.w * zoomed, height: area.h * zoomed }, surahs.length > 60 ? 3 : 5);
      if (area.plots) { var o = area.plots, down = Math.ceil((surahs.length - main) / o.across), gap = o.gap * zoomed, w = (o.w * zoomed - gap * (o.across - 1)) / o.across, h = (o.h * zoomed - gap * (down - 1)) / down; for (var n = 0; n < surahs.length - main; n++) beds[main + n] = { x: (area.w - o.w) / 2 * zoomed + (n % o.across) * (w + gap), y: (opts.four ? H * 2.2 : area.h + H * 1.2) * zoomed + Math.floor(n / o.across) * (h + gap), width: w, height: h }; }
      beds.forEach(function (b, k) { if (!opts.four || k >= main) P.grove(surahs[k], AY[surahs[k] - 1], b, SKINS[skin].plant).forEach(function (p) { var i = (from[k] + p.index) * 4; trees[i] = p.x; trees[i + 1] = p.y; trees[i + 2] = p.r; trees[i + 3] = p.variant; }); });
      if (opts.four) arrange();
      place();
    }
    // One garden with two views, by the app's own rules (domain/garden-whole.ts): what is known filling the screen, and all 114 surahs in four parts.
    // `way.at` is 0 at the first and 1 at the second. In between every bed is on its way, and its trees with it.
    var mine = [], every = [], mineT = opts.four && new Float32Array(total * 3), everyT = opts.four && new Float32Array(total * 3), known = {}, bare = new Float32Array(surahs.length), clear = new Float32Array(surahs.length).fill(1), lates = [], parts = [], centre = null, stale4 = true, nearIn = null, farIn = null, way = { at: 1, from: 1, to: 1, start: 0, ms: 0 };
    // Where each tree stands in its bed, from 0 to 1, and its size.
    function stand(into, list) { list.forEach(function (b, k) { if (b) P.grove(surahs[k], AY[surahs[k] - 1], b, SKINS[skin].plant).forEach(function (p) { var i = from[k] + p.index; into[i * 3] = (p.x - b.x) / b.width; into[i * 3 + 1] = (p.y - b.y) / b.height; into[i * 3 + 2] = p.r; trees[i * 4 + 3] = p.variant; }); }); }
    function layFar() {
      var b = farIn || area, w = b.w * zoomed, h = b.h * zoomed, gap = Math.max(12, Math.min(26, Math.min(b.w, b.h) * 0.055)) * zoomed, cw = (w - gap) / 2, ch = (h - gap) / 2, counts = surahs.slice(0, main).map(function (n) { return AY[n - 1]; }), cuts = P.quarterCuts(counts); every = [];
      parts = [0, 1, 2, 3].map(function (i) { var box = { x: (i % 2) * (cw + gap), y: i > 1 ? ch + gap : 0, width: cw, height: ch }; every = every.concat(P.fitGarden(counts.slice(cuts[i], cuts[i + 1]), box, 3)); return box; });
      centre = { x: w / 2, y: h / 2 }; lates = every.map(function (b) { return P.setOff(b, w, h); }); stand(everyT, every);
    }
    function layNear() {
      stale4 = false; var b = nearIn || area, list = surahs.slice(0, main).filter(function (n) { return known[n]; }), fit = P.fitGarden(list.map(function (n) { return AY[n - 1]; }), { x: 0, y: 0, width: b.w * zoomed, height: b.h * zoomed }, list.length > 30 ? 3 : 5);
      mine = surahs.slice(0, main).map(function (n) { var i = list.indexOf(n); return i < 0 ? null : fit[i]; }); stand(mineT, mine);
    }
    /** Where a bed is, or will be once the way there is over. */
    function goal(k) { if (!opts.four || k >= main) return beds[k]; if (way.to > 0.5) return every[k]; if (stale4) layNear(); return mine[k]; }
    function arrange() {
      if (way.at < 1 && stale4) layNear();
      for (var k = 0; k < main; k++) {
        var a = way.at < 1 && mine[k], b = every[k], t = !a || way.at >= 1 ? b : way.at <= 0 ? a : P.travel(a, b, lates[k], way.at), size = t === b ? 1 : t === a ? 0 : t.size, dip = t.dip || 1; beds[k] = { x: t.x, y: t.y, width: t.width, height: t.height }; clear[k] = a ? 1 : ease((way.at - 0.35) / 0.65);
        for (var i = from[k], end = i + AY[surahs[k] - 1]; i < end; i++) { var j = i * 3, v = i * 4, fx = everyT[j], fy = everyT[j + 1], r = everyT[j + 2]; if (size < 1) { fx = mineT[j] + (fx - mineT[j]) * size; fy = mineT[j + 1] + (fy - mineT[j + 1]) * size; r = mineT[j + 2] + (r - mineT[j + 2]) * size; } trees[v] = t.x + fx * t.width; trees[v + 1] = t.y + fy * t.height; trees[v + 2] = r * dip; }
      }
    }
    /** The surahs that are known. The rest is bare ground, seen only in the whole Qur'an. */
    me.keep = function (list) { known = {}; list.forEach(function (n) { known[n] = true; }); stale4 = true; if (area && way.at < 1) arrange(); if (area) place(); pending = true; kick(); };
    /** The room each view is laid out for, where it is not the garden's own. */
    me.rooms = function (a, b) { function same(x, y) { return x === y || (x && y && Math.abs(x.w - y.w) < 1 && Math.abs(x.h - y.h) < 1); } if (same(a, nearIn) && same(b, farIn)) return; nearIn = a; farIn = b; if (area) { layout(); kick(); } };
    /** Goes to one view or the other: 0 for what is known, 1 for the whole Qur'an. It can be turned back at any moment. */
    me.glide = function (to, ms) { if (!opts.four) return; if (!ms || calm()) { var same = way.at === to; way = { at: to, from: to, to: to, start: 0, ms: 0 }; if (area && !same) { arrange(); place(); } } else if (way.to !== to) { var part = Math.abs(to - way.at); way = { at: way.at, from: way.at, to: to, start: clock(), ms: ms * Math.sqrt(part), whole: part > 0.99 }; } kick(); };
    me.way = function () { return way.to; };
    /** Either view, filling a room it was laid out for. */
    me.full = function (box) { return { scale: 1 / zoomed, x: box.x, y: box.y }; };
    /** One of the four parts, and the one under a point. */
    me.part = function (i, box) { var b = parts[i], s = Math.min(box.w / b.width, box.h / b.height); return { scale: s, x: box.x + box.w / 2 - (b.x + b.width / 2) * s, y: box.y + box.h / 2 - (b.y + b.height / 2) * s }; };
    me.partAt = function (x, y) { return ((y - cam.y) / cam.scale > centre.y ? 2 : 0) + ((x - cam.x) / cam.scale > centre.x ? 1 : 0); };
    // Trees in the order they bloom, spreading out from one bed.
    function order() {
      var c = beds[bed0], cx = c.x + c.width / 2, cy = c.y + c.height / 2, list = []; for (var i = 0; i < total; i++) list.push([whose[i] === bed0 ? -1 : (whose[i] >= main ? 2e6 : surahs[whose[i]] < near0 ? 1e6 : 0) + Math.hypot(trees[i * 4] - cx, trees[i * 4 + 1] - cy), i]);
      list.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }); return list.map(function (o) { return o[1]; });
    }
    function place() {
      if (!beds.length || !buffers.tree) return; var b = new Float32Array(beds.length * 8); beds.forEach(function (d, i) { b.set([d.x, d.y, d.width, d.height, due[surahs[i]] ? 1 : 0, bare[i], clear[i], 0], i * 8); });
      gl.bindBuffer(gl.ARRAY_BUFFER, buffers.bed); gl.bufferData(gl.ARRAY_BUFFER, b, gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, buffers.tree); gl.bufferData(gl.ARRAY_BUFFER, trees, gl.DYNAMIC_DRAW);
    }
    function size(again) {
      var w = Math.max(1, cv.offsetWidth), h = Math.max(1, cv.offsetHeight); if (w === W && h === H && !again) return false; W = w; H = h;
      var d = Math.min(sharp, window.devicePixelRatio || 1); if (W * H * d * d > 5e6) d = Math.sqrt(5e6 / (W * H)); cv.width = Math.round(W * d); cv.height = Math.round(H * d); return true;
    }
    /** All of it, in its area. */
    me.whole = function () { return { scale: 1 / zoomed, x: area.x, y: area.y }; };
    /** One bed, as large as fits. */
    me.bed = function (n, box) { var b = goal(surahs.indexOf(n)), s = Math.min(box.w * 0.96 / b.width, box.h / b.height); return { scale: s, x: box.x + box.w / 2 - (b.x + b.width / 2) * s, y: box.y + box.h / 2 - (b.y + b.height / 2) * s }; };
    /** Several beds, from one surah to another. `cover` fills the box instead of fitting inside it. */
    me.beds = function (a, b, box, cover) { var x = 1e9, y = 1e9, X = 0, Y = 0; for (var k = surahs.indexOf(a); k <= surahs.indexOf(b); k++) { var d = goal(k); if (!d) continue; x = Math.min(x, d.x); y = Math.min(y, d.y); X = Math.max(X, d.x + d.width); Y = Math.max(Y, d.y + d.height); } var s = Math[cover ? 'max' : 'min'](box.w / (X - x), box.h / (Y - y)); return { scale: s, x: box.x + box.w / 2 - (x + X) / 2 * s, y: box.y + box.h / 2 - (y + Y) / 2 * s }; };
    /** One ayah's tree, this tall as it stands now. */
    me.tree = function (n, i, box) { var b = surahs.indexOf(n), k = from[b] + i, x = trees[k * 4], y = trees[k * 4 + 1], r = trees[k * 4 + 2], g = opts.four && b < main && goal(b); if (g) { var T = way.to > 0.5 ? everyT : mineT; x = g.x + T[k * 3] * g.width; y = g.y + T[k * 3 + 1] * g.height; r = T[k * 3 + 2]; } var s = box.h / (3.1 * r * (0.45 + 0.55 * growTo[k])); return { scale: s, x: box.x + box.w / 2 - x * s, y: box.y + box.h - y * s }; };
    // Between two views, zooming about the place both share.
    me.between = function (a, b, k) {
      if (k <= 0) return a; if (k >= 1) return b; var s = Math.exp(Math.log(a.scale) + (Math.log(b.scale) - Math.log(a.scale)) * k), share = Math.abs(Math.log(a.scale / b.scale)) < 0.05 ? k : (1 / a.scale - 1 / s) / (1 / a.scale - 1 / b.scale), px = W / 2, py = H / 2;
      function at(p, u, v) { return (p - u) / v; } var ax = at(px, a.x, a.scale), bx = at(px, b.x, b.scale), ay = at(py, a.y, a.scale), by = at(py, b.y, b.scale); return { scale: s, x: px - (ax + (bx - ax) * share) * s, y: py - (ay + (by - ay) * share) * s };
    };
    /** Looks somewhere, taking `ms` to get there from wherever it is. Called every frame by a scene that moves. */
    me.look = function (view, ms) { if (ms !== undefined) { was = { scale: cam.scale, x: cam.x, y: cam.y }; aimAt = clock(); aimFor = calm() ? 0 : ms; } aim = view; kick(); };

    /** Draws the garden from somewhere at once, and copies it onto another canvas. */
    me.shot = function (view, to) { var kept = cam; cam = view; paint(clock()); if (to) { if (to.width !== cv.width || to.height !== cv.height) { to.width = cv.width; to.height = cv.height; } var g = to.getContext('2d'); g.globalCompositeOperation = 'copy'; g.drawImage(cv, 0, 0); cam = kept; } };

    // ---------- What is planted ----------
    function each(n, fn) { var a = 0, b = main < surahs.length ? from[main] : total; /* all of it means every surah, not the extra beds */ if (n) { var k = surahs.indexOf(n); a = from[k]; b = a + AY[n - 1]; } for (var i = a; i < b; i++) fn(i, i - a, b - a); }
    function of(v, i, k) { return typeof v === 'function' ? v(i, k) : v; }
    /** One surah, or all: how many ayahs, how grown, how lately revised (1 today, 0 over a month ago). `ms` spreads it over the trees. */
    me.set = function (n, o) {
      var now = clock() + (o.wait || 0);
      each(n, function (k, i, m) {
        var at = now + (o.ms || 0) * i / m;
        if (o.at) at = now + o.at(i, k);
        if (o.count !== undefined || o.on) { var on = (o.on ? o.on(i, k) : i < o.count) ? 1 : 0; if (onTo[k] !== on) { onTo[k] = on; onAt[k] = at; } }
        if (o.grow !== undefined) growTo[k] = clamp(of(o.grow, i, k)); if (o.fresh !== undefined) { var f = clamp(of(o.fresh, i, k)); if (deepTo[k] !== f || o.again) { deepTo[k] = f; deepAt[k] = at; } }
        if (o.now) { live[k * 3] = onTo[k]; grow[k] = growTo[k]; deep[k] = deepTo[k]; }
      }); if (o.marks !== undefined) marksTo = o.marks ? 1 : 0; stale = pending = true; kick();
    };
    /** `n` of the 6,236 in bloom: those `keep` says are already there, then the rest outwards from the first bed. */
    me.crowd = function (n, keep) { if (bed0 < 0 || !beds.length) return; if (!seq) seq = order(); var now = clock(), left = n, i, k; for (k = 0; k < total; k++) if (whose[k] < main && keep(k)) left--; for (k = 0; k < total; k++) { if (whose[seq[k]] >= main) continue; i = seq[k]; var on = keep(i) || left-- > 0 ? 1 : 0; if (onTo[i] !== on) { onTo[i] = on; onAt[i] = on ? now : 0; } } stale = pending = true; kick(); };
    me.first = function (n, from) { bed0 = surahs.indexOf(n); near0 = from || 1; };
    me.due = function (list) { due = {}; list.forEach(function (n) { due[n] = true; }); place(); };
    /** Where a bed is on screen, seen from a view. */
    me.box = function (n, v) { var b = goal(surahs.indexOf(n)); return { x: b.x * v.scale + v.x, y: b.y * v.scale + v.y, w: b.width * v.scale, h: b.height * v.scale }; };
    me.open = function (n, amount) { opened = n ? surahs.indexOf(n) : -1; dimTo = n ? amount : 0; kick(); };
    me.light = function (tone) { nightTo = tone === 'night' ? 0 : 1; kick(); };
    // A new skin: the trees sink, the ground takes its colour, and the new ones come up outwards from the middle of the view. Its plants are drawn meanwhile, one a frame.
    me.skin = function (s) { if (s === skinTo) return; tints = [0, 1].map(function (d) { var o = {}; TINT.forEach(function (k) { o[k] = hue(d, k); }); return o; }); tintAt = clock(); skinTo = s; next = []; kick(); };
    var TINT = ['fresh', 'path', 'soil', 'due', 'light', 'shadow'];
    function raw(d, k) { var v = SKINS[skinTo][d ? 'day' : 'night'][k]; return rgb(k === 'fresh' ? v[1] : k === 'shadow' ? v.color : v); }
    function hue(d, k) { var v = raw(d, k), t = tints ? ease((clock() - tintAt) / 520) : 1; return t < 1 && !calm() ? mix(tints[d][k], v, t) : v; }
    function turn(dt, still) {
      var day = nightTo; if (next.day !== day) { next = []; next.day = day; } do { if (next.length < 9) { var i = next.length; next.push(i < 8 ? plant(SIZE, skinTo, !day, i > 3, i % 4) : plant(SIZE, skinTo, !day, false, -1)); } } while (still && next.length < 9);
      swell = still ? 0 : Math.max(0, swell - dt / 360); if (swell || next.length < 9) return;
      skin = skinTo; made = {}; next.forEach(function (c, i) { put(0, i < 8 ? day * 8 + i : 16 + day, c); }); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); made[day] = true; next = []; if (Math.abs(night - day) < 0.02) night = day; tile(); layout(); swell = 1;
      var x = (W / 2 - cam.x) / cam.scale, y = (H / 2 - cam.y) / cam.scale, now = clock(), k = cam.scale / Math.max(W, H) * 2300; if (!still) for (i = 0; i < total; i++) if (live[i * 3] > 0) { live[i * 3] = 0; onAt[i] = Math.max(onAt[i], now + Math.min(1300, Math.hypot(trees[i * 4] - x, trees[i * 4 + 1] - y) * k)); } stale = pending = true; setTimeout(function () { later(1 - day); }, 1600);
    }
    me.roof = function (y, now) { roofTo = y; if (now) roof = y; kick(); };
    /** How far in from the left the garden begins, on a wide screen. */
    me.wall = function (x, now) { wallTo = x; if (now) wall = x; kick(); };
    /** Where the mouse is. Trees lean away from it. */
    me.hand = function (x, y, on) { if (on) { handTo = [x, y, 1]; } else handTo = [handTo[0], handTo[1], 0]; kick(); };
    /** The surah whose bed is here, and where that bed is on screen. */
    me.at = function (x, y) { if (y < roof || x < wall - 20) return null; var u = (x - cam.x) / cam.scale, v = (y - cam.y) / cam.scale; for (var i = 0; i < beds.length; i++) { var b = beds[i]; if (clear[i] < 0.5) continue; if (u >= b.x && u <= b.x + b.width && v >= b.y && v <= b.y + b.height) return { surah: surahs[i], x: b.x * cam.scale + cam.x, y: b.y * cam.scale + cam.y, w: b.width * cam.scale, h: b.height * cam.scale }; } return null; };
    me.resize = function (box) { var changed = size(), b = box(W, H), same = area && ['x', 'y', 'w', 'h'].every(function (k) { return Math.abs(area[k] - b[k]) < 1 && (!b.plots || k === 'x' || k === 'y' || Math.abs(area.plots[k] - b.plots[k]) < 1); }); if (!changed && same) return false; area = b; layout(); kick(); return true; };

    // ---------- Each frame ----------
    var bits = new Float32Array(11 * 90), drift = Array.from({ length: 20 }, function (_, i) { var r = P.seededRandom(i * 99 + 5); return { x: r(), y: r(), turn: r() * 6.283, size: 0.7 + r() * 0.6 }; }), born = clock();
    function paint(now) {
      var t = calm() ? 0 : (now - born) / 1000, q = night, S = SKINS[skin], blend = function (k) { return mix(hue(0, k), hue(1, k), q); }, fresh1 = blend('fresh'), far = calm() ? 1 : 0;
      if (q < 0.999) draw(0); if (q > 0.001) draw(1);
      function use(k) {
        var p = kept[k], u = p.u; gl.useProgram(p.p); function f1(n, v) { if (u[n]) gl.uniform1f(u[n], v); } function f3(n, v) { if (u[n]) gl.uniform3f(u[n], v[0], v[1], v[2]); }
        if (u.res) gl.uniform2f(u.res, W, H); f1('t', t); f1('q', q); f1('roof', roof); f1('wall', wall); f1('still', far); f1('opened', opened); f1('dim', dim); f1('marks', marks); f1('soft', Math.min(1, 5 / cam.scale)); f1('corner', corner * (cam.scale > 1.5 ? 1.7 : 1)); f1('swell', swell); f1('web', web); f1('crown', { orange: 1.8, olive: 1.75, cypress: 2, rose: 0.85, palm: 2.35 }[S.plant]);
        f3('cam', [cam.scale, cam.x, cam.y]); f3('touch', touch[2] < 0 ? touch : [touch[0], touch[1], (now - touch[2]) / 1000]); f3('hand', hand); f3('fresh1', fresh1); f3('path', blend('path')); f3('soil', blend('soil')); f3('dueLine', blend('due')); f3('shade', mix([0, 0, 0], hue(1, 'shadow'), q)); f3('sun', mix(rgb('#AFC3FF'), rgb('#FFF6D6'), q)); f3('white', [1, 1, 1]); f3('glow', q < 0.5 ? fresh1 : mix(hue(1, 'light'), [1, 1, 1], 0.88));
        if (u.art) gl.uniform1i(u.art, 0); if (u.lines) gl.uniform1i(u.lines, 1); if (u.fog) gl.uniform1i(u.fog, 3); if (u.birds) gl.uniform1i(u.birds, 2); return f1;
      }
      var fw = Math.max(8, Math.ceil(W / 8)), fh = Math.max(8, Math.ceil(H / 8)); gl.bindFramebuffer(gl.FRAMEBUFFER, veil);
      if (fw !== fogW || fh !== fogH) { fogW = fw; fogH = fh; gl.activeTexture(gl.TEXTURE3); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, fw, fh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, fog, 0); }
      gl.viewport(0, 0, fw, fh); use('mist'); gl.bindVertexArray(vao.none); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, cv.width, cv.height); gl.clear(gl.COLOR_BUFFER_BIT);
      if (opts.ground) { use('ground'); gl.bindVertexArray(vao.none); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      use('beds'); gl.bindVertexArray(vao.beds); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, beds.length);
      var f1 = use('trees'); gl.bindVertexArray(vao.trees); if (stale) { for (var i = 0; i < total; i++) { live[i * 3 + 1] = grow[i]; live[i * 3 + 2] = deep[i]; } gl.bindBuffer(gl.ARRAY_BUFFER, buffers.live); gl.bufferData(gl.ARRAY_BUFFER, live, gl.DYNAMIC_DRAW); }
      // Only the beds in view, from the first that has a tree. They stand in order, so this is one run of trees.
      var a0 = -1, a1 = 0; for (var k = 0; k < beds.length; k++) { var d = beds[k], y = d.y * cam.scale + cam.y, x = d.x * cam.scale + cam.x; if (from[k] + AY[surahs[k] - 1] <= planted && marks < 0.004) continue; if (y > H + 40 || y + d.height * cam.scale < -60 || x > W + 60 || x + d.width * cam.scale < -60) continue; if (a0 < 0) a0 = from[k]; a1 = from[k] + AY[surahs[k] - 1]; }
      if (a0 >= 0) [['tree', 0, 4], ['live', 1, 3], ['whose', 2, 1]].forEach(function (p) { gl.bindBuffer(gl.ARRAY_BUFFER, buffers[p[0]]); gl.vertexAttribPointer(p[1], p[2], gl.FLOAT, false, 0, a0 * p[2] * 4); });
      function lay(halo) { if (a0 < 0) return; f1('halo', halo); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, a1 - a0); }
      if (q > 0.5) lay(1); lay(0); if (q < 0.5) lay(1);
      if (!calm() && opts.air !== false) air(t, q, S, use);
      // One star where the four parts meet.
      var lit4 = opts.four && centre ? ease((way.at - 0.6) / 0.4) : 0, sx = lit4 && centre.x * cam.scale + cam.x, sy = lit4 && centre.y * cam.scale + cam.y, sr = lit4 && Math.min(17, 17 * cam.scale * zoomed) * (W < 700 ? 0.8 : 1);
      if (lit4 && sy > roof && sx > wall && sx < W + 40 && sy < H + 40) { var c4 = blend('fresh'); bits.set([sx, sy, sr * 1.7, sr * 1.7, -1, 0.16 * lit4, 0, q < 0.5 ? 1 : 0, c4[0], c4[1], c4[2]], 0); bits.set([sx, sy, sr * 64 / 58, sr * 64 / 58, 8, (0.75 - 0.15 * q) * lit4, 0, 0, c4[0], c4[1], c4[2]], 11); use('bits'); gl.bindVertexArray(vao.bits); gl.bindBuffer(gl.ARRAY_BUFFER, buffers.bits); gl.bufferData(gl.ARRAY_BUFFER, bits.subarray(0, 22), gl.DYNAMIC_DRAW); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 2); }
    }
    // Fireflies at night, motes and petals by day, and a few birds now and then.
    function air(t, q, S, use) {
      var n = 0, lamp = rgb(S.night.lamp), fall = S.day.falling && rgb(S.day.falling); function add(x, y, w, h, kind, alpha, turn, plus, c) { if (alpha > 0.01 && n < 90) bits.set([x, y, w, h, kind, alpha, turn, plus, c[0], c[1], c[2]], 11 * n++); } function wrap(v, m) { return ((v % m) + m) % m; }
      drift.forEach(function (d, i) {
        if (q < 1) { var a = (0.15 + 0.75 * Math.max(0, Math.sin(t * 1.1 + d.turn))) * (1 - q); add(wrap(d.x * W + Math.sin(t * 0.4 + d.turn) * 26, W), d.y * H + Math.sin(t * 0.6 + d.turn) * 14, 10, 10, -1, a * 0.7, 0, 1, lamp); }
        if (q > 0 && i >= 9) add(wrap(d.x * W + Math.sin(t * 0.3 + d.turn) * 30, W), wrap(d.y * H - t * (3 + d.size * 4), H), 5 + d.size * 4, 5 + d.size * 4, -1, 0.9 * q * Math.max(0, Math.sin(t * 0.7 + d.turn)), 0, 0, [1, 1, 1]);
        if (q > 0 && i < 9 && fall) add(wrap(d.x * W + t * 5 + Math.sin(t * 0.6 + d.turn) * 22, W), wrap(d.y * H + t * (9 + d.size * 7), H), 3.4 * d.size, 1.9 * d.size, -2, 0.9 * q, t * 0.7 + d.turn, 0, fall);
      });
      var EVERY = 17, pass = Math.floor((t + EVERY - 5) / EVERY), u = ((t + EVERY - 5) % EVERY) / 11, chance = function (k) { var v = Math.sin(pass * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
      if (u < 1 && t > 1) {
        var way = chance(1) < 0.5 ? 1 : -1, y0 = H * (0.42 + chance(2) * 0.4), rise = H * (0.12 + chance(3) * 0.14), many = 3 + Math.floor(chance(4) * 3), flock = [[0, 0], [-15, 8], [-13, -11], [-30, 15], [-29, -20]], ink = mix(rgb(S.night.fresh[1]), rgb(S.day.fresh[2]), q), big = W < 700 ? 1 : 1.35;
        for (var i = 0; i < many; i++) { var x = -50 + (W + 130) * u + flock[i][0] * big, y = y0 - rise * u + Math.sin(u * 5) * 16 + flock[i][1] * big + Math.sin(t * 0.9 + i * 2) * 3, beat = Math.max(0, Math.sin(t * 0.8 + i * 1.3)), frame = Math.round((Math.sin(t * 9 + i * 1.7) * beat + 1) / 2 * 7), s = (6.4 - i * 0.35) * 64 / 38 * big; if (q > 0) add(way > 0 ? x : W - x, y + 30, way * s, s, frame, 0.1 * q, -0.16 * way, 0, rgb(S.day.shadow.color)); add(way > 0 ? x : W - x, y, way * s, s, frame, 0.85, -0.16 * way, 0, ink); }
      }
      use('bits'); gl.bindVertexArray(vao.bits); gl.bindBuffer(gl.ARRAY_BUFFER, buffers.bits); gl.bufferData(gl.ARRAY_BUFFER, bits.subarray(0, n * 11), gl.DYNAMIC_DRAW); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
    }
    function near(v, to, k) { return Math.abs(to - v) < 0.0015 ? to : v + (to - v) * k; }
    function tick() {
      raf = 0; if (!area || !beds.length) return; var now = clock(), gap = now - (last || now - 16), dt = Math.min(50, gap), still = calm();
      last = now;
      // A screen that cannot keep up gets a slightly softer picture. Changing it takes a moment, so a phone, already softer, does this only when it is far behind.
      if (gap < 150 && !skew) { slowFor = Math.max(0, slowFor + (gap > (phone ? 42 : 21) ? 1 : -1)); if (slowFor > 24 && sharp > (gap > 42 ? 1.2 : 1.5)) { slowFor = 0; sharp = sharp > 1.6 ? 1.5 : 1.2; size(true); } }
      if (me.ontick) me.ontick(now);
      var slow = still ? 1 : 1 - Math.exp(-dt / 420), quick = still ? 1 : 1 - Math.exp(-dt / 240), busy = false;
      if (skinTo !== skin) turn(dt, still); else if (swell < 1) swell = Math.min(1, swell + dt / 260); else if (made[nightTo] === true || still) night = near(night, nightTo, still ? 1 : 1 - Math.exp(-dt / 420)); else { var i = made[nightTo] || 0; part(nightTo, i); made[nightTo] = i === 8 ? true : i + 1; }
      web = near(web, skinTo === skin ? 1 : 0, still ? 1 : 1 - Math.exp(-dt / 160)); corner = near(corner, SKINS[skinTo].corner, still ? 1 : 1 - Math.exp(-dt / 200)); roof = near(roof, roofTo, quick); wall = near(wall, wallTo, slow); hand = [0, 1, 2].map(function (i) { return near(hand[i], handTo[i], i < 2 && hand[2] < 0.02 ? 1 : 1 - Math.exp(-dt / 110)); }); dim = near(dim, dimTo, slow); marks = near(marks, marksTo, slow);
      if (aim) { var k = aimFor ? ease((now - aimAt) / aimFor) : 1; cam = me.between(was, aim, k); }
      if (way.at !== way.to) { var u = clamp((now - way.start) / way.ms); way.at = u >= 1 ? way.to : way.from + (way.to - way.from) * (way.whole ? u : 1 - Math.pow(1 - u, 3)); arrange(); place(); }
      if (opts.four) { var soils = false; for (var b = 0; b < main; b++) { var is = known[surahs[b]] ? 0 : 1; if (bare[b] !== is) { bare[b] = near(bare[b], is, quick); soils = true; } } if (soils) place(); }
      if (pending) { pending = false; planted = total; for (var i = 0; i < total; i++) {
        var j = i * 3, on = live[j], g = grow[i], f = deep[i];
        if (on !== onTo[i] && (still || now >= onAt[i])) { live[j] = still ? onTo[i] : clamp(on + (onTo[i] ? dt / 620 : -dt / 380)); busy = true; }
        if (g !== growTo[i]) { grow[i] = near(g, growTo[i], slow); busy = true; } if (f !== deepTo[i] && (still || now >= deepAt[i])) { deep[i] = near(f, deepTo[i], quick); busy = true; }
        if (live[j] !== onTo[i] || grow[i] !== growTo[i] || deep[i] !== deepTo[i]) pending = true; if (planted === total && (live[j] > 0 || onTo[i])) planted = i;
      } }
      stale = stale || busy; paint(now); stale = false; if (!still) kick();
    }
    function kick() { if (!raf && seen && !document.hidden) raf = requestAnimationFrame(tick); }
    me.step = function (ms) { for (var t = 0; t < ms; t += 32) { skew += 32; cancelAnimationFrame(raf); raf = 0; tick(); } };
    me.ready = function (tones) { tones.forEach(function (d) { later(d); }); };
    me.state = function () { var on = 0, deepest = 0, tall = 0; for (var i = 0; i < total; i++) if (live[i * 3] > 0.5) { on++; deepest += deep[i]; tall += grow[i]; } return { on: on, fresh: +(deepest / Math.max(1, on)).toFixed(2), grow: +(tall / Math.max(1, on)).toFixed(2), scale: +cam.scale.toFixed(2), day: +night.toFixed(2), px: cv.width }; };
    me.ok = true; setup();
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); cancelAnimationFrame(raf); raf = 1; }); cv.addEventListener('webglcontextrestored', function () { raf = 0; setup(); place(); kick(); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) { last = 0; kick(); } }); reduced.addEventListener && reduced.addEventListener('change', kick);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting || !!cv.closest('.is-flying'); if (seen) { last = 0; kick(); } }).observe(cv);
    window.addEventListener('pointerdown', function (e) { if (!seen || (e.target.closest && e.target.closest('a, button, summary'))) return; var r = cv.getBoundingClientRect(); touch = [e.clientX - r.left, e.clientY - r.top, clock()]; }, { passive: true });
  }
  window.SururGarden = { Garden: Garden, plant: plant, growth: growth, fresh: fresh, clock: clock, calm: calm };

  // ---------- Scenes on the other pages ----------
  var all = [];
  function range(t) { var e = t.split('-'), l = []; for (var n = +e[0]; n <= +(e[1] || e[0]); n++) l.push(n); return l; }
  function varied(i) { var v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); }
  function onsize(cv, run) { function fn() { if (cv.clientWidth > 40) run(); } fn(); if (window.ResizeObserver) new ResizeObserver(fn).observe(cv); window.addEventListener('resize', fn); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fn); }
  // The same night sky as the home page, behind the whole page. It is a garden seen from where there are no beds.
  if (document.body.classList.contains('sub')) (function () {
    var cv = document.createElement('canvas'); cv.className = 'heaven'; cv.setAttribute('aria-hidden', 'true'); document.body.insertBefore(cv, document.body.firstChild);
    var w = new Garden(cv, { surahs: [108], ground: true, size: 128 }); if (!w.ok) { cv.remove(); return; } all.push(w);
    onsize(cv, function () { if (w.resize(function (W, H) { w.roof(H + 60, true); return { x: 0, y: 0, w: 200, h: 200 }; })) w.look({ scale: 1, x: -9000, y: -9000 }, 0); });
  })();
  [].forEach.call(document.querySelectorAll('canvas[data-garden]'), function (cv) {
    var d = cv.dataset, buddy = d.garden === 'buddy', mine = buddy || d.garden === 'mine', list = mine ? [1, 18, 36].concat(AY.map(function (_, i) { return i + 1; }).slice(57)) : range(d.garden), w = new Garden(cv, { surahs: list, size: mine ? 128 : 384, air: false }); if (!w.ok) return; all.push(w);
    // `data-fill` runs past the edges of the screen, below the words.
    onsize(cv, function () { var t = cv.nextElementSibling, fill = d.fill !== undefined, over = fill ? t.offsetTop + t.offsetHeight + 34 : 3; if (w.resize(function (W, H) { return fill ? { x: -22, y: over, w: W + 44, h: H - over + 34 } : { x: 3, y: 3, w: W - 6, h: H - 8 }; })) w.look(w.whole(), 0); });
    if (mine) { // a garden with the last three juz and parts of two others
      var ago = {}; list.forEach(function (n) { ago[n] = buddy ? (n * 7) % 24 : n > 77 ? 3 : n > 66 ? [0, 1, 1, 30, 1, 35, 1, 35, 26, 22, 30][n - 67] : n > 57 ? 4 + (n % 3) * 3 : [3, 2, 35][[1, 18, 36].indexOf(n)]; });
      list.forEach(function (n) { w.set(n, { count: n === 18 ? 49 : n === 36 ? 24 : AY[n - 1], grow: growth(ago[n] > 25 ? 7 : 12 + (n % 5) * 9), fresh: fresh(ago[n]), wait: 200 + list.indexOf(n) * 12, ms: 300, marks: true }); }); if (!buddy) w.due([70, 72, 74]);
    } else list.forEach(function (n, k) { w.set(n, { count: d.count === undefined ? AY[n - 1] : +d.count, grow: function (i) { return growth(+(d.days || 20) * (0.5 + varied(i + n))); }, fresh: fresh(varied(n + 3) * 22), wait: 150 + k * 60, ms: 600, marks: true }); });
  });
  // One plant on its own, as it is when new and when just revised.
  function samples() { [].forEach.call(document.querySelectorAll('canvas[data-tree]'), function (cv) { var c = plant(384, root.dataset.skin, root.dataset.tone !== 'day', cv.dataset.tree === 'fresh', 1); cv.width = cv.height = 384; cv.getContext('2d').drawImage(c, 0, 0); }); }
  samples();
  // The plants to choose from: on the skin button, and wherever else a page offers them. The home page's own are drawn in home.js.
  function face(cv, skin) { if (cv.closest('[hidden]')) return; var tone = root.dataset.tone; if (cv.dataset.drawn === skin + tone) return; cv.dataset.drawn = skin + tone; cv.width = cv.height = 132; cv.getContext('2d').drawImage(plant(132, skin, tone !== 'day', true, 1), 0, 0); }
  function faces() { var b = document.querySelector('.wearing canvas'); if (b) face(b, root.dataset.skin); [].forEach.call(document.querySelectorAll('.wardrobe [data-look], .row .skins [data-look]'), function (e) { face(e.firstChild, e.dataset.look); }); }
  faces(); document.addEventListener('worn', faces); document.addEventListener('wardrobe', faces);
  // A chosen skin plants its own garden.
  document.addEventListener('look', function (e) { all.forEach(function (w) { w.light(e.detail.tone); w.skin(e.detail.skin); }); }); document.addEventListener('worn', samples);
  if (debug) window.__garden = { all: all, step: function (ms) { all.forEach(function (w) { w.step(ms); }); } };
})();
