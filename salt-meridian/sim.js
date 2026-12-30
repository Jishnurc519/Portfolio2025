// Salt Meridian: battle simulation. No drawing here. The whole battle lives in S, which is plain JSON, so a save is S itself.
let S = null, terr = null, occ = null, weak = null, flowVer = 0, flows = new Map(), vis = null, seen = null, EV = [], demo = false;
const rnd = () => { S.rs = (S.rs * 1664525 + 1013904223) >>> 0; return S.rs / 4294967296; };
const idx = (x, y) => (y | 0) * N + (x | 0);
const inb = (x, y) => x >= 0 && y >= 0 && x < N && y < N;
const hyp = (x, y) => Math.sqrt(x * x + y * y);
// Same answer on every phone: browsers differ in the last digits of the built-in sin, cos and atan2, which would pull a shared battle apart.
const PI = 3.141592653589793;
function sin(x) { x -= Math.floor(x / (2 * PI) + .5) * 2 * PI; if (x > PI / 2) x = PI - x; else if (x < -PI / 2) x = -PI - x; const q = x * x; return x * (1 + q * (-1 / 6 + q * (1 / 120 + q * (-1 / 5040 + q * (1 / 362880 + q * (-1 / 39916800 + q / 6227020800)))))); }
const cos = x => sin(x + PI / 2);
function atan(x) { let k = 0, s = 1; if (x < 0) { x = -x; s = -1; } if (x > 1) { x = 1 / x; k = 1; } let b = 0; if (x > .4142135623730951) { b = PI / 4; x = (x - 1) / (x + 1); } const q = x * x; let a = 0; for (let i = 23; i > 0; i -= 2) a = 1 / i - q * a; a = b + x * a; return s * (k ? PI / 2 - a : a); }
function atan2(y, x) { return x > 0 ? atan(y / x) : x < 0 ? (y >= 0 ? atan(y / x) + PI : atan(y / x) - PI) : y > 0 ? PI / 2 : y < 0 ? -PI / 2 : 0; }
let ME = 0, EX = false; // ME: which player this phone is. EX: carrying out a shared order, so personal fog must not decide it

// faction-adjusted stats
const FULL = [...FACTIONS.map((f, i) => ({ i, m: f.mod, x: {} })), ...COMMANDERS.map(c => ({ i: c.f, m: FACTIONS[c.f].mod, x: c.mod }))];
const D = FULL.map(({ i, m, x }) => {
  const o = {}, mul = k => (m[k] || 1) * (x[k] || 1);
  for (const k in UNITS) {
    const u = { ...UNITS[k], k };
    u.hp = Math.round(u.hp * mul('hp') * mul(u.c + 'Hp'));
    u.spd *= mul('spd') * (u.c === 'veh' ? mul('vehSpd') : 1);
    u.cost = Math.round(u.cost * mul('cost') * (x.rc?.[u.role] || 1) / 10) * 10;
    u.dmg *= x.wd?.[u.w] || 1;
    u.sight = (u.sight || Math.max(7, Math.min(8, u.r + 1))) * mul('sight');
    o[k] = u;
  }
  for (const k in BUILDS) {
    const b = { ...BUILDS[k], k, c: 'bld', isB: 1 };
    b.cost = Math.round(b.cost * mul('cost') / 10) * 10; b.sight = (b.sight || 7.5) * mul('sight');
    if (k === 'super') { b.n = SUPER[i].n; b.d = SUPER[i].d; }
    o[k] = b;
  }
  return o;
});
const level = () => (S.mission || demo ? DIFF : FREE)[S.diff];
const DP = p => D[S.P[p].c >= 0 ? 3 + S.P[p].c : S.P[p].f];
const nameOf = e => def(e).n;
const asKey = (p, k) => k in UNITS || k in BUILDS ? k : ROLE[S.P[p].f][k]; // 'tank' -> that side's tank
const ally = p => S.P[p].team === S.P[ME].team;
const def = e => DP(e.p)[e.k];
const isB = e => e.k in BUILDS;
const cx = e => isB(e) ? e.x + BUILDS[e.k].s / 2 : e.x;
const cy = e => isB(e) ? e.y + BUILDS[e.k].s / 2 : e.y;
const foe = (a, b) => S.P[a].team !== S.P[b].team && !S.P[a].nt && !S.P[b].nt;
let byId = new Map();
const get = id => byId.get(id);

function genMap(id, seed) {
  const lo = S?.lo, m = lo && !lo.extra ? { ...MAPS[id], ...lo } : MAPS[id]; N = m.size || 72; const T = new Uint8Array(N * N);
  const h = (x, y) => { const v = sin(x * 12.99 + y * 78.23 + seed) * 43758.5; return v - Math.floor(v); };
  const wob = a => 1 + .16 * sin(a * 3 + seed) + .1 * sin(a * 5 + seed * 2);
  const put = (list, v) => { for (const [x0, y0, rx, ry] of list) for (const f of [0, 1]) {
    const X = f ? N - 1 - x0 : x0, Y = f ? N - 1 - y0 : y0;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const dx = (x - X) / rx, dy = (y - Y) / ry, a = atan2(f ? -dy : dy, f ? -dx : dx);
      if (hyp(dx, dy) < wob(a)) T[idx(x, y)] = v;
    } } };
  put(m.pools, 2); put(m.rocks, 1); if (lo?.extra) { const Z = T.slice(); put(lo.pools, 2); put(lo.rocks, 1); for (let i = 0; i < T.length; i++) if (Z[i]) T[i] = Z[i]; }
  // strokes laid over the shapes, in order: [what, x0, y0, x1, y1, half width]. 0 opens the ground again
  if (lo?.paint) for (const [v, a, b, c, d, w] of lo.paint) for (const f of [0, 1]) { const A = f ? N - 1 - a : a, B = f ? N - 1 - b : b, C2 = f ? N - 1 - c : c, D2 = f ? N - 1 - d : d, L = (C2 - A) ** 2 + (D2 - B) ** 2 || 1; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = f ? N - 1 - x : x, Y = f ? N - 1 - y : y, t = Math.max(0, Math.min(1, ((x - A) * (C2 - A) + (y - B) * (D2 - B)) / L)), g = hyp(x - A - t * (C2 - A), y - B - t * (D2 - B)); if (g < w + (w > 1.6 ? .5 * sin(X * .9 + Y * .4 + seed) + .4 * sin(Y * 1.1 - X * .3) : 0)) T[idx(x, y)] = v; } }
  for (let i = 0; i < N; i++) for (let j = 0; j < 2; j++) if (j < 1 || h(i >> 1, j) > .5) T[idx(i, j)] = T[idx(i, N - 1 - j)] = T[idx(j, i)] = T[idx(N - 1 - j, i)] = 1;
  const clear = (x0, y0, r) => { for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) if (hyp(x - x0, y - y0) < r) T[idx(x, y)] = 0; };
  const F = m.fields.flatMap(([x, y]) => [[x, y], [N - 1 - x, N - 1 - y]]);
  for (const [x, y] of F) clear(x, y, 3.6);
  clear(...m.start, 9); clear(N - 1 - m.start[0], N - 1 - m.start[1], 9);
  clear(12, 12, 6); clear(N - 13, N - 13, 6); const V = (m.civ || []).flatMap(([k, x, y]) => { const s = BUILDS[k].s; return lo && !lo.extra && x * 2 === N - s && y * 2 === N - s ? [[k, x, y]] : [[k, x, y], [k, N - s - x, N - s - y]]; }); for (const [k, x, y] of V) clear(x + BUILDS[k].s / 2 - .5, y + BUILDS[k].s / 2 - .5, 2.8);
  const W = new Uint8Array(N * N); if (lo?.weak) for (const [a, b, r] of lo.weak) for (const f of [0, 1]) { const X = f ? N - 1 - a : a, Y = f ? N - 1 - b : b; for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) if (!T[idx(x, y)] && hyp(x - X, y - Y) < r * wob(atan2(f ? Y - y : y - Y, f ? X - x : x - X))) W[idx(x, y)] = 1; }
  if (S?.sunk) for (const c of S.sunk) if (W[c]) T[c] = 2;
  return { T, F, V, W };
}
function reocc() {
  occ = terr.slice();
  for (const b of S.B) { const s = BUILDS[b.k].s; for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) occ[idx(b.x + x, b.y + y)] = 3; }
  flows.clear(); flowVer++;
}
const blocked = (x, y, h) => { if (!inb(x, y)) return true; const o = occ[idx(x, y)]; return o > 0 && !(h && o === 2); };

// one distance field per destination, shared by every unit heading there
let FQ = new Int32Array(1 << 16), FB = new Uint8Array(0); // reused between searches, so nothing is thrown away
function flow(c, H) {
  const key = H ? c + N * N : c; let f = flows.get(key); if (f) return f;
  if (flows.size > 90) flows.delete(flows.keys().next().value);
  const W = N + 2; f = new Uint16Array(N * N).fill(65535); if (FB.length !== W * W) FB = new Uint8Array(W * W); FB.fill(1); // walled in by one cell, so the edges need no checking
  for (let y = 0; y < N; y++) for (let x = 0, i = y * N, k = (y + 1) * W + 1; x < N; x++, i++, k++) { const o = occ[i]; FB[k] = o > 0 && !(H && o === 2) ? 1 : 0; }
  const X = c % N, Y = c / N | 0; let n = 0;
  for (let r = 0; r < 12 && !n; r++) for (let y = Y - r; y <= Y + r; y++) for (let x = X - r; x <= X + r; x++)
    if (Math.max(Math.abs(x - X), Math.abs(y - Y)) === r && !blocked(x, y, H)) { f[idx(x, y)] = 0; FQ[n++] = idx(x, y); }
  for (let h = 0; h < n; h++) {
    if (n + 8 > FQ.length) { const q = new Int32Array(FQ.length * 2); q.set(FQ); FQ = q; }
    const i = FQ[h], k = i + W + 1 + (i / N | 0) * 2, a = f[i] + 10, b = f[i] + 14, l = FB[k - 1], r = FB[k + 1], u = FB[k - W], d = FB[k + W];
    if (!u && a < f[i - N]) { f[i - N] = a; FQ[n++] = i - N; } if (!l && a < f[i - 1]) { f[i - 1] = a; FQ[n++] = i - 1; } if (!r && a < f[i + 1]) { f[i + 1] = a; FQ[n++] = i + 1; } if (!d && a < f[i + N]) { f[i + N] = a; FQ[n++] = i + N; }
    if (!u && !l && !FB[k - W - 1] && b < f[i - N - 1]) { f[i - N - 1] = b; FQ[n++] = i - N - 1; } if (!u && !r && !FB[k - W + 1] && b < f[i - N + 1]) { f[i - N + 1] = b; FQ[n++] = i - N + 1; }
    if (!d && !l && !FB[k + W - 1] && b < f[i + N - 1]) { f[i + N - 1] = b; FQ[n++] = i + N - 1; } if (!d && !r && !FB[k + W + 1] && b < f[i + N + 1]) { f[i + N + 1] = b; FQ[n++] = i + N + 1; }
  }
  flows.set(key, f); return f;
}
function los(x0, y0, x1, y1, H) {
  const d = hyp(x1 - x0, y1 - y0), n = Math.ceil(d / .35);
  for (let i = 1; i <= n; i++) if (blocked(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, H)) return false;
  return true;
}
function freeNear(x, y, used, H) {
  for (let r = 0; r < 14; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
    if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue;
    const X = (x | 0) + i, Y = (y | 0) + j;
    if (!blocked(X, Y, H) && !(used && used.has(idx(X, Y)))) { used && used.add(idx(X, Y)); return [X + .5, Y + .5]; }
  }
  return [x, y];
}

function newBattle(o) { Object.assign(FIGHT, { next: 0, at: -1, dead: [] }); // {map, seed, players:[{f,ai,team}], diff, mission}
  EV = []; genMap(o.map, 1);
  S = { v: 3, t: 0, rs: o.seed || 7, seed: (o.seed || 7) % 1000, map: o.map, diff: o.diff ?? 1, mission: o.mission || '', nid: 1, P: [], U: [], B: [], R: [], J: [], E: [], vars: {}, sunk: [], wk: {}, lo: null, over: 0, kills: 0, lost: 0, exp: '' };
  [...o.players, { f: 0, team: 9, nt: 1, cash: 0 }].forEach((p, i) => S.P.push({ f: p.f, bs: p.bs || [], c: p.c ?? -1, nt: p.nt || 0, ai: p.ai || 0, team: p.team ?? i, cash: (p.cash ?? 5000) + (COMMANDERS[p.c]?.cash || 0), pg: 0, pu: 0, xp: 0, stars: 0, spent: 0, pw: {}, up: {}, sb: 0, A: { next: 0, size: 0, atk: 0, alarm: null } }));
  if (o.vary) S.lo = makeLayout(o.map, o.seed || 7);
  derive();
  const g = genMap(S.map, S.seed);
  { const m = MAPS[S.map].start, H = [m, [N - 1 - m[0], N - 1 - m[1]]]; for (const [x, y] of g.F) S.R.push({ id: S.nid++, x: x + .5, y: y + .5, amt: H.some(h => hyp(h[0] - x, h[1] - y) < 17) ? 11000 : 17000 }); }
  for (const [k, x, y] of g.V) addB(S.P.length - 1, k, x, y, 1);
  S.P.forEach(P => { if (P.c >= 0) P.pw[COMMANDERS[P.c].pw] = 1; else if (!P.nt && !o.mission) { P.stars = 1; P.xp = STARS[0]; P.cash += 1000; } }); // a plain army gets a free star and spare lithium instead of a specialty
  const st = MAPS[S.map].start, spots = [st, [N - 1 - st[0], N - 1 - st[1]], [12, 12], [N - 13, N - 13]], pos = o.players.map((p, i) => spots[p.at ?? i]);
  o.players.forEach((p, i) => { if (p.base !== 0) startBase(i, pos[i][0], pos[i][1]); S.P[i].home = pos[i]; });
  return S;
}
function startBase(p, x, y) {
  addB(p, 'hq', x - 1, y - 1, 1);
  const s = y > N / 2 ? -1 : 1, t = x > N / 2 ? -1 : 1;
  for (let i = 0; i < 2; i++) addU(p, 'rifle', x + t * 3 + i, y + s * 3);
  addU(p, 'scout', x + t * 4, y + s * 2);
}
function derive() { // rebuild everything that is not stored in the save
  S.sunk ||= []; S.wk ||= {}; { const g = genMap(S.map, S.seed); terr = g.T; terr0 = terr.slice(); weak = S.lo ? g.W : null; } byId = new Map();
  for (const e of [...S.U, ...S.B]) byId.set(e.id, e);
  for (const u of S.U) { u.px = u.x; u.py = u.y; }
  reocc(); vis = new Uint8Array(N * N); seen = new Uint8Array(N * N);
  if (S.exp) { let i = 0, v = 0; for (const r of S.exp.split(',')) { const n = parseInt(r, 36); seen.fill(v, i, i + n); i += n; v ^= 1; } }
  power(); sight();
}
let terr0 = null;
function rewind(str) { // back to an exact earlier moment of this same battle, fast: the ground is the same, only what has happened on it changes
  const was = S; S = JSON.parse(str); EV.length = 0; terr = terr0.slice(); for (const c of S.sunk || []) terr[c] = 2; byId = new Map(); for (const e of S.U) byId.set(e.id, e); for (const e of S.B) byId.set(e.id, e); for (const u of S.U) { u.px = u.x; u.py = u.y; }
  if (was) { const sn = new Set(); for (const b of was.B) if (b.sn) sn.add(b.id); for (const b of S.B) if (sn.has(b.id)) b.sn = 1; }
  reocc(); power(); sight(); }
function packSave() {
  let out = [], v = 0, n = 0;
  for (const c of seen) if (c === v) n++; else { out.push(n.toString(36)); v = c; n = 1; }
  out.push(n.toString(36)); S.exp = out.join(',');
  return JSON.stringify(S, function (k, v) { return ['px', 'py', 'va', 'vt', 'tx', 'ty'].includes(k) && this.id && this.k in UNITS ? undefined : typeof v === 'number' && v % 1 ? Math.round(v * 1000) / 1000 : v; });
}
function loadSave(str) { S = JSON.parse(str); EV = []; Object.assign(FIGHT, { next: 0, at: -1, dead: [] });
  if (S.v < 2) { // saves from the first version: rename units to each side's own, add the neutral side
    for (const P of S.P) { P.c = -1; P.nt = 0; P.sb = 0; } S.P.push({ f: 0, c: -1, nt: 1, team: 9, ai: 0, cash: 0, pg: 0, pu: 0, xp: 0, stars: 0, spent: 0, pw: {}, up: {}, sb: 0, A: { next: 0, size: 0, atk: 0, alarm: null } });
    const fix = (p, k) => asKey(p, k) || 'hauler'; for (const u of S.U) u.k = fix(u.p, u.k); for (const b of S.B) for (const q of b.q) if (!UPGRADES[q.k]) q.k = fix(b.p, q.k); S.v = 2; }
  S.v = 3;
  derive(); }

function addU(p, k, x, y) {
  k = asKey(p, k); [x, y] = UNITS[k].c === 'air' ? [x, y] : freeNear(x, y, null, UNITS[k].hov);
  const u = { id: S.nid++, k, p, x, y, px: x, py: y, a: rnd() * 6, ta: 0, hp: 0, cd: 0, o: null, tg: 0, xp: 0, rk: 0, ax: x, ay: y, st: 0 };
  u.hp = def(u).hp; if (k === 'hauler') { u.ld = 0; u.h = 0; u.f = 0; }
  S.U.push(u); byId.set(u.id, u); return u;
}
function addB(p, k, x, y, done) {
  const b = { id: S.nid++, k, p, x, y, hp: 1, c: done ? 1 : 0, q: [], cd: 0, a: 0, tg: 0, rx: 0, ry: 0, sn: p === ME ? 1 : 0 };
  b.hp = done ? def(b).hp : def(b).hp * .15;
  S.B.push(b); byId.set(b.id, b); reocc();
  for (const u of S.U) if (UNITS[u.k].c !== 'air' && blocked(u.x, u.y, UNITS[u.k].hov)) { [u.x, u.y] = freeNear(u.x, u.y); }
  if (done) power(); return b;
}
function power() { for (const p of S.P) p.pg = p.pu = 0; for (const b of S.B) if (b.c >= 1) { const w = BUILDS[b.k].pw; w > 0 ? S.P[b.p].pg += w + (b.k === 'gen' && S.P[b.p].up.cells ? 3 : 0) : S.P[b.p].pu -= w; } }
const lowPower = p => S.P[p].pu > S.P[p].pg;
const has = (p, k) => S.B.some(b => b.p === p && b.k === k && b.c >= 1);
// ---------- bases ----------
const hqs = p => S.B.filter(b => b.p === p && b.k === 'hq' && b.c >= 1), reachOf = () => REACH;
const inBase = (p, x, y) => S.B.some(b => b.p === p && b.k === 'hq' && b.c >= 1 && hyp(cx(b) - x, cy(b) - y) <= reachOf(b));
const cap = p => S.U.reduce((n, u) => n + (u.p === p ? 1 + (u.cg?.length || 0) : 0), 0) + S.B.reduce((n, b) => n + (b.p === p && !BUILDS[b.k].crew && b.cg?.length || 0), 0);
const CAP = 60;
const guard = k => !!BUILDS[k]?.guard, allowed = k => { const B = S.vars.ban || []; return !B.includes(k) && !(guard(k) && k !== 'aatower' && B.includes('turret')); };

// ---------- commands (used by the player and by the AI) ----------
function buildState(p, k) {
  const d = DP(p)[k];
  if (!allowed(k)) return 'Not in this mission';
  if (d.old) return 'Not built any more';
  if (d.only !== undefined && d.only !== S.P[p].f) return 'Not for this side';
  if (k === 'super' && S.B.some(b => b.p === p && b.k === k)) return 'One at a time';
  if (d.need && !has(p, d.need)) return 'Needs ' + BUILDS[d.need].n;
  if (k !== 'hq' && !S.B.some(b => b.p === p && b.k === 'hq')) return 'Needs Command';
  if (S.B.filter(b => b.p === p && b.c < 1).length >= 2) return 'Crews busy';
  return S.P[p].cash < d.cost ? 'Costs ' + d.cost : '';
}
function canPlace(p, k, x, y) {
  const s = BUILDS[k].s; let near = false;
  for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) if (blocked(x + i, y + j) || p === ME && !EX && !demo && !S.P[p].ai && !seen[idx(x + i, y + j)]) return false;
  for (const r of S.R) if (hyp(r.x - x - s / 2, r.y - y - s / 2) < 2.6 + s / 2) return false;
  for (const b of S.B) if (b.p === p && !BUILDS[b.k].civ && hyp(cx(b) - x - s / 2, cy(b) - y - s / 2) < 7.5 + BUILDS[b.k].s / 2) near = true;
  for (const u of S.U) if (foe(u.p, p) && u.x > x - .3 && u.y > y - .3 && u.x < x + s + .3 && u.y < y + s + .3) return false;
  if (k === 'hq') { // a new base: held by a squad, clear of your other bases and of the enemy
    const X = x + 1.5, Y = y + 1.5; for (const b of S.B) { const g = hyp(cx(b) - X, cy(b) - Y); if (b.p === p && b.k === 'hq' && g < 15 || foe(b.p, p) && !BUILDS[b.k].civ && g < 13) return false; }
    return S.U.some(u => u.p === p && UNITS[u.k].c !== 'air' && hyp(u.x - X, u.y - Y) < 7.5); }
  return near;
}
function place(p, k, x, y) {
  if (buildState(p, k) || !canPlace(p, k, x, y)) return null;
  S.P[p].cash -= DP(p)[k].cost; return addB(p, k, x, y);
}
function trainState(p, k) {
  const up = UPGRADES[k];
  if (up) return up.only !== undefined && up.only !== S.P[p].f ? 'Not yours' : !allowed('lab') ? 'Not in this mission' : !has(p, 'lab') ? 'Needs Laboratory' : S.P[p].up[k] ? 'Done' : S.B.some(b => b.p === p && b.q.some(q => q.k === k)) ? 'Working' : S.P[p].cash < up.cost ? 'Costs ' + up.cost : '';
  const d = DP(p)[k];
  if (!allowed(k) || !allowed(d.from) || !allowed(d.role)) return 'Not in this mission';
  if (d.only !== undefined && d.only !== S.P[p].f) return 'Not yours';
  if (d.boss && !S.P[p].bs?.includes(k)) return 'Beat it in the campaign'; if (d.boss && (S.U.some(u => u.p === p && UNITS[u.k].boss) || S.B.some(b => b.p === p && b.q.some(q => UNITS[q.k]?.boss)))) return 'One at a time';
  if (!has(p, d.from)) return 'Needs ' + BUILDS[d.from].n;
  if (d.lab && !has(p, 'lab')) return 'Needs Laboratory';
  if (cap(p) + S.B.reduce((n, b) => n + (b.p === p ? b.q.length : 0), 0) >= CAP) return 'Army full';
  return S.P[p].cash < d.cost ? 'Costs ' + d.cost : '';
}
function train(p, k) {
  if (trainState(p, k)) return false;
  const from = UPGRADES[k] ? 'lab' : UNITS[k].from, c = UPGRADES[k] ? UPGRADES[k].cost : DP(p)[k].cost;
  const b = S.B.filter(b => b.p === p && b.k === from && b.c >= 1).sort((a, b) => a.q.length - b.q.length)[0];
  if (b.q.length >= 9) return false;
  S.P[p].cash -= c; b.q.push({ k, t: 0 }); return true;
}
function untrain(p, k) {
  for (const b of S.B) if (b.p === p) for (let i = b.q.length - 1; i >= 0; i--) if (b.q[i].k === k) {
    b.q.splice(i, 1); S.P[p].cash += UPGRADES[k] ? UPGRADES[k].cost : DP(p)[k].cost; return true; }
  return false;
}
function sell(b) { S.P[b.p].cash += Math.round(def(b).cost * .5 * b.hp / def(b).hp); for (const q of b.q) S.P[b.p].cash += (UPGRADES[q.k] || DP(b.p)[q.k]).cost; b.hp = -1; b.sold = 1; }
function order(us, t, x, y, tid) { // t: m move, am advance, a attack, h harvest, s stop
  const T0 = t === 'a' ? get(tid) : null; if (t === 'a') { if (!T0) return; x = cx(T0); y = cy(T0); } if (!(x >= 0 && y >= 0)) return; // an attack always knows where it is going
  const used = new Set(), fc = idx(Math.max(1, Math.min(N - 2, x)), Math.max(1, Math.min(N - 2, y)));
  for (const u of us) {
    u.tg = 0; u.st = 0; u.stay = t === 's' ? 1 : 0;
    if (t === 's') { u.o = null; u.ax = u.x; u.ay = u.y; continue; }
    if (u.k === 'hauler') { if (t === 'h') { u.f = tid; u.h = u.ld ? 2 : 0; u.o = null; } else if (t !== 'a') { const g = freeNear(x, y, used); u.o = { t: 'm', x: g[0], y: g[1], f: fc }; } continue; }
    if (t === 'g' && UNITS[u.k].c === 'inf' || t === 'c' && (UNITS[u.k].capt || UNITS[u.k].role === 'rifle' && S.P[get(tid)?.p]?.nt)) { u.o = { t, id: tid }; continue; }
    if (t === 'g' || t === 'c') continue;
    if (t === 'a') { const d = UNITS[u.k], can = d.r && MATRIX[d.w]?.[def(T0).c]; if (can) { u.o = { t, id: tid }; u.tg = tid; continue; }
      // cannot hurt it: gunners come along and fight what they can, the unarmed follow and stop short
      const D = hyp(u.x - x, u.y - y) || 1, k = d.r ? 0 : Math.min(D, 7) / D, p = freeNear(x + (u.x - x) * k, y + (u.y - y) * k, used, d.hov); used.add(idx(p[0], p[1])); u.o = { t: d.r ? 'am' : 'm', x: p[0], y: p[1], f: idx(p[0], p[1]) }; u.ax = p[0]; u.ay = p[1]; continue; }
    if (t === 'h') t = 'm'; const tt = UNITS[u.k].r || UNITS[u.k].heal ? t : 'm';
    const g = freeNear(x, y, used, UNITS[u.k].hov); if (UNITS[u.k].role !== 'truck') { const X = g[0] | 0, Y = g[1] | 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) used.add(idx(X + i, Y + j)); } u.o = { t: tt, x: g[0], y: g[1], f: fc }; u.ax = g[0]; u.ay = g[1];
  }
}
function board(u, c) { c.cg = c.cg || []; if (c.cg.length >= BUILDS[c.k]?.cap && 1 || c.cg.length >= UNITS[c.k]?.cap) return false; if (BUILDS[c.k]?.civ && c.p !== u.p) { if (!S.P[c.p].nt) return false; c.p = u.p; } S.U = S.U.filter(x => x !== u); byId.delete(u.id); u.o = null; u.tg = 0; c.cg.push(u); EV.push({ e: 'in', p: u.p, x: cx(c), y: cy(c) }); return true; }
function unload(c, frac = 1) { const L = c.cg || []; c.cg = []; for (const u of L) { u.p = c.p; [u.x, u.y] = freeNear(cx(c), cy(c) + (isB(c) ? BUILDS[c.k].s / 2 + .5 : .5)); u.px = u.ax = u.x; u.py = u.ay = u.y; u.tg = 0; u.o = null; u.hp *= frac; S.U.push(u); byId.set(u.id, u); } if (BUILDS[c.k]?.cap && BUILDS[c.k].civ) c.p = S.P.length - 1; }
// The bomb. Late, dear, once each, and it does not care whose side anybody is on. About 15% of the map
const BOMB = { at: 900, cash: 12000, stars: 5, warn: 20 }, nukeR = () => N * .2185;
const nukeWhy = p => { const P = S.P[p]; return P.pw.nuke ? 'Already used' : secs() < BOMB.at ? 'After ' + clock(BOMB.at) : !S.B.some(b => b.p === p && b.k === 'super' && b.c >= 1) ? 'Needs superweapon' : P.stars < BOMB.stars ? 'Needs ' + BOMB.stars + ' stars earned' : P.cash < BOMB.cash ? 'Costs ' + BOMB.cash : ''; };
function blast(x, y, p) { const r = nukeR(), sh = [], rb = [], far = (a, b) => hyp(a - x, b - y); EV.push({ e: 'nuke', x, y, r, p });
  for (const u of S.U) { const d = far(u.x, u.y); if (d < r) { if (sh.length < 110) sh.push([Math.round(u.x * 10) / 10, Math.round(u.y * 10) / 10, UNITS[u.k].c === 'inf' ? 0 : UNITS[u.k].c === 'air' ? 2 : 1]); u.hp = 0; u.cg = []; } else if (d < r * 1.3) u.hp *= .45; }
  for (const b of S.B) { const d = far(cx(b), cy(b)); if (d < r) { if (rb.length < 40) rb.push([cx(b), cy(b), BUILDS[b.k].s]); b.hp = 0; b.cg = []; } else if (d < r * 1.3) b.hp *= .6; }
  for (const q of S.R) if (far(q.x, q.y) < r) q.amt = 0; if (S.mn) S.mn = S.mn.filter(m => far(m[0], m[1]) > r); if (S.sv) S.sv = S.sv.filter(w => far(w[0], w[1]) > r);
  (S.nks ||= []).push({ x, y, r, t: S.t, p, sh, rb }); }
function fallout() { // the ground stays deadly for a minute. Then what the old government was after comes up: far more lithium than was ever lying on top
  for (const k of S.nks) { const q = S.t - k.t; if (q < 1200 && q % 20 === 0) for (const u of S.U) if (hyp(u.x - k.x, u.y - k.y) < k.r * .9) u.hp -= def(u).hp * (UNITS[u.k].c === 'inf' ? .1 : .035);
    if (q >= 1000 && q <= 1600 && q % 100 === 0) { const n = (q - 1000) / 100, a = n * 2.4 + k.x, d = n ? k.r * (.28 + .09 * n) : 0; for (let i = 0; i < 24; i++) { const x = Math.floor(k.x + cos(a + i * .5) * d * (1 - i * .015)) + .5, y = Math.floor(k.y + sin(a + i * .5) * d * (1 - i * .015)) + .5; if (!inb(x, y) || blocked(x, y) || S.R.some(q2 => q2.amt > 0 && hyp(q2.x - x, q2.y - y) < 4) || S.B.some(b => hyp(cx(b) - x, cy(b) - y) < 3.5)) continue; S.R.push({ id: S.nid++, x, y, amt: 26000 }); EV.push({ e: 'sprout', x, y }); break; } } } }
const powsOf = p => [...FPOW[S.P[p].f], ...(S.B.some(b => b.p === p && b.k === 'super') ? ['super'] : []), ...(!S.P[p].ai && !S.vars.noSuper && (!S.mission || allowed('super')) ? ['nuke'] : [])];
function powState(p, k) {
  const P = S.P[p]; if (k === 'super') return !has(p, 'super') ? 'locked' : lowPower(p) || P.pw.super > S.t ? 'wait' : 'ready';
  if (k === 'nuke') return nukeWhy(p) ? 'locked' : 'ready';
  if (!P.pw[k]) return P.stars - P.spent >= POWERS[k].star ? 'pick' : 'locked';
  return P.pw[k] > S.t ? 'wait' : 'ready';
}
function pickPower(p, k) { if (powState(p, k) !== 'pick') return false; S.P[p].spent += POWERS[k].star; S.P[p].pw[k] = 1; return true; }
function usePower(p, k, x, y) {
  if (powState(p, k) !== 'ready') return false;
  if (p === ME && !EX && !S.P[p].ai && ((k === 'drop' || k === 'armour') && !vis[idx(x, y)] || k === 'ambush' && !seen[idx(x, y)])) return false;
  S.P[p].pw[k] = S.t + POWERS[k].cd * TPS;
  if (k === 'nuke') S.P[p].cash -= BOMB.cash;
  if (k === 'levy') { S.P[p].cash += 900; EV.push({ e: 'levy', p }); return true; }
  S.E.push({ k, p, x, y, t: S.t, a: rnd() * 6.28, f: S.P[p].f }); EV.push({ e: 'pow', k, p, x, y, f: S.P[p].f }); return true;
}

// ---------- combat ----------
// missions were balanced around weaker defences, so on Easy and Normal the enemy's hold back a little
const soft = p => S.mission && p > 0 && S.diff < 2;
function hurt(e, dmg, w, src) {
  if (e.hp <= 0) return;
  const d = def(e); let m = dmg * MATRIX[w][d.c] * (e.k in BUILDS && e.c < 1 ? 1.4 : 1);
  for (const k in S.P[e.p].up) m *= UPGRADES[k]?.res?.[d.c] || 1;
  if (e.cg?.length && isB(e)) for (const u of e.cg) u.hp -= w === 'fire' ? m * .12 : m * .02;
  if (isB(e) && guard(e.k) && soft(e.p)) m *= 1.5;
  if (isB(e) && guard(e.k)) m *= w === 'art' ? .4 : w === 'sap' || w === 'bomb' ? .7 : .85; // built to be shot at
  if (isB(e) && guard(e.k) && !S.mission && S.t > 16800) m *= 1 + (S.t - 16800) / 1200 * .2; // nothing lasts for ever out here
  if (e.rk) m *= 1 - .1 * e.rk;
  e.ht = S.t;
  e.hp -= m; if (BUILDS[e.k]?.own && e.hp < 1) { e.hp = d.hp * .4; e.p = S.P.length - 1; e.cp = 0; return; } // wells, masts and clinics go neutral, they do not fall
  const s = src && get(src);
  if (isB(e) || e.k === 'hauler') { S.P[e.p].A.alarm = s ? [s.x, s.y, S.t] : null; if (!BUILDS[e.k]?.civ) EV.push({ e: 'hit', p: e.p, x: cx(e), y: cy(e), b: isB(e) }); }
  if (s && !isB(s)) { // give the attacker credit
    if (!e.tg && !isB(e) && !e.o && d.r && MATRIX[d.w][def(s).c] && e.k !== 'hauler') e.tg = s.id;
    if (e.hp <= 0) { s.xp += d.cost; const c = def(s).cost; const rk = s.xp > c * 6 ? 3 : s.xp > c * 3 ? 2 : s.xp > c ? 1 : 0; if (rk > s.rk) { s.rk = rk; EV.push({ e: 'rank', x: s.x, y: s.y, p: s.p }); } }
  }
  if (e.hp <= 0) for (const [i, P] of S.P.entries()) if (!P.nt && !S.P[e.p].nt && P.team !== S.P[e.p].team && (!s || s.p === i)) {
    P.xp += d.cost; while (P.stars < STARS.length && P.xp >= STARS[P.stars]) { P.stars++; EV.push({ e: 'star', p: i }); } break; }
}
function splash(x, y, r, dmg, w, p, src, main) {
  for (const L of [S.U, S.B]) for (const e of L) if (foe(e.p, p) && e.id !== main && (L === S.B || UNITS[e.k].c !== 'air')) {
    const d = hyp(cx(e) - x, cy(e) - y) - (L === S.B ? BUILDS[e.k].s / 2 : .3);
    if (d < r) hurt(e, dmg * (1 - .5 * Math.max(0, d) / r), w, src);
  }
}
function fire(e, t, d) {
  const x = cx(e), y = cy(e), tx = cx(t), ty = cy(t), dist = hyp(tx - x, ty - y);
  let dmg = d.dmg * (1 + .15 * (e.rk || 0)); for (const k in S.P[e.p].up) dmg *= UPGRADES[k]?.dmg?.[d.w] || 1; if (isB(e) && guard(e.k)) { if (soft(e.p)) dmg *= .7; for (const k in S.P[e.p].up) dmg *= UPGRADES[k]?.gd || 1; } e.fs = S.t;
  const v = { mg: 0, flak: 0, beam: 0, fire: 0, snipe: 0, sap: 0, bomb: 7, gun: 16, tur: 16, at: 9, art: 7 }[d.w];
  if (d.area) for (const u of S.U) if (u !== t && foe(u.p, e.p) && UNITS[u.k].c !== 'air' && hyp(u.x - tx, u.y - ty) < d.area) hurt(u, dmg * .7, d.w, e.id);
  if (!v) { hurt(t, dmg, d.w, e.id); EV.push({ e: 'shot', s: e.id, g: t.id, w: d.w, x, y, tx, ty, fa: UNITS[e.k]?.c === 'air', ta: def(t).c === 'air', p: e.p }); return; }
  for (let i = 0; i < (d.salvo || 1); i++) {
    const j = d.salvo ? 1.1 : 0;
    S.J.push({ w: d.w, x, y, tx: tx + (rnd() - .5) * j, ty: ty + (rnd() - .5) * j, a: S.t + i * 3, b: S.t + i * 3 + Math.max(2, dist / v * TPS), d: dmg, s: e.id, p: e.p, g: t.id, r: d.splash || 0, fa: UNITS[e.k]?.c === 'air' ? 1 : 0, ta: def(t).c === 'air' ? 1 : 0 });
  }
  EV.push({ e: 'muz', s: e.id, w: d.w, x, y, a: atan2(ty - y, tx - x), fa: UNITS[e.k]?.c === 'air' });
}
const edge = (e, t) => hyp(cx(t) - cx(e), cy(t) - cy(e)) - (isB(t) ? BUILDS[t.k].s / 2 - .2 : 0);
let PX = new Float64Array(0), PY = new Float64Array(0), PS = new Uint8Array(0);
function acquire(e, d, range) {
  let best = 0, bs = 1e9; const ex = cx(e), ey = cy(e), far = range + 5;
  for (const L of [S.U, S.B]) for (const t of L) {
    const qx = t.x - ex, qy = t.y - ey; if (qx > far || qx < -far || qy > far || qy < -far) continue;
    if (!foe(e.p, t.p) || t.hp <= 0 || t.hd) continue;
    const m = MATRIX[d.w][def(t).c]; if (!m) continue;
    const g = edge(e, t); if (g > range || d.min && g < d.min) continue;
    let s = g + (m < .5 ? 3 : 0); if (L === S.B) s += guard(t.k) && BUILDS[t.k].r || t.cg?.length ? 0 : 5; if (d.w === 'sap' || d.w === 'bomb') s -= L === S.B ? 9 : 0;
    if (s < bs) { bs = s; best = t.id; }
  }
  return best;
}
function valid(e, d) { const t = get(e.tg); if (!t || t.hp <= 0 || t.hd || !foe(e.p, t.p) || !MATRIX[d.w][def(t).c]) { e.tg = 0; return null; } return t; }

// ---------- movement ----------
function steer(u, d, gx, gy, fc) { // returns true on arrival
  const air = d.c === 'air', dx = gx - u.x, dy = gy - u.y, dist = hyp(dx, dy);
  if (dist < .18) return true;
  let vx = dx, vy = dy;
  if (!air && !(dist < 9 && los(u.x, u.y, gx, gy, d.hov))) {
    const f = flow(fc, d.hov), x = u.x | 0, y = u.y | 0; let b = f[idx(x, y)], X = -1, Y = -1;
    if (b === 65535) b = 65536; // standing somewhere odd: take any way out
    for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) {
      if (!i && !j || blocked(x + i, y + j, d.hov) || i && j && (blocked(x + i, y, d.hov) || blocked(x, y + j, d.hov))) continue;
      const c = f[idx(x + i, y + j)]; if (c < b) { b = c; X = x + i; Y = y + j; }
    }
    if (X < 0) return true;
    vx = X + .5 - u.x; vy = Y + .5 - u.y;
  }
  const a = atan2(vy, vx); let da = atan2(sin(a - u.a), cos(a - u.a));
  const turn = d.c === 'inf' ? .6 : .2; u.a += Math.max(-turn, Math.min(turn, da));
  const sp = d.spd / TPS * (u.od > S.t ? 1.4 : 1) * (u.sl > S.t ? .5 : 1) * (Math.abs(da) > 1.1 && d.c === 'veh' ? .25 : 1), l = hyp(vx, vy), st = Math.min(sp, dist);
  nudge(u, vx / l * st, vy / l * st, air, d.hov);
  if (++u.st % 30 === 0) { const mv = hyp(u.x - (u.lx ?? -9), u.y - (u.ly ?? -9)); u.lx = u.x; u.ly = u.y; if (mv < .25 && dist < 5) return true; u.sk = mv < .4 ? (u.sk || 0) + 1 : 0; if (u.sk > 1) { u.sk = 0; if (dist < 8 && u.o && u.o.t !== 'g' && u.o.t !== 'c' && u.o.t !== 'a') return true; u.gh = S.t + 50; } } // held up by friends: close enough is fine, otherwise squeeze past them
  return false;
}
function nudge(u, dx, dy, air, H = UNITS[u.k].hov) {
  const x = Math.max(1, Math.min(N - 1.01, u.x + dx)), y = Math.max(1, Math.min(N - 1.01, u.y + dy));
  if (air || !blocked(x, y, H)) { u.x = x; u.y = y; } else if (!blocked(x, u.y, H)) u.x = x; else if (!blocked(u.x, y, H)) u.y = y;
  if (weak && !air && !H) { const c = idx(u.x, u.y); if (weak[c] && c !== u.wc) { const d = UNITS[u.k]; press(c, d.c === 'inf' ? .3 : WEIGH[d.role] || 2, u.x, u.y); } u.wc = c; }
}
function chase(u, d, t) {
  const g = edge(u, t);
  if (g <= d.r && !(d.min && g < d.min)) return true;
  if (d.min && g < d.min) { nudge(u, (u.x - cx(t)) / g * d.spd / TPS, (u.y - cy(t)) / g * d.spd / TPS); return false; }
  steer(u, d, cx(t), cy(t), idx(cx(t), cy(t))); return false;
}
function shootAt(e, d, t) {
  const a = atan2(cy(t) - cy(e), cx(t) - cx(e)); let da = atan2(sin(a - e.ta), cos(a - e.ta));
  e.ta += Math.max(-.35, Math.min(.35, da));
  if (e.cd <= 0 && Math.abs(da) < .5) { fire(e, t, d); e.cd = d.cd * TPS * (e.od > S.t ? .7 : 1) * (.93 + rnd() * .14); }
}
function haul(u, d) {
  const load = S.P[u.p].up.pans ? 150 : 120;
  if (u.o) { if (steer(u, d, u.o.x, u.o.y, u.o.f)) { u.o = null; } return; }
  if (u.h === 0) { // go to a bed
    let r = S.R.find(r => r.id === u.f && r.amt > 0 && inBase(u.p, r.x, r.y));
    if (!r) { u.f = 0; if ((S.t + u.id) % 10) return; let b = 1e9; const D = S.B.filter(q => q.p === u.p && q.k === 'depot' && q.c >= 1);
      for (const q of S.R) if (q.amt > 0 && inBase(u.p, q.x, q.y)) { let c = 40; for (const d of D) c = Math.min(c, hyp(cx(d) - q.x, cy(d) - q.y)); c = c * 1.5 + hyp(q.x - u.x, q.y - u.y) * .3; for (const o of S.U) if (o !== u && o.p === u.p && o.f === q.id) c += 4; if (c < b) { b = c; r = q; } }
      if (!r) return; u.f = r.id; }
    const a = u.id * 2.4, gx = r.x + cos(a) * 1.3, gy = r.y + sin(a) * 1.3;
    if (hyp(u.x - r.x, u.y - r.y) < 1.7 || steer(u, d, gx, gy, idx(r.x, r.y))) u.h = 1;
  } else if (u.h === 1) {
    const r = S.R.find(r => r.id === u.f); if (!r || r.amt <= 0) { u.h = u.ld ? 2 : 0; u.f = 0; return; }
    if (hyp(u.x - r.x, u.y - r.y) > 3) { u.h = 0; return; }
    const g = Math.min(3, r.amt); u.ld += g; r.amt -= g; if (r.amt <= 0 && !S.R.some(q => q.amt > 0 && inBase(u.p, q.x, q.y))) EV.push({ e: 'dry', p: u.p }); if (u.ld >= load) u.h = 2;
  } else {
    let b = null, bd = 1e9; for (const q of S.B) if (q.p === u.p && q.k === 'depot' && q.c >= 1) { const g = hyp(cx(q) - u.x, cy(q) - u.y); if (g < bd) { bd = g; b = q; } }
    if (!b) return;
    if (bd < 3.3) { const P = S.P[u.p], v = Math.round(u.ld * (P.ai && u.p ? level().inc * (S.vars.inc || 1) : 1)); P.cash += v; u.ld = 0; u.h = 0; EV.push({ e: 'cash', p: u.p, v, x: u.x, y: u.y }); }
    else steer(u, d, cx(b), cy(b), idx(cx(b), cy(b)));
  }
}

// ---------- the tick ----------
// Three things are heavy enough to turn the picture inside out around them: a superweapon landing, a Command falling, a massacre.
// One wave, a second or two, then nothing for a good while. Counted in battle ticks so every phone in a match agrees. Never saved.
const FIGHT = { next: 0, at: -1, len: 0, x: 0, y: 0, r: 0, why: 0, dead: [] };
function fightClock(from) {
  const F = FIGHT, go = (why, x, y, r, len, rest) => { Object.assign(F, { why, x, y, r, len, at: S.t, next: S.t + rest, dead: [] }); };
  for (let i = from; i < EV.length; i++) { const e = EV[i]; if (e.e === 'nuke') { F.next = S.t + 3600; F.at = -1; }
    if (e.e === 'pow' && e.k === 'super') { if (S.t >= F.next || F.why === 2) { go(0, e.x, e.y, 10, 48, 3600); F.at += 58; } }
    else if (e.e === 'die' && e.k === 'hq' && !e.sold && (F.at < 0 || S.t - F.at > 1800)) go(1, e.x, e.y, 11, 46, 3600);
    else if (e.e === 'die' && !e.b) { F.dead = F.dead.filter(d => S.t - d[2] < 70); F.dead.push([e.x, e.y, S.t]); if (S.t < F.next) continue; const n = F.dead.filter(d => (d[0] - e.x) ** 2 + (d[1] - e.y) ** 2 < 30); if (n.length >= 7) go(2, n.reduce((a, d) => a + d[0], 0) / n.length, n.reduce((a, d) => a + d[1], 0) / n.length, 6, 38, 2400); } }
}
function tick() { const from = EV.length; tick0(); fightClock(from); }
function tick0() {
  if (S.over) return; S.t++;
  for (const u of S.U) { u.px = u.x; u.py = u.y; }
  if (S.t % TPS === 0) for (const p of S.P) if (S.B.some(b => S.P[b.p] === p && b.k === 'hq')) p.cash += 3;
  if (S.t % TPS === 0) for (const b of S.B) if (b.c >= 1 && !S.P[b.p].nt) { if (b.k === 'well') S.P[b.p].cash += 5; if (b.k === 'market' && !lowPower(b.p)) S.P[b.p].cash += 9; if (b.k === 'rig') S.P[b.p].cash += 14; if (b.k === 'clinic' || b.k === 'works') for (const u of S.U) if (u.p === b.p && UNITS[u.k].c === (b.k === 'works' ? 'veh' : 'inf')) u.hp = Math.min(def(u).hp, u.hp + def(u).hp * .012); }
  if (S.t % 20 === 0) for (const u of S.U) if (UNITS[u.k].c === 'inf' && S.P[u.p].up.kit) u.hp = Math.min(def(u).hp, u.hp + def(u).hp * .012);
  // buildings
  for (const b of S.B) {
    const d = def(b), low = lowPower(b.p);
    if (b.c < 1) { const s = 1 / (d.t * TPS); b.c = Math.min(1, b.c + s); b.hp = Math.min(d.hp, b.hp + d.hp * .85 * s);
      if (b.c >= 1) { power(); if (b.k === 'super') { S.P[b.p].pw.super = S.t + POWERS.super.cd * TPS; EV.push({ e: 'superup', p: b.p }); } EV.push({ e: 'built', p: b.p, k: b.k, x: cx(b), y: cy(b) }); if (b.k === 'depot' && !S.vars.noHaul) addU(b.p, 'hauler', cx(b), b.y + (b.y > N / 2 ? -1 : 4)); } continue; }
    if (b.rep && b.hp < d.hp) { const P = S.P[b.p]; if (P.cash >= 1) { b.hp = Math.min(d.hp, b.hp + d.hp / 500); P.cash -= d.cost / 2000; } } else b.rep = 0;
    if (b.q.length) {
      const q = b.q[0], T = (UPGRADES[q.k] || UNITS[q.k]).t * TPS; q.t += low ? .5 : 1;
      if (q.t >= T) { b.q.shift();
        if (UPGRADES[q.k]) { S.P[b.p].up[q.k] = 1; power(); EV.push({ e: 'ready', p: b.p, k: q.k, x: cx(b), y: cy(b) }); }
        else { const s = d.s, u = addU(b.p, q.k, cx(b), cy(b) > N / 2 ? b.y - 1 : b.y + s); u.a = cy(b) > N / 2 ? -1.57 : 1.57; if (UNITS[q.k].c === 'air') { u.x = u.px = cx(b); u.y = u.py = cy(b); }
          if (b.rx) order([u], S.P[b.p].ai ? 'am' : 'm', b.rx + rnd() * 2 - 1, b.ry + rnd() * 2 - 1); else if (UNITS[q.k].c === 'air') order([u], 'm', cx(b), cy(b) > N / 2 ? b.y - 2 : b.y + s + 1);
          EV.push({ e: 'ready', p: b.p, k: q.k, x: cx(b), y: cy(b) }); } }
    }
    holdFire(b);
    if ((b.k === 'battery' && !S.P[b.p].nt || guard(b.k) && d.r && (!d.pw || !low)) && !(b.em > S.t)) { b.cd--; if (!b.ta) b.ta = .01; if ((S.t + b.id) % 8 === 0 && !valid(b, d)) b.tg = acquire(b, d, d.r); const t = valid(b, d); if (t) edge(b, t) > d.r || d.min && edge(b, t) < d.min ? b.tg = 0 : shootAt(b, d, t); }
    if (d.guard && S.t % 20 === 0 && b.hp < d.hp && S.t - (b.ht ?? -999) > 160) b.hp = Math.min(d.hp, b.hp + d.hp * .02); // left alone, a defence puts itself back together
    if (d.crew && S.t % 10 === 0) { b.cg ||= []; if (b.cg.length < d.crew.length && S.t >= (b.nx || 0)) { const have = b.cg.map(u => UNITS[u.k].role), want = d.crew.find((r, i) => d.crew.slice(0, i + 1).filter(q => q === r).length > have.filter(q => q === r).length), k = ROLE[S.P[b.p].f][want], u = { id: S.nid++, k, p: b.p, x: cx(b), y: cy(b), px: cx(b), py: cy(b), a: 0, ta: 0, hp: 0, cd: 0, o: null, tg: 0, xp: 0, rk: 0, ax: 0, ay: 0, st: 0 }; u.hp = def(u).hp; b.cg.push(u); b.nx = S.t + (b.full ? 120 : 20); if (b.cg.length === d.crew.length) b.full = 1; } else if (b.full && b.cg.length === d.crew.length) b.nx = S.t + 120; } // it brings its own crew, and sends for another when one falls
    if (BUILDS[b.k].reach && !low && !(b.em > S.t) && S.t % 10 === 0) for (const L of [S.B, S.U]) for (const e of L) if (e.p === b.p && e !== b && (L === S.U ? def(e).c === 'veh' : e.c >= 1) && hyp(cx(e) - cx(b), cy(e) - cy(b)) < d.reach + (L === S.B ? BUILDS[e.k].s / 2 : 0)) e.hp = Math.min(def(e).hp, e.hp + def(e).hp * (L === S.B ? .007 : .011));
    if ((b.k === 'barracks' || b.k === 'factory') && S.t % 10 === 0) for (const u of S.U) if (u.p === b.p && (UNITS[u.k].c === 'inf') === (b.k === 'barracks') && hyp(u.x - cx(b), u.y - cy(b)) < 4.5) u.hp = Math.min(def(u).hp, u.hp + def(u).hp * .015);
  }
  // units
  for (const u of S.U) {
    const d = def(u); u.cd--; if (u.em > S.t) continue;
    if (d.c === 'inf' && (u.x !== u.px || u.y !== u.py)) u.mvt = S.t; if (d.role === 'lift') lifter(u); else if (d.c === 'inf' && (S.t + u.id) % 20 === 0) chores(u, d); if (d.fin) holdFire(u);
    if (d.heal && (S.t + u.id) % 10 === 0) for (const v of S.U) if (v !== u && v.p === u.p && UNITS[v.k].c !== 'inf' && hyp(v.x - u.x, v.y - u.y) < 4) v.hp = Math.min(def(v).hp, v.hp + def(v).hp * .014);
    if (u.rk > 1 && S.t % 20 === 0) u.hp = Math.min(d.hp, u.hp + d.hp * .01);
    if (u.k === 'hauler') { haul(u, d); continue; }
    const o = u.o, scan = (S.t + u.id) % 9 === 0;
    let t = valid(u, d);
    if (o && (o.t === 'g' || o.t === 'c')) { const c = get(o.id); if (!c || o.t === 'c' && (c.p === u.p || !d.capt && !S.P[c.p].nt) || o.au && c.o) { u.o = null; u.ax = u.x; u.ay = u.y; continue; } if (edge(u, c) > (isB(c) ? 2.1 : 1.2)) { steer(u, d, cx(c), cy(c), idx(cx(c), cy(c))); continue; } if (o.t === 'g') { if (!board(u, c)) u.o = null; continue; } c.cp = (c.cp || 0) + (d.capt ? 1 : .5); u.a = atan2(cy(c) - u.y, cx(c) - u.x); if (c.cp >= 110) { c.cp = 0; c.q = []; const old = c.p; c.p = u.p; c.sn = 1; c.rx = c.ry = 0; power(); u.o = null; u.ax = u.x; u.ay = u.y; if (c.k === 'super') S.P[u.p].pw.super = S.t + POWERS.super.cd * TPS; EV.push({ e: 'cap', k: c.k, p: u.p, was: old, x: cx(c), y: cy(c) }); } continue; }
    if (o && o.t === 'a') { if (!t) { u.o = null; u.ax = u.x; u.ay = u.y; } else { if (chase(u, d, t)) shootAt(u, d, t); else u.ta = u.a; } continue; }
    if (o && o.t === 'm') {
      if (scan && d.c !== 'inf') { u.tg = acquire(u, d, d.r); t = valid(u, d); }
      if (t && d.c !== 'inf' && edge(u, t) <= d.r) shootAt(u, d, t); else u.ta = u.a;
      if (steer(u, d, o.x, o.y, o.f)) { u.o = null; u.ax = u.x; u.ay = u.y; } continue;
    }
    if (scan && (!t || edge(u, t) > d.r)) { const n = acquire(u, d, Math.max(d.r, d.sight)); if (n) u.tg = n; t = valid(u, d); }
    if (t && !o && hyp(u.x - u.ax, u.y - u.ay) > 7 && edge(u, t) > d.r) { u.tg = 0; t = null; }
    if (t) { if (chase(u, d, t)) shootAt(u, d, t); else u.ta = u.a; continue; }
    u.ta = Math.abs(u.ta - u.a) > .1 ? u.ta + atan2(sin(u.a - u.ta), cos(u.a - u.ta)) * .1 : u.a;
    if (o) { if (steer(u, d, o.x, o.y, o.f)) { u.o = null; u.ax = u.x; u.ay = u.y; } }
    else if (hyp(u.x - u.ax, u.y - u.ay) > 2.5) steer(u, d, u.ax, u.ay, idx(u.ax, u.ay));
  }
  // keep units from stacking
  const U = S.U, nU = U.length; if (PX.length < nU) { PX = new Float64Array(nU + 64); PY = new Float64Array(nU + 64); PS = new Uint8Array(nU + 64); } for (let i = 0; i < nU; i++) { const a = U[i]; PX[i] = a.x; PY[i] = a.y; PS[i] = a.k === 'hauler' || a.gh > S.t ? 1 : 0; }
  for (let i = 0; i < nU; i++) { if (PS[i]) continue; const a = U[i], A = UNITS[a.k]; for (let j = i + 1; j < nU; j++) { const dx = PX[j] - PX[i]; if (dx > 2.4 || dx < -2.4) continue; const dy = PY[j] - PY[i]; if (dy > 2.4 || dy < -2.4 || PS[j]) continue; const b = U[j];
    const B = UNITS[b.k]; if ((A.c === 'air') !== (B.c === 'air')) continue;
    const r = FOOT[A.role] + FOOT[B.role], l = hyp(dx, dy) || .01; if (l < r) { const f = Math.min(.12, (r - l) * .16), X = dx / l * f || .02, Y = dy / l * f; nudge(a, -X, -Y, A.c === 'air'); nudge(b, X, Y, A.c === 'air'); PX[i] = a.x; PY[i] = a.y; PX[j] = b.x; PY[j] = b.y; } } }
  // shells in flight
  for (const j of S.J) if (S.t >= j.b) { const t = get(j.g); j.x1 = 1; if (t && t.hp > 0 && hyp(cx(t) - j.tx, cy(t) - j.ty) < (isB(t) ? 2.5 : 1.6)) hurt(t, j.d, j.w, j.s); if (j.r) splash(j.tx, j.ty, j.r, j.d * .6, j.w, j.p, j.s, j.g); EV.push({ e: 'boom', w: j.w, x: j.tx, y: j.ty, r: j.r, ta: j.ta, k: get(j.s)?.k, a: atan2(j.ty - j.y, j.tx - j.x) }); }
  S.J = S.J.filter(j => !j.x1);
  for (const e of S.E) effect(e, S.t - e.t);
  S.E = S.E.filter(e => S.t - e.t < 460); if (S.nks) fallout();
  // the fallen
  for (const L of [S.B, S.U]) for (const c of L) if (c.cg?.length) { c.cg = c.cg.filter(u => u.hp > 0); if (!c.cg.length && BUILDS[c.k]?.cap && BUILDS[c.k].civ) c.p = S.P.length - 1; }
  let dead = false, db = false; const spill = [];
  for (const L of [S.U, S.B]) for (const e of L) if (e.hp <= 0) { dead = true; if (L === S.B) db = true; byId.delete(e.id); if (L === S.U && UNITS[e.k].c === 'veh' && !e.sold && !S.P[e.p].out) { (S.sv ||= []).push([e.x, e.y, Math.round(def(e).cost * .2 / 10) * 10, e.id, S.t + 1600]); if (S.sv.length > 40) S.sv.shift(); } if (e.cg?.length) { if (L === S.B) { if (!BUILDS[e.k].crew) spill.push(e); } else if (e.p === 0) S.lost += e.cg.length; else S.kills += e.cg.length; } if (!e.sold) { if (e.p === 0) S.lost++; else S.kills++; const O = S.P[e.p]; O.lost = (O.lost || 0) + 1; for (const Q of S.P) if (!Q.nt && !O.nt && Q.team !== O.team) Q.kills = (Q.kills || 0) + 1; } EV.push({ e: 'die', id: e.id, k: e.k, p: e.p, x: cx(e), y: cy(e), b: L === S.B, sold: e.sold, s: L === S.B ? BUILDS[e.k].s : .6 }); }
  if (dead) { S.U = S.U.filter(e => e.hp > 0); if (db) { S.B = S.B.filter(e => e.hp > 0); reocc(); power(); } for (const c of spill) unload(c, .5); }
  if (S.t % 5 === 0) { litter(); sight(); }
  S.P.forEach((p, i) => { if (p.ai && (S.t + i * 7) % (p.df || level()).think === 0) think(i); });
  if (S.t % 10 === 0) rules();
}
// what infantry do when nobody tells them anything. Each kind has its own habits. Hold (the stop order) keeps a squad where it is
function send(u, x, y) { const g = freeNear(x, y); u.o = { t: 'm', x: g[0], y: g[1], f: idx(g[0], g[1]), au: 0 }; u.ax = g[0]; u.ay = g[1]; }
function chores(u, d) {
  if (u.o || u.tg || u.gd || u.stay || S.P[u.p].nt || S.vars.noChores || S.t - (u.mvt || 0) < 50) return; const ai = S.P[u.p].ai, far = (x, y) => hyp(x - u.x, y - u.y), best = (L, r, f) => { let b = null, g = r; for (const q of L) { const e = far(cx(q), cy(q)); if (e < g && f(q)) { g = e; b = q; } } return b; }, taken = id => S.U.some(v => v !== u && v.p === u.p && v.o && v.o.id === id);
  if (d.role === 'rifle') { // salvage first, then anything standing empty nearby
    let w = null, g = ai ? 7 : 11; for (const q of S.sv || []) { const e = far(q[0], q[1]); if (e < g && !S.U.some(v => v !== u && v.p === u.p && v.o && v.o.sv === q[3])) { g = e; w = q; } } if (w) { const home = u.bk || [u.x, u.y]; send(u, w[0], w[1]); u.o.sv = w[3]; u.bk = home; return; }
    if (u.bk) { const [x, y] = u.bk; u.bk = null; if (far(x, y) > 2) { send(u, x, y); return; } } if (ai) return; const b = best(S.B, 15, q => BUILDS[q.k].own && S.P[q.p].nt && !taken(q.id)); if (b) u.o = { t: 'c', id: b.id }; return; }
  if (d.role === 'rocket') { S.mn ||= []; if (u.mz && far(u.mz[0], u.mz[1]) > 9) { u.mc = 0; u.mz = null; } if ((u.mc || 0) >= 3 || S.t < (u.mt || 0) || S.mn.reduce((n, m) => n + (m[2] === u.p), 0) >= (ai ? 6 : 14)) return; u.mt = S.t + 100;
    for (let i = 0; i < 6; i++) { const a = atan2(N / 2 - u.y, N / 2 - u.x) + (rnd() - .5) * 3, r = 1.6 + rnd() * 2.4, x = u.x + cos(a) * r, y = u.y + sin(a) * r; if (!inb(x, y) || blocked(x, y, 0) || S.mn.some(m => hyp(m[0] - x, m[1] - y) < 1.5) || S.B.some(b => hyp(cx(b) - x, cy(b) - y) < BUILDS[b.k].s / 2 + 1) || S.R.some(q => hyp(q.x - x, q.y - y) < 3)) continue; S.mn.push([x, y, u.p]); u.mc = (u.mc || 0) + 1; u.mz ||= [u.x, u.y]; EV.push({ e: 'mine', p: u.p, x, y }); break; } return; }
  if (ai) return; if (d.capt) { const b = best(S.B, 60, q => BUILDS[q.k].own && q.p !== u.p && !ally2(q.p, u.p) && !taken(q.id)); if (b) u.o = { t: 'c', id: b.id }; return; }
  if (d.w === 'snipe') { const b = best(S.B, 15, q => BUILDS[q.k].civ && BUILDS[q.k].cap && (S.P[q.p].nt || q.p === u.p) && (q.cg?.length || 0) < BUILDS[q.k].cap && !taken(q.id)); if (b) u.o = { t: 'g', id: b.id }; }
  else if (d.w === 'fire') { const v = best(S.U, 13, q => foe(q.p, u.p) && !q.hd && UNITS[q.k].c === 'inf' && spotted(u.p, q.x, q.y)); if (v) { u.o = { t: 'a', id: v.id }; u.tg = v.id; } }
  else if (d.w === 'sap') { const b = best(S.B, 30, q => foe(q.p, u.p) && !q.hd && !taken(q.id)); if (b) { u.o = { t: 'a', id: b.id }; u.tg = b.id; } }
}
const ally2 = (a, b) => S.P[a].team === S.P[b].team, spotted = (p, x, y) => [...S.U, ...S.B].some(v => ally2(v.p, p) && hyp(cx(v) - x, cy(v) - y) < (def(v).sight || 7));
function litter() { // wrecks worth picking over, and mines waiting under the crust
  if (S.sv?.length) S.sv = S.sv.filter(w => { if (S.t > w[4]) return false; const v = S.U.find(u => UNITS[u.k].c === 'inf' && !S.P[u.p].nt && hyp(u.x - w[0], u.y - w[1]) < 1.1); if (!v) return true; S.P[v.p].cash += w[2]; EV.push({ e: 'scav', p: v.p, x: w[0], y: w[1], v: w[2] }); return false; });
  if (S.mn?.length) S.mn = S.mn.filter(m => { const v = S.U.find(u => foe(u.p, m[2]) && UNITS[u.k].c === 'veh' && !UNITS[u.k].hov && hyp(u.x - m[0], u.y - m[1]) < .85); if (!v) return !S.P[m[2]].out; splash(m[0], m[1], 1.5, 150, 'at', m[2]); EV.push({ e: 'boom', w: 'at', x: m[0], y: m[1], r: 1.5 }); return false; }); }
// helicopters look after themselves: at home they call idle infantry aboard, and wherever they are sent they set them down
function lifter(u) {
  if (u.o) { u.fl = u.cg?.length && (u.o.t === 'm' || u.o.t === 'am') ? 1 : 0; return; }
  if ((S.t + u.id) % 10) return; const home = inBase(u.p, u.x, u.y);
  if (u.fl) { if (!home && u.cg?.length) { if (blocked(u.x, u.y, 0)) return; unload(u); EV.push({ e: 'out2', p: u.p, x: u.x, y: u.y }); } u.fl = 0; return; }
  if (!home || (u.cg?.length || 0) >= UNITS[u.k].cap) return; let room = UNITS[u.k].cap - (u.cg?.length || 0) - S.U.filter(v => v.o && v.o.t === 'g' && v.o.id === u.id).length; if (room < 1) return;
  const L = S.U.filter(v => v.p === u.p && UNITS[v.k].c === 'inf' && UNITS[v.k].r && !v.o && !v.tg && !v.gd && hyp(v.x - u.x, v.y - u.y) < 16 && !(UNITS[v.k].role === 'rifle' && (S.sv || []).some(w => hyp(w[0] - v.x, w[1] - v.y) < 11))).sort((a, b) => hyp(a.x - u.x, a.y - u.y) - hyp(b.x - u.x, b.y - u.y) || a.id - b.id); for (const v of L.slice(0, room)) v.o = { t: 'g', id: u.id, au: 1 };
}
function hide() { // who is hidden right now, and who is close enough to spot them
  for (const u of S.U) { const d = UNITS[u.k]; let h = (d.st || d.sta && u.x === u.px && u.y === u.py || u.ck > S.t) && S.t - (u.fs ?? -99) > 60;
    if (h) { for (const v of S.U) if (foe(u.p, v.p) && hyp(v.x - u.x, v.y - u.y) < (UNITS[v.k].det || 2.4)) { h = false; break; } if (h) for (const b of S.B) if (foe(u.p, b.p) && b.c >= 1 && hyp(cx(b) - u.x, cy(b) - u.y) < (BUILDS[b.k].det || 2.6)) { h = false; break; } if (h) for (const e of S.E) if (e.k === 'sweep' && S.t - e.t < 240 && foe(e.p, u.p) && hyp(e.x - u.x, e.y - u.y) < 9) h = false; }
    u.hd = h ? 1 : 0; }
  // a buried nest stays buried until it fires or somebody walks onto it. After that everyone knows
  for (const b of S.B) if (BUILDS[b.k].st && !b.out) { if (b.fs !== undefined || b.c < 1) { b.hd = 0; if (b.fs !== undefined) b.out = 1; continue; } b.hd = 1; const near = (x, y, r) => hyp(cx(b) - x, cy(b) - y) < r; if (S.U.some(v => foe(b.p, v.p) && near(v.x, v.y, UNITS[v.k].det || 2.4)) || S.B.some(v => foe(b.p, v.p) && v.c >= 1 && near(cx(v), cy(v), BUILDS[v.k].det || 2.6)) || S.E.some(e => e.k === 'sweep' && S.t - e.t < 240 && foe(e.p, b.p) && near(e.x, e.y, 9))) { b.hd = 0; b.out = 1; } } }
function holdFire(c) { // squads shooting from inside a building or carrier
  if (!c.cg?.length) return; const plus = c.k === 'bunker' ? 2.2 : isB(c) ? 1.6 : .4;
  for (const u of c.cg) { u.cd--; u.p = c.p; u.x = u.px = cx(c); u.y = u.py = cy(c); const d = def(u); if (!d.r) continue; if ((S.t + u.id) % 9 === 0) u.tg = acquire(u, d, d.r + plus); const t = valid(u, d); if (t && u.cd <= 0) { if (edge(u, t) > d.r + plus) u.tg = 0; else { fire(u, t, d); u.cd = d.cd * TPS; } } } }
function around(x, y, r, p, mine, fn) { for (const L of [S.U, S.B]) for (const e of L) if ((mine ? e.p === p : foe(e.p, p)) && hyp(cx(e) - x, cy(e) - y) < r + (L === S.B ? BUILDS[e.k].s / 2 : 0)) fn(e, L === S.B); }
function effect(e, q) { // commander powers, tick by tick
  const { x, y, p } = e, big = (X, Y, r, d, w = 'art') => { splash(X, Y, r, d, w, p); EV.push({ e: 'boom', w: 'big', x: X, y: Y, r }); }, lane = (from, n, gap, len, wide, r, d) => { if (q >= from && q <= from + n * gap && (q - from) % gap === 0) { const s = ((q - from) / gap / n - .5) * len, o = wide ? (rnd() - .5) * wide : 0; big(x + cos(e.a) * s - sin(e.a) * o, y + sin(e.a) * s + cos(e.a) * o, r, d); } };
  if (e.k === 'nuke') { if (!S.B.some(b => b.p === p && b.k === 'super' && b.c >= 1)) { e.t = -1e6; EV.push({ e: 'nukeoff', p }); } else if (q === BOMB.warn * TPS) { e.t = -1e6; blast(x, y, p); } return; } // knock out the launcher in time and nothing falls
  if (e.k === 'strike') lane(40, 6, 4, 6.6, 0, 2, 170);
  if (e.k === 'carpet') lane(40, 16, 3, 15, 3, 2.4, 210);
  if (e.k === 'barrage' && q >= 40 && q <= 160 && q % 8 === 0) { const a = rnd() * 6.28, r = Math.sqrt(rnd()) * 5; big(x + cos(a) * r, y + sin(a) * r, 2.2, 210); }
  if (e.k === 'mend' && q < 120 && q % 10 === 0) around(x, y, 5.5, p, 1, (u, b) => u.hp = Math.min(def(u).hp, u.hp + def(u).hp * (b ? .025 : .05)));
  if (e.k === 'emp' && q === 20) { around(x, y, 5, p, 0, (u, b) => { if (b || UNITS[u.k].c !== 'inf') u.em = S.t + 180; }); EV.push({ e: 'emp', x, y }); }
  if (e.k === 'drive' && q === 5) around(x, y, 5, p, 1, u => u.od = S.t + 300);
  if (e.k === 'cloak' && q === 5) around(x, y, 5, p, 1, (u, b) => { if (!b) u.ck = S.t + 400; });
  if (e.k === 'burn' && q >= 30 && q <= 230 && q % 10 === 0) { around(x, y, 5, p, 0, u => hurt(u, 14, 'fire')); }
  const land = { drop: ['rifle', 'rifle', 'rifle', 'rocket', 'rocket'], armour: ['tank', 'tank', 'tank'], ambush: ['rifle', 'rifle', 'rifle', 'rocket', 'rocket', 'spec'] }[e.k];
  if (land && q === (e.k === 'ambush' ? 10 : 50)) { for (const k of land) { const u = addU(p, k, x + rnd() * 2 - 1, y + rnd() * 2 - 1); u.xp = def(u).cost + 1; u.rk = 1; } EV.push({ e: 'built', p, k: 'drop', x, y }); }
  if (e.k !== 'super') return;
  if (e.f === 0 && q >= 60 && q <= 180 && q % 3 === 0) { const s = (q - 120) / 60 * 6; big(x + cos(e.a) * s, y + sin(e.a) * s, 2.4, 130, 'beam'); EV.push({ e: 'sun', x: x + cos(e.a) * s, y: y + sin(e.a) * s }); }
  if (e.f === 1 && (q === 60 || q === 85 || q === 110)) { around(x, y, 6.5, p, 0, (u, b) => hurt(u, b ? 620 : 210, b ? 'gun' : 'art')); EV.push({ e: 'quake', x, y }); pound(x, y, 6, GIVE); }
  if (e.f === 2 && q >= 60 && q <= 400 && q % 10 === 0) around(x, y, 6.5, p, 0, (u, b) => { hurt(u, b ? 32 : 17, 'art'); u.sl = S.t + 20; });
}
function sight() {
  hide(); vis.fill(demo ? 1 : 0); if (demo) { seen.fill(1); return; }
  const stamp = (x, y, r) => { const R = Math.ceil(r), X = x | 0, Y = y | 0; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= r * r && inb(X + i, Y + j)) { const c = idx(X + i, Y + j); vis[c] = 1; seen[c] = 1; } };
  for (const u of S.U) if (ally(u.p)) stamp(u.x, u.y, def(u).sight);
  for (const b of S.B) if (ally(b.p)) stamp(cx(b), cy(b), b.c < 1 ? 4 : def(b).sight);
  for (const e of S.E) if (S.P[e.p].team === S.P[ME].team && S.t - e.t < 240 && (e.k === 'sweep' || S.t - e.t > 30)) stamp(e.x, e.y, e.k === 'sweep' ? 9 : 5);
  for (const b of S.B) if (!b.sn && !b.hd && vis[idx(cx(b), cy(b))]) b.sn = 1;
}

// ---------- computer commander ----------
const PLAN = [['gen',1],['depot',1],['barracks',1],['factory',1],['gen',2],['turret',1],['depot',2],['turret',2],['lab',1],['gen',3],['own',1],['pad',1],['factory',2],['turret',3],['gen',5],['super',1],['gunpit',1],['own',3],['barracks',2],['market',1],['turret',6],['gen',8],['market',2]];
function spot(p, k) {
  const s = BUILDS[k].s, h = S.B.find(b => b.p === p && b.k === 'hq') || S.B.find(b => b.p === p); if (!h) return null;
  let ox = cx(h), oy = cy(h);
  if (k === 'depot') { const taken = S.B.filter(b => b.p === p && b.k === 'depot'), H = hqs(p); let b = 1e9, R = null; for (const r of S.R) { if (r.amt < 1500 || !inBase(p, r.x, r.y)) continue; const g = Math.min(...H.map(h => hyp(r.x - cx(h), r.y - cy(h)))) + (taken.some(t => hyp(cx(t) - r.x, cy(t) - r.y) < 9) ? 40 : 0); if (g < b) { b = g; R = r; } }
    if (R) { const q = H.reduce((m, h) => hyp(R.x - cx(h), R.y - cy(h)) < hyp(R.x - cx(m), R.y - cy(m)) ? h : m), d = hyp(R.x - cx(q), R.y - cy(q)), t = Math.min(1, 7 / d); ox = cx(q) + (R.x - cx(q)) * t; oy = cy(q) + (R.y - cy(q)) * t; } }
  if (guard(k) && k !== 'patch') { const a = atan2(N / 2 - oy, N / 2 - ox) + (rnd() - .5) * 2; ox += cos(a) * 7; oy += sin(a) * 7; }
  for (let r = 0; r < 15; r++) for (let n = 0; n < 10 + r * 3; n++) {
    const a = rnd() * 6.28, x = Math.round(ox + cos(a) * r - s / 2), y = Math.round(oy + sin(a) * r - s / 2);
    if (!canPlace(p, k, x, y)) continue;
    let ok = true; for (let i = -1; i <= s && ok; i++) if (inb(x + i, y - 1) && occ[idx(x + i, y - 1)] === 3 || occ[idx(x + i, y + s)] === 3 || occ[idx(x - 1, y + i)] === 3 || occ[idx(x + s, y + i)] === 3) ok = false;
    if (ok) return [x, y];
  }
  return null;
}
function think(p) {
  const P = S.P[p], A = P.A, df = P.df || level(), mine = S.U.filter(u => u.p === p), army = mine.filter(u => u.k !== 'hauler'), n = k => S.B.reduce((c, b) => c + (b.p === p && b.k === k), 0);
  if (P.ai !== 2) { // 2 = garrison: never builds
    let saving = false, need = 900, grow = false;
    if (lowPower(p) && !buildState(p, 'gen')) { const c = spot(p, 'gen'); c && place(p, 'gen', ...c); }
    else for (const [k0, c] of PLAN) { const k = k0 === 'own' ? ['mirror', 'vent', 'nest'][P.f] : k0; if (n(k) < c && allowed(k) && !(S.vars.noSuper && k === 'super')) { const st = buildState(p, k); if (!st) { const c = spot(p, k); c && place(p, k, ...c); } else if (st.startsWith('Costs') && (c === 1 || army.length > 8 + c * 3)) saving = true; break; } }
    if (!S.vars.noExpand && allowed('hq') && S.t > 3000 && army.length >= 9 + n('hq') * 2 && !lowPower(p) && n('hq') < 3 && !S.B.some(b => b.p === p && b.k === 'hq' && b.c < 1)) { // look for another bed to settle beside
      let R = null, bd = 1e9; for (const r of S.R) if (r.amt > 5000 && !inBase(p, r.x, r.y) && !S.B.some(b => foe(b.p, p) && !BUILDS[b.k].civ && hyp(cx(b) - r.x, cy(b) - r.y) < 20)) { const g = hyp(r.x - P.home[0], r.y - P.home[1]); if (g < bd) { bd = g; R = r; } }
      if (R) { let done = false; if (army.some(u => UNITS[u.k].c !== 'air' && hyp(u.x - R.x, u.y - R.y) < 6)) for (let i = 0; i < 40 && !done; i++) { const a = rnd() * 6.28, d = 4.5 + rnd() * 4, x = Math.round(R.x + cos(a) * d - 1.5), y = Math.round(R.y + sin(a) * d - 1.5); if (canPlace(p, 'hq', x, y)) done = P.cash < DP(p).hq.cost ? true : !!place(p, 'hq', x, y); } if (P.cash < DP(p).hq.cost) { saving = true; need = DP(p).hq.cost; } if (!done) { const L = army.filter(u => !u.gd && !u.tg && UNITS[u.k].c !== 'air' && UNITS[u.k].r).slice(0, 3); if (L.length && S.t % 100 < df.think) order(L, 'am', R.x, R.y - 2.5); } } }
    const spare = n('hq') > 1 && n('depot') < n('hq') + 1 && !buildState(p, 'depot') && spot(p, 'depot'); if (spare) place(p, 'depot', ...spare);
    const hs = mine.filter(u => u.k === 'hauler').length, hq = S.B.reduce((c, b) => c + (b.p === p ? b.q.filter(q => q.k === 'hauler').length : 0), 0);
    if (hs + hq < Math.min(9, n('depot') * 2 + 1) && has(p, 'depot') && !train(p, 'hauler')) saving = true;
    if (!saving || P.cash > need + 500) {
      const air = S.U.filter(u => foe(u.p, p) && UNITS[u.k].c === 'air').length, inf = S.U.filter(u => foe(u.p, p) && UNITS[u.k].c === 'inf').length;
      const cm = COMMANDERS[P.c]?.mod.rc || {}, W = { rifle: 3, rocket: 2 + air, spec: 1.6, eng: S.B.some(b => BUILDS[b.k].own && S.P[b.p].nt) && !mine.some(u => UNITS[u.k].capt) ? 1.5 : 0, scout: 1, apc: .5, tank: 6, flak: 1 + air * 2 + inf * .3, support: P.f === 2 ? 3 : .4, howitzer: 1.5 + Math.min(7, S.B.reduce((n, b) => n + (foe(b.p, p) && guard(b.k)), 0) * .9), heavy: 4, gunship: 2.5, bomber: 1.5 + Math.min(2, S.B.reduce((n, b) => n + (foe(b.p, p) && guard(b.k)), 0) * .25) }, w = {}; for (const r in W) w[ROLE[P.f][r]] = W[r] * (cm[r] ? 2 : 1);
      for (const b of S.B) if (b.p === p && b.c >= 1 && b.q.length < 1 && ['barracks', 'factory', 'pad'].includes(b.k)) {
        const c = Object.keys(w).filter(k => UNITS[k].from === b.k && (UNITS[k].only === undefined || UNITS[k].only === P.f) && !trainState(p, k)); if (!c.length) continue;
        let r = rnd() * c.reduce((s, k) => s + w[k], 0); for (const k of c) if ((r -= w[k]) <= 0) { train(p, k); break; } }
      if (P.cash > 2200) for (const k in UPGRADES) if (!trainState(p, k)) { train(p, k); break; }
    }
    if (P.home && !A.r) { A.r = [P.home[0] + (N / 2 - P.home[0]) * .28, P.home[1] + (N / 2 - P.home[1]) * .28]; }
    for (const b of S.B) if (b.p === p && !b.rx && A.r && b.k !== 'depot') { b.rx = A.r[0]; b.ry = A.r[1]; }
    for (const b of S.B) if (b.p === p && b.hp < def(b).hp * .7 && P.cash > 600) b.rep = 1;
  }
  for (const u of army) if (UNITS[u.k].capt && !u.o) { let b = null, bd = 1e9; for (const q of S.B) if (BUILDS[q.k].own && q.p !== p && (S.P[q.p].nt || foe(q.p, p))) { const g = hyp(cx(q) - u.x, cy(q) - u.y); if (g < bd) { bd = g; b = q; } } if (b && (P.ai !== 2)) order([u], 'c', 0, 0, b.id); }
  if (S.t % 200 < df.think && P.ai !== 2) { const h = S.B.find(b => BUILDS[b.k].cap && S.P[b.p].nt), L = army.filter(u => !u.o && !u.gd && ['rifle', 'rocket'].includes(UNITS[u.k].role)).slice(0, 3); if (h && L.length === 3) order(L, 'g', 0, 0, h.id); }
  const idle = army.filter(u => !u.o && !u.tg && !u.gd && !UNITS[u.k].capt && (UNITS[u.k].r || UNITS[u.k].heal));
  if (A.alarm && S.t - A.alarm[2] < 100) { const near = army.filter(u => !u.o && !u.tg).filter(u => hyp(u.x - A.alarm[0], u.y - A.alarm[1]) < 28); if (near.length) order(near, 'am', A.alarm[0], A.alarm[1]); }
  if (P.ai === 2) return;
  for (const k of powsOf(p)) { const st = powState(p, k), kind = POWERS[k].ai; if (!kind) continue; if (st === 'pick') { pickPower(p, k); break; } if (st !== 'ready') continue;
    if (kind === 'now') usePower(p, k, 5, 5); else if (kind === 'mend') { const h = army.find(u => u.hp < def(u).hp * .6 && u.tg); if (h) usePower(p, k, h.x, h.y); }
    else if (S.t > (k === 'super' ? 0 : 5000) && rnd() < .25) { const T = S.B.filter(b => foe(b.p, p) && !BUILDS[b.k].civ && (S.diff > 1 || b.k !== 'hq')); if (T.length) { const t = T[rnd() * T.length | 0]; usePower(p, k, cx(t), cy(t)); break; } } }
  if (!A.next) { A.next = (S.vars.first || df.first) * TPS; A.size = df.size; }
  if (S.t > A.next && idle.length >= Math.min(A.size, 26)) {
    const tb = S.B.filter(b => foe(b.p, p) && !BUILDS[b.k].civ), c = P.home || [N / 2, N / 2]; if (!tb.length) { const u = S.U.find(u => foe(u.p, p)); u && order(idle, 'am', u.x, u.y); return; }
    tb.sort((a, b) => hyp(cx(a) - c[0], cy(a) - c[1]) - hyp(cx(b) - c[0], cy(b) - c[1]));
    const t = tb[rnd() < .6 ? 0 : rnd() * tb.length | 0]; order(idle, 'am', cx(t), cy(t)); A.size += df.grow + (S.t > 12000 ? 2 : 0) + (S.t > 16800 ? 3 : 0); A.next = S.t + df.gap * TPS; A.atk++; EV.push({ e: 'wave', p });
  } else if (S.t > A.next && P.cash < 300 && idle.length > 3 && S.t % 600 < df.think) { const t = S.B.find(b => foe(b.p, p) && !BUILDS[b.k].civ); t && order(idle, 'am', cx(t), cy(t)); }
  // stragglers left out in the field press on
  for (const u of idle) if (A.atk && A.r && hyp(u.x - A.r[0], u.y - A.r[1]) > 16 && rnd() < .05) { const t = S.B.find(b => foe(b.p, p) && !BUILDS[b.k].civ); t && order([u], 'am', cx(t), cy(t)); }
}
const standing = team => S.B.some(b => S.P[b.p].team === team && !guard(b.k) && !BUILDS[b.k].civ);
const alive = p => S.B.some(b => b.p === p && !guard(b.k) && !BUILDS[b.k].civ);
function rules() {
  if (S.vars.mp) { // friends: last team standing. Someone with no buildings left is out
    S.P.forEach((P, p) => { if (P.nt || P.out || alive(p)) return; P.out = 1; P.ai = 0; for (const u of S.U) if (u.p === p) u.hp = -1; EV.push({ e: 'out', p }); });
    const T = [...new Set(S.P.filter(P => !P.nt && !P.out).map(P => P.team))]; if (T.length < 2) { S.win = T.length ? T[0] : -1; S.over = 1; EV.push({ e: 'over', r: 1 }); } return; }
  const M = S.mission && MISSIONS.find(m => m.id === S.mission);
  if (M) { chatter(M); const r = M.check(); if (r) { S.over = r; EV.push({ e: 'over', r }); } return; }
  if (!standing(0)) S.over = -1; else if (!standing(1)) S.over = 1;
  if (S.over) EV.push({ e: 'over', r: S.over });
}
