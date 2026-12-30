// Salt Meridian: what crosses over from one side's war into another's. Bosses, days that go wrong, and people nobody put in charge.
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
  ['k1', 120, 'marr', "It's Ilse Marr, from second furnace. My husband was on that post. Has anyone actually looked for them?"],
  ['m2', 120, 'reyl', "Reyl here. I've got nine aircraft sat on the grass doing fuck all. Just saying."],
  ['t4', 110, 'wick', "This is Doctor Wick, I run the clinic boat. There are families on that road, so mind where you're shooting."],
  ['m3', 420, 'marr', "Who's that burning our fuel? My husband's missing. I need those trucks to look for him."],
  ['k3', 170, 'sollen', "Hello, it's Sollen, from the board. When you've got a minute I need the time they started shooting and how many are dead."],
  ['t5', 45, 'reyl', "Come on, come on, get those towers down. I've been sat in this cockpit since lunch."],
  ['k4', 200, 'marr', [["marr","There's somebody in the cellar at number eleven. | He knows my name."],["holm","Ilse, wait for the others."],["marr","~Jon?","sad"],["marr","... || It's not him. | It's Petr. He's hurt, he's... fuck. Somebody get down here!","mad"]]],
  ['d4', 210, 'wick', "If anyone's hurt, bring them to the boat. I don't charge and I don't ask."],
  ['m5', 300, 'sollen', "So this man Petr says all nine got out. | I've already written to the families. || Oh, Christ."],
  ['d5', 160, 'marr', "Is that the debt office? Mine's in there. Do mine first."],
  ['t6', 420, 'reyl', [["reyl","I can be over it in four minutes, Marshal. Just say go."],["vask","Wait for the towers."],["reyl","For fuck's sake, Ione, say go!","mad"]]],
  ['k6', 180, 'wick', "Can you both stop for ten minutes? I've got people out on that ice. Ten minutes, that's all."],
  ['d6', 240, 'sollen', "Captain Dray, it's Sollen. I've just read your report from the first night. Did you show this to anybody?"],
  ['m6', 150, 'reyl', "There's six of us left up here. | Go home, all of you. Please. I don't want to do this one."],
  ['t7', 180, 'marr', "It's Ilse Marr. My husband's alive out there somewhere, | and you're all still fucking doing this."],
  ['d7', 60, 'sollen', [["sollen","Before anyone signs, I'd like to read out nine names. I wrote to every one of their families."],["sollen","They're alive. || Did anybody else here know that?"],["vask","~... || Yes.","sad"]]],
];
// Missions that do not end the way you were told. fell: you lose and the war goes on. cut: it stops. save: something arrives
const FATE = {
  k4: { t: 'fell', say: [["stahl", "They'd painted their tanks to look like ours. | I opened the gate for them.", "sad"], ["stahl", "~I waved, Greta.", "sad"], ["holm", "How many got out?"], ["stahl", "Not many. || We got Petr. He says a Drift girl drove them here. He says Jon's alive."]] },
  d5: { t: 'fell', say: ['quill', "Three out of four. The clerks ran back in for the last one and carried it out box by box. It was on fire! They were carrying it on fire!"] },
  t5: { t: 'cut', say: ['rook', "We lost the radio about there. They all came back at breakfast, soaked and shouting. The last tower's empty, apparently the gunners just went home."] },
  m2: { t: 'save' }, d4: { t: 'save' },
};
// what a mission won on another side does to this one. [that mission, what it changes, words on the brief]
const CARRY = {
  k3: ['m4', () => drop1(['tank'], 3), "The Drift flattened Rook's lab last week. Vask has pulled some tanks off the pass to go looking for them."],
  t5: ['m3', () => drop1(['tank'], 9), "The canyon fuel dumps are gone, so half the Union tanks out here can't move."],
  k4: ['d1', () => { S.vars.wave = 60; }, "The Drift got fuel from that depot they took. They'll be here sooner."],
  m5: ['t3', () => { S.P[1].cash += 1200; }, "The Compact has the basin wells now. They've got money to spend."],
  t6: ['d5', () => { S.P[1].cash = Math.max(500, S.P[1].cash - 1200); }, "Bo's offices burned down. The Union can't pay for much out here."],
  k6: ['m4', () => { S.P[1].cash = Math.max(500, S.P[1].cash - 1000); }, "Rook lost all his drawings when the lab went. He's rebuilt it from memory."],
  d6: ['k6', () => { S.P[1].cash = Math.max(500, S.P[1].cash - 1000); }, "The mirror's in bits, so Dray's short of money and short of friends."],
  m6: ['t5', () => squad(1, ['gunship', 'gunship'], 58, 12), "With the Union towers down, Vask still has aircraft here."],
  t7: ['m5', () => { S.vars.nine = .75; }, "Number Nine took a beating at the last fight. It hasn't been fixed."],
  d7: ['t7', () => { S.P[1].cash = Math.max(500, S.P[1].cash - 1500); }, "Ironmouth fell. The Union hasn't got much left to sign with."],
};
const drop1 = (roles, n) => { for (const u of [...S.U]) if (n && u.p === 1 && roles.includes(UNITS[u.k].role)) { n--; S.U = S.U.filter(q => q !== u); byId.delete(u.id); } };
const bossOf = id => Object.keys(BOSS).find(k => BOSS[k] === id), wonDay = id => typeof prog !== 'undefined' && !!prog[id], carried = id => CARRY[id] && wonDay(CARRY[id][0]) ? [CARRY[id][2]] : [], carryOver = id => { if (carried(id).length) CARRY[id][1](); };
const tell = (who, t) => EV.push({ e: 'radio', who, t }), nobody = () => S.P.length - 1;
// people on their way through somebody else's day. Nobody shoots at them
function passing(ks, from, to) { const p = nobody(), L = ks.map((k, i) => { const u = addU(p, k, from[0] + (i % 2) * 2, from[1] + (i >> 1) * 2); u.gd = 0; return u; }); order(L, 'm', ...to); (S.vars.pass ||= []).push(...L.map(u => [u.id, ...to])); }
const PASS = [
  ['m1', () => !cnt(1, 'gen'), ['stoker', 'stoker'], [40, 30], [66, 8]], ['m2', () => secs() > 170, ['caravan', 'skink', 'caravan'], [60, 8], [8, 14]], ['m3', () => secs() > 300, ['truck', 'truck', 'truck', 'truck'], [10, 20], [60, 62]],
  ['k3', () => secs() > 6, ['walker'], [16, 66], [70, 12]], ['k4', () => secs() > 150, ['surveyor', 'plover'], [74, 74], [44, 78]], ['d6', () => secs() > 200, ['stoker', 'stoker', 'stoker'], [8, 8], [70, 74]],
  ['m6', () => secs() > 50, ['heron', 'heron', 'heron', 'heron', 'lancer', 'heron'], [30, 6], [66, 66], 'holm', "Hang on, don't shoot. That's the Compact, that's all of them. Where are they going?"], ['t7', () => secs() > 40, ['hammer', 'hammer', 'hammer', 'hammer', 'anvil', 'hammer'], [80, 60], [8, 30], 'oduya', "Sir, that's the whole Union army and they're going the other way. One of them just waved at me. I waved back, was that wrong?"],
];
function getUp(p, k, x, y) { const u = addU(p, k, x, y); u.gd = 0; S.vars.bossId = u.id; EV.push({ e: 'quake', x, y }); return u; }
// the four, and when each gets up. half is what happens when it is half gone
const RISE = {
  k6: { k: 'eye', p: 1, when: () => { const b = get(S.vars.tag[0]); return !b || b.hp < BUILDS.super.hp * .6; }, at: () => { const b = get(S.vars.tag[0]), e = E(10, 85); return b ? [cx(b) - 3, cy(b) + 4] : [e[0] - 8, e[1] + 8]; }, say: ['rook', "Ah. It's not meant to stand up by itself. I'd get back, if I were you."], half: () => { squad(1, many('gunship', 2 + S.diff), ...E(12, 80)); tell('rook', "I've pressed the off switch. | I've pressed it several times now."); } },
  t7: { k: 'nine', p: 1, when: () => S.B.filter(b => b.p === 1 && !guard(b.k)).length < 6 || secs() > 780, at: () => E(12, 82), say: ['holm', "Mirek, did you start Number Nine? MIREK! Did you start Number Nine?"], half: u => { squad(1, many('rifle', 6 + 3 * S.diff), u.x, u.y); tell('stahl', "She's still going! I built that, I built that out of a furnace and a crane!"); } },
  m5: { k: 'ferry', p: 2, when: () => S.B.filter(b => b.p === 2).length < 6 || secs() > 900, at: () => { const b = S.B.find(b => b.p === 2) || S.U.find(u => u.p === 2); return b ? [cx(b) + 3, cy(b) + 3] : [14, 14]; }, say: ['sabe', "That's my dad's ferry. The boys put legs on it. I told them it was a stupid idea."], half: u => { squad(2, many('rocket', 4 + 2 * S.diff), u.x, u.y); tell('nuri', "It's falling to bits! Everyone off the ferry! Who's still on the ferry?"); } },
  d7: { k: 'bell', p: 3, when: () => !up2(1) || !up2(2), at: () => [N / 2, N / 2], say: ['sabe', "What's that noise? || Oh, shit. That's the old sea pump. It's coming up through the floor!"], half: u => { tell('wick', "The boat's at the station steps! Anyone who can walk, bring someone who can't!"); EV.push({ e: 'quake', x: u.x, y: u.y }); } },
};
const up2 = p => S.B.some(b => b.p === p && !BUILDS[b.k].civ && !guard(b.k));
function warDay(M) { // called with the radio, twenty times a second
  const V = S.vars, W = V.wd ||= {}; if (S.t < 30) return; const id = M.id;
  VOICES.forEach(([m, t, who, w], i) => { if (m === id && !W['v' + i] && secs() >= t) { W['v' + i] = 1; EV.push({ e: 'radio', who, t: w, calm: 1 }); } });
  PASS.forEach(([m, w, ks, a, b, who, t], i) => { if (m === id && !W['p' + i] && w()) { W['p' + i] = 1; passing(ks, a, b); if (who) tell(who, t); } });
  if (V.pass && S.t % 20 === 0) V.pass = V.pass.filter(([i, x, y]) => { const u = get(i); if (!u) return false; if (hyp(u.x - x, u.y - y) < 3 || !u.o && S.t % 200 === 0) { S.U = S.U.filter(q => q !== u); byId.delete(i); return false; } return true; });
  const R = RISE[id]; if (R) { if (!V.rise && R.when()) { V.rise = 1; if (id === 'd7') { for (const p of [1, 2]) { S.P[p].team = 0; S.P[p].ai = 0; } } const u = getUp(R.p, R.k, ...R.at()); if (V.nine) u.hp *= V.nine; if (S.diff < 1) u.hp *= .7; tell(...R.say); }
    const u = get(V.bossId); if (u) { if (!V.half && u.hp < def(u).hp * .5) { V.half = 1; R.half(u); } if (S.t % 100 === 0) { if (!u.o && !u.tg) { let b = null, g = 1e9; for (const L of [S.B, S.U]) for (const e of L) if (foe(e.p, u.p) && !BUILDS[e.k]?.civ) { const d = hyp(cx(e) - u.x, cy(e) - u.y); if (d < g) { g = d; b = e; } } b && order([u], 'am', cx(b), cy(b)); } if (id === 'd7') { const L = S.U.filter(q => (q.p === 1 || q.p === 2) && UNITS[q.k].dmg && !q.tg); L.length && order(L, 'am', u.x, u.y); } } } }
  if (id === 'm2') { const h = S.B.find(b => b.p === 0 && b.k === 'hq'); if (h && !V.fate && (h.hp < def(h).hp * .4)) { V.fate = 'save'; h.hp = Math.max(h.hp, def(h).hp * .45); squad(0, ['tank', 'tank', 'tank', 'tank', 'heavy', 'heavy', 'flak', 'support', 'rifle', 'rifle', 'rocket', 'rocket', 'tank', 'tank'], 9, 66); EV.push({ e: 'quake', x: 9, y: 66 }); tell('dray', "That's the relief! They're early! They have never once been early!"); }
    if (!W.big && secs() > 330) { W.big = 1; order(squad(1, [...many('tank', 5 + 2 * S.diff), ...many('rifle', 6), 'rocket', 'rocket', 'heavy', ...(S.diff ? ['heavy'] : [])], 20, 34), 'am', 11, 60); } }
  if (id === 'd4' && !V.fate && (V.home || 0) + live(V.esc) < M.need && live(V.esc) + (V.home || 0) > 0) { V.fate = 'save'; const L = squad(0, many('truck', M.need - (V.home || 0) - live(V.esc)), 24, 66); V.esc.push(...L.map(u => u.id)); tell('sabe', "Hang on, there's another truck on the road. That's Hana's brother, he's gone back for them. Bring him in."); }
  if (id === 'k4') { if (!W.col && secs() > 505) { W.col = 1; for (const [x, y] of [[8, 58], [26, 78], [20, 62]]) order(squad(1, [...many('tank', 5), ...many('heavy', 2 + S.diff), ...many('rifle', 5), 'howitzer'], x, y), 'am', 10, 73); } if (!W.wave && secs() > 540) { W.wave = 1; tell('stahl', "They're coming in a bit quick. Why are they coming in so quick?"); } }
  if (id === 'd5' && live(V.tag) === 1) { V.last ??= S.t; if (!W.ns && S.t - V.last > 200) { W.ns = 1; const b = get(V.tag.find(i => get(i))); for (let i = 0; i < 4; i++) squad(1, [...many('rifle', 5 + 2 * S.diff), 'spec', 'spec', 'heavy'], cx(b) + (i % 2 ? 5 : -5), cy(b) + (i > 1 ? 5 : -5)); tell('bo', "That's the clerks! And they've fetched the furnace crews. Oh, this is going to be awful."); } }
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
  for (const m of MISSIONS) { const c0 = m.check; m.check = () => { if (S.t < 30) return 0; warDay(m); return warEnds(m, c0()); }; const g0 = m.goals; if (RISE[m.id]) m.goals = () => { const b = get(S.vars.bossId), L = g0(); return S.vars.rise ? m.id === 'd7' ? [['Destroy the pump', !b]] : [...L, [`Put down ${UNITS[RISE[m.id].k].n}`, !b]] : m.id === 'd7' ? [['Destroy either base', false]] : L; }; }
  const M = id => MISSIONS.find(m => m.id === id); M('d7').extra = [{ f: 2, base: 0, ai: 0, team: 2 }];
  M('m5').tip = "Beat one quickly, then turn round. Keep some Anvils and Bellows back, the Drift have something big hidden."; M('d7').tip = "You only have to beat one of them. After that, keep your infantry away from the middle of the map."; M('t7').tip = 'Capture the masts and wells on the way. Bring aircraft and Longlines for the furnace.'; M('k6').tip = "The clock at the top shows the next shot. Bellows and Smelters are good against the mirror and against what comes after it.";
}
