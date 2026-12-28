// Salt Meridian: no two battlefields alike. Every battle rolls a new layout from its seed, the same half twice, turned round, so it stays fair.
// Weak crust: thin salt over old brine. Vehicles crack it, then it gives way and the hole stays. Checked so the map always connects, even with every patch gone.
const REACHOK = 60000;
function dicer(seed) { let s = (seed * 2654435761) >>> 0 || 1; return (a = 1, b = 0) => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return b + (s / 4294967296) * (a - b); }; }
const SHAPES = {
  ridge(R, n, r) { const L = [], g = [r(.16, .28), r(.36, .47)]; for (let t = .1; t < .5; t += .045) if (!g.some(q => Math.abs(q - t) < .042)) L.push([t * n + r(-1.2, 1.2), t * n + r(-1.2, 1.2), r(2.2, 3.6), r(2.2, 3.6)]); R.rocks.push(...L); },
  river(R, n, r) { const g = [r(.14, .24), r(.3, .4)], a = r(1, 4); for (let t = .08; t < .5; t += .04) if (!g.some(q => Math.abs(q - t) < .036)) { const w = sin(t * 14 + a) * 3; R.pools.push([t * n + w, t * n - w, r(3, 4.6), r(3, 4.4)]); } },
  bowl(R, n, r) { const o = r(0, 6), w = r(.19, .25) * n; for (let i = 0; i < 9; i++) { if (i % 3 === 1) continue; const a = o + i * .349; R.rocks.push([n / 2 + cos(a) * w, n / 2 + sin(a) * w, r(2.4, 3.6), r(2.4, 3.6)]); } if (r() < .5) R.pools.push([n / 2, n / 2, r(3, 5), r(3, 5)]); },
  bars(R, n, r) { const v = r() < .5; for (let i = 0; i < 5; i++) { const a = r(.14, .5) * n, b = (.2 + i * .13) * n, l = r(5, 9); R.rocks.push(v ? [b, a, 1.8, l] : [a, b, l, 1.8]); } },
  lakes(R, n, r) { for (let i = 0; i < 4; i++) R.pools.push([r(.12, .55) * n, r(.12, .72) * n, r(4, 7), r(3.5, 6)]); },
  corridor(R, n, r) { const o = r(.13, .19) * n, g = r(.42, .6); for (let t = .26; t < .8; t += .05) if (Math.abs(t - g) > .06) R.rocks.push([t * n - o * .7, (1 - t) * n - o * .7, r(2.2, 3.2), r(2.2, 3.2)]); },
  shatter(R, n, r) { for (let i = 0; i < 15; i++) R.rocks.push([r(.06, .55) * n, r(.06, .9) * n, r(1.4, 2.8), r(1.4, 2.8)]); },
  steppe(R, n, r) { for (let i = 0; i < 4; i++) R.rocks.push([r(.1, .5) * n, r(.1, .85) * n, r(2, 3.4), r(2, 3.4)]); },
};
function makeLayout(id, seed) {
  const m = MAPS[id], n = m.size || 72, s = m.start, k = Object.keys(SHAPES), city = id === 'oldtown' || id === 'capital', far = (x, y, L, d) => L.every(p => hyp(p[0] - x, p[1] - y) >= d); const T0 = terr, O0 = occ, S0 = S, N0 = N;
  let out = null; for (let t = 0; t < 36 && !out; t++) {
    const r = dicer(seed * 97 + t * 7919 + n), R = { rocks: [], pools: [], fields: [], civ: [], weak: [] }, a = k[r(0, k.length) | 0], b = k[r(0, k.length) | 0]; SHAPES[a](R, n, r); if (a !== b) { const q = { rocks: [], pools: [] }; SHAPES[b](q, n, r); R.rocks.push(...q.rocks.filter(() => r() < .4)); R.pools.push(...q.pools.filter(() => r() < .4)); } if (r() < .5) R.pools.push([r(.1, .5) * n, r(.1, .8) * n, r(2, 4), r(2, 4)]);
    // beds: two at home, one by each spare corner, the rest worth fighting over
    const p = -r(.15, .75), q = -r(1.25, 1.62); R.fields.push([s[0] + cos(p) * 9.6 | 0, Math.min(n - 6, s[1] + sin(p) * 9.6 | 0)], [Math.max(5, s[0] + cos(q) * 13.6 | 0), s[1] + sin(q) * 13.6 | 0]); { const c = r(.2, 1.4); R.fields.push([12 + cos(c) * 9 | 0, 12 + sin(c) * 9 | 0]); } const mir = L => [...L, ...L.map(([x, y]) => [n - 1 - x, n - 1 - y])];
    for (let i = 0; i < 80 && R.fields.length < (n > 80 ? 7 : 6); i++) { const x = r(6, n - 6) | 0, y = r(6, n - 6) | 0; if (hyp(x - s[0], y - s[1]) > hyp(x - n + 1 + s[0], y - n + 1 + s[1]) || !far(x, y, [s, [12, 12], [n - 13, n - 13]], 15) || !far(x, y, mir(R.fields), 13) || hyp(x * 2 - n, y * 2 - n) < 14) continue; R.fields.push([x, y]); }
    const F = mir(R.fields), keep = mir([s, [12, 12]]), kinds = city ? ['block', 'block', 'block', 'block', 'block', 'clinic', 'mast', 'well'] : ['well', ...['block', 'mast', 'clinic', 'well', 'block'].filter(() => r() < .55)]; let at = city ? [r(.36, .5) * n, r(.42, .6) * n] : null;
    for (const c of kinds) for (let i = 0; i < 40; i++) { const x = (at && c === 'block' ? at[0] + r(-8, 8) : r(8, n - 10)) | 0, y = (at && c === 'block' ? at[1] + r(-8, 8) : r(8, n - 10)) | 0; if (!far(x, y, keep, 13) || !far(x, y, F, 7) || !far(x, y, mir(R.civ.map(q => [q[1], q[2]])), 5) || hyp(x * 2 - n, y * 2 - n) < 12) continue; R.civ.push([c, x, y]); break; }
    for (let i = 0; i < 60 && R.weak.length < 7; i++) { const x = r(5, n - 5), y = r(5, n - 5); if (far(x, y, keep, 13) && far(x, y, F, 7) && far(x, y, mir(R.civ.map(q => [q[1], q[2]])), 5.5) && far(x, y, R.weak, 7)) R.weak.push([x, y, r(1.8, 3.1)]); }
    // walk it
    S = { lo: R, seed: seed % 1000, sunk: [], B: [], map: id }; const g = genMap(id, seed % 1000); let open = 0; for (const v of g.T) if (!v) open++; const all = g.T.slice(); g.W.forEach((w, i) => { if (w) all[i] = 2; }); terr = all; occ = all.slice(); for (const [c, x, y] of g.V) { const z = BUILDS[c].s; for (let j = 0; j < z; j++) for (let i = 0; i < z; i++) occ[idx(x + i, y + j)] = 3; } flows.clear();
    const f = flow(idx(...s)), ok = (x, y) => f[idx(x, y)] < REACHOK; if (open > n * n * .6 && [...keep, ...g.F].every(p => ok(...p)) && g.V.every(([c, x, y]) => ok(x - 1, y - 1) || ok(x + 3, y + 3)) && f[idx(n - 1 - s[0], n - 1 - s[1])] < n * 26) { out = R; out.name = a; }
  }
  terr = T0; occ = O0; S = S0; N = N0; flows.clear(); return out;
}
// missions keep their script and their places. What lies between them moves around
function stirMission(seed) {
  const r = dicer(seed), n = N, base = terr.slice(), pts = [...S.B.map(b => [cx(b), cy(b)]), ...S.U.map(u => [u.x, u.y]), ...S.R.map(q => [q.x, q.y])], spots = v => { if (Array.isArray(v)) { if (v.length > 1 && v.length < 4 && typeof v[0] === 'number' && typeof v[1] === 'number') pts.push([v[0], v[1]]); else v.forEach(spots); } else if (v && typeof v === 'object') { if (typeof v.x === 'number') pts.push([v.x, v.y]); Object.values(v).forEach(spots); } }; spots(S.vars); spots(MISSIONS.find(m => m.id === S.mission)?.to); if (S.P[0].home) pts.push(S.P[0].home);
  const free = (x, y, d) => pts.every(p => hyp(p[0] - x, p[1] - y) > d && hyp(n - 1 - p[0] - x, n - 1 - p[1] - y) > d), from = S.U.find(u => !u.p) || S.B.find(b => !b.p); if (!from) return; const st = idx(cx(from), cy(from)), R = { extra: 1, rocks: [], pools: [], weak: [] }, was = flow(st).slice();
  for (let i = 0; i < 70 && R.rocks.length + R.pools.length < 9; i++) { const a = r(1.4, 3.6), b = r(1.4, 3.6), x = r(6, n - 6), y = r(6, n - 6); if (free(x, y, Math.max(a, b) + 4.5)) (r() < .3 ? R.pools : R.rocks).push([x, y, a, b]); } for (let i = 0; i < 60 && R.weak.length < 6; i++) { const x = r(5, n - 5), y = r(5, n - 5); if (free(x, y, 6.5)) R.weak.push([x, y, r(1.7, 2.8)]); }
  for (let t = 0; t < 10; t++) { S.lo = R; const g = genMap(S.map, S.seed); terr = g.T.slice(); g.W.forEach((w, i) => { if (w) terr[i] = 2; }); reocc(); const f = flow(st); let bad = 0, longer = 0; for (let i = 0; i < f.length; i++) if (was[i] < REACHOK && !terr[i] && f[i] > REACHOK) bad++; for (const p of pts) { const c = idx(...p); if (was[c] < REACHOK && f[c] > was[c] * 1.12 + 30) longer++; } if (bad < 6 && !longer) { derive(); return; } R.rocks.splice(0, 2); R.pools.splice(0, 1); R.weak.splice(0, 1); }
  S.lo = null; derive();
}
// ---------- weight on thin crust ----------
const WEIGH = { heavy: 5, tank: 3, howitzer: 3, apc: 2, flak: 2, support: 2, scout: 1, hauler: .5, truck: .5 }, GIVE = 26;
function press(c, w, x, y) { if (!weak || !weak[c] || terr[c]) return; const k = S.wk, a = k[c] || 0, b = k[c] = Math.round((a + w) * 10) / 10; if (a < GIVE * .4 && b >= GIVE * .4 || a < GIVE * .75 && b >= GIVE * .75) EV.push({ e: 'crack', x, y }); if (b >= GIVE) cave(c); }
function cave(c) { const X = c % N, Y = c / N | 0, L = []; for (let y = Y - 2; y <= Y + 2; y++) for (let x = X - 2; x <= X + 2; x++) { if (!inb(x, y) || hyp(x - X, y - Y) > 2.4) continue; const i = idx(x, y); if (weak[i] && !occ[i]) L.push(i); } delete S.wk[c]; if (!L.length) return; for (const i of L) { terr[i] = 2; S.sunk.push(i); delete S.wk[i]; } reocc(); EV.push({ e: 'sink', x: X + .5, y: Y + .5, c: L });
  for (const u of S.U) if (UNITS[u.k].c !== 'air' && !UNITS[u.k].hov && L.includes(idx(u.x, u.y))) { u.hp -= def(u).hp * (UNITS[u.k].c === 'inf' ? .2 : .3); [u.x, u.y] = freeNear(u.x, u.y, null, 0); u.sl = Math.max(u.sl || 0, S.t + 60); } }
function pound(x, y, r, w) { if (!weak) return; for (let j = Math.floor(y - r); j <= y + r; j++) for (let i = Math.floor(x - r); i <= x + r; i++) if (inb(i, j) && hyp(i + .5 - x, j + .5 - y) < r) press(idx(i, j), w, i + .5, j + .5); }
