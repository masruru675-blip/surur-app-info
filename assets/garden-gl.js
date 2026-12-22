// Surūr's garden in WebGL2: one night in a walled garden of 6,236 ayahs.
// Phase 1 of docs/plans/immersive-garden.md: the renderer. Ground, walls, water, the night sky with tonight's
// moon phase, a plant for every ayah, lamps, fireflies and bloom. No library; nothing is saved or sent.
(function () {
  'use strict';
  var C = window.SururCore, cv = document.getElementById('gl');
  if (!C || !cv) return;
  var gl = cv.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
  if (!gl) { document.documentElement.classList.add('no-webgl'); return; }
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var debug = /[?&]debug/.test(location.search);
  if (debug && /[?&]reduce/.test(location.search)) reduced = { matches: true };

  // ---------- Small maths ----------
  function persp(fy, asp, n, f) { var t = 1 / Math.tan(fy / 2), nf = 1 / (n - f); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) * nf, -1, 0, 0, 2 * f * n * nf, 0]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function norm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function lookAt(e, c, u) {
    var z = norm(sub(e, c)), x = norm(cross(u, z)), y = cross(z, x);
    return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1];
  }
  function mul(a, b) { var o = new Array(16); for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) { var s = 0; for (var k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; }
  function inv(m) {
    var a = m, o = new Array(16),
      b00 = a[0] * a[5] - a[1] * a[4], b01 = a[0] * a[6] - a[2] * a[4], b02 = a[0] * a[7] - a[3] * a[4], b03 = a[1] * a[6] - a[2] * a[5],
      b04 = a[1] * a[7] - a[3] * a[5], b05 = a[2] * a[7] - a[3] * a[6], b06 = a[8] * a[13] - a[9] * a[12], b07 = a[8] * a[14] - a[10] * a[12],
      b08 = a[8] * a[15] - a[11] * a[12], b09 = a[9] * a[14] - a[10] * a[13], b10 = a[9] * a[15] - a[11] * a[13], b11 = a[10] * a[15] - a[11] * a[14],
      d = 1 / (b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06);
    o[0] = (a[5] * b11 - a[6] * b10 + a[7] * b09) * d; o[1] = (a[2] * b10 - a[1] * b11 - a[3] * b09) * d; o[2] = (a[13] * b05 - a[14] * b04 + a[15] * b03) * d; o[3] = (a[10] * b04 - a[9] * b05 - a[11] * b03) * d;
    o[4] = (a[6] * b08 - a[4] * b11 - a[7] * b07) * d; o[5] = (a[0] * b11 - a[2] * b08 + a[3] * b07) * d; o[6] = (a[14] * b02 - a[12] * b05 - a[15] * b01) * d; o[7] = (a[8] * b05 - a[10] * b02 + a[11] * b01) * d;
    o[8] = (a[4] * b10 - a[5] * b08 + a[7] * b06) * d; o[9] = (a[1] * b08 - a[0] * b10 - a[3] * b06) * d; o[10] = (a[12] * b04 - a[13] * b02 + a[15] * b00) * d; o[11] = (a[9] * b02 - a[8] * b04 - a[11] * b00) * d;
    o[12] = (a[5] * b07 - a[4] * b09 - a[6] * b06) * d; o[13] = (a[0] * b09 - a[1] * b07 + a[2] * b06) * d; o[14] = (a[13] * b01 - a[12] * b03 - a[14] * b00) * d; o[15] = (a[8] * b03 - a[9] * b01 + a[10] * b00) * d;
    return o;
  }

  // ---------- Shaders ----------
  // The look: clean low-poly up close (flat-shaded facets, a small palette, crisp edges, no glow), and from
  // above a plan of light: every ayah a dot, every bed outlined in thin gold. uFar blends from one to the other.
  var COMMON = [
    'precision highp float;',
    'uniform float uTime; uniform vec3 uCam; uniform vec3 uFog; uniform vec3 uLamps[10]; uniform vec3 uLantern; uniform vec3 uMoonDir; uniform float uFogNear; uniform float uReveal; uniform float uOpenT; uniform float uFar; uniform vec4 uPick; uniform float uPickA; uniform float uBloom;',
    'float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }',
    // The ending: the whole garden fills in from the gate to the far wall as the page scrolls. x is growth, y is light.
    'vec2 bloom(vec4 a, float id){ if(id>=6236.) return vec2(0.); float k=smoothstep(0.,1.,clamp(uBloom*1.6-(1.-a.y/490.)*.6,0.,1.)); return k*vec2(.62+.38*hash(a.xy*.37),step(.45,hash(floor(a.xy/30.)+2.))); }',
    // Warm light from the lamps and the visitor's lantern at a point.
    'vec3 lampLight(vec3 p){ vec3 s=vec3(0.); for(int i=0;i<10;i++){ vec3 d=uLamps[i]-p; float q=dot(d,d); s+=vec3(1.,.72,.42)*(240./(q+140.)); }',
    '  vec2 dl=p.xz-uLantern.xy; s+=vec3(1.,.8,.5)*uLantern.z*(1000./(dot(dl,dl)+380.)); return s; }',
    // Moonlit facets: a cool ambient that is brighter on top, the moon, and the lamps.
    'vec3 shade(vec3 n, vec3 p){ return vec3(.6,.66,.9)*(.5+.3*n.y)+vec3(.42,.45,.58)*max(dot(n,uMoonDir),0.)+min(lampLight(p+n*1.5),vec3(1.9))*.6; }',
    'vec3 fogged(vec3 c, vec3 p){ float d=max(0.,length(p-uCam)-uFogNear); return mix(c,uFog,1.-exp(-d*d*0.0000012))*uReveal; }'
  ].join('\n');

  var SKY_VS = '#version 300 es\nlayout(location=0) in vec2 aP; out vec2 vN; void main(){ vN=aP; gl_Position=vec4(aP,0.9999,1.); }';
  var SKY_FS = '#version 300 es\n' + COMMON + [
    'uniform mat4 uInvVP; uniform float uPhase; in vec2 vN; out vec4 o;',
    'void main(){',
    '  vec4 w=uInvVP*vec4(vN,1.,1.); vec3 d=normalize(w.xyz/w.w-uCam);',
    '  float h=d.y; vec3 col=mix(uFog,vec3(.03,.045,.11),smoothstep(0.,.5,h));',
    '  if(h>0.){',
    '    float a=uTime*.004; vec3 r=vec3(d.x*cos(a)-d.z*sin(a),d.y,d.x*sin(a)+d.z*cos(a));',
    '    vec2 uv=r.xz/(r.y+.35)*70.; vec2 id=floor(uv), f=fract(uv)-.5; float hs=hash(id);',
    '    if(hs>.93){ vec2 off=vec2(hash(id+3.1),hash(id+7.7))-.5; float dd=length(f-off*.6); float px=min(fwidth(uv.x),.08); float b=.35+.65*pow(hash(id+1.3),2.);',
    '      float tw=.8+.2*sin(uTime*(1.+hs*3.)+hs*40.); col+=vec3(.85,.88,1.)*b*tw*(1.-smoothstep(px*.6,px*1.4,dd))*smoothstep(0.,.2,h); }',
    '  }',
    // The moon, lit as it is tonight: a clean disc, its dark side faintly visible, and a narrow halo.
    '  vec3 md=uMoonDir, rt=normalize(cross(md,vec3(0.,1.,0.))), up=cross(rt,md); float R=.024;',
    '  vec2 l=vec2(dot(d,rt),dot(d,up))/R; float rr=length(l); float facing=step(0.,dot(d,md));',
    '  float ang=6.2832*uPhase; vec3 L=vec3(sin(ang),0.,-cos(ang)); float illum=.5-.5*cos(ang);',
    '  if(facing>0.){',
    '    float aa=fwidth(rr)*1.2;',
    '    col+=vec3(.14,.16,.26)*illum*(1.-smoothstep(1.,1.9,rr))*step(1.,rr);',
    '    vec3 n=vec3(l,sqrt(max(0.,1.-rr*rr))); float lit=smoothstep(-.015,.015,dot(n,L));',
    '    vec3 mc=mix(vec3(.08,.1,.2),vec3(.96,.93,.84),lit); col=mix(col,mc,1.-smoothstep(1.-aa,1.,rr));',
    '  }',
    '  o=vec4(col*uReveal,1.);',
    '}'].join('\n');

  var GROUND_VS = '#version 300 es\nlayout(location=0) in vec2 aP; uniform mat4 uVP; out vec3 vW; void main(){ vW=vec3(aP.x,0.,aP.y); gl_Position=uVP*vec4(vW,1.); }';
  var GROUND_FS = '#version 300 es\n' + COMMON + [
    'uniform sampler2D uMap; in vec3 vW; out vec4 o;',
    'void main(){',
    '  vec2 p=vW.xz; vec2 uv=p/vec2(390.,492.); bool inG=all(greaterThan(uv,vec2(0.)))&&all(lessThan(uv,vec2(1.)));',
    '  vec4 m=texture(uMap,clamp(uv,0.,1.)); if(!inG) m=vec4(0.);',
    '  bool gatePath=p.x>172.&&p.x<218.&&p.y>476.;',
    '  vec3 col=(inG||gatePath)?vec3(.15,.18,.31):mix(vec3(.07,.095,.175),vec3(.075,.12,.17),uFar);',
    '  if(gatePath&&abs(p.x-195.)<3.) m.g=1.;',
    '  col=mix(col,vec3(.21,.25,.41),m.b*(1.-m.r));',
    '  col=mix(col,vec3(.15,.13,.165),m.r);',
    '  if(m.g>.5){',
    '    float wv=sin(p.y*.35+p.x*.25+uTime*.6)*.7+.5*sin(p.y*.9-uTime*.9+p.x*.6)+.45*sin(p.x*1.1-p.y*.23+uTime*.4);',
    '    col=vec3(.085,.14,.29)+vec3(.02,.035,.06)*smoothstep(.6,1.3,wv);',
    '    vec3 V=normalize(uCam-vW); vec3 Rf=reflect(-V,vec3(0.,1.,0.)); float mg=smoothstep(.955,1.,dot(Rf,uMoonDir)); col+=vec3(.34,.37,.46)*mg*smoothstep(.55,1.4,wv);',
    '  }',
    '  vec3 lit=col*(vec3(.92,.96,1.08)+min(lampLight(vW+vec3(0.,1.,0.)),vec3(1.4))*.85);',
    // From above: each bed drawn in a thin gold line, a pixel wide whatever the distance.
    '  float fw=fwidth(m.r); float line=fw>.002?1.-clamp(abs(m.r-.5)/fw-.5,0.,1.):0.;',
    '  lit=mix(lit,vec3(.78,.63,.34),line*uFar*.3);',
    // From above, moonlight pools over the garden and lifts it from the dark around it.
    '  vec2 mp=p-vec2(195.,240.); lit*=1.+uFar*(.15+.75*exp(-dot(mp,mp)/60000.));',
    // The chosen passage: a gold line around its bed.
    '  vec2 pq=abs(p-uPick.xy)-uPick.zw; float pd=abs(length(max(pq,0.))+min(max(pq.x,pq.y),0.)); float pw=max(fwidth(pd),.001);',
    '  lit=mix(lit,vec3(1.,.8,.42),(1.-smoothstep(.12,.12+pw,pd))*uPickA);',
    '  o=vec4(fogged(lit,vW),1.);',
    '}'].join('\n');

  // Walls and posts: instanced boxes, one flat colour per face.
  var BOX_VS = '#version 300 es\nlayout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec3 aC; layout(location=3) in vec3 aS;' +
    'uniform mat4 uVP; out vec3 vW; out vec3 vN; void main(){ vW=aC+aP*aS; vN=aN; gl_Position=uVP*vec4(vW,1.); }';
  var BOX_FS = '#version 300 es\n' + COMMON + [
    'in vec3 vW; in vec3 vN; out vec4 o;',
    'void main(){ vec3 base=vN.y>.5?vec3(.25,.29,.48):vec3(.18,.21,.37); o=vec4(fogged(base*shade(vN,vW),vW),1.); }'].join('\n');

  // A plant for every ayah: faceted low-poly shapes, each turned and sized a little differently.
  // Kinds: 0 flower, 1 shrub, 2 tree, 3 cypress. Parts: 0 leaves, 1 blossom, 2 trunk.
  var PLANT_VS = '#version 300 es\n' + COMMON + [
    'layout(location=0) in vec3 aP; layout(location=1) in vec2 aF; layout(location=2) in vec4 aA; layout(location=3) in vec4 aB; layout(location=4) in float aId;',
    'uniform mat4 uVP; uniform float uMeshFade; out vec3 vW; flat out float vPart; flat out float vFace; flat out float vSeed; flat out float vLight; flat out float vG; flat out float vKind;',
    'void main(){',
    '  float ap=aId<6236.?clamp((uOpenT-(4.6+aId/6236.*2.8))/.45,0.,1.):clamp((uOpenT-5.)/2.,0.,1.);',
    '  if(ap<=0.||uMeshFade<=0.){ gl_Position=vec4(2.,2.,2.,1.); return; }',
    '  float kind=aB.x, g=max(aB.y,bloom(aA,aId).x)*aB.w*ap, s=.3+.7*g, pr=aA.z*1.35*(kind>2.5?1.:.25+.75*ap);',
    '  float g0=max(aB.y,bloom(aA,aId).x); if(aId<6236.&&g0<.004){ gl_Position=vec4(2.,2.,2.,1.); return; }',
    // From above, plants are drawn larger so a planted bed reads as planted.
    '  pr*=aId<6236.?smoothstep(0.,.1,g0)*(1.+.7*uFar):1.;',
    '  float h=kind>2.5?pr:kind>1.5?pr*3.*s:kind>.5?pr*2.3*s:pr*3.*s;',
    '  float a=aA.w*6.2832, c=cos(a), sn=sin(a);',
    '  vec3 q=aP*vec3(.88+.24*fract(aA.w*7.),.92+.16*fract(aA.w*3.),.88+.24*fract(aA.w*13.));',
    '  q.x+=(kind>2.5?.008:.03)*q.y*q.y*sin(uTime*1.1+aA.w*6.283);',
    '  vec3 p=vec3(aA.x,0.,aA.y)+vec3(c*q.x-sn*q.z,q.y,sn*q.x+c*q.z)*h;',
    '  vW=p; vPart=aF.x; vFace=aF.y; vSeed=aA.w; vLight=max(aB.z,bloom(aA,aId).y)*aB.w; vG=g; vKind=kind;',
    '  gl_Position=uVP*vec4(p,1.);',
    '}'].join('\n');
  var PLANT_FS = '#version 300 es\n' + COMMON + [
    'uniform float uMeshFade; in vec3 vW; flat in float vPart; flat in float vFace; flat in float vSeed; flat in float vLight; flat in float vG; flat in float vKind; out vec4 o;',
    'void main(){',
    '  if(uMeshFade<1.&&hash(floor(gl_FragCoord.xy)*.731)>uMeshFade) discard;',
    '  vec3 n=normalize(cross(dFdx(vW),dFdy(vW))); if(dot(n,uCam-vW)<0.) n=-n;',
    '  float fh=hash(vec2(vFace*1.37+3.,vSeed*91.)); vec3 col; float glow=0.;',
    '  if(vKind>2.5) col=mix(vec3(.1,.2,.21),vec3(.13,.26,.26),fh);',
    '  else if(vPart>1.5) col=vec3(.19,.14,.12);',
    '  else if(vPart>.5){ col=mix(vec3(.84,.78,.62),vec3(.94,.87,.7),fh); float bo=vKind<.5?smoothstep(.15,.5,vG):smoothstep(.45,.75,vG); col=mix(vec3(.2,.38,.3),col,bo); glow=bo; }',
    '  else {',
    '    col=vKind<.5?vec3(.17,.34,.27):mix(vec3(.15,.31,.26),vec3(.23,.43,.34),fh);',
    '  }',
    // Recently revised: the whole plant warms, most at its top, as if lit from above.
    '  float hot=vPart<1.5&&vKind<2.5?smoothstep(.1,.9,n.y)*(.6+.4*fh):0.;',
    '  col=mix(col,vec3(1.,.66,.26),(hot*.34+(vPart<.5?.1:vPart<1.5?.4:0.))*vLight);',
    '  vec3 lit=col*min(shade(n,vW),vec3(1.7))+col*vLight*.4+vec3(1.,.7,.32)*vLight*(.05+.16*hot+.16*glow);',
    '  o=vec4(fogged(lit,vW),1.);',
    '}'].join('\n');

  // From above, each ayah is a dot of light: larger as it grows, gold while recently revised.
  var DOT_VS = '#version 300 es\n' + COMMON + [
    'layout(location=2) in vec4 aA; layout(location=3) in vec4 aB; layout(location=4) in float aId;',
    'uniform mat4 uVP; uniform float uPx; uniform float uDpr; out float vSize; out float vCore; out float vLight; out float vG;',
    'void main(){',
    '  float ap=clamp((uOpenT-(4.6+aId/6236.*2.8))/.3,0.,1.);',
    '  if(ap<=0.||uFar<=0.){ gl_Position=vec4(2.,2.,2.,1.); gl_PointSize=0.; return; }',
    '  vec2 bm=bloom(aA,aId); vG=max(aB.y,bm.x)*aB.w; vLight=max(aB.z,bm.y)*aB.w;',
    '  vec4 c=uVP*vec4(aA.x,.4,aA.y,1.); gl_Position=c;',
    '  vCore=clamp(aA.z*(.45+.8*vG)*uPx/c.w*1.1,1.5*uDpr,8.*uDpr)*ap; vSize=vCore*3.; gl_PointSize=vSize;',
    '}'].join('\n');
  var DOT_FS = '#version 300 es\nprecision highp float; uniform float uFar; uniform float uReveal; in float vSize; in float vCore; in float vLight; in float vG; out vec4 o;' +
    'void main(){ float d=length(gl_PointCoord-.5)*vSize, r=vCore*.5; float a=clamp(r-d+.5,0.,1.); float halo=vLight*.3*exp(-pow(d/(r*2.4),2.)*2.)*(1.-a);' +
    ' vec3 dim=mix(vec3(.19,.26,.32),vec3(.62,.9,.72),smoothstep(.1,.5,vG)), gold=vec3(1.,.8,.46)*(.75+.5*vLight); vec3 col=mix(dim,gold,vLight);' +
    ' o=vec4((col*a*mix(.45,.3,step(.05,vG))+vec3(1.,.78,.42)*halo*.7)*uFar*uReveal,1.); }';

  // Lamps and fireflies: small crisp lights.
  var POINT_VS = '#version 300 es\n' + COMMON + [
    'layout(location=0) in vec4 aP; uniform mat4 uVP; uniform float uPx; out float vB; out float vK;',
    'void main(){',
    '  vec3 p=aP.xyz; float k=aP.w; vK=k;',
    '  if(k>.5){ float ph=hash(p.xz)*6.283, t=uTime;',
    '    p+=vec3(sin(t*.31+ph)*9.+sin(t*.73+ph*2.)*3.,2.5+sin(t*.5+ph)*2.,cos(t*.27+ph)*9.);',
    '    vB=pow(max(0.,sin(t*(.6+hash(p.zx))+ph*3.)),6.)*(1.-uFar); }',
    '  else vB=1.;',
    '  vec4 c=uVP*vec4(p,1.); gl_Position=c; gl_PointSize=k>.5?clamp(2.*uPx/c.w,1.5,5.):clamp(9.*uPx/c.w,3.,48.);',
    '}'].join('\n');
  var POINT_FS = '#version 300 es\nprecision highp float; uniform float uReveal; in float vB; in float vK; out vec4 o;' +
    'void main(){ float d=length(gl_PointCoord-.5)*2.; float core=1.-smoothstep(.34,.42,d); float halo=vK>.5?0.:.22*exp(-d*d*5.)*(1.-core);' +
    ' o=vec4((vec3(1.,.88,.66)*core+vec3(1.,.75,.4)*halo)*vB*uReveal,1.); }';

  // The opening: one light, then a seed for every ayah, each flying to its place in muṣḥaf order.
  var SEED_VS = '#version 300 es\n' + COMMON + [
    'layout(location=1) in vec4 aA; uniform mat4 uVP; uniform float uPx; uniform int uMode; uniform vec3 uL; out float vB;',
    'void main(){',
    '  if(uMode==1){ vec4 c=uVP*vec4(uL,1.); gl_Position=c; float f=smoothstep(1.,2.2,uOpenT)*(1.-smoothstep(4.,6.4,uOpenT));',
    '    gl_PointSize=(26.+2.*sin(uOpenT*3.))*uPx/c.w*(.5+.5*f); vB=f*1.4; return; }',
    '  float id=float(gl_InstanceID); float k=(uOpenT-(3.6+id/6236.*2.8+hash(vec2(id,1.7))*.15));',
    '  if(k<0.||k>1.){ gl_Position=vec4(2.,2.,2.,1.); gl_PointSize=0.; vB=0.; return; }',
    '  float ee=k*k*(3.-2.*k); vec3 end=vec3(aA.x,.4,aA.y);',
    '  vec3 p=mix(uL,end,ee)+vec3(0.,sin(3.1416*k)*(8.+hash(vec2(id,4.1))*20.),0.);',
    '  vec4 c=uVP*vec4(p,1.); gl_Position=c; gl_PointSize=max(4.,7.*uPx/c.w); vB=1.;',
    '}'].join('\n');
  var SEED_FS = '#version 300 es\nprecision highp float; in float vB; out vec4 o; void main(){ float d=length(gl_PointCoord-.5)*2.; float core=1.-smoothstep(.3,.42,d); float halo=.25*exp(-d*d*5.)*(1.-core); o=vec4((vec3(1.,.86,.58)*core+vec3(1.,.75,.4)*halo)*vB,1.); }';

  function shader(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) + '\n' + src.split('\n').map(function (l, i) { return (i + 1) + ': ' + l; }).join('\n')); return s; }
  function program(vs, fs) {
    var p = gl.createProgram(); gl.attachShader(p, shader(gl.VERTEX_SHADER, vs)); gl.attachShader(p, shader(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (var i = 0; i < n; i++) { var info = gl.getActiveUniform(p, i), name = info.name.replace(/\[0\]$/, ''); u[name] = gl.getUniformLocation(p, info.name); }
    return { p: p, u: u };
  }
  var P = {
    sky: program(SKY_VS, SKY_FS), ground: program(GROUND_VS, GROUND_FS), box: program(BOX_VS, BOX_FS), plant: program(PLANT_VS, PLANT_FS),
    point: program(POINT_VS, POINT_FS), seed: program(SEED_VS, SEED_FS), dot: program(DOT_VS, DOT_FS)
  };

  // ---------- Geometry ----------
  function buffer(data, usage) { var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, usage || gl.STATIC_DRAW); return b; }
  function attr(loc, buf, size, stride, off, div) { gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride || 0, off || 0); gl.vertexAttribDivisor(loc, div || 0); }
  function vao(fn) { var v = gl.createVertexArray(); gl.bindVertexArray(v); fn(); gl.bindVertexArray(null); return v; }

  var triBuf = buffer(new Float32Array([-1, -1, 3, -1, -1, 3]));
  var triVao = vao(function () { attr(0, triBuf, 2); });
  var groundVao = vao(function () { attr(0, buffer(new Float32Array([-900, -900, 1300, -900, -900, 1500, 1300, 1500])), 2); });

  // Boxes: walls, gate pillars, lamp posts.
  var cube = (function () {
    var f = [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]], out = [];
    f.forEach(function (n) {
      var u = n[1] ? [1, 0, 0] : [0, 1, 0], v = cross(n, u), q = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]];
      q.forEach(function (c) { out.push((n[0] + u[0] * c[0] + v[0] * c[1]) / 2, (n[1] + u[1] * c[0] + v[1] * c[1]) / 2, (n[2] + u[2] * c[0] + v[2] * c[1]) / 2, n[0], n[1], n[2]); });
    });
    return new Float32Array(out);
  })();
  var WALL_H = 16, LAMPS = [[173, 9, 232], [217, 9, 232], [173, 9, 258], [217, 9, 258], [166, 27, 476], [224, 27, 476], [96, 8, 236], [294, 8, 254], [186, 8, 136], [204, 8, 352]];
  var boxes = [
    [195, WALL_H / 2, 4, 398, WALL_H, 8], [4, WALL_H / 2, 242, 8, WALL_H, 476], [386, WALL_H / 2, 242, 8, WALL_H, 476],
    [86, WALL_H / 2, 480, 172, WALL_H, 8], [304, WALL_H / 2, 480, 172, WALL_H, 8],
    [166, 12, 480, 9, 24, 10], [224, 12, 480, 9, 24, 10], [195, 25.5, 480, 67, 3, 10]
  ];
  LAMPS.forEach(function (l, i) { if (i !== 4 && i !== 5) boxes.push([l[0], l[1] / 2 - 0.5, l[2], 0.9, l[1] - 1, 0.9]); });
  for (var bx = 0; bx < 20; bx++) { boxes.push([12 + bx * 19.3, WALL_H + 1.5, 4, 7, 3, 8]); }
  var boxData = new Float32Array(boxes.length * 6); boxes.forEach(function (b, i) { boxData.set(b, i * 6); });
  var boxVao = vao(function () { var cb = buffer(cube), ib = buffer(boxData); attr(0, cb, 3, 24, 0); attr(1, cb, 3, 24, 12); attr(2, ib, 3, 24, 0, 1); attr(3, ib, 3, 24, 12, 1); });

  // Plants: low-poly shapes, one height unit tall, built once and drawn for every ayah of that kind.
  var MESH = (function () {
    var T = (1 + Math.sqrt(5)) / 2;
    var IV = [[-1, T, 0], [1, T, 0], [-1, -T, 0], [1, -T, 0], [0, -1, T], [0, 1, T], [0, -1, -T], [0, 1, -T], [T, 0, -1], [T, 0, 1], [-T, 0, -1], [-T, 0, 1]];
    var IF = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
    function build(fn) {
      var v = [], face = 0;
      var m = {
        tri: function (a, b, c, part) { [a, b, c].forEach(function (p) { v.push(p[0], p[1], p[2], part, face); }); face++; },
        ico: function (cx, cy, cz, rx, ry, rz, part, jit) {
          var P = IV.map(function (p, i) { var l = Math.hypot(p[0], p[1], p[2]), j = 1 + jit * (((Math.sin(i * 12.9898 + cx * 7 + cy * 3) * 43758.5453) % 1 + 1) % 1 - 0.5); return [cx + p[0] / l * rx * j, cy + p[1] / l * ry * j, cz + p[2] / l * rz * j]; });
          IF.forEach(function (f) { m.tri(P[f[0]], P[f[1]], P[f[2]], part); });
        },
        prism: function (n, r0, r1, y0, y1, part) {
          for (var k = 0; k < n; k++) {
            var a0 = k / n * 6.2832, a1 = (k + 1) / n * 6.2832;
            var b0 = [Math.cos(a0) * r0, y0, Math.sin(a0) * r0], b1 = [Math.cos(a1) * r0, y0, Math.sin(a1) * r0];
            var t0 = [Math.cos(a0) * r1, y1, Math.sin(a0) * r1], t1 = [Math.cos(a1) * r1, y1, Math.sin(a1) * r1];
            m.tri(b0, b1, t1, part); if (r1 > 0) m.tri(b0, t1, t0, part);
          }
        }
      };
      fn(m); return v;
    }
    var flower = build(function (m) {
      m.prism(3, 0.022, 0.016, 0, 0.8, 0);
      m.tri([0, 0.28, 0], [0.15, 0.4, 0.03], [0.05, 0.45, 0], 0); m.tri([0, 0.36, 0], [-0.14, 0.5, -0.03], [-0.04, 0.53, 0], 0);
      for (var k = 0; k < 5; k++) { var a = k / 5 * 6.2832; m.tri([0, 0.82, 0], [Math.cos(a - 0.42) * 0.17, 0.87, Math.sin(a - 0.42) * 0.17], [Math.cos(a + 0.42) * 0.17, 0.87, Math.sin(a + 0.42) * 0.17], 1); }
      m.ico(0, 0.85, 0, 0.045, 0.035, 0.045, 1, 0);
    });
    // A blossom: eight faces, since thousands are drawn at once.
    function gem(m, x, y, z, r) {
      for (var k = 0; k < 4; k++) {
        var a = k * 1.5708, b = a + 1.5708, p = [x + Math.cos(a) * r, y, z + Math.sin(a) * r], q = [x + Math.cos(b) * r, y, z + Math.sin(b) * r];
        m.tri(p, q, [x, y + r * 0.8, z], 1); m.tri(p, q, [x, y - r * 0.8, z], 1);
      }
    }
    // A tuft of folded leaves around a centre, tips outward, with a few blossoms near the top.
    function tuft(m, cx, cy, cz, rx, ry, rz, n, wide, blossoms) {
      for (var k = 0; k < n; k++) {
        var y = 1 - (k + 0.5) / n * 1.15, q = Math.sqrt(1 - y * y), a = k * 2.39996, j = 0.86 + 0.28 * ((k * 0.618) % 1);
        var d = [Math.cos(a) * q, y, Math.sin(a) * q], s = [-Math.sin(a) * wide, 0, Math.cos(a) * wide];
        var at = function (r, sd, up) { return [cx + d[0] * rx * r * j + s[0] * sd, cy + d[1] * ry * r * j + up, cz + d[2] * rz * r * j + s[2] * sd]; };
        var root = at(0.15, 0, 0), tip = at(1.08, 0, -0.03), mid = at(0.62, 0, 0.035);
        m.tri(root, at(0.6, 1, 0), mid, 0); m.tri(root, mid, at(0.6, -1, 0), 0); m.tri(at(0.6, 1, 0), tip, mid, 0); m.tri(mid, tip, at(0.6, -1, 0), 0);
        if (k < blossoms * 2 && k % 2 === 0) { var b = at(1.02, 0, 0.03); gem(m, b[0], b[1], b[2], 0.055); }
      }
    }
    var shrub = build(function (m) { tuft(m, 0, 0.3, 0, 0.46, 0.5, 0.46, 20, 0.115, 4); });
    var tree = build(function (m) { m.prism(5, 0.05, 0.03, 0, 0.52, 2); tuft(m, 0, 0.64, 0, 0.36, 0.34, 0.36, 20, 0.105, 4); });
    var cypress = build(function (m) { m.prism(6, 0.06, 0.115, 0, 0.22, 0); m.prism(6, 0.115, 0.09, 0.22, 0.6, 0); m.prism(6, 0.09, 0, 0.6, 1, 0); });
    var all = [], first = [];
    [flower, shrub, tree, cypress].forEach(function (a) { first.push(all.length / 5); Array.prototype.push.apply(all, a); });
    return { data: new Float32Array(all), first: first, count: [flower, shrub, tree, cypress].map(function (a) { return a.length / 5; }) };
  })();

  // One instance per ayah, grouped by kind so each kind is one draw, then the cypresses outside the walls.
  var ORDER = []; for (var on = 1; on <= 114; on++) ORDER.push(on);
  var BEDS = C.computeBeds(ORDER), POS = C.computePlants(BEDS), TOTAL = C.TOTAL;
  var CYP = [];
  for (var cx = -14; cx <= 404; cx += 20) CYP.push([cx, -16 - (cx % 3), 44 + (cx * 7 % 13)]);
  for (var cz = 20; cz <= 470; cz += 22) { CYP.push([-18, cz, 40 + (cz * 5 % 11)]); CYP.push([408, cz + 9, 40 + (cz * 3 % 13)]); }
  for (var gz = 506; gz <= 760; gz += 26) { CYP.push([150, gz, 42]); CYP.push([240, gz + 8, 42]); }
  var NP = TOTAL + CYP.length;
  var instA = new Float32Array(NP * 4), instB = new Float32Array(NP * 4), instId = new Float32Array(NP), slotOf = new Uint32Array(TOTAL);
  var kFirst = [0, 0, 0, TOTAL], kCount = [0, 0, 0, CYP.length], slot = 0;
  for (var kk = 0; kk < 3; kk++) {
    kFirst[kk] = slot;
    for (var i = 0; i < TOTAL; i++) {
      if (C.KIND[i] !== kk) continue;
      instA.set([POS[i * 3], POS[i * 3 + 1], POS[i * 3 + 2], (C.SEED[i] % 997) / 997], slot * 4); instB.set([kk, 0.1, 0, 1], slot * 4); instId[slot] = i; slotOf[i] = slot; slot++;
    }
    kCount[kk] = slot - kFirst[kk];
  }
  CYP.forEach(function (c, k) { var j = TOTAL + k; instA.set([c[0], c[1], c[2], (k * 0.618) % 1], j * 4); instB.set([3, 1, 0, 1], j * 4); instId[j] = TOTAL + k; });
  var bufA = buffer(instA), bufB = buffer(instB, gl.DYNAMIC_DRAW), bufId = buffer(instId), meshBuf = buffer(MESH.data);
  function instAttrs(from) { attr(2, bufA, 4, 0, from * 16, 1); attr(3, bufB, 4, 0, from * 16, 1); attr(4, bufId, 1, 0, from * 4, 1); }
  var plantVaos = [0, 1, 2, 3].map(function (k) { return vao(function () { attr(0, meshBuf, 3, 20, 0); attr(1, meshBuf, 2, 20, 12); instAttrs(kFirst[k]); }); });
  var dotVao = vao(function () { instAttrs(0); });
  // The opening's seeds fly in muṣḥaf order, so they keep their own list in that order.
  var seedA = new Float32Array(TOTAL * 4); for (var si = 0; si < TOTAL; si++) seedA.set([POS[si * 3], POS[si * 3 + 1], 0, 0], si * 4);
  var seedVao = vao(function () { attr(1, buffer(seedA), 4, 0, 0, 1); }), emptyVao = vao(function () {});

  // Lamps and fireflies.
  var pts = []; LAMPS.forEach(function (l) { pts.push(l[0], l[1], l[2], 0); });
  var R = C.rng(77); for (var f = 0; f < 90; f++) pts.push(20 + R() * 350, 0, 30 + R() * 430, 1);
  var NPTS = pts.length / 4, pointVao = vao(function () { attr(0, buffer(new Float32Array(pts)), 4); });
  var lampFlat = new Float32Array(30); LAMPS.forEach(function (l, i) { lampFlat.set(l, i * 3); });

  // The ground's plan: beds (red), water (green), curbs (blue), drawn once into a texture.
  var mapTex = (function () {
    var c = document.createElement('canvas'), k = 1024 / 390; c.width = 1024; c.height = Math.round(492 * k);
    var x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.scale(k, k);
    x.fillStyle = '#00f'; for (var n = 1; n <= 114; n++) { var b = BEDS[n]; x.fillRect(b.x - 1.1, b.y - 1.1, b.w + 2.2, b.h + 2.2); }
    x.fillStyle = '#f00'; for (n = 1; n <= 114; n++) { b = BEDS[n]; x.fillRect(b.x, b.y, b.w, b.h); }
    x.fillStyle = '#00f'; x.fillRect(186, 28, 18, 434); x.fillRect(18, 236, 354, 18);
    x.beginPath(); x.arc(195, 245, 19, 0, 6.283); x.fill();
    x.fillStyle = '#0f0'; x.fillRect(190, 32, 10, 426); x.fillRect(22, 240, 346, 10); x.fillRect(192, 458, 6, 20);
    x.beginPath(); x.arc(195, 245, 15, 0, 6.283); x.fill();
    x.fillStyle = '#00f'; x.beginPath(); x.arc(195, 245, 4, 0, 6.283); x.fill();
    var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    var an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    return t;
  })();

  // ---------- A sample garden (phase 1 only): a lived-in garden to judge the look and the speed ----------
  var growth = new Float32Array(TOTAL), light = new Float32Array(TOTAL);
  if (/[?&]sample/.test(location.search)) (function sample() {
    var r = C.rng(2026), DAYS = [0, 1, 3, 7, 15, 30, 60, 120, 240];
    for (var n = 1; n <= 114; n++) {
      var base = n >= 78 ? 6 : n >= 67 ? 5 : Math.floor(r() * 7), since = Math.floor(r() * 40);
      for (var a = C.START[n - 1]; a < C.START[n]; a++) {
        var d = DAYS[Math.max(0, Math.min(8, base + Math.floor(r() * 3) - 1))];
        growth[a] = C.ayahGrowth(d); light[a] = C.ayahLight(Math.max(0, since + Math.floor(r() * 4) - 2));
      }
    }
    for (var i = 0; i < TOTAL; i++) { instB[slotOf[i] * 4 + 1] = growth[i]; instB[slotOf[i] * 4 + 2] = light[i]; }
    gl.bindBuffer(gl.ARRAY_BUFFER, bufB); gl.bufferSubData(gl.ARRAY_BUFFER, 0, instB);
  })();

  // ---------- The garden's state: growth only ever rises; light may dim and return ----------
  // Every ayah moves towards a target from a set time, so a bed can fill in muṣḥaf order.
  if (!/[?&]sample/.test(location.search)) { // bare soil until an ayah is memorised, as in the app
    growth.fill(0); light.fill(0);
    for (var z = 0; z < TOTAL; z++) instB[slotOf[z] * 4 + 1] = instB[slotOf[z] * 4 + 2] = 0;
    gl.bindBuffer(gl.ARRAY_BUFFER, bufB); gl.bufferSubData(gl.ARRAY_BUFFER, 0, instB);
  }
  // Growth: each ayah eases from where it is to its target. Light: each frame the current scene says how lit each ayah
  // should be, and the light follows it, so any change can be interrupted without a jump.
  var GROW_MS = 1100, gFrom = growth.slice(), gTo = growth.slice(), gAt = new Float64Array(TOTAL).fill(-1e9), busyTill = 0;
  var lightWanted = function (i) { return light[i]; };
  var pick = { x: 0, z: 0, w: 1, h: 1, a: 0, to: 0, at: 0 };
  function grow(i, days, at) {
    var g = C.ayahGrowth(days); if (g <= gTo[i]) return;
    if (growth[i] >= gTo[i]) { gFrom[i] = growth[i]; gAt[i] = at; } // otherwise it is still on its way: keep its time, raise its target
    gTo[i] = g;
  }
  function tickGarden(now, dt) {
    pick.a += ((now >= pick.at ? pick.to : 0) - pick.a) * (1 - Math.exp(-dt * 7));
    var kl = reduced.matches ? 1 : 1 - Math.exp(-dt * 7), changed = false, most = reduced.matches ? 1 : Math.min(0.12, dt * 2.6);
    for (var i = 0; i < TOTAL; i++) {
      var g = growth[i], l = light[i];
      if (g < gTo[i] && now >= gAt[i]) { var e = reduced.matches ? 1 : Math.min(1, (now - gAt[i]) / GROW_MS); g = e >= 1 ? gTo[i] : gFrom[i] + (gTo[i] - gFrom[i]) * e * e * (3 - 2 * e); }
      var d = lightWanted(i, now) - l; if (Math.abs(d) > 1e-5) l = Math.abs(d) < 0.004 ? l + d : l + Math.max(-most, Math.min(most, d * kl));
      if (g === growth[i] && l === light[i]) continue;
      growth[i] = g; light[i] = l; g = growth[i]; changed = true;
      var s = slotOf[i] * 4; instB[s + 1] = g; instB[s + 2] = light[i];
    }
    if (!changed) return;
    busyTill = now + 300;
    gl.bindBuffer(gl.ARRAY_BUFFER, bufB); gl.bufferSubData(gl.ARRAY_BUFFER, 0, instB);
  }

  // ---------- Canvas size ----------
  var W = 1, H = 1, DPR = 1, uFarNow = 0, sharp = 1;
  function resize() {
    var css = cv.getBoundingClientRect(); W = Math.max(1, css.width); H = Math.max(1, css.height);
    DPR = Math.min(window.devicePixelRatio || 1, 2); if (W * H * DPR * DPR > 2.6e6) DPR = Math.sqrt(2.6e6 / (W * H));
    DPR *= sharp;
    var pw = Math.round(W * DPR), ph = Math.round(H * DPR); if (cv.width !== pw) cv.width = pw; if (cv.height !== ph) cv.height = ph;
  }

  // ---------- Camera: one rail of stops ----------
  // From low to high: ground (eye level by one bed), bed, quarter, the whole garden, the sky. The gate is the
  // ground stop at the entrance. Every gesture ends on a stop, and every stop is one gesture from the next.
  var cam = { tx: 195, ty: 0, tz: 250, dist: 520, pitch: 0.7, yaw: 0 }, goal = { tx: 195, ty: 0, tz: 250, dist: 520, pitch: 0.7, yaw: 0 };
  var lv = { k: 'whole' }, free = false, glide = 3.2, onStop = function () {};
  var storyEl = document.querySelector('[data-story]'), mode = storyEl ? 'story' : 'wander';
  var VP, INVVP, EYE, KEYS = ['tx', 'ty', 'tz', 'dist', 'pitch', 'yaw'];
  // Lens shift: while the story's words cover part of the screen, the garden is framed in the part they leave free.
  var lensX = 0, lensY = 0, lensMix = 1;
  var gap = null; // the free strip beside a phone screenshot, when a section has one
  function freeBox(b) { return [Math.max(b[0], (gap ? gap[0] : -1 + 2 * lensX) + 0.04), Math.max(b[1], -1 + 2 * lensY + 0.04), gap ? gap[1] - 0.04 : b[2], b[3]]; }
  function mul4(m, v) { var o = [0, 0, 0, 0]; for (var r = 0; r < 4; r++) for (var k = 0; k < 4; k++) o[r] += m[k * 4 + r] * v[k]; return o; }
  function mats(c) {
    var cp = Math.cos(c.pitch), sp = Math.sin(c.pitch);
    var eye = [c.tx + Math.sin(c.yaw) * cp * c.dist, c.ty + sp * c.dist, c.tz + Math.cos(c.yaw) * cp * c.dist];
    var pm = persp(0.62, W / H, 2, 4000); pm[8] -= lensX * lensMix; pm[9] -= lensY * lensMix;
    return { vp: mul(pm, lookAt(eye, [c.tx, c.ty, c.tz], [0, 1, 0])), eye: eye };
  }
  function matrices() { var m = mats(cam); VP = m.vp; EYE = m.eye; INVVP = inv(VP); }
  function groundAt(px, py) {
    if (!INVVP) return null;
    var nx = px / W * 2 - 1, ny = 1 - py / H * 2, a = mul4(INVVP, [nx, ny, -1, 1]), b = mul4(INVVP, [nx, ny, 1, 1]);
    a = [a[0] / a[3], a[1] / a[3], a[2] / a[3]]; b = [b[0] / b[3], b[1] / b[3], b[2] / b[3]];
    if (a[1] - b[1] <= 1e-6) return null; var t = a[1] / (a[1] - b[1]); if (t > 60) return null;
    return [a[0] + (b[0] - a[0]) * t, a[2] + (b[2] - a[2]) * t];
  }
  // The nearest distance at which a patch of ground (and anything up to height h on it) fits a box on screen.
  function fitRect(x0, z0, x1, z1, pitch, box, h) {
    var c = { tx: (x0 + x1) / 2, ty: 0, tz: (z0 + z1) / 2, pitch: pitch, yaw: 0, dist: 0 }, lo = 10, hi = 4000;
    for (var it = 0; it < 32; it++) {
      c.dist = (lo + hi) / 2; var vp = mats(c).vp, ok = true;
      [[x0, 0, z0], [x1, 0, z0], [x0, 0, z1], [x1, 0, z1], [x0, h, z0], [x1, h, z0]].forEach(function (p) {
        var v = mul4(vp, [p[0], p[1], p[2], 1]); if (v[3] <= 0) { ok = false; return; }
        var x = v[0] / v[3], y = v[1] / v[3]; if (x < box[0] || x > box[2] || y < box[1] || y > box[3]) ok = false;
      });
      if (ok) hi = c.dist; else lo = c.dist;
    }
    c.dist = hi; return c;
  }
  function narrow() { return W / H < 0.75; }
  function stopView(l) {
    var b;
    if (l.k === 'whole') return fitRect(0, 0, 390, 490, narrow() ? 0.72 : 0.4, freeBox([-1.02, -1.06, 1.02, 0.66]), 0);
    if (l.k === 'sky') return { tx: 195, ty: 246, tz: -193, dist: 1200, pitch: -0.105, yaw: 0 };
    // The first and last screens: just inside the gate, a little above the plants, looking down the water.
    if (l.k === 'hero') return { tx: narrow() ? 236 : 195, ty: 40, tz: 262, dist: 200, pitch: -0.03, yaw: 0 };
    if (l.k === 'quarter') { var r = C.QUADS[l.q]; return fitRect(r[0] - 4, r[1] - 4, r[0] + r[2] + 4, r[1] + r[3] + 4, narrow() ? 0.95 : 0.8, freeBox([-0.94, -0.8, 0.94, 0.8]), 0); }
    if (l.k === 'bed') {
      // Look down more steeply until the eye is inside the south wall.
      b = BEDS[l.n]; var c, pt = 0.6;
      do { c = fitRect(b.x - 3, b.y - 3, b.x + b.w + 3, b.y + b.h + 3, pt, freeBox([-0.7, -0.5, 0.7, 0.55]), 10); c.dist = Math.max(c.dist, 55); pt += 0.08; }
      while (c.tz + Math.cos(c.pitch) * c.dist > 462 && pt < 1.4);
      return c;
    }
    if (l.k === 'ground') {
      b = BEDS[l.n]; var gd = Math.max(36, b.h * 0.95 + b.w * 0.3);
      if (narrow() && mode === 'story') return { tx: b.x + b.w / 2, ty: 4, tz: b.y + b.h * 0.6, dist: Math.max(40, b.w * 1.15), pitch: 0.36, yaw: 0 };
      return { tx: b.x + b.w / 2, ty: 5, tz: Math.min(b.y + b.h * 0.3, 464 - Math.cos(0.17) * gd), dist: gd, pitch: 0.17, yaw: 0 };
    }
    return { tx: 195, ty: 9, tz: 278, dist: 180, pitch: 0.06, yaw: 0 }; // gate: just inside it, under the lintel's line
  }
  function rank(k) { return k === 'gate' ? 0 : ['ground', 'bed', 'quarter', 'whole', 'sky'].indexOf(k); }
  function go(l, now) {
    lv = l; free = false; var v = stopView(l); KEYS.forEach(function (k) { goal[k] = v[k]; });
    if (now || reduced.matches) KEYS.forEach(function (k) { cam[k] = goal[k]; });
    onStop(l);
  }
  function nearestBed(x, z) {
    var best = 1, bd = 1e9;
    for (var n = 1; n <= 114; n++) { var b = BEDS[n], dx = Math.max(b.x - x, 0, x - b.x - b.w), dz = Math.max(b.y - z, 0, z - b.y - b.h), d = dx * dx + dz * dz; if (d < bd) { bd = d; best = n; } }
    return best;
  }
  function quadAt(x, z) { return (x > C.FOUNT.x ? 1 : 0) + (z > C.FOUNT.y ? 2 : 0); }
  function quadOf(n) { var b = BEDS[n]; return quadAt(b.x + b.w / 2, b.y + b.h / 2); }
  function inGarden(g) { return g && g[0] > 8 && g[0] < 382 && g[1] > 8 && g[1] < 476; }
  function stepIn(g) {
    var x = g ? g[0] : cam.tx, z = g ? g[1] : cam.tz;
    if (lv.k === 'sky') go({ k: 'whole' });
    else if (lv.k === 'whole') go({ k: 'quarter', q: quadAt(x, z) });
    else if (lv.k === 'quarter') go({ k: 'bed', n: nearestBed(x, z) });
    else if (lv.k === 'bed') go({ k: 'ground', n: lv.n });
    else if (lv.k === 'gate') go({ k: 'ground', n: nearestBed(195, 440) });
  }
  function stepOut() {
    if (lv.k === 'ground') go({ k: 'bed', n: lv.n });
    else if (lv.k === 'bed') go({ k: 'quarter', q: quadOf(lv.n) });
    else if (lv.k === 'quarter' || lv.k === 'gate') go({ k: 'whole' });
    else if (lv.k === 'whole') go({ k: 'sky' });
  }
  // The bed next to this one in a direction on the ground (dx, dz), preferring beds straight ahead.
  function neighbour(n, dx, dz) {
    var b = BEDS[n], cx = b.x + b.w / 2, cz = b.y + b.h / 2, best = 0, bd = 1e9;
    for (var m = 1; m <= 114; m++) {
      if (m === n) continue; var c = BEDS[m], ox = c.x + c.w / 2 - cx, oz = c.y + c.h / 2 - cz, along = ox * dx + oz * dz;
      if (along <= 1) continue; var side = Math.abs(ox * dz - oz * dx), d = along + side * 2.5; if (d < bd) { bd = d; best = m; }
    }
    return best;
  }
  function move(dx, dz) {
    if (lv.k === 'bed' || lv.k === 'ground') { var m = neighbour(lv.n, dx, dz); if (m) go({ k: lv.k, n: m }); }
    else if (lv.k === 'quarter') { var q = lv.q, nx = (q & 1) + dx, nz = (q >> 1) + dz; if (nx >= 0 && nx <= 1 && nz >= 0 && nz <= 1) go({ k: 'quarter', q: nx + nz * 2 }); }
    else if (lv.k === 'whole') go({ k: 'quarter', q: (dx > 0 ? 1 : 0) + (dz > 0 ? 2 : 0) });
  }
  // After a free move, land on the stop nearest in height, then nearest in place, nudged the way the hand was going.
  function settle(bias, byHeight) {
    var x = cam.tx + (bias ? bias[0] : 0), z = cam.tz + (bias ? bias[1] : 0), n = nearestBed(x, z);
    var opts = byHeight ? [{ k: 'ground', n: n }, { k: 'bed', n: n }, { k: 'quarter', q: quadAt(x, z) }, { k: 'whole' }, { k: 'sky' }] :
      lv.k === 'quarter' ? [{ k: 'quarter', q: quadAt(x, z) }] : lv.k === 'bed' || lv.k === 'ground' ? [{ k: lv.k, n: n }] : [lv];
    var best = opts[0], bd = 1e9;
    opts.forEach(function (o) { var d = Math.abs(Math.log(cam.dist / stopView(o).dist)); if (d < bd) { bd = d; best = o; } });
    go(best);
  }

  // ---------- Moon phase for tonight (mean synodic month from the new moon of 6 Jan 2000, 18:14 UTC) ----------
  var PHASE = (((Date.now() - Date.UTC(2000, 0, 6, 18, 14)) / 864e5 / 29.530588853) % 1 + 1) % 1;
  var MOON = norm([-0.36, 0.23, -1]);

  // ---------- The opening ----------
  // Darkness; one light; “The Qur’an has 6,236 ayahs.”; the light breaks into a seed for every ayah, each flying to
  // its bed in muṣḥaf order as the garden brightens; then the camera comes down to the gate. About 12 s; any touch,
  // key or scroll ends it at once. With Reduce Motion the line shows over a still garden that fades in.
  var lineEl = document.getElementById('glline');
  var open = { t: 0, t0: performance.now(), on: true, reveal: 0, frozen: null, walked: false };
  function endOpening(toWhole) {
    if (!open.on) return false;
    open.on = false; open.t = 1e4; open.reveal = 1; glide = 3.2; if (lineEl) lineEl.classList.remove('on');
    if (toWhole) go({ k: 'whole' });
    return true;
  }
  function tickOpening(now) {
    if (!open.on) return;
    var t = open.frozen !== null ? open.frozen : (now - open.t0) / 1000;
    if (reduced.matches || still) {
      open.t = 1e4; open.reveal = Math.min(1, Math.max(0, (t - (still ? 0 : 0.3)) / (still ? 0.7 : 1.2)));
      if (lineEl) lineEl.classList.toggle('on', t > 0.3 && t < 3.2);
      if (t > 3.4) endOpening(false);
      return;
    }
    open.t = t;
    if (mode === 'story' || open.story) {
      t = open.t = t * 1.35 + 1.4;
      open.story = true; var q = Math.min(1, Math.max(0, (t - 1.4) / 1.8)); open.reveal = q * q * (3 - 2 * q);
      if (t > 9) endOpening(false);
      return;
    }
    var r = Math.min(1, Math.max(0, (t - 3.9) / 3.4)); open.reveal = r * r * (3 - 2 * r);
    if (lineEl) lineEl.classList.toggle('on', t > 2.2 && t < 6.8);
    if (t > 8.2 && !open.walked) { open.walked = true; glide = 0.75; go({ k: 'gate' }); }
    if (t > 12.5) endOpening(false);
  }

  // ---------- Frame ----------
  var bloom = 0, bloomTo = 0, lantern = { x: -999, z: -999, px: -999, pz: -999, s: 0, on: false }, t0 = performance.now(), raf = 0, slow = 0, last = t0, frames = [];
  function setCommon(pr, t) {
    var u = pr.u; gl.useProgram(pr.p);
    if (u.uTime) gl.uniform1f(u.uTime, t); if (u.uCam) gl.uniform3fv(u.uCam, EYE); if (u.uFog) gl.uniform3f(u.uFog, 0.085, 0.11, 0.23);
    if (u.uLamps) gl.uniform3fv(u.uLamps, lampFlat); if (u.uLantern) gl.uniform3f(u.uLantern, lantern.px, lantern.pz, lantern.s);
    if (u.uMoonDir) gl.uniform3fv(u.uMoonDir, MOON); if (u.uFogNear) gl.uniform1f(u.uFogNear, cam.dist * 0.85); if (u.uReveal) gl.uniform1f(u.uReveal, open.reveal); if (u.uOpenT) gl.uniform1f(u.uOpenT, open.t); if (u.uFar) gl.uniform1f(u.uFar, uFarNow); if (u.uVP) gl.uniformMatrix4fv(u.uVP, false, VP);
    if (u.uBloom) gl.uniform1f(u.uBloom, bloom); if (u.uPick) { gl.uniform4f(u.uPick, pick.x, pick.z, pick.w, pick.h); gl.uniform1f(u.uPickA, pick.a); }
  }
  function render(now) {
    var t = reduced.matches ? 0 : (now - t0) / 1000;
    var far = Math.min(1, Math.max(0, (cam.dist - 260) / 220)), meshFade = 1;
    far = far * far * (3 - 2 * far); uFarNow = far;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height);
    gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.depthMask(false);
    setCommon(P.sky, t); gl.uniformMatrix4fv(P.sky.u.uInvVP, false, INVVP); gl.uniform1f(P.sky.u.uPhase, PHASE);
    gl.bindVertexArray(triVao); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT);
    setCommon(P.ground, t); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, mapTex); gl.uniform1i(P.ground.u.uMap, 0);
    gl.bindVertexArray(groundVao); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    setCommon(P.box, t); gl.bindVertexArray(boxVao); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, boxes.length);
    setCommon(P.plant, t); gl.uniform1f(P.plant.u.uMeshFade, meshFade);
    for (var k = 0; k < 4; k++) {
      if (k < 3 && meshFade <= 0) continue;
      gl.uniform1f(P.plant.u.uMeshFade, k === 3 ? 1 : meshFade);
      gl.bindVertexArray(plantVaos[k]); gl.drawArraysInstanced(gl.TRIANGLES, MESH.first[k], MESH.count[k], kCount[k]);
    }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false);
    if (far > 0) { setCommon(P.dot, t); gl.uniform1f(P.dot.u.uPx, cv.height * 0.9); gl.uniform1f(P.dot.u.uDpr, DPR); gl.bindVertexArray(dotVao); gl.drawArraysInstanced(gl.POINTS, 0, 1, TOTAL); }
    setCommon(P.point, t); gl.uniform1f(P.point.u.uPx, cv.height * 0.9); gl.bindVertexArray(pointVao); gl.drawArrays(gl.POINTS, 0, NPTS);
    if (open.t < 8.5) {
      setCommon(P.seed, t); gl.uniform1f(P.seed.u.uPx, cv.height * 0.9); gl.uniform3f(P.seed.u.uL, 195, 38, 245);
      gl.uniform1i(P.seed.u.uMode, 1); gl.bindVertexArray(emptyVao); gl.drawArrays(gl.POINTS, 0, 1);
      gl.uniform1i(P.seed.u.uMode, 0); gl.bindVertexArray(seedVao); gl.drawArraysInstanced(gl.POINTS, 0, 1, TOTAL);
    }
    gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
  }
  // If this device can't keep up, draw with fewer pixels, at most twice, and only again if the first time helped.
  var pace = { n: 0, ms: 0, was: 0, steps: 0 };
  function keepPace(ms) {
    if (pace.steps > 1 || ms > 120 || (open.on && open.t < 6)) return;
    pace.ms += ms; if (++pace.n < 90) return;
    var avg = pace.ms / pace.n; pace.n = pace.ms = 0;
    if (avg < 24) return;
    if (pace.steps && avg > pace.was * 0.9) { pace.steps = 2; return; }
    pace.steps++; pace.was = avg; sharp *= 0.75; resize();
  }
  function frame(now) {
    raf = 0; keepPace(now - last);
    var dt = Math.min(0.1, (now - last) / 1000); last = now;
    var rdt = Math.min(1, (now - (frame.prev || now)) / 1000); frame.prev = now;
    if (mode === 'story') storyGoal();
    var k = reduced.matches || free ? 1 : 1 - Math.exp(-rdt * glide);
    ['tx', 'ty', 'tz', 'pitch', 'yaw'].forEach(function (p) { cam[p] += (goal[p] - cam[p]) * k; });
    cam.dist = Math.exp(Math.log(cam.dist) + (Math.log(goal.dist) - Math.log(cam.dist)) * k);
    bloom = reduced.matches ? bloomTo : bloom + (bloomTo - bloom) * (1 - Math.exp(-rdt * 4));
    tickOpening(now); tickDemo(now); tickGarden(now, rdt);
    lantern.s += ((lantern.on ? 1 : 0) - lantern.s) * (1 - Math.exp(-dt * 5));
    var kp = lantern.s < 0.08 ? 1 : 1 - Math.exp(-dt * 14); lantern.px += (lantern.x - lantern.px) * kp; lantern.pz += (lantern.z - lantern.pz) * kp;
    matrices(); render(now);
    if (debug) { frames.push(dt); if (frames.length > 60) frames.shift(); }
    // A reading page settles to about ten frames a second, to spare the battery.
    var moving = open.on || now < busyTill || Math.abs(bloomTo - bloom) > 0.01 || lantern.s > 0.02 || Math.abs(goal.dist - cam.dist) + Math.abs(goal.tx - cam.tx) + Math.abs(goal.tz - cam.tz) > 0.3;
    if (quiet && !moving) { raf = -1; slow = setTimeout(function () { last = performance.now(); raf = requestAnimationFrame(frame); }, 100); }
    else raf = requestAnimationFrame(frame);
  }

  // ---------- Gestures ----------
  // Wheel: one notch, one stop. Pinch: free, then settles by height. Drag: moves across (beds and quarters settle
  // on the nearest), a small sway at the whole garden, a swipe to the next bed at eye level. Tap: one stop closer
  // at that place; outside the walls, one stop back. Keys: arrows move across, Enter or + goes closer, Escape or - back.
  var ptrs = {}, drag = null, pinch = null, hist = [];
  function freeMode() { if (!free) { free = true; KEYS.forEach(function (k) { goal[k] = cam[k]; }); } }
  function clampFree() { goal.tx = Math.max(-40, Math.min(430, goal.tx)); goal.tz = Math.max(-40, Math.min(560, goal.tz)); goal.dist = Math.max(25, Math.min(2200, goal.dist)); }
  cv.addEventListener('pointerdown', function (e) {
    if (mode !== 'wander') return;
    if (endOpening(true)) return;
    ptrs[e.pointerId] = [e.clientX, e.clientY]; try { cv.setPointerCapture(e.pointerId); } catch (x) {}
    var ids = Object.keys(ptrs);
    if (ids.length === 2) { var a = ptrs[ids[0]], b = ptrs[ids[1]]; freeMode(); pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), dist: goal.dist }; drag = null; return; }
    drag = { x: e.clientX, y: e.clientY, g0: groundAt(e.clientX, e.clientY), moved: false, t: performance.now() }; hist = [];
  });
  cv.addEventListener('pointermove', function (e) {
    var g = groundAt(e.clientX, e.clientY); if (e.pointerType === 'mouse') { lantern.on = !!g; if (g) { lantern.x = g[0]; lantern.z = g[1]; } }
    if (ptrs[e.pointerId]) ptrs[e.pointerId] = [e.clientX, e.clientY];
    if (pinch) { var ids = Object.keys(ptrs); if (ids.length < 2) return; var a = ptrs[ids[0]], b = ptrs[ids[1]]; goal.dist = pinch.dist * pinch.d / Math.max(10, Math.hypot(a[0] - b[0], a[1] - b[1])); clampFree(); cam.dist = goal.dist; return; }
    if (!drag) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) > 7) drag.moved = true;
    if (!drag.moved) return;
    if ((lv.k === 'quarter' || lv.k === 'bed') && drag.g0) {
      freeMode(); var gn = groundAt(e.clientX, e.clientY);
      if (gn) { goal.tx += drag.g0[0] - gn[0]; goal.tz += drag.g0[1] - gn[1]; clampFree(); cam.tx = goal.tx; cam.tz = goal.tz; matrices(); }
      hist.push([performance.now(), goal.tx, goal.tz]); if (hist.length > 8) hist.shift();
    } else {
      // At the whole garden, the sky and eye level the view leans with the hand and springs back.
      var v = stopView(lv); goal.yaw = v.yaw - Math.max(-0.22, Math.min(0.22, dx * 0.0012)); goal.pitch = v.pitch + Math.max(-0.08, Math.min(0.08, dy * 0.0005));
    }
  });
  function up(e) {
    delete ptrs[e.pointerId];
    if (pinch) { if (Object.keys(ptrs).length < 2) { pinch = null; settle(null, true); } return; }
    var d = drag; drag = null; if (e.pointerType !== 'mouse') lantern.on = false;
    if (!d || e.type !== 'pointerup') { if (d) go(lv); return; }
    var dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.moved) { var g = groundAt(e.clientX, e.clientY); if (lv.k !== 'sky' && !inGarden(g)) stepOut(); else stepIn(g); return; }
    if (free) {
      var bias = [0, 0]; if (hist.length > 1) { var h0 = hist[0], h1 = hist[hist.length - 1], dt = Math.max(16, h1[0] - h0[0]); bias = [(h1[1] - h0[1]) / dt * 220, (h1[2] - h0[2]) / dt * 220]; }
      settle(bias);
    } else if (lv.k === 'ground' && Math.hypot(dx, dy) > 40) {
      if (Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 1 : -1, 0); else move(0, dy < 0 ? -1 : 1);
    } else if (lv.k === 'whole' && Math.abs(dy) > 120 && Math.abs(dy) > Math.abs(dx) * 1.5) { if (dy > 0) go({ k: 'sky' }); else go(lv); }
    else go(lv);
  }
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('pointerleave', function () { lantern.on = false; });
  cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  var wheelAcc = 0, wheelLock = 0;
  cv.addEventListener('wheel', function (e) {
    e.preventDefault(); var now = performance.now();
    if (endOpening(true)) { wheelLock = now + 650; return; }
    if (now < wheelLock) { wheelAcc = 0; return; }
    wheelAcc += e.deltaY * (e.ctrlKey ? 5 : 1); if (Math.abs(wheelAcc) < 45) return;
    var inward = wheelAcc < 0; wheelAcc = 0; wheelLock = now + 650;
    if (inward) stepIn(groundAt(e.clientX, e.clientY)); else stepOut();
  }, { passive: false });
  window.addEventListener('keydown', function (e) {
    if (mode !== 'wander' || e.target.closest && e.target.closest('button, a') && e.key === 'Enter') return;
    var k = e.key;
    if (open.on && k !== 'Tab' && k !== 'Shift' && k !== 'Escape') { endOpening(true); e.preventDefault(); return; }
    if (k === 'Escape' && (lv.k === 'whole' || lv.k === 'sky') && storyEl) { leaveWander(); e.preventDefault(); return; }
    if (k === 'ArrowLeft') move(-1, 0); else if (k === 'ArrowRight') move(1, 0); else if (k === 'ArrowUp') move(0, -1); else if (k === 'ArrowDown') move(0, 1);
    else if (k === 'Enter' || k === '+' || k === '=') stepIn(null); else if (k === 'Escape' || k === '-' || k === 'Backspace') stepOut(); else if (k === 'Home') go({ k: 'whole' });
    else return;
    e.preventDefault();
  });
  var back = document.getElementById('glback');
  if (back) back.addEventListener('click', function () { go({ k: 'whole' }); cv.focus({ preventScroll: true }); });
  var live = document.getElementById('gllive');
  onStop = function (l) {
    if (back) back.hidden = mode !== 'wander' || l.k === 'whole';
    if (mode !== 'wander') return;
    if (live) live.textContent = l.k === 'whole' ? 'The whole garden.' : l.k === 'sky' ? 'Above the garden.' : l.k === 'gate' ? 'At the gate.' :
      l.k === 'quarter' ? ['North-west', 'North-east', 'South-west', 'South-east'][l.q] + ' quarter.' : C.NAMES[l.n - 1] + (l.k === 'ground' ? ', close up.' : '.');
  };

  // ---------- The story: scrolling moves the camera ----------
  // Each section names a stop. Between two sections the camera blends from one stop to the next as the page
  // scrolls, so scrolling back plays it back. With Reduce Motion it moves straight to the nearer section's stop.
  // data-bloom on a section previews that much of a grown garden there; it never touches the visitor's own growth.
  // data-still on the story skips the opening's flight of seeds; data-quiet draws fewer frames once the view has settled.
  var blooms = [], still = !!(storyEl && storyEl.hasAttribute('data-still')), quiet = !!(storyEl && storyEl.hasAttribute('data-quiet')), look = null;
  var secs = storyEl ? [].slice.call(storyEl.querySelectorAll('[data-stop]')) : [], anchors = [], views = [], hasCard = [];
  function parseStop(s) { var a = s.split(':'), k = a[0]; return k === 'bed' || k === 'ground' ? { k: k, n: +a[1] } : k === 'quarter' ? { k: k, q: +a[1] } : { k: k }; }
  // On the home page each section's words sit in one fixed place and change where they are, while the page scrolls
  // under them. If any card is too tall for the screen, the page falls back to ordinary scrolling.
  var scenes = [], stage = !!(storyEl && storyEl.hasAttribute('data-stage')), staged = false, root = document.documentElement;
  if (stage) secs.forEach(function (el, i) {
    var d = document.createElement('div'); d.className = 'gs-scene'; while (el.firstChild) d.appendChild(el.firstChild); el.appendChild(d); scenes.push(d);
    d.addEventListener('focusin', function () { if (staged && nearSec !== i) window.scrollTo(0, anchors[i]); });
  });
  function setStage() {
    if (!stage) return;
    root.classList.add('is-staged'); staged = true; scenes[nearSec].classList.add('is-on');
    var vh = scenes[0].offsetHeight, wide = window.innerWidth > 700;
    var fits = scenes.every(function (d) {
      var c = d.querySelector('.gs-card, .gs-in'), f = d.querySelector('.gs-phone'), room = vh - c.offsetHeight - 24 - 76;
      if (f) f.style.setProperty('--ph', wide ? '' : Math.min(vh * 0.58, 480, room - 16) + 'px');
      return wide ? c.offsetTop + c.offsetHeight + 16 <= vh : room >= (f ? 230 : 0);
    });
    if (!fits) { root.classList.remove('is-staged'); staged = false; }
  }
  function showScene(i) {
    scenes.forEach(function (d, k) { d.classList.toggle('is-on', k === i); });
    document.dispatchEvent(new Event('gs-scene'));
  }
  function layoutStory() {
    if (!secs.length || mode !== 'story') return;
    setStage();
    var cards = [].slice.call(storyEl.querySelectorAll('.gs-card, [data-lens]')), wide = window.innerWidth > 700;
    lensX = 0; lensY = 0;
    if (cards.length && wide) lensX = Math.max.apply(null, cards.map(function (c) { return c.getBoundingClientRect().right; })) / W * 0.5 + 0.02;
    else if (cards.length) lensY = (Math.max.apply(null, cards.map(function (c) { return c.offsetHeight; })) + 36) / H * 0.5;
    var VH = staged ? scenes[0].offsetHeight : window.innerHeight; anchors = secs.map(function (el) { return el.offsetTop + el.offsetHeight / 2 - VH / 2; }); anchors[0] = 0;
    lensMix = 1; views = secs.map(function (el) {
      var fig = el.classList.contains('gs-record') && el.querySelector('.gs-phone'), stop = parseStop(el.getAttribute('data-stop'));
      if (!fig) return stopView(stop);
      // Frame the bed in the strip the phone leaves free, then slide the camera so it lands there.
      var r = fig.getBoundingClientRect(), keep = lensX, v;
      gap = wide ? [el.querySelector('.gs-card').getBoundingClientRect().right / W * 2 - 1, r.left / W * 2 - 1] : [r.right / W * 2 - 1, 1];
      lensX = (gap[0] + gap[1]) / 2; v = stopView(stop); v.tx += (keep - lensX) * v.dist * Math.tan(0.31) * W / H;
      lensX = keep; gap = null; return v;
    });
    lensY = Math.min(lensY, 0.3); blooms = secs.map(function (el) { return +(el.getAttribute('data-bloom') || 0); });
    hasCard = secs.map(function (el) { return el.querySelector('.gs-card, [data-lens]') ? 1 : 0; });
  }
  function storyGoal() {
    if (!anchors.length) return;
    if (anchors.length === 1) { anchors.push(1e9); views.push(views[0]); hasCard.push(hasCard[0]); blooms.push(blooms[0]); } // a page of one section
    var y = window.scrollY, i = 0; while (i < anchors.length - 2 && y > anchors[i + 1]) i++;
    var a = anchors[i], b = anchors[i + 1], t = b > a ? Math.min(1, Math.max(0, (y - a) / (b - a))) : 0;
    nearSec = Math.min(secs.length - 1, t < 0.5 ? i : i + 1);
    // The camera rests on each scene and travels between them, so a demonstration is watched from a steady view.
    var rest = staged ? 0.26 : 0.1; t = Math.min(1, Math.max(0, (t - rest) / (1 - 2 * rest)));
    t = reduced.matches ? (t < 0.5 ? 0 : 1) : t * t * (3 - 2 * t);
    // Where the next section has less, hold until the camera is well away, so nothing is seen to shrink.
    var ba = blooms[i], bb = blooms[i + 1]; bloomTo = open.on && open.t < 6.6 ? 0 : bb < ba ? (t < 0.8 ? ba : bb) : ba + (bb - ba) * t;
    if (look) { KEYS.forEach(function (k) { goal[k] = look[k]; }); lensMix = 1; return; }
    var A = views[i], B = views[i + 1]; lensMix = hasCard[i] + (hasCard[i + 1] - hasCard[i]) * t;
    KEYS.forEach(function (k) { goal[k] = k === 'dist' ? Math.exp(Math.log(A.dist) + (Math.log(B.dist) - Math.log(A.dist)) * t) : A[k] + (B[k] - A[k]) * t; });
  }
  // ---------- The demonstrations ----------
  // Each plays by itself when its section is the nearest one; one button carries it on. They use the app's rules:
  // memorised before joining = 7 growth days and no light; growth counts distinct revision days; full light for
  // 3 days, gone by 30; a revision cycle splits what is known into equal portions.
  var nearSec = 0, shownSec = -1, demo = '', begun = false, entered = 0, known = false, more = false, saved = false, lampTill = 0;
  var KNOWN = [C.juzRange(29)[0], C.juzRange(30)[1]], MULK = [C.START[66], C.START[67] - 1];
  function wave(a, b, at, ms, fn) { var n = b - a + 1; for (var i = a; i <= b; i++) fn(i, reduced.matches ? at : at + (i - a) / n * ms); }
  function knowSome(at) { if (known) return; known = true; wave(KNOWN[0], KNOWN[1], at, 1600, function (i, t) { grow(i, 7, t); }); wave(C.START[35], C.START[35] + 11, at, 600, function (i, t) { grow(i, 0, t); }); }
  function knowMore(at) { if (more) return; more = true; wave(0, C.juzRange(5)[1], at, 2200, function (i, t) { grow(i, 7, t); }); }
  // Light: revised at a time, lit in muṣḥaf order, held, then thirty days pass by the app's own rule.
  var revisedAt = 0, mulkDays = 0, WAVE = 900, HOLD = 2300, MONTH = 5000;
  function reviseMulk(at) { revisedAt = at; mulkDays++; wave(MULK[0], MULK[1], at, WAVE, function (i, t) { grow(i, 7 + mulkDays, t); }); }
  function daysSince(now) { return !revisedAt ? 30 : reduced.matches ? 0 : Math.min(30, Math.max(0, (now - revisedAt - HOLD) / MONTH * 30)); }
  // The cycle: a day's portion lights in turn. Juz 29 and 30 are 549 lines of the 15-line Madani muṣḥaf, as the app measures them.
  var cycle = 7, played = 0, PAGES = 549 / 15, LEAD = 700, ROUND = 4600;
  function litAt(i) { var f = (i - KNOWN[0]) / (KNOWN[1] - KNOWN[0] + 1) * cycle, d = Math.floor(f); return played + LEAD + (d + (f - d) * 0.7) * ROUND / cycle; }
  function playCycle(at) { played = at; for (var i = KNOWN[0]; i <= KNOWN[1]; i++) grow(i, 8, reduced.matches ? at : litAt(i)); }
  // How lit an ayah should be now. Scenes without a demonstration leave the garden as it is.
  lightWanted = function (i, now) {
    if (!demo) return light[i];
    if (demo === 'light' && revisedAt && i >= MULK[0] && i <= MULK[1]) return !reduced.matches && now < revisedAt + (i - MULK[0]) / (MULK[1] - MULK[0] + 1) * WAVE ? light[i] : C.ayahLight(daysSince(now));
    if (demo === 'plan' && played && i >= KNOWN[0] && i <= KNOWN[1]) return reduced.matches || now >= litAt(i) ? 1 : 0;
    return 0;
  };
  // One line in the card says what the garden is showing: days since revision, or the day of the cycle.
  function out(name, text) { [].forEach.call(document.querySelectorAll('[data-out="' + name + '"]'), function (el) { if (el.hidden) el.hidden = false; if (el.textContent !== text) el.textContent = text; }); }
  function sayLight(now) { var d = Math.floor(daysSince(now)); out('light', d ? C.plural(d, 'day') + ' since revision' : 'Revised today'); }
  function sayCycle(now) {
    var d = reduced.matches && played ? cycle : !played ? 1 : Math.min(cycle, Math.max(1, Math.floor((now - played - LEAD) / (ROUND / cycle)) + 1));
    out('plan', (PAGES / cycle).toFixed(1) + ' pages a day. Day ' + d + ' of ' + cycle + '.');
  }
  sayLight(0); sayCycle(0); // in place from the start, so the card never changes height
  function arrived() { return Math.abs(Math.log(cam.dist / goal.dist)) < 0.05 && Math.abs(goal.tx - cam.tx) + Math.abs(goal.tz - cam.tz) < goal.dist * 0.05; }
  function begin(now) {
    begun = true;
    if (demo === 'record') {
      var b = BEDS[36]; pick.x = b.x + b.w / 2; pick.z = b.y + b.h / 2; pick.w = b.w / 2 + 0.6; pick.h = b.h / 2 + 0.6; pick.to = 1; pick.at = now;
    }
    if (demo === 'light') reviseMulk(now + 250);
    if (demo === 'plan') playCycle(now);
  }
  function tickDemo(now) {
    if (mode !== 'story') return;
    if (lampTill && now > lampTill) { lampTill = 0; lantern.on = false; }
    if (nearSec !== shownSec) {
      shownSec = nearSec; demo = secs[nearSec].getAttribute('data-demo') || ''; begun = false; entered = now; pick.to = 0; revisedAt = 0; if (demo) played = 0;
      if (staged) showScene(nearSec);
    }
    if (open.on && open.t < 7.4) return;
    if (demo) knowSome(now);
    if (!begun && (arrived() || now - entered > 1600)) begin(now);
    if (demo === 'light') sayLight(now); else if (demo === 'plan') sayCycle(now);
  }
  [].forEach.call(document.querySelectorAll('[data-seg="plan"] button'), function (btn) {
    btn.addEventListener('click', function () { cycle = +btn.dataset.v; begun = true; playCycle(performance.now()); if (live) live.textContent = (PAGES / cycle).toFixed(1) + ' pages a day for ' + cycle + ' days.'; });
  });
  [].forEach.call(document.querySelectorAll('[data-act]'), function (btn) {
    btn.hidden = false;
    btn.addEventListener('click', function () {
      var now = performance.now(), act = btn.getAttribute('data-act'), say = '';
      if (act === 'more') { if (more) return; knowSome(now); knowMore(now); btn.textContent = say = 'Juz 1–5 added'; btn.setAttribute('aria-disabled', 'true'); }
      else if (act === 'save') {
        if (saved) return; saved = true; btn.closest('.gs-sec').classList.add('is-saved');
        wave(C.START[35] + 12, C.START[35] + 23, now + 500, 1400, function (i, t) { grow(i, 0, t); });
        var y = BEDS[36]; lampTill = now + 3200; lantern.on = true; lantern.x = y.x + y.w / 2; lantern.z = y.y + 8;
        btn.textContent = 'Saved'; say = 'Saved. Yaseen 13–24, 12 ayahs, planted.'; btn.setAttribute('aria-disabled', 'true');
      }
      else { begun = true; reviseMulk(now); say = 'Al-Mulk, revised on ' + C.plural(mulkDays, 'day') + '.'; }
      if (live) live.textContent = say;
    });
  });

  // Opening a question walks the garden to another bed; opening any detail changes the page's height.
  [].forEach.call(document.querySelectorAll('.gs-story details'), function (d) {
    d.addEventListener('toggle', function () {
      layoutStory();
      if (d.open && d.dataset.look) look = stopView(parseStop(d.dataset.look));
      else if (d.dataset.look && !document.querySelector('details[data-look][open]')) look = null;
    });
  });
  // The cursor is a lantern even while reading.
  window.addEventListener('mousemove', function (e) { if (mode !== 'story' || lampTill) return; var g = groundAt(e.clientX, e.clientY); lantern.on = !!g; if (g) { lantern.x = g[0]; lantern.z = g[1]; } }, { passive: true });
  document.addEventListener('mouseleave', function () { if (mode === 'story') lantern.on = false; });
  // On a phone the light follows the finger, scrolling included, and goes out a moment after it lifts.
  var touchOff = 0;
  function touchLight(e) { if (mode !== 'story' || !e.touches.length || e.target.closest && e.target.closest('a, button, summary')) return; lampTill = 0; clearTimeout(touchOff); var g = groundAt(e.touches[0].clientX, e.touches[0].clientY); if (g) { lantern.on = true; lantern.x = g[0]; lantern.z = g[1]; } }
  window.addEventListener('touchstart', touchLight, { passive: true }); window.addEventListener('touchmove', touchLight, { passive: true });
  ['touchend', 'touchcancel'].forEach(function (n) { window.addEventListener(n, function () { clearTimeout(touchOff); touchOff = setTimeout(function () { if (mode === 'story' && !lampTill) lantern.on = false; }, 900); }, { passive: true }); });

  // Wander: the garden alone, with every gesture of the rail, and one tap back to the page.
  var pageBtn = document.getElementById('glpage'), wanderBtn = document.querySelector('[data-wander]'), savedY = 0;
  function enterWander() {
    savedY = window.scrollY; mode = 'wander'; bloomTo = 1; document.body.classList.add('is-wander'); lensX = 0; lensY = 0; lensMix = 1;
    cv.setAttribute('role', 'img'); cv.removeAttribute('aria-hidden'); cv.tabIndex = 0;
    if (pageBtn) pageBtn.hidden = false; go({ k: 'whole' }); cv.focus({ preventScroll: true });
  }
  function leaveWander() {
    mode = 'story'; document.body.classList.remove('is-wander'); free = false; lantern.on = false;
    cv.removeAttribute('role'); cv.setAttribute('aria-hidden', 'true'); cv.tabIndex = -1;
    if (pageBtn) pageBtn.hidden = true; if (back) back.hidden = true;
    window.scrollTo(0, savedY); layoutStory(); if (wanderBtn) wanderBtn.focus({ preventScroll: true });
  }
  if (wanderBtn) wanderBtn.addEventListener('click', enterWander);
  if (pageBtn) pageBtn.addEventListener('click', leaveWander);

  window.addEventListener('resize', function () { resize(); layoutStory(); if (!free && mode === 'wander') go(lv, true); });
  // If the browser takes the 3D view away, the words carry on over a plain night.
  var lost = false;
  cv.addEventListener('webglcontextlost', function (e) {
    e.preventDefault(); lost = true; cancelAnimationFrame(raf); clearTimeout(slow); raf = 0; endOpening(false);
    if (mode === 'wander') leaveWander();
    stage = staged = false; root.classList.remove('is-staged'); root.classList.add('no-webgl'); document.dispatchEvent(new Event('gs-scene'));
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden) { cancelAnimationFrame(raf); clearTimeout(slow); raf = 0; } else if (!raf && !lost) { last = performance.now(); raf = requestAnimationFrame(frame); } });
  resize();
  if (mode === 'story') { layoutStory(); storyGoal(); KEYS.forEach(function (k) { cam[k] = goal[k]; }); if (!reduced.matches) cam.dist *= 1.12; }
  else { go({ k: 'whole' }, true); if (!reduced.matches) { cam.dist *= 1.18; cam.ty = 30; glide = 0.32; } }
  window.addEventListener('load', layoutStory);
  if (debug) {
    // Measures GPU time per frame by rendering n frames and waiting for each to finish.
    window.__gardenBench = function (n) { n = n || 30; matrices(); var a = performance.now(); var px = new Uint8Array(4); for (var i = 0; i < n; i++) { render(a + i * 16); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); } return +((performance.now() - a) / n).toFixed(2); };
    window.__gardenCam = function (o) { free = true; for (var k in o) { goal[k] = o[k]; cam[k] = o[k]; } };
    window.__gardenGo = function (l, now) { endOpening(false); go(l, now); return stopView(l); };
    window.__gardenFreeze = function (t) { open.frozen = t; if (t !== null && t < 8.2) { open.walked = false; go({ k: 'whole' }, true); glide = 0.32; } };
    window.__gardenLv = function () { return JSON.stringify(lv) + ' ' + JSON.stringify(cam, function (k, v) { return typeof v === 'number' ? +v.toFixed(2) : v; }); };
    window.__gl = gl; window.__P = P;
    window.__gardenAt = function (i) { return { l: light[i], g: growth[i], sec: nearSec, begun: begun }; };
    window.__gardenInfo = function () { return { w: cv.width, h: cv.height, dpr: DPR, phase: +PHASE.toFixed(3), plants: NP }; };
  }
  raf = requestAnimationFrame(frame);
})();
