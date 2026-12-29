// Salt Meridian: campaigns. Each mission sets up a battle and says when it is won or lost.
const cnt = (p, k) => S.B.filter(b => b.p === p && b.k === k && b.c >= 1).length;
const clock = s => { s = Math.max(0, Math.ceil(s)); return (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0'); };
const secs = () => S.t / TPS;
function setB(p, k, x, y) { // nearest clear ground for a scripted building
  const s = BUILDS[k].s; for (let r = 0; r < 12; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const X = (x | 0) + i, Y = (y | 0) + j; let ok = true; for (let b = 0; b < s && ok; b++) for (let a = 0; a < s; a++) if (blocked(X + a, Y + b)) { ok = false; break; } if (ok) return addB(p, k, X, Y, 1); } return addB(p, k, x | 0, y | 0, 1); }
const outpost = (p, list) => list.map(([k, x, y]) => { if (k in BUILDS) return setB(p, k, x, y); const u = addU(p, k, x, y); u.gd = 1; return u; });
const squad = (p, ks, x, y) => ks.map(k => { let a = x + rnd() * 4 - 2, b = y + rnd() * 4 - 2; if (blocked(a, b, UNITS[k]?.hov)) [a, b] = freeNear(a, b); return addU(p, k, a, b); });
const many = (k, n) => Array(n).fill(k);
const E = (x, y) => [N - 1 - x, N - 1 - y];
const lostBase = () => !standing(0) ? -1 : 0;
const live = L => (L || []).filter(i => get(i)).length;

const WHO = {
  vask: ['Marshal Vask', 0], oduya: ['Lt Oduya', 0], rook: ['Dr Rook', 0],
  holm: ['Forewoman Holm', 1], bo: ['Quartermaster Bo', 1], stahl: ['Stahl', 1],
  sabe: ['Old Sabe', 2], nuri: ['Nuri', 2], quill: ['Zadie Quill', 2],
};
const CAMPAIGNS = [
  { f: 0, n: 'Clean water', d: 'Four coastal cities drink what the salt gives them. The Union wants the tap.' },
  { f: 1, n: 'Iron weather', d: 'The foundries are cold and the shifts are angry. Somebody is going to pay for coal.' },
  { f: 2, n: 'No fixed address', d: 'Everyone draws borders on the salt. The Drift keeps driving over them.' },
];

// kind sets the goal: raze, hold, tags, cap, escort, reach, bank
const KIND = {
  raze: { goals: () => [['Destroy the enemy base', !standing(1)]], check: () => lostBase() || (!standing(1) ? 1 : 0) },
  hold: { goals: m => [['Hold for ' + clock(m.time - secs()), secs() >= m.time], ['Keep Command standing', cnt(0, 'hq') > 0]], check: m => !cnt(0, 'hq') ? -1 : secs() >= m.time ? 1 : 0 },
  tags: { goals: m => { const l = live(S.vars.tag); return [[(m.tag || 'Targets') + ' left: ' + l, !l], ...(m.time ? [[(m.timer || 'Time left') + ' ' + clock(m.time - secs()), false]] : []), ...(m.nobase ? [['Squads left: ' + cap(0), false]] : [])]; },
    check: m => !live(S.vars.tag) ? 1 : m.time && secs() > m.time ? -1 : m.nobase ? cap(0) ? 0 : -1 : lostBase() },
  cap: { goals: m => { const n = S.vars.cap.filter(i => get(i)?.p === 0).length; return [[m.tag + ': ' + n + ' of ' + m.need, n >= m.need], ...(m.nobase ? [['Squads left: ' + cap(0), false]] : [])]; },
    check: m => { const L = S.vars.cap, n = L.filter(i => get(i)?.p === 0).length; return n >= m.need ? 1 : live(L) < m.need ? -1 : m.nobase ? S.U.some(u => u.p === 0 && UNITS[u.k].capt) || S.U.some(u => u.p === 0 && u.cg?.some(c => UNITS[c.k].capt)) ? 0 : -1 : lostBase(); } },
  escort: { goals: m => [[`Trucks through: ${S.vars.home || 0} of ${m.need}`, (S.vars.home || 0) >= m.need], ['Trucks on the road: ' + live(S.vars.esc), false]],
    check: m => { const [x, y] = S.vars.to; for (const i of S.vars.esc) { const u = get(i); if (u && hyp(u.x - x, u.y - y) < 4.5) { S.vars.home = (S.vars.home || 0) + 1; S.U = S.U.filter(q => q !== u); byId.delete(i); } } const h = S.vars.home || 0; return h >= m.need ? 1 : h + live(S.vars.esc) < m.need ? -1 : 0; } },
  reach: { goals: m => { const [x, y] = S.vars.to, n = S.U.filter(u => u.p === 0 && UNITS[u.k].role === m.who && hyp(u.x - x, u.y - y) < 5).length; return [[`${m.tag} at the gate: ${n} of ${m.need}`, n >= m.need], [`${m.tag} left: ` + S.U.filter(u => u.p === 0 && UNITS[u.k].role === m.who).length, false]]; },
    check: m => { const [x, y] = S.vars.to, L = S.U.filter(u => u.p === 0 && UNITS[u.k].role === m.who); return L.filter(u => hyp(u.x - x, u.y - y) < 5).length >= m.need ? 1 : L.length < m.need ? -1 : 0; } },
  bank: { goals: m => [[`Bank ${m.need} lithium`, S.P[0].cash >= m.need], ['Time left ' + clock(m.time - secs()), false]], check: m => S.P[0].cash >= m.need ? 1 : secs() > m.time ? -1 : lostBase() },
};
const NIGHTBAN = Object.keys(BUILDS);

const MISSIONS = [
  // ---------------- Tern Compact
  { id: 'm1', c: 0, n: 'First light', map: 'flats', e: [1], sky: 'dawn', kind: 'raze', ai: 2, bare: 1,
    brief: 'The Kiln Union has bolted a listening post onto our salt and hopes we are too polite to mention it. Put a base together, raise a few squads and mention it.',
    tip: 'Open Build, tap a card, then drag the outline into place. Tap Build here to confirm.',
    ban: ['factory', 'pad', 'lab', 'turret', 'aatower', 'eng', 'spec', 'hq', 'super', 'market'],
    setup() { S.P[0].cash = 4000; outpost(1, [['barracks', 36, 24], ['gen', 40, 21], ['rifle', 34, 28], ['rifle', 36, 28], ['rifle', 39, 26], ['rocket', 38, 28]]); },
    goals: () => [['Build a solar plant', cnt(0, 'gen') > 0], ['Build a depot', cnt(0, 'depot') > 0], ['Build a barracks', cnt(0, 'barracks') > 0], ['Destroy the outpost', !standing(1)]],
    radio: [[2, 'vask', 'Commander. I have a city with eleven days of water and a neighbour with no manners. Start building.'], [() => cnt(0, 'depot'), 'oduya', 'Hauler is rolling, sir. It knows the way. They are clever like that.'], [() => cap(0) > 8, 'vask', 'That is enough boots for a conversation. North-east. Be loud.']] },
  { id: 'm2', c: 0, n: 'Hold the beds', map: 'causeway', e: [1], sky: 'day', kind: 'hold', time: 420, ai: 2, bare: 1,
    brief: 'Our evaporation beds feed four cities. The Union would like them, and has sent an army to ask. Relief is seven minutes out. Be standing when it gets here.',
    tip: 'Turrets need power. Rocket squads stop tanks.', ban: ['lab', 'pad'],
    setup() { S.P[0].cash = 6500; S.vars.wave = 80; S.vars.n = 0; outpost(0, [['gen', 13, 60], ['depot', 12, 55]]); addU(0, 'hauler', 15, 58); },
    waves: { every: 48, until: 400, from: [[14, 30], [55, 60]], to: [11, 60], mix: n => ['rifle', 'rifle', 'rocket', ...many('tank', n / 2 | 0), ...many('rifle', n), ...(n > 3 ? ['scout', 'tank'] : [])] },
    radio: [[3, 'oduya', 'Dust on two horizons. Relief column says seven minutes. They always say seven minutes.'], [200, 'vask', 'Half way. Nobody in this Compact goes thirsty on your watch.'], [380, 'oduya', 'I can see our pennants! Hold on, hold on, hold on!']] },
  { id: 't3', c: 0, n: 'Three wells', map: 'basin', e: [1], sky: 'day', kind: 'cap', tag: 'Wells held', need: 4, ai: 1,
    brief: 'The basin has four brine wells and a Union garrison that thinks it owns them. Surveyors can change the paperwork in about six seconds. Getting them there alive is your problem. Hold all four at once.',
    tip: 'Train Surveyors, tap a well, and they will capture it. Leave guards behind.', ban: ['super', 'market'],
    setup() { S.P[0].cash = 7000; S.P[1].cash = 2500; S.vars.first = 300 - 40 * S.diff; S.vars.inc = .6; S.vars.cap = S.B.filter(b => b.k === 'well').map(b => b.id); outpost(1, S.B.filter(b => b.k === 'well').flatMap(b => [['rifle', b.x - 1, b.y + 3], ['rocket', b.x + 3, b.y + 3]])); },
    radio: [[3, 'rook', 'Four wells. Four signatures. I have had harder breakfasts.'], [() => S.vars.cap.some(i => get(i)?.p === 0), 'oduya', 'First well is flying our colours. The Union is already composing a letter. With shells.'], [() => S.vars.cap.filter(i => get(i)?.p === 0).length > 2, 'vask', 'One more. Do not get sentimental about the last one.']] },
  { id: 't4', c: 0, n: 'The long road', map: 'crossing', e: [2], sky: 'dawn', kind: 'escort', need: 3, ai: 2, bare: 1, nobase: 1,
    brief: 'Five trucks of medicine need to cross ninety kilometres of somebody else\'s bad mood. The Drift have been seen along the crossings. At least three trucks must reach the north-east gate.',
    tip: 'Send scouts and armour ahead, then bring the trucks up in short hops. The green ring marks the gate.', ban: NIGHTBAN,
    setup() { S.P[0].cash = 0; S.P[0].pw = { mend: 1, sweep: 1 }; S.vars.esc = squad(0, many('truck', 5), 10, 79).map(u => u.id); squad(0, ['tank', 'tank', 'tank', 'scout', 'flak', 'support', 'rocket', 'rocket', 'rifle', 'rifle', ...(S.diff < 2 ? ['heavy', 'tank'] : ['tank'])], 13, 75); S.vars.to = E(10, 79);
      for (const [x, y] of [[24, 68], [30, 58], [44, 48], [56, 42], [62, 28]]) outpost(1, [['rifle', x, y], ['rifle', x + 2, y], ['rocket', x + 1, y + 2], ['scout', x + 3, y + 1], ...(S.diff ? [['tank', x + 2, y - 2]] : []), ...(S.diff > 1 ? [['support', x - 2, y]] : [])]); },
    waves: { every: 130, until: 9e9, from: [[80, 60], [20, 20]], to: null, mix: n => ['scout', 'rifle', 'rocket', ...(n > 2 ? ['tank'] : [])] },
    radio: [[3, 'oduya', 'Column is formed up. The drivers would like it noted that they are drivers.'], [60, 'nuri', 'Lovely trucks! Are they heavy? They look heavy. We could help you carry them!'], [() => S.vars.home, 'vask', 'First truck is through the gate. Somewhere a doctor just sat down and cried. Keep them coming.']] },
  { id: 't5', c: 0, n: 'Over the water', map: 'causeway', e: [1], sky: 'night', kind: 'tags', tag: 'Air towers', nobase: 1, ai: 2, bare: 1,
    brief: 'Four Union air towers are keeping our wings on the ground. They guard every road. They do not guard the brine, because nobody would be mad enough to cross it. Take the Herons across it.',
    tip: 'Herons and Eiders cross brine. Kestrels join when two towers are down.', ban: NIGHTBAN,
    setup() { S.P[0].cash = 0; S.P[0].pw = { mend: 1 }; squad(0, ['heron', 'heron', 'heron', 'heron', 'heron', 'heron', 'heron', 'teal', 'teal', ...(S.diff < 2 ? ['heron', 'heron'] : []), ...(S.diff < 1 ? ['heron'] : [])], 10, 60); const e = addU(0, 'eider', 12, 58); for (const k of ['rocket', 'rocket', 'spec', 'rifle']) board(addU(0, k, 12, 57), e);
      const g = [[27, 36], [48, 40], [44, 20], [60, 12]]; S.vars.tag = g.map(([x, y]) => outpost(1, [['aatower', x, y], ['gen', x + 3, y - 2], ['rifle', x, y + 2], ['rifle', x + 2, y + 2], ['tank', x + 2, y + 1], ...(S.diff ? [['rocket', x - 2, y + 1]] : []), ...(S.diff > 1 ? [['turret', x - 2, y]] : [])])[0].id); },
    on: [[() => live(S.vars.tag) <= 2, () => { squad(0, many('gunship', 4 - S.diff), 8, 50); }]],
    radio: [[3, 'rook', 'The skirts are rated for calm water. The brine is technically calm. Go.'], [() => live(S.vars.tag) <= 2, 'vask', 'Two towers dark. That is a door. Kestrels, go through it.'], [() => live(S.vars.tag) <= 1, 'oduya', 'One left! Their gunners are shooting at the moon, sir. They are missing.']] },
  { id: 't6', c: 0, n: 'Before the hammer', map: 'pass', e: [1], sky: 'day', kind: 'tags', tag: 'Deep hammer', time: 900, timer: 'It fires in', ai: 1,
    brief: 'In the cold pass the Union is finishing a machine that hits the bedrock until cities fall over. Rook calls it elegant. Everyone else calls it fifteen minutes away. Destroy it first.',
    tip: 'It sits deep in the base. Bombers, a long carpet or a hard push will all do.', ban: ['super'],
    setup() { S.P[0].cash = 9000; S.P[1].cash = 2000 + 1000 * S.diff; S.P[0].stars = 2; S.P[0].xp = 4000; S.vars.first = 360 - 60 * S.diff; S.vars.inc = .4 + .05 * S.diff; const [x, y] = E(10, 73); S.vars.tag = [outpost(1, [['super', x - 6, y + 7], ['turret', x - 9, y + 10], ['turret', x - 4, y + 12], ['aatower', x - 7, y + 12], ['gen', x + 3, y + 5], ['gen', x + 3, y + 8]])[0].id]; S.P[1].pw.super = 1e9; },
    radio: [[3, 'rook', 'They have built a tuning fork the size of a cathedral. I am not jealous.'], [300, 'holm', 'Hear that, Compact? That is the first bolt going in. Shift ends when yours does.'], [600, 'oduya', 'Five minutes, sir! The gravel here is already jumping!'], [() => get(S.vars.tag[0]) && get(S.vars.tag[0]).hp < 900, 'vask', 'It is cracking! Everything you have! Now!']] },
  { id: 't7', c: 0, n: 'Ironmouth', map: 'capital', e: [1], ec: 3, sky: 'dusk', kind: 'raze', ai: 1,
    brief: 'Forewoman Holm has pulled the whole Union back to the old capital. Every furnace is lit and every barrel is pointed at you. End it here, and the taps stay open for a generation.',
    tip: 'Capture the masts and wells on the way. The Zenith mirror is yours to build.',
    setup() { S.P[0].cash = 12000; S.P[1].cash = 3000 + 2500 * S.diff; S.vars.first = 390 - 70 * S.diff; S.vars.inc = .55 + .1 * S.diff; const [x, y] = E(10, 85); outpost(1, [['gen', x + 4, y + 4], ['gen', x - 6, y - 4], ['turret', x - 9, y + 9], ['turret', x - 5, y + 12], ['aatower', x - 8, y + 6], ['tank', x - 8, y + 12], ['tank', x - 10, y + 10], ['heavy', x - 7, y + 10]]); },
    radio: [[3, 'holm', 'Welcome to Ironmouth. Wipe your feet. You will not be leaving on them.'], [15, 'vask', 'All wings, all wheels. This is the one they will teach.'], [() => S.kills > 60, 'holm', 'Second shift! Third shift! Wake up the cooks!'], [() => S.B.filter(b => b.p === 1).length < 6, 'holm', 'All right. All right. Bank the furnaces. We can talk about water.']] },

  // ---------------- Kiln Union
  { id: 'k1', c: 1, n: 'Day shift', map: 'flats', e: [2], sky: 'dawn', kind: 'raze', ai: 2, bare: 1,
    brief: 'The Drift have been borrowing our haulers. They have a camp out on the flats, and a sense of humour. Build a factory, build some Hammers, and go and get the haulers back.',
    tip: 'Tanks need a depot, then a factory. Watch your power.', ban: ['lab', 'pad', 'super', 'market'],
    setup() { S.P[0].cash = 6000; outpost(1, [['depot', 40, 24], ['barracks', 45, 22], ['gen', 42, 18], ['turret', 38, 29], ['rifle', 36, 30], ['rifle', 39, 31], ['rocket', 41, 29], ['tank', 44, 28], ['scout', 40, 33]]); },
    waves: { every: 95, until: 700, from: [[30, 10], [60, 40]], to: [9, 62], mix: n => ['rifle', 'scout', ...many('rifle', n / 2 | 0), ...(n > 3 ? ['tank'] : [])] },
    radio: [[3, 'holm', 'Morning, shift lead. Kettle is on. Somebody has stolen the kettle. Go and get the kettle.'], [50, 'nuri', 'Is this about the haulers? They followed us home! We fed them!'], [() => cnt(0, 'factory'), 'bo', 'Factory is up. Smell that? Hot plate and overtime.'], [() => S.U.filter(u => u.p === 0 && u.k === 'hammer').length > 3, 'holm', 'That is a proper queue of Hammers. Go and knock.']] },
  { id: 'k2', c: 1, n: 'Pay day', map: 'terraces', e: [2], sky: 'day', kind: 'bank', need: 9000, time: 840, ai: 2, bare: 1,
    brief: 'Forty thousand workers are owed wages, and the vault holds a button and a strongly worded note. Dig 9,000 lithium out of the terraces inside fourteen minutes. The Drift will be along to help themselves.',
    tip: 'Haulers only work near a Command, so think about a second base. Depots, haulers and wells first. Then guns to keep them. Money you spend has to be earned again.', ban: ['super'],
    setup() { S.P[0].cash = 4500; S.vars.wave = 110; },
    waves: { every: 62, until: 9e9, from: [[80, 40], [30, 8], [70, 84]], to: null, mix: n => ['scout', 'rifle', ...many('rifle', n / 3 | 0), ...many('tank', n / 3 | 0), ...(n > 4 ? ['rocket', 'support'] : []), ...(n > 7 ? ['heavy'] : [])] },
    radio: [[3, 'bo', 'I have promised people money, commander. Large people. With hammers.'], [90, 'quill', 'Payroll day! My favourite holiday. Do leave the vault on the latch.'], [() => S.P[0].cash > 6000, 'bo', 'Six thousand! I can stop hiding in the canteen.']] },
  { id: 'k3', c: 1, n: 'The slow parade', map: 'pass', e: [0], sky: 'day', kind: 'reach', who: 'heavy', tag: 'Anvil pairs', need: 3, ai: 2, bare: 1, nobase: 1,
    brief: 'Six pairs of new Anvils must cross the cold pass before the Compact closes it. They do twelve kilometres an hour with the wind behind them. Get three pairs to the north-east gate. Take your time. You have no choice.',
    tip: 'Keep Tinker trucks behind the Anvils. The green ring marks the gate.', ban: NIGHTBAN,
    setup() { S.P[0].cash = 0; S.P[0].pw = { mend: 1, barrage: 1 }; squad(0, [...many('heavy', 6), 'support', 'support', 'flak', 'flak', 'scout', 'rocket', 'rocket', ...(S.diff < 1 ? ['tank', 'tank', 'tank'] : [])], 11, 71); S.vars.to = E(10, 73);
      for (const [x, y] of [[22, 60], [36, 60], [42, 46], [52, 36], [60, 22], [68, 16]]) outpost(1, [['turret', x, y], ['gen', x + 3, y - 3], ['rocket', x + 1, y + 2], ['rocket', x - 1, y + 2], ['tank', x + 2, y + 2], ...(S.diff ? [['tank', x - 2, y], ['rifle', x, y + 3]] : []), ...(S.diff > 1 ? [['rocket', x + 3, y + 3], ['rocket', x, y + 4]] : [])]); },
    waves: { every: 100, until: 9e9, from: [[70, 60]], to: null, mix: n => ['gunship', ...(n > 2 ? ['gunship'] : [])] },
    radio: [[3, 'holm', 'Do not rush them. You cannot rush them. I have tried.'], [70, 'vask', 'Union column, you are visible from orbit. Turn around. It should only take you an hour.'], [240, 'bo', 'Engines are warm, crews are singing. It is an awful song. Do not stop.']] },
  { id: 'k4', c: 1, n: 'House to house', map: 'oldtown', e: [2], sky: 'dusk', kind: 'hold', time: 540, ai: 2, bare: 1,
    brief: 'Nobody has lived in the old town for thirty years. Tonight everybody wants to. Fill the empty blocks with Stokers, keep Command standing, and hold for nine minutes until the heavy column arrives.',
    tip: 'Select infantry and tap an old block to go inside. Squads in a block are very hard to shift.', ban: ['super', 'market'],
    setup() { S.P[0].cash = 7500; S.vars.wave = 90; outpost(0, [['gen', 14, 74], ['barracks', 16, 70]]); squad(0, many('rifle', 6), 22, 60); },
    waves: { every: 44, until: 520, from: [[60, 20], [20, 14], [74, 60]], to: [10, 73], mix: n => ['rifle', 'rifle', 'rocket', ...many('rifle', n / 2 | 0), ...many('tank', n / 2 | 0), ...(n > 4 ? ['spec', 'support'] : []), ...(n > 7 ? ['heavy'] : [])] },
    radio: [[3, 'stahl', 'Nice town. Shame about all of it. Get inside, shut the doors, open the windows.'], [80, 'sabe', 'I was born on that street. I will try not to break it. I will try.'], [300, 'holm', 'Column is four minutes out and swearing at the map. Hold the doors!'], [500, 'stahl', 'Headlights! Ours! Big ugly beautiful headlights!']] },
  { id: 'm5', c: 1, n: 'Two fires', map: 'flats', e: [0, 2], sky: 'day', kind: 'raze', ai: 1,
    brief: 'The board of the Union has sacked its generals and picked you, which should worry everybody. The Compact holds the north-east and the Drift the north-west. Beat both before they meet in the middle.',
    tip: 'Break one quickly, then turn. Anvils are slow, so send repairs with them.', ban: ['super'],
    setup() { S.P[0].cash = 11000; S.P[2].cash = 1500 + 800 * S.diff; S.P[1].cash = 1800 + 900 * S.diff; S.vars.first = 420 - 80 * S.diff; S.vars.inc = .6; },
    goals: () => { const up = p => S.B.some(b => b.p === p && !BUILDS[b.k].civ && !guard(b.k)); return [['Destroy the Compact base', !up(1)], ['Destroy the Drift base', !up(2)]]; },
    radio: [[3, 'bo', 'Congratulations on the promotion. The last four are also in the photograph. That one, with the bandage.'], [60, 'vask', 'Drift, this is the Compact. I propose we dislike each other later.'], [70, 'sabe', 'Agreed. Later, then.'], [() => S.B.filter(b => b.p === 2).length < 3 || S.B.filter(b => b.p === 1).length < 3, 'holm', 'One down. Swing the guns. The other one is watching you do it.']] },
  { id: 'k6', c: 1, n: 'Break the mirror', map: 'icebed', e: [0], ec: 1, sky: 'day', kind: 'tags', tag: 'Zenith mirrors', ai: 1,
    brief: 'Doctor Rook has hung a mirror over the frozen bed. Every four minutes it writes a burning line across the map, and today it is spelling your name. Break it. Spread your buildings out until you do.',
    tip: 'The clock at the top shows the next shot. Bellows and Smelters are good at breaking glass.',
    setup() { S.P[0].cash = 11000; S.P[1].cash = 2500 + 1500 * S.diff; S.vars.first = 420 - 60 * S.diff; S.vars.inc = .3 + .06 * S.diff; S.vars.noSuper = 1; const [x, y] = E(10, 85); S.vars.tag = [outpost(1, [['super', x - 7, y + 7], ['turret', x - 10, y + 10], ['turret', x - 6, y + 13], ['aatower', x - 9, y + 13], ['gen', x + 4, y + 4], ['gen', x + 4, y + 7], ['gen', x - 5, y - 4], ['heavy', x - 10, y + 12]])[0].id]; S.P[1].pw.super = 300 * TPS; },
    radio: [[3, 'rook', 'Do forgive the brightness. It is only the sun. I have merely asked it to concentrate.'], [240, 'bo', 'One minute to the flash! If it glows, leave!'], [310, 'stahl', 'I will say it. That was beautiful. Now I want to throw a brick at it.'], [() => get(S.vars.tag[0]) && get(S.vars.tag[0]).hp < 900, 'rook', 'Please mind the glass. Please. PLEASE.']] },
  { id: 'm6', c: 1, n: 'The last meridian', map: 'causeway', e: [0], ec: 0, sky: 'dusk', kind: 'raze', ai: 1,
    brief: 'Marshal Vask has dug in beyond the causeway with everything that still flies. Cross the brine, take the far shore and end the war. The foundries are listening on the radio.',
    tip: 'Bellows outrange turrets. Save a barrage for the gate, and bring Clinkers.',
    setup() { S.P[0].cash = 11000; S.P[1].cash = 500 + 1000 * S.diff; S.P[1].xp = 1500; S.P[1].stars = 1; S.vars.first = 440 - 70 * S.diff; S.vars.inc = .45 + .04 * S.diff;
      outpost(1, [['gen', 55, 5], ['gen', 52, 7], ['gen', 66, 12], ['depot', 56, 13], ['factory', 61, 14], ['turret', 57, 18], ['turret', 60, 19], ['aatower', 64, 19], ['turret', 53, 15], ['turret', 52, 11], ['tank', 56, 20], ['tank', 60, 21], ['flak', 58, 20], ['heavy', 54, 17]]); addU(1, 'hauler', 55, 12); addU(1, 'hauler', 56, 12); },
    radio: [[3, 'vask', 'You have come a long way to drown, Forewoman.'], [12, 'holm', 'I cannot swim, Marshal. So I brought a road. It is made of tanks.'], [() => S.kills > 50, 'bo', 'Every foundry has stopped to listen. Eleven thousand people are holding one breath.'], [() => S.B.filter(b => b.p === 1).length < 6, 'vask', 'Ground every wing. It is done. Look after the water. You owe it that.']] },

  // ---------------- The Drift
  { id: 'd1', c: 2, n: 'Sticky fingers', map: 'glass', e: [1], sky: 'night', kind: 'cap', tag: 'Depots taken', need: 2, nobase: 1, ai: 2, bare: 1,
    brief: 'The Union has three fat depots at the edge of the glass field and one tired guard on each. You have two crews of Talkers and a caravan. Walk in, change the locks, and leave with two of them.',
    tip: 'Talkers are hidden until something gets close. Tap a depot to capture it. Scouts can see you, so deal with those first.', ban: NIGHTBAN,
    setup() { S.P[0].cash = 0; S.P[0].pw = { cloak: 1, sweep: 1 }; squad(0, ['eng', 'eng', 'eng', 'eng', 'rifle', 'rifle', 'rifle', 'rocket', 'rocket', 'spec', 'tank', 'tank', 'support', 'apc', ...(S.diff < 2 ? ['support', 'tank'] : []), ...(S.diff < 1 ? ['tank', 'eng'] : [])], 11, 72);
      S.vars.first = 1; S.vars.cap = [[34, 60], [30, 28], [60, 34]].map(([x, y]) => outpost(1, [['depot', x, y], ['rifle', x - 1, y + 4], ['rifle', x + 3, y + 4], ['rocket', x + 4, y + 1], ...(S.diff ? [['scout', x - 2, y + 2]] : []), ...(S.diff > 1 ? [['turret', x + 1, y + 5], ['gen', x + 4, y - 3]] : [])])[0].id); outpost(1, [['tank', 44, 46], ['rifle', 45, 48], ['rifle', 24, 48]]); },
    radio: [[3, 'sabe', 'A lock is only a question. Ask it nicely.'], [40, 'nuri', 'Can we take the crane too? I have always wanted a crane.'], [() => S.vars.cap.some(i => get(i)?.p === 0), 'bo', 'Why is depot two flying a purple flag? WHY IS IT FLYING A PURPLE FLAG?']] },
  { id: 'm3', c: 2, n: 'Dry throat', map: 'canyon', e: [1], sky: 'dusk', kind: 'tags', tag: 'Depots', time: 900, timer: 'Convoy arrives in', ai: 1,
    brief: 'The Union army runs on three depots strung through the red canyon. No depots, no fuel. No fuel, no army. Break all three before their convoy arrives and let the front go thirsty.',
    tip: 'Skinks see far. Hit the depots you can reach and ignore the rest.', ban: ['lab', 'super', 'market'],
    setup() { S.P[0].cash = 6000; S.P[1].cash = 1500 + 700 * S.diff; S.vars.first = 340 - 50 * S.diff; S.vars.inc = .42; outpost(1, [['depot', 33, 38], ['turret', 31, 41], ['rifle', 34, 43], ['rifle', 36, 42], ['depot', 56, 40], ['turret', 54, 43], ['tank', 57, 45], ['depot', 24, 10], ['turret', 23, 14], ['rocket', 25, 15], ['rifle', 27, 15], ['turret', 36, 42], ['gen', 38, 36], ['tank', 35, 44], ['rocket', 32, 43], ['turret', 27, 14], ['tank', 24, 17], ['rocket', 58, 44], ...(S.diff ? [['tank', 55, 46]] : []), ...(S.diff > 1 ? [['turret', 30, 38], ['heavy', 34, 45]] : [])]); S.vars.tag = S.B.filter(b => b.p === 1 && b.k === 'depot').map(b => b.id); },
    radio: [[3, 'sabe', 'An army is a mouth. Do not fight the teeth. Take away the soup.'], [() => live(S.vars.tag) < 3, 'nuri', 'Depot down! You could fry an egg on it! I am frying an egg on it!'], [600, 'holm', 'Convoy is five minutes out. Somebody guard the soup!']] },
  { id: 'm4', c: 2, n: 'Quiet hands', map: 'canyon', e: [0], sky: 'night', kind: 'tags', tag: 'Laboratory', nobase: 1, ai: 2, bare: 1,
    brief: 'No base and no backup. Take a small raiding party through the Compact lines at night and level Doctor Rook\'s laboratory before he finishes whatever is humming in it.',
    tip: 'Use Move to slip past a fight and Advance to pick one. You start with field repair.', ban: NIGHTBAN,
    setup() { S.P[0].cash = 0; S.P[0].pw = { mend: 1, sweep: 1 };
      squad(0, ['rifle', 'rifle', 'rifle', 'rocket', 'rocket', 'rocket', 'spec', 'spec', 'scout', 'tank', 'tank', 'tank', 'tank', 'support', 'hornet', 'hornet', ...(S.diff < 2 ? ['tank', 'tank', 'hornet', 'support', 'rocket'] : ['hornet', 'tank']), ...(S.diff < 1 ? ['tank', 'tank', 'rocket'] : [])], 11, 61);
      S.vars.tag = [outpost(1, [['lab', 58, 10]])[0].id];
      if (S.diff) outpost(1, [['tank', 53, 17], ['rifle', 52, 16], ['rocket', 37, 37]]); if (S.diff > 1) outpost(1, [['heavy', 60, 12], ['tank', 43, 34], ['flak', 28, 49]]);
      outpost(1, [['gen', 62, 8], ['gen', 55, 7], ['barracks', 62, 14], ['turret', 55, 13], ['turret', 60, 16], ['rifle', 57, 15], ['rifle', 59, 14], ['tank', 56, 16], ['rifle', 24, 50], ['rifle', 25, 49], ['scout', 36, 44], ['rifle', 38, 38], ['rocket', 39, 38], ['tank', 44, 32], ['rifle', 45, 33], ['flak', 50, 26], ['rifle', 51, 25], ['tank', 51, 28], ['rocket', 49, 24], ['tank', 38, 40], ['rocket', 45, 31], ['turret', 57, 17], ['rocket', 58, 18], ['tank', 61, 18], ['heavy', 59, 13], ['rifle', 26, 48], ['rocket', 27, 47], ['tank', 27, 50], ['rocket', 10, 28], ['rifle', 11, 27]]); },
    radio: [[3, 'sabe', 'Lights off. Mouths shut. If you must sneeze, sneeze like the wind.'], [90, 'rook', 'Night staff, has someone left a door open? I feel a draught.'], [() => S.U.some(u => u.p === 0 && u.y < 26 && u.x > 44), 'nuri', 'I can see it. It really is humming. I do not like the tune.']] },
  { id: 'd4', c: 2, n: 'Everybody out', map: 'spires', e: [1], sky: 'dawn', kind: 'escort', need: 4, ai: 2, bare: 1, nobase: 1,
    brief: 'The Union has fenced six of our family wagons in at the far end of the spires and calls it a census. Go up there, open the gate, and bring at least four wagons all the way home.',
    tip: 'The wagons wait in the north-east. Clear the road first, then bring them back to the green ring at your start.', ban: NIGHTBAN,
    setup() { S.P[0].cash = 0; S.P[0].pw = { mend: 1, cloak: 1, sweep: 1 }; squad(0, ['tank', 'tank', 'tank', 'tank', 'heavy', 'heavy', 'support', 'support', 'rocket', 'rocket', 'rifle', 'rifle', 'scout', 'flak', ...(S.diff < 2 ? ['heavy', 'tank'] : []), ...(S.diff < 1 ? ['tank', 'heavy'] : [])], 11, 77); S.vars.to = [10, 79]; const [x, y] = E(10, 79); S.vars.esc = squad(0, many('truck', 6), x, y).map(u => u.id);
      for (const [a, b] of [[28, 64], [40, 52], [50, 44], [62, 30], [72, 20]]) outpost(1, [['rifle', a, b], ['rifle', a + 1, b + 1], ['rocket', a - 1, b + 1], ['tank', a + 2, b], ...(S.diff ? [['turret', a, b + 3], ['gen', a + 3, b - 3]] : []), ...(S.diff > 1 ? [['tank', a - 2, b]] : [])]); },
    radio: [[3, 'sabe', 'There are children in those wagons. So today we are not clever. Today we are quick.'], [() => S.U.some(u => u.p === 0 && UNITS[u.k].role === 'tank' && u.x > 66 && u.y < 26), 'nuri', 'Gate is open! Everybody in, seatbelts on, somebody hold the goat!'], [() => S.vars.home, 'sabe', 'One home. I counted. I will count until I am finished.']] },
  { id: 'd5', c: 2, n: 'Burn the ledger', map: 'terraces', e: [1], ec: 4, sky: 'day', kind: 'tags', tag: 'Exchanges', ai: 1,
    brief: 'Quartermaster Bo keeps four exchanges on the terraces, and in them a list of everything the Drift has ever borrowed. It is a long list. It is a flammable list.',
    tip: 'Sappers gut buildings and stay hidden on the way in. A Caravan carries six squads quietly.', ban: ['super'],
    setup() { S.P[0].cash = 8500; S.P[1].cash = 1000 + 900 * S.diff; S.vars.first = 410 - 70 * S.diff; S.vars.inc = .33; const [x, y] = E(10, 79); S.vars.tag = [[44, 40], [62, 44], [40, 14], [x - 5, y + 8]].map(([a, b]) => outpost(1, [['market', a, b], ['gen', a + 3, b - 2], ['turret', a - 1, b + 3], ['rifle', a + 2, b + 3], ['rifle', a + 3, b + 3], ['rocket', a - 2, b + 1]])[0].id); },
    radio: [[3, 'quill', 'I want it understood that I am a banker, and what we are about to do is audit them.'], [() => live(S.vars.tag) < 4, 'bo', 'That was volumes one to nine! ONE TO NINE!'], [() => live(S.vars.tag) < 2, 'quill', 'One branch still open. I should like to close my account.']] },
  { id: 'd6', c: 2, n: 'Storm season', map: 'crossing', e: [0], ec: 2, sky: 'dusk', kind: 'raze', ai: 1,
    brief: 'Captain Dray has watched us for years and written all of it down. Tonight the weather is on our side. Raise a salt storm, drop it on her watchtowers and drive in behind it while they are coughing.',
    tip: 'A superweapon needs a laboratory, 4,200 lithium and plenty of power.',
    setup() { S.P[0].cash = 12000; S.P[1].cash = 1000 + 1000 * S.diff; S.vars.first = 360 - 60 * S.diff; S.vars.inc = .5 + .05 * S.diff; S.vars.noSuper = 1; const [x, y] = E(10, 79); outpost(1, [['turret', x - 8, y + 9], ['turret', x - 5, y + 12], ['aatower', x - 9, y + 6], ['gen', x + 4, y + 5], ['spec', x - 9, y + 11], ['spec', x - 6, y + 13], ['tank', x - 10, y + 9]]); },
    radio: [[3, 'sabe', 'My grandmother could smell a storm two days out. I had to buy a machine.'], [50, 'nuri', 'She has a file on me! It has a photo! It is a GOOD photo!'], [() => cnt(0, 'super'), 'sabe', 'Listen. Hear the salt lift? Now we wait for it to choose. Then we choose for it.'], [() => S.B.filter(b => b.p === 1).length < 6, 'sabe', 'She sees nothing now. How restful for her.']] },
  { id: 'd7', c: 2, n: 'No fixed address', map: 'capital', e: [1, 0], sky: 'dusk', kind: 'raze', ai: 1,
    brief: 'The Compact and the Union have signed a treaty in the old capital. It divides the whole salt in two, with a very straight line and no mention of us. Crash the party. Burn the map.',
    tip: 'Two bases, two armies. Raid haulers early, and never sit still.',
    setup() { S.P[0].cash = 14000; S.P[0].stars = 2; S.P[0].xp = 4000; S.P[1].cash = 1500 + 1200 * S.diff; S.P[2].cash = 1500 + 1000 * S.diff; S.vars.first = 420 - 80 * S.diff; S.vars.inc = .65; S.vars.noSuper = 1; },
    goals: () => { const up = p => S.B.some(b => b.p === p && !BUILDS[b.k].civ && !guard(b.k)); return [['Destroy the Union base', !up(1)], ['Destroy the Compact base', !up(2)]]; },
    radio: [[3, 'vask', 'The line is drawn. It is fair, it is final, and it is in ink.'], [9, 'sabe', 'Marshal. I have driven over that line four times this morning.'], [() => S.B.filter(b => b.p === 1).length < 3 || S.B.filter(b => b.p === 2).length < 3, 'nuri', 'That is half a treaty! You cannot have half a treaty!'], [() => S.B.filter(b => b.p > 0 && !S.P[b.p].nt).length < 5, 'sabe', 'Put your tents down, everyone. Then pick them up again. We are home.']] },
];
for (const m of MISSIONS) { m.f = m.c; const k = KIND[m.kind]; m.goals0 = m.goals || (() => k.goals(m)); m.goals = m.goals0; m.check = () => k.check(m); }

function chatter(M) { // radio lines, scripted events and attack waves
  const V = S.vars; V.rd = V.rd || {};
  if (S.t < 30) return;
  (M.radio || []).forEach(([w, who, t], i) => { if (!V.rd[i] && (typeof w === 'number' ? secs() >= w : w())) { V.rd[i] = 1; EV.push({ e: 'radio', who, t }); } });
  (M.on || []).forEach(([w, go], i) => { if (!V.rd['o' + i] && w()) { V.rd['o' + i] = 1; go(); } });
  const W = M.waves; if (!W) return; V.wave ??= W.every; V.n ??= 0;
  if (secs() >= V.wave && secs() < W.until) { const n = ++V.n, from = W.from[n % W.from.length], M0 = W.mix(n), k = [.75, 1.1, 1.6][S.diff], L = squad(1, Array.from({ length: Math.min(26, Math.ceil(M0.length * k)) }, (_, i) => M0[(M0.length - 1 - i % M0.length)]), ...from);
    let to = W.to; if (!to) { const t = (V.esc || []).map(get).find(Boolean) || S.B.find(b => b.p === 0) || S.U.find(u => u.p === 0); to = t ? [cx(t), cy(t)] : [N / 2, N / 2]; } order(L, 'am', ...to); V.wave = secs() + W.every; EV.push({ e: 'wave', p: 1 }); }
}
function startMission(m, diff, seed) {
  newBattle({ map: m.map, vary: ['k4', 't7', 'd7'].includes(m.id) ? 1 : 0, seed: 40 + MISSIONS.indexOf(m) * 13, diff, mission: m.id, players: [{ f: m.f, base: m.nobase ? 0 : 1 }, ...m.e.map((f, i) => ({ f, c: i ? -1 : m.ec ?? -1, ai: m.ai, team: 1, base: m.bare ? 0 : 1 })), ...(m.extra || [])] });
  if (m.ban) S.vars.ban = m.ban; if (m.nobase || m.kind === 'escort' || m.kind === 'reach') S.vars.noChores = 1;
  m.setup(); if (+m.id.slice(1) >= 4) { let i = 0; for (const b of S.B) if (b.p && b.k === 'turret' && !S.P[b.p].nt && ++i % 3 === 0) { b.k = ['mirror', 'vent', 'nest'][S.P[b.p].f]; b.hp = def(b).hp; b.sn = 0; } } // later missions meet each side's own defences
  stirMission(seed || 1 + (Math.random() * 99999 | 0)); power(); sight();
}
