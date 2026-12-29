// Salt Meridian: what crosses over from one side's month into another's. Bosses, days that go wrong, and people nobody put in charge.
const JN = 0x141212, F9 = [0, 1.5708, 3.1416, 4.7124];
if (typeof MODELS !== 'undefined' && typeof ring === 'function') Object.assign(MODELS, {
  eye: T => [[...ring(3, 1, (x, z) => [['b', .16, 1.7, .2, x * .5, 2.1, z * .5, C.dark, -z * .5, 0, x * .5], ['b', .12, 1.6, .14, x * 1.05, .78, z * 1.05, C.steel, z * .22, 0, -x * .22], ['s', .14, 1, 1, x * .9, 1.46, z * .9, T], ['h', .2, .1, .26, x * 1.2, .05, z * 1.2, C.conc2]]).flat(), ['s', .42, .8, 1, 0, 2.85, 0, C.hull], ...ring(6, .3, (x, z, i) => ['c', .02, 1 + i % 3 * .3, .02, x, 2.1, z, JN]), ['c', .3, .3, .36, 0, 2.5, 0, C.dark]],
    [['c', 1, .16, 1, .2, 3.6, 0, C.steel, 0, 0, X9], ['c', .84, .06, .84, .3, 3.6, 0, 0xcfe8f0, 0, 0, X9], ['c', .3, .05, .3, .34, 3.6, 0, 0x060608, 0, 0, X9], ...ring(8, 1.02, (y, z) => ['b', .2, .12, .12, .2, 3.6 + y, z, JN]), ['c', .06, .9, .06, .75, 3.6, 0, C.dark, 0, 0, X9], ['s', .1, 1, 1, 1.2, 3.6, 0, C.red], ['b', .7, .5, .5, -.3, 3.5, 0, C.hull], ['b', .05, .9, .3, -.5, 2.9, .2, SH], ['b', .05, .7, .3, -.5, 3, -.2, SH]]],
  nine: T => [[['c', .85, 2.2, 1.05, 0, 2, 0, 0x3a2420], ['c', 1.1, .16, 1.1, 0, 1.3, 0, C.dark], ['c', .95, .14, .95, 0, 2.5, 0, T], ['c', .6, .5, .8, 0, 3.3, 0, C.dark], ['b', .1, .8, .9, 1, 1.7, 0, C.glow], ['b', .14, .1, .7, 1.02, 1.7, 0, JN], ['b', .14, .1, .7, 1.02, 1.95, 0, JN], ['b', .14, .1, .7, 1.02, 1.45, 0, JN], ...[[-.5, .4, 1.8], [-.6, -.3, 1.3], [0, -.5, 1.5]].flatMap(([x, z, h]) => [['c', .14, h, .2, x, 3.1 + h / 2, z, 0x4a2c26], ['c', .12, .04, .12, x, 3.12 + h, z, C.glow]]), ...[[.7, .8], [.7, -.8], [-.7, .8], [-.7, -.8]].flatMap(([x, z]) => [['b', .4, 1.3, .4, x, .75, z, C.dark, z * .1, 0, -x * .1], ['b', .7, .24, .6, x * 1.1, .12, z * 1.1, C.steel], ['b', .42, .1, .42, x, 1, z, T]]), ...Array.from({ length: 9 }, (_, i) => ['b', .16, .4, .05, -1.02 + Math.abs(i - 4) * .03, 1.75, (i - 4) * .2, i % 2 ? 0x2a2622 : 0x3a3430, 0, X9])],
    [['b', .7, .5, .7, .1, 2.75, 0, C.dark], ['c', .13, 1.6, .15, 1.1, 2.75, .22, C.steel, 0, 0, X9], ['c', .13, 1.6, .15, 1.1, 2.75, -.22, C.steel, 0, 0, X9], ['c', .1, .04, .1, 1.92, 2.75, .22, C.glow, 0, 0, X9], ['c', .1, .04, .1, 1.92, 2.75, -.22, C.glow, 0, 0, X9]]],
  ferry: T => [[['w', 3.4, .8, 1.3, .1, 2, 0, SH, 3.1416], ['b', 3, .3, 1.32, 0, 2.3, 0, 0x8a3018], ['b', 1.7, .6, 1, -.3, 2.75, 0, 0xa8a296], ['b', .9, .4, .8, -.1, 3.25, 0, SH], ['c', .18, .9, .2, -.7, 3.5, 0, T], ...[-.8, -.4, 0, .4].flatMap(x => [.51, -.51].map(z => ['b', .2, .2, .03, x, 2.8, z, C.lamp])), ...[-1.2, -.4, .4, 1.2].flatMap(x => [-1, 1].flatMap(s => [['b', .09, 1.2, .09, x, 1.7, s * .85, C.wood, s * -.7], ['b', .07, 1.5, .07, x + .1, .72, s * 1.2, C.dark, s * .12]])), ...[-1, 0, 1].map(x => ['b', .02, .7, .3, x, 1.5, .5, 0x26301c])], [['b', .8, .4, .7, .7, 2.75, 0, C.dark], ...[-.2, 0, .2].flatMap(z => [-.1, .1].map(y => ['c', .06, .1, .06, 1.12, 2.75 + y, z, C.warn, 0, 0, X9]))]],
  bell: T => [[['c', .5, 1.3, 1.15, 0, 2.9, 0, 0x0e0f10], ['c', 1.2, .16, 1.24, 0, 2.2, 0, 0x1c1e1e], ['s', .5, .8, 1, 0, 3.55, 0, 0x0e0f10], ['c', .16, .3, .16, 0, 4, 0, C.dark], ['c', .85, .02, .85, 0, 2.18, 0, 0x5a0c06], ['c', .06, 1.6, .06, 0, 1.7, 0, C.steel], ['s', .3, 1.2, 1, 0, .95, 0, 0x2a2c2c], ...F9.concat(F9.map(a => a + .785)).flatMap((a, i) => { const x = Math.cos(a), z = Math.sin(a); return [['b', .07, 2.2, .09, x * 1.35, 2.7, z * 1.35, JN, -z * .75, 0, x * .75], ['b', .05, 2.4, .06, x * 2, 1.1, z * 2, JN, z * .1, 0, -x * .1]]; }), ...ring(12, 1.1, (x, z, i) => ['b', .02, .5 + i % 3 * .25, .1, x, 1.95 - i % 3 * .1, z, i % 4 ? 0x1a211c : 0x3a1410])]],
});
if (typeof WHO !== 'undefined') Object.assign(WHO, { reyl: ['Commodore Reyl', 0], marr: ['Ilse Marr', 1], wick: ['Doctor Wick', 2], sollen: ['Sollen', 1] });
// Extra voices. [mission, when, who, words]
const VOICES = [
  ['k1', 120, 'marr', 'This is Ilse Marr, second furnace. My husband was on that post. I want to be in the front one.'],
  ['m2', 120, 'reyl', 'Reyl. I have nine aircraft with full bays and I am being asked to look at a clock.'],
  ['t4', 110, 'wick', 'Clinic boat, middle crossing. I have six beds free. You do not have to say what side you are.'],
  ['m3', 420, 'marr', 'Which one of you lit it? Give me your name. I have a plate here and a hammer.'],
  ['k3', 170, 'sollen', 'Sollen, from the board. I need the time you were fired on, and who gave the order. Take your time.'],
  ['t5', 45, 'reyl', 'After the towers, keep going. Up the coast. There is nothing in the way after the towers.'],
  ['k4', 200, 'marr', 'There is somebody alive in the cellar at eleven. He says he was on the post. I am going down.'],
  ['d4', 210, 'wick', 'Bring the small ones to the water. I will take them round. I will bring them back.'],
  ['m5', 300, 'sollen', 'Eleven votes. I have asked to see the hands.'],
  ['d5', 160, 'marr', 'Jon is in that book. It is the only place he is. Leave me the one book.'],
  ['t6', 420, 'reyl', 'You could let it fall, Marshal. Then nobody could ask me to come home.'],
  ['k6', 180, 'wick', 'Ten minutes. Both of you. There are people under the ice shelf and I can hear them. Ten minutes.'],
  ['d6', 240, 'sollen', 'I have four hundred and six dead and nobody who gave an order. Captain, I am told you write things down.'],
  ['m6', 150, 'reyl', 'Vask told us to fly east. I did not hear her. Did you hear her?'],
  ['t7', 180, 'marr', 'I am on the wall with the night shift. Jon is two along from me. He has not turned round yet.'],
  ['d7', 60, 'sollen', 'Before you sign. Who are the two extra signatures for?'],
];
// Days that do not end the way you were told. fell: you lose and the month goes on. cut: it stops. save: something arrives
const FATE = {
  k4: { t: 'fell', say: ['stahl', 'They had our lamps, our paint and our numbers. I waved. I stood in the road and waved them in.'] },
  d5: { t: 'fell', say: ['quill', 'Three went up. The thick one is still on its shelf. They picked it up and carried it out, and they were all in step.'] },
  t5: { t: 'cut', say: ['rook', 'The recording stops there. All eleven of them stop there. The aircraft came back at six and the pilots were asleep.'] },
  m2: { t: 'save' }, d4: { t: 'save' },
};
// what an earlier day, won on another side, does to this one. [earlier day, what it changes, words on the brief]
const CARRY = {
  k3: ['m4', () => drop1(['tank'], 3), 'The Drift levelled Rook\'s laboratory yesterday. The Compact pulled tanks off the pass to look for him.'],
  t5: ['m3', () => drop1(['tank'], 9), 'The canyon depots burned on day 11. The Union tanks at the towers have no fuel and were left behind.'],
  k4: ['d1', () => { S.vars.wave = 60; }, 'The Drift still have the depot they took on day 4. They will be here sooner.'],
  m5: ['t3', () => { S.P[1].cash += 1200; }, 'The Compact has held the basin wells since day 10. They are not short of anything.'],
  t6: ['d5', () => { S.P[1].cash = Math.max(500, S.P[1].cash - 1200); }, 'Three of Bo\'s exchanges burned on day 22. The Union cannot pay for the pass.'],
  k6: ['m4', () => { S.P[1].cash = Math.max(500, S.P[1].cash - 1000); }, 'Rook lost nine years of plates on day 14. He is doing this from memory.'],
  d6: ['k6', () => { S.P[1].cash = Math.max(500, S.P[1].cash - 1000); }, 'The mirror came down two days ago. Dray has no light to see you by.'],
  m6: ['t5', () => squad(1, ['gunship', 'gunship'], 58, 12), 'The Union towers went dark on day 16, so the Compact still has aircraft here.'],
  t7: ['m5', () => { S.vars.nine = .75; }, 'The yard at Ironmouth has not been swept since day 21. Something in it was damaged and left where it stood.'],
  d7: ['t7', () => { S.P[1].cash = Math.max(500, S.P[1].cash - 1500); }, 'Ironmouth fell on day 29. The Union is signing in a city it does not hold.'],
};
const drop1 = (roles, n) => { for (const u of [...S.U]) if (n && u.p === 1 && roles.includes(UNITS[u.k].role)) { n--; S.U = S.U.filter(q => q !== u); byId.delete(u.id); } };
const bossOf = id => Object.keys(BOSS).find(k => BOSS[k] === id), wonDay = id => typeof prog !== 'undefined' && !!prog[id], carried = id => CARRY[id] && wonDay(CARRY[id][0]) ? [CARRY[id][2]] : [], carryOver = id => { if (carried(id).length) CARRY[id][1](); };
const tell = (who, t) => EV.push({ e: 'radio', who, t }), nobody = () => S.P.length - 1;
// people on their way through somebody else's day. Nobody shoots at them
function passing(ks, from, to) { const p = nobody(), L = ks.map((k, i) => { const u = addU(p, k, from[0] + (i % 2) * 2, from[1] + (i >> 1) * 2); u.gd = 0; return u; }); order(L, 'm', ...to); (S.vars.pass ||= []).push(...L.map(u => [u.id, ...to])); }
const PASS = [
  ['m1', () => !cnt(1, 'gen'), ['stoker', 'stoker'], [40, 30], [66, 8]], ['m2', () => secs() > 170, ['caravan', 'skink', 'caravan'], [60, 8], [8, 14]], ['m3', () => secs() > 300, ['truck', 'truck', 'truck', 'truck'], [10, 20], [60, 62]],
  ['k3', () => secs() > 6, ['walker'], [16, 66], [70, 12]], ['k4', () => secs() > 150, ['surveyor', 'plover'], [74, 74], [44, 78]], ['d6', () => secs() > 200, ['stoker', 'stoker', 'stoker'], [8, 8], [70, 74]],
  ['m6', () => secs() > 50, ['heron', 'heron', 'heron', 'heron', 'lancer', 'heron'], [30, 6], [66, 66], 'holm', 'Hold your fire. Look where they are going. Hold your fire.'], ['t7', () => secs() > 40, ['hammer', 'hammer', 'hammer', 'hammer', 'anvil', 'hammer'], [80, 60], [8, 30], 'oduya', 'Sir, that is the whole Union army. They are driving past us. They are waving.'],
];
function getUp(p, k, x, y) { const u = addU(p, k, x, y); u.gd = 0; S.vars.bossId = u.id; EV.push({ e: 'quake', x, y }); return u; }
// the four, and when each gets up. half is what happens when it is half gone
const RISE = {
  k6: { k: 'eye', p: 1, when: () => { const b = get(S.vars.tag[0]); return !b || b.hp < BUILDS.super.hp * .6; }, at: () => { const b = get(S.vars.tag[0]), e = E(10, 85); return b ? [cx(b) - 3, cy(b) + 4] : [e[0] - 8, e[1] + 8]; }, say: ['rook', 'That was only the stand. Oh. Oh, it has got up.'], half: () => { squad(1, many('gunship', 2 + S.diff), ...E(12, 80)); tell('rook', 'It looked at me. It is not mine. I want that written down.'); } },
  t7: { k: 'nine', p: 1, when: () => S.B.filter(b => b.p === 1 && !guard(b.k)).length < 6 || secs() > 780, at: () => E(12, 82), say: ['holm', 'Who opened nine? Nine has been cold since the post. Nobody go near nine.'], half: u => { squad(1, many('rifle', 6 + 3 * S.diff), u.x, u.y); tell('marr', 'Jon. It is me. Jon, put that down.'); } },
  m5: { k: 'ferry', p: 2, when: () => S.B.filter(b => b.p === 2).length < 6 || secs() > 900, at: () => { const b = S.B.find(b => b.p === 2) || S.U.find(u => u.p === 2); return b ? [cx(b) + 3, cy(b) + 3] : [14, 14]; }, say: ['sabe', 'That is the last boat. It was due seventy-one years ago. Let your people off the road.'], half: u => { squad(2, many('rocket', 4 + 2 * S.diff), u.x, u.y); tell('nuri', 'There are people on the deck. They are holding tickets.'); } },
  d7: { k: 'bell', p: 3, when: () => !up2(1) || !up2(2), at: () => [N / 2, N / 2], say: ['sabe', 'Stop. All of you, stop. It has come up.'], half: u => { tell('wick', 'Everybody in the boat. I do not care whose coat it is.'); EV.push({ e: 'quake', x: u.x, y: u.y }); } },
};
const up2 = p => S.B.some(b => b.p === p && !BUILDS[b.k].civ && !guard(b.k));
function warDay(M) { // called with the radio, twenty times a second
  const V = S.vars, W = V.wd ||= {}; if (S.t < 30) return; const id = M.id;
  VOICES.forEach(([m, t, who, w], i) => { if (m === id && !W['v' + i] && secs() >= t) { W['v' + i] = 1; tell(who, w); } });
  PASS.forEach(([m, w, ks, a, b, who, t], i) => { if (m === id && !W['p' + i] && w()) { W['p' + i] = 1; passing(ks, a, b); if (who) tell(who, t); } });
  if (V.pass && S.t % 20 === 0) V.pass = V.pass.filter(([i, x, y]) => { const u = get(i); if (!u) return false; if (hyp(u.x - x, u.y - y) < 3 || !u.o && S.t % 200 === 0) { S.U = S.U.filter(q => q !== u); byId.delete(i); return false; } return true; });
  const R = RISE[id]; if (R) { if (!V.rise && R.when()) { V.rise = 1; if (id === 'd7') { for (const p of [1, 2]) { S.P[p].team = 0; S.P[p].ai = 0; } } const u = getUp(R.p, R.k, ...R.at()); if (V.nine) u.hp *= V.nine; if (S.diff < 1) u.hp *= .7; tell(...R.say); }
    const u = get(V.bossId); if (u) { if (!V.half && u.hp < def(u).hp * .5) { V.half = 1; R.half(u); } if (S.t % 100 === 0) { if (!u.o && !u.tg) { let b = null, g = 1e9; for (const L of [S.B, S.U]) for (const e of L) if (foe(e.p, u.p) && !BUILDS[e.k]?.civ) { const d = hyp(cx(e) - u.x, cy(e) - u.y); if (d < g) { g = d; b = e; } } b && order([u], 'am', cx(b), cy(b)); } if (id === 'd7') { const L = S.U.filter(q => (q.p === 1 || q.p === 2) && UNITS[q.k].dmg && !q.tg); L.length && order(L, 'am', u.x, u.y); } } } }
  if (id === 'm2') { const h = S.B.find(b => b.p === 0 && b.k === 'hq'); if (h && !V.fate && (h.hp < def(h).hp * .4)) { V.fate = 'save'; h.hp = Math.max(h.hp, def(h).hp * .45); squad(0, ['tank', 'tank', 'tank', 'tank', 'heavy', 'heavy', 'flak', 'support', 'rifle', 'rifle', 'rocket', 'rocket', 'tank', 'tank'], 9, 66); EV.push({ e: 'quake', x: 9, y: 66 }); tell('dray', 'Relief column, south gate. That is early. I do not have them down for that. I do not have them down at all.'); }
    if (!W.big && secs() > 330) { W.big = 1; order(squad(1, [...many('tank', 5 + 2 * S.diff), ...many('rifle', 6), 'rocket', 'rocket', 'heavy', ...(S.diff ? ['heavy'] : [])], 20, 34), 'am', 11, 60); } }
  if (id === 'd4' && !V.fate && (V.home || 0) + live(V.esc) < M.need && live(V.esc) + (V.home || 0) > 0) { V.fate = 'save'; const L = squad(0, many('truck', M.need - (V.home || 0) - live(V.esc)), 24, 66); V.esc.push(...L.map(u => u.id)); tell('sabe', 'There is another wagon on the road. No. I counted six. Bring it in anyway.'); }
  if (id === 'k4') { if (!W.col && secs() > 505) { W.col = 1; for (const [x, y] of [[8, 58], [26, 78], [20, 62]]) order(squad(1, [...many('tank', 5), ...many('heavy', 2 + S.diff), ...many('rifle', 5), 'howitzer'], x, y), 'am', 10, 73); } if (!W.wave && secs() > 540) { W.wave = 1; tell('stahl', 'Why are they not slowing down?'); } }
  if (id === 'd5' && live(V.tag) === 1) { V.last ??= S.t; if (!W.ns && S.t - V.last > 200) { W.ns = 1; const b = get(V.tag.find(i => get(i))); for (let i = 0; i < 4; i++) squad(1, [...many('rifle', 5 + 2 * S.diff), 'spec', 'spec', 'heavy'], cx(b) + (i % 2 ? 5 : -5), cy(b) + (i > 1 ? 5 : -5)); tell('bo', 'That is not us. Our lot are all in here with me. Who is that?'); } }
}
// the last word on a day. Returns undefined when the ordinary rules should decide
function warEnds(M, r) {
  const V = S.vars, R = RISE[M.id];
  if (R) { if (r < 0 && standing(0)) return M.id === 'd7' ? 0 : r; if (r < 0) return r; if (M.id === 'd7') return !V.rise ? 0 : get(V.bossId) ? 0 : 1; if (r > 0 && !V.rise) return 0; if (r > 0 && get(V.bossId)) return 0; }
  if (M.id === 'k4') { if (r > 0) { if (secs() > 690) return 1; return 0; } if (r < 0 && V.wd?.col) { V.fate = 'fell'; return 1; } }
  if (M.id === 'd5' && V.last !== undefined && S.t - V.last > 95 * TPS && live(V.tag)) { V.fate = 'fell'; return 1; }
  if (M.id === 't5' && live(V.tag) === 1) { const b = get(V.tag.find(i => get(i))); if (b && b.hp < def(b).hp * .5) { V.fate = 'cut'; return 1; } }
  return r;
}
if (typeof MISSIONS !== 'undefined') {
  for (const m of MISSIONS) { const c0 = m.check; m.check = () => { if (S.t < 30) return 0; warDay(m); return warEnds(m, c0()); }; const g0 = m.goals; if (RISE[m.id]) m.goals = () => { const b = get(S.vars.bossId), L = g0(); return S.vars.rise ? m.id === 'd7' ? [['Break it', !b]] : [...L, [`Put down ${UNITS[RISE[m.id].k].n}`, !b]] : m.id === 'd7' ? [['Destroy either base', false]] : L; }; }
  const M = id => MISSIONS.find(m => m.id === id); M('d7').extra = [{ f: 2, base: 0, ai: 0, team: 2 }];
  M('m5').tip = 'Break one quickly, then turn. Keep Anvils and Bellows back for whatever comes out of the Drift camp.'; M('d7').tip = 'You only have to break one of them. Then look at the middle of the map, and do not go near it with infantry.'; M('t7').tip = 'Capture the masts and wells on the way. Bring aircraft and Longlines for the furnace.'; M('k6').tip = 'The clock at the top shows the next shot. Bellows and Smelters are good at breaking glass, and at what is holding it up.';
}
