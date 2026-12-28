// Salt Meridian: 3D view. Reads S, never changes it.
let R3, scene, cam, sun, hemi, fogTex, fogBuf, fogCur, world, pools = {}, geoCache = {}, matW, matPlain, envRT, icons = {}, vq = { shadow: true, ratio: 2 };
const camS = { x: 14, z: 58, d: 26, shake: 0 };
const GREY = 0xb9a79c;
const BIO = { // ground, second ground, plateau, four cliff bands, wet shore, brine, stones, scrub
  salt: [0x6b6663, 0x4a4645, 0x3a3534, [0x1d1b1d, 0x2a2728, 0x3d3735, 0x141315], 0x2e2d2c, 0x0b0d0f, 0x2b2829, 0x3a3630],
  dune: [0x6e5240, 0x553d30, 0x47302a, [0x26181a, 0x382420, 0x553629, 0x1b1214], 0x33291f, 0x100c0b, 0x33241f, 0x3a3226],
  ash:  [0x484548, 0x343236, 0x2a272c, [0x141317, 0x1e1c21, 0x2c292f, 0x0e0d11], 0x262628, 0x0a0b0e, 0x1e1c20, 0x2b2a24],
  marsh:[0x50523f, 0x3d3f30, 0x35301f, [0x1b1912, 0x29251a, 0x3a3424, 0x14120d], 0x2a2f22, 0x0a100c, 0x2a251b, 0x33402a],
  frost:[0x8f9296, 0x6c7076, 0x4d525a, [0x25282e, 0x33373f, 0x4b515b, 0x1b1e23], 0x55595d, 0x0c1015, 0x353a41, 0x4a4c46],
};
const M4 = new THREE.Matrix4(), V3 = new THREE.Vector3(), Q = new THREE.Quaternion(), SC = new THREE.Vector3(), E3 = new THREE.Euler(), K = new THREE.Color(), UP = new THREE.Vector3(0, 1, 0);
const SKY = { // sun colour and strength, sky and ground bounce, sky dome, sun direction, exposure
  day:  { sun: 0xfff6ea, si: 4.1, hs: 0x8f9aa6, hg: 0x3a2f2c, hi: .34, top: 0x5a6068, hor: 0xe9e6df, p: [-.72, .7, .5], ex: 1.12 },
  dawn: { sun: 0xffd9b0, si: 4.4, hs: 0x7d8696, hg: 0x40251f, hi: .3, top: 0x3a3f49, hor: 0xe0997a, p: [-.95, .44, .34], ex: 1.12 },
  dusk: { sun: 0xff9a66, si: 4.7, hs: 0x716f86, hg: 0x4a1d18, hi: .32, top: 0x26262f, hor: 0xc0543a, p: [.95, .4, .4], ex: 1.12 },
  night:{ sun: 0xbfcbe6, si: 1.9, hs: 0x525a78, hg: 0x1a1318, hi: .7, top: 0x08090d, hor: 0x2a2c38, p: [-.5, .8, -.45], ex: 1.45 },
};
function initView(canvas) {
  R3 = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  R3.setClearColor(0x050506, 1); R3.shadowMap.type = THREE.PCFSoftShadowMap; R3.outputEncoding = THREE.sRGBEncoding; R3.toneMapping = THREE.ACESFilmicToneMapping;
  scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(34, 1, 1, 160);
  hemi = new THREE.HemisphereLight(); sun = new THREE.DirectionalLight(); scene.add(hemi, sun, sun.target);
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0008; sun.shadow.normalBias = .035; makeTextures();
  view.size();
  matW = fogify(new THREE.MeshStandardMaterial({ vertexColors: true, envMapIntensity: .62 }), HULL);
  matPlain = new THREE.MeshStandardMaterial({ vertexColors: true }); matPlain.onBeforeCompile = q => { Object.assign(q.uniforms, uni); HULL(q); }; matPlain.customProgramCacheKey = () => 'icon';
  view.fx(); POST.init();
  addEventListener('resize', resize); resize();
}
function resize() {
  const w = innerWidth, h = innerHeight; R3.setPixelRatio(Math.min(devicePixelRatio || 1, vq.ratio)); R3.setSize(w, h, false);
  cam.aspect = w / h; cam.fov = w < h ? 40 : 30; cam.updateProjectionMatrix(); R3.shadowMap.enabled = sun.castShadow = vq.shadow; matW.needsUpdate = true; if (world) world.traverse(o => { if (o.material) o.material.needsUpdate = true; });
}
const inst = (g, m, n, sh) => { const i = new THREE.InstancedMesh(g, m, n); i.count = 0; i.frustumCulled = false; i.castShadow = !!sh; i.receiveShadow = !!sh; scene.add(i); return i; };
// f is a side (0-2) or 3 for neutral. In shared battles a second player on the same side gets f + 4, + 8 or + 12: same models, another colour
const SPARE = [0x1f9d6b, 0xe08a1e, 0xd6478f], sideOf = f => f & 3, tint = f => f > 3 ? SPARE[(f >> 2) - 1] : FACTIONS[f] ? FACTIONS[f].color : GREY;
const geo = (k, f, low = '') => geoCache[k + f + low] ||= MODELS[k](tint(f), sideOf(f)).map((p, i) => { const T = tint(f), s = sideOf(f); if (!i && k in BUILDS && !BUILDS[k].civ && BUILDS[k].s > 1 && FACTIONS[s]) p = [...p, ...TRIM[s](T, BUILDS[k].s)]; return mesh(dressUp(k, s, p, !i, T), T, k in BUILDS, low); });
const fac = p => { const P = S.P[p]; if (P.nt) return 3; if (!S.vars.mp) return P.f; let n = 0; for (let i = 0; i < p; i++) if (S.P[i].f === P.f) n++; return P.f + 4 * n; };
const colourOf = p => tint(fac(p)), cssOf = p => '#' + colourOf(p).toString(16).padStart(6, '0');
function put(m, x, y, z, a = 0, sx = 1, sy = sx, sz = sx, tilt = 0) { if (m.count >= m.instanceMatrix.count) return; Q.setFromEuler(E3.set(0, -a, tilt, 'YZX')); M4.compose(V3.set(x, y, z), Q, SC.set(sx, sy, sz)); m.setMatrixAt(m.count++, M4); }

const FORM = [[[0, 0]], [[0, 0]], [[0, .52], [0, -.52]], [[.55, 0], [-.42, .55], [-.42, -.55]], [[.55, .5], [.55, -.5], [-.55, .5], [-.55, -.5]], [[.6, 0], [.12, .62], [.12, -.62], [-.5, .34], [-.5, -.34]]]; // places in a platoon, leader first
const br3 = (v, x, z) => terr[idx(x, z)] === 2;
const view = {
  size() { if (this.n === N) return; this.n = N; if (fogTex) fogTex.dispose(); fogBuf = new Uint8Array(N * N * 4).fill(255); fogCur = new Float32Array(N * N); fogTex = new THREE.DataTexture(fogBuf, N, N, THREE.RGBAFormat); fogTex.magFilter = fogTex.minFilter = THREE.LinearFilter; uni.fogT.value = fogTex; uni.mapN.value = N; },
  gore: [], parts: [], beams: [], scorch: [], marks: [], anim: 0,
  fx() {
    const tx = this.tx = sprites(), flat = () => new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), add = (map, o) => new THREE.MeshBasicMaterial({ map, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false, ...o });
    const op = (m, n) => { m.geometry.setAttribute('op', new THREE.InstancedBufferAttribute(new Float32Array(n).fill(1), 1)); return m; };
    this.puff = inst(new THREE.IcosahedronGeometry(1, 0), fogify(new THREE.MeshStandardMaterial({ roughness: .9 })), 200);
    this.smoke = op(inst(new THREE.PlaneGeometry(2, 2), fogify(new THREE.MeshLambertMaterial({ map: tx.smoke, transparent: true, depthWrite: false, emissive: 0x222222 }), SOFT), 480), 480); this.smoke.renderOrder = 2;
    this.fire = op(inst(new THREE.PlaneGeometry(2, 2), fogify(add(tx.fire), SOFT), 300), 300); this.fire.renderOrder = 2;
    this.glow = inst(new THREE.PlaneGeometry(2, 2), add(tx.glow), 200); this.glow.renderOrder = 2;
    this.lite = inst(flat(), add(tx.glow, { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), 80);
    this.shock = inst(flat(), add(tx.shock, { depthTest: false }), 24);
    this.beam = inst(new THREE.BoxGeometry(1, 1, 1), add(null), 420);
    this.shell = inst(new THREE.CylinderGeometry(.03, .05, .34, 6).rotateZ(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffe9b0 }), 420);
    const decal = (map, f) => fogify(new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: f, polygonOffsetUnits: f }));
    this.burn = inst(flat(), decal(tx.scorch, -3), 90); this.shade = inst(flat(), decal(tx.shade, -2), 900); this.disc = inst(flat(), new THREE.MeshBasicMaterial({ map: tx.rotor, transparent: true, depthWrite: false, side: THREE.DoubleSide }), 260);
    this.blood = inst(flat(), decal(tx.blood, -2.5), 300); this.tyre = inst(flat(), decal(tx.tyre, -1), 1400); this.tyre.count = 0; this.tyreN = 0;
    this.ring = inst(new THREE.RingGeometry(.9, 1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, opacity: .85, depthTest: false, toneMapped: false }), 420); this.ring.renderOrder = 3;
    this.wide = inst(new THREE.RingGeometry(.972, 1, 64).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, opacity: .85, depthTest: false, toneMapped: false }), 16); this.wide.renderOrder = 3;
    this.huge = inst(new THREE.RingGeometry(.993, 1, 110).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, opacity: .75, depthTest: false, toneMapped: false }), 12); this.huge.renderOrder = 3;
    const bar = new THREE.PlaneGeometry(1, 1).translate(.5, 0, 0);
    this.barB = inst(bar, new THREE.MeshBasicMaterial({ color: 0x050406, depthTest: false, transparent: true, opacity: .75, toneMapped: false }), 420); this.barB.renderOrder = 4;
    this.barF = inst(bar, new THREE.MeshBasicMaterial({ depthTest: false, transparent: true, toneMapped: false }), 420); this.barF.renderOrder = 5;
    for (const m of [this.puff, this.smoke, this.fire, this.glow, this.lite, this.shock, this.beam, this.ring, this.wide, this.huge, this.barF]) m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(m.instanceMatrix.count * 3).fill(1), 3);
    this.ghost = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: .75, roughness: .7 })); this.ghost.visible = false; scene.add(this.ghost);
    this.plate = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, opacity: .45, depthTest: false })); this.plate.visible = false; this.plate.renderOrder = 2; scene.add(this.plate);
  },
  battle(sky) { // build the ground for the current S
    this.size(); const pal = BIO[MAPS[S.map].bio || 'salt'];
    if (world) { scene.remove(world); world.traverse(o => { if (o.geometry) o.geometry.dispose(); }); } world = new THREE.Group(); scene.add(world);
    this.gore = []; this.parts = []; this.beams = []; this.scorch = []; this.marks = []; this.sky = SKY[sky] || SKY.day; this.dustC = pal[1]; this.night = sky === 'night';
    const s = this.sky; sun.color.copy(lin(s.sun)); sun.intensity = s.si; hemi.color.copy(lin(s.hs)); hemi.groundColor.copy(lin(s.hg)); hemi.intensity = s.hi; R3.toneMappingExposure = s.ex;
    if (envRT) envRT.dispose(); envRT = skyEnv(s, this.night); scene.environment = envRT.texture;
    uni.c0.value.copy(lin(pal[0])); uni.c1.value.copy(lin(pal[1])); uni.c2.value.copy(lin(pal[2])); pal[3].forEach((c, i) => uni['k' + i].value.copy(lin(c))); uni.wetC.value.copy(lin(pal[4])); uni.dust.value.copy(lin(pal[1])).multiplyScalar(.8); uni.crack.value = { salt: 1, frost: .8, ash: .45, dune: .15, marsh: .25 }[MAPS[S.map].bio || 'salt'];
    // height field: rock and water masks, blurred, roughened, then shaped
    const R = this.res = N > 80 || !vq.shadow ? 2 : 3, G = this.G = N * R + 1, blur = v => { const a = new Float32Array(G * G), b = new Float32Array(G * G), w = R + 1; for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) a[j * G + i] = terr[Math.min(N - 1, j / R | 0) * N + Math.min(N - 1, i / R | 0)] === v ? 1 : 0; for (let p = 0; p < 2; p++) { for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { let c = 0, n = 0; for (let q = -w; q <= w; q++) { const X = Math.min(G - 1, Math.max(0, i + q)); c += a[j * G + X]; n++; } b[j * G + i] = c / n; } for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { let c = 0, n = 0; for (let q = -w; q <= w; q++) { const Y = Math.min(G - 1, Math.max(0, j + q)); c += b[Y * G + i]; n++; } a[j * G + i] = c / n; } w === w; } return a; };
    const rk = blur(1), br = blur(2), H = this.H = new Float32Array(G * G), nA = fbm(9, 5), nB = fbm(24, 4), lay = new Float32Array(G * G * 2), pos = new Float32Array(G * G * 3), ix = [];
    for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const k = j * G + i, u = i / G, v = j / G, e = nA(u, v), f = nB(u, v), r = rk[k] + (f - .5) * .3 * sst(.12, .4, rk[k]) * (1 - sst(.75, .95, rk[k])); const lo = sst(.4, .56, r), hi = sst(.66, .82, r + (e - .5) * .25), y = lo * (1.35 + e * .9) + hi * (1 + f * 1.1) + sst(.9, 1, r) * e * .7 - sst(.32, .62, br[k]) * .75 + (e - .5) * .1 * (1 - lo) + (f - .5) * .3 * lo; H[k] = y; pos[k * 3] = i / R + (lo > .02 && lo < .98 ? (f - .5) * .5 / R : 0); pos[k * 3 + 1] = y; pos[k * 3 + 2] = j / R + (lo > .02 && lo < .98 ? (e - .5) * .8 / R : 0); lay[k * 2] = sst(.12, .42, br[k]); lay[k * 2 + 1] = 1 - .75 * sst(.1, .42, rk[k]) * (1 - lo); }
    for (let j = 0; j < G - 1; j++) for (let i = 0; i < G - 1; i++) { const a = j * G + i, b = a + 1, c = a + G, d = c + 1; if (Math.abs(H[a] - H[d]) < Math.abs(H[b] - H[c])) ix.push(a, c, d, a, d, b); else ix.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('lay', new THREE.BufferAttribute(lay, 2)); g.setIndex(ix); g.computeVertexNormals();
    // painted layer: r worn tracks, g growth, b shade
    const sc = document.createElement('canvas'); sc.width = sc.height = 768; const cx2 = sc.getContext('2d'), z = 768 / N; cx2.fillStyle = '#000'; cx2.fillRect(0, 0, 768, 768); cx2.globalCompositeOperation = 'lighter'; cx2.lineCap = cx2.lineJoin = 'round';
    const blob = (x, y, r, c) => { const q = cx2.createRadialGradient(x * z, y * z, 0, x * z, y * z, r * z); q.addColorStop(0, c); q.addColorStop(1, 'rgba(0,0,0,0)'); cx2.fillStyle = q; cx2.fillRect((x - r) * z, (y - r) * z, r * 2 * z, r * 2 * z); };
    const st0 = MAPS[S.map].start, homes = [st0, [N - 1 - st0[0], N - 1 - st0[1]]], road = (a, b) => { const f = flow(idx(...b)); let x = a[0], y = a[1]; const L = [[x, y]]; for (let n = 0; n < 260; n++) { let m = f[idx(x, y)], X = x, Y = y; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) if (inb(x + p, y + q) && f[idx(x + p, y + q)] < m) { m = f[idx(x + p, y + q)]; X = x + p; Y = y + q; } if (X === x && Y === y) break; x = X; y = Y; L.push([x, y]); } const pt = L.map((_, i) => { let u = 0, v = 0, n = 0; for (let k = -4; k <= 4; k++) { const q = L[Math.max(0, Math.min(L.length - 1, i + k))]; u += q[0]; v += q[1]; n++; } return [u / n + .5, v / n + .5]; }); for (const [w, c, off] of [[2.6, 'rgba(60,0,0,1)', 0], [1.5, 'rgba(60,0,0,1)', 0], [.22, 'rgba(90,0,0,1)', .38], [.22, 'rgba(90,0,0,1)', -.38]]) { cx2.strokeStyle = c; cx2.lineWidth = w * z; cx2.beginPath(); pt.forEach(([x, y], i) => { const q = pt[Math.min(pt.length - 1, i + 1)], o = pt[Math.max(0, i - 1)], l = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1; cx2[i ? 'lineTo' : 'moveTo']((x - (q[1] - o[1]) / l * off) * z, (y + (q[0] - o[0]) / l * off) * z); }); cx2.stroke(); } };
    road(homes[0], homes[1]); for (const h of homes) { blob(h[0] + .5, h[1] + .5, 7, 'rgba(120,0,0,1)'); const F = S.R.filter(r => hyp(r.x - h[0], r.y - h[1]) < 26).sort((a, b) => hyp(a.x - h[0], a.y - h[1]) - hyp(b.x - h[0], b.y - h[1])).slice(0, 2); for (const r of F) road(h, [r.x | 0, r.y | 0]); } for (const r of S.R) blob(r.x, r.y, 4.5, 'rgba(90,40,30,1)');
    const green = { salt: 26, dune: 20, ash: 40, marsh: 130, frost: 12 }[MAPS[S.map].bio || 'salt']; for (let i = 0; i < green; i++) { const x = Math.random() * N, y = Math.random() * N; if (terr[idx(x, y)] !== 1) blob(x, y, 1.5 + Math.random() * 4, `rgba(0,${50 + Math.random() * 90 | 0},0,1)`); }
    cx2.filter = 'none'; const spl = new THREE.CanvasTexture(sc); spl.flipY = false; if (uni.splT.value) uni.splT.value.dispose(); uni.splT.value = spl; const spx = cx2.getImageData(0, 0, 768, 768).data;
    if (uni.wetT.value) uni.wetT.value.dispose(); uni.wetT.value = dataTex(G, (u, v, i, j) => [br[j * G + i], 0, 0], false); uni.wetT.value.wrapS = uni.wetT.value.wrapT = THREE.ClampToEdgeWrapping;
    const add = (g, m, sh) => { const o = new THREE.Mesh(g, m); o.receiveShadow = !!sh; o.castShadow = sh === 2; world.add(o); return o; };
    add(g, fogify(new THREE.MeshStandardMaterial({ envMapIntensity: .42 }), LAND), 2);
    if (terr.includes(2)) this.brine = add(new THREE.PlaneGeometry(N - 4, N - 4).rotateX(-Math.PI / 2).translate(N / 2, -.17, N / 2), fogify(new THREE.MeshStandardMaterial({ color: lin(pal[5]), transparent: true, envMapIntensity: 1, metalness: .02 }), SEA), 1);
    // boulders, pebbles, dry grass and scrub
    const bio = MAPS[S.map].bio || 'salt', lump = (d, k) => { const q = new THREE.IcosahedronGeometry(1, d), fn = fbm(3, 3), p = q.attributes.position, h = new Map(); for (let i = 0; i < p.count; i++) { const K2 = [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(3)).join(); if (!h.has(K2)) h.set(K2, 1 + (fn(p.getX(i) * .22 + .5, p.getZ(i) * .22 + p.getY(i) * .17 + .5) - .5) * k * 2.4 + (Math.random() - .5) * .05); const m = h.get(K2); p.setXYZ(i, Math.max(-.85, Math.min(.8, p.getX(i) * m)), p.getY(i) * m * .72, Math.max(-.8, Math.min(.9, p.getZ(i) * m))); } q.computeVertexNormals(); const N2 = new Map(), nn = q.attributes.normal; for (let i = 0; i < p.count; i++) { const K2 = [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(3)).join(), e = N2.get(K2) || [0, 0, 0]; e[0] += nn.getX(i); e[1] += nn.getY(i); e[2] += nn.getZ(i); N2.set(K2, e); } for (let i = 0; i < p.count; i++) { const e = N2.get([p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(3)).join()), a = nn.getX(i) * .8 + e[0], b = nn.getY(i) * .8 + e[1], c = nn.getZ(i) * .8 + e[2], l = Math.hypot(a, b, c) || 1; nn.setXYZ(i, a / l, b / l, c / l); } return q; };
    const tuft = (n, hgt, lean, w) => { const P = []; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, r = Math.random() * .16, x = Math.cos(a) * r, y = Math.sin(a) * r, L = lean * (.5 + Math.random()), h = hgt * (.6 + Math.random() * .6), b = Math.random() * 3.14; const A = [x - Math.cos(b) * w, 0, y - Math.sin(b) * w], B = [x + Math.cos(b) * w, 0, y + Math.sin(b) * w], C2 = [x + Math.cos(a) * L, h, y + Math.sin(a) * L]; P.push(...A, ...B, ...C2, ...B, ...A, ...C2); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); return q; };
    const rockM = () => fogify(new THREE.MeshStandardMaterial({ roughness: .95, envMapIntensity: .35 }), STONE), bush = { salt: 0x2f2a24, dune: 0x33291c, ash: 0x211f1e, marsh: 0x2c341f, frost: 0x3f4240 }[bio], grassM = fogify(new THREE.MeshLambertMaterial({ color: lin(bush) }));
    const sow = (geo2, mat, n, test, size, sink, sh) => { const m = new THREE.InstancedMesh(geo2, mat, n); let c = 0; const col = new THREE.Color(); for (let t = 0; t < n * 14 && c < n; t++) { const x = 1.5 + Math.random() * (N - 3), y = 1.5 + Math.random() * (N - 3), k = Math.round(y * R) * G + Math.round(x * R); if (!test(k, x, y)) continue; const q = size[0] + Math.pow(Math.random(), 2) * size[1]; Q.setFromEuler(E3.set(0, Math.random() * 6.28, 0)); M4.compose(V3.set(x, H[k] - sink * q, y), Q, SC.set(q, q * (.75 + Math.random() * .5), q)); m.setMatrixAt(c, M4); m.setColorAt(c++, col.setScalar(.7 + Math.random() * .55)); } m.count = c; m.frustumCulled = false; m.receiveShadow = true; m.castShadow = !!sh; world.add(m); };
    const flatK = k => H[k] < .3 && br[k] < .1, sp2 = (x, y, c) => spx[((y * z | 0) * 768 + (x * z | 0)) * 4 + c];
    sow(lump(2, .5), rockM(), 170, k => flatK(k) && rk[k] > .1 && rk[k] < .42, [.12, .5], .1, 1); sow(lump(2, .5), rockM(), 60, k => H[k] > 1.4, [.2, .5], .1, 1); sow(lump(0, .5), rockM(), 420, (k, x, y) => flatK(k) && sp2(x, y, 0) < 90, [.03, .09], 0, 0);
    const lots = { salt: 1, dune: .8, ash: .9, marsh: 2, frost: .6 }[bio]; sow(tuft(16, .32, .16, .018), grassM, 520 * lots | 0, (k, x, y) => flatK(k) && sp2(x, y, 0) < 70 && (sp2(x, y, 1) > 25 || Math.random() < .12), [.6, .8], 0, 0); sow(tuft(34, .5, .3, .022), grassM, 90 * lots | 0, (k, x, y) => flatK(k) && sp2(x, y, 0) < 60, [.6, .7], 0, 1); if (bio === 'marsh') sow(tuft(18, .95, .12, .02), grassM, 260, k => br[k] > .2 && br[k] < .5, [.7, .6], 0, 0);
    this.tyre.count = this.tyreN = 0; this.mem.clear(); this.later = []; this.drawn = 0;
    // lithium beds
    this.beds = S.R.map(r => { const o = new THREE.Group(); o.position.set(r.x, .02, r.y); const pan = [0xb9c85a, 0x8f9f3c, 0xdfe0b0, 0x6f7f2c, 0xcad676];
      for (let i = 0; i < 6; i++) { const A = i * 1.047 + r.id, R = i ? 1.36 : 0, w = i ? .78 : .7, X = Math.cos(A) * R, Z = Math.sin(A) * R, c = lin(pan[(i + r.id) % 5]), rim = new THREE.Mesh(new THREE.LatheGeometry([[w - .12, 0], [w - .09, .13], [w - .02, .19], [w + .06, .1], [w + .16, 0]].map(p => new THREE.Vector2(...p)), 18), fogify(new THREE.MeshStandardMaterial({ color: lin(0x2c2a2a), roughness: .55, metalness: .5 }))), liq = new THREE.Mesh(new THREE.CircleGeometry(w - .08, 18).rotateX(-Math.PI / 2), fogify(new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: this.night ? .7 : .4, roughness: .16, envMapIntensity: .7 }))); rim.position.set(X, 0, Z); liq.position.set(X, .075, Z); rim.receiveShadow = rim.castShadow = liq.receiveShadow = true; o.add(rim, liq); }
      world.add(o); return o; });
    this.fogStep(1);
  },
  h(x, y) { const G = this.G, i = Math.min(G - 1, Math.max(0, Math.round(x * this.res))), j = Math.min(G - 1, Math.max(0, Math.round(y * this.res))); return Math.max(-.12, Math.min(.35, this.H[j * G + i])); },
  fogStep(k) { let ch = false; for (let i = 0; i < N * N; i++) { const t = vis[i] ? 1 : seen[i] ? .5 : 0, c = fogCur[i]; if (Math.abs(t - c) > .004) { fogCur[i] = c + (t - c) * k; ch = true; } } if (!ch) return; // soft edges
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, l = x ? 1 : 0, r = x < N - 1 ? 1 : 0, u = y ? N : 0, d = y < N - 1 ? N : 0; fogBuf[i * 4] = Math.max(0, (fogCur[i] * 4 + (fogCur[i - l] + fogCur[i + r] + fogCur[i - u] + fogCur[i + d]) * 2 + fogCur[i - l - u] + fogCur[i + r - u] + fogCur[i - l + d] + fogCur[i + r + d]) / 16) * 255; } fogTex.needsUpdate = true; },
  pool(k, f, low = '') { return pools[k + f + low] ||= geo(k, f, low).map(g => { const m = inst(g, matW, k in BUILDS ? 64 : 260, 1); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); return m; }); },
  bit(x, y, z, vx, vy, vz, r, life, c, grow = 0, g = 0) { if (this.parts.length > 820) return; const R = c >> 16, G = c >> 8 & 255, B = c & 255; this.parts.push({ x, y, z, vx, vy, vz, r, life, t: 0, c, grow, g, a: Math.random() * 6.28, k: g ? 0 : Math.max(R, G, B) - Math.min(R, G, B) > 95 ? 2 : 1 }); },
  flash(x, y, z, r, life, c) { this.beams.push({ f: 1, x, y, z, r, life, t: 0, c }); },
  line(a, b, w, life, c) { this.beams.push({ a, b, w, life, t: 0, c }); },
  boom(x, z, s, y = .3) {
    const q = Math.random; this.flash(x, y + .4, z, s * 2, .18, 0x7a4520); this.flash(x, y + .3, z, s * .9, .08, 0x9a8a78); if (y < 1) { this.beams.push({ f: 2, x, z, r: s * 4.2, life: .5, t: 0, c: 0xff8a40 }); if (s > .9) this.beams.push({ f: 3, x, z, r: s * 3, life: .4, t: 0, c: 0xffe0c0 }); }
    for (let i = 0; i < 4 + s * 7; i++) { const a = q() * 6.28, v = q() * 1.7 * s; this.bit(x, y + q() * .3 * s, z, Math.cos(a) * v, .8 + q() * 2 * s, Math.sin(a) * v, (.22 + q() * .3) * Math.sqrt(s), .3 + q() * .35, i % 3 ? 0xff8b3a : 0xffd873, 1.4); }
    for (let i = 0; i < 3 + s * 6; i++) { const a = q() * 6.28, r = .3 * s; this.bit(x + Math.cos(a) * r, y + .2, z + Math.sin(a) * r, Math.cos(a) * .6 * s, .7 + q() * 1.2, Math.sin(a) * .6 * s, (.28 + q() * .3) * Math.sqrt(s), 1.1 + q() * 1.5, i % 2 ? 0x3a3436 : 0x6b625f, 1.7); }
    for (let i = 0; i < 3 + s * 5; i++) { const a = q() * 6.28, v = 2 + q() * 4; this.bit(x, y + .2, z, Math.cos(a) * v, 2.5 + q() * 3.5, Math.sin(a) * v, .025 + q() * .05 * s, .9, 0x2c2628, 0, 10); }
    if (y < 1) { for (let i = 0; i < 4 * s; i++) { const a = q() * 6.28; this.bit(x, .15, z, Math.cos(a) * 2.6 * s, .25, Math.sin(a) * 2.6 * s, .25, .7, this.dustC, 1.6); } this.scorch.push([x, z, s * (1 + q() * .5), q() * 6]); if (this.scorch.length > 88) this.scorch.shift(); }
  },
  mem: new Map(), later: [], box: [0, 0, 999, 999], shots: new WeakMap(), drawn: 0,
  crew(id) { const G = this.mem.get(id); return G && G.t > this.anim - .5 ? G.m : null; },
  after(d, e) { if (this.later.length < 260) this.later.push([this.anim + d, e]); },
  // it stays where it fell
  bleed(x, z, r, n = 9) { const q = Math.random; this.gore.push([x + (q() - .5) * .3, z + (q() - .5) * .3, r * (1 + q() * 1.1), q() * 6.28, this.anim]); if (this.gore.length > 296) this.gore.shift(); if (this.parts.length > 700) return; for (let i = 0; i < n; i++) { const a = q() * 6.28, v = .6 + q() * 2.6; this.bit(x, .35, z, Math.cos(a) * v, 1.4 + q() * 2.8, Math.sin(a) * v, .025 + q() * .055, .7 + q() * .5, i % 4 ? 0x7a0a08 : 0x2a0504, 0, 9); } for (let i = 0; i < 2; i++) this.bit(x, .3, z, (q() - .5) * .8, .5, (q() - .5) * .8, .13, .55, 0x540c0a, 1.6); },
  lose(k, m) { // one member of a platoon is knocked out
    if (this.parts.length > 560) return; const c = UNITS[k].c; if (c === 'inf') this.bleed(m.x, m.z, .5, 7); else { if (c === 'veh') this.bleed(m.x + .3, m.z, .45, 4); this.boom(m.x, m.z, .72, c === 'air' ? 2.6 : .3); } },
  event(e) {
    const crew = e.s ? this.crew(e.s) : null; if (crew && (e.e === 'shot' || e.e === 'muz')) {
      const B = this.box; if ((e.x < B[0] || e.x > B[2] || e.y < B[1] || e.y > B[3]) && (e.tx === undefined || e.tx < B[0] || e.tx > B[2] || e.ty < B[1] || e.ty > B[3])) return;
      const aim = e.g ? this.crew(e.g) : null, few = e.w === 'mg' || e.w === 'flak' || e.w === 'fire' ? Math.min(crew.length, this.drawn > 90 ? 1 : 2) : crew.length, o = Math.random() * crew.length | 0;
      for (let i = 0; i < few; i++) { const m = crew[(o + i) % crew.length], t = aim && aim[Math.random() * aim.length | 0]; m.f = this.anim + i * .07; this.after(i * .07 + (few > 2 ? Math.random() * .06 : 0), { ...e, s: 0, x: m.x, y: m.z, tx: t ? t.x : e.tx === undefined ? undefined : e.tx + (Math.random() - .5) * .7, ty: t ? t.z : e.ty === undefined ? undefined : e.ty + (Math.random() - .5) * .7 }); } return; }
    if (e.e === 'boom' && e.k && UNITS[e.k] && this.parts.length < 420) for (let i = 1; i < Math.min(4, PLATOON[UNITS[e.k].role] || 1); i++) this.after(.05 + i * .06, { e: 'boom', w: e.w, ta: e.ta, x: e.x + (Math.random() - .5) * 1.3, y: e.y + (Math.random() - .5) * 1.3 });
    if (e.e === 'die' && !e.b) { const L = this.crew(e.id); this.mem.delete(e.id); if (L && !e.sold) { L.forEach((m, i) => i ? this.after(Math.random() * .35, { e: 'lose', k: e.k, m }) : this.lose(e.k, m)); return; } }
    if (e.e === 'lose') { this.lose(e.k, e.m); return; }
    const B = this.box, on = (x, y) => x > B[0] && x < B[2] && y > B[1] && y < B[3] && (demo || inb(x, y) && vis[idx(x, y)]), q = Math.random;
    if (e.e === 'shot') { if (!on(e.x, e.y) && !on(e.tx, e.ty)) return; const y0 = e.fa ? 3 : .55, y1 = e.ta ? 3 : .3;
      if (e.w === 'beam') { this.line([e.x, .72, e.y], [e.tx, y1, e.ty], .16, .34, 0x7ffff0); this.line([e.x, .72, e.y], [e.tx, y1, e.ty], .06, .4, 0xffffff); this.flash(e.tx, .5, e.ty, 1.3, .34, 0x7ffff0); this.boom(e.tx, e.ty, .5); }
      else if (e.w === 'fire') { const l = Math.hypot(e.tx - e.x, e.ty - e.y) || 1; for (let i = 0; i < 3; i++) { const k = q() * .3 + .1; this.bit(e.x + (e.tx - e.x) * k, .4, e.y + (e.ty - e.y) * k, (e.tx - e.x) / l * 6 + q() - .5, .4 + q(), (e.ty - e.y) / l * 6 + q() - .5, .1, .4, i ? 0xff8b3a : 0xffd873, 2); } this.flash(e.tx, .4, e.ty, .8, .15, 0xff8030); }
      else if (e.w === 'sap') { this.boom(e.tx + (e.x - e.tx) * .4, e.ty + (e.y - e.ty) * .4, 1); }
      else if (e.w === 'snipe') { this.line([e.x, .3, e.y], [e.tx, .4, e.ty], .03, .25, 0xffffff); this.flash(e.x, .3, e.y, .5, .1, 0xffffff); }
      else { const jx = e.tx + (q() - .5) * .5, jz = e.ty + (q() - .5) * .5; this.line([e.x, y0, e.y], [jx, y1, jz], .035, .07, e.w === 'flak' ? 0xffb060 : 0xffe7a0); this.flash(e.x + (e.tx - e.x) * .07, y0, e.y + (e.ty - e.y) * .07, .35, .06, 0xffd070); if (q() < .4) this.bit(jx, y1, jz, 0, .8, 0, .07, .3, 0xcbb5a8, 1); if (e.ta) this.bit(jx, y1 + q() * .4, jz, 0, 0, 0, .13, .4, 0x55474d, 1); } }
    else if (e.e === 'muz' && on(e.x, e.y)) this.flash(e.x + Math.cos(e.a) * .9, e.fa ? 3 : .65, e.y + Math.sin(e.a) * .9, e.w === 'art' ? .9 : .5, .1, 0xc09050);
    else if (e.e === 'boom' && on(e.x, e.y)) { this.boom(e.x, e.y, e.w === 'big' ? 1.7 : e.w === 'art' ? .95 : e.w === 'gun' ? .45 : .4, e.ta ? 3 : .3); if (e.w === 'big') camS.shake = Math.max(camS.shake, .28); }
    else if (e.e === 'die' && on(e.x, e.y)) { if (e.sold) return; const inf = UNITS[e.k]?.c === 'inf'; if (inf) this.bleed(e.x, e.y, .55);  else { this.boom(e.x, e.y, e.b ? 1 + e.s * .5 : 1, UNITS[e.k]?.c === 'air' ? 2.6 : .3); for (let i = 0; i < (e.b ? 14 : 6); i++) this.bit(e.x + (q() - .5) * e.s, .5, e.y + (q() - .5) * e.s, (q() - .5) * 5, 3 + q() * 3, (q() - .5) * 5, .1 + q() * .1, 1, 0x4b3f4a, 0, 9); if (e.b) { camS.shake = .2; for (let i = 0; i < e.s * 2; i++) this.scorch.push([e.x + (q() - .5) * e.s, e.y + (q() - .5) * e.s, 1.2, q() * 6]); while (this.scorch.length > 88) this.scorch.shift(); } } }
    else if (e.e === 'emp') { for (let i = 0; i < 40; i++) { const a = i * .157; this.line([e.x + Math.cos(a) * 5, .1, e.y + Math.sin(a) * 5], [e.x + Math.cos(a) * 5 * q(), 1 + q(), e.y + Math.sin(a) * 5 * q()], .05, .3 + q() * .4, 0x8fd8ff); } this.flash(e.x, 1, e.y, 9, .4, 0x7fc8ff); }
    else if (e.e === 'sun') { this.line([e.x - 6, 40, e.y - 12], [e.x, 0, e.y], 1.1, .2, 0xffe9a0); this.line([e.x - 6, 40, e.y - 12], [e.x, 0, e.y], .4, .2, 0xffffff); this.flash(e.x, .5, e.y, 5, .2, 0xffd880); camS.shake = .12; }
    else if (e.e === 'quake') { camS.shake = .8; for (let i = 0; i < 46; i++) { const a = q() * 6.28, r = q() * 6.5; this.bit(e.x + Math.cos(a) * r, .2, e.y + Math.sin(a) * r, 0, 3 + q() * 4, 0, .2 + q() * .3, 1.1, i % 2 ? 0x86706f : 0xd8b8a4, .5, 9); } this.flash(e.x, .4, e.y, 10, .3, 0xffa060); }
    else if (e.e === 'cap' && on(e.x, e.y)) for (let i = 0; i < 18; i++) this.bit(e.x + Math.cos(i * .35) * 1.3, .3, e.y + Math.sin(i * .35) * 1.3, 0, 2.2, 0, .09, .9, colourOf(e.p));
    else if (e.e === 'rank' && on(e.x, e.y)) for (let i = 0; i < 8; i++) this.bit(e.x + Math.cos(i * .785) * .4, .5, e.y + Math.sin(i * .785) * .4, 0, 1.6, 0, .07, .7, 0xffe070);
    else if (e.e === 'built' && on(e.x, e.y)) for (let i = 0; i < 14; i++) this.bit(e.x + Math.cos(i * .45) * 1.2, .2, e.y + Math.sin(i * .45) * 1.2, Math.cos(i * .45), .4, Math.sin(i * .45), .16, .8, 0xe6d6cc, 1);
  },
  mark(x, y, c) { this.marks.push({ x, y, c, t: 0 }); },
  draw(al, dt, sel, ui) {
    this.anim += dt; const T = this.anim; this.fogStep(Math.min(1, dt * 6));
    for (const k in pools) for (const m of pools[k]) m.count = 0;
    this.fxAll ||= [this.puff, this.smoke, this.fire, this.glow, this.lite, this.shock, this.beam, this.shell, this.blood, this.burn, this.shade, this.disc, this.ring, this.wide, this.huge, this.barB, this.barF]; for (const m of this.fxAll) m.count = 0; uni.time.value = T;
    camS.shake = Math.max(0, camS.shake - dt * .8); uni.mapN.value = N;
    const pitch = .9, sx = (Math.random() - .5) * camS.shake, h = Math.sin(pitch) * camS.d, b = Math.cos(pitch) * camS.d;
    cam.position.set(camS.x + sx, h, camS.z + b + sx); cam.lookAt(camS.x + sx, 0, camS.z + sx); cam.updateMatrixWorld();
    const p = this.sky.p; sun.position.set(camS.x + p[0] * 40, p[1] * 40, camS.z + p[2] * 40); sun.target.position.set(camS.x, 0, camS.z); const e = camS.d * .95, sc = sun.shadow.camera; if (sc.right !== e) { sc.left = sc.bottom = -e; sc.right = sc.top = e; sc.near = 1; sc.far = 110; sc.updateProjectionMatrix(); }
    const bar = (x, y, z, w, f, c) => { if (this.barB.count > 415) return; const q = cam.quaternion, X = x - w / 2; M4.compose(V3.set(X - .04, y, z), q, SC.set(w + .08, .17, 1)); this.barB.setMatrixAt(this.barB.count++, M4); M4.compose(V3.set(X, y, z), q, SC.set(Math.max(.01, w * f), .1, 1)); this.barF.setColorAt(this.barF.count, K.set(c).convertSRGBToLinear()); this.barF.setMatrixAt(this.barF.count++, M4); };
    const ring = (x, z, r, c, y = .08) => { if (r > 10) { if (this.huge.count > 10) return; this.huge.setColorAt(this.huge.count, K.set(c).convertSRGBToLinear()); put(this.huge, x, y, z, 0, r); return; } if (r > 1.9) { if (this.wide.count > 14) return; this.wide.setColorAt(this.wide.count, K.set(c).convertSRGBToLinear()); put(this.wide, x, y, z, 0, r); return; } if (this.ring.count > 418) return; this.ring.setColorAt(this.ring.count, K.set(c).convertSRGBToLinear()); put(this.ring, x, y, z, 0, r); };
    const hpc = f => f > .6 ? 0x5fe3a0 : f > .3 ? 0xffc94a : 0xff5a4a;
    for (const b of S.B) { const mine = ally(b.p) || demo; if (!mine && !b.sn) continue; const f = fac(b.p), P = this.pool(b.k, f), x = cx(b), z = cy(b), d = def(b), g = Math.min(1, .12 + b.c * .88);
      put(P[0], x, 0, z, 0, 1, g, 1); put(this.shade, x, .03, z, 0, d.s * .72, 1, d.s * .72); if (P[1] && b.c >= 1) put(P[1], x, 0, z, b.ta || 0);
      const s = sel.has(b.id), fr = b.hp / d.hp, lit = mine || vis[idx(x, z)]; if (s) ring(x, z, d.s * .78, 0xf6ece6); if (b.cp && b.cp < 110) bar(x, 1.8 + d.s * .55, z, 1.2, b.cp / 110, 0xffd76a); if (lit && b.cg) for (let i = 0; i < b.cg.length; i++) bar(x - .5 + i * .22, 2.1 + d.s * .4, z, .13, 1, colourOf(b.p)); if (b.em > S.t && Math.random() < dt * 12) this.line([x, .3, z], [x + Math.random() - .5, 1.4, z + Math.random() - .5], .04, .12, 0x8fd8ff); if (lit && (s || fr < .98)) bar(x, 1.4 + d.s * .55, z, d.s * .75, b.c < 1 ? b.c : fr, b.c < 1 ? 0x35d0c0 : hpc(fr));
      if (lit && b.c >= 1 && fr < .5 && Math.random() < dt * 7) this.bit(x + (Math.random() - .5) * d.s * .6, 1, z + (Math.random() - .5) * d.s * .6, .2, 1.3, 0, .2, 1.4, fr < .25 && Math.random() < .5 ? 0xff8b3a : 0x4c3e44, 1.2);
      if (lit && b.c < 1 && Math.random() < dt * 8) this.bit(x + (Math.random() - .5) * d.s, .2, z + (Math.random() - .5) * d.s, 0, .5, 0, .13, .6, 0xe6d6cc, 1);
      if (b.k === 'factory' && b.q.length && lit && Math.random() < dt * 5) this.bit(x + 1.05, 2.3, z - 1, .15, .8, 0, .14, 1.5, 0xb9a9a6, 1.3); }
    { const c = [[0, 0], [innerWidth, 0], [0, innerHeight], [innerWidth, innerHeight]].map(p => this.ground(...p)); this.box = [Math.min(...c.map(p => p[0])) - 3, Math.min(...c.map(p => p[1])) - 3, Math.max(...c.map(p => p[0])) + 3, Math.max(...c.map(p => p[1])) + 4]; }
    if (this.later.length) { const go = this.later.filter(l => l[0] <= T); this.later = this.later.filter(l => l[0] > T); for (const l of go) this.event(l[1]); }
    const lo = this.drawn > (this.low ? 34 : 46) || camS.d > 44 || !vq.shadow ? 'l' : ''; this.low = lo; let drawn = 0; const Bx = this.box, turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * Math.min(1, k);
    for (const u of S.U) { const x = u.px + (u.x - u.px) * al, z = u.py + (u.y - u.py) * al; if (x < Bx[0] || x > Bx[2] || z < Bx[1] || z > Bx[3] || !ally(u.p) && !demo && (!vis[idx(x, z)] || u.hd)) continue;
      const d = UNITS[u.k], P = this.pool(u.k, fac(u.p), lo), air = d.c === 'air', inf = d.c === 'inf', mv = Math.abs(u.x - u.px) + Math.abs(u.y - u.py) > .01, fr = Math.max(0, u.hp / def(u).hp), full = PLATOON[d.role] || 1, want = Math.max(1, Math.ceil(full * fr - .001));
      let G = this.mem.get(u.id); if (!G || G.t < T - 1) { G = { m: [], h: u.a, t: T, fresh: 1 }; this.mem.set(u.id, G); } else G.fresh = 0; G.t = T; G.h = turn(G.h, u.a, dt * 3.5);
      while (G.m.length > want) this.lose(u.k, G.m.pop()); const F = FORM[Math.min(5, full)], gap = air ? 1.5 : d.role === 'heavy' ? 1.25 : inf ? .82 : 1, ch = Math.cos(G.h), sh = Math.sin(G.h);
      const sc = inf ? .96 : air ? .86 : full === 1 ? 1.12 : d.role === 'heavy' ? .98 : .84, tg = u.tg ? get(u.tg) : null, sel1 = sel.has(u.id);
      for (let i = 0; i < want; i++) { let m = G.m[i]; const f = F[i], ox = (f[0] * ch - f[1] * sh) * gap, oz = (f[0] * sh + f[1] * ch) * gap; let tx = x + ox, tz = z + oz; if (!air && full > 1 && blocked(tx, tz, d.hov)) { tx = x + ox * .4; tz = z + oz * .4; if (blocked(tx, tz, d.hov)) { tx = x; tz = z; } }
        if (!m) { m = G.m[i] = { x: G.fresh ? tx : x, z: G.fresh ? tz : z, a: u.a, v: u.ta, f: -9, r: Math.random() * 6 }; } const k = Math.min(1, dt * (mv ? 5.5 : 4)), dx = (tx - m.x) * k, dz = (tz - m.z) * k; if (Math.abs(tx - m.x) + Math.abs(tz - m.z) > 5) { m.x = tx; m.z = tz; } else { m.x += dx; m.z += dz; }
        const sp = hyp(dx, dz) / Math.max(dt, .001), go = mv || sp > .5; m.a = turn(m.a, sp > .35 ? Math.atan2(dz, dx) : inf && tg && !mv ? Math.atan2(cy(tg) - m.z, cx(tg) - m.x) : u.a, dt * (inf ? 9 : 5)); m.v = turn(m.v, tg && (!mv || !inf) ? Math.atan2(cy(tg) - m.z, cx(tg) - m.x) : m.a, dt * 7);
        const mx = m.x, mz = m.z, y0 = this.h(mx, mz) + .02; drawn++; let y = y0;
        if (air) { y = 2.75 + (i % 2) * .22 + Math.sin(T * 2 + m.r) * .08; put(P[0], mx, y, mz, go ? m.a : m.v, sc, sc, sc, go ? -.16 : 0); put(this.shade, mx, .05, mz, m.a, .62, 1, .5); if (P[1]) { const q = u.k === 'crane' ? 1.15 : .88; put(this.disc, mx, y + .43, mz, T * 9 + m.r, q, 1, q); put(P[1], mx, y, mz, u.k === 'swift' ? m.a : T * 26 + m.r, sc); } }
        else if (inf) { if (go) y += Math.abs(Math.sin(T * 11 + m.r)) * .05; put(this.shade, mx, y0 + .02, mz, 0, .42, 1, .42); put(P[0], mx, y, mz, go ? m.a : m.v, sc); }
        else { put(this.shade, mx, y0 + .02, mz, m.a, .88 * sc, 1, .62 * sc); const kick = Math.max(0, 1 - (T - m.f) / .2) * (T >= m.f ? .1 : 0); put(P[0], mx, y, mz, m.a, sc, sc, sc, go ? Math.sin(T * 9 + m.r) * .012 : 0); if (P[1]) put(P[1], mx - Math.cos(m.v) * kick, y, mz - Math.sin(m.v) * kick, m.v, sc);
          if (go && !d.hov && hyp(mx - (m.tx ?? -9), mz - (m.tz ?? -9)) > .75) { m.tx = mx; m.tz = mz; const i = this.tyreN++ % 1400, c = this.tyre.count; this.tyre.count = i; put(this.tyre, mx, y + .015, mz, m.a, .42, 1, .36 * sc + .04); this.tyre.count = Math.max(c, i + 1); this.tyreN2 = 1; }
          if (go && Math.random() < dt * (drawn > 60 ? 1.5 : 3.5)) this.bit(mx - Math.cos(m.a) * .55, .1, mz - Math.sin(m.a) * .55, 0, .35, 0, .09, .7, this.dustC, 1.3); if (d.hov && go && Math.random() < dt * 9 && br3(this, mx, mz)) this.bit(mx - Math.cos(m.a) * .5, .05, mz - Math.sin(m.a) * .5, 0, .9, 0, .1, .5, 0x6a6e66, 1); }
        if (sel1) ring(mx, mz, inf ? .36 : full === 1 ? .8 : d.role === 'heavy' ? .72 : .58, 0x35d0c0); }
      if (u.hd && !demo) ring(x, z, FOOT[d.role] + .35, 0xb48cff); if (u.em > S.t && Math.random() < dt * 14) this.line([x, .2, z], [x + Math.random() - .5, 1.1, z + Math.random() - .5], .04, .1, 0x8fd8ff); if (u.od > S.t && Math.random() < dt * 8) this.bit(x, .6, z, 0, 1.2, 0, .06, .5, 0xffd76a);
      const by = air ? 3.7 : inf ? 1.15 : 1.5, w = full > 1 ? 1.25 : 1; if (u.cg) for (let i = 0; i < u.cg.length; i++) bar(x - .5 + i * .18, by + .32, z, .11, 1, 0xf6ece6); if (sel1 || fr < .98) bar(x, by, z, w, fr, hpc(fr));
      for (let i = 0; i < u.rk; i++) bar(x - .2 + i * .2, by + .2, z, .12, 1, 0xffe070); }
    this.drawn = drawn; if (T - (this.swept || 0) > 5) { this.swept = T; for (const [id, G] of this.mem) if (G.t < T - 5) this.mem.delete(id); }
    this.beds.forEach((o, i) => { const r = S.R[i], f = r.amt / 11000; o.visible = r.amt > 0; o.children.forEach((c, j) => c.visible = j < 2 || f > j / 14); });
    for (const j of S.J) { if (S.t < j.a) continue; const q0 = Math.min(1, (S.t + al - j.a) / (j.b - j.a)), D = hyp(j.tx - j.x, j.ty - j.y), y0 = j.fa ? 2.8 : .6, y1 = j.ta ? 2.8 : .3; let O = this.shots.get(j); if (!O) { const L = this.crew(j.s); O = (L || [{ x: j.x, z: j.y }]).slice(0, 4).map((m, i) => [m.x - j.x, m.z - j.y, i ? (Math.random() - .5) * 1.2 : 0, i ? (Math.random() - .5) * 1.2 : 0]); this.shots.set(j, O); }
      for (let i = 0; i < O.length; i++) { const q = Math.min(1, Math.max(0, q0 * (1 + i * .05) - i * .05)), o = O[i], x = j.x + o[0] + (j.tx + o[2] - j.x - o[0]) * q, z = j.y + o[1] + (j.ty + o[3] - j.y - o[1]) * q; if (x < Bx[0] || x > Bx[2] || z < Bx[1] || z > Bx[3] || !demo && !vis[idx(x, z)]) continue; const y = y0 + (y1 - y0) * q + Math.sin(q * Math.PI) * (j.w === 'art' ? D * .32 : j.w === 'at' ? .3 : .05);
        put(this.shell, x, y, z, Math.atan2(j.ty - j.y, j.tx - j.x), j.w === 'art' ? 1.3 : .9); if (j.w === 'at' || j.w === 'art') { if (Math.random() < dt * (O.length > 2 ? 16 : 34)) this.bit(x, y, z, 0, .1, 0, .07, .5, 0xd9cdc8, 1.5); this.glowAt(x, y, z, .26, 0xffa050); } else this.glowAt(x, y, z, .3, 0xffd080); } }
    for (const e of S.E) { const q = (S.t + al - e.t) / TPS, c = colourOf(e.p), r = POWERS[e.k].r;
      if ((e.k === 'strike' || e.k === 'carpet') && q < 5) { const P = this.pool('jet', fac(e.p))[0], s = (q - 2.6) * 16; put(P, e.x + Math.cos(e.a) * s, 5.2, e.y + Math.sin(e.a) * s, e.a, 1.3); }
      if ((e.k === 'drop' || e.k === 'armour') && q < 5) { const P = this.pool('jet', S.P[e.p].f)[0], s = (q - 2) * 13; put(P, e.x + s, 6, e.y, 0, 1.6); }
      if (e.p === 0 || q > 1) if (q < (e.k === 'super' ? e.f === 2 ? 20 : 9 : e.k === 'burn' ? 11.5 : e.k === 'barrage' ? 8 : 6)) ring(e.x, e.y, r * (1 + Math.sin(T * 5) * .03), e.k === 'mend' ? 0x5fe3a0 : e.k === 'sweep' ? 0x35d0c0 : c);
      if (e.k === 'burn' && q > 1.5 && q < 11.5) for (let i = 0; i < 2; i++) { const a = Math.random() * 6.28, l = Math.sqrt(Math.random()) * 5; this.bit(e.x + Math.cos(a) * l, .1, e.y + Math.sin(a) * l, 0, 1.5 + Math.random(), 0, .22, .6, Math.random() < .5 ? 0xff7a2a : 0xffc850, .6); if (Math.random() < .1) this.bit(e.x + Math.cos(a) * l, 1, e.y + Math.sin(a) * l, .4, 1.5, 0, .3, 1.6, 0x4c3e44, 1.5); }
      if (e.k === 'super' && e.f === 2 && q > 2.5 && q < 20) for (let i = 0; i < 5; i++) { const a = Math.random() * 6.28, l = 2 + Math.sqrt(Math.random()) * 5; this.bit(e.x + Math.cos(a) * l, Math.random() * 3, e.y + Math.sin(a) * l, -Math.sin(a) * 9, .6, Math.cos(a) * 9, .3 + Math.random() * .3, .8, i % 2 ? 0xe9d9cc : 0xc9b0a4, .8); }
      if (e.k === 'mend' && q < 6 && Math.random() < dt * 25) { const a = Math.random() * 6.28, l = Math.random() * 5; this.bit(e.x + Math.cos(a) * l, .2, e.y + Math.sin(a) * l, 0, 1.4, 0, .07, .9, 0x7ff0b4); } }
    const bill = (m, p, s, o) => { if (m.count >= m.instanceMatrix.count) return; Q.setFromAxisAngle(V3.set(0, 0, 1), p.a + p.t * .5); Q.premultiply(cam.quaternion); M4.compose(V3.set(p.x, p.y, p.z), Q, SC.set(s, s, s)); m.geometry.attributes.op.setX(m.count, o); m.setColorAt(m.count, K.set(p.c).convertSRGBToLinear()); m.setMatrixAt(m.count++, M4); };
    for (const p of this.parts) { p.t += dt; const q = p.t / p.life; if (q >= 1) continue; p.vy -= p.g * dt; if (p.k === 1) { p.vx *= 1 - dt * 1.8; p.vz *= 1 - dt * 1.8; } p.x += p.vx * dt; p.y = Math.max(.05, p.y + p.vy * dt); p.z += p.vz * dt;
      if (!p.k) { this.puff.setColorAt(Math.min(199, this.puff.count), K.set(p.c).convertSRGBToLinear()); put(this.puff, p.x, p.y, p.z, p.t * 9 + p.r * 40, p.r * (q > .7 ? (1 - q) / .3 : 1)); } else if (p.k === 1) bill(this.smoke, p, p.r * (1.3 + p.grow * 1.5 * Math.sqrt(q)), Math.min(1, q * 9) * Math.pow(1 - q, 1.3) * .8); else bill(this.fire, p, p.r * (1.1 + p.grow * q), Math.pow(1 - q, .9) * .5); }
    this.parts = this.parts.filter(p => p.t < p.life);
    for (const b of this.beams) { b.t += dt; const q = 1 - b.t / b.life; if (q <= 0) continue; if (b.f === 2) { this.lite.setColorAt(Math.min(79, this.lite.count), K.set(b.c).multiplyScalar(q * .8)); put(this.lite, b.x, .06, b.z, 0, b.r, 1, b.r); continue; } if (b.f === 3) { this.shock.setColorAt(Math.min(23, this.shock.count), K.set(b.c).multiplyScalar(q * .7)); const r = b.r * (1.15 - q); put(this.shock, b.x, .3, b.z, 0, r, 1, r); continue; } if (b.f) { this.glowAt(b.x, b.y, b.z, b.r * (.6 + q * .4), b.c, q); continue; } if (this.beam.count > 418) break; const [x, y, z] = b.a, [X, Y, Z] = b.b, l = Math.hypot(X - x, Y - y, Z - z); this.beam.setColorAt(this.beam.count, K.set(b.c).multiplyScalar(q)); Q.setFromUnitVectors(V3.set(1, 0, 0), SC.set((X - x) / l, (Y - y) / l, (Z - z) / l)); M4.compose(V3.set((x + X) / 2, (y + Y) / 2, (z + Z) / 2), Q, SC.set(l, b.w, b.w)); this.beam.setMatrixAt(this.beam.count++, M4); }
    this.beams = this.beams.filter(b => b.t < b.life);
    for (const g of this.gore) { const q = Math.min(1, (T - g[4]) * 1.6), k = g[2] * (1 - (1 - q) ** 3); put(this.blood, g[0], .04, g[1], g[3], k, 1, k); }
    for (const [x, z, r, a] of this.scorch) put(this.burn, x, .05, z, a, r, 1, r);
    for (const m of this.marks) { m.t += dt * 2; if (m.t < 1) ring(m.x, m.y, 1.1 - m.t * .8, m.c, .15); } this.marks = this.marks.filter(m => m.t < 1);
    if (ui) ui(ring);
    const all = [...this.fxAll]; for (const k in pools) all.push(...pools[k]);
    for (const m of all) { m.visible = m.count > 0; if (!m.count) continue; m.instanceMatrix.updateRange.count = m.count * 16; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) { m.instanceColor.updateRange.count = m.count * 3; m.instanceColor.needsUpdate = true; } const o = m.geometry.attributes.op; if (o) { o.updateRange.count = m.count; o.needsUpdate = true; } } if (this.tyreN2) { this.tyre.instanceMatrix.needsUpdate = true; this.tyreN2 = 0; }
    POST.render(scene, cam, T);
  },
  glowAt(x, y, z, r, c, q = 1) { if (this.glow.count > 198) return; this.glow.setColorAt(this.glow.count, K.set(c).multiplyScalar(q)); M4.compose(V3.set(x, y, z), cam.quaternion, SC.set(r, r, r)); this.glow.setMatrixAt(this.glow.count++, M4); },
  ground(px, py) { V3.set(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2, .5).unproject(cam).sub(cam.position); const t = -cam.position.y / V3.y; return [cam.position.x + V3.x * t, cam.position.z + V3.z * t]; },
  screen(x, y, z) { V3.set(x, y, z).project(cam); return [(V3.x + 1) / 2 * innerWidth, (1 - V3.y) / 2 * innerHeight]; },
  icon(k, f) { // card pictures are renders of the real models
    const id = k + f; if (icons[id]) return icons[id];
    if (!this.ic) { const s = new THREE.Scene(), l = new THREE.DirectionalLight(0xfff0dd, 3.2); l.position.set(3, 6, 4); s.add(l, new THREE.HemisphereLight(0xdfe6ff, 0x8a3a2a, 1.7)); const r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setSize(216, 168); r.outputEncoding = THREE.sRGBEncoding; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.9; this.ic = { s, r, c: new THREE.PerspectiveCamera(24, 144 / 112, .1, 50) }; }
    const { s, r, c } = this.ic, ms = geo(k, f).map(g => new THREE.Mesh(g, matPlain)); ms.forEach(m => { m.rotation.y = k in BUILDS ? .5 : -.55; s.add(m); });
    const z = k in BUILDS ? BUILDS[k].s * 1.55 + (k === 'mast' ? 3.4 : k === 'super' || k === 'aatower' ? 1.5 : .6) : UNITS[k].c === 'inf' ? 1.35 : UNITS[k].c === 'air' ? (UNITS[k].role === 'gunship' ? 2.6 : 3.2) : k === 'anvil' ? 2.7 : 2.2, y = UNITS[k]?.c === 'air' ? .1 : k === 'mast' ? 1.35 : k in BUILDS ? .35 + BUILDS[k].s * .13 : UNITS[k].c === 'inf' ? .33 : .42;
    c.position.set(z * 1.2, y + z * 1.05, z * 1.75); c.lookAt(0, y, 0); r.render(s, c); ms.forEach(m => s.remove(m)); return icons[id] = r.domElement.toDataURL();
  },
};
