// Salt Meridian: touch controls, panels, menus, sound and the main loop.
{
const $ = i => document.getElementById(i), hud = $('hud'), cv = $('c'), esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
let sel = new Set(), groups = [[], [], []], tab = '', aim = null, boxOn = false, advance = true, playing = false, paused = true, acc = 0, last = 0, hudT = 0, saveT = 0, cloudT = 0, lastHit = -99, screen = 'home', cfg = { snd: 1, hq: 1, spd: 1 }, prog = {}, pick = { map: 'flats', f: 0, c: -1, e: 1, ec: -1, d: 1, n: 1, camp: 0 }, losses = {}, radioQ = [], radioT = 0, tips = {}, panned = 0, zoomed = 0;
const P0 = () => S.P[ME], selU = () => S.U.filter(u => sel.has(u.id)), selB = () => S.B.find(b => sel.has(b.id));

// ---------- sound: all synthesised ----------
let ac, nb, vol, lastS = {};
function wake() { if (!ac) try { ac = new (window.AudioContext || webkitAudioContext)(); nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; vol = ac.createGain(); vol.gain.value = .5; const c = ac.createDynamicsCompressor(); vol.connect(c); c.connect(ac.destination); } catch (e) {} if (ac && ac.state !== 'running') ac.resume().catch(() => {}); }
function noise(v, len, f0, f1, q = .7) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; s.buffer = nb; f.type = 'lowpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(f); f.connect(g); g.connect(vol); s.start(t, Math.random() * .4, len); }
function tone(v, len, f0, f1, type = 'triangle', at = 0) { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g); g.connect(vol); o.start(t); o.stop(t + len); }
const SND = { mg: v => noise(.16 * v, .07, 3200, 900), flak: v => noise(.2 * v, .09, 2000, 500), gun: v => { noise(.5 * v, .28, 1500, 90); tone(.4 * v, .2, 130, 42); }, at: v => noise(.28 * v, .45, 900, 2600, 2), art: v => { noise(.6 * v, .5, 700, 60); tone(.5 * v, .35, 90, 34); }, beam: v => tone(.22 * v, .35, 1500, 220, 'sawtooth'), boom: v => { noise(.6 * v, .6, 1100, 50); tone(.4 * v, .35, 100, 30); }, big: v => { noise(1 * v, 1.2, 900, 40); tone(.8 * v, .8, 80, 24); }, tap: () => tone(.12, .05, 620, 480), ok: () => { tone(.13, .08, 520, 560); tone(.13, .1, 780, 800, 'triangle', .07); }, no: () => tone(.15, .16, 190, 140, 'square'), ready: () => { tone(.14, .1, 440, 440); tone(.14, .16, 660, 660, 'triangle', .1); }, warn: () => { tone(.2, .18, 520, 390, 'square'); tone(.2, .18, 520, 390, 'square', .24); }, star: () => [523, 659, 784, 1047].forEach((f, i) => tone(.15, .22, f, f, 'triangle', i * .09)) };
SND.tur = SND.gun; SND.bomb = SND.art; SND.sap = SND.big; SND.snipe = v => noise(.4 * v, .3, 4000, 300); SND.fire = v => noise(.12 * v, .3, 700, 300); SND.quake = v => { noise(1 * v, 2, 200, 30); tone(.9 * v, 1.6, 60, 20); }; SND.radio = () => { noise(.05, .08, 5000, 3000); tone(.05, .06, 1200, 1200, 'square', .06); };
function play(k, x, y) { if (!ac || !cfg.snd || ac.state !== 'running') return; const n = performance.now(); if (n - (lastS[k] || 0) < (k === 'mg' || k === 'flak' ? 60 : 45)) return; let v = 1; if (x !== undefined) { if (!demo && !vis[idx(x, y)]) return; v = Math.max(0, 1 - hyp(x - camS.x, y - camS.z) / (camS.d * 1.1)); if (v < .05) return; if (demo) return; } lastS[k] = n; try { SND[k]?.(v); } catch (e) {} }
const buzz = n => { try { navigator.vibrate?.(n); } catch (e) {} };

// every order the player gives: carried out at once alone, or sent to everyone in a shared battle
const DO = {
  net: c => NET.queue(c),
  place(k, x, y) { if (!NET.on) return place(ME, k, x, y); if (buildState(ME, k) || !canPlace(ME, k, x, y)) return null; return this.net(['b', k, x, y]); },
  train(k) { if (!NET.on) return train(ME, k); if (trainState(ME, k)) return false; return this.net(['t', k]); },
  untrain(k) { return NET.on ? this.net(['c', k]) : untrain(ME, k); },
  pick(k) { return NET.on ? this.net(['k', k]) : pickPower(ME, k); },
  power(k, x, y) { if (!NET.on) return usePower(ME, k, x, y); if (powState(ME, k) !== 'ready' || (k === 'drop' || k === 'armour') && !vis[idx(x, y)] || k === 'ambush' && !seen[idx(x, y)]) return false; return this.net(['p', k, Math.round(x * 100) / 100, Math.round(y * 100) / 100]); },
  order(us, t, x = 0, y = 0, id = 0) { if (!us.length) return; if (NET.on) this.net(['o', t, Math.round(x * 100) / 100, Math.round(y * 100) / 100, id, us.map(u => u.id)]); else order(us, t, x, y, id); },
  rally(b, x, y) { if (NET.on) this.net(['r', b.id, Math.round(x * 10) / 10, Math.round(y * 10) / 10]); else { b.rx = x; b.ry = y; } },
  rep(b) { if (NET.on) this.net(['h', b.id]); else b.rep = b.rep ? 0 : 1; },
  sell(b) { if (NET.on) this.net(['s', b.id]); else sell(b); },
  unload(c) { if (NET.on) this.net(['u', c.id]); else unload(c); },
};
// ---------- messages ----------
function toast(t, hot) { const s = document.createElement('span'); s.textContent = t; if (hot) s.className = 'hot'; const T = $('toast'); for (const c of T.children) if (c.textContent === t) c.remove(); T.append(s); while (T.children.length > 3) T.firstChild.remove(); setTimeout(() => s.remove(), 2600); }
function events() {
  for (const e of EV) { view.event(e); if (!playing) continue;
    if (e.e === 'shot') play(e.w, e.x, e.y); else if (e.e === 'muz') play(e.w, e.x, e.y); else if (e.e === 'boom') play(e.w === 'big' ? 'big' : 'boom', e.x, e.y); else if (e.e === 'die') { play(e.b ? 'big' : 'boom', e.x, e.y); if (e.p === ME) { sel.delete(e.id); if (e.b && !e.sold) toast((e.k === 'super' ? SUPER[P0().f].n : BUILDS[e.k].n) + ' lost', 1); } }
    else if (e.e === 'hit' && e.p === ME && S.t - lastHit > 300) { lastHit = S.t; ping = [e.x, e.y, performance.now()]; toast(e.b ? 'Base under attack' : 'Hauler under attack', 1); play('warn'); buzz(60); }
    else if (e.e === 'built' && e.p === ME) { toast(e.k === 'drop' ? 'Reinforcements on the ground' : DP(ME)[e.k].n + ' ready'); play('ready'); }
    else if (e.e === 'ready' && e.p === ME) { play('ready'); if (UPGRADES[e.k]) toast(UPGRADES[e.k].n + ' done'); }
    else if (e.e === 'star' && e.p === ME) { toast('Command star earned. Pick a power.'); play('star'); buzz(40); }
    else if (e.e === 'pow' && foe(e.p, ME) && (POWERS[e.k].ai === 'hit')) { toast((e.k === 'super' ? SUPER[e.f].n : 'Enemy ' + POWERS[e.k].n.toLowerCase()) + ' incoming', 1); play('warn'); if (e.k === 'super') { ping = [e.x, e.y, performance.now()]; buzz(200); } }
    else if (e.e === 'superup' && foe(e.p, ME)) { toast('The enemy has finished a ' + SUPER[S.P[e.p].f].n, 1); play('warn'); }
    else if (e.e === 'cap') { if (e.p === ME) { toast(BUILDS[e.k].n + ' captured'); play('ready'); } else if (e.was === ME) { toast(BUILDS[e.k].n + ' taken by the enemy', 1); play('warn'); } }
    else if (e.e === 'quake') play('quake', e.x, e.y); else if (e.e === 'radio') radioQ.push(e);
    else if (e.e === 'wave' && S.vars.n) { toast('Enemy attack group on the move', 1); play('warn'); }
    else if (e.e === 'out') { toast(e.p === ME ? 'You are out. Watch the rest, or leave from the menu.' : NET.nameOf(e.p) + ' is out', e.p === ME); play('big'); if (e.p === ME) { sel.clear(); tab = ''; watching = true; } }
    else if (e.e === 'over') setTimeout(finish, 1300);
  } EV.length = 0;
}
let ping = null, watching = false;

// ---------- picking and orders ----------
function near(px, py) { // nearest thing to a fingertip, with a generous target
  let b = null, bs = 1e9; for (const L of [S.U, S.B]) for (const e of L) { if (!ally(e.p) && (L === S.U ? !vis[idx(e.x, e.y)] || e.hd : !e.sn)) continue; const [x, y] = view.screen(cx(e), L === S.B ? .5 : UNITS[e.k].c === 'air' ? 2.9 : .4, cy(e)), one = view.screen(cx(e) + 1, .4, cy(e))[0] - x, r = L === S.B ? one * BUILDS[e.k].s * .55 : Math.max(26, one * .6), d = hyp(x - px, y - py); if (d < r && d - (L === S.U ? 30 : 0) < bs) { bs = d - (L === S.U ? 30 : 0); b = e; } } return b;
}
let bark = ''; let lastTap = { t: 0, k: '' };
function tap(px, py) {
  wake(); const [x, y] = view.ground(px, py), e = near(px, py), us = selU(), now = performance.now();
  if (aim) { aimTo(x, y); return; }
  if (e && us.length) { // squads can climb into carriers and old blocks, surveyors can capture
    const inf = us.filter(u => UNITS[u.k].c === 'inf'), en = us.filter(u => UNITS[u.k].capt), room = (UNITS[e.k]?.cap || BUILDS[e.k]?.cap || 0) - (e.cg?.length || 0);
    if (en.length && isB(e) && e.p !== ME && !BUILDS[e.k].cap && e.k !== 'hq' && (S.P[e.p].nt || foe(e.p, ME))) { DO.order(en, 'c', 0, 0, e.id); const rest = us.filter(u => !en.includes(u)); if (rest.length && foe(e.p, ME) && us.length > en.length) DO.order(rest, 'am', cx(e), cy(e) + 2.5); view.mark(cx(e), cy(e), 0xffd76a); toast('Capturing ' + BUILDS[e.k].n.toLowerCase()); play('ok'); return; }
    if (inf.length && room > 0 && (e.p === ME && UNITS[e.k]?.cap || isB(e) && BUILDS[e.k].cap && (e.p === ME || S.P[e.p].nt)) && !(us.length === 1 && us[0] === e)) { DO.order(inf.slice(0, room), 'g', 0, 0, e.id); view.mark(cx(e), cy(e), 0x35d0c0); toast(inf.length > room ? 'Only room for ' + room : 'Climbing in'); play('ok'); return; }
    if (isB(e) && S.P[e.p].nt) { toast(BUILDS[e.k].n + ': ' + BUILDS[e.k].d); return; }
  }
  if (e && e.p === ME) {
    const dbl = now - lastTap.t < 380 && lastTap.k === e.k && !isB(e); lastTap = { t: now, k: e.k };
    if (isB(e) && us.length && e.hp >= def(e).hp && !dbl) { /* fall through to select the building */ }
    sel = new Set(dbl ? S.U.filter(u => { if (u.p !== ME || u.k !== e.k) return false; const [a, b] = view.screen(u.x, .4, u.y); return a > 0 && b > 44 && a < innerWidth && b < innerHeight; }).map(u => u.id) : [e.id]);
    bark = !isB(e) && UNITS[e.k].say ? UNITS[e.k].say[Math.random() * 3 | 0] : ''; if (dbl) buzz(15); play('tap'); if (isB(e)) { const t = { hq: 'b', lab: 'u', barracks: 'u', factory: 'u', pad: 'u', depot: 'u' }[e.k]; if (t && e.c >= 1) tab = t; } hudNow(); return;
  }
  if (us.length) {
    if (e) { DO.order(us, 'a', 0, 0, e.id); view.mark(cx(e), cy(e), 0xff6a4d); }
    else { const r = S.R.find(r => r.amt > 0 && hyp(r.x - x, r.y - y) < 2.3), hs = us.filter(u => u.k === 'hauler'); if (!inb(x, y)) return; if (r && hs.length) DO.order(hs, 'h', x, y, r.id); const rest = r ? us.filter(u => u.k !== 'hauler') : us; DO.order(rest, advance ? 'am' : 'm', x, y); view.mark(x, y, advance ? 0xffd76a : 0x35d0c0); }
    play('ok'); buzz(8); return;
  }
  const b = selB(); if (b && b.p === ME && ['barracks', 'factory', 'pad', 'depot'].includes(b.k) && b.c >= 1 && !e && inb(x, y)) { DO.rally(b, x, y); view.mark(x, y, 0x35d0c0); play('ok'); toast('New units gather here'); return; }
  sel.clear(); if (e) toast(S.P[e.p].nt ? BUILDS[e.k].n + ': ' + BUILDS[e.k].d : nameOf(e) + ', ' + FACTIONS[S.P[e.p].f].name); hudNow();
}
function boxPick(a, b, c, d) { const [x0, x1] = [Math.min(a, c), Math.max(a, c)], [y0, y1] = [Math.min(b, d), Math.max(b, d)]; let L = S.U.filter(u => { if (u.p !== ME) return false; const [x, y] = view.screen(u.x, UNITS[u.k].c === 'air' ? 2.9 : .4, u.y); return x > x0 - 6 && x < x1 + 6 && y > y0 - 6 && y < y1 + 6; }); if (L.some(u => u.k !== 'hauler')) L = L.filter(u => u.k !== 'hauler'); sel = new Set(L.map(u => u.id)); bark = ''; if (L.length) { play('tap'); buzz(15); } hudNow(); }

// ---------- placing buildings and aiming powers ----------
function startAim(o) { aim = o; sel.clear(); let [x, y] = view.ground(innerWidth / 2, innerHeight * .45); if (o.b) { const s = BUILDS[o.b].s; let best = null, bd = 1e9; for (let j = 0; j < N - s; j++) for (let i = 0; i < N - s; i++) { const d = hyp(i + s / 2 - x, j + s / 2 - y); if (d < bd && canPlace(ME, o.b, i, j)) { bd = d; best = [i, j]; } } if (best) { x = best[0] + s / 2; y = best[1] + s / 2; if (bd > camS.d * .3) { camS.x = x; camS.z = y; } } const g = view.ghost; g.geometry = geo(o.b, fac(ME))[0]; g.visible = view.plate.visible = true; view.plate.scale.set(s, 1, s); } aimTo(x, y); $('aim').hidden = false; $('dock').hidden = true; hudNow(); }
function aimTo(x, y) { x = Math.max(2, Math.min(N - 2, x)); y = Math.max(2, Math.min(N - 2, y)); if (aim.b) { const s = BUILDS[aim.b].s; aim.x = Math.round(x - s / 2); aim.y = Math.round(y - s / 2); } else { aim.x = x; aim.y = y; } }
function endAim() { aim = null; view.ghost.visible = view.plate.visible = false; $('aim').hidden = true; $('dock').hidden = false; hudNow(); }
$('aimx').onclick = () => { play('tap'); endAim(); };
$('aimy').onclick = () => { if (!aim) return; if (aim.b) { if (DO.place(aim.b, aim.x, aim.y)) { play('ok'); buzz(20); endAim(); } else { play('no'); toast(buildState(ME, aim.b) || 'Needs clear ground near your base'); } } else if (DO.power(aim.p, aim.x, aim.y)) { play('ok'); buzz(30); endAim(); } else { play('no'); toast(aim.p === 'ambush' ? 'Pick somewhere you have explored' : 'Pick somewhere you can see'); } };

// ---------- touch: drag pans, pinch zooms, hold then drag boxes ----------
const pts = new Map(); let g = null, vel = [0, 0];
const clampCam = () => { camS.x = Math.max(2, Math.min(N - 2, camS.x)); camS.z = Math.max(2, Math.min(N, camS.z)); camS.d = Math.max(15, Math.min(58, camS.d)); };
const showBox = (a, b, c, d) => { const e = $('box'); e.hidden = false; e.style.cssText = `left:${Math.min(a, c)}px;top:${Math.min(b, d)}px;width:${Math.abs(a - c)}px;height:${Math.abs(b - d)}px`; };
const onGhost = (x, y) => { if (!aim) return false; const s = aim.b ? BUILDS[aim.b].s / 2 : 0, [a, b] = view.screen(aim.x + s, .4, aim.y + s); return hyp(a - x, b - y) < 80; };
cv.addEventListener('pointerdown', e => { if (!playing || paused) return; e.preventDefault(); wake(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} pts.set(e.pointerId, [e.clientX, e.clientY]); vel = [0, 0];
  if (pts.size === 1) { const m = e.pointerType === 'mouse', md = aim ? onGhost(e.clientX, e.clientY) ? 'ghost' : 'pan' : boxOn || m && e.button === 0 ? 'box' : 'pan'; g = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, md, mv: false, rt: m && e.button === 2, hold: !aim && !m && setTimeout(() => { if (g && !g.mv && pts.size === 1) { g.md = 'box'; g.held = 1; buzz(25); showBox(g.x - 14, g.y - 14, g.x + 14, g.y + 14); } }, 330) };
    if (md === 'ghost') { const [x, y] = view.ground(e.clientX, e.clientY), s = aim.b ? BUILDS[aim.b].s / 2 : 0; g.ox = aim.x + s - x; g.oy = aim.y + s - y; } }
  else if (g) { clearTimeout(g.hold); $('box').hidden = true; const [a, b] = [...pts.values()]; g.md = 'pinch'; g.mv = true; g.pd = hyp(a[0] - b[0], a[1] - b[1]); g.d0 = camS.d; g.mx = (a[0] + b[0]) / 2; g.my = (a[1] + b[1]) / 2; } });
cv.addEventListener('pointermove', e => { if (!pts.has(e.pointerId) || !g) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
  if (g.md === 'pinch') { const [a, b] = [...pts.values()]; if (!b) return; const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; pan(g.mx, g.my, mx, my); g.mx = mx; g.my = my; camS.d = g.d0 * g.pd / Math.max(20, hyp(a[0] - b[0], a[1] - b[1])); clampCam(); zoomed = 1; return; }
  if (!g.mv && hyp(e.clientX - g.x, e.clientY - g.y) > 9) { g.mv = true; clearTimeout(g.hold); } if (!g.mv) return;
  if (g.md === 'box') showBox(g.x, g.y, e.clientX, e.clientY); else if (g.md === 'ghost') { const [x, y] = view.ground(e.clientX, e.clientY); aimTo(x + g.ox, y + g.oy); }
  else { const a = camS.x, b = camS.z; pan(g.lx, g.ly, e.clientX, e.clientY); vel = [vel[0] * .5 + (camS.x - a) * .5, vel[1] * .5 + (camS.z - b) * .5]; g.vt = performance.now(); panned = 1; } g.lx = e.clientX; g.ly = e.clientY; });
function pan(x0, y0, x1, y1) { cam.updateMatrixWorld(); const a = view.ground(x0, y0), b = view.ground(x1, y1), m = camS.d * .4; camS.x += Math.max(-m, Math.min(m, a[0] - b[0])); camS.z += Math.max(-m, Math.min(m, a[1] - b[1])); clampCam(); cam.position.x += 0; }
function up(e) { if (!pts.delete(e.pointerId) || !g) return; clearTimeout(g.hold); $('box').hidden = true;
  if (g.md === 'pinch') { if (pts.size === 1) { const [p] = pts.values(); g.md = 'pan'; g.lx = p[0]; g.ly = p[1]; vel = [0, 0]; } if (!pts.size) g = null; return; }
  const G = g; g = null; if (e.type === 'pointercancel') return;
  if (!G.mv) { if (G.held) { sel.clear(); hudNow(); } else tap(e.clientX, e.clientY); } else if (G.md === 'box') { boxPick(G.x, G.y, e.clientX, e.clientY); boxOn = false; hudNow(); } if (G.md !== 'pan' || performance.now() - (G.vt || 0) > 60) vel = [0, 0]; }
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('wheel', e => { if (!playing || paused || e.target !== cv) return; camS.d *= 1 + Math.sign(e.deltaY) * .1; clampCam(); }, { passive: true });
for (const t of ['gesturestart', 'dblclick']) document.addEventListener(t, e => e.preventDefault());
const keys = {}; addEventListener('keydown', e => { keys[e.key.toLowerCase()] = 1; if (e.key === 'Escape' && playing) aim ? endAim() : paused ? resume() : pause(); }); addEventListener('keyup', e => keys[e.key.toLowerCase()] = 0);
const mm = $('mm'), mx = mm.getContext('2d'), mmGo = e => { const r = mm.getBoundingClientRect(); camS.x = (e.clientX - r.left) / r.width * N; camS.z = (e.clientY - r.top) / r.height * N; clampCam(); };
mm.addEventListener('pointerdown', e => { mm.setPointerCapture(e.pointerId); vel = [0, 0]; mmGo(e); }); mm.addEventListener('pointermove', e => { if (e.buttons || e.pressure) mmGo(e); });

// ---------- HUD ----------
const icon = k => view.icon(k, fac(ME)); let sig = '';
function setHTML(el, h) { if (el._h !== h) { el._h = h; el.innerHTML = h; } }
function cards() { 
  const c = $('cards'); c.hidden = !tab; if (!tab) { sig = ''; return; } const me = P0(), f = me.f, dd = DP(ME);
  let L = []; if (tab === 'b') L = Object.keys(BUILDS).filter(k => k !== 'hq' && !BUILDS[k].civ && allowed(k)); else if (tab === 'u') L = [...Object.keys(UNITS).filter(k => (UNITS[k].only === undefined || UNITS[k].only === f) && allowed(k) && allowed(UNITS[k].role) && allowed(UNITS[k].from) && !(UNITS[k].lab && !allowed('lab'))), ...(allowed('lab') ? Object.keys(UPGRADES).filter(k => UPGRADES[k].only === undefined || UPGRADES[k].only === f) : [])]; else L = powsOf(ME);
  const s = tab + fac(ME) + L.join(); if (s !== sig) { sig = s; c.scrollLeft = 0; c.innerHTML = L.length ? L.map(k => tab === 'p' ? `<button class="card pw" data-k="${k}"><span class="nm">${k === 'super' ? SUPER[f].n : POWERS[k].n}</span><em>${k === 'super' ? SUPER[f].d : POWERS[k].d}</em><span class="ct"></span><span class="pr"></span></button>` : `<button class="card" data-k="${k}">${UPGRADES[k] ? `<img src="${icon('lab')}" alt="">` : `<img src="${icon(k)}" alt="">`}<span class="nm">${(dd[k] || UPGRADES[k]).n}</span><span class="ct"></span><span class="pr"></span><span class="qn" hidden></span></button>`).join('') : '<p style="margin:6px">Nothing to build on this mission.</p>'; }
  for (const b of c.children) { const k = b.dataset.k; if (!k) continue; const ct = b.querySelector('.ct'), pr = b.querySelector('.pr'), qn = b.querySelector('.qn'); let st = '', t = '', w = 0;
    if (tab === 'p') { const q = powState(ME, k), left = ((me.pw[k] || 0) - S.t) / TPS; st = q === 'locked' || q === 'wait' ? 'x' : ''; t = q === 'pick' ? 'Unlock: ' + POWERS[k].star + (POWERS[k].star > 1 ? ' stars' : ' star') : q === 'locked' ? 'Costs ' + POWERS[k].star + (POWERS[k].star > 1 ? ' stars' : ' star') : q === 'wait' ? clock(left) : 'Ready'; w = q === 'wait' ? 1 - left / POWERS[k].cd : 0; }
    else if (tab === 'b') { st = buildState(ME, k); t = st && !st.startsWith('Costs') ? st : dd[k].cost; }
    else { st = trainState(ME, k); t = st && !st.startsWith('Costs') ? st : (UPGRADES[k] || dd[k]).cost; let n = 0; for (const b of S.B) if (b.p === ME) b.q.forEach((q, i) => { if (q.k === k) { n++; if (!i) w = Math.max(w, q.t / ((UPGRADES[k] || UNITS[k]).t * TPS)); } }); qn.hidden = !n; qn.textContent = n; }
    b.classList.toggle('no', !!st); if (ct.textContent !== String(t)) ct.textContent = t; pr.style.width = w * 100 + '%'; }
}
$('cards').addEventListener('click', e => { const b = e.target.closest('.card'); if (!b || !playing) return; wake(); const k = b.dataset.k;
  if (tab === 'b') { const s = buildState(ME, k); if (s) { play('no'); toast(s.startsWith('Costs') ? 'Not enough lithium' : s); } else { play('tap'); startAim({ b: k }); } }
  else if (tab === 'u') { if (e.target.closest('.qn')) { DO.untrain(k); play('tap'); toast('Cancelled, lithium refunded'); } else if (DO.train(k)) { play('ok'); buzz(8); } else { const s = trainState(ME, k); play('no'); toast(s.startsWith('Costs') ? 'Not enough lithium' : s || 'Queue full'); } }
  else { const s = powState(ME, k); if (s === 'pick') { DO.pick(k); play('star'); toast(POWERS[k].n + ' unlocked'); } else if (s === 'ready' && POWERS[k].now) { DO.power(k, 5, 5); play('ok'); toast('Levy paid: 900 lithium'); } else if (s === 'ready') { play('tap'); startAim({ p: k }); } else { play('no'); toast(s === 'wait' ? 'Still recharging' : 'Destroy enemies to earn stars'); } } hudNow(); });
$('tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; wake(); play('tap'); tab = tab === b.dataset.t ? '' : b.dataset.t; hudNow(); });
const sd = $('side'); let gh = 0, held = false;
sd.addEventListener('pointerdown', e => { const b = e.target.closest('.g'); held = false; if (b) gh = setTimeout(() => { held = true; const i = +b.dataset.g, u = selU(); if (u.length) { groups[i] = u.map(u => u.id); buzz(30); play('ok'); toast('Group ' + (i + 1) + ' set'); } else toast('Select units first, then hold'); hudNow(); }, 420); });
for (const t of ['pointerup', 'pointerleave', 'pointercancel']) sd.addEventListener(t, () => clearTimeout(gh));
sd.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || held) return; wake(); play('tap'); const a = b.dataset.a;
  if (a === 'box') { boxOn = !boxOn; if (boxOn) toast('Drag a box over your units'); } else if (a === 'army') { const L = S.U.filter(u => u.p === ME && u.k !== 'hauler'); sel = new Set(L.map(u => u.id)); if (!L.length) toast('No army yet'); }
  else { const i = +b.dataset.g, L = groups[i].filter(get); if (!L.length) toast('Select units, then hold ' + (i + 1) + ' to save a group'); else { const same = L.length === sel.size && L.every(i => sel.has(i)); sel = new Set(L); if (same) focusOn(L.map(get)); } } hudNow(); });
const focusOn = L => { camS.x = L.reduce((s, e) => s + cx(e), 0) / L.length; camS.z = L.reduce((s, e) => s + cy(e), 0) / L.length; clampCam(); };
$('sel').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; wake(); play('tap'); const a = b.dataset.a, B = selB();
  if (a === 'adv') { advance = !advance; toast(advance ? 'Advance: units fight on the way' : 'Move: units keep going under fire'); } else if (a === 'stop') DO.order(selU(), 's'); else if (a === 'out') { for (const c of [...selU(), B]) if (c?.cg?.length) { if (UNITS[c.k]?.c === 'air' && blocked(c.x, c.y)) toast('Not over water or rock'); else DO.unload(c); } } else if (a === 'x') sel.clear(); else if (a === 'rep' && B) DO.rep(B); else if (a === 'sell' && B) { if (b.dataset.s) { DO.sell(B); sel.clear(); } else { b.dataset.s = 1; b.textContent = 'Sell for ' + Math.round(def(B).cost * .5 * B.hp / def(B).hp) + '?'; b.classList.add('bad'); return; } } hudNow(); });
$('menu').onclick = () => { wake(); play('tap'); pause(); };

function coach() { // short, changing help for the first mission
  if (S.mission !== 'm1' || prog.m1) return ''; const n = k => S.B.some(b => b.p === ME && b.k === k);
  if (!panned) return 'Drag to look around. Pinch to zoom.'; if (!n('gen')) return aim ? 'Drag the outline, then tap Build here.' : tab === 'b' ? 'Tap Solar plant.' : 'Tap Build.';
  if (!n('depot')) return aim ? 'Put it close to the coloured lithium beds.' : 'Next, a depot beside the lithium beds. Its hauler works by itself.'; if (!n('barracks')) return 'Now a barracks.';
  if (S.U.filter(u => u.p === ME && u.k !== 'hauler').length < 9) return cnt(ME, 'barracks') ? 'Open Units and train rifles and rockets.' : 'Crews are building. Give them a moment.'; if (!sel.size) return 'Tap Army to pick everyone, or hold and drag a box.'; return 'Tap the ground to advance. The outpost is to the north-east.';
}
function radio() { // one voice at a time, long enough to read
  const el = $('radio'), n = performance.now(); if (n < radioT) return; const m = radioQ.shift(); if (!m) { if (!el.hidden) el.hidden = true; return; }
  const [who, f] = WHO[m.who] || m.name || ['', 0]; el.hidden = false; el.style.setProperty('--f', FACTIONS[f].css); el.querySelector('b').textContent = who; el.querySelector('span').textContent = m.t; radioT = n + 2600 + m.t.length * 45; play('radio'); }
function hudNow() { hudT = 0; if (playing) drawHud(); }
function drawHud() {
  const me = P0(); $('cash').textContent = me.cash | 0; const pw = $('pwr'); pw.lastElementChild.textContent = me.pu + '/' + me.pg; pw.classList.toggle('low', lowPower(ME)); $('cap').textContent = cap(ME) + '/' + CAP; $('clk').textContent = clock(S.t / TPS);
  for (const i of [...sel]) if (!get(i)) sel.delete(i);
  const M = S.mission && MISSIONS.find(m => m.id === S.mission), gl = S.vars.mp ? S.P.map((P, p) => P.nt ? 0 : [(p === ME ? 'You' : NET.nameOf(p)) + (P.out ? ', out' : '') + (p !== ME && P.team === S.P[ME].team ? ', ally' : ''), P.team === S.P[ME].team && !P.out, cssOf(p)]).filter(Boolean) : M ? M.goals() : [['Destroy every enemy building', false]], co = coach();
  setHTML($('goal'), gl.map(([t, y, c]) => `<li class="${y ? 'y' : ''}" ${c ? `style="--k:${c}"` : ''}>${esc(t)}</li>`).join('') + S.B.filter(b => b.k === 'super' && b.c >= 1 && (b.p === ME || foe(b.p, ME))).map(b => `<li class="sw ${b.p !== ME ? 'hot' : ''}">${SUPER[S.P[b.p].f].n}: ${S.P[b.p].pw.super > S.t ? (S.P[b.p].pw.super > 1e8 ? 'unfinished' : clock((S.P[b.p].pw.super - S.t) / TPS)) : 'ready'}</li>`).join('') + (co ? `<p>${co}</p>` : ''));
  const free = powsOf(ME).some(k => powState(ME, k) === 'pick'), rdy = powsOf(ME).filter(k => powState(ME, k) === 'ready').length;
  setHTML($('tabs'), [['b', 'Build'], ['u', 'Units'], ['p', 'Powers']].map(([k, n]) => `<button data-t="${k}" class="${tab === k ? 'on' : ''}">${n}${k === 'p' && (free || rdy) ? `<i>${free ? 'New' : rdy}</i>` : ''}</button>`).join(''));
  const n = i => groups[i].filter(get).length; setHTML(sd, `<button data-a="box" class="${boxOn ? 'on' : ''}">Box</button><button data-a="army">Army</button>` + [0, 1, 2].map(i => `<button class="g ${n(i) ? 'has' : ''}" data-g="${i}">${i + 1}${n(i) ? `<small>${n(i)}</small>` : ''}</button>`).join(''));
  const us = selU(), b = selB(); let h = '';
  if (us.length) { const c = {}; us.forEach(u => c[u.k] = (c[u.k] || 0) + 1); const ks = Object.keys(c); h = `<b>${us.length === 1 ? UNITS[us[0].k].n : us.length + ' units'}<i>${ks.length === 1 ? (bark ? '“' + bark + '”' : UNITS[ks[0]].d) : ks.slice(0, 3).map(k => c[k] + ' ' + UNITS[k].n.toLowerCase()).join(', ') + (ks.length > 3 ? ' and more' : '')}</i></b><button data-a="adv" class="${advance ? 'on' : ''}">${advance ? 'Advance' : 'Move'}</button>${us.some(u => u.cg?.length) ? '<button data-a="out">Unload</button>' : '<button data-a="stop">Stop</button>'}<button data-a="x" aria-label="Clear selection">Clear</button>`; }
  else if (b) h = `<b>${DP(ME)[b.k].n}<i>${b.c < 1 ? 'Building, ' + (b.c * 100 | 0) + '%' : ['barracks', 'factory', 'pad', 'depot'].includes(b.k) ? 'Tap the ground to set a gather point' : b.k === 'turret' && lowPower(ME) ? 'Offline: not enough power' : BUILDS[b.k].d || 'Heart of the base'}</i></b>${b.hp < def(b).hp * .99 && b.c >= 1 ? `<button data-a="rep" class="${b.rep ? 'on' : ''}">Repair</button>` : ''}${b.cg?.length ? '<button data-a="out">Unload</button>' : ''}${b.k !== 'hq' && !BUILDS[b.k].civ ? '<button data-a="sell">Sell</button>' : ''}`;
  setHTML($('sel'), h); cards();
  if (aim) { const ok = aim.b && !canPlace(ME, aim.b, aim.x, aim.y); setHTML($('aimt'), aim.b ? (ok ? 'Needs clear ground near your base. ' : '') + DP(ME)[aim.b].n + ': drag it into place.' : (aim.p === 'super' ? SUPER[P0().f].n : POWERS[aim.p].n) + ': drag the ring or tap a spot.'); $('aimy').textContent = aim.b ? 'Build here' : 'Call it in'; $('aimy').disabled = !!ok; }
  drawMap(); radio(); ladderTalk();
}
let mmBase = null;
const rgb = h => [h >> 16, h >> 8 & 255, h & 255];
function mapBase() { const B = BIO[MAPS[S.map].bio || 'salt']; const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), im = x.createImageData(N, N); for (let i = 0; i < N * N; i++) { const p = rgb(terr[i] === 1 ? B[2] : terr[i] === 2 ? B[5] : B[0]); im.data.set([...p, 255], i * 4); } x.putImageData(im, 0, 0); mmBase = c; mmFog = document.createElement('canvas'); mmFog.width = mmFog.height = N; }
let mmFog;
function drawMap() { const k = 144 / N; mx.imageSmoothingEnabled = false; mx.drawImage(mmBase, 0, 0, 144, 144); mx.fillStyle = '#e9ec62'; for (const r of S.R) if (r.amt > 0) mx.fillRect(r.x * k - 3, r.y * k - 3, 6, 6);
  const fx = mmFog.getContext('2d'), im = fx.createImageData(N, N); for (let i = 0; i < N * N; i++) { im.data[i * 4] = 28; im.data[i * 4 + 1] = 15; im.data[i * 4 + 2] = 25; im.data[i * 4 + 3] = vis[i] ? 0 : seen[i] ? 110 : 255; } fx.putImageData(im, 0, 0); mx.drawImage(mmFog, 0, 0, 144, 144);
  for (const b of S.B) if (ally(b.p) || b.sn) { mx.fillStyle = S.P[b.p].nt ? '#f6ece6' : cssOf(b.p); const s = BUILDS[b.k].s * k + 1; mx.fillRect(b.x * k, b.y * k, s, s); mx.strokeStyle = b.p !== ME ? '#24131f' : '#fff'; mx.lineWidth = 1; mx.strokeRect(b.x * k, b.y * k, s, s); } const V = S.vars, to = V.to; if (to) { mx.strokeStyle = '#1f9d55'; mx.lineWidth = 3; mx.beginPath(); mx.arc(to[0] * k, to[1] * k, 6, 0, 7); mx.stroke(); } for (const id of [...(V.tag || []), ...(V.cap || [])]) { const e = get(id); if (e) { mx.strokeStyle = '#ffd76a'; mx.lineWidth = 2; mx.beginPath(); mx.arc(cx(e) * k, cy(e) * k, 6, 0, 7); mx.stroke(); } }
  for (const u of S.U) if (ally(u.p) || vis[idx(u.x, u.y)] && !u.hd) { mx.fillStyle = u.p === ME ? '#0b6b62' : ally(u.p) ? '#2f7fff' : '#ff4530'; mx.fillRect(u.x * k - 2, u.y * k - 2, 4, 4); }
  mx.strokeStyle = '#fff'; mx.lineWidth = 1.5; mx.beginPath(); [[0, 44], [innerWidth, 44], [innerWidth, innerHeight], [0, innerHeight]].forEach(([x, y], i) => { const p = view.ground(x, y); mx[i ? 'lineTo' : 'moveTo'](p[0] * k, p[1] * k); }); mx.closePath(); mx.stroke();
  if (ping) { const t = (performance.now() - ping[2]) / 1000; if (t > 4) ping = null; else { mx.strokeStyle = '#ff6a4d'; mx.lineWidth = 2.5; mx.beginPath(); mx.arc(ping[0] * k, ping[1] * k, 5 + (t * 2 % 1) * 14, 0, 7); mx.stroke(); } } }

// ---------- saving ----------
const label = () => { if (S.vars.lad !== undefined) return 'The long table, seat ' + (S.vars.lad + 1) + ', ' + clock(S.t / TPS); const M = S.mission && MISSIONS.find(m => m.id === S.mission); return (M ? M.n : 'Skirmish, ' + MAPS[S.map].n) + ', ' + clock(S.t / TPS); };
const pack = () => JSON.stringify({ s: packSave(), g: groups, c: [camS.x, camS.z, camS.d], sky: view.skyName });
function autosave(cloud) { if (playing && !NET.on && !S.over) store.put('auto', pack(), label(), cloud); }
function restore(r) { try { const o = JSON.parse(r.d); demo = false; ME = 0; loadSave(o.s); groups = o.g || [[], [], []]; begin(o.sky || 'day'); [camS.x, camS.z, camS.d] = o.c; clampCam(); return true; } catch (e) { toast('That save could not be opened', 1); return false; } }
const setProg = () => store.put('prog', JSON.stringify(prog)), setCfg = () => store.put('set', JSON.stringify(cfg));
document.addEventListener('visibilitychange', () => { if (document.hidden && playing && !paused && !NET.on) pause(); }); addEventListener('pagehide', () => autosave(true));

// ---------- starting, pausing, finishing ----------
function begin(sky) { watching = false; if (!NET.on) ME = 0; view.skyName = sky; view.battle(sky); for (let i = 0; i < N * N; i++) fogCur[i] = -1; view.fogStep(1); mapBase(); playing = true; paused = false; acc = 0; EV.length = 0; sel.clear(); aim = null; view.ghost.visible = view.plate.visible = false; $('aim').hidden = true; $('dock').hidden = false; tab = ''; sig = ''; lastHit = -999; saveT = cloudT = 0; vel = [0, 0]; $('toast').textContent = ''; radioQ = []; radioT = 0; $('radio').hidden = true; bark = ''; $('scr').hidden = true; hud.hidden = false; hudNow(); }
function startView() { const h = S.B.find(b => b.p === ME && b.k === 'hq') || S.U.find(u => u.p === ME); groups = [[], [], []]; camS.x = cx(h) + 3; camS.z = cy(h) - 1; camS.d = innerWidth < innerHeight ? 31 : 27; clampCam(); }
function goMission(m) { ME = 0; demo = false; startMission(m, pick.d); begin(m.sky); startView(); autosave(true); }
function goSkirmish() { ME = 0; demo = false; const P = [{ f: pick.f, c: pick.c }, { f: pick.e, c: pick.ec, ai: 1, team: 1 }]; if (pick.n > 1) P.push({ f: (pick.e + 1) % 3, ai: 1, team: 1 }); newBattle({ map: pick.map, seed: 1 + (Math.random() * 900 | 0), diff: pick.d, players: P }); begin(['day', 'dawn', 'dusk'][Math.random() * 3 | 0]); startView(); autosave(true); }
// the long table: beat the other eight commanders, one seat at a time
const seats = me => COMMANDERS.map((c, i) => i).filter(i => i !== me).sort((a, b) => ((a * 5 + me * 2) % 9) - ((b * 5 + me * 2) % 9));
function goLadder() { ME = 0; demo = false; const L = prog.lad, foeC = seats(L.me)[L.at], d = Math.max(0, Math.min(2, L.d)); newBattle({ map: COMMANDERS[foeC].map, seed: 5 + L.at * 11, diff: d, players: [{ f: COMMANDERS[L.me].f, c: L.me, cash: 7000 }, { f: COMMANDERS[foeC].f, c: foeC, ai: 1, team: 1, cash: 4000 + L.at * 350 }] }); S.vars.lad = L.at; S.vars.inc = .85 + L.at * .04; begin(['dawn', 'day', 'dusk'][L.at % 3]); startView(); autosave(true); }
function ladderTalk() { const V = S.vars; if (V.lad === undefined) return; const c = COMMANDERS[S.P[1].c], say = i => { V['q' + i] = 1; radioQ.push({ name: [c.n, c.f], t: c.q[i] }); }; if (!V.q0 && S.t > 60) say(0); if (!V.q1 && S.t > 4800) say(1); if (!V.q2 && S.t > 1200 && S.B.filter(b => b.p === 1).length < 4) say(2); }
function pause() { if (aim) endAim(); if (!NET.on) paused = true; pts.clear(); if (g) clearTimeout(g.hold); g = null; $('box').hidden = true; autosave(true); show('pause'); }
function resume() { paused = false; last = performance.now(); $('scr').hidden = true; }
let res = 0;
function finish() { if (!playing) return; if (NET.on) { res = S.win === S.P[ME].team ? 1 : -1; NET.ended(); paused = true; play(res > 0 ? 'star' : 'warn'); show('mpend'); return; } res = S.over; const m = S.mission; store.del('auto'); if (res > 0 && S.vars.lad !== undefined && prog.lad) { prog.lad.at = S.vars.lad + 1; setProg(); } losses[m || S.vars.lad] = res > 0 ? 0 : (losses[m || S.vars.lad] || 0) + 1; if (res > 0 && m) { prog[m] = Math.max(prog[m] || 0, S.diff + 1); setProg(); } paused = true; play(res > 0 ? 'star' : 'warn'); show('end'); }
function toMenu() { NET.leave(); playing = false; paused = true; hud.hidden = true; startDemo(); show('home'); }
function startDemo() { ME = 0; demo = true; const a = Math.random() * 3 | 0; newBattle({ map: Object.keys(MAPS)[Math.random() * 12 | 0], seed: 1 + (Math.random() * 900 | 0), diff: 2, players: [{ f: a, ai: 1, cash: 9000 }, { f: (a + 1) % 3, ai: 1, cash: 9000 }] }); view.battle('dusk'); for (let i = 0; i < 1500; i++) tick(); for (const p of [0, 1]) for (const k of ['tank', 'tank', 'tank', 'scout', 'flak', 'rifle', 'rifle', 'rocket', 'gunship', 'bomber', 'heavy', 'howitzer', 'support']) addU(p, k, N / 2 + (p ? 9 : -9) + Math.random() * 3, N / 2 + (p ? -8 : 8) + Math.random() * 3); order(S.U.filter(u => u.k !== 'hauler'), 'am', N / 2, N / 2); EV.length = 0; camS.x = N / 2 - 1; camS.z = N / 2 + 5; camS.d = 34; }

// ---------- menus ----------
const when = t => { const m = (Date.now() - t) / 60000; return m < 2 ? 'just now' : m < 60 ? (m | 0) + ' min ago' : m < 1440 ? (m / 60 | 0) + ' h ago' : new Date(t).toLocaleDateString(); };
const row = (key, list, cur) => `<div class="r">${list.map(([v, n]) => `<button data-set="${key}:${v}" class="${String(v) === String(cur) ? 'on' : ''}">${n}</button>`).join('')}</div>`;
const slots = save => ['s1', 's2', 's3'].map((k, i) => { const r = store.get(k); return `<div class="r" style="grid-template-columns:1fr ${r ? '88px' : ''}"><button data-go="${save ? 'save' : 'load'}:${k}" style="text-align:left;padding:4px 14px" ${!r && !save ? 'disabled' : ''}>${save ? 'Save to slot ' : 'Slot '}${i + 1}<small>${r ? esc(r.n) + ', ' + when(r.t) : 'Empty'}</small></button>${r ? `<button data-go="wipe:${k}">Delete</button>` : ''}</div>`; }).join('');
const PAGES = {
  home: () => { const a = store.get('auto'); return `<h1>Salt Meridian</h1>${a ? `<button class="go" data-go="cont">Continue<small>${esc(a.n)}, ${when(a.t)}</small></button>` : ''}<button data-go="camp" class="${a ? '' : 'go'}">Campaign</button><button data-go="mp">Play with friends<small>Up to four, against each other or the computer</small></button><div class="r"><button data-go="skir">Skirmish</button><button data-go="ladder">The long table</button></div><div class="r"><button data-go="loads">Load</button><button data-go="help">Controls</button><button data-go="opts">Settings</button></div>`; },
  camp: () => { const C = CAMPAIGNS[pick.camp], L = MISSIONS.filter(m => m.c === pick.camp); return `<h2>${C.n}</h2>${row('camp', CAMPAIGNS.map((c, i) => [i, FACTIONS[c.f].name]), pick.camp)}<p>${C.d}</p>${row('d', DIFF.map((d, i) => [i, d.n]), pick.d)}${L.map((m, i) => { const open = !i || prog[m.id] || prog[L[i - 1].id]; return `<button class="ms" data-go="brief:${MISSIONS.indexOf(m)}" ${open ? '' : 'disabled'}><span>${i + 1}</span><span>${m.n}<small>${prog[m.id] ? 'Won on ' + DIFF[prog[m.id] - 1].n : open ? MAPS[m.map].n : 'Win the mission before it first'}</small></span></button>`; }).join('')}<button data-go="home">Back</button>`; },
  brief: () => { const m = MISSIONS[pick.m]; return `<h2>${m.n}</h2><p class="d">You command: ${FACTIONS[m.f].name}. ${DIFF[pick.d].n}.</p><p>${m.brief}</p><p class="d">${m.tip}</p><button class="go" data-go="start">Start mission</button><button data-go="camp">Back</button>`; },
  skir: () => { const cs = f => [[-1, 'Standard'], ...COMMANDERS.map((c, i) => [i, c]).filter(([, c]) => c.f === f).map(([i, c]) => [i, c.n])]; return `<h2>Skirmish</h2><p class="d">You</p>${FACTIONS.map((f, i) => `<button class="fac ${pick.f === i ? 'on' : ''}" data-set="f:${i}"><img src="${view.icon(f.unique, i)}" alt="">${f.name}<small>${f.line}</small></button>`).join('')}<div class="two">${row('c', cs(pick.f), pick.c)}</div><p class="d">${pick.c < 0 ? 'No specialist. Starts with a free star and 1,000 extra lithium.' : COMMANDERS[pick.c].t + '. ' + COMMANDERS[pick.c].d}</p><p class="d">Enemy</p>${row('e', FACTIONS.map((f, i) => [i, f.name]), pick.e)}<div class="two">${row('ec', cs(pick.e), pick.ec)}</div>${row('n', [[1, 'One enemy'], [2, 'Two enemies']], pick.n)}<p class="d">Map</p><div class="two">${row('map', Object.keys(MAPS).map(k => [k, MAPS[k].n]), pick.map)}</div><p class="d">Difficulty</p>${row('d', DIFF.map((d, i) => [i, d.n]), pick.d)}<button class="go" data-go="fight">Start battle</button><button data-go="home">Back</button>`; },
  ladder: () => { const L = prog.lad, on = L && L.at < 8, S8 = L && seats(L.me); return `<h2>The long table</h2><p>Nine commanders, one table, not enough salt. Pick a chair and beat the other eight in a row.</p>${L ? S8.map((c, i) => `<p class="${i < L.at ? 'd' : ''}">${i + 1}. ${COMMANDERS[c].n}, ${COMMANDERS[c].t.toLowerCase()}${i < L.at ? ' (beaten)' : i === L.at ? ' (next)' : ''}</p>`).join('') + (on ? `<button class="go" data-go="sit">Face ${COMMANDERS[S8[L.at]].n}<small>As ${COMMANDERS[L.me].n}, ${DIFF[L.d].n}</small></button>` : '<p>Every chair but yours is empty. Well sat.</p>') + '<button data-go="leave">Start over with someone else</button>' : row('d', DIFF.map((d, i) => [i, d.n]), pick.d) + COMMANDERS.map((c, i) => `<button class="fac" data-go="seat:${i}"><img src="${view.icon(FACTIONS[c.f].unique, c.f)}" alt="">${c.n}<small>${c.t}, ${FACTIONS[c.f].name}. ${c.d}</small></button>`).join('')}<button data-go="home">Back</button>`; },
  ...NETPAGES,
  loads: () => `<h2>Load</h2>${slots(0)}<p class="d">${store.synced ? 'Saves are synced to your account.' : 'Saves are kept in this browser.'}</p><button data-go="home">Back</button>`,
  help: () => `<h2>Controls</h2><dl><dt>Drag</dt><dd>Look around</dd><dt>Pinch</dt><dd>Zoom</dd><dt>Tap a unit</dt><dd>Select it. Double-tap picks all of that kind on screen.</dd><dt>Hold, drag</dt><dd>Draw a box over units. The Box button does the same.</dd><dt>Tap ground</dt><dd>Send the selection. Advance fights on the way, Move does not stop.</dd><dt>Tap enemy</dt><dd>Attack it</dd><dt>Army</dt><dd>Select every fighter</dd><dt>1 2 3</dt><dd>Hold to save a group, tap to select, tap again to jump there</dd><dt>Carriers, blocks</dt><dd>Select infantry, tap a carrier or an old block to climb in. Unload lets them out.</dd><dt>Capture</dt><dd>Send Surveyors, Foremen or Talkers to a well, a mast or an enemy building</dd><dt>Purple ring</dt><dd>That unit is hidden from the enemy</dd><dt>Yellow count</dt><dd>On a unit card, tap it to cancel one and get the lithium back</dd><dt>Map</dt><dd>Tap or drag to jump</dd></dl><p class="d">Rockets beat armour and aircraft. Rifles beat infantry. Flak beats aircraft. Howitzers beat turrets. Units heal beside a barracks, vehicles beside a factory.</p><button data-go="${playing ? 'pause' : 'home'}">Back</button>`,
  opts: () => `<h2>Settings</h2><p class="d">Sound</p>${row('snd', [[1, 'On'], [0, 'Off']], cfg.snd)}<p class="d">Graphics. Pick Light if your phone runs hot.</p>${row('hq', [[1, 'Full, with shadows'], [0, 'Light']], cfg.hq)}<p class="d">Game speed</p>${row('spd', [[.75, 'Slow'], [1, 'Normal'], [1.5, 'Fast']], cfg.spd)}<button data-go="${playing ? 'pause' : 'home'}">Back</button>`,
  pause: () => NET.on ? NETPAGES.mpmenu() : `<h2>Paused</h2><p class="d">${esc(label())}</p><button class="go" data-go="resume">Resume</button><button data-go="saves">Save</button><div class="r"><button data-go="help">Controls</button><button data-go="opts">Settings</button></div><button data-go="again">Restart</button><button data-go="quit">Quit to menu<small>This battle is saved. Continue picks it up.</small></button>`,
  saves: () => `<h2>Save</h2>${slots(1)}<p class="d">The game also saves itself every 15 seconds and when you leave.</p><button data-go="pause">Back</button>`,
  end: () => { const m = MISSIONS.find(m => m.id === S.mission), L = m && MISSIONS.filter(q => q.c === m.c), i = m ? L.indexOf(m) : -1, nx = res > 0 && m && L[i + 1], lad = S.vars.lad !== undefined, ease = res < 0 && S.diff > 0 && losses[S.mission || S.vars.lad] > 1; return `<h2>${res > 0 ? (m && !nx ? 'Campaign won' : 'Victory') : 'Defeat'}</h2><p>${res > 0 ? (nx ? 'Next: ' + nx.n + '.' : m ? 'The salt is quiet at last.' : lad ? 'Another chair is empty.' : 'The field is yours.') : 'The salt keeps what it takes. Take it back.'}</p>${res < 0 && m ? `<p class="d">${m.tip}</p>` : ''}<div class="st"><div><b>${clock(S.t / TPS)}</b>Time</div><div><b>${S.kills}</b>Destroyed</div><div><b>${S.lost}</b>Lost</div></div>${nx ? `<button class="go" data-go="brief:${MISSIONS.indexOf(nx)}">Next mission</button>` : ''}${lad && res > 0 ? '<button class="go" data-go="ladder">Back to the table</button>' : `<button data-go="again" class="${nx || ease ? '' : 'go'}">Play again</button>`}${ease ? `<button class="go" data-go="ease">Try it on ${DIFF[S.diff - 1].n}</button>` : ''}<button data-go="quit">Main menu</button>`; },
};
function show(p) { screen = p; const s = $('scr'); s.hidden = false; s.className = p === 'home' ? '' : 'solid'; $('pg').innerHTML = PAGES[p](); s.scrollTop = 0; }
$('scr').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; wake(); play('tap'); const s = b.dataset.set, y = $('scr').scrollTop;
  if (s) { const [k, v] = s.split(':'); if (NET.set(k, v)) { $('scr').scrollTop = y; return; } if (k in cfg) { cfg[k] = +v; setCfg(); if (k === 'hq') quality(); } else { pick[k] = k === 'map' ? v : +v; if (k === 'f') pick.c = -1; if (k === 'e') pick.ec = -1; } show(screen); $('scr').scrollTop = y; return; }
  const [a, v] = (b.dataset.go || '').split(':'); if (NET.click(a, v, b)) return;
  if (a in PAGES) { if (a === 'brief') pick.m = +v; show(a); } else if (a === 'cont') restore(store.get('auto')); else if (a === 'load') { const r = store.get(v); r && restore(r); } else if (a === 'save') { store.put(v, pack(), label()); show('saves'); toast('Saved'); } else if (a === 'wipe') { if (b.dataset.s) { store.del(v); show(screen); } else { b.dataset.s = 1; b.textContent = 'Sure?'; b.classList.add('bad'); } }
  else if (a === 'start') goMission(MISSIONS[pick.m]); else if (a === 'fight') goSkirmish(); else if (a === 'seat') { prog.lad = { me: +v, at: 0, d: pick.d }; setProg(); show('ladder'); } else if (a === 'leave') { delete prog.lad; setProg(); show('ladder'); } else if (a === 'sit') goLadder(); else if (a === 'ease') { if (S.vars.lad !== undefined) { prog.lad.d = S.diff - 1; setProg(); goLadder(); } else { pick.d = S.diff - 1; if (S.mission) goMission(MISSIONS.find(m => m.id === S.mission)); else goSkirmish(); } } else if (a === 'resume') resume(); else if (a === 'quit') { if (!S.over) autosave(true); toMenu(); } else if (a === 'again') { if (S.vars.lad !== undefined && prog.lad) goLadder(); else if (S.mission) { pick.d = S.diff; goMission(MISSIONS.find(m => m.id === S.mission)); } else { const s = S; demo = false; newBattle({ map: s.map, seed: s.seed, diff: s.diff, players: s.P.filter(p => !p.nt).map((p, i) => ({ f: p.f, c: p.c, team: p.team, ai: i ? 1 : 0 })) }); begin(view.skyName); startView(); } } });
function quality() { vq.shadow = !!cfg.hq; vq.ratio = cfg.hq ? 2 : 1.25; resize(); }

// ---------- loop ----------
const RD = matchMedia('(prefers-reduced-motion:reduce)').matches;
function frame(t) {
  requestAnimationFrame(frame); const dt = Math.min(.1, (t - last) / 1000 || 0); last = t; if (playing && !paused) pace(dt); step(dt);
}
let slow = 0, seenF = 0; // if a phone cannot keep up, give up sharpness first, then shadows
function pace(dt) { if (dt > .09 || document.hidden) return; seenF += dt; slow += (dt - slow) * .03; if (seenF < 4) return; if (slow > .031) { seenF = 1; if (vq.ratio > 1.05) { vq.ratio = Math.max(1, vq.ratio - .3); resize(); } else if (vq.shadow) { vq.shadow = false; resize(); } slow = .02; } }
function step(dt) {
  const run = playing ? !paused : true;
  if (NET.on && playing) { NET.step(dt); events(); } else if (run) { acc += dt * TPS * (playing ? cfg.spd : 1); let n = 0; while (acc >= 1 && n++ < 5) { tick(); acc--; } if (acc > 1) acc = 0; events(); if (demo && S.over) startDemo(); }
  if (playing && !paused) {
    if (watching) { vis.fill(1); seen.fill(1); for (const b of S.B) b.sn = 1; }
    if (!g) { camS.x += vel[0]; camS.z += vel[1]; vel[0] *= .9; vel[1] *= .9; } const k = dt * camS.d * .9; if (keys.a || keys.arrowleft) camS.x -= k; if (keys.d || keys.arrowright) camS.x += k; if (keys.w || keys.arrowup) camS.z -= k; if (keys.s || keys.arrowdown) camS.z += k; clampCam();
    saveT += dt; cloudT += dt; if (saveT > 15) { saveT = 0; const c = cloudT > 60; if (c) cloudT = 0; autosave(c); }
    if ((hudT -= dt) <= 0) { hudT = .2; drawHud(); }
  } else if (!playing && !RD) { camS.x = N / 2 - 1 + Math.sin(view.anim * .07) * 5; }
  view.draw(NET.on && playing ? NET.alpha() : paused && playing ? 0 : Math.min(1, acc), paused && playing ? 0 : dt, sel, ring => {
    if (aim?.b) { const s = BUILDS[aim.b].s / 2, ok = canPlace(ME, aim.b, aim.x, aim.y); view.ghost.position.set(aim.x + s, .05, aim.y + s); view.plate.position.set(aim.x + s, .07, aim.y + s); view.plate.material.color.setHex(ok ? 0x35d0c0 : 0xff4530); if (BUILDS[aim.b].r) ring(aim.x + s, aim.y + s, BUILDS[aim.b].r, 0xffd76a); }
    else if (aim) { ring(aim.x, aim.y, POWERS[aim.p].r, 0xffd76a); ring(aim.x, aim.y, .4, 0xffd76a); }
    if (playing && S.vars.to) { ring(S.vars.to[0], S.vars.to[1], 4.5, 0x5fe3a0); ring(S.vars.to[0], S.vars.to[1], 4 + Math.sin(view.anim * 3) * .3, 0x5fe3a0); } const b = playing && selB(); if (b && b.rx && b.p === ME) { ring(b.rx, b.ry, .5, 0x35d0c0); view.line([cx(b), .3, cy(b)], [b.rx, .15, b.ry], .05, .03, 0x35d0c0); } if (b && b.k === 'turret') ring(cx(b), cy(b), BUILDS.turret.r, 0xffd76a);
  });
}
function boot(hot) {
  const readSet = () => { try { Object.assign(cfg, JSON.parse(store.get('set')?.d || '{}')); prog = JSON.parse(store.get('prog')?.d || '{}'); } catch (e) {} };
  store.onchange = () => { readSet(); if (!playing && ['home', 'camp', 'loads', 'ladder'].includes(screen)) show(screen); };
  store.open(); readSet();
  if (!window.THREE) { $('ld').textContent = 'The 3D library did not load. Check your connection and reload.'; return; }
  try { initView(cv); } catch (e) { $('ld').textContent = 'This browser cannot draw 3D (WebGL is off). Try Chrome or Safari on a recent phone.'; return; }
  quality(); if (hot?.r && restore({ d: hot.r })) pause(); else { startDemo(); if (window.INVITE) NET.click('mp'); else show('home'); }
  window.claude?.hot?.snapshot?.(() => playing && !S.over ? { r: pack() } : {});
  requestAnimationFrame(frame);
}
NET.ui = { $, esc, show, toast, play, row, pick, begin, startView, screen: () => screen, playing: () => playing, sky: s => { view.skyName = s; }, reset: () => { sel.clear(); hudNow(); }, menu: toMenu, lobbyBack: () => { playing = false; paused = true; hud.hidden = true; startDemo(); NET.bh = ''; NET.lobby(1); } };
window.__t = { step, tap, sel: () => sel, setSel: s => { sel = s; hudNow(); }, tab: t => { tab = t; hudNow(); }, goMission, stop: () => { window.requestAnimationFrame = () => 0; } };
const h = window.claude?.hot; const go = d => requestAnimationFrame(() => setTimeout(() => boot(d), 30)); h?.ready ? h.ready(go) : go(h?.data); // let the title paint before the textures are made
}
