// Salt Meridian: the world. Words only. Numbers on the guide page come from data.js, so they always match the game.
const PAST = [
  ['71 years ago', 'The sea goes', 'It went in one night, in October. The harbour master at Port Sable logged low water at 02:10, and at 02:40, and at 03:00. By morning you could walk to the lightship. The fish were lying in rows. People drove out to look and some of them did not drive back, though their cars did.'],
  ['62 years ago', 'The meridian', 'Two survey parties set out from opposite ends of the seabed to paint a line down the middle. They should have met. They passed each other four kilometres apart, in clear weather, and both sets of figures are right. The north party had left with twelve men.'],
  ['31 years ago', 'The derrick', 'The Republic drilled for water on the flats. At 1,100 metres the bit went into open air. The foreman\'s report is two lines long and the second line is his resignation.'],
  ['30 years ago', 'The Dry Year', 'The taps stopped. The government left the capital by train on a Tuesday, all of it, with the archives. The train did not reach the coast. That autumn the old town emptied in nine days.'],
  ['28 years ago', 'Afterwards', 'The four coast cities pooled what water they had and started counting it. The foundry workers at Ironmouth kept the furnaces in. About three thousand families had a card for neither place. They kept driving.'],
  ['This spring', 'The flats', 'On the third of March a Union listening post on the flats recorded one knock, from below. Then another, four seconds later. The Compact thought the Union was digging. The Union thought the Compact was.'],
];

const PLACES = [
  ['causeway', 'Causeway', 92, 168, 'The Republic\'s last road. It was meant to run the full width of the seabed and the records say work stopped at kilometre nine. The lamps come on at dusk. There is no power out there.', 'Black-green water, wet stone, a row of lamps.', [['The lighthouse', 'Built for the sea, then left on dry land, then in the water again. The lamp turns. The door is bricked up from the inside.'], ['The number 9 bus', 'Under water as far as the windows. It was in service until 1994 according to the depot.'], ['Mangrove', 'Dead since the sea went. The roots have started to put out shoots, below the waterline only.']]],
  ['crossing', 'Three crossings', 118, 330, 'Marsh, and three places where a truck can get over. The Drift will tell you about a fourth if you ask them, and then ask why you want to know.', 'Reeds and moss. Houses on legs, with a lamp in each window.', [['The lantern tree', 'One lantern for each person who went in at the fourth crossing. Somebody keeps them filled.'], ['The clinic boat', 'It sits on the mud with the ramp down. Beds made up for eleven.'], ['Black willow', 'It only grows over standing water. Useful, if you are looking for the edge.']]],
  ['terraces', 'Terraces', 176, 388, 'Salt gardens, cut by hand into the slope and worked until the Dry Year. The heaps are still raked every morning. The Union pays four gardeners. It has never met them.', 'Red earth in lines, white heaps in rows.', [['The scales', 'A balance four metres high, for weighing out wages in salt. One pan is down. It is empty.'], ['The gardener', 'A statue with a rake. In old photographs he is facing the other way.'], ['Olive trees', 'They fruit in January. The fruit is salt all the way through.']]],
  ['flats', 'Open flats', 235, 231, 'The two halves of the meridian miss each other here. Compasses work. Distances do not, quite: it is four kilometres across the gap and five and a half back.', 'White ground, a red painted line, small flags.', [['The Constance', 'A car ferry, on her side, sixty kilometres from where the shore was. Her deck lights were on when the first drivers reached her.'], ['The north party\'s camp', 'Theodolite, table, twelve chairs. Eleven are pushed in.'], ['Tumbleweed', 'Always on the north side of the line. It stops at the paint.']]],
  ['oldtown', 'Old town', 170, 226, 'Nine thousand people left it in nine days. The tables are laid. Sabe Orun was born at number nineteen and has asked not to be taken inside.', 'Brown cobbles, tram poles, walls with the paper still on.', [['The clock tower', 'Stopped at 02:10. It has been repaired twice, by two different armies, and stopped again at the same time.'], ['Tram 4', 'On its side by the square. The seats are warm on cold mornings.'], ['Plane trees', 'Bare, and pruned. The cuts are fresh.']]],
  ['canyon', 'Red canyon', 268, 182, 'The old river, upstream of nothing. The Union moves fuel through it at night. Drivers are told not to stop for lights.', 'Red cliffs in bands. Drums, barges, a dry waterwheel.', [['The waterwheel', 'It turned on the night of the third of March, for about an hour.'], ['The span', 'Half a railway bridge, sticking out of the cliff. There was never a railway here.'], ['Thorn', 'It grows out of the drums, not the ground.']]],
  ['basin', 'Broken basin', 256, 300, 'The deepest part of the seabed. The wells here rise and fall twice a day. There is a crack down the middle that has been measured every year since the Dry Year, and the last man to measure it wrote down a temperature instead.', 'Sulphur yellow. Crystals on anything that stands still.', [['The two ferries', 'The Ada and the Ida, grown over with crystal. The Ida was scrapped in Cray Harbour in 1961.'], ['The diver', 'A bronze diver, two metres tall, from the harbour at Ost. It walked, or was carried.'], ['Glasswort', 'Edible. It tastes of whatever you ate last.']]],
  ['glass', 'Glass field', 318, 356, 'A refinery burned here for eleven weeks in the Dry Year and the ground melted. It is still warm. Lights move about underneath, slowly, and they follow people on foot.', 'Black glass, green light under it, sparks going up.', [['Column six', 'The last refinery tower, leaning. The gauge on it still reads. It has gone up since March.'], ['The staircase', 'Eleven steps of glass going down into glass. You can see that it carries on.'], ['Burnt pines', 'Charcoal, standing. Do not lean on them.']]],
  ['spires', 'The spires', 214, 454, 'Salt pillars, some of them forty metres high. In a west wind they sound like people in the next room.', 'Rose and violet. The pillars lean, all the same way.', [['The organ', 'Nine pillars in a row by height. A Compact survey tuned a piano to them and then burned the piano.'], ['Flight 40', 'A Compact Kestrel, upright, undamaged, canopy open. The type entered service six years after it was found.'], ['Wind grass', 'Lies flat, pointing at the capital.']]],
  ['pass', 'Cold pass', 268, 88, 'The way north. The Union built the Deep hammer at the top of it, in a hole that was there already.', 'Blue rock, snow, avalanche fences.', [['The cable car', 'One car, halfway up, lit. It has been halfway up for thirty years.'], ['The shaft', 'Where the first hammer went. They dropped a second one after it and heard only one land.'], ['Cairns', 'Each has a tin in it with a name and a date. Some of the dates are not yet.'], ['Black pine', 'The snow does not settle on them.']]],
  ['icebed', 'Frozen bed', 172, 62, 'A lake that froze the night the sea went and has not thawed since. Doctor Rook came here because the ice is clear for the first eleven metres.', 'White and pale blue. Mirror frames, all tilted down.', [['The ring', 'What is left of the mirror. Thirty metres across. He was looking down through it.'], ['The seaplane', 'Frozen in to the wings. There is a man\'s hat on the seat and the hat is dry.'], ['Ice flowers', 'They open at 02:10.']]],
  ['capital', 'Ironmouth', 338, 240, 'The old capital. Forty thousand people, all of them on the day shift. The chimneys have not been out in thirty years and the coal bill has not changed since the first.', 'Parade ground slabs, chimneys, ministers in bronze with no heads.', [['The opera house', 'Now a rolling mill. The nine chairs and the long table are still on the stage, and the table has been laid for ten.'], ['The ministers', 'The heads were taken off for scrap in the Dry Year. The foundry weighed them in. They are not in the books as bronze.'], ['Platform two', 'It is swept every night.'], ['Poplars', 'Planted along the avenue by the Republic. They come into leaf black.']]],
];
const CITIES = [['Port Sable', 66, 98], ['Vellin', 61, 196], ['Cray Harbour', 57, 284], ['Ost', 72, 392]];

const SIDES = [
  { s: 'The coast. Port Sable, Vellin, Cray Harbour, Ost.', p: ['Eleven days of water, on a good week. Every litre is weighed in and weighed out. When somebody dies in one of the four cities the tank goes up by forty and the clerk initials the entry.', 'The army grew out of the water board and still has its forms. They are careful people. Ask an officer what a town is worth and she will have the figure.', 'Since April the tanks have been filling by themselves, about a hand\'s width each night. The clerks have been told to go on writing eleven.'], h: 'The Mirror post keeps tanks off your doorstep while you look around. See first and shoot first. The armour is thin, so do not trade blows with the Union.' },
  { s: 'Ironmouth and the foundries.', p: ['When the government left, the foundry workers voted to stay and keep the furnaces in. They could not have said why. It was a big majority.', 'Every plate has a name stamped on the inside, for the last person who worked it. There is a day shift and a night shift. The day shift has never met the night shift. It finds the work done and the tools clean.', 'Bo does the payroll. It gets longer.'], h: 'Furnace vents at the gate mean nobody rushes you. Build a wall of armour, keep Tinker trucks behind it and roll forward. Watch the sky, and do not chase the Drift.' },
  { s: 'Three thousand families, on the road.', p: ['Things that stand still out here go down. Posts first, then fences, then parked cars. It takes about a week for a house. So the Drift stop for one night and move on.', 'At dusk each family counts itself. The caller radios the number round. If it is one short they go back and look. If it is one over, they say nothing, and they set a place, and in the morning they drive off quickly.', 'They have known about the knocking for seventy years. It is in a skipping song.'], h: 'Leave Buried nests along the roads the enemy likes. Be somewhere else. Hit the haulers and the power, then leave. In a fair fight you lose.' },
];

const PEOPLE = [
  'Flew the last water plane into Vellin in the Dry Year. She was nineteen. She had a co-pilot when she took off. She has run the air arm for sixteen years and keeps his chair.',
  'Wanted to build a telescope, and the Compact would only pay for one that pointed down. He has since stopped asking for the other kind.',
  'Watches from the towers and writes it all down. Twelve years of it, 188 books. Since March some of the entries have been a day early.',
  'Started at fourteen, carrying rivets. Runs the armour and most of the Union. Her father was on nights. She has left him a flask by the gate every evening for thirty years and it is always empty in the morning.',
  'Quartermaster. Does the guns, the stores and the wages. He sleeps badly and has begun to lock the ledger in a safe at night, from the outside.',
  'Furnace master. Stamps the names. He talks to the fire, which plenty of furnacemen do.',
  'Born in the old town. Has walked through every camp on the salt at night. He counts his people out and he counts them back, and he touches each one on the shoulder while he does it.',
  'Fast. She is twenty-four, or that is how old she was when they found her, nine years ago, asleep on the line.',
  'Ran the foreign desk of a Compact bank until she was shown an account in her own name, opened before she was born. She left that evening.',
];

// what each kind of unit is for. [name, role key, group, words]
const CLASSES = [
  ['rifle', 'Rifle squad', 'The most people for the least lithium. Between fights they strip wrecks and claim whatever is standing empty. They clear out rocket teams and hold ground. Tanks go through them.'],
  ['rocket', 'Rocket team', 'The answer to armour and to anything that flies. They never sit down without burying a few mines first. Slow to reload and soft, so keep rifles in front.'],
  ['eng', 'Capture team', 'No weapons, and no need of orders: they go looking for the next thing to take. They stand beside a well, a mast or an enemy building for about six seconds and it is yours. Everybody shoots at them first.'],
  ['spec', 'Specialist', 'The one odd job each side does better than anyone. For the Compact it is a sharpshooter, for the Union a flamethrower, for the Drift a bag of explosives.'],
  ['scout', 'Scout', 'Fast, sees far and finds hidden units. Take one with every attack against the Drift.'],
  ['apc', 'Carrier', 'Moves infantry quickly and keeps bullets off them.'],
  ['tank', 'Battle tank', 'What most armies are made of. Good against vehicles and buildings, useless against aircraft.'],
  ['flak', 'Flak', 'Clears the sky and, pointed lower, clears infantry. Tanks do not mind it at all.'],
  ['support', 'Support', 'For the Compact and the Union, a repair vehicle. The Drift spent the money on a hidden tank hunter instead.'],
  ['howitzer', 'Artillery', 'Hits from further away than a turret can answer. Cannot fire at anything close, so somebody has to stand in front.'],
  ['heavy', 'Heavy', 'The machine each side is proudest of. Needs a Laboratory, a lot of lithium and an escort.'],
  ['gunship', 'Gunship', 'Crosses rock and brine and hunts vehicles. Flak and air towers are a very bad day for it.'],
  ['bomber', 'Bomber', 'One pass, one flattened building. Clear the air towers first.'],
  ['lift', 'Airlift', 'Eight squads over anything. It carries no weapon and hopes nobody notices.'],
];

const STORY = {
  "warden": "City watch. They used to check tickets on the water tram.",
  "skylance": "Built from ships' distress flares. Four hundred crates of them were found in a shed at Cray Harbour, all with the seals cut.",
  "surveyor": "They carry the tripods from the first survey. Six seconds, one signature. They do not use the red paint any more.",
  "marksman": "Were bird counters. They lie down until the salt forgets them. Two have not got up, and are still answering the radio.",
  "plover": "Beach patrol. It has gear for listening to pipes, and the crews have been told to keep the volume down.",
  "eider": "A coast ferry with a gun on it. Some still have the timetable up. The timetable has changed.",
  "heron": "A tank on a cushion of air. It leaves no track, which the Drift dislike.",
  "gannet": "Anti-aircraft. Named for a bird none of the crew has seen.",
  "teal": "Two mechanics and a crane. They will mend anybody's.",
  "longline": "Rockets, fired at a grid square. Crews get the numbers over the radio, from a woman who reads very clearly. Port Sable has no such operator.",
  "lancer": "The survey laser, with the stops filed off. On the first trial it cut a hill in half. There was a wall inside the hill.",
  "kestrel": "Four to a flight. Vask does not let anybody fly two nights running over the spires.",
  "albatross": "Was a fire bomber. It put out the refinery, in the end.",
  "pelican": "Flew hospital runs. The stretcher rails are still in, and some of the straps.",
  "stoker": "Twenty to an order, because that is one shift. Take a roll call before you go and do not take one after.",
  "breaker": "Demolition crew. The gun was made for walls.",
  "foreman": "Walks into a building and puts a new rota on the wall. People tend to follow it.",
  "furnace": "Six of Stahl's own. They do the work that has to be done indoors.",
  "cinder": "A coal van with plate on the doors. Delivered at five every morning for twenty years to a street that is not on the map.",
  "kettle": "Boiler on tracks. Five squads fit inside. It is quieter than it should be.",
  "hammer": "The Union has built the same tank for twenty-six years. It is on its ninth thousand hull and its first set of drawings.",
  "clinker": "Four barrels on an ash tractor. The left gunner always goes deaf first.",
  "tinker": "Retired welders. Told to stay at home.",
  "bellows": "The barrel is a length of the main chimney from Number Two works. You can hear it draw breath.",
  "anvil": "Slow. Two guns. There is a flower painted inside the front plate, and a name.",
  "magpie": "Made from aircraft that came down on the Union side. The radios sometimes pick up the old crews.",
  "smelter": "Carries the last pour of the night. Stahl checks each one himself and says something to it.",
  "crane": "The turbine hall crane, with rotors on. It used to lift bells.",
  "walker": "Every Drift child walks the salt alone for a day with one bottle. Most come back the same day.",
  "needler": "Small rockets made in moving trucks out of pump valves.",
  "talker": "A clean shirt and a reason to be there. They have never been asked the same question twice.",
  "sapper": "Well diggers. They know how deep to stop.",
  "skink": "Two seats and an engine. Good headlights. They have a rule about headlights: if you see your own coming the other way, pull over.",
  "caravan": "A family wagon, with a child's heights marked on the door frame. The last mark is over two metres up.",
  "jackal": "A gun that fell off a Compact truck, on a frame that fell off something else.",
  "dustdevil": "Pickup with an anti-aircraft gun and somebody to hold on to it.",
  "mirage": "It parks and puts a sheet over itself. Crews are told to move it every night regardless.",
  "longthrow": "Stops, fires, drives. Forty seconds. That is about how long you have.",
  "hornet": "Six rockets, one button. The rack was a beehive. There are still bees.",
  "wasp": "A crop duster engine, a chair and two tubes.",
  "nightjar": "A glider. The pilot turns the engine off for the last ten kilometres. People underneath say it sounds like a sheet being shaken out.",
  "swift": "Used to do weddings. It never quite lands.",
  "hauler": "The same machine on every side, a Republic model. It finds its own way. If one comes home with frost on it, leave it a day before you open it.",
  "truck": "Medicine and blankets, and drivers who volunteered."
};

const BSTORY = {
  "hq": "A radio, a map table and somebody who has not slept. The ring is how far a hauler crew will go from a lit window.",
  "gen": "Three hundred days of sun a year. The panels sometimes give a little at night.",
  "depot": "Brine in, lithium and water out. The third pipe is capped and should stay capped.",
  "barracks": "Bunks, a stove, a medic. Count the bunks in the morning.",
  "bunker": "Poured in a night. Four squads come with it. You do not have to send for them.",
  "mirror": "Cut from the mirror Rook had made for his telescope. When there is nothing to shoot at it turns to face the ground.",
  "vent": "A foundry flue that comes up in the wrong place. Stahl drew the plans after the winter raid. He has asked for his name to be taken off them.",
  "nest": "Tent cloth, a shovel and three rockets. Sabe has the only list of where they are. It is in his head and he is sixty-one.",
  "gunpit": "Bo picks the spot with a pencil and a wet finger. The bags are full of salt. Change them if they go dark.",
  "turret": "It listens for pipes, footsteps and engines. It will sometimes track something slowly across empty ground and then stop.",
  "aatower": "Went up after the first month, when it became clear what the aircraft were for.",
  "factory": "Built on Republic foundations. They go down a good deal further than they need to.",
  "pad": "A painted circle. It gives pilots something to aim for on nights when there is no horizon.",
  "lab": "Heavy machines and bombers are designed here. There is a door in the back of every one of them, on the original plans, marked with a zero.",
  "market": "The banks never left. An Exchange pays out every second. Quill can tell you what it is paying for, but she would want something in return.",
  "super0": "Rook's mirror. It gathers sunlight from the whole flat and burns a line with it.",
  "super1": "A weight on a pole, dropped down a shaft. The ground jumps somewhere else, three times.",
  "super2": "A salt storm, made to order. Take the washing in and do not count the people who come in with you.",
  "block": "Six squads can hold one and shoot from the windows. The names are still on the bells. Do not ring them.",
  "well": "Republic wells, still pumping. The water comes up at the same temperature as a hand.",
  "mast": "You can see thirty kilometres from the top. It used to broadcast a serial about two lighthouse keepers. It has started again, from episode one.",
  "works": "A hoist and a pit. Leave a broken machine outside overnight and it is usually better in the morning. Nobody has stayed up to see.",
  "rig": "The Republic's derrick. It hit open air at 1,100 metres and has been running by itself since.",
  "battery": "A coast gun. It faced the sea. It has been turned round, and in the mornings it is found facing the sea.",
  "clinic": "Four doctors, the same four as in the Dry Year. They will treat anyone."
};

const FAQ = [
  ['The world', [
    ['Why is it called Salt Meridian?', 'After the painted line down the middle of the seabed. Its two halves miss each other by four kilometres. Most of the war is fought in between.'],
    ['What are they fighting over?', 'Water, if you ask the Compact. Water and wages, if you ask the Union. The Drift would say everybody should leave, and soon.'],
    ['What is under the salt?', 'The people who have looked disagree. Rook had eleven seconds and will not describe it.'],
    ['Is it one war or three?', 'One. The three campaigns keep running into each other, and people do not remember it the same way. It is not told in order either. One mission is thirty years old and one has not happened yet. They are set out above, under The war.'],
    ['Who wins?', 'Both armies do, on the same night, in each other\'s cities. Then there is the signing.'],
    ['What is the long table?', 'After the Dry Year nine people met on the stage of the ruined opera house to divide the salt. In the game it is eight battles in a row, against the other commanders.'],
  ]],
  ['Playing', [
    ['Which side should I start with?', 'The Tern Compact. Its first mission teaches the basics and its units forgive mistakes. Try the Kiln Union next if you like pushing forward, or the Drift if you like getting away with it.'],
    ['What beats what?', 'Rifles beat rocket teams. Rocket teams beat tanks and aircraft. Tanks beat vehicles and buildings. Flak beats aircraft and infantry. Artillery beats buildings and outranges turrets, though a Gun pit can answer it. Mix at least two kinds and keep the soft ones behind.'],
    ['Why has my hauler stopped?', 'It only works beds inside the ring of one of your bases, and the beds there may be empty. Take a squad to a new bed and build a Command next to it. Or build an Exchange, or capture a brine well.'],
    ['How do I defend my base?', 'Turrets first, two or three together, with enough power to run them. They hit ground and air. Put a Bunker in front, which brings its own crew. From the factory onwards you also get a Gun pit for artillery that sits out of reach, and one defence only your side can build.'],
    ['Is infantry any good?', 'They do the jobs machines cannot, and they do them without being told. Rifle squads pick lithium out of wrecks and claim empty wells, derricks and forts nearby. Rocket teams bury mines where they stand. Capture teams find the next thing to take. Marksmen climb into empty blocks, Furnace crews hunt infantry and Sappers creep off to blow up buildings.'],
    ['How do I stop them wandering off?', 'Select the squad and tap Hold. It stays put until you give it another order.'],
    ['What are the green rings on the ground?', 'Wrecks. Any infantry that walks over one collects a fifth of what the machine cost, whoever it belonged to. They sink after a minute or so. Small red rings are your own mines, which the enemy cannot see.'],
    ['How do helicopters carry troops?', 'Leave one at your base and idle infantry climb aboard by themselves. Then tap a spot on the map. It flies there, sets everyone down and waits. Bring it home and it fills up again.'],
    ['What are the special defences?', 'The Compact has the Mirror post, a long beam that cuts tanks open. The Union has the Furnace vent, short fire that stops a rush. The Drift have the Buried nest, three rockets nobody can see until they fly.'],
    ['Are defences worth the lithium?', 'Yes. A group of turrets with power will usually beat an attack that cost several times as much. They mend themselves when left alone for eight seconds. They lose to artillery, superweapons and blackouts, so do not rely on them alone. In a long battle, salt gets into everything: from fourteen minutes on, every defence on both sides takes a little more damage each minute.'],
    ['Why did my turrets stop?', 'No power, or a Blackout. Turrets, Mirror posts, Furnace vents and Gun pits need power. Bunkers and Buried nests do not.'],
    ['How do I build a second base?', 'Send any ground squad to the spot, open Build and choose New base. It has to be well away from your other base and from enemy buildings.'],
    ['How do I see what a unit does during a battle?', 'Tap the i on its card, or hold the card down.'],
    ['Why is the map different every time?', 'The salt moves. Every battle rolls new ridges, brine, beds and ruins, and both sides always get the same ground. Missions keep their story and their places, but what lies between them shifts.'],
    ['What are the pale, cracked patches?', 'Thin crust over old brine. Vehicles wear it down, heavy ones fastest, and when it goes it takes whatever is on top with it. The hole stays for the rest of the battle and only hover units can cross it. You can use that.'],
    ['How do hidden units work?', 'Units marked as hidden cannot be seen until they fire. Scouts and most defences find them from close by. The Drift can hide a rocket nest the same way, and it stays hidden until it fires or somebody walks onto it. The Compact marksman is hidden only while still.'],
    ['How do I earn powers?', 'Destroy enemies to earn command stars, then spend them under Powers. Every side has its own list, from a quick look at the map up to a wide lane of bombs.'],
    ['How many missions are there?', 'Twenty-one, seven for each side, each on Easy, Normal or Hard. There is also skirmish on twelve maps, the long table, and battles with friends.'],
    ['Can I play with friends?', 'Yes, up to four of you, against each other or together against the computer. Choose Play with friends, create a game and send the link. Everybody needs an internet connection and the same version, so reload the page first.'],
    ['Are my games saved?', 'Yes, in the browser you play in, every 15 seconds and when you leave. There are three slots of your own as well. Clearing your browser data clears them.'],
    ['It is slow or my phone is hot.', 'Open Settings and set Graphics to Light.'],
  ]],
];

// the four nobody put in charge: [face, name, side, words]
const OTHERS = [
  ['reyl', 'Commodore Reyl', 0, ['Forty-one sorties so far. She has asked for more every morning. The ground crews say she lands with her bays empty even on days when she was only sent to look.', 'On the night the army left, Vask ordered every wing east. Reyl says the radio was bad. Six aircraft stayed with her at the causeway. When the shore had fallen she was heard asking the tower for the next grid.']],
  ['marr', 'Ilse Marr', 1, ['Second furnace, Ironmouth. Her husband Jon was one of the nine at the listening post. They sent her a coat, and it was not his.', 'She found a man in a cellar in the Old town who said he had been there. She was down there for two hours. She came up and washed her arms at the pump and went back to the line. She did not say what he had told her.']],
  ['wick', 'Doctor Wick', 2, ['He keeps a flat-bottomed boat at the middle crossing with six beds and a lamp. He was a Compact surgeon in the Dry Year. Sollen is the only person who has got him to talk about it.', 'He has worked on people while their own side was shelling the boat. He keeps a bucket for insignia. By the signing it was full and he had started on a second.']],
  ['sollen', 'Sollen', 1, ['The Union board sent him to find out who was responsible for the post crew. He was given a week, a car and a folder.', 'He has interviewed three hundred people. He has the times, the grid squares, the names of the dead and what each of them had in their pockets. He was at the treaty table, because he had found two signatures on it that he could not match to anyone in the room.']],
];

// what else is standing about, added to each place
{ const MORE = {
  flats: [['The cannery', 'At one end of the only road. The last shift packed on the day the sea went. The tins are in a heap by the door, unlabelled. People have opened some. It is fish.'], ['The town sign', 'It has a fish on it. The post has been straightened recently.']],
  causeway: [['The net racks', 'Dry for seventy years. On some mornings the lowest line is wet.']],
  canyon: [['The ore cars', 'A line of them on the short track, loaded. The mine closed before the track was laid.']],
  oldtown: [['The screens', 'Containers stacked two high across the junctions, and canvas hung from poles where there were no containers. They were put up against marksmen. Every one of them is on the side facing the town.'], ['The queue', 'A row of water cans along the kerb, each with a name on tape. The pump has been dry since the first week. Somebody moves the cans up.']],
  basin: [['The salt houses', 'Sawn blocks, no mortar. The blocks have grown together. In the oldest one you can no longer find the door.'], ['The small line', 'Track sixty centimetres wide, in sections you can carry. It is a little longer every survey.']],
  glass: [['The white wall', 'Four people and a pram, in black, on a wall bleached by the flash. Holm had it measured. The pram is moving at about a hand a year.']],
  spires: [['The pigeon holes', 'Rows of them cut above the doors. There have been no birds here in living memory. The holes are kept clean.'], ['The round doors', 'A stone wheel beside each entrance, rolled across from the inside. Eleven are shut.']],
  crossing: [['The reed houses', 'An odd number of arches. Everybody knows that. A family at the far bank built one with six, and they are very well, and nobody has seen them outside it.']],
  terraces: [['The rakes', 'Left standing in the pans at the end of a shift, handles east. In the morning they are handles west.']],
  pass: [['The huts', 'Built by both sides out of the same boards. There is a stove in each. You will find it warm.'], ['The cableway', 'Boxes of shells went up it and the dead came down. The last car up is still up there. It rang the bell in February.']],
  icebed: [['The pipes', 'They run on legs beside the road, because anything buried here melts its way down. They carried hot water to the flats. Lay a hand on one.'], ['The last cart', 'One cart of coal kept by the gate with the date painted on. It is full. It was full last year and it had been burned.']],
  capital: [['The bucket chain', 'Women clear the avenue by hand, brick by brick, in a line four hundred long. They began in the Dry Year. Nobody hired them.'], ['The fronts', 'Whole streets where only the front wall is standing. There are lights in some of the windows.']],
}; for (const p of PLACES) if (MORE[p[0]]) p[6] = [...(p[6] || []), ...MORE[p[0]]]; }
// the four that got up: [unit, words]
const RISEN = [
  ['ferry', 'Due at Port Sable at 19:24 on the night the water went. It came out from behind the Drift camp on eight legs with its cabin lights on. The Union shot it until it stopped. There were a hundred and twelve tickets in the purser\'s box, clipped for that evening.'],
  ['eye', 'Rook built a mirror to look down through the ice. The stand was only a stand. One evening it lifted one foot and put it down somewhere else, and turned the glass towards the people who were shooting at it. He says he would know if he had designed legs.'],
  ['nine', 'Furnace nine at Ironmouth went cold the week the listening post was lost. Nine coats were hung on its rail. On the night the army left it was found to be lit, and then it was found to be standing in the yard.'],
  ['bell', 'It came up through the floor of the old capital while the ink was wet. It is a bell, or it is the inside of one. Everything there had been hearing it since the third of March. All three armies fired on it together, for about eleven minutes. It is the only thing they ever did together, and Sollen has it down as a crime.'],
];
