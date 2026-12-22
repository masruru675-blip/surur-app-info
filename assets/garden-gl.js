// Surūr's garden in WebGL2: one night in a walled garden of 6,236 ayahs.
// Phase 1 of docs/plans/immersive-garden.md: the renderer. Ground, walls, water, the night sky with tonight's
// moon phase, a plant for every ayah, lamps, fireflies and bloom. No library; nothing is saved or sent.
(function () {
  'use strict';
  var C = window.SururCore, cv = document.getElementById('gl');
  if (!C || !cv) return;
  var gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) { document.documentElement.classList.add('no-webgl'); return; }
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var debug = /[?&]debug/.test(location.search);
  if (debug && /[?&]reduce/.test(location.search)) reduced = { matches: true };
  var HALF = !!gl.getExtension('EXT_color_buffer_float');
  gl.getExtension('OES_texture_float_linear');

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
    o[12] = (a[5] * b07 - a[4] * b09 - a[6] * b06) * d; o[13] = (a[0] * b09 - a[1] * b07 + a[2] * b06) * d; o[14] = (a[13] * b01 - a[12] * b03 - a[15] * b00) * d; o[15] = (a[8] * b03 - a[9] * b01 + a[10] * b00) * d;
    return o;
  }

  // ---------- Shaders ----------
  var COMMON = [
    'precision highp float;',
    'uniform float uTime; uniform vec3 uCam; uniform vec3 uFog; uniform vec3 uLamps[10]; uniform vec3 uLantern; uniform vec3 uMoonDir; uniform float uFogNear; uniform float uReveal; uniform float uOpenT;',
    'float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }',
    'float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }',
    // Warm light from the lamps and the visitor's lantern at a point.
    'vec3 lampLight(vec3 p){ vec3 s=vec3(0.); for(int i=0;i<10;i++){ vec3 d=uLamps[i]-p; float q=dot(d,d); s+=vec3(1.,.7,.36)*(420./(q+90.)); }',
    '  vec2 dl=p.xz-uLantern.xy; s+=vec3(1.,.78,.45)*uLantern.z*(700./(dot(dl,dl)+260.)); return s; }',
    'vec3 fogged(vec3 c, vec3 p){ float d=max(0.,length(p-uCam)-uFogNear); return mix(c,uFog,1.-exp(-d*d*0.0000012))*uReveal; }'
  ].join('\n');

  var SKY_VS = '#version 300 es\nlayout(location=0) in vec2 aP; out vec2 vN; void main(){ vN=aP; gl_Position=vec4(aP,0.9999,1.); }';
  var SKY_FS = '#version 300 es\n' + COMMON + [
    'uniform mat4 uInvVP; uniform float uPhase; in vec2 vN; out vec4 o;',
    'void main(){',
    '  vec4 w=uInvVP*vec4(vN,1.,1.); vec3 d=normalize(w.xyz/w.w-uCam);',
    '  float h=d.y; vec3 col=mix(vec3(.055,.07,.13),vec3(.006,.01,.03),smoothstep(-.02,.55,h));',
    '  col+=vec3(.05,.045,.07)*exp(-abs(h)*14.);',
    '  if(h>0.){',
    '    float a=uTime*.004; vec3 r=vec3(d.x*cos(a)-d.z*sin(a),d.y,d.x*sin(a)+d.z*cos(a));',
    '    vec2 uv=r.xz/(r.y+.35)*70.; vec2 id=floor(uv), f=fract(uv)-.5; float hs=hash(id);',
    '    if(hs>.72){ vec2 off=vec2(hash(id+3.1),hash(id+7.7))-.5; float dd=length(f-off*.7); float b=pow(hash(id+1.3),3.)*1.4+.15;',
    '      float tw=.75+.25*sin(uTime*(1.+hs*3.)+hs*40.); col+=vec3(.8,.85,1.)*b*tw*smoothstep(.09,0.,dd)*smoothstep(0.,.25,h); }',
    '    vec3 band=normalize(vec3(.6,.25,-.75)); float mw=exp(-pow(dot(r,band)*3.2,2.))*smoothstep(0.,.4,h); col+=vec3(.05,.05,.08)*mw*(.6+.8*noise(uv*.05));',
    '  }',
    // The moon, lit as it is tonight.
    '  vec3 md=uMoonDir, rt=normalize(cross(md,vec3(0.,1.,0.))), up=cross(rt,md); float R=.05;',
    '  vec2 l=vec2(dot(d,rt),dot(d,up))/R; float rr=length(l); float facing=step(0.,dot(d,md));',
    '  float ang=6.2832*uPhase; vec3 L=vec3(sin(ang),0.,-cos(ang)); float illum=.5-.5*cos(ang);',
    '  if(rr<1.&&facing>0.){ vec3 n=vec3(l,sqrt(1.-rr*rr)); float lit=smoothstep(-.03,.06,dot(n,L));',
    '    float mare=.82+.18*noise(l*3.+4.)-.08*smoothstep(.3,.6,noise(l*1.6+9.));',
    '    vec3 mc=vec3(1.,.96,.86)*(.05+2.1*lit*mare); col=mix(col,mc,smoothstep(1.,.96,rr)); }',
    '  else if(facing>0.){ col+=vec3(.55,.6,.75)*illum*(.35*exp(-(rr-1.)*1.2)+.12*exp(-(rr-1.)*.25)); }',
    '  o=vec4(col*uReveal,1.);',
    '}'].join('\n');

  var GROUND_VS = '#version 300 es\nlayout(location=0) in vec2 aP; uniform mat4 uVP; out vec3 vW; void main(){ vW=vec3(aP.x,0.,aP.y); gl_Position=uVP*vec4(vW,1.); }';
  var GROUND_FS = '#version 300 es\n' + COMMON + [
    'uniform sampler2D uMap; in vec3 vW; out vec4 o;',
    'void main(){',
    '  vec2 p=vW.xz; vec3 col; float water=0.;',
    '  vec2 uv=p/vec2(390.,492.); bool inG=all(greaterThan(uv,vec2(0.)))&&all(lessThan(uv,vec2(1.)));',
    '  vec4 m=inG?texture(uMap,uv):vec4(0.);',
    '  float n=noise(p*.9), n2=noise(p*.17);',
    '  vec2 tile=abs(fract(p/6.)-.5); float joint=smoothstep(.47,.5,max(tile.x,tile.y));',
    '  vec3 pave=vec3(.095,.11,.18)*(.85+.25*n2)-joint*.025;',
    '  vec3 meadow=vec3(.03,.05,.065)*(.7+.6*n)+vec3(.0,.01,.0)*n2;',
    '  bool gatePath=p.x>172.&&p.x<218.&&p.y>476.;',
    '  col=inG?pave:(gatePath?pave:meadow);',
    '  if(gatePath&&abs(p.x-195.)<3.){ m.g=1.; }',
    '  vec3 soil=vec3(.055,.05,.07)*(.75+.5*n)+.02*hash(floor(p*3.));',
    '  col=mix(col,soil,m.r); col=mix(col,vec3(.17,.19,.29)*(.9+.2*n),m.b*(1.-m.r));',
    '  if(m.g>.5){',
    '    vec2 q=p*.35+vec2(uTime*.25,uTime*.11); float rip=noise(q)*noise(q*2.3+3.);',
    '    vec3 V=normalize(uCam-vW); vec3 Rf=reflect(-V,vec3(0.,1.,0.)); float sp=pow(max(dot(Rf,uMoonDir),0.),180.);',
    '    col=vec3(.02,.04,.085)+vec3(.12,.14,.2)*rip*rip+vec3(1.,.95,.85)*sp*2.5; water=1.;',
    '  }',
    '  vec3 lit=col*(vec3(.85,.95,1.3)+lampLight(vW+vec3(0.,1.,0.))*(water>.5?1.8:1.2));',
    '  o=vec4(fogged(lit,vW),1.);',
    '}'].join('\n');

  // Walls and posts: instanced boxes.
  var BOX_VS = '#version 300 es\nlayout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec3 aC; layout(location=3) in vec3 aS;' +
    'uniform mat4 uVP; out vec3 vW; out vec3 vN; out float vTop; void main(){ vW=aC+aP*aS; vN=aN; vTop=aP.y+.5; gl_Position=uVP*vec4(vW,1.); }';
  var BOX_FS = '#version 300 es\n' + COMMON + [
    'in vec3 vW; in vec3 vN; in float vTop; out vec4 o;',
    'void main(){',
    '  float n=noise(vW.xz*.5+vW.y*.3); vec3 base=vec3(.15,.17,.27)*(.85+.25*n);',
    '  vec2 c=abs(fract(vec2(vW.x+vW.z,vW.y)/vec2(9.,4.5)+vec2(step(.5,fract(vW.y/9.))*.5,0.))-.5); base-=smoothstep(.46,.5,max(c.x,c.y))*.03;',
    '  float moon=max(dot(vN,uMoonDir),0.)*.5+.45; if(vN.y>.5) base*=1.35;',
    '  vec3 col=base*(vec3(.85,.95,1.3)*moon+lampLight(vW+vN*2.)*1.2);',
    '  col*=.75+.25*vTop;',
    '  o=vec4(fogged(col,vW),1.);',
    '}'].join('\n');

  // A plant for every ayah, standing up and facing the camera. Kinds: 0 flower, 1 shrub, 2 tree, 3 cypress.
  var PLANT_VS = '#version 300 es\n' + COMMON + [
    'layout(location=0) in vec2 aQ; layout(location=1) in vec4 aA; layout(location=2) in vec4 aB;',
    'uniform mat4 uVP; out vec2 vQ; out float vKind; out float vSeed; out float vLight; out vec3 vLamp; out vec3 vW; out float vG;',
    'void main(){',
    '  float id=float(gl_InstanceID); float ap=id<6236.?clamp((uOpenT-(4.6+id/6236.*2.8))/.45,0.,1.):clamp((uOpenT-5.)/2.,0.,1.);',
    '  if(ap<=0.){ gl_Position=vec4(2.,2.,2.,1.); return; }',
    '  float kind=aB.x, g=aB.y*aB.w*ap, pr=aA.z*1.35*(kind>2.5?1.:.25+.75*ap); float s=.3+.7*g;',
    '  float h, wr;',
    '  if(kind>2.5){ h=pr; wr=.2; } else if(kind>1.5){ h=pr*3.*s; wr=.42; } else if(kind>.5){ h=pr*2.3*s; wr=.5; } else { h=pr*3.*s; wr=.3; }',
    '  vec3 base=vec3(aA.x,0.,aA.y); vec3 tc=uCam-base; vec3 rt=normalize(vec3(tc.z,0.,-tc.x));',
    '  float sway=(kind>2.5?.015:.06)*h*aQ.y*aQ.y*sin(uTime*1.2+aA.w*6.283)+(kind>2.5?0.:.03*h*aQ.y*sin(uTime*2.7+aA.w*20.));',
    '  vec3 p=base+rt*(aQ.x*h*wr+sway)+vec3(0.,aQ.y*h,0.);',
    '  vQ=vec2(aQ.x*wr,aQ.y); vKind=kind; vSeed=aA.w; vLight=aB.z*aB.w; vG=g; vW=p;',
    '  vLamp=lampLight(base+vec3(0.,h*.6,0.));',
    '  gl_Position=uVP*vec4(p,1.);',
    '}'].join('\n');
  var PLANT_FS = '#version 300 es\n' + COMMON + [
    'in vec2 vQ; in float vKind; in float vSeed; in float vLight; in vec3 vLamp; in vec3 vW; in float vG; out vec4 o;',
    'float dots(vec2 q, float sc, float th){ vec2 g=q*sc+vSeed*13.; vec2 id=floor(g), f=fract(g)-.5; vec2 o2=(vec2(hash(id+2.),hash(id+5.))-.5)*.4; return step(th,hash(id))*smoothstep(.24,.16,length(f-o2)); }',
    'float lump(vec2 d, float r, float k, float a){ float t=atan(d.y,d.x); return length(d)-r*(1.+a*sin(t*k+vSeed*31.)+a*.6*sin(t*(k+3.)+vSeed*17.)); }',
    'void main(){',
    '  vec2 q=vQ; float inside=-1.; vec3 leaf, col; float crownY=.6, glowAt=0.;',
    '  vec3 L1=vec3(.12,.25,.23), L2=vec3(.16,.31,.27), L3=vec3(.2,.34,.28); float pick=fract(vSeed*7.13);',
    '  leaf=pick<.33?L1:pick<.66?L2:L3; vec3 gold=vec3(1.,.8,.42);',
    '  if(vKind>2.5){',
    '    float wdt=.2*pow(sin(3.1416*pow(clamp(q.y,0.,1.),.85)),.9)*(1.-.1*sin(q.y*40.+vSeed*9.));',
    '    if(abs(q.x)>wdt) discard; col=vec3(.03,.06,.07)+vec3(.05,.07,.1)*smoothstep(-wdt,wdt,q.x)*q.y; col*=.8+.4*noise(q*vec2(30.,60.)+vSeed*10.);',
    '    col+=vLamp*.04; o=vec4(fogged(col,vW),1.); return;',
    '  }',
    '  if(vKind>1.5){',
    '    vec2 d=q-vec2(0.,.64); float c=lump(d,.33,7.,.07);',
    '    float trunk=step(abs(q.x),.035*(1.2-q.y))*step(q.y,.55);',
    '    if(c>0.&&trunk<.5) discard;',
    '    col=c<=0.?leaf*(.5+.75*smoothstep(-.3,.32,d.y+d.x*.3))*(.62+.55*noise(q*18.+vSeed*5.)):vec3(.1,.07,.06);',
    '    glowAt=c<=0.?smoothstep(-.05,0.,c)*smoothstep(-.1,.2,d.y):0.;',
    '    if(c<=0.){ float bl=dots(q,15.,.82); col=mix(col,gold*.85,bl*smoothstep(.5,1.,vG)); }',
    '  } else if(vKind>.5){',
    '    vec2 d=q-vec2(0.,.42); d.x*=.85; float c=lump(d,.4,6.,.09); if(c>0.) discard;',
    '    col=leaf*(.5+.75*smoothstep(-.4,.45,d.y))*(.62+.55*noise(q*16.+vSeed*7.))*(.8+.2*noise(q*40.+vSeed));',
    '    float bl=dots(q,13.,.78); col=mix(col,vec3(.95,.78,.5),bl*smoothstep(.45,1.,vG));',
    '    glowAt=smoothstep(-.05,0.,c)*smoothstep(-.1,.2,d.y);',
    '  } else {',
    '    vec2 d=q-vec2(0.,.78); float t=atan(d.y,d.x); float pr=.15*(.62+.38*abs(cos(t*2.5+vSeed*6.)));',
    '    float bloom=length(d)-pr; float stem=step(abs(q.x-.012*sin(q.y*6.)),.022)*step(q.y,.78);',
    '    vec2 lf=q-vec2(sign(q.x)*.07,.35); float leafS=length(lf*vec2(1.,2.4))-.075;',
    '    if(bloom>0.&&stem<.5&&leafS>0.) discard;',
    '    vec3 petal=mix(vec3(.93,.74,.42),vec3(1.,.9,.7),fract(vSeed*3.7));',
    '    col=bloom<=0.?petal*(.6+.5*smoothstep(.15,0.,length(d))):leaf*.9;',
    '    col=mix(leaf*.9,col,smoothstep(.2,.55,vG)*step(bloom,0.)+(1.-step(bloom,0.)));',
    '    glowAt=bloom<=0.?1.:0.;',
    '  }',
    '  vec3 lit=col*(vec3(.62,.72,1.)*(.5+.5*q.y)+min(vLamp,vec3(1.4))*.75);',
    '  float lt=vLight*(.85+.15*sin(uTime*2.+vSeed*50.));',
    '  lit+=gold*lt*(.12+1.5*glowAt)*vec3(1.,.82,.5);',
    '  o=vec4(fogged(lit,vW),1.);',
    '}'].join('\n');

  // Lamps and fireflies: points of light.
  var POINT_VS = '#version 300 es\n' + COMMON + [
    'layout(location=0) in vec4 aP; uniform mat4 uVP; uniform float uPx; out float vB; out float vK;',
    'void main(){',
    '  vec3 p=aP.xyz; float k=aP.w; vK=k;',
    '  if(k>.5){ float ph=hash(p.xz)*6.283, t=uTime;',
    '    p+=vec3(sin(t*.31+ph)*9.+sin(t*.73+ph*2.)*3.,2.5+sin(t*.5+ph)*2.,cos(t*.27+ph)*9.);',
    '    vB=pow(max(0.,sin(t*(.6+hash(p.zx))+ph*3.)),6.); }',
    '  else vB=1.;',
    '  vec4 c=uVP*vec4(p,1.); gl_Position=c; gl_PointSize=(k>.5?2.4:24.)*uPx/c.w;',
    '}'].join('\n');
  var POINT_FS = '#version 300 es\nprecision highp float; uniform float uReveal; in float vB; in float vK; out vec4 o; void main(){ vec2 d=gl_PointCoord-.5; float r=length(d); float a=vK>.5?exp(-r*r*16.):exp(-r*r*60.)*3.+exp(-r*r*9.)*.35; o=vec4(vec3(1.,.8,.45)*a*vB*(vK>.5?2.4:1.)*uReveal,1.); }';

  // The opening: one light, then a seed for every ayah, each flying to its place in muṣḥaf order.
  var SEED_VS = '#version 300 es\n' + COMMON + [
    'layout(location=1) in vec4 aA; uniform mat4 uVP; uniform float uPx; uniform int uMode; uniform vec3 uL; out float vB;',
    'void main(){',
    '  if(uMode==1){ vec4 c=uVP*vec4(uL,1.); gl_Position=c; float f=smoothstep(1.,2.2,uOpenT)*(1.-smoothstep(4.,6.4,uOpenT));',
    '    gl_PointSize=(30.+3.*sin(uOpenT*3.))*uPx/c.w*(.5+.5*f); vB=f*2.6; return; }',
    '  float id=float(gl_InstanceID); float k=(uOpenT-(3.6+id/6236.*2.8+hash(vec2(id,1.7))*.15));',
    '  if(k<0.||k>1.5){ gl_Position=vec4(2.,2.,2.,1.); gl_PointSize=0.; vB=0.; return; }',
    '  float e=clamp(k,0.,1.), ee=e*e*(3.-2.*e); vec3 end=vec3(aA.x,.6,aA.y);',
    '  vec3 p=mix(uL,end,ee)+vec3(0.,sin(3.1416*e)*(30.+hash(vec2(id,4.1))*40.),0.);',
    '  vec4 c=uVP*vec4(p,1.); gl_Position=c; gl_PointSize=max(1.6,3.4*uPx/c.w); vB=k<1.?1.6:1.6*(1.-(k-1.)*2.);',
    '}'].join('\n');
  var SEED_FS = '#version 300 es\nprecision highp float; in float vB; out vec4 o; void main(){ vec2 d=gl_PointCoord-.5; float r2=dot(d,d); o=vec4(vec3(1.,.82,.48)*(exp(-r2*18.)+exp(-r2*90.)*1.5)*vB,1.); }';

  // Post: bright pass, blur, composite.
  var FS_VS = '#version 300 es\nlayout(location=0) in vec2 aP; out vec2 vU; void main(){ vU=aP*.5+.5; gl_Position=vec4(aP,0.,1.); }';
  var BRIGHT_FS = '#version 300 es\nprecision highp float; uniform sampler2D uT; in vec2 vU; out vec4 o; void main(){ vec3 c=texture(uT,vU).rgb; float l=max(c.r,max(c.g,c.b)); o=vec4(c*smoothstep(.55,1.4,l),1.); }';
  var BLUR_FS = '#version 300 es\nprecision highp float; uniform sampler2D uT; uniform vec2 uD; in vec2 vU; out vec4 o;' +
    'void main(){ vec3 c=texture(uT,vU).rgb*.227; c+=(texture(uT,vU+uD*1.385).rgb+texture(uT,vU-uD*1.385).rgb)*.316; c+=(texture(uT,vU+uD*3.23).rgb+texture(uT,vU-uD*3.23).rgb)*.07; o=vec4(c,1.); }';
  var COMP_FS = '#version 300 es\nprecision highp float; uniform sampler2D uS; uniform sampler2D uB1; uniform sampler2D uB2; uniform float uTime; in vec2 vU; out vec4 o;' +
    'float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }' +
    'void main(){ vec3 c=texture(uS,vU).rgb+texture(uB1,vU).rgb*.55+texture(uB2,vU).rgb*.65;' +
    ' c=1.-exp(-c*1.35); vec2 v=vU-.5; c*=1.-dot(v,v)*.85; c+=(h(vU*1000.+fract(uTime))-.5)*.012; o=vec4(c,1.); }';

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
    point: program(POINT_VS, POINT_FS), seed: program(SEED_VS, SEED_FS), bright: program(FS_VS, BRIGHT_FS), blur: program(FS_VS, BLUR_FS), comp: program(FS_VS, COMP_FS)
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

  // Plants: one instance per ayah, plus cypresses outside the walls.
  var ORDER = []; for (var on = 1; on <= 114; on++) ORDER.push(on);
  var BEDS = C.computeBeds(ORDER), POS = C.computePlants(BEDS), TOTAL = C.TOTAL;
  var CYP = [];
  for (var cx = -14; cx <= 404; cx += 20) CYP.push([cx, -16 - (cx % 3), 44 + (cx * 7 % 13)]);
  for (var cz = 20; cz <= 470; cz += 22) { CYP.push([-18, cz, 40 + (cz * 5 % 11)]); CYP.push([408, cz + 9, 40 + (cz * 3 % 13)]); }
  for (var gz = 506; gz <= 760; gz += 26) { CYP.push([150, gz, 42]); CYP.push([240, gz + 8, 42]); }
  var NP = TOTAL + CYP.length;
  var instA = new Float32Array(NP * 4), instB = new Float32Array(NP * 4);
  for (var i = 0; i < TOTAL; i++) { instA.set([POS[i * 3], POS[i * 3 + 1], POS[i * 3 + 2], (C.SEED[i] % 997) / 997], i * 4); instB.set([C.KIND[i], 0.1, 0, 1], i * 4); }
  CYP.forEach(function (c, k) { var j = TOTAL + k; instA.set([c[0], c[1], c[2], (k * 0.618) % 1], j * 4); instB.set([3, 1, 0, 1], j * 4); });
  var bufB = buffer(instB, gl.DYNAMIC_DRAW);
  var bufA = buffer(instA);
  var plantVao = vao(function () { attr(0, buffer(new Float32Array([-1, 0, 1, 0, -1, 1, 1, 1])), 2); attr(1, bufA, 4, 0, 0, 1); attr(2, bufB, 4, 0, 0, 1); });
  var seedVao = vao(function () { attr(1, bufA, 4, 0, 0, 1); }), emptyVao = vao(function () {});

  // Lamps and fireflies.
  var pts = []; LAMPS.forEach(function (l) { pts.push(l[0], l[1], l[2], 0); });
  var R = C.rng(77); for (var f = 0; f < 160; f++) pts.push(20 + R() * 350, 0, 30 + R() * 430, 1);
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
    for (var i = 0; i < TOTAL; i++) { instB[i * 4 + 1] = growth[i]; instB[i * 4 + 2] = light[i]; }
    gl.bindBuffer(gl.ARRAY_BUFFER, bufB); gl.bufferSubData(gl.ARRAY_BUFFER, 0, instB);
  })();

  // ---------- Render targets ----------
  var W = 1, H = 1, DPR = 1, rt = null;
  function tex(w, h, hdr) {
    var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, hdr ? gl.RGBA16F : gl.RGBA8, w, h, 0, gl.RGBA, hdr ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }
  function target(w, h, depth) {
    var t = tex(w, h, HALF), fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    if (depth) { var d = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d); }
    return { fb: fb, t: t, w: w, h: h };
  }
  function resize() {
    var css = cv.getBoundingClientRect(); W = Math.max(1, css.width); H = Math.max(1, css.height);
    DPR = Math.min(window.devicePixelRatio || 1, 2); if (W * H * DPR * DPR > 2.6e6) DPR = Math.sqrt(2.6e6 / (W * H));
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    var w = cv.width, h = cv.height;
    rt = { scene: target(w, h, true), a2: target(w >> 1, h >> 1), a4: target(w >> 2, h >> 2), b4: target(w >> 2, h >> 2), a8: target(w >> 3, h >> 3), b8: target(w >> 3, h >> 3) };
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  // ---------- Camera: one rail of stops ----------
  // From low to high: ground (eye level by one bed), bed, quarter, the whole garden, the sky. The gate is the
  // ground stop at the entrance. Every gesture ends on a stop, and every stop is one gesture from the next.
  var cam = { tx: 195, ty: 0, tz: 250, dist: 520, pitch: 0.7, yaw: 0 }, goal = { tx: 195, ty: 0, tz: 250, dist: 520, pitch: 0.7, yaw: 0 };
  var lv = { k: 'whole' }, free = false, glide = 3.2, onStop = function () {};
  var VP, INVVP, EYE, KEYS = ['tx', 'ty', 'tz', 'dist', 'pitch', 'yaw'];
  function mul4(m, v) { var o = [0, 0, 0, 0]; for (var r = 0; r < 4; r++) for (var k = 0; k < 4; k++) o[r] += m[k * 4 + r] * v[k]; return o; }
  function mats(c) {
    var cp = Math.cos(c.pitch), sp = Math.sin(c.pitch);
    var eye = [c.tx + Math.sin(c.yaw) * cp * c.dist, c.ty + sp * c.dist, c.tz + Math.cos(c.yaw) * cp * c.dist];
    return { vp: mul(persp(0.62, W / H, 2, 4000), lookAt(eye, [c.tx, c.ty, c.tz], [0, 1, 0])), eye: eye };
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
    if (l.k === 'whole') return fitRect(0, 0, 390, 490, narrow() ? 1.0 : 0.7, [-0.94, -0.92, 0.94, 0.74], 0);
    if (l.k === 'sky') return { tx: 195, ty: 246, tz: -193, dist: 1200, pitch: -0.105, yaw: 0 };
    if (l.k === 'quarter') { var r = C.QUADS[l.q]; return fitRect(r[0] - 4, r[1] - 4, r[0] + r[2] + 4, r[1] + r[3] + 4, narrow() ? 0.95 : 0.8, [-0.94, -0.8, 0.94, 0.8], 0); }
    if (l.k === 'bed') { b = BEDS[l.n]; var c = fitRect(b.x - 3, b.y - 3, b.x + b.w + 3, b.y + b.h + 3, 0.6, [-0.7, -0.5, 0.7, 0.55], 10); c.dist = Math.max(c.dist, 55); return c; }
    if (l.k === 'ground') { b = BEDS[l.n]; return { tx: b.x + b.w / 2, ty: 5, tz: b.y + b.h * 0.3, dist: Math.max(36, b.h * 0.95 + b.w * 0.3), pitch: 0.17, yaw: 0 }; }
    return { tx: 195, ty: 9, tz: 300, dist: 195, pitch: 0.06, yaw: 0 }; // gate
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
  var MOON = norm([-0.24, 0.4, -1]);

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
    if (reduced.matches) {
      open.t = 1e4; open.reveal = Math.min(1, Math.max(0, (t - 0.3) / 1.2));
      if (lineEl) lineEl.classList.toggle('on', t > 0.3 && t < 3.2);
      if (t > 3.4) endOpening(false);
      return;
    }
    open.t = t;
    var r = Math.min(1, Math.max(0, (t - 3.9) / 3.4)); open.reveal = r * r * (3 - 2 * r);
    if (lineEl) lineEl.classList.toggle('on', t > 2.2 && t < 6.8);
    if (t > 8.2 && !open.walked) { open.walked = true; glide = 0.75; go({ k: 'gate' }); }
    if (t > 12.5) endOpening(false);
  }

  // ---------- Frame ----------
  var lantern = { x: -999, z: -999, s: 0, on: false }, t0 = performance.now(), raf = 0, last = t0, frames = [];
  function setCommon(pr, t) {
    var u = pr.u; gl.useProgram(pr.p);
    if (u.uTime) gl.uniform1f(u.uTime, t); if (u.uCam) gl.uniform3fv(u.uCam, EYE); if (u.uFog) gl.uniform3f(u.uFog, 0.05, 0.065, 0.12);
    if (u.uLamps) gl.uniform3fv(u.uLamps, lampFlat); if (u.uLantern) gl.uniform3f(u.uLantern, lantern.x, lantern.z, lantern.s);
    if (u.uMoonDir) gl.uniform3fv(u.uMoonDir, MOON); if (u.uFogNear) gl.uniform1f(u.uFogNear, cam.dist * 0.85); if (u.uReveal) gl.uniform1f(u.uReveal, open.reveal); if (u.uOpenT) gl.uniform1f(u.uOpenT, open.t); if (u.uVP) gl.uniformMatrix4fv(u.uVP, false, VP);
  }
  function pass(pr, src, dst, extra) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, dst ? dst.fb : null); gl.viewport(0, 0, dst ? dst.w : cv.width, dst ? dst.h : cv.height);
    gl.useProgram(pr.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, src.t); gl.uniform1i(pr.u.uT, 0);
    if (extra) extra(pr.u); gl.bindVertexArray(triVao); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function render(now) {
    var t = reduced.matches ? 0 : (now - t0) / 1000;
    var s = rt.scene; gl.bindFramebuffer(gl.FRAMEBUFFER, s.fb); gl.viewport(0, 0, s.w, s.h);
    gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.depthMask(false);
    setCommon(P.sky, t); gl.uniformMatrix4fv(P.sky.u.uInvVP, false, INVVP); gl.uniform1f(P.sky.u.uPhase, PHASE);
    gl.bindVertexArray(triVao); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT);
    setCommon(P.ground, t); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, mapTex); gl.uniform1i(P.ground.u.uMap, 0);
    gl.bindVertexArray(groundVao); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    setCommon(P.box, t); gl.bindVertexArray(boxVao); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, boxes.length);
    setCommon(P.plant, t); gl.bindVertexArray(plantVao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, NP);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false);
    setCommon(P.point, t); gl.uniform1f(P.point.u.uPx, s.h * 0.9); gl.bindVertexArray(pointVao); gl.drawArrays(gl.POINTS, 0, NPTS);
    if (open.t < 8.5) {
      setCommon(P.seed, t); gl.uniform1f(P.seed.u.uPx, s.h * 0.9); gl.uniform3f(P.seed.u.uL, 195, 95, 245);
      gl.uniform1i(P.seed.u.uMode, 1); gl.bindVertexArray(emptyVao); gl.drawArrays(gl.POINTS, 0, 1);
      gl.uniform1i(P.seed.u.uMode, 0); gl.bindVertexArray(seedVao); gl.drawArraysInstanced(gl.POINTS, 0, 1, TOTAL);
    }
    gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
    pass(P.bright, s, rt.a2);
    pass(P.blur, rt.a2, rt.a4, function (u) { gl.uniform2f(u.uD, 2 / rt.a2.w, 0); });
    pass(P.blur, rt.a4, rt.b4, function (u) { gl.uniform2f(u.uD, 0, 1 / rt.a4.h); });
    pass(P.blur, rt.b4, rt.a8, function (u) { gl.uniform2f(u.uD, 2 / rt.b4.w, 0); });
    pass(P.blur, rt.a8, rt.b8, function (u) { gl.uniform2f(u.uD, 0, 1 / rt.a8.h); });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(P.comp.p);
    [s, rt.b4, rt.b8].forEach(function (x, i) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x.t); });
    gl.uniform1i(P.comp.u.uS, 0); gl.uniform1i(P.comp.u.uB1, 1); gl.uniform1i(P.comp.u.uB2, 2); gl.uniform1f(P.comp.u.uTime, t);
    gl.bindVertexArray(triVao); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function frame(now) {
    raf = 0;
    var dt = Math.min(0.1, (now - last) / 1000); last = now;
    var rdt = Math.min(1, (now - (frame.prev || now)) / 1000); frame.prev = now;
    var k = reduced.matches || free ? 1 : 1 - Math.exp(-rdt * glide);
    ['tx', 'ty', 'tz', 'pitch', 'yaw'].forEach(function (p) { cam[p] += (goal[p] - cam[p]) * k; });
    cam.dist = Math.exp(Math.log(cam.dist) + (Math.log(goal.dist) - Math.log(cam.dist)) * k);
    tickOpening(now);
    lantern.s += ((lantern.on ? 1 : 0) - lantern.s) * (1 - Math.exp(-dt * 5));
    matrices(); render(now);
    if (debug) { frames.push(dt); if (frames.length > 60) frames.shift(); }
    raf = requestAnimationFrame(frame);
  }

  // ---------- Gestures ----------
  // Wheel: one notch, one stop. Pinch: free, then settles by height. Drag: moves across (beds and quarters settle
  // on the nearest), a small sway at the whole garden, a swipe to the next bed at eye level. Tap: one stop closer
  // at that place; outside the walls, one stop back. Keys: arrows move across, Enter or + goes closer, Escape or - back.
  var ptrs = {}, drag = null, pinch = null, hist = [];
  function freeMode() { if (!free) { free = true; KEYS.forEach(function (k) { goal[k] = cam[k]; }); } }
  function clampFree() { goal.tx = Math.max(-40, Math.min(430, goal.tx)); goal.tz = Math.max(-40, Math.min(560, goal.tz)); goal.dist = Math.max(25, Math.min(2200, goal.dist)); }
  cv.addEventListener('pointerdown', function (e) {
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
    var k = e.key;
    if (open.on && k !== 'Tab' && k !== 'Shift') { endOpening(true); e.preventDefault(); return; }
    if (k === 'ArrowLeft') move(-1, 0); else if (k === 'ArrowRight') move(1, 0); else if (k === 'ArrowUp') move(0, -1); else if (k === 'ArrowDown') move(0, 1);
    else if (k === 'Enter' || k === '+' || k === '=') stepIn(null); else if (k === 'Escape' || k === '-' || k === 'Backspace') stepOut(); else if (k === 'Home') go({ k: 'whole' });
    else return;
    e.preventDefault();
  });
  var back = document.getElementById('glback');
  if (back) back.addEventListener('click', function () { go({ k: 'whole' }); cv.focus({ preventScroll: true }); });
  var live = document.getElementById('gllive');
  onStop = function (l) {
    if (back) back.hidden = l.k === 'whole';
    if (live) live.textContent = l.k === 'whole' ? 'The whole garden.' : l.k === 'sky' ? 'Above the garden.' : l.k === 'gate' ? 'At the gate.' :
      l.k === 'quarter' ? ['North-west', 'North-east', 'South-west', 'South-east'][l.q] + ' quarter.' : C.NAMES[l.n - 1] + (l.k === 'ground' ? ', close up.' : '.');
  };

  window.addEventListener('resize', function () { resize(); if (!free) go(lv, true); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } });
  resize(); go({ k: 'whole' }, true);
  if (!reduced.matches) { cam.dist *= 1.18; cam.ty = 30; glide = 0.32; }
  if (debug) {
    // Measures GPU time per frame by rendering n frames and waiting for each to finish.
    window.__gardenBench = function (n) { n = n || 30; matrices(); var a = performance.now(); var px = new Uint8Array(4); for (var i = 0; i < n; i++) { render(a + i * 16); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); } return +((performance.now() - a) / n).toFixed(2); };
    window.__gardenCam = function (o) { free = true; for (var k in o) { goal[k] = o[k]; cam[k] = o[k]; } };
    window.__gardenGo = function (l, now) { endOpening(false); go(l, now); return stopView(l); };
    window.__gardenFreeze = function (t) { open.frozen = t; if (t !== null && t < 8.2) { open.walked = false; go({ k: 'whole' }, true); glide = 0.32; } };
    window.__gardenLv = function () { return JSON.stringify(lv) + ' ' + JSON.stringify(cam, function (k, v) { return typeof v === 'number' ? +v.toFixed(2) : v; }); };
    window.__gardenInfo = function () { return { w: cv.width, h: cv.height, dpr: DPR, half: HALF, phase: +PHASE.toFixed(3), plants: NP }; };
  }
  raf = requestAnimationFrame(frame);
})();
