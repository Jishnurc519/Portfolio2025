// Salt Meridian: rules data. Costs in lithium, times in seconds, distances in map cells.
let N = 72; const TPS = 20;

const FACTIONS = [
  { id: 'tern', name: 'Tern Compact', color: 0x3d7fd8, css: '#4f8fe0', line: 'Hover armour, beams and the best air force on the salt.', mod: { sight: 1.2, cost: .93, hp: 1.06 }, unique: 'lancer' },
  { id: 'kiln', name: 'Kiln Union', color: 0xd42a14, css: '#e0341c', line: 'Thick plate, fire and big guns. Slow and hard to stop.', mod: { vehHp: 1.15, vehSpd: .94 }, unique: 'anvil' },
  { id: 'drift', name: 'The Drift', color: 0x8a44d0, css: '#9a5ae0', line: 'Stealth, speed and rockets. They hit you and leave.', mod: { spd: 1.13, cost: .94, hp: .93 }, unique: 'hornet' },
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
unit('warden', 0, 'rifle', 'Wardens', "Rifle squad. Good against infantry", {}, ["Ready.", "On our way.", "Copy that."]);
unit('skylance', 0, 'rocket', 'Skylance team', "Rocket team. Hits tanks and aircraft", { r: 6.8 }, ["Rockets ready.", "Moving up.", "Got a target?"]);
unit('surveyor', 0, 'eng', 'Surveyors', "Captures wells and buildings. No weapon", {}, ["What are we taking?", "On our way.", "Six seconds, cover us."]);
unit('marksman', 0, 'spec', 'Marksman', "Sniper. Kills infantry from far away", { r: 9.5, dmg: 45, cd: 2.4, w: 'snipe', sta: 1, sight: 10.5 }, ["I can see him from here. Say when.", "I've been lying in this puddle since four. I'm fine. It's fine.", "I used to count geese. You get good at waiting."]);
unit('plover', 0, 'scout', 'Plover', "Scout. Finds hidden units", {}, null);
unit('eider', 0, 'apc', 'Eider carrier', "Carries 5 squads. Crosses water", { hov: 1, spd: 2.9, hp: 300 }, null);
unit('heron', 0, 'tank', 'Heron', "Hover tank. Crosses water", { hov: 1, hp: 365, spd: 2.6, cost: 670 }, null);
unit('gannet', 0, 'flak', 'Gannet', "Anti-aircraft gun. Longest reach", { r: 8.4 }, null);
unit('teal', 0, 'support', 'Repair skiff', "Repairs vehicles nearby. No weapon", { hov: 1 }, null);
unit('longline', 0, 'howitzer', 'Longline', "Artillery. Very long range", { r: 12.5, dmg: 70, splash: 1.3 }, null);
unit('lancer', 0, 'heavy', 'Beam lancer', "Heavy beam tank. Best against tanks", { cost: 1350, hp: 430, spd: 2.1, r: 7.6, dmg: 105, cd: 2.8, w: 'beam' }, null);
unit('kestrel', 0, 'gunship', 'Kestrel', "Helicopter gunship. Kills vehicles", { cost: 900, hp: 270 }, null);
unit('albatross', 0, 'bomber', 'Albatross', "Bomber. Destroys buildings", { hp: 340 }, null);
unit('pelican', 0, 'lift', 'Pelican lift', "Flies 8 squads anywhere", {}, null);
// --- Kiln Union
unit('stoker', 1, 'rifle', 'Stokers', "Cheap rifle squad. Slow but tough", { cost: 95, hp: 85, spd: 1.5 }, ["Ready.", "Yep, moving.", "Where to?"]);
unit('breaker', 1, 'rocket', 'Breakers', "Rocket team. Hits hard, short range", { dmg: 40, r: 5.6, cd: 2.4 }, ["Loaded.", "Moving.", "Get us closer."]);
unit('foreman', 1, 'eng', 'Foremen', "Captures wells and buildings. No weapon", { hp: 90 }, ["Which building?", "Going in.", "Keep them off us."]);
unit('furnace', 1, 'spec', 'Furnace crew', "Flamethrowers. Clears infantry and buildings", { r: 2.8, dmg: 11, cd: .25, w: 'fire', hp: 130, cost: 420 }, ["Get me close. I can't do anything from here.", "Last lad on this crew lasted a week. I've done two years.", "You don't get used to the smell. People say you do."]);
unit('cinder', 1, 'scout', 'Cinder car', "Armoured scout. Finds hidden units", { hp: 210, spd: 3.1 }, null);
unit('kettle', 1, 'apc', 'Kettle', "Carries 5 squads who can shoot out", { hp: 460, spd: 2.2, fin: 1, cost: 620 }, null);
unit('hammer', 1, 'tank', 'Hammer', "Main tank. Tough and hits hard", { hp: 430, dmg: 50, cd: 2, spd: 2 }, null);
unit('clinker', 1, 'flak', 'Clinker', "Anti-aircraft gun", { hp: 290, spd: 2.2 }, null);
unit('tinker', 1, 'support', 'Tinker truck', "Repairs vehicles nearby. No weapon", { hp: 280 }, null);
unit('bellows', 1, 'howitzer', 'Bellows', "Artillery. Biggest shells", { dmg: 100, cd: 4.6, splash: 2.1 }, null);
unit('anvil', 1, 'heavy', 'Anvil', "Heaviest tank. Very slow", { cost: 1650, t: 23, hp: 900, spd: 1.5, r: 6.2, dmg: 95, cd: 2, splash: .9 }, null);
unit('magpie', 1, 'gunship', 'Magpie', "Tough helicopter gunship", { hp: 320, spd: 3.2, cost: 1100 }, null);
unit('smelter', 1, 'bomber', 'Smelter', "Bomber. Burns a wide area", { dmg: 150, splash: 2.8, hp: 380, spd: 3 }, null);
unit('crane', 1, 'lift', 'Crane lift', "Flies 8 squads anywhere. Tough", { hp: 420, spd: 3.2 }, null);
// --- The Drift
unit('walker', 2, 'rifle', 'Walkers', "Rifle squad. Quick and cheap", { hp: 70, spd: 1.9 }, ["Yeah?", "Going.", "On it."]);
unit('needler', 2, 'rocket', 'Needlers', "Rocket team. Reloads fast", { dmg: 24, cd: 1.4 }, ["Ready to fire.", "Moving.", "Find us a tank."]);
unit('talker', 2, 'eng', 'Talkers', "Hidden. Captures wells and buildings", { st: 1, cost: 500 }, ["Who am I talking to?", "Going in quietly.", "Six seconds, that's all I need."]);
unit('sapper', 2, 'spec', 'Sappers', "Hidden. Blows up buildings", { st: 1, r: 1.7, dmg: 210, cd: 5, w: 'sap', hp: 80, cost: 450 }, ["I'll need about a minute and nobody shooting at me.", "Red wire goes to... hang on. Yeah. Red wire.", "My mum thinks I dig wells."]);
unit('skink', 2, 'scout', 'Skink', "Fastest scout. Finds hidden units", { spd: 4.1, hp: 130 }, null);
unit('caravan', 2, 'apc', 'Caravan', "Hidden. Carries 6 squads. No weapon", { st: 1, cap: 6, r: 0, dmg: 0, w: 'none', hp: 280 }, null);
unit('jackal', 2, 'tank', 'Jackal', "Light tank. Fast and cheap", { hp: 310, spd: 2.7, cost: 560, dmg: 40, cd: 1.6 }, null);
unit('dustdevil', 2, 'flak', 'Dust devil', "Fast anti-aircraft truck", { spd: 3.1, hp: 200 }, null);
unit('mirage', 2, 'support', 'Mirage', "Hidden tank hunter", { heal: 0, st: 1, cost: 850, t: 13, hp: 260, spd: 2.7, r: 6.4, dmg: 58, cd: 2.4, w: 'at' }, null);
unit('longthrow', 2, 'howitzer', 'Long throw', "Artillery. Moves quickly", { spd: 2.2, dmg: 62, cd: 3.2, r: 10.8 }, null);
unit('hornet', 2, 'heavy', 'Hornet rack', "Fires 6 rockets at once", { cost: 1250, t: 17, hp: 280, spd: 2.8, r: 9, dmg: 22, cd: 3.5, salvo: 6, w: 'at', splash: .8 }, null);
unit('wasp', 2, 'gunship', 'Wasp', "Light helicopter. Fast and cheap", { cost: 800, hp: 190, spd: 4.4, dmg: 24, cd: .9 }, null);
unit('nightjar', 2, 'bomber', 'Nightjar', "Hidden bomber", { st: 1, dmg: 130, hp: 220, cost: 1550 }, null);
unit('swift', 2, 'lift', 'Swift lift', "Flies 8 squads. Fastest lift", { spd: 4.8, hp: 260 }, null);
UNITS.hauler = { n: 'Hauler', cost: 420, t: 8, hp: 320, spd: 2.2, r: 0, dmg: 0, cd: 1, w: 'none', c: 'veh', from: 'depot', role: 'hauler', d: "Collects lithium" };
// The four that nobody ordered. You meet them in the war. Beat one and you may field it
const BOSS = { eye: 'k6', nine: 't7', ferry: 'm5', bell: 'd7' };
const boss = (k, n, d, o, say) => { UNITS[k] = { cost: 5200, t: 55, c: 'veh', from: 'factory', lab: 1, boss: 1, hov: 1, role: 'boss', sight: 10, det: 6, n, d, say, ...o }; };
boss('eye', 'The Eye', "Walking mirror. Burns tanks and buildings", { hp: 4600, spd: 1.2, r: 9.5, dmg: 190, cd: 3, w: 'beam', splash: .8 }, ["It's warming up. Please don't stand in front of it, I'm serious.", "I've got it pointing the right way this time. I think.", "It does stop. There's a switch. I'd have to climb up."]);
boss('nine', 'Number Nine', "Walking furnace. The toughest unit", { hp: 7200, spd: .85, r: 6.8, dmg: 120, cd: 1.8, w: 'gun', splash: 1.4 }, ["Come on, old girl. One leg, then the other.", "WHAT? I CAN'T HEAR YOU OVER HER!", "She was making saucepans last year. Look at her now."]);
boss('ferry', 'The Late Ferry', "Walking ferry. Fires 10 rockets", { hp: 4400, spd: 2, r: 9, dmg: 26, cd: 3.6, salvo: 10, w: 'at', splash: .9 }, ["Okay, it's walking. It's actually walking. How do I stop it?", "Everyone hold on to something, she leans to the left!", "Sabe says his dad would be furious. I think he'd love it."]);
boss('bell', 'Low Water', "Walking sea pump. Smashes buildings", { hp: 8200, spd: 1, r: 8.5, dmg: 150, cd: 4, w: 'art', splash: 2.6, cost: 6500 }, ["Keep back from it, all of you. It doesn't know whose side it's on.", "My dad heard that thing start up the day the sea went.", "It goes every four seconds. Move in between."]);
UNITS.truck = { n: 'Relief truck', cost: 300, t: 9, hp: 420, spd: 2, r: 0, dmg: 0, cd: 1, w: 'none', c: 'veh', from: 'none', role: 'truck', only: -1, d: "Medicine truck. Keep it alive" };
// what each one is for, in plain words. Squads and specialists speak. Vehicles and aircraft do not, the big four have somebody shouting from the cab
UNITS.warden.use = "A basic rifle squad. Use them to kill enemy infantry and hold ground. When idle they collect lithium from wrecks. Tanks beat them easily.";
UNITS.skylance.use = "Fires guided rockets at tanks and aircraft, from further away than other rocket teams. Keep riflemen in front, because infantry kills them fast. When idle they lay mines.";
UNITS.surveyor.use = "Captures wells, masts and enemy buildings by standing next to them for six seconds. They can't fight, so send someone with them. When idle they look for the next thing to capture.";
UNITS.marksman.use = "Shoots infantry from very far away and can't be seen while standing still. Almost useless against tanks and buildings. Put them in an empty block or on the edge of a fight.";
UNITS.plover.use = "Fast, sees a long way and finds hidden units. Bring one whenever you fight the Drift. Its gun is weak.";
UNITS.eider.use = "Carries five squads and drives over water. Use it to land infantry somewhere the enemy isn't watching.";
UNITS.heron.use = "Your main tank. It drives over water, so you can attack from any side. Good against vehicles and buildings. It can't shoot aircraft.";
UNITS.gannet.use = "Shoots down aircraft from further away than other flak. Also good against infantry. Weak against tanks.";
UNITS.teal.use = "Slowly repairs any vehicle or aircraft close to it. It has no gun, so keep it behind your tanks.";
UNITS.longline.use = "Fires rockets from very far away. Use it to destroy turrets and buildings. It can't hit anything close to it or in the air, so guard it.";
UNITS.lancer.use = "Burns through tanks with a long beam. It's slow to recharge and not very tough, so keep it behind other tanks.";
UNITS.kestrel.use = "Flies over anything and is very good at killing vehicles. Keep it away from flak and air towers.";
UNITS.albatross.use = "Drops bombs that wreck buildings. Destroy the air towers first or it won't make it back.";
UNITS.pelican.use = "Picks up to eight squads and flies them anywhere on the map. It has no guns. Leave it at base and idle infantry climb in.";
UNITS.stoker.use = "The cheapest squad, a bit slower and tougher than most. Send a lot of them at enemy infantry. When idle they collect lithium from wrecks.";
UNITS.breaker.use = "Hits tanks and buildings harder than other rocket teams, but has to get closer and reloads slowly. Can also hit aircraft. When idle they lay mines.";
UNITS.foreman.use = "Captures wells, masts and enemy buildings by standing next to them for six seconds. A bit tougher than the other sides' capture teams, but they still can't fight.";
UNITS.furnace.use = "Burns infantry and buildings at very close range. The best way to clear out troops hiding in a building. They have to walk right up to the target, so put tanks in front.";
UNITS.cinder.use = "Finds hidden units and sees a long way. Slower than other scouts, but it can take more hits.";
UNITS.kettle.use = "Carries five squads, and they can shoot from inside. Fill it with rocket teams and drive it into tanks.";
UNITS.hammer.use = "Your main tank. Slower than the others, but it takes more damage and hits harder. It can't shoot aircraft, so bring a Clinker.";
UNITS.clinker.use = "Shoots down aircraft and cuts through infantry. Weak against tanks. Keep one or two with your army.";
UNITS.tinker.use = "Slowly repairs any vehicle or aircraft close to it. Keep a couple behind your tanks.";
UNITS.bellows.use = "Fires heavy shells that flatten turrets and buildings. Very slow to reload, and it can't hit anything close to it or in the air.";
UNITS.anvil.use = "The toughest tank in the game, with two guns. Good for breaking through a defended base. It's very slow and can't shoot aircraft, so give it an escort.";
UNITS.magpie.use = "A gunship that can take more hits than the others but flies slower. Good against vehicles. Still weak against flak.";
UNITS.smelter.use = "Drops fire over a wide area. Good against a group of buildings. Destroy the air towers first.";
UNITS.crane.use = "Flies eight squads anywhere. Slower than the other lifts, but harder to shoot down. No guns.";
UNITS.walker.use = "A cheap rifle squad that moves fast and dies fast. Use them to hit infantry and grab lithium from wrecks.";
UNITS.needler.use = "Each rocket is weaker, but they fire quickly. Good against tanks and aircraft. Keep them away from infantry. When idle they lay mines.";
UNITS.talker.use = "Captures wells, masts and enemy buildings in six seconds. The enemy can't see them unless someone gets close. They have no weapon.";
UNITS.sapper.use = "Sneaks up to a building and blows it up. The enemy can't see them unless someone gets close. When idle they go and find a target by themselves. Weak against infantry.";
UNITS.skink.use = "The fastest vehicle in the game. Use it to explore and find hidden units. One good hit destroys it.";
UNITS.caravan.use = "Carries six squads without being seen. Use it to sneak infantry into the enemy's base.";
UNITS.jackal.use = "Your main tank. Quicker and cheaper than the others, but not as tough. Hit haulers and lone buildings, then drive away.";
UNITS.dustdevil.use = "Shoots down aircraft and hits infantry. Fast enough to keep up with a raid. Weak against tanks.";
UNITS.mirage.use = "Waits unseen and fires rockets at tanks and aircraft. Firing gives it away for a few seconds, so shoot and move back.";
UNITS.longthrow.use = "Destroys turrets and buildings from a distance. Shorter range than the others, but it's faster, so fire and move. It can't hit close targets or aircraft.";
UNITS.hornet.use = "Fires six rockets at tanks and aircraft from long range. Very easy to destroy, so keep it at the back.";
UNITS.wasp.use = "The fastest and cheapest gunship. Send several to kill haulers and vehicles. Flak destroys it quickly.";
UNITS.nightjar.use = "A bomber the enemy can't see until it drops. Use it on power plants and laboratories.";
UNITS.swift.use = "Flies eight squads anywhere, faster than the other lifts. Easy to shoot down and has no guns.";
UNITS.hauler.use = "Collects lithium and brings it to your depot by itself. It only works inside the ring around a Command. Protect it, because it's how you earn money.";
UNITS.truck.use = "Carries medicine. It can't fight. Drive it to the green ring.";
UNITS.eye.use = "Rook's mirror on three legs. Burns tanks and buildings from very far away. It can't hit aircraft, and it's slow, so protect it from gunships.";
UNITS.nine.use = "A blast furnace with two big guns. Extremely tough and very slow. Walk it at the enemy base and let it take the hits. It can't shoot aircraft.";
UNITS.ferry.use = "An old ferry on eight legs. Fires ten rockets at vehicles, buildings or aircraft. The fastest of the big machines.";
UNITS.bell.use = "The old sea pump. It smashes the ground every four seconds and breaks everything close by, especially buildings. It can't hit aircraft.";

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
  nuke:    { n: 'The bomb', star: 0, cd: 1e8, d: 'Kills everything in a huge circle, yours too. One per battle', get r() { return nukeR(); }, ai: '' },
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
  flats:  { n: 'Open flats', d: 'Flat and open, with nowhere to hide. Good for tanks.', rocks: [[26,20,4,3],[34,33,3,5],[12,34,4,2],[50,12,3,4],[44,24,2,2]], pools: [[22,46,4,3]], fields: [[17,58],[6,48],[30,60],[24,30],[8,20]], start: [9,62], civ: [['well',28,42],['block',20,32]] },
  causeway:{ n: 'Causeway', d: 'Three roads across shallow water. Try to hold the island in the middle.', rocks: [[14,38,3,3],[45,8,3,3],[30,14,2,3]], pools: [[22,24,7,6],[33,40,6,5],[8,28,4,3]], fields: [[18,58],[5,50],[30,62],[14,14],[35,29]], start: [9,62], civ: [['well',24,34],['mast',36,46]] },
  canyon: { n: 'Red canyon', d: 'A wall of rock with one main road through it and two narrow gaps.', rocks: [[20,44,8,2],[30,52,2,5],[8,36,5,2],[32,30,6,2],[14,22,3,5],[48,20,5,2]], pools: [[40,10,3,2]], fields: [[18,60],[5,50],[34,63],[22,34],[6,14]], start: [9,62], civ: [['clinic',25,38]] },
  oldtown:{ n: 'Old town', d: 'Streets and empty flats. Put infantry in the buildings, tanks struggle here.', size: 84, bio: 'ash', rocks: [[20,30,3,4],[52,14,4,2]], pools: [[14,46,3,2]], fields: [[20,70],[6,58],[36,74],[30,30],[10,24]], start: [10,73], civ: [['block',34,42],['block',38,42],['block',34,47],['block',38,50],['block',28,52],['block',24,40],['block',36,40],['block',36,44],['block',38,47],['block',40,50],['block',30,52],['block',28,54],['block',22,42],['block',24,46],['clinic',30,46],['mast',41,38]] },
  basin:  { n: 'Broken basin', d: 'A big crater with four ways in. The best lithium is at the bottom, where the ground is thin.', size: 84, bio: 'dune', rocks: [[42,20,3,8],[24,48,7,2],[14,38,3,3],[60,34,3,2]], pools: [], fields: [[20,72],[6,58],[36,76],[30,34],[8,22],[42,42]], start: [10,73], civ: [['well',22,56],['well',34,54],['block',37,37]] },
  glass:  { n: 'Glass field', d: 'A refinery burned down here. The ground turned to glass and breaks under tanks.', size: 84, bio: 'ash', rocks: [[30,22,2,2],[24,34,2,3],[36,48,3,2],[16,46,2,2],[48,28,2,2],[56,12,3,2]], pools: [[38,34,4,3]], fields: [[20,71],[7,58],[37,75],[28,42],[10,26]], start: [10,73], civ: [['well',26,58],['clinic',18,36]] },
  spires: { n: 'The spires', d: 'Tall rock pillars everywhere. You can\u2019t see far, so expect ambushes.', size: 90, bio: 'dune', rocks: [[20,50,2,2],[26,42,2,3],[34,52,2,2],[40,40,3,2],[14,34,3,2],[30,28,2,2],[48,22,2,4],[60,16,2,2],[36,64,2,2],[24,20,3,2]], pools: [], fields: [[21,78],[7,64],[40,82],[32,36],[10,24]], start: [10,79], civ: [['mast',30,56],['block',22,34],['well',44,60]] },
  crossing:{ n: 'Three crossings', d: 'One river with three crossings, each with a building next to it. Hover tanks can go anywhere.', size: 90, bio: 'marsh', rocks: [[12,40,4,2],[50,12,2,4]], pools: [[16,26,6,4],[32,38,5,4],[24,52,3,5],[45,26,4,4]], fields: [[20,79],[6,64],[40,83],[14,48],[36,20]], start: [10,79], civ: [['block',41,44],['well',28,66],['clinic',44,58]] },
  terraces:{ n: 'Terraces', d: 'Old salt works cut into steps. The gaps don\u2019t line up, so attacks have to zigzag.', size: 90, bio: 'marsh', rocks: [[18,56,8,2],[34,44,9,2],[14,30,6,2],[48,18,8,2]], pools: [[30,24,5,3]], fields: [[21,79],[6,64],[40,82],[24,50],[10,20],[45,33]], start: [10,79], civ: [['well',38,62],['well',16,44],['block',44,50]] },
  pass:   { n: 'Cold pass', d: 'Two mountains with one road between them and a fort gun on it. There are paths round the sides.', size: 84, bio: 'frost', rocks: [[24,52,9,3],[34,28,8,4],[10,34,4,3]], pools: [[50,8,4,2]], fields: [[20,72],[6,58],[38,76],[32,40],[12,18]], start: [10,73], civ: [['block',40,44],['mast',36,36],['well',48,60]] },
  icebed: { n: 'Frozen bed', d: 'A frozen lake. The short way is over the ice, and heavy tanks break it.', size: 96, bio: 'frost', rocks: [[30,30,4,4],[20,50,3,3],[48,20,3,3],[40,58,3,2]], pools: [[34,46,6,3],[14,36,4,3]], fields: [[21,85],[7,70],[42,88],[30,62],[12,24],[48,48]], start: [10,85], civ: [['well',26,42],['clinic',46,66],['block',44,42]] },
  capital:{ n: 'The old capital', d: 'The old government quarter. Four gates, wide roads and a derrick in the middle.', size: 96, bio: 'ash', rocks: [[60,16,4,2],[18,44,3,3]], pools: [[36,30,5,2]], fields: [[21,85],[7,70],[42,88],[24,56],[12,26],[48,48]], start: [10,85], civ: [['block',36,52],['block',40,52],['block',36,57],['block',40,57],['block',30,44],['block',34,40],['block',38,52],['block',36,54],['block',40,54],['block',38,58],['block',32,44],['block',34,42],['block',30,48],['block',30,54],['clinic',44,60],['mast',47,54],['well',28,64]] },
};
