// Salt Meridian: the world. Words only. Numbers on the guide page come from data.js, so they always match the game.
const PAST = [
  ["71 years ago", "They pump out the sea", "There was a government back then, called the Republic. It found lithium under the seabed, built an enormous pump and drained the whole sea to get at it. The fishing towns were told in a letter."],
  ["68 years ago", "The bombs", "Digging was slow, so the Republic started using nuclear bombs to blast the lithium up out of the seabed. It worked. They used four. The people who lived nearby were told to stay indoors."],
  ["62 years ago", "The line", "Somebody decided the empty seabed needed a border. Two teams started from opposite ends, painted a line towards each other and missed by four kilometres. They'd used different maps. People have been arguing over the gap ever since."],
  ["30 years ago", "The Dry Year", "The easy lithium ran out and so did the money. Then the rain stopped, because there was no sea to make any. Whole towns packed up. The ministers left on a train and nobody else was allowed on it."],
  ["28 years ago", "Everyone sorts themselves out", "The coast cities kept the best lithium beds that were left and called themselves the Tern Compact. The foundry workers at Ironmouth kept the factory going and called themselves the Kiln Union. Three thousand families didn't have the right papers for either, so they stayed in their trucks. People call them the Drift."],
  ["This year", "Nine people go missing", "Nine Union workers disappeared from a listening post near the line. The Union blamed the Compact. The Compact said it hadn't touched them, and nobody believed it."],
];

const PLACES = [
  ['causeway', "Causeway", 92, 168, "The last road the Republic built. It was supposed to cross the whole seabed and they ran out of money after nine kilometres. The richest lithium beds left are on either side of it, so everybody wants it.", "Shallow black water with a road running through it.", [["The lighthouse", "It used to stand on the shore. Kids from Port Sable dare each other to climb it."], ["The number 9 bus", "The driver took a wrong turn in the fog. Everyone got out. He still gets teased about it."], ["Mangrove", "Dead for years. A few have started growing again and nobody's sure why."], ["The net racks", "From when there was fishing here. Somebody's grandad won't let them be taken down."]]],
  ['crossing', "Three crossings", 118, 330, "A marsh with three places shallow enough to drive across. Doctor Wick keeps his clinic boat here because sooner or later everyone has to come through.", "Reeds, mud and houses on stilts.", [["The lantern tree", "People hang a lamp here for someone who hasn't come home. There are a lot of lamps."], ["The clinic boat", "Six beds. Wick has treated soldiers from both armies in it at the same time and made them hold each other's drips."], ["Black willow", "It likes wet feet. If you see one, don't drive next to it."], ["The reed houses", "Drift families built these. They come apart and fit on a truck."]]],
  ['terraces', "Terraces", 176, 388, "Salt gardens cut into the hillside by hand. The Union gets most of its lithium here now, and keeps its offices here too.", "Red earth and white heaps of salt, in rows.", [["The scales", "Workers used to be paid in salt, and this is where it was weighed. The scales were wrong, and everyone knew."], ["The gardener", "A statue of a man with a rake. People pat his knee for luck, so his knee's shiny."], ["Olive trees", "The olives are far too salty to eat. Bo eats them."], ["The rakes", "The gardeners leave them standing up at the end of a shift so nobody treads on one."]]],
  ['flats', "Open flats", 235, 231, "Miles of flat white ground. The two halves of the painted line miss each other here, so both sides think the middle's theirs. The nine went missing from here.", "White ground, a red line and nothing else.", [["The Constance", "A car ferry that was at sea when the water went. They got the passengers off with ladders."], ["The survey camp", "Where the northern paint team worked out they'd missed. The chairs are where they threw them."], ["Tumbleweed", "It isn't from round here. It came in on somebody's truck."], ["The cannery", "There's still fish in some of the tins. Nuri ate one for a bet and was ill for a week."], ["The town sign", "It says the sea is 200 metres away."]]],
  ['oldtown', "Old town", 170, 226, "Nine thousand people lived here until the Dry Year. They thought they'd be back in a week, so most of them left everything. Sabe grew up at number nineteen.", "Cobbles, tram lines and houses with the furniture still in.", [["The clock tower", "It stopped the day the power went off. Both armies have shot at it to see who could hit it."], ["Tram 4", "It fell over when they tried to use it as a barricade."], ["Plane trees", "Planted by the council. The council also planted a sign asking people not to climb them."], ["The screens", "Sheets and shipping containers across the street so snipers can't see down it. People still run."], ["The queue", "Water cans in a line outside the pump, with names on. The pump's been dry for weeks. Nobody wants to lose their place."]]],
  ['canyon', "Red canyon", 268, 182, "There was a river here once. Now it's the quickest way to move fuel without being seen from the air, so the Union uses it and the Drift watch them do it.", "Red cliffs, oil drums and stranded barges.", [["The waterwheel", "It hasn't turned in seventy years. A family of four lives in it."], ["The span", "Half a bridge. The other half was in next year's budget."], ["Thorn", "The only thing that grows here. It'll go straight through a tyre."], ["The ore cars", "Full of rock. The mine closed on a Friday and nobody came in to empty them."]]],
  ['basin', "Broken basin", 256, 300, "The biggest crater the Republic left. This is where they tested the first bomb, and the four wells are what came up afterwards. What comes up is thick with lithium. It's been rising since spring.", "Yellow ground that stinks of eggs.", [["The two ferries", "The Ada and the Ida. The captains were sisters."], ["The diver", "A bronze statue from the harbour at Ost. Somebody stole it, got this far and gave up."], ["Glasswort", "You can eat it. It tastes like salty grass, because it is."], ["The salt houses", "Blocks of salt stacked up like bricks. Cool in summer. You can't use one in the rain, but there isn't any rain."], ["The small line", "A little railway for shifting salt. The kids ride it."]]],
  ['glass', "Glass field", 318, 356, "A refinery caught fire here in the Dry Year and burned for ten weeks. Nobody could put it out. It got so hot that the ground melted.", "Black glass, warm underfoot.", [["Column six", "The last bit of the refinery still up. Forty-one people worked on it."], ["The staircase", "It went down to the control room. Don't go down it."], ["Burnt pines", "They fall over if you lean on them."], ["The white wall", "You can see where four people were standing when it went up. Their families come once a year."]]],
  ['spires', "The spires", 214, 454, "Pillars of salt, some as tall as a church. It's easy to hide in here, and easy to get lost, so the Drift use it and the armies don't like it.", "Pink pillars, packed close together.", [["The organ", "A row of pillars that hum when it's windy. It keeps people awake."], ["Flight 40", "A Compact aircraft that ran out of fuel and landed in one piece. The pilot walked home and got told off."], ["Wind grass", "It bends the way the wind usually goes. That's handy if you've lost your compass."], ["The pigeon holes", "People used to keep pigeons here, for eating."], ["The round doors", "Stone doors you roll shut from inside. Three families still live here and would like everyone to go away."]]],
  ['pass', "Cold pass", 268, 88, "The only road through the mountains. The Union built its earthquake machine at the top.", "Blue rock and deep snow.", [["The cable car", "It stopped halfway up with eleven people in it. They got down on a rope."], ["The shaft", "Where the Union dug for the hammer. It took four tries and the first three are still open, so watch your step."], ["Cairns", "People who died crossing. Travellers add a stone when they go past."], ["Black pine", "Good firewood. It spits."], ["The huts", "Soldiers from both sides sleep in these. There's an unwritten rule about leaving wood for the next lot."], ["The cableway", "It took shells up and brought the wounded down."]]],
  ['icebed', "Frozen bed", 172, 62, "A lake up in the hills that freezes solid every winter. Rook came here because the air's clear and there was nobody to complain.", "White ice and broken mirrors.", [["The ring", "The frame of Rook's mirror. Sixteen people died the first week it was switched on."], ["The seaplane", "It landed for one night and froze in. The pilot's still paying for it."], ["Ice flowers", "Frost, really. Stahl picks them for his wife and they've always melted by the time he's home."], ["The pipes", "They carry hot water down to the flats. People sleep against them in January."], ["The last cart", "The Union's spare coal. There's a list of who's had some."]]],
  ['capital', "Ironmouth", 338, 240, "The old capital, and the Union's home. Forty thousand people live round the foundry on one meal a day.", "Chimneys, wide roads and statues with no heads.", [["The opera house", "They roll steel in it now. The acoustics are terrible for that."], ["The ministers", "The workers melted the heads down to make saucepans. Bo has one."], ["Platform two", "Where the government got on its train. People still spit there."], ["Poplars", "Planted for a parade. There's a gap where a tank went through."], ["The bucket chain", "Women clearing rubble by hand, one brick at a time. They've done nine streets."], ["The fronts", "From the road it looks like a street. There's nothing behind it."]]],
];
const CITIES = [['Port Sable', 66, 98], ['Vellin', 61, 196], ['Cray Harbour', 57, 284], ['Ost', 72, 392]];

const SIDES = [
  { s: "Four cities on the coast: Port Sable, Vellin, Cray Harbour and Ost.", p: ["They've got the best lithium beds left. Lithium pays for the food, the lights and the hospital, and the beds are slowly running out.", "They're not bad people. They've got enough, their neighbours haven't, and they've stopped answering the phone about it."], h: "Use your aircraft and long beams to hit things before they reach you. A Mirror post will keep tanks off your doorstep. Your armour is thin, so don't let the Union get close." },
  { s: "Ironmouth, and the foundries round it.", p: ["When the government ran away the workers just carried on. They make good tanks, they look after each other, and nobody's been paid since harvest.", "They asked the Compact for a share of the beds. Then they asked again. Then nine of their people went missing."], h: "Put Furnace vents at your gate so nobody can rush you. Build a lot of tanks, keep Tinker trucks behind them and push forward together. Watch out for aircraft, and don't bother chasing the Drift." },
  { s: "Three thousand families who live in their trucks.", p: ["Neither side would have them after the Dry Year, so they keep moving. They fix things, trade things and now and then steal things. They know every road.", "They didn't want this war. It keeps driving through their kitchen."], h: "Hide Buried nests on the roads your enemy uses. Hit haulers and power plants, then leave before anyone turns up. You'll lose a fair fight, so don't have one." },
];

const PEOPLE = [
  "She learned to fly at nineteen, carrying food to the coast in a plane with no heating. She knows all her crews by name and keeps a list of the ones who've died. She doesn't sleep much.",
  "He wanted to build telescopes. The army paid better. He's kind to everyone he meets and has never once thought about who's at the other end.",
  "Twelve years in a watchtower with a flask and a notebook. She knows who's having an affair in three different camps. She saw where the nine went, and reported it, and nobody read the report.",
  "She started at fourteen, carrying rivets. She knows everybody's kids. She started this war over nine people, and she's lost a lot more than nine.",
  "He does the wages, the food and the guns. He can't say no to anyone, so he says yes and then panics.",
  "He's run the furnaces for thirty years and it's cost him his hearing. If you've had a bad day he'll sit you down next to the fire and not say much.",
  "Seventy-one. Born in the old town, on the road since he was a boy with his dad's ferry on a trailer. He tells long stories, and if you wait there's usually a point.",
  "Twenty-four. On the first night she stole seven haulers for a laugh, and there were nine people asleep in the back. They begged her not to tell. She's been trying to tell somebody ever since.",
  "She was a banker in Port Sable. She found out her own family's debt was on her books, took the keys to a company car and left. She says she's only here for the money.",
];

// what each kind of unit is for. [name, role key, group, words]
const CLASSES = [
  ['rifle', 'Rifle squad', "The cheapest squad. Good against rocket teams and for holding ground. They'll pick up scrap and claim empty buildings on their own. Tanks go straight through them."],
  ['rocket', 'Rocket team', "Use these against tanks and aircraft. They lay a few mines wherever they stop. They're slow to reload, so keep rifles in front."],
  ['eng', 'Capture team', "They don't carry guns. Stand them next to a well, a mast or an enemy building for six seconds and it's yours. Everyone shoots at them first."],
  ['spec', 'Specialist', "Each side has its own. The Compact gets a sniper, the Union a flamethrower and the Drift a bag of explosives."],
  ['scout', 'Scout', "Fast, sees far and finds hidden units. Always take one when you attack the Drift."],
  ['apc', 'Carrier', "Moves infantry quickly and stops them getting shot on the way."],
  ['tank', 'Battle tank', "The one you'll build most of. Good against vehicles and buildings. Can't hit aircraft."],
  ['flak', 'Flak', "Shoots down aircraft and is nasty to infantry. Tanks don't care about it."],
  ['support', 'Support', "The Compact and the Union get a repair truck. The Drift get a hidden tank hunter."],
  ['howitzer', 'Artillery', "Outranges turrets. It can't hit anything close, so put something in front of it."],
  ['heavy', 'Heavy', "Your biggest unit. You'll need a Laboratory and a lot of lithium. Don't send it alone."],
  ['gunship', 'Gunship', "Flies over anything and kills vehicles. Keep it away from flak and air towers."],
  ['bomber', 'Bomber', "One pass, one building gone. Deal with the air towers first."],
  ['lift', 'Airlift', "Carries eight squads over anything. It has no guns."],
];

const STORY = {
  warden: "City police, mostly. A month ago they were giving out parking fines.",
  skylance: "They were made from ships' distress flares, since nobody needed those any more.",
  surveyor: "They measure land for a living. It turns out if you stand somewhere with a clipboard long enough, people leave.",
  marksman: "Bird watchers. They're patient, they own good binoculars, and there haven't been any birds to look at.",
  plover: "Beach patrol buggies. Some still have the surfboard racks.",
  eider: "It used to be the Cray Harbour ferry. You had to buy a ticket.",
  heron: "It floats on air, so it can cross water. The crews get seasick.",
  gannet: "An anti-aircraft gun on wheels. The crew play a lot of cards.",
  teal: "Two mechanics and a crane. They'll complain about how you drove it.",
  longline: "Rockets that can hit a house from two towns away. The crews never see what they hit, and most of them don't ask.",
  lancer: "Rook made it for cutting stone. It cuts tanks as well.",
  kestrel: "Vask's pride and joy. The pilots paint their kids' names on them.",
  albatross: "It was built to drop water on forest fires.",
  pelican: "An air ambulance. They took the beds out to fit more soldiers in and they put them back in on the way home.",
  stoker: "Foundry workers with rifles. Twenty at a time, because that's how many fit on the bus.",
  breaker: "Demolition crew. The gun was for knocking down chimneys.",
  foreman: "Walks into a building, starts telling people what to do, and they do it.",
  furnace: "Stahl's own crew. They go in when nothing else has worked. They don't like talking about it.",
  cinder: "A coal van with some armour on it. It's still got the phone number on the side.",
  kettle: "A boiler on tracks with room for five squads. In summer they beg to walk.",
  hammer: "They've been making the same tank for twenty-six years. It wasn't very good to begin with, but they've got it right now.",
  clinker: "Four guns on a tractor. The crews shout even when they're indoors.",
  tinker: "Retired welders who couldn't stand being at home.",
  bellows: "The barrel's a piece of factory chimney. Everybody within a mile knows when it's gone off.",
  anvil: "The biggest tank anyone's built. It took all winter and nobody was paid for it.",
  magpie: "Bits of crashed Compact aircraft welded together. The seats are off a tram.",
  smelter: "It drops molten metal. The pilots don't go to the pub with the others afterwards.",
  crane: "The big crane from the turbine hall, with rotors on. It shouldn't work.",
  walker: "Drift teenagers, mostly. They grew up walking next to the truck.",
  needler: "Small rockets made out of water pump parts in the back of a van.",
  talker: "Give one a clean shirt and a lanyard and they can get into anywhere.",
  sapper: "They dig wells. They already had the explosives.",
  skink: "Two seats and a big engine. Nuri's rolled three of them.",
  caravan: "Somebody's home. The curtains are real.",
  jackal: "A gun off one truck on the frame of another. Quick, loud and held together with wire.",
  dustdevil: "A pickup with an anti-aircraft gun bolted on, and somebody's cousin holding on to it.",
  mirage: "It parks, throws a sheet over itself and waits for a tank to go past.",
  longthrow: "Fires once and drives off before anyone's worked out where it came from.",
  hornet: "Six rockets on one switch. There used to be a safety catch.",
  wasp: "A crop duster engine, a kitchen chair and two rocket tubes.",
  nightjar: "A glider. They turn the engine off and come in quietly, so you don't hear it until after.",
  swift: "It did weddings and funerals. The seats are still velvet.",
  hauler: "Every side uses the same one, which is why they're always getting stolen. It drives itself. The horn doesn't work on any of them.",
  truck: "Medicine and blankets. The drivers volunteered."
};

const BSTORY = {
  hq: "A radio, a map table and a kettle. Everything else gets built around it. Haulers won't go further out than the ring.",
  gen: "There's no shortage of sun. Somebody has to wipe the salt off every morning.",
  depot: "Haulers tip the salt in one end and lithium comes out of the other. Everything you build is paid for here.",
  barracks: "Bunks, a stove and a medic. It smells of socks.",
  bunker: "Thick concrete, and four squads who've been told to stay in it.",
  mirror: "Leftover glass from Rook's big mirror. It'll cut a tank in half from a long way off.",
  vent: "A pipe from the foundry that blows fire out of the ground. It was an accident at first.",
  nest: "Three rockets under a sheet with some salt on top. Sabe remembers where they all are. Usually.",
  gunpit: "A big gun in a hole. Bo works out the range with a pencil and his tongue sticking out.",
  turret: "It'll shoot at anything that moves. You do have to keep the power on.",
  aatower: "These went up quickly once people saw what the bombers did.",
  factory: "It makes tanks. A lot of these used to make washing machines.",
  pad: "A painted circle and a man with two torches.",
  lab: "Where the clever ones work. There's usually something on fire.",
  market: "A bank. The war's been very good for it.",
  super0: "Rook's mirror. It takes all the sunlight for miles and burns a line across the ground with it.",
  super1: "A huge weight dropped down a deep hole. It causes an earthquake somewhere else.",
  super2: "They found out how to start a salt storm. It strips paint, and people.",
  block: "Old flats. Six squads can fit inside and shoot out of the windows. Somebody's toothbrush is usually still there.",
  well: "An old Republic well. There's money in it, so there's normally someone shooting at it.",
  mast: "Whoever has it can see for miles. The radio station plays the same six songs.",
  works: "An old garage. Hold on to it and your vehicles get fixed.",
  rig: "The Republic's oil derrick. It pumps lithium these days, and a lot of it.",
  battery: "A big gun that used to guard the harbour. Capture it and it's yours.",
  clinic: "Four doctors who'll treat anyone. They'd like you to stop."
};

const FAQ = [
  ['The world', [
    ["Why's it called Salt Meridian?", "It's the name of the painted line down the middle of the seabed. Most of the fighting happens around it."],
    ["What are they fighting over?", "Lithium. It pays for food, heat and tanks. The Compact has the best beds and the Union can't feed its people. The Drift just want somewhere to park."],
    ["What's lithium got to do with the sea?", "It was under the sea. The Republic pumped the water out to dig it up. It's what your haulers are collecting."],
    ["What happened to the nine?", "They were hiding in the back of some haulers when Nuri stole them. They're alive, or most of them are. Play all three sides to see who knew."],
    ["Why does the sea come back?", "The Republic pumped it out seventy years ago and the old pump's worn out. The wells have been rising since spring. Rook noticed and told Vask. When the sea comes back it covers every lithium bed there is."],
    ["Where did the bombs come from?", "The Republic used them for mining. A nuclear blast throws up more lithium than ten years of digging, and nobody can go near it for a while. Three were never used, and each side ended up with one. They've all sworn they'd never fire it."],
    ["What are the big walking machines?", "People got desperate and put legs on things. The ferry's the Drift's, the mirror's Rook's and the furnace is Stahl's. The last one is the old sea pump, torn loose. Nobody meant to do that."],
    ["Is it one war or three?", "One. You see it from each side. When you win a mission on one side it can change a mission on another."],
    ["What's the long table?", "Eight battles in a row against the other commanders."],
  ]],
  ["Playing", [
    ["Which side should I start with?", "The Tern Compact. Its first mission teaches the basics and its units forgive mistakes. Try the Kiln Union next if you like pushing forward, or the Drift if you like getting away with it."],
    ["What beats what?", "Rifles beat rocket teams. Rocket teams beat tanks and aircraft. Tanks beat vehicles and buildings. Flak beats aircraft and infantry. Artillery beats buildings and outranges turrets, though a Gun pit can answer it. Mix at least two kinds and keep the soft ones behind."],
    ["Why has my hauler stopped?", "It only works beds inside the ring of one of your bases, and there might be nothing left there. Take a squad to a new bed and build a Command next to it. Or build an Exchange, or capture a brine well."],
    ["How do I defend my base?", "Turrets first, two or three together, with enough power to run them. They hit ground and air. Put a Bunker in front, which brings its own crew. From the factory onwards you also get a Gun pit for artillery that sits out of reach, and one defence only your side can build."],
    ["Is infantry any good?", "Yes. They get on with jobs by themselves. Rifle squads pick lithium out of wrecks and claim empty wells, derricks and forts nearby. Rocket teams bury mines where they stand. Capture teams find the next thing to take. Marksmen climb into empty blocks, Furnace crews hunt infantry and Sappers creep off to blow up buildings."],
    ["How do I stop them wandering off?", "Select the squad and tap Hold. It stays put until you give it another order."],
    ["What are the green rings on the ground?", "Wrecks. Any infantry that walks over one collects a fifth of what the machine cost, whoever it belonged to. They sink after a minute or so. Small red rings are your own mines, which the enemy can't see."],
    ["How do helicopters carry troops?", "Leave one at your base and idle infantry climb aboard by themselves. Then tap a spot on the map. It flies there, sets everyone down and waits. Bring it home and it fills up again."],
    ["What are the special defences?", "The Compact has the Mirror post, a long beam that cuts tanks open. The Union has the Furnace vent, short fire that stops a rush. The Drift have the Buried nest, three rockets nobody can see until they fly."],
    ["Are defences worth the lithium?", "Yes. A group of turrets with power will usually beat an attack that cost several times as much. They mend themselves when left alone for eight seconds. They lose to artillery, superweapons and blackouts, so don't rely on them alone. From fourteen minutes on, every defence on both sides takes a little more damage each minute."],
    ["Why did my turrets stop?", "No power, or a Blackout. Turrets, Mirror posts, Furnace vents and Gun pits need power. Bunkers and Buried nests don't."],
    ["How do I build a second base?", "Send any ground squad to the spot, open Build and choose New base. It has to be well away from your other base and from enemy buildings."],
    ["How do I see what a unit does during a battle?", "Tap the i on its card, or hold the card down."],
    ["Why is the map different every time?", "Every battle rolls new ridges, brine, beds and ruins, and both sides always get the same ground. Missions keep their story and their places, but what lies between them shifts."],
    ["What are the pale, cracked patches?", "Thin crust over old brine. Vehicles wear it down, heavy ones fastest, and when it goes it takes whatever is on top with it. The hole stays for the rest of the battle and only hover units can cross it. You can use that on people."],
    ["How do hidden units work?", "Units marked as hidden can't be seen until they fire. Scouts and most defences find them from close by. The Drift can hide a rocket nest the same way, and it stays hidden until it fires or somebody walks onto it. The Compact marksman is hidden only while still."],
    ["How do I earn powers?", "Destroy enemies to earn command stars, then spend them under Powers. Every side has its own list, from a quick look at the map up to a wide lane of bombs."],
    ["How do I use the bomb?", "It's in Powers, late in a battle. You need 15 minutes on the clock, a working superweapon, 5 stars earned in that battle and 12,000 lithium. It kills everything in a circle about 15% of the map, your own side included. Everyone gets 20 seconds of warning, and destroying the superweapon in that time stops it. The ground stays deadly for a minute, then a lot of new lithium comes up. You get one per battle. The computer never uses it."],
    ["How many missions are there?", "Twenty-one, seven for each side, each on Easy, Normal or Hard. There is also skirmish on twelve maps, the long table, and battles with friends."],
    ["Can I play with friends?", "Yes, up to four of you, against each other or together against the computer. Choose Play with friends, create a game and send the link. Everybody needs an internet connection and the same version, so reload the page first."],
    ["Are my games saved?", "Yes, in the browser you play in, every 15 seconds and when you leave. There are three slots of your own as well. Clearing your browser data clears them."],
    ["It is slow or my phone is hot.", "Open Settings and set Graphics to Light."],
  ]],
];

// the four nobody put in charge: [face, name, side, words]
const OTHERS = [
  ['reyl', "Commodore Reyl", 0, ["Vask's best pilot, and she'll tell you so. She joined up because she likes flying and she still likes it, which worries her.", "On the last night Vask told everyone to land. Reyl stayed up with five others and circled the plant until it was over. She never fired."]],
  ['marr', "Ilse Marr", 1, ["A welder at the second furnace. Her husband Jon was one of the nine. She's been to every meeting, asked everybody, and gone out looking on her days off.", "They told her he was dead and gave her his coat. She didn't sign for it."]],
  ['wick', "Doctor Wick", 2, ["He runs a clinic on a flat boat at the crossings. He used to be a Compact army surgeon. He walked out one morning with a bag of instruments and they let him go.", "He's treated Union, Compact and Drift. He says they all ask for their mums."]],
  ['sollen', "Sollen", 1, ["He works for the Union board and does the paperwork when somebody dies. He writes every letter to the families himself, by hand.", "He wrote nine of them on the second day of the war. He's still trying to work out how to take them back."]],
];

// the four big machines: [unit, words]
const RISEN = [
  ['ferry', "Sabe's father's ferry. It sat on a trailer for seventy years, and then some of the younger lot gave it legs and rockets. Sabe thinks it's ridiculous. He cried when it stood up."],
  ['eye', "Rook's mirror has to follow the sun, so he gave it legs. He didn't think much about what would happen if somebody hit it. The off switch is on the top."],
  ['nine', "Number Nine furnace. Stahl's crew put it on legs in case anyone ever got as far as the gate. It'd only been tested as far as the end of the yard."],
  ['bell', "The pump that drained the sea, still running after seventy years. When the ground gave way it tore loose and came up through the floor with the whole sea behind it. All three armies shot at it. It was the first thing they'd done together."],
];
