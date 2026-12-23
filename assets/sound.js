// Quiet natural sound, made in the browser: wind through leaves, crickets at night, birds in the morning. Off until someone turns it on, and never remembered.
(function () {
  'use strict';
  var button = document.querySelector('.sound'), Ctx = window.AudioContext || window.webkitAudioContext; if (!button || !Ctx) return; button.hidden = false;
  var ctx = null, main = null, on = false, noise = null, timer = 0;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function night() { return document.documentElement.dataset.tone !== 'morning'; }
  // Everything is built on any audio context, so it can also be measured without playing it.
  function make(c, out) {
    noise = c.createBuffer(1, c.sampleRate * 6, c.sampleRate); var d = noise.getChannelData(0), last = 0, i; for (i = 0; i < d.length; i++) { last = (last + 0.03 * (Math.random() * 2 - 1)) / 1.03; d[i] = last * 6; }
    for (i = 0; i < 4000; i++) { var k = i / 4000; d[d.length - 4000 + i] = d[d.length - 4000 + i] * (1 - k) + d[i] * k; } // so the loop has no click
    [[420, 0.5, 0.13, 0.055], [1500, 0.7, 0.05, 0.083]].forEach(function (w) { // low wind, and leaves above it
      var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), lfo = c.createOscillator(), depth = c.createGain(); s.buffer = noise; s.loop = true; s.playbackRate.value = w[0] > 1000 ? 1.7 : 0.8; f.type = 'bandpass'; f.frequency.value = w[0]; f.Q.value = w[1]; g.gain.value = w[2] * 2; lfo.frequency.value = w[3]; depth.gain.value = w[2]; lfo.connect(depth); depth.connect(g.gain); s.connect(f); f.connect(g); g.connect(out); s.start(); lfo.start();
    });
  }
  function tone(c, out, at, long, from, to, loud, type) { var o = c.createOscillator(), g = c.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(from, at); o.frequency.exponentialRampToValueAtTime(to, at + long); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(loud, at + long * 0.3); g.gain.linearRampToValueAtTime(0, at + long); o.connect(g); g.connect(out); o.start(at); o.stop(at + long + 0.02); }
  function cricket(c, out, at) { var f = rnd(3900, 4400), n = 2 + Math.floor(rnd(0, 3)); for (var i = 0; i < n; i++) for (var k = 0; k < 3; k++) tone(c, out, at + i * 0.34 + k * 0.045, 0.034, f, f * 1.01, 0.006); }
  function bird(c, out, at) { var f = rnd(2300, 3300), n = 2 + Math.floor(rnd(0, 4)); for (var i = 0; i < n; i++) { var up = Math.random() < 0.5; tone(c, out, at + i * rnd(0.13, 0.17), 0.09, f * (up ? 0.86 : 1.12), f * (up ? 1.15 : 0.88), 0.02); } }
  function rustle(c, out, at, long, loud) { var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = noise; s.playbackRate.value = 2.2; f.type = 'highpass'; f.frequency.setValueAtTime(1400, at); f.frequency.linearRampToValueAtTime(2600, at + long); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(loud, at + long * 0.35); g.gain.linearRampToValueAtTime(0, at + long); s.connect(f); f.connect(g); g.connect(out); s.start(at, rnd(0, 3), long + 0.05); }
  function play(kind, c, out) {
    c = c || ctx; out = out || main; if (!c || (c === ctx && !on)) return; var t = c.currentTime + 0.01;
    if (kind === 'leaf') rustle(c, out, t, 0.28, 0.5); else if (kind === 'rise') rustle(c, out, t, 1.7, 0.9); else if (kind === 'dawn') { bird(c, out, t + 0.5); bird(c, out, t + 1.6); }
  }
  function life() { clearTimeout(timer); if (!on) return; if (!document.hidden) (night() ? cricket : bird)(ctx, main, ctx.currentTime + 0.05); timer = setTimeout(life, night() ? rnd(1500, 4200) : rnd(2200, 5200)); }
  function set(v) {
    on = v; button.setAttribute('aria-pressed', v ? 'true' : 'false');
    if (v && !ctx) { ctx = new Ctx(); main = ctx.createGain(); main.gain.value = 0; main.connect(ctx.destination); make(ctx, main); }
    if (!ctx) return; if (v) ctx.resume(); main.gain.cancelScheduledValues(ctx.currentTime); main.gain.setTargetAtTime(v ? 0.7 : 0, ctx.currentTime, v ? 0.9 : 0.15); if (v) life(); else { clearTimeout(timer); setTimeout(function () { if (!on) ctx.suspend(); }, 900); }
  }
  button.addEventListener('click', function () { set(!on); });
  document.addEventListener('visibilitychange', function () { if (ctx && on) { if (document.hidden) ctx.suspend(); else ctx.resume(); } });
  window.SururSound = { play: play };
  if (new URLSearchParams(location.search).has('debug')) window.SururSound.test = function (kind) { var c = new OfflineAudioContext(1, 44100 * 5, 44100); make(c, c.destination); if (kind === 'night') cricket(c, c.destination, 1); else if (kind === 'morning') bird(c, c.destination, 1); else if (kind) play(kind, c, c.destination); return c.startRendering().then(function (b) { var d = b.getChannelData(0), top = 0, sum = 0; for (var i = 0; i < d.length; i++) { top = Math.max(top, Math.abs(d[i])); sum += d[i] * d[i]; } return { peak: +top.toFixed(3), rms: +Math.sqrt(sum / d.length).toFixed(4) }; }); };
})();
