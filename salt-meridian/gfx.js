// Salt Meridian: materials, procedural textures and mesh building. Everything is generated here; no image files.
const uni = { fogT: { value: null }, wearT: { value: null }, fogC: { value: new THREE.Color(0x020202) }, mapN: { value: 72 }, detT: { value: null }, gndT: { value: null }, grdT: { value: null }, grrT: { value: null }, splT: { value: null }, wetT: { value: null }, dust: { value: new THREE.Color(0xd2b5ac) }, time: { value: 0 }, pat: { value: 0 }, gloss: { value: 0 }, scarT: { value: null }, scarN: { value: 0 },
  c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() }, k0: { value: new THREE.Color() }, k1: { value: new THREE.Color() }, k2: { value: new THREE.Color() }, k3: { value: new THREE.Color() }, wetC: { value: new THREE.Color() }, crack: { value: 1 }, sunD: { value: new THREE.Vector3(0, 1, 0) }, sunC: { value: new THREE.Color() } };
const lin = h => new THREE.Color(h).convertSRGBToLinear();

// ---------- tiling noise and textures ----------
function noiseGrid(n) { const g = new Float32Array(n * n); for (let i = 0; i < g.length; i++) g[i] = Math.random(); return (x, y) => { x = (x % n + n) % n; y = (y % n + n) % n; const a = x | 0, b = y | 0, u = x - a, v = y - b, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v), A = (a + 1) % n, B = (b + 1) % n; return (g[b * n + a] * (1 - s) + g[b * n + A] * s) * (1 - t) + (g[B * n + a] * (1 - s) + g[B * n + A] * s) * t; }; }
function fbm(n, oct) { const L = []; for (let i = 0; i < oct; i++) L.push(noiseGrid(n << i)); return (u, v) => { let s = 0, a = .5, w = 0; L.forEach((f, i) => { s += a * f(u * (n << i), v * (n << i)); w += a; a *= .55; }); return s / w; }; }
function voronoi(g) { const P = Array.from({ length: g * g }, () => [Math.random(), Math.random(), Math.random()]); return (u, v) => { u *= g; v *= g; let a = 9, b = 9, id = 0; const U = Math.floor(u), W = Math.floor(v); for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const o = P[((W + q) % g + g) % g * g + ((U + p) % g + g) % g], d = Math.hypot(U + p + o[0] - u, W + q + o[1] - v); if (d < a) { b = a; a = d; id = o[2]; } else if (d < b) b = d; } return [a, b - a, id]; }; }
const sst = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
function dataTex(n, f, mip = true) { const d = new Uint8Array(n * n * 4); for (let j = 0, k = 0; j < n; j++) for (let i = 0; i < n; i++, k += 4) { const c = f(i / n, j / n, i, j); for (let q = 0; q < 4; q++) d[k + q] = Math.max(0, Math.min(255, (c[q] ?? 1) * 255)); } const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.generateMipmaps = mip; t.anisotropy = 8; t.needsUpdate = true; return t; }
function makeTextures() {
  // vehicles and buildings: r panel seams and rivets, g broad grime, b fine grain, a scratches
  const gr = fbm(4, 5), fi = fbm(32, 2), sc = noiseGrid(256), cuts = []; for (let i = 0; i < 46; i++) { const w = .1 + Math.random() * .22, h = .08 + Math.random() * .2; cuts.push([Math.random(), Math.random(), w, h]); }
  uni.detT.value = dataTex(512, (u, v) => { let s = 0; for (const [x, y, w, h] of cuts.slice(0, 26)) { const a = (u - x + 1) % 1, b = (v - y + 1) % 1; if (a < w && b < h) { const e = Math.min(a, w - a, b, h - b); s = e < .005 ? 1 : 0; const rx = Math.min(a, w - a), ry = Math.min(b, h - b); if (Math.hypot(rx - .018, ry - .018) < .006) s = .8; } } return [s, gr(u, v), fi(u, v), sst(.8, .95, sc(u * 256, v * 22))]; });
  // ground: r cracked crust, g sand and gravel, b rock face, a soft macro noise
  const v1 = voronoi(9), v2 = voronoi(38), v3 = voronoi(13), a = fbm(4, 6), b = fbm(12, 5), c = fbm(3, 5), w = fbm(6, 3), rip = fbm(5, 3);
  const n = 768, F = [0, 1, 2, 3].map(() => new Float32Array(n * n));
  for (let j = 0, k = 0; j < n; j++) for (let i = 0; i < n; i++, k++) { const u = i / n, v = j / n, wx = (w(u, v) - .5) * .07, wy = (w(v, u) - .5) * .07, p = v1(u + wx, v + wy), q = v2(u, v), e = p[1], bb = b(u, v);
    F[0][k] = .5 - .24 * (1 - sst(.0, .035, e)) + .16 * sst(.03, .1, e) * (1 - sst(.1, .3, e)) + (p[2] - .5) * .12 + (bb - .5) * .3; // plates with curled edges
    F[1][k] = .48 + (a(u, v) - .5) * .62 + Math.sin((v * 40 + rip(u, v) * 11) * 6.283) * .022 * sst(.4, .6, c(v, u)) + (q[2] > .8 ? .24 * (1 - sst(.08, .17, q[0])) : 0);
    const r1 = v3(u + wx, v + wy); F[2][k] = .4 + (bb - .5) * .95 + sst(0, .14, r1[1]) * .2 - .08 + (r1[2] - .5) * .24; F[3][k] = c(u, v); }
  const at = (f, i, j) => f[((j + n) % n) * n + (i + n) % n], gx = (f, i, j, s) => .5 + (at(f, i + 1, j) - at(f, i - 1, j)) * s, gy = (f, i, j, s) => .5 + (at(f, i, j + 1) - at(f, i, j - 1)) * s;
  uni.gndT.value = dataTex(n, (u, v, i, j) => { const k = j * n + i; return [F[0][k], F[1][k], F[2][k], F[3][k]]; });
  uni.grdT.value = dataTex(n, (u, v, i, j) => [gx(F[0], i, j, 2), gy(F[0], i, j, 2), gx(F[1], i, j, 2.6), gy(F[1], i, j, 2.6)]);
  uni.grrT.value = dataTex(n, (u, v, i, j) => [gx(F[2], i, j, 2), gy(F[2], i, j, 2), gx(F[3], i, j, 18), gy(F[3], i, j, 18)]);
}
function sprite(n, f) { const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), im = x.createImageData(n, n); for (let j = 0, k = 0; j < n; j++) for (let i = 0; i < n; i++, k += 4) { const p = f((i + .5) / n * 2 - 1, (j + .5) / n * 2 - 1); for (let q = 0; q < 4; q++) im.data[k + q] = Math.max(0, Math.min(1, p[q])) * 255; } x.putImageData(im, 0, 0); return new THREE.CanvasTexture(c); }
function sprites() {
  const n = fbm(4, 4), m = fbm(5, 4);
  return {
    blood: sprite(128, (x, y) => { const r = Math.hypot(x, y), an = Math.atan2(y, x), e = n(x * .5 + .5, y * .5 + .5), arm = Math.pow(.5 + .5 * Math.sin(an * 5 + e * 7), 3) * .42, d = r + (e - .5) * .55 - arm, a = sst(.62, .46, d), fl = m(x * 1.7 + .5, y * 1.7 + .5) > .66 && r < .95 ? sst(.95, .6, r) * .9 : 0, lump = sst(.62, .72, m(y * .9 + .5, x * .9 + .5)) * sst(.5, .2, r), k = .5 + .5 * e; return [(.25 - lump * .14) * k + .05, .012 + lump * .03, .014 + lump * .03, Math.max(a, fl) * .93]; }),
    smoke: sprite(128, (x, y) => { const r = Math.hypot(x, y), e = n(x * .5 + .5, y * .5 + .5), a = sst(1, .25, r + (e - .5) * 1.1), l = .62 + .38 * sst(.7, -.7, y * .8 + x * .4 + (e - .5) * 1.4); return [l, l, l, a * .85]; }),
    fire: sprite(128, (x, y) => { const r = Math.hypot(x, y), e = m(x * .5 + .5, y * .5 + .5), a = sst(1, .1, r + (e - .5) * 1.3); return [1, .5 + a * .5, .25 + a * a * .75, a]; }),
    glow: sprite(64, (x, y) => { const r = Math.hypot(x, y), a = Math.max(0, 1 - r); return [1, 1, 1, a * a * (.6 + .4 * a)]; }),
    scorch: sprite(128, (x, y) => { const r = Math.hypot(x, y), an = Math.atan2(y, x), e = n(x * .5 + .5, y * .5 + .5), ray = .5 + .5 * Math.sin(an * 9 + e * 9); return [.05, .04, .045, sst(1, .2, r + (e - .5) * .8 + ray * .16) * .85]; }),
    shade: sprite(64, (x, y) => { const d = Math.max(Math.abs(x), Math.abs(y)) * .6 + Math.hypot(x, y) * .4; return [0, 0, 0, sst(1, .45, d) * .62]; }),
    tyre: sprite(64, (x, y) => { const k = Math.abs(Math.abs(y) - .62); return [.06, .045, .04, (k < .2 ? 1 : 0) * (.55 + .45 * Math.sign(Math.sin(x * 25))) * sst(1, .7, Math.abs(x)) * .42]; }),
    shock: sprite(128, (x, y) => { const r = Math.hypot(x, y); return [1, 1, 1, sst(.55, .92, r) * sst(1, .94, r)]; }),
    rotor: sprite(128, (x, y) => { const r = Math.hypot(x, y); return [.1, .1, .12, r > 1 ? 0 : (.16 + .22 * sst(.9, .97, r)) * (.75 + .25 * Math.sin(Math.atan2(y, x) * 4))]; }),
  };
}
// a small sky to light and reflect in metal and water
function skyEnv(s, night) { const sc = new THREE.Scene(), g = new THREE.SphereGeometry(10, 24, 16), c = [], p = g.attributes.position, up = lin(s.top), hz = lin(s.hor), gd = lin(s.hg), k = new THREE.Color(); for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 10; y > 0 ? k.copy(hz).lerp(up, Math.pow(y, .55)) : k.copy(hz).lerp(gd, Math.min(1, -y * 5)).multiplyScalar(.8); c.push(k.r, k.g, k.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); sc.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide }))); const b = new THREE.Mesh(new THREE.SphereGeometry(1.1, 12, 8), new THREE.MeshBasicMaterial({ color: lin(s.sun).multiplyScalar(night ? 2 : 6) })); b.position.set(...s.p).normalize().multiplyScalar(8); sc.add(b); const pm = new THREE.PMREMGenerator(R3), rt = pm.fromScene(sc, .03); pm.dispose(); return rt; }

// ---------- shaders: built on three's standard material ----------
const FOGV = '\nvec4 fw=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nfw=instanceMatrix*fw;\n#endif\nfw=modelMatrix*fw;vF=fw.xz/mapN;vW=fw.xyz;';
function fogify(m, more) {
  m.onBeforeCompile = s => { Object.assign(s.uniforms, uni);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vF;varying vec3 vW;uniform float mapN;').replace('#include <project_vertex>', '#include <project_vertex>' + FOGV);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vF;varying vec3 vW;uniform sampler2D fogT,scarT;uniform vec3 fogC;uniform float time,scarN;\nfloat torn(){if(scarN<.5)return 0.;return texture2D(scarT,vF).r+(fract(sin(dot(floor(vW.xz*vec2(7.,5.)),vec2(41.3,17.7)))*9631.7)-.5)*.22;}').replace('#include <dithering_fragment>', '#include <dithering_fragment>\nfloat fs=texture2D(fogT,vF).r;float fg=dot(gl_FragColor.rgb,vec3(.3,.6,.1));gl_FragColor.rgb=mix(fogC,mix(vec3(fg)*vec3(.62,.66,.8),gl_FragColor.rgb,smoothstep(.45,.95,fs)),smoothstep(0.,1.,fs));' + (more === HULL ? 'gl_FragColor.a=torn()>.42?.5:.75;' : more && (more.name === 'land' || more.name === 'stone') ? 'gl_FragColor.a=torn()>.5?.25:1.;' : ''));
    more && more(s); };
  m.customProgramCacheKey = () => (more ? more.name : 'fog') + (vq.shadow ? 1 : 0); return m;
}
const HULL = function hull(s) {
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 mt;attribute float ao;varying vec4 vMt;varying float vAo;varying vec3 vP;varying vec3 vN0;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMt=mt;vAo=ao;vP=position;vN0=normal;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vMt;varying float vAo;varying vec3 vP;varying vec3 vN0;uniform sampler2D detT;uniform vec3 dust;')
    .replace('#include <color_fragment>', `#include <color_fragment>
vec3 an=abs(vN0);vec2 du=an.y>max(an.x,an.z)?vP.xz:an.x>an.z?vP.zy:vP.xy;vec4 dt=texture2D(detT,du*.72+.13),d2=texture2D(detT,du*.23+.41);
float kind=floor(vMt.w+.01),edge=fract(vMt.w+.01)*2.;vec3 cl=diffuseColor.rgb;
if(kind<.5){cl*=.6+.62*d2.g;cl*=1.-.6*dt.r;cl=mix(cl,cl*.55+vec3(.02,.015,.01),smoothstep(.5,.72,dt.g)*.55);cl=mix(cl,vec3(.42,.4,.38),edge*smoothstep(.42,.58,d2.g)*.55);cl+=dt.a*.02;}
else if(kind<1.5){cl*=.7+.6*dt.b;}
else if(kind<2.5){cl*=.42+.72*d2.g;cl*=.84+.3*dt.b;cl*=1.-.28*dt.r;cl=mix(cl,cl*.6,smoothstep(.55,.75,dt.g)*.5);cl+=edge*.05;}
else {cl*=.7+.5*d2.g;cl*=.9+.2*dt.b;}
float dz=(1.-smoothstep(.02,.55,vP.y))*step(-.01,vP.y)*(.35+.65*smoothstep(.3,.65,d2.g))*(1.-vMt.z);cl=mix(cl,dust*(.25+.4*d2.g),dz*.42);
diffuseColor.rgb=cl*mix(.3,1.,vAo);`)
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(vMt.x+(d2.g-.5)*.4+dz*.3,.08,1.);')
    .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor=vMt.y*(1.-dz);')
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColor*vMt.z*(kind>.5&&vColor.g>.9?.45:1.1);')
    .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectSpecular*=vAo*vAo;reflectedLight.indirectDiffuse*=vAo;');
};
const BUMP = '';
const LAND = function land(s) {
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 lay;varying vec2 vL;varying vec3 vN0;uniform sampler2D wearT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=lay;vN0=normal;vec4 w0=texture2D(wearT,position.xz/mapN);transformed.y-=(w0.r*.13+w0.g*w0.a*.16)*(1.-smoothstep(.3,.6,position.y));');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vL;varying vec3 vN0;uniform sampler2D gndT,splT,grdT,grrT,wearT;uniform vec3 c0,c1,c2,k0,k1,k2,k3,wetC;uniform float crack,pat,gloss,mapN;float hs(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.55);}').replace('void main() {', BUMP + '\nvoid main() {')
    .replace('#include <color_fragment>', `
vec2 gu=vW.xz/9.;vec4 g1=texture2D(gndT,gu),g2=texture2D(gndT,vW.zx/23.+.37),mc=texture2D(gndT,vW.xz/61.+.2),fn=texture2D(gndT,vW.xz/3.1);vec4 sp=texture2D(splT,vF);
vec3 wn=normalize(vN0);float slope=1.-smoothstep(.62,.86,wn.y),high=smoothstep(.5,1.1,vW.y);
vec4 we=texture2D(wearT,vF+(fn.xy-.5)*.004);vec2 wd=vec2(texture2D(wearT,vF+vec2(.004,0.)).r-texture2D(wearT,vF-vec2(.004,0.)).r,texture2D(wearT,vF+vec2(0.,.004)).r-texture2D(wearT,vF-vec2(0.,.004)).r);float thin=smoothstep(.15,.5,we.g)*(1.-high);
float cr=max(crack*smoothstep(.5,.6,mc.a+(g2.a-.5)*.35)*(1.-sp.r)*(1.-high)*(1.-we.r*.8),thin);
float hg=mix(g1.g*.65+fn.g*.35,g1.r,cr);
vec3 soil=mix(c0,c1,smoothstep(.36,.62,mc.a*.6+g2.g*.4));soil*=soil*.55+.45;soil*=.12+hg*1.12;soil*=mix(vec3(1.06,1.03,.98),vec3(.68,.64,.66),smoothstep(.42,.66,g2.a*.7+mc.g*.3));
vec2 pw=vW.xz;float shine=0.;
if(pat>.5&&high<1.){vec3 s0=soil;
if(pat<1.5){vec2 p=pw*vec2(2.6,2.1);p.x+=step(1.,mod(p.y,2.))*.5;vec2 f=abs(fract(p)-.5);float g=smoothstep(.5,.36,max(f.x,f.y)),b=hs(floor(p));soil*=.28+g*(.62+.6*b);shine=g*.25*b;}
else if(pat<2.5){float s=abs(fract((pw.x+pw.y)*.95+mc.a*.5)-.5)*2.;soil*=.55+.62*smoothstep(.1,.55,s);soil=mix(soil,vec3(.8,.76,.68)*(.4+.7*fn.g),smoothstep(.56,.7,g2.a)*.55);}
else if(pat<3.5){vec2 p=pw/1.7;vec2 f=abs(fract(p)-.5);float k=mod(floor(p.x)+floor(p.y),2.),b=hs(floor(p));soil*=mix(.5,1.25,k)*(.8+.4*b)*(.25+.75*smoothstep(.5,.47,max(f.x,f.y)));shine=.3*b;}
else if(pat<4.5){float v=smoothstep(.05,.0,abs(g1.r-.42)),q=smoothstep(.4,.7,g2.a);soil=soil*(.5+.5*fn.g)+vec3(.03,.42,.24)*v*(.35+.65*q)*(.75+.25*sin(time*.8+pw.x*.3));shine=.5+.4*q;}
else if(pat<5.5){float s=sin((pw.x*.55+pw.y*.95+mc.a*7.+g2.g*2.)*4.2)*.5+.5;soil*=.68+.5*s*s;}
else if(pat<6.5){float b=smoothstep(.62,.78,fn.a);soil=mix(soil,vec3(.34,.56,.66),smoothstep(.45,.62,g2.a)*.7);soil+=vec3(.5,.6,.64)*b*.35;soil=mix(soil,vec3(.86,.93,.96),smoothstep(.54,.7,mc.g)*.6);shine=.6;}
else if(pat<7.5){float b=smoothstep(.5,.6,g2.a*.7+fn.g*.3);soil=mix(soil,wetC*wetC*(.3+.5*g1.g),b*.8);shine=b*.9;}
else if(pat<8.5){float h=mapN*.5,o=pw.y<h?1.6:-1.6,d=abs(pw.x-h-o),e=step(2.6,abs(pw.y-h))*step(.28,fract(pw.y*.42));soil=mix(soil,vec3(.62,.07,.03)*(.5+.7*fn.g),smoothstep(.2,.13,d)*e*smoothstep(.2,.42,g1.g+fn.g*.3)*.92);float t=step(.93,fract(pw.y*.105))*smoothstep(1.,.9,d)*step(d,.95);soil=mix(soil,vec3(.1),t*.7);}
else if(pat<9.5){float b=smoothstep(.5,.66,g2.a*.6+mc.g*.4);soil=mix(soil,vec3(.62,.6,.12)*(.35+.7*g1.g),b*.7);soil+=vec3(.5,.46,.2)*smoothstep(.7,.86,fn.a)*.4;shine=b*.5;}
else {soil=mix(soil,vec3(.78,.84,.92)*(.55+.5*fn.g),smoothstep(.44,.6,g2.a*.55+mc.a*.45)*.9);}
soil=mix(soil,s0,clamp(thin*1.4,0.,1.));}
soil=mix(soil,c1*c1*(.16+.72*fn.g),clamp(sp.r*(pat>.5&&pat<1.5||pat>2.5&&pat<3.5||pat>7.5&&pat<8.5?.45:1.05),0.,.88));soil=mix(soil,wetC*wetC*(.22+.7*g1.g),sp.g*.85);
soil*=1.+thin*.75;float fis=smoothstep(.46,.2,g1.r)*thin;soil=mix(soil,vec3(.012,.014,.012),fis*(.35+.65*we.a));soil+=vec3(.5,.06,.015)*fis*smoothstep(.35,1.,we.a)*(.6+.4*sin(time*3.+vW.x));soil=mix(soil,c1*c1*(.1+.42*fn.g),we.r*.85);
vec3 wt=pow(abs(wn),vec3(4.));wt/=wt.x+wt.y+wt.z;vec3 q=vW/5.;q.y*=.8;vec3 qx=dFdx(q),qy=dFdy(q);bool rocky=slope>.02||high>.01;float rk=.5,rf=.5;
#define RT(t,c,m) textureGrad(t,q.c*m,qx.c*m,qy.c*m)
if(rocky){rk=RT(gndT,zy,1.).b*wt.x+RT(gndT,xz,1.).b*wt.y+RT(gndT,xy,1.).b*wt.z;rf=RT(gndT,zy,3.1).b*wt.x+RT(gndT,xz,3.1).b*wt.y+RT(gndT,xy,3.1).b*wt.z;}
float bd=fract(vW.y*.62+(g2.a-.5)*1.2+(rk-.5)*.35)*4.;vec3 st=mix(k0,k1,smoothstep(.0,.35,bd));st=mix(st,k2,smoothstep(1.2,1.5,bd));st=mix(st,k3,smoothstep(2.5,2.7,bd));st=mix(st,k0,smoothstep(3.7,4.,bd));
st*=st*.5+.5;vec3 rock=st*(.1+1.15*rk)*(.45+.95*rf);vec3 plat=mix(c2,st,.3)*(.18+.9*g1.g)*(.6+.75*rf);
float rm=smoothstep(.3,.62,slope+(rk-.5)*.5);vec3 cl=mix(mix(soil,plat,high),rock,rm);
float wet=vL.x;cl=mix(cl,cl*wetC*.9,wet*.75);cl*=mix(.42,1.,vL.y);cl*=1.-sp.b*.45;diffuseColor.rgb=cl;
vec4 n1=texture2D(grdT,gu)-.5,n3=texture2D(grdT,vW.xz/3.1)-.5;vec2 gs=mix(n1.zw*1.5+n3.zw*1.1,n1.xy*2.6+n3.zw*.5,cr)*(1.-sp.r*.35)+wd*2.6*(1.-high);
vec3 gr=vec3(0.);if(rocky){vec2 rx=(RT(grrT,zy,1.).xy-.5)+(RT(grrT,zy,3.1).xy-.5)*.7,ry=(RT(grrT,xz,1.).xy-.5)+(RT(grrT,xz,3.1).xy-.5)*.7,rz=(RT(grrT,xy,1.).xy-.5)+(RT(grrT,xy,3.1).xy-.5)*.7;
gr=vec3(0.,rx.y,rx.x)*wt.x+vec3(ry.x,0.,ry.y)*wt.y+vec3(rz.x,rz.y,0.)*wt.z;}
float rw=max(rm,high*.35);vec3 pn=normalize(wn-vec3(gs.x,0.,gs.y)*(1.-rw)*1.5-gr*rw*3.2);`)
    .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=normalize((viewMatrix*vec4(pn,0.)).xyz);')
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(.93-cr*.12,.93-.75*max(gloss,shine)*(1.-rm),clamp(shine*1.6+gloss*.4,0.,1.)),.28,wet*.8);');
};
const STONE = function stone(s) { // boulders share the cliff texture
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vN0;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvN0=normal;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vN0;uniform sampler2D gndT;uniform vec3 k0,k1,k2;').replace('#include <color_fragment>', `#include <color_fragment>
vec3 w=pow(abs(normalize(vN0)),vec3(4.));w/=w.x+w.y+w.z;vec3 q=vW/2.3;float a=texture2D(gndT,q.zy).b*w.x+texture2D(gndT,q.xz).b*w.y+texture2D(gndT,q.xy).b*w.z;float b=texture2D(gndT,q.xz*2.7+q.y).b;diffuseColor.rgb*=mix(k0,k2,a)*(.15+1.15*a)*(.5+.9*b)*1.5;diffuseColor.rgb*=.45+.55*smoothstep(-.6,.5,vN0.y);`);
};
// scrub leans in the wind and lies down where things have driven over it
const SCRUB = function scrub(s) { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform sampler2D wearT;uniform float time;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvec2 ip=instanceMatrix[3].xz;float tr=texture2D(wearT,ip/mapN).r;transformed.x+=sin(time*1.7+ip.x*.6+ip.y*.4)*.07*position.y*position.y*3.+tr*position.y*.8;transformed.y*=1.-min(.88,tr*1.25);'); };
const SEA = function sea(s) {
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D gndT,wetT,grrT,wearT;').replace('void main() {', BUMP + '\nvoid main() {')
    .replace('#include <color_fragment>', `
float dep=texture2D(wetT,vF).r;vec2 wv=vW.xz;float w1=texture2D(gndT,wv/7.+vec2(time*.012,time*.007)).a,w2=texture2D(gndT,wv/4.3-vec2(time*.016,-time*.01)).a,w3=texture2D(gndT,wv/1.9+vec2(-time*.03,time*.02)).g;
float wh=w1*.6+w2*.4+w3*.12;vec3 deep=diffuseColor.rgb*.16,shal=diffuseColor.rgb*.85;float dd=smoothstep(.42,.95,dep);diffuseColor.rgb=mix(shal,deep,dd);
float lap=.5+.5*sin(time*.8+w1*9.);float wk=texture2D(wearT,vF).b;vec2 wg=vec2(texture2D(wearT,vF+vec2(.004,0.)).b-texture2D(wearT,vF-vec2(.004,0.)).b,texture2D(wearT,vF+vec2(0.,.004)).b-texture2D(wearT,vF-vec2(0.,.004)).b);float foam=wk*.55*smoothstep(.52,.74,w3+wk*.12)+smoothstep(.6,.44,dep+(w3-.5)*.16-lap*.03)*smoothstep(.5,.68,w3+w2*.2);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.93,.92),foam*.85);
diffuseColor.a=clamp(mix(.42,.95,dd)+foam*.5,0.,1.)*smoothstep(.3,.42,dep);`)
    .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nvec2 s1=texture2D(grrT,wv/5.+vec2(time*.02,time*.011)).ba-.5,s2=texture2D(grrT,wv.yx/2.7-vec2(time*.021,-time*.017)).ba-.5;vec2 ws=(s1+s2*.8)*(.34+wk*.9)+wg*1.8;normal=normalize((viewMatrix*vec4(normalize(vec3(-ws.x,1.,-ws.y)),0.)).xyz);')
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(.14,.8,foam);');
};
const SOFT = function soft(s) { // billboards with their own opacity
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float op;varying float vOp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOp=op;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vOp;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.a*=vOp;');
};

// ---------- mesh building ----------
function bevelBox(a, b, c, taper, low) { // chamfered box, long faces split so baked shading has somewhere to live
  const m = Math.min(a, b, c), e = m < .075 || low && Math.max(a, b, c) < .42 ? 0 : Math.min(.05, m * .2), X = a / 2, Y = b / 2, Z = c / 2, P = [], F = [], cut = l => !low && l > .55 ? Math.min(9, Math.ceil(l / .32)) : 1;
  const tp = p => { if (!taper) return p; const k = .509 * 2 + (.354 - .509) * 2 * (p[1] / b + .5); return [p[0] * k, p[1], p[2] * k]; };
  const quad = (o, u, v, nu, nv, f) => { for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = (s, t) => tp([0, 1, 2].map(d => o[d] + u[d] * s / nu + v[d] * t / nv)), A = q(i, j), B = q(i + 1, j), C2 = q(i + 1, j + 1), D2 = q(i, j + 1); P.push(...A, ...B, ...C2, ...A, ...C2, ...D2); for (let n = 0; n < 6; n++) F.push(f); } };
  const x = X - e, y = Y - e, z = Z - e;
  quad([-x, Y, z], [2 * x, 0, 0], [0, 0, -2 * z], cut(a), cut(c), 0); quad([-x, -Y, -z], [2 * x, 0, 0], [0, 0, 2 * z], 1, 1, 0);
  quad([-x, -y, Z], [2 * x, 0, 0], [0, 2 * y, 0], cut(a), cut(b), 0); quad([x, -y, -Z], [-2 * x, 0, 0], [0, 2 * y, 0], cut(a), cut(b), 0);
  quad([X, -y, z], [0, 0, -2 * z], [0, 2 * y, 0], cut(c), cut(b), 0); quad([-X, -y, -z], [0, 0, 2 * z], [0, 2 * y, 0], cut(c), cut(b), 0);
  if (e) {
    quad([-x, y, Z], [2 * x, 0, 0], [0, e, -e], 1, 1, 1); quad([x, y, -Z], [-2 * x, 0, 0], [0, e, e], 1, 1, 1); quad([X, y, z], [0, 0, -2 * z], [-e, e, 0], 1, 1, 1); quad([-X, y, -z], [0, 0, 2 * z], [e, e, 0], 1, 1, 1);
    quad([x, -y, Z], [e, 0, -e], [0, 2 * y, 0], 1, 1, 1); quad([X, -y, -z], [-e, 0, -e], [0, 2 * y, 0], 1, 1, 1); quad([-x, -y, -Z], [-e, 0, e], [0, 2 * y, 0], 1, 1, 1); quad([-X, -y, z], [e, 0, e], [0, 2 * y, 0], 1, 1, 1);
    for (const [i, k] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) { const t = [[i * x, y, k * Z], [i * X, y, k * z], [i * x, Y, k * z]]; if (i * k < 0) t.reverse(); P.push(...t.flatMap(tp)); F.push(1, 1, 1); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); g.userData = F; return g;
}
const MAT = {}; // colour -> rough, metal, glow, kind (0 paint, 1 rubber, 2 concrete, 3 cloth)
function matOf(c, blg, T) { if (MAT[c]) return MAT[c]; if (c === T) return blg ? [.62, .15, 0, 0] : [.55, .25, 0, 0]; return blg ? [.88, 0, 0, 2] : [.6, .2, 0, 0]; }
// low: the same silhouette, paint and shading with the small fittings left off, for when a whole army is on screen
const major = ([s, a, b, c]) => { if (s !== 'b' && s !== 'w') return Math.max(a, c || 0) >= .1 || b >= .4 && Math.max(a, c || 0) > .03; const d = [a, b, c].sort((x, y) => x - y); return d[2] >= .2 && d[1] >= .07 || d[2] >= .12 && d[0] >= .1; };
const PRIM = new Map(), AOC = new Map(); // shapes already cut, and shading already worked out. Another player's colour reuses both
function prim(s, a, b, c, low) {
  const key = s + a + '_' + b + '_' + c + (low ? 'l' : ''); let r = PRIM.get(key); if (r) return r; let g;
  if (s === 'b') g = bevelBox(a, b, c, 0, low); else if (s === 'w') g = bevelBox(a, b, c, 1, low); else {
    const big = Math.max(a, c || 0), n = low ? big < .16 ? 5 : 8 : big < .032 ? 4 : big < .06 ? 6 : big < .16 ? 10 : big < .4 ? 14 : 22;
    g = s === 'c' ? new THREE.CylinderGeometry(a, c, b, n) : s === 'h' ? new THREE.CylinderGeometry(a, c, b, 6) : s === 's' ? new THREE.SphereGeometry(a, low ? 6 : big < .1 ? 6 : big < .2 ? 9 : big < .4 ? 12 : 16, low ? 4 : big < .1 ? 4 : big < .2 ? 6 : big < .4 ? 8 : 10).scale(1, b, c) : new THREE.ConeGeometry(a, b, n);
    g = g.toNonIndexed(); if (s === 'h') g.computeVertexNormals(); }
  r = { p: g.attributes.position.array, n: g.attributes.normal.array, F: g.userData.length ? g.userData : null }; if (PRIM.size > 2600) PRIM.clear(); PRIM.set(key, r); return r; }
const mM = new THREE.Matrix4(), mQ = new THREE.Quaternion(), mE = new THREE.Euler(), mK = new THREE.Color(), mV = new THREE.Vector3(), m1 = new THREE.Vector3(1, 1, 1);
function mesh(parts, T, blg, low, id) {
  if (low) parts = parts.filter(major);
  const PR = parts.map(p => prim(p[0], p[1], p[2], p[3], low)), nv = PR.reduce((a, r) => a + r.p.length / 3, 0), pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), mts = new Float32Array(nv * 4), np = parts.length, box = new Float64Array(np * 6); let o = 0;
  for (let pi = 0; pi < np; pi++) { const [, , , , x, y, z, co, rx = 0, ry = 0, rz = 0] = parts[pi], r = PR[pi], P = r.p, Nn = r.n, n = P.length / 3, turned = rx || ry || rz; mM.compose(mV.set(x, y, z), mQ.setFromEuler(mE.set(rx, ry, rz)), m1); const e = mM.elements; let a0 = 1e9, a1 = 1e9, a2 = 1e9, b0 = -1e9, b1 = -1e9, b2 = -1e9; mK.setHex(co).convertSRGBToLinear(); const M = matOf(co, blg, T);
    for (let i = 0; i < n; i++, o++) { const k = i * 3, X = P[k], Y = P[k + 1], Z = P[k + 2], q = o * 3; let u, v, w; if (turned) { u = e[0] * X + e[4] * Y + e[8] * Z + x; v = e[1] * X + e[5] * Y + e[9] * Z + y; w = e[2] * X + e[6] * Y + e[10] * Z + z; const A = Nn[k], B = Nn[k + 1], C2 = Nn[k + 2]; nor[q] = e[0] * A + e[4] * B + e[8] * C2; nor[q + 1] = e[1] * A + e[5] * B + e[9] * C2; nor[q + 2] = e[2] * A + e[6] * B + e[10] * C2; } else { u = X + x; v = Y + y; w = Z + z; nor[q] = Nn[k]; nor[q + 1] = Nn[k + 1]; nor[q + 2] = Nn[k + 2]; }
      pos[q] = u; pos[q + 1] = v; pos[q + 2] = w; if (u < a0) a0 = u; if (v < a1) a1 = v; if (w < a2) a2 = w; if (u > b0) b0 = u; if (v > b1) b1 = v; if (w > b2) b2 = w; col[q] = mK.r; col[q + 1] = mK.g; col[q + 2] = mK.b; const t = o * 4; mts[t] = M[0]; mts[t + 1] = M[1]; mts[t + 2] = M[2]; mts[t + 3] = M[3] + (r.F && r.F[i] ? .45 : 0); }
    box.set([a0, a1, a2, b0, b1, b2], pi * 6); }
  // bake how much sky each vertex can see. Only the parts close by can be in the way
  let ao = id && AOC.get(id); if (!ao || ao.length !== nv) { ao = new Float32Array(nv); const R = blg ? .85 : .5, seenAo = new Map(), near0 = new Int32Array(np); let i0 = 0;
    for (let pi = 0; pi < np; pi++) { const c = pi * 6, n = PR[pi].p.length / 3, g = R + .03; let nn = 0; for (let b = 0; b < np; b++) { const q = b * 6; if (b !== pi && box[q] <= box[c + 3] + g && box[q + 3] >= box[c] - g && box[q + 1] <= box[c + 4] + g && box[q + 4] >= box[c + 1] - g && box[q + 2] <= box[c + 5] + g && box[q + 5] >= box[c + 2] - g) near0[nn++] = q; } seenAo.clear();
      for (let i = i0; i < i0 + n; i++) { const p3 = i * 3, nx = nor[p3], ny = nor[p3 + 1], nz = nor[p3 + 2], key = (((pos[p3] * 50 | 0) + 4096) * 8192 + ((pos[p3 + 1] * 50 | 0) + 4096)) * 8192 * 729 + ((pos[p3 + 2] * 50 | 0) + 4096) * 729 + ((nx * 4 | 0) + 4) * 81 + ((ny * 4 | 0) + 4) * 9 + (nz * 4 | 0) + 4; let v = seenAo.get(key);
        if (v === undefined) { const tx = Math.abs(ny) > .8 ? 1 : 0, ty = tx ? 0 : 1; let ux = ty * nz, uy = -tx * nz, uz = tx * ny - ty * nx; const l = Math.sqrt(ux * ux + uy * uy + uz * uz) || 1; ux /= l; uy /= l; uz /= l; const wx = ny * uz - nz * uy, wy = nz * ux - nx * uz, wz = nx * uy - ny * ux, ox = pos[p3] + nx * .025, oy = pos[p3 + 1] + ny * .025, oz = pos[p3 + 2] + nz * .025; let hit = 0;
          for (let d = 0; d < 21; d += 3) { const P = AOD[d], Rr = AOD[d + 1], Ss = AOD[d + 2], dx = ux * P + wx * Rr + nx * Ss, dy = uy * P + wy * Rr + ny * Ss, dz = uz * P + wz * Rr + nz * Ss; let near = R; if (dy < 0) near = Math.min(near, -oy / dy);
            for (let b = 0; b < nn; b++) { const q = near0[b]; let t0 = 0, t1 = near, A, C2; if (Math.abs(dx) < 1e-5) { if (ox < box[q] || ox > box[q + 3]) continue; } else { A = (box[q] - ox) / dx; C2 = (box[q + 3] - ox) / dx; if (A > C2) { const w = A; A = C2; C2 = w; } if (A > t0) t0 = A; if (C2 < t1) t1 = C2; if (t0 > t1) continue; }
              if (Math.abs(dy) < 1e-5) { if (oy < box[q + 1] || oy > box[q + 4]) continue; } else { A = (box[q + 1] - oy) / dy; C2 = (box[q + 4] - oy) / dy; if (A > C2) { const w = A; A = C2; C2 = w; } if (A > t0) t0 = A; if (C2 < t1) t1 = C2; if (t0 > t1) continue; }
              if (Math.abs(dz) < 1e-5) { if (oz < box[q + 2] || oz > box[q + 5]) continue; } else { A = (box[q + 2] - oz) / dz; C2 = (box[q + 5] - oz) / dz; if (A > C2) { const w = A; A = C2; C2 = w; } if (A > t0) t0 = A; if (C2 < t1) t1 = C2; if (t0 > t1) continue; } near = t0; }
            hit += 1 - near / R; }
          v = Math.max(.12, 1 - hit / 7 * 1.15); seenAo.set(key, v); }
        ao[i] = v; } i0 += n; } if (id) AOC.set(id, ao); }
  const g = new THREE.BufferGeometry(); for (const [n, a, s] of [['position', pos, 3], ['normal', nor, 3], ['color', col, 3], ['mt', mts, 4], ['ao', ao, 1]]) g.setAttribute(n, new THREE.BufferAttribute(a, s)); return g;
}
const AOD = [0, 0, 1, .75, .1, .65, -.75, .1, .65, .1, .75, .65, -.1, -.75, .65, .5, .5, .7, -.5, -.5, .7];
