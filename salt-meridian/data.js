// Salt Meridian: rules data. Costs in lithium, times in seconds, distances in map cells.
let N = 72; const TPS = 20;

const FACTIONS = [
  { id: 'tern', name: 'Tern Compact', color: 0x3d7fd8, css: '#4f8fe0', line: 'Hover armour, beams and the best air force on the salt.', mod: { sight: 1.2, cost: .93, hp: 1.06 }, unique: 'lancer' },
  { id: 'kiln', name: 'Kiln Union', color: 0xd42a14, css: '#e0341c', line: 'Thick plate, fire and big guns. Slow, and hard to stop.', mod: { vehHp: 1.15, vehSpd: .94 }, unique: 'anvil' },
  { id: 'drift', name: 'The Drift', color: 0x8a44d0, css: '#9a5ae0', line: 'Stealth, speed and rockets. Never where you left them.', mod: { spd: 1.13, cost: .94, hp: .93 }, unique: 'hornet' },
];

// Shared shape of each battlefield role. Every side builds its own units on top.
const ROLES = {
  rifle:   { cost: 120, t: 4, hp: 75, spd: 1.7, r: 4.6, dmg: 7, cd: .5, w: 'mg', c: 'inf', from: 'barracks' },
  rocket:  { cost: 200, t: 6, hp: 65, spd: 1.5, r: 6.2, dmg: 32, cd: 2, w: 'at', c: 'inf', from: 'barracks' },
  eng:     { cost: 450, t: 9, hp: 60, spd: 1.6, r: 0, dmg: 0, cd: 1, w: 'none', c: 'inf', from: 'barracks', capt: 1 },
  spec:    { cost: 380, t: 8, hp: 70, spd: 1.6, r: 5, dmg: 20, cd: 1, w: 'mg', c: 'inf', from: 'barracks' },
  scout:   { cost: 320, t: 6, hp: 160, spd: 3.6, r: 5.2, dmg: 9, cd: .3, w: 'mg', c: 'veh', from: 'factory', sight: 10, det: 7 },
  apc:     { cost: 520, t: 9, hp: 320, spd: 2.7, r: 5, dmg: 8, cd: .4, w: 'mg', c: 'veh', from: 'factory', cap: 5 },
  tank:    { cost: 650, t: 11, hp: 380, spd: 2.2, r: 5.6, dmg: 44, cd: 1.8, w: 'gun', c: 'veh', from: 'factory' },
  flak:    { cost: 520, t: 9, hp: 230, spd: 2.6, r: 7.4, dmg: 13, cd: .33, w: 'flak', c: 'veh', from: 'factory' },
  support: { cost: 480, t: 9, hp: 220, spd: 2.4, r: 0, dmg: 0, cd: 1, w: 'none', c: 'veh', from: 'factory', heal: 1 },
  howitzer:{ cost: 950, t: 15, hp: 170, spd: 1.6, r: 11.5, min: 3, dmg: 78, cd: 4, w: 'art', splash: 1.7, c: 'veh', from: 'factory', lab: 1 },
  heavy:   { cost: 1400, t: 20, hp: 450, spd: 2, r: 6.5, dmg: 95, cd: 2.4, w: 'gun', c: 'veh', from: 'factory', lab: 1 },
  gunship: { cost: 1050, t: 15, hp: 250, spd: 3.9, r: 5.8, dmg: 30, cd: 1, w: 'at', c: 'air', from: 'pad' },
  bomber:  { cost: 1500, t: 20, hp: 300, spd: 3.6, r: 1.6, dmg: 170, cd: 4.5, w: 'bomb', splash: 2, c: 'air', from: 'pad', lab: 1 },
  lift:    { cost: 700, t: 11, hp: 320, spd: 3.8, r: 0, dmg: 0, cd: 1, w: 'none', c: 'air', from: 'pad', cap: 8 },
};
const UNITS = {}; const ROLE = [{}, {}, {}];
const unit = (k, f, role, n, d, o, say) => { UNITS[k] = { ...ROLES[role], ...o, role, only: f, n, d, say }; ROLE[f][role] = k; };
// --- Tern Compact
unit('warden', 0, 'rifle', 'Wardens', 'Steady rifle squad', {}, ['Wardens. Watch is ours.', 'Copy, walking.', 'Clear lanes, short bursts.']);
unit('skylance', 0, 'rocket', 'Skylance team', 'Guided shots at armour and aircraft', { r: 6.8 }, ['Lance team, tone is good.', 'Give us something with an engine.', 'Tracking.']);
unit('surveyor', 0, 'eng', 'Surveyors', 'Capture wells, masts and enemy buildings', {}, ['Survey crew. We brought the paperwork.', 'We will have it signed over.', 'Mind the glass.']);
unit('marksman', 0, 'spec', 'Marksman', 'Hidden while still. Drops infantry from afar', { r: 9.5, dmg: 45, cd: 2.4, w: 'snipe', sta: 1, sight: 10.5 }, ['Breathing.', 'I see them. They do not see me.', 'One each.']);
unit('plover', 0, 'scout', 'Plover', 'Quick eyes that spot hidden units', {}, ['Plover, wheels light.', 'Eyes out front.', 'Already gone.']);
unit('eider', 0, 'apc', 'Eider carrier', 'Hover carrier for five squads, crosses brine', { hov: 1, spd: 2.9, hp: 300 }, ['Eider, ramp is down.', 'Room for five.', 'Skirts up, over the water.']);
unit('heron', 0, 'tank', 'Heron', 'Hover tank that crosses brine', { hov: 1, hp: 365, spd: 2.6, cost: 670 }, ['Heron, floating.', 'Water is just flat ground.', 'Gliding in.']);
unit('gannet', 0, 'flak', 'Gannet', 'Long-reach air defence', { r: 8.4 }, ['Gannet, sky is mine.', 'Barrels warm.', 'Nothing flies.']);
unit('teal', 0, 'support', 'Repair skiff', 'Mends vehicles nearby', { hov: 1 }, ['Skiff here. Who broke what?', 'Patch and go.', 'Hold still.']);
unit('longline', 0, 'howitzer', 'Longline', 'Precise rocket artillery', { r: 12.5, dmg: 70, splash: 1.3 }, ['Longline. Grid, please.', 'Solution set.', 'It will land where I said.']);
unit('lancer', 0, 'heavy', 'Beam lancer', 'Long beam that burns armour', { cost: 1350, hp: 430, spd: 2.1, r: 7.6, dmg: 105, cd: 2.8, w: 'beam' }, ['Lancer, capacitors full.', 'Look away from the light.', 'Cutting.']);
unit('kestrel', 0, 'gunship', 'Kestrel', 'Fast, sharp gunship', { cost: 900, hp: 270 }, ['Kestrel on station.', 'Rolling in.', 'Good air today.']);
unit('albatross', 0, 'bomber', 'Albatross', 'Heavy bomber for buildings', { hp: 340 }, ['Albatross, bay is heavy.', 'Flying straight and level.', 'Doors open.']);
unit('pelican', 0, 'lift', 'Pelican lift', 'Flies eight squads anywhere', {}, ['Pelican, seats up, belts on.', 'Dust in thirty.', 'Mind the rotor.']);
// --- Kiln Union
unit('stoker', 1, 'rifle', 'Stokers', 'Cheap, stubborn riflemen', { cost: 95, hp: 85, spd: 1.5 }, ['Shift is on.', 'We walk. We win.', 'Boots down, heads down.']);
unit('breaker', 1, 'rocket', 'Breakers', 'Shoulder guns that crack plate', { dmg: 40, r: 5.6, cd: 2.4 }, ['Breakers. Point at the wall.', 'It will come apart.', 'Loading the big one.']);
unit('foreman', 1, 'eng', 'Foremen', 'Capture wells, masts and enemy buildings', { hp: 90 }, ['Foreman. Who is in charge here? Me.', 'New management.', 'Bring a clipboard.']);
unit('furnace', 1, 'spec', 'Furnace crew', 'Flames that empty bunkers and trenches', { r: 2.8, dmg: 11, cd: .25, w: 'fire', hp: 130, cost: 420 }, ['Pilot light is lit.', 'Warm work.', 'Stand back. Further.']);
unit('cinder', 1, 'scout', 'Cinder car', 'Armoured scout that spots hidden units', { hp: 210, spd: 3.1 }, ['Cinder car, coal is hot.', 'Going for a look.', 'Seen worse roads.']);
unit('kettle', 1, 'apc', 'Kettle', 'Squads inside can shoot out', { hp: 460, spd: 2.2, fin: 1, cost: 620 }, ['Kettle is boiling.', 'Everyone in. Elbows in.', 'Windows open, guns out.']);
unit('hammer', 1, 'tank', 'Hammer', 'Slab-sided battle tank', { hp: 430, dmg: 50, cd: 2, spd: 2 }, ['Hammer, standing by.', 'Forward. It is the only gear.', 'Everything is a nail.']);
unit('clinker', 1, 'flak', 'Clinker', 'Quad guns on tracks', { hp: 290, spd: 2.2 }, ['Clinker. Loud and proud.', 'Fill the sky.', 'Four barrels, no waiting.']);
unit('tinker', 1, 'support', 'Tinker truck', 'Mends vehicles nearby', { hp: 280 }, ['Tinker truck, mind the welds.', 'It is not broken, it is resting.', 'Pass the big spanner.']);
unit('bellows', 1, 'howitzer', 'Bellows', 'Crushing siege howitzer', { dmg: 100, cd: 4.6, splash: 2.1 }, ['Bellows, tube is clean.', 'Cover your ears.', 'Weather report: iron.']);
unit('anvil', 1, 'heavy', 'Anvil', 'Twin-gun siege tank', { cost: 1650, t: 23, hp: 900, spd: 1.5, r: 6.2, dmg: 95, cd: 2, splash: .9 }, ['Anvil is moving. Eventually.', 'They can hear us coming. Good.', 'Both barrels.']);
unit('magpie', 1, 'gunship', 'Magpie', 'Tough, simple gunship', { hp: 320, spd: 3.2, cost: 1100 }, ['Magpie. She rattles, she flies.', 'Do not ask about the bolts.', 'Coming round.']);
unit('smelter', 1, 'bomber', 'Smelter', 'Drops fire over a wide patch', { dmg: 150, splash: 2.8, hp: 380, spd: 3 }, ['Smelter, belly full of fire.', 'Low and slow.', 'Lights out down there.']);
unit('crane', 1, 'lift', 'Crane lift', 'Flies eight squads anywhere', { hp: 420, spd: 3.2 }, ['Crane lift, freight aboard.', 'No refunds.', 'Setting down hard.']);
// --- The Drift
unit('walker', 2, 'rifle', 'Walkers', 'Quick, cheap rifles', { hp: 70, spd: 1.9 }, ['Walking.', 'The salt knows us.', 'Tread where I tread.']);
unit('needler', 2, 'rocket', 'Needlers', 'Light rockets, fast reload', { dmg: 24, cd: 1.4 }, ['Needle threaded.', 'In and out.', 'Find the soft part.']);
unit('talker', 2, 'eng', 'Talkers', 'Capture wells, masts and enemy buildings. Hidden', { st: 1, cost: 500 }, ['Let me talk to them.', 'Everybody has a price.', 'Smile. Hands where they can see.']);
unit('sapper', 2, 'spec', 'Sappers', 'Hidden charges that gut buildings', { st: 1, r: 1.7, dmg: 210, cd: 5, w: 'sap', hp: 80, cost: 450 }, ['Nobody saw us.', 'Quiet hands.', 'Fuse is short. So is the plan.']);
unit('skink', 2, 'scout', 'Skink', 'The fastest thing on wheels, spots hidden units', { spd: 4.1, hp: 130 }, ['Skink! Hang on!', 'Dust is the disguise.', 'Try to keep up.']);
unit('caravan', 2, 'apc', 'Caravan', 'Hidden carrier for six squads', { st: 1, cap: 6, r: 0, dmg: 0, w: 'none', hp: 280 }, ['Just a caravan. Nothing to see.', 'Six in the back, all family.', 'Rolling quiet.']);
unit('jackal', 2, 'tank', 'Jackal', 'Light tank that hits and runs', { hp: 310, spd: 2.7, cost: 560, dmg: 40, cd: 1.6 }, ['Jackal, teeth out.', 'Bite and gone.', 'Circle them.']);
unit('dustdevil', 2, 'flak', 'Dust devil', 'Fast gun truck', { spd: 3.1, hp: 200 }, ['Devil is spinning.', 'Shake the sky.', 'Look up. Now duck.']);
unit('mirage', 2, 'support', 'Mirage', 'Hidden tank hunter', { heal: 0, st: 1, cost: 850, t: 13, hp: 260, spd: 2.7, r: 6.4, dmg: 58, cd: 2.4, w: 'at' }, ['You did not see me.', 'Heat haze, that is all.', 'Behind them already.']);
unit('longthrow', 2, 'howitzer', 'Long throw', 'Quick artillery that relocates', { spd: 2.2, dmg: 62, cd: 3.2, r: 10.8 }, ['Long throw. Pick a horizon.', 'Shoot, then move.', 'Gone before it lands.']);
unit('hornet', 2, 'heavy', 'Hornet rack', 'Six-rocket salvo', { cost: 1250, t: 17, hp: 280, spd: 2.8, r: 9, dmg: 22, cd: 3.5, salvo: 6, w: 'at', splash: .8 }, ['Hornets are restless.', 'Kick the nest.', 'All six.']);
unit('wasp', 2, 'gunship', 'Wasp', 'Light, cheap gunship', { cost: 800, hp: 190, spd: 4.4, dmg: 24, cd: .9 }, ['Wasp, buzzing.', 'Sting and swing.', 'Too low? No such thing.']);
unit('nightjar', 2, 'bomber', 'Nightjar', 'Hidden raider bomber', { st: 1, dmg: 130, hp: 220, cost: 1550 }, ['Nightjar. Lights off.', 'They will hear it after.', 'Quiet wings.']);
unit('swift', 2, 'lift', 'Swift lift', 'Fast flight for eight squads', { spd: 4.8, hp: 260 }, ['Swift lift, feet inside.', 'Wheels never touch.', 'Jump when I say.']);
UNITS.hauler = { n: 'Hauler', cost: 420, t: 8, hp: 320, spd: 2.2, r: 0, dmg: 0, cd: 1, w: 'none', c: 'veh', from: 'depot', role: 'hauler', d: 'Brings lithium home', say: ['Tank is empty. Pointing at a bed.', 'Salt in, salt out.', 'Is somebody shooting? Is that shooting?'] };
// The four that nobody ordered. You meet them in the war. Beat one and you may field it
const BOSS = { eye: 'k6', nine: 't7', ferry: 'm5', bell: 'd7' };
const boss = (k, n, d, o, say) => { UNITS[k] = { cost: 5200, t: 55, c: 'veh', from: 'factory', lab: 1, boss: 1, hov: 1, role: 'boss', sight: 10, det: 6, n, d, say, ...o }; };
boss('eye', 'The Eye', 'Walks on three legs. Burns a line through whatever it looks at', { hp: 4600, spd: 1.2, r: 9.5, dmg: 190, cd: 3, w: 'beam', splash: .8 }, ['It has turned round.', 'It is looking.', 'Do not stand in front of it.']);
boss('nine', 'Number Nine', 'A furnace that got up. Slow, and very hard to put out', { hp: 7200, spd: .85, r: 6.8, dmg: 120, cd: 1.8, w: 'gun', splash: 1.4 }, ['Nine is walking.', 'It is still lit.', 'Mind the door.']);
boss('ferry', 'The Late Ferry', 'A boat on legs. Ten rockets at a time', { hp: 4400, spd: 2, r: 9, dmg: 26, cd: 3.6, salvo: 10, w: 'at', splash: .9 }, ['Bell, twice.', 'Casting off.', 'All aboard, it says.']);
boss('bell', 'Low Water', 'It knocks every four seconds. Everything near the knock breaks', { hp: 8200, spd: 1, r: 8.5, dmg: 150, cd: 4, w: 'art', splash: 2.6, cost: 6500 }, ['...', '...', '...']);
UNITS.truck = { n: 'Relief truck', cost: 300, t: 9, hp: 420, spd: 2, r: 0, dmg: 0, cd: 1, w: 'none', c: 'veh', from: 'none', role: 'truck', only: -1, d: 'Keep it alive', say: ['Relief column. Please stay close.', 'We are not armoured, you know.', 'Following you.'] };

const BUILDS = {
  hq:      { n: 'Command', cost: 2200, t: 28, hp: 2600, s: 3, pw: 4, sight: 10, d: 'A new base. Take a squad to the spot first' },
  gen:     { n: 'Solar plant', cost: 400, t: 9, hp: 650, s: 2, pw: 6, d: '+6 power' },
  depot:   { n: 'Depot', cost: 900, t: 13, hp: 1100, s: 3, pw: -1, need: 'gen', d: 'Comes with a hauler' },
  barracks:{ n: 'Barracks', cost: 450, t: 9, hp: 850, s: 2, pw: -1, need: 'gen', d: 'Infantry, heals nearby' },
  turret:  { n: 'Turret', cost: 550, t: 9, hp: 1500, s: 1, pw: -1, need: 'barracks', guard: 1, r: 8.4, dmg: 50, cd: .9, w: 'tur', det: 6.5, d: 'Hits ground and air, needs power' },
  aatower: { n: 'Air tower', cost: 600, t: 9, hp: 1250, s: 1, pw: -1, need: 'barracks', guard: 1, old: 1, r: 10.4, dmg: 38, cd: .7, w: 'flak', det: 6, d: 'Clears the sky, needs power' },
  bunker:  { n: 'Bunker', cost: 750, t: 9, hp: 2900, s: 2, pw: 0, need: 'barracks', guard: 1, crew: ['rocket', 'rifle', 'rocket', 'rifle'], det: 4, d: 'Comes with four squads who shoot out from cover' },
  mirror:  { n: 'Mirror post', only: 0, cost: 900, t: 12, hp: 1300, s: 1, pw: -2, need: 'factory', guard: 1, r: 10.6, dmg: 150, cd: 2, w: 'beam', det: 5, d: 'Long beam that cuts armour, needs power' },
  vent:    { n: 'Furnace vent', only: 1, cost: 650, t: 10, hp: 2800, s: 1, pw: -1, need: 'factory', guard: 1, r: 6.4, area: 1.7, dmg: 17, cd: .25, w: 'fire', det: 4, d: 'Short, wide fire that stops a rush, needs power' },
  nest:    { n: 'Buried nest', only: 2, cost: 650, t: 10, hp: 1200, s: 1, pw: 0, need: 'factory', guard: 1, st: 1, r: 9.4, dmg: 46, salvo: 3, cd: 2.2, w: 'at', det: 5, d: 'Rockets nobody sees until they fire' },
  gunpit:  { n: 'Gun pit', cost: 1100, t: 15, hp: 1500, s: 2, pw: -2, need: 'factory', guard: 1, r: 14.5, min: 4, dmg: 150, splash: 2.2, cd: 3.2, w: 'art', d: 'Shells the ground from far away, needs power' },
  factory: { n: 'Factory', cost: 1100, t: 16, hp: 1400, s: 3, pw: -2, need: 'depot', d: 'Vehicles, repairs nearby' },
  pad:     { n: 'Airpad', cost: 1000, t: 14, hp: 900, s: 3, pw: -2, need: 'factory', d: 'Aircraft' },
  lab:     { n: 'Laboratory', cost: 1300, t: 18, hp: 900, s: 2, pw: -2, need: 'factory', d: 'Heavy units, upgrades' },
  market:  { n: 'Exchange', cost: 2200, t: 20, hp: 800, s: 2, pw: -2, need: 'lab', d: 'Earns 9 lithium a second, forever' },
  super:   { n: 'Superweapon', cost: 4200, t: 42, hp: 1900, s: 3, pw: -5, need: 'lab', d: 'Fires every 4 minutes. Everyone sees the clock' },
  // found on the map
  block:   { n: 'Old block', cost: 600, t: 1, hp: 1100, s: 2, pw: 0, civ: 1, cap: 6, d: 'Infantry can hold it and shoot out' },
  well:    { n: 'Brine well', cost: 900, t: 1, hp: 900, s: 2, pw: 0, civ: 1, own: 1, d: 'Capture it for 5 lithium a second' },
  mast:    { n: 'Radio mast', cost: 700, t: 1, hp: 700, s: 1, pw: 0, civ: 1, own: 1, sight: 15, d: 'Capture it to see far around' },
  works:   { n: 'Repair yard', cost: 900, t: 1, hp: 1000, s: 2, pw: 0, civ: 1, own: 1, d: 'Capture it and all your vehicles slowly mend' },
  rig:     { n: 'Deep derrick', cost: 1500, t: 1, hp: 1400, s: 2, pw: 0, civ: 1, own: 1, d: 'Capture it for 14 lithium a second' },
  battery: { n: 'Fort gun', cost: 1500, t: 1, hp: 1600, s: 2, pw: 0, civ: 1, own: 1, r: 10.5, dmg: 46, cd: 1.3, w: 'tur', det: 5, sight: 11, d: 'Capture it and it fires on your enemies' },
  clinic:  { n: 'Clinic', cost: 700, t: 1, hp: 800, s: 2, pw: 0, civ: 1, own: 1, d: 'Capture it and all your infantry slowly heal' },
};
// One order raises a whole platoon. How many figures or machines each role shows, and how far apart they stand
const PLATOON = { rifle: 5, rocket: 5, eng: 2, spec: 3, scout: 4, apc: 3, tank: 4, flak: 3, support: 3, howitzer: 3, heavy: 2, gunship: 4, bomber: 3, lift: 2, hauler: 1, truck: 1, boss: 1 };
const FIGURES = { rifle: 3, rocket: 2, eng: 2, spec: 2, stoker: 4, sapper: 2, marksman: 1 }; // men in one infantry model
const headcount = k => { const u = UNITS[k], n = PLATOON[u.role] || 1; return u.c === 'inf' ? n * (FIGURES[k] || FIGURES[u.role] || 1) : n; };
const FOOT = { rifle: .8, rocket: .8, eng: .5, spec: .65, scout: .95, apc: .95, tank: 1, flak: .95, support: .95, howitzer: .95, heavy: .95, gunship: 1.1, bomber: 1.2, lift: 1, hauler: .5, truck: .5, boss: 1.7 };
const REACH = 17; // haulers only work beds this close to one of your Commands
const SUPER = [
  { n: 'Zenith mirror', d: 'Sunlight, focused. Draws a burning line across the target', lines: 'Zenith mirror' },
  { n: 'Deep hammer', d: 'Three shocks through the bedrock flatten a wide circle', lines: 'Deep hammer' },
  { n: 'Salt storm', d: 'A choking storm that grinds a base for 17 seconds', lines: 'Salt storm' },
];
const MATRIX = {
  mg:   { inf: 1, veh: .35, bld: .22, air: .6 },
  at:   { inf: .35, veh: 1.2, bld: .8, air: 1.1 },
  gun:  { inf: .55, veh: 1, bld: 1, air: 0 },
  flak: { inf: 1, veh: .4, bld: .25, air: 2.2 },
  art:  { inf: 1.1, veh: .8, bld: 1.7, air: 0 },
  beam: { inf: .8, veh: 1.3, bld: 1.1, air: 0 },
  tur:  { inf: 1, veh: 1, bld: .5, air: 1 },
  fire: { inf: 1.6, veh: .5, bld: 1.2, air: 0 },
  snipe:{ inf: 1.9, veh: .08, bld: .03, air: 0 },
  sap:  { inf: .3, veh: .8, bld: 2, air: 0 },
  bomb: { inf: 1, veh: .9, bld: 1.7, air: 0 },
  none: { inf: 0, veh: 0, bld: 0, air: 0 },
};
// dmg: weapon class multipliers. res: armour class damage taken. only: side
const UPGRADES = {
  pans:   { n: 'Deep beds', cost: 1000, t: 26, d: 'Haulers carry 25% more' },
  cells:  { n: 'Better cells', cost: 800, t: 20, d: 'Solar plants give 3 more power' },
  plate:  { n: 'Hard plate', cost: 1200, t: 28, d: 'Vehicles take 15% less', res: { veh: .85 } },
  kit:    { n: 'Field kit', cost: 900, t: 22, d: 'Infantry mend themselves', heal: 'inf' },
  tracer: { n: 'Tracers', cost: 900, t: 24, d: 'Rifles and flak hit 25% harder', dmg: { mg: 1.25, flak: 1.25 } },
  tables: { n: 'Range tables', cost: 1100, t: 26, d: 'All your defences hit 25% harder', gd: 1.25 },
  focus:  { n: 'Tight focus', only: 0, cost: 1500, t: 30, d: 'Beams hit 30% harder', dmg: { beam: 1.3 } },
  hush:   { n: 'Seeker heads', only: 0, cost: 1200, t: 26, d: 'Rockets hit 20% harder', dmg: { at: 1.2 } },
  skins:  { n: 'Light skins', only: 0, cost: 1300, t: 28, d: 'Aircraft take 25% less', res: { air: .75 } },
  shells: { n: 'Heavy shells', only: 1, cost: 1500, t: 30, d: 'Tank guns hit 20% harder', dmg: { gun: 1.2 } },
  oil:    { n: 'Sticky oil', only: 1, cost: 1100, t: 24, d: 'Fire burns 35% hotter', dmg: { fire: 1.35, bomb: 1.15 } },
  rebar:  { n: 'Rebar walls', only: 1, cost: 1200, t: 28, d: 'Buildings take 25% less', res: { bld: .75 } },
  barbs:  { n: 'Barbed tips', only: 2, cost: 1400, t: 28, d: 'Rockets hit 25% harder', dmg: { at: 1.25 } },
  fuses:  { n: 'Clean fuses', only: 2, cost: 1100, t: 24, d: 'Charges and shells hit 25% harder', dmg: { sap: 1.25, art: 1.25 } },
  lungs:  { n: 'Desert lungs', only: 2, cost: 1000, t: 22, d: 'Infantry take 20% less', res: { inf: .8 } },
};
const POWERS = {
  sweep:   { n: 'Sweep', star: 1, cd: 60, d: 'Reveal an area for 12 seconds, hidden units too', r: 9, ai: '' },
  strike:  { n: 'Air strike', star: 1, cd: 110, d: 'A line of bombs', r: 3, ai: 'hit' },
  mend:    { n: 'Field repair', star: 1, cd: 90, d: 'Mend everything of yours in a circle', r: 5, ai: 'mend' },
  drop:    { n: 'Squad drop', star: 2, cd: 150, d: 'Three rifles and two rockets land where you can see', r: 2, ai: '' },
  emp:     { n: 'Blackout', star: 2, cd: 160, d: 'Vehicles and turrets go dead for 9 seconds', r: 5, ai: 'hit' },
  carpet:  { n: 'Long carpet', star: 3, cd: 240, d: 'A wide lane of heavy bombs', r: 6, ai: 'hit' },
  levy:    { n: 'Levy', star: 1, cd: 150, d: 'Call in 900 lithium', r: 0, now: 1, ai: 'now' },
  barrage: { n: 'Barrage', star: 2, cd: 200, d: 'Heavy shells pound a wide area', r: 5, ai: 'hit' },
  drive:   { n: 'Double shift', star: 2, cd: 150, d: 'Units in a circle move and fire faster for 15 seconds', r: 5, ai: 'mend' },
  armour:  { n: 'Iron drop', star: 3, cd: 260, d: 'Three tanks land where you can see', r: 2.5, ai: '' },
  burn:    { n: 'Firewall', star: 3, cd: 210, d: 'Sets a wide patch alight for 10 seconds', r: 5, ai: 'hit' },
  cloak:   { n: 'Heat haze', star: 1, cd: 120, d: 'Your units in a circle vanish for 20 seconds', r: 5, ai: 'mend' },
  ambush:  { n: 'Ambush', star: 2, cd: 170, d: 'Six squads rise out of the ground anywhere explored', r: 2, ai: '' },
  super:   { n: 'Superweapon', star: 0, cd: 240, d: '', r: 6.5, ai: 'hit' },
};
const FPOW = [['sweep', 'strike', 'mend', 'drop', 'emp', 'carpet'], ['levy', 'strike', 'mend', 'barrage', 'drive', 'armour', 'burn'], ['sweep', 'cloak', 'levy', 'ambush', 'barrage', 'emp', 'drive']];
const STARS = [1500, 4000, 8000, 14000, 20000, 27000, 35000, 45000, 58000, 72000];
const DIFF = [
  { n: 'Easy', inc: .7, first: 270, size: 5, grow: 1, gap: 100, think: 34 },
  { n: 'Normal', inc: 1, first: 190, size: 7, grow: 2, gap: 75, think: 20 },
  { n: 'Hard', inc: 1.4, first: 130, size: 9, grow: 3, gap: 55, think: 12 },
];

// Skirmish and the long table have a full enemy base every time, so they scale more gently than the missions do.
const FREE = [
  { inc: .45, first: 340, size: 5, grow: 1, gap: 110, think: 50 },
  { inc: .72, first: 250, size: 7, grow: 2, gap: 85, think: 30 },
  { inc: 1.05, first: 165, size: 9, grow: 3, gap: 60, think: 16 },
];
// Commanders: a side played one person's way. rc = role cost, wd = weapon damage, pw = power they start with.
const COMMANDERS = [
  { f: 0, n: 'Ione Vask', t: 'Air marshal', d: 'Aircraft cost 25% less and take more punishment.', mod: { rc: { gunship: .75, bomber: .75, lift: .75 }, airHp: 1.2 }, pw: 'strike', map: 'causeway', q: ['You brought tanks. How grounded of you.', 'Look up. That shadow is mine.', 'Withdraw all wings. This sky is spoken for.'] },
  { f: 0, n: 'Caspar Rook', t: 'Beam engineer', d: 'Beams hit 25% harder, and lancers cost less.', mod: { rc: { heavy: .8 }, wd: { beam: 1.25 } }, pw: 'emp', map: 'canyon', q: ['I have done the arithmetic. You are the remainder.', 'Please hold still. The optics prefer it.', 'An error. Mine. How novel.'] },
  { f: 0, n: 'Linnea Dray', t: 'Watch captain', d: 'Infantry are 25% tougher, and see further.', mod: { infHp: 1.25, sight: 1.15, rc: { spec: .8 } }, pw: 'sweep', map: 'oldtown', q: ['We have been watching you since breakfast.', 'You blinked.', 'File closed. You earned that one.'] },
  { f: 1, n: 'Greta Holm', t: 'Forewoman of armour', d: 'Tanks cost 20% less and have thicker hides.', mod: { rc: { tank: .8, heavy: .85 }, vehHp: 1.12 }, pw: 'drive', map: 'flats', q: ['My night shift alone will flatten you.', 'That the best you can weld?', 'Down tools, everyone. We are beaten.'] },
  { f: 1, n: 'Bo Lindqvist', t: 'Quartermaster of guns', d: 'Artillery costs 20% less and hits harder.', mod: { rc: { howitzer: .8 }, wd: { art: 1.12 } }, pw: 'barrage', map: 'basin', q: ['Stand anywhere. I have a shell for anywhere.', 'Forecast: heavy, with a chance of you.', 'Out of shells. Out of ideas. Well played.'] },
  { f: 1, n: 'Mirek Stahl', t: 'Furnace master', d: 'Fire burns 20% hotter, furnace crews are cheap.', mod: { rc: { spec: .7, bomber: .85 }, wd: { fire: 1.2, bomb: 1.1 } }, pw: 'burn', map: 'glass', q: ['Cold out here. I can help with that.', 'Everything is fuel, friend.', 'The fire is out. Imagine that.'] },
  { f: 2, n: 'Sabe Orun', t: 'The old ghost', d: 'Hidden units cost 25% less.', mod: { rc: { spec: .75, support: .75, apc: .75, bomber: .8 } }, pw: 'cloak', map: 'spires', q: ['I walked through your camp last night. Nice boots.', 'Count your people. Count again.', 'You looked in the right place. Few do.'] },
  { f: 2, n: 'Nuri Tal', t: 'Rocket runner', d: 'Rockets hit 12% harder, and vehicles are quicker.', mod: { wd: { at: 1.12 }, vehSpd: 1.08 }, pw: 'barrage', map: 'crossing', q: ['Race you to your own front door!', 'Too slow, too slow, too slow!', 'Fine! You win. Best of three?'] },
  { f: 2, n: 'Zadie Quill', t: 'The banker', d: 'Everything costs 3% less. Starts 600 richer.', mod: { cost: .97 }, cash: 600, pw: 'levy', map: 'terraces', q: ['I already sold your base. Do tidy up before you go.', 'War is a ledger, and you are in the red.', 'Name your price. No? Then I am leaving.'] },
];

// Shapes are mirrored through the centre, so both corners play the same.
const MAPS = {
  flats:  { n: 'Open flats', d: 'Hard, level ground from edge to edge. Nowhere to hide, so the tanks decide it.', rocks: [[26,20,4,3],[34,33,3,5],[12,34,4,2],[50,12,3,4],[44,24,2,2]], pools: [[22,46,4,3]], fields: [[17,58],[6,48],[30,60],[24,30],[8,20]], start: [9,62], civ: [['well',28,42],['block',20,32]] },
  causeway:{ n: 'Causeway', d: 'A drowned plain with three roads across it. Whoever holds the middle island holds the war.', rocks: [[14,38,3,3],[45,8,3,3],[30,14,2,3]], pools: [[22,24,7,6],[33,40,6,5],[8,28,4,3]], fields: [[18,58],[5,50],[30,62],[14,14],[35,29]], start: [9,62], civ: [['well',24,34],['mast',36,46]] },
  canyon: { n: 'Red canyon', d: 'A wall of red rock, split by one winding gorge and two slots barely a truck wide.', rocks: [[20,44,8,2],[30,52,2,5],[8,36,5,2],[32,30,6,2],[14,22,3,5],[48,20,5,2]], pools: [[40,10,3,2]], fields: [[18,60],[5,50],[34,63],[22,34],[6,14]], start: [9,62], civ: [['clinic',25,38]] },
  oldtown:{ n: 'Old town', d: 'Streets, corners and empty flats. Infantry in the windows beat armour in the road.', size: 84, bio: 'ash', rocks: [[20,30,3,4],[52,14,4,2]], pools: [[14,46,3,2]], fields: [[20,70],[6,58],[36,74],[30,30],[10,24]], start: [10,73], civ: [['block',34,42],['block',38,42],['block',34,47],['block',38,50],['block',28,52],['block',24,40],['block',36,40],['block',36,44],['block',38,47],['block',40,50],['block',30,52],['block',28,54],['block',22,42],['block',24,46],['clinic',30,46],['mast',41,38]] },
  basin:  { n: 'Broken basin', d: 'A great crater with four ways in. The richest beds are on the floor, and the floor is thin.', size: 84, bio: 'dune', rocks: [[42,20,3,8],[24,48,7,2],[14,38,3,3],[60,34,3,2]], pools: [], fields: [[20,72],[6,58],[36,76],[30,34],[8,22],[42,42]], start: [10,73], civ: [['well',22,56],['well',34,54],['block',37,37]] },
  glass:  { n: 'Glass field', d: 'Something very hot landed here. The ground is glass around the crater, and it cracks under tracks.', size: 84, bio: 'ash', rocks: [[30,22,2,2],[24,34,2,3],[36,48,3,2],[16,46,2,2],[48,28,2,2],[56,12,3,2]], pools: [[38,34,4,3]], fields: [[20,71],[7,58],[37,75],[28,42],[10,26]], start: [10,73], civ: [['well',26,58],['clinic',18,36]] },
  spires: { n: 'The spires', d: 'A forest of stone needles. No straight lines, short sight, and ambushes everywhere.', size: 90, bio: 'dune', rocks: [[20,50,2,2],[26,42,2,3],[34,52,2,2],[40,40,3,2],[14,34,3,2],[30,28,2,2],[48,22,2,4],[60,16,2,2],[36,64,2,2],[24,20,3,2]], pools: [], fields: [[21,78],[7,64],[40,82],[32,36],[10,24]], start: [10,79], civ: [['mast',30,56],['block',22,34],['well',44,60]] },
  crossing:{ n: 'Three crossings', d: 'One river, three fords, and a building watching each. Hover armour does not care.', size: 90, bio: 'marsh', rocks: [[12,40,4,2],[50,12,2,4]], pools: [[16,26,6,4],[32,38,5,4],[24,52,3,5],[45,26,4,4]], fields: [[20,79],[6,64],[40,83],[14,48],[36,20]], start: [10,79], civ: [['block',41,44],['well',28,66],['clinic',44,58]] },
  terraces:{ n: 'Terraces', d: 'Old salt works cut in steps. The gaps never line up, so every push is a zigzag.', size: 90, bio: 'marsh', rocks: [[18,56,8,2],[34,44,9,2],[14,30,6,2],[48,18,8,2]], pools: [[30,24,5,3]], fields: [[21,79],[6,64],[40,82],[24,50],[10,20],[45,33]], start: [10,79], civ: [['well',38,62],['well',16,44],['block',44,50]] },
  pass:   { n: 'Cold pass', d: 'Two mountains and one gate between them, with a fort gun in it. Goat tracks run round the ends.', size: 84, bio: 'frost', rocks: [[24,52,9,3],[34,28,8,4],[10,34,4,3]], pools: [[50,8,4,2]], fields: [[20,72],[6,58],[38,76],[32,40],[12,18]], start: [10,73], civ: [['block',40,44],['mast',36,36],['well',48,60]] },
  icebed: { n: 'Frozen bed', d: 'A frozen lake. The short way is over the ice, and the ice remembers every tank.', size: 96, bio: 'frost', rocks: [[30,30,4,4],[20,50,3,3],[48,20,3,3],[40,58,3,2]], pools: [[34,46,6,3],[14,36,4,3]], fields: [[21,85],[7,70],[42,88],[30,62],[12,24],[48,48]], start: [10,85], civ: [['well',26,42],['clinic',46,66],['block',44,42]] },
  capital:{ n: 'The old capital', d: 'The ministries, behind their wall. Four gates, wide avenues and a derrick on the parade ground.', size: 96, bio: 'ash', rocks: [[60,16,4,2],[18,44,3,3]], pools: [[36,30,5,2]], fields: [[21,85],[7,70],[42,88],[24,56],[12,26],[48,48]], start: [10,85], civ: [['block',36,52],['block',40,52],['block',36,57],['block',40,57],['block',30,44],['block',34,40],['block',38,52],['block',36,54],['block',40,54],['block',38,58],['block',32,44],['block',34,42],['block',30,48],['block',30,54],['clinic',44,60],['mast',47,54],['well',28,64]] },
};
