// Salt Meridian: the world. Words only. Numbers on the guide page come from data.js, so they always match the game.
const PAST = [
  ['90 years ago', 'The sea leaves', 'The Republic turned three rivers inland to grow cotton. The Inner Sea took nineteen years to notice, and then it was gone. Fishing boats sat down on the mud and never got up. Under the crust it left brine: boil it and you get lithium, catch the steam and you get water you can drink.'],
  ['62 years ago', 'The line is drawn', 'Two survey teams walked from opposite shores to mark a meridian for a railway. They missed each other by four kilometres. The railway was never built, but both halves of the line are still on every map, and people have been shot over the gap.'],
  ['30 years ago', 'The Dry Year', 'The taps stopped in the capital. The government left by train on a Tuesday and told the station master it was a holiday. The old town emptied in nine days. In the foundries, forty thousand people turned up for work on Wednesday, because nobody had told them not to.'],
  ['28 years ago', 'Three answers', 'Four coastal cities signed a compact to guard the evaporation beds that fed their taps. The foundry workers voted to keep the foundries. The families with no city pass and no works card packed what they owned and kept driving.'],
  ['This spring', 'The listening post', 'The Kiln Union bolted a radio post onto Compact salt. The Compact sent a complaint, then an army. The Drift borrowed haulers from both. Everyone met at the gap in the old meridian line, because that is where the road goes. Nobody has moved it since.'],
];

const PLACES = [
  ['causeway', 'Causeway', 92, 168, 'The last road the Republic finished. It runs over the brine to the far shore, and it is one lane wide, so everybody who ever wanted to cross has met somebody coming the other way.'],
  ['crossing', 'Three crossings', 118, 330, 'Marsh, reeds and three places shallow enough to drive. Medicine goes out this way and rumours come back. The Drift know a fourth crossing. They will say so, but they will not say where.'],
  ['terraces', 'Terraces', 176, 388, 'Stepped salt gardens, cut by hand when salt was worth more than lithium. The Union put four exchanges here and a ledger in each. The view is lovely. The accounting is not.'],
  ['flats', 'Open flats', 128, 238, 'Nothing to hide behind for forty kilometres. Drivers like it. Infantry have a different word for it.'],
  ['oldtown', 'Old town', 196, 236, 'It had a name, painted on the station sign. Somebody stole the sign. Curtains still hang in some of the windows, and Sabe Orun was born on the street behind the clinic.'],
  ['canyon', 'Red canyon', 268, 182, 'The old river bed, dry since the cotton years. The Union runs its fuel through here because the walls hide the convoys. The walls also hide everybody else.'],
  ['basin', 'Broken basin', 256, 300, 'Where the sea was deepest, so where the brine is thickest. Four wells, two dead towns and a crack down the middle that is wider every year.'],
  ['glass', 'Glass field', 318, 356, 'A refinery burned here in the Dry Year, for eleven weeks. The crust melted and set. It rings when you walk on it, which is why the Drift go barefoot.'],
  ['spires', 'The spires', 214, 454, 'Pillars of salt as tall as chimneys. Wind goes through them in chords. Compact pilots will not fly it at night and say it is because of the updraughts.'],
  ['pass', 'Cold pass', 268, 88, 'The only way out to the north that a tank can manage. The gravel moves by itself now and then. That is the Deep hammer being tested somewhere below.'],
  ['icebed', 'Frozen bed', 172, 62, 'High, bright and frozen hard for five months. Perfect for a very large mirror, as Doctor Rook pointed out in a letter that nobody answered in time.'],
  ['capital', 'Ironmouth', 338, 240, 'The old capital. The ministries are canteens now and the opera house is a rolling mill with excellent acoustics. Forty thousand people live here and every one of them can weld.'],
];
const CITIES = [['Port Sable', 30, 92], ['Vellin', 24, 186], ['Cray Harbour', 36, 286], ['Ost', 44, 398]];

const SIDES = [
  { s: 'Four thirsty cities with very good paperwork', p: ['The Compact is a water agreement that grew an air force. Port Sable, Vellin, Cray Harbour and Ost drink what the evaporation beds give them, and none of the four has more than eleven days in the tank. Everything else about the Compact follows from that number.', 'They have few people and good workshops, so they build machines that keep people alive: tanks that float, rockets that steer, beams that cut from a long way off. They name everything after shore birds. The birds left with the sea, and somebody felt they should be on something.', 'Ask a Compact officer what they are fighting for and you will get a figure in litres.'], h: 'See first, shoot first and cross where nobody else can. The armour is thin, so do not stand and trade blows with the Union.' },
  { s: 'Forty thousand workers who kept the keys', p: ['When the Republic left, it owed the foundries nine months of wages. The workers took the foundries instead. There is no president and no flag older than thirty years. There is a board, elected by shift, and the night shift votes as a block.', 'The Union makes nearly everything on the salt, including most of what is fired at it. What it cannot make is water. That comes over the line from Compact beds, at a Compact price, and the price went up again in the winter.', 'Their machines are named after tools and kitchen things, because they are built by people who use both. Nothing is thrown away. There are Hammers in service with parts from the first one.'], h: 'Slow, thick and frightening. Build a wall of armour, keep Tinker trucks behind it and roll forward. Watch the sky, and do not chase the Drift.' },
  { s: 'The people the maps left out', p: ['On the coast you needed a city pass. In Ironmouth you needed a works card. Some three thousand families from the old town had neither, so they stayed in their trucks. Their grandchildren were born in the same trucks, which by now have had every part replaced twice.', 'The Drift own no land and claim none. They object to the lines. They trade, carry, fix, smuggle and borrow, and they do keep a record of what they borrow, in the hope of being asked nicely one day.', 'They look disorganised. Each family has a caller, the callers talk every night on the radio, and the whole Drift can turn round before breakfast.'], h: 'Be somewhere else. Hidden units, quick tanks and rockets by the dozen. Hit the haulers and the power, then leave. In a fair fight you lose.' },
];

const PEOPLE = [
  'Vask flew the last water plane into Vellin during the Dry Year, at nineteen, with a cracked windscreen and no landing lights. She has run the air arm for sixteen years. There is a jar on her desk with eleven days of drinking water in it for one person. She does not explain it to visitors.',
  'Rook wanted to build a telescope. The Compact had money for mirrors only if they pointed down. He is polite to everyone, his own shells included, and truly upset when somebody breaks glass. The Union invented the Deep hammer before he did. He has read the plans twice and corrected them.',
  'Dray commands the watchtowers, and has written down what she saw every night for twelve years. She knows which Drift driver whistles and which Union sentry sleeps. Her soldiers grumble about the drills and then stay alive. Her file on Nuri Tal has a photograph in it. It is a good photograph.',
  'Holm runs armour, the night shift and, on most days, the Union. She started at fourteen carrying rivets. She did not want a war and says so in meetings. She wanted a cheaper pipe. When the answer came back as a price list, she went downstairs and asked how many Hammers were finished.',
  'Bo counts things: shells, wages, spoons. He took over the guns because the last quartermaster kept losing them. He talks about a barrage as weather and he hides in the canteen on pay day. His ledger of what the Drift have borrowed ran to nine volumes until it caught fire.',
  'Stahl was a boilerman in the opera house and still hums while he works. He keeps the furnace crews small, well fed and a long way from the ammunition. He is the gentlest man on the board. People find this out just after they have seen what he does for a living.',
  'Sabe was born in the old town and was thirty-one when it emptied. He has walked through every camp on the salt, usually uninvited, and he leaves things tidier than he found them. He counts his people out and he counts them back. He has not lost count yet.',
  'Nuri drives faster than the road allows, and there is no road. She learned rockets from a Union deserter and tactics from a goat. She treats the war as a race that somebody keeps ruining with shooting. Behind the noise she has brought home every crew that ever rode with her.',
  'Quill ran the foreign desk of a Compact bank until she worked out who actually kept the salt moving. She left with a coat, a calculator and the account numbers. She charges the Drift three percent, which they say is robbery, and she says that is a compliment.',
];

// what each kind of unit is for. [name, role key, group, words]
const CLASSES = [
  ['rifle', 'Rifle squad', 'The most people for the least lithium. They clear out rocket teams and hold ground. Tanks go through them.'],
  ['rocket', 'Rocket team', 'The answer to armour and to anything that flies. Slow to reload and soft, so keep rifles in front.'],
  ['eng', 'Capture team', 'No weapons. They stand beside a well, a mast or an enemy building for about six seconds and it is yours. Everybody shoots at them first.'],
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
  warden: 'City watch, before the war. They checked tickets on the water tram and broke up fights at the pumps. The Compact gave them better boots and a rifle, and kept the whistle. They walk their beat on the salt just as they did in Vellin, and they still ask people to move along before shooting.',
  skylance: 'The first Skylance was a rescue flare that followed boats. When the sea went there were no boats, and four hundred crates in a shed in Cray Harbour. Somebody taught it to follow engines. Teams work in pairs, one to aim and one to say sorry to the next crew for the noise.',
  surveyor: 'They trained to measure land, and they carry the same tripods the first teams took out sixty years ago. In Compact law a well belongs to whoever has a signed survey, so they sign one on the spot. It takes about six seconds. It would be quicker, but there is a second page.',
  marksman: 'Three to a team, picked for patience rather than aim. Most of them were bird counters on the old shore. They lie down, stop moving, and after a while the salt forgets they are there. They keep notes. The columns are headed Seen and Counted.',
  plover: 'A beach patrol buggy with a gun bolted where the lifebuoy went. Plovers run ahead of everything because the crews get bored behind it. Their listening gear was built to find leaking pipes, and it finds a man holding his breath just as well.',
  eider: 'The coast ferries had hover skirts long before the army did. When the water dropped too low for hulls, Port Sable moved its whole ferry fleet inland and painted it. Some Eiders still have the timetable screwed to the wall. Room for five squads, no standing past the yellow line.',
  heron: 'Rook\'s first idea that worked. A tank too light to win a shoving match, on a cushion of air, so it need not be there for the shove. Union crews call it the tea tray. They call it that until it comes at them across a brine pool they had marked as safe.',
  gannet: 'In the first month Union Magpies burned two water convoys, and Vask asked for something that could reach. The Gannet reaches further than any other gun truck on the salt. Its crews paint a small fish on the barrel for every aircraft. Three of them have had to start on the roof.',
  teal: 'Two mechanics, a crane arm and a kettle, on a boat that no longer needs water. Skiff crews are the most popular people in the Compact and know it. They have mended Union tanks after a battle, on the grounds that a broken thing is a broken thing. The Union sent a cake.',
  longline: 'Named after fishing gear, and used in much the same way: put it out far off, wait, pull. The rockets fly to a grid square rather than a target, so crews spend the day doing sums and seldom see what they hit. Their mess tent is very quiet and has the best chess on the salt.',
  lancer: 'A survey laser with the safety taken off. It was built to measure the gap in the meridian line, and on the first trial it cut a hillside in half. Rook wrote that the instrument was somewhat over-enthusiastic. The crew face away when it fires. So should you.',
  kestrel: 'Four aircraft to a flight, and the same four pilots for as long as they last. They fly low because the salt throws up heat they can lean on. Vask has a rule that nobody gets a second flight before the first is home. It costs battles now and then. She has never changed it.',
  albatross: 'A water bomber, built to put out refinery fires. The tanks come out, the racks go in, and it flies exactly as badly as it did before. Crews call it the bus. Each one still has the number of the fire station it came from painted under the cockpit.',
  pelican: 'It flew hospital runs down the coast for ten years. The stretcher rails are still there and squads hang their packs on them. Pelican pilots carry no weapon and have a long list of jokes about that. They have landed in worse places than any fighter pilot, and then waited.',

  stoker: 'Off the furnace floor and onto the salt in a week. Twenty to an order, because that is one shift, and a shift does not get split. They are paid by the day, they sing something dreadful, and they do not run. Running, they explain, is what you do when you have left the gas on.',
  breaker: 'The demolition gang. The gun is a wall-breaking charge on the wrong end of a drainpipe, with a shoulder pad from a football team that no longer exists. They stand close and hit hard. Anything with armour comes apart along the welds, and they know where the welds are because they did them.',
  foreman: 'A Foreman walks into a building, asks who is in charge, and does not wait for an answer. Six seconds later there is a new rota on the wall. They carry clipboards rather than guns. More than one Compact outpost has changed hands because nobody wanted to be the one to argue.',
  furnace: 'Six people from Stahl\'s own crew. The rig is a slag burner with a longer hose. They get called when somebody has gone into a building and will not come out. They hate the work, they are good at it, and by custom nobody in the canteen lets them pay for soup.',
  cinder: 'A coal delivery car with plate on the doors. It is not quick, but it goes through things that quick cars go round. The crews know every back road out of Ironmouth, from years of delivering at five in the morning, and they can tell a Drift camp by the smell of the stove.',
  kettle: 'It is a boiler on tracks with windows in it. The first one was built for pay clerks, who kept getting robbed. Five squads fit if they like each other. The windows open, and everyone shoots out of them at once, and from outside it does look like something boiling over.',
  hammer: 'The Union has built one tank for twenty-six years and has never stopped fixing it. Slab sides, one big gun, a bench seat out of a tram. A Hammer crew can change a track in eleven minutes and has opinions about yours. The factory stamps each one with the names of the shift that made it.',
  clinker: 'Four barrels on the tractor that used to clear ash. Nobody claims it is accurate. The idea is to put so much metal in the air that an aircraft has to fly through some of it. Crews go deaf in the left ear, always the left, and sit accordingly at dinner.',
  tinker: 'Retired welders, mostly, who were told to stay at home and did not. They drive up behind the Hammers with the crane out and the mask down and fix the tank while it is still firing. They tell the crew it was driven badly. The oldest Tinker is seventy-four and has asked for a faster truck.',
  bellows: 'The barrel is a section of the main chimney from the Number Two works. The board argued for a month about knocking it down and then voted to aim it. A Bellows shell takes so long to arrive that Bo leaves the tent, pours a coffee and comes back in time to hear it.',
  anvil: 'They wanted a tank that could not be stopped, and nobody mentioned that it also had to be started. An Anvil does twelve kilometres an hour with the wind behind it. It has two guns because the hull was wide enough. Two to an order. You feel them in your teeth before you see them.',
  magpie: 'The Union had no aircraft, so it built them from what had fallen on its side of the line. No two are the same. The early ones had Compact radios, and for a while both sides heard every word. Magpie pilots will not discuss how it flies, on the principle of not upsetting it.',
  smelter: 'A crucible with wings. It carries the last pour of the night shift in a lined tank and opens the bottom over the target. It flies low because it cannot fly high. Stahl inspects every one himself and pats it on the nose, which is the only cool part.',
  crane: 'It really is a crane, off the roof of the turbine hall, with rotors where the hook was. It used to move twelve-tonne castings, so eight squads are no trouble, though they are set down about as gently. The loading form still asks whether the cargo is fragile. Squads tick yes. It makes no difference.',

  walker: 'Every Drift child walks the salt before they drive on it, a full day out and back alone, with one bottle. So a Walker knows which crust will hold a person and which will hold a truck. They carry light rifles and lighter bags. They leave fires burning in camps they left hours ago.',
  needler: 'Needles are made in the back of moving trucks, from pump valves and fireworks. They are smaller than a proper rocket, so you fire more of them. The teams are often sisters, or neighbours, or people who owe each other money. They look for the soft part, and there always is one.',
  talker: 'A good Talker needs a clean shirt and a reason to be there. They are inspectors, cousins, the man about the pump. By the time somebody checks the list the locks are changed. The Drift are proud of them because a Talker who does the job well means nobody had to be shot.',
  sapper: 'Well diggers. They know how to go under a thing without it falling on them, and lately how to make sure it falls on somebody else. Six to a crew, hidden, no talking. They pick buildings when they can and do it at night, when the building is likely to be empty.',
  skink: 'Two seats, four wheels, and a frame Nuri says is mostly paint. Skinks started as a race between camps, and there is still a trophy, a teapot, currently missing. They draw fire for fun. If one goes past you at speed there is a great deal of trouble about a minute behind it.',
  caravan: 'It looks like a family wagon because it was one. There are pots on hooks and a child\'s height marked on the door frame. There are also six squads in the back being very quiet. Checkpoints wave it through. Those that do not have a surprising morning.',
  jackal: 'Built round a gun that fell off a Compact truck, in the sense that a Drift driver was standing on it at the time. It is too light to take a hit, so crews do not stay for one. Jackals circle in packs, bite and pull away, and argue on the radio the whole time about whose turn it is.',
  dustdevil: 'An anti-aircraft gun on the back of a pickup, with a gunner who has been told to hold on. Turning hard makes a cloud, and the cloud makes the next pilot guess. The gunners wear goggles and a great many scarves. The scarves are knitted by an aunt in the third family and nobody dares refuse one.',
  mirage: 'It parks. Then for hours it does nothing. A heat shield and a painted sheet make it look like the ground behind it, and Union drivers have parked next to one and had lunch. Mirage crews are the calmest people in the Drift, and quite tired of being asked to do the impression.',
  longthrow: 'It takes the crew forty seconds to stop, fire and start driving. They know because Nuri stands there with a watch. The shell is still in the air when they leave. Where it lands is somebody else\'s bad news, and by the time anyone has worked out where it came from, they are cooking.',
  hornet: 'Six rockets, one button, no way to fire only one. The rack was a beehive in the family who built it, and they still sell honey. When it goes off everybody nearby gets under something, friends too. Put a couple of racks behind a ridge and whatever was on the other side of it is a memory.',
  wasp: 'A crop duster engine, a chair and two tubes. Pilots are chosen by weight, so the best is sixteen stone of argument that he should be allowed. They fly under wires, under bridges and once through a Union car wash. There is not much of a Wasp to hit. If you do hit it, there is nothing left.',
  nightjar: 'A glider with a small bad motor that the pilot turns off for the last ten kilometres. It is painted the grey of the sky just after sunset. People below report hearing a sheet being shaken out, and then their factory is on fire. Nightjars have no lights, no radio and no second pass.',
  swift: 'It ran weddings. When families are camped a hundred kilometres apart somebody has to fetch the groom. Swift pilots never quite touch the ground, so you learn to jump on a word. The word is now. There is still confetti in the floor vents and it comes out under fire.',

  hauler: 'Every side drives the same hauler, a Republic model nobody has improved on. It finds the nearest bed inside the ring of a base, fills up and comes home by itself. Haulers have been stolen so often that some have been in all three armies. The crews see it as a change of canteen.',
  truck: 'Medicine, blankets and drivers who volunteered on the understanding that they would not be shot at. They are not soldiers, and they mention it. Nobody on the salt admits to firing on one, but there are holes in most of them.',
};

const BSTORY = {
  hq: 'A radio, a map table and somebody senior who has not slept. Every base grows from one. Its ring is the distance a hauler crew will go from a hot meal, which is why they will not work beds outside it.',
  gen: 'The salt is flat, white and gets three hundred days of sun. If there were less to be cross about it would be the richest place on earth. If power runs short, guns stop and factories crawl.',
  depot: 'Brine goes in, and lithium and clean water come out of different pipes. Both are kept behind the same very thick door.',
  barracks: 'Bunks, a stove and a medic with cold hands. Tired squads who stand nearby get better, partly from the medicine and partly from the soup.',
  turret: 'It has a small brain and one opinion. It looks for hidden units as well, using the same pipe-leak microphones the Plover carries.',
  aatower: 'Built after the first month, when everyone found out what aircraft were for.',
  factory: 'Most stand on Republic foundations, because the Republic poured good concrete and then left it. Damaged vehicles that park close by get seen to for free.',
  pad: 'A flat circle on ground that is already flat. The circle is for the pilots. It tells them somebody was expecting them.',
  lab: 'Where heavy machines, bombers and upgrades come from. Every side says its laboratory is purely defensive, and every side has a photograph of the others doing the same.',
  market: 'The banks never left the salt. They only stopped putting signs up. An Exchange earns quietly whatever happens to the beds, and Zadie Quill has a share in most of them.',
  super0: 'Rook\'s telescope, more or less. It gathers sunlight over the whole flat and writes a burning line with it. The Union calls it cheating. Rook calls it noon.',
  super1: 'A weight on a very long pole, dropped down a very deep hole. The bedrock carries the blow and the ground jumps somewhere else, three times. Ironmouth\'s own windows have not survived a test yet.',
  super2: 'Sabe\'s grandmother could call a storm two days ahead. This only has to make one. It lifts the loose crust and lets the wind do the rest for seventeen seconds. The Drift take their washing in first.',
  block: 'Six squads can hold an empty apartment block and shoot from the windows. There are still names on the doorbells.',
  well: 'Republic wells, still pumping. Hold one and it pays you, and it has never cared who you are.',
  mast: 'It used to carry a radio play about lighthouse keepers. Climb it and you can see for thirty kilometres. The last episode was never broadcast.',
  works: 'Nobody remembers who owned it. The hoist still works, so everybody has been polite about it. Leave a broken machine outside at night and it is usually better by morning.',
  rig: 'The Republic drilled for water here and found lithium at eleven hundred metres. They filled in the wrong form and never came back. It has been running by itself ever since.',
  battery: 'Coastal guns, from when there was a coast. The crews are long gone. The aiming gear is not, and it is loyal to whoever changed the fuses last.',
  clinic: 'Run by the same four doctors through all of it. They will treat your infantry anywhere on the map, and they will be rude about how it happened.',
};

const FAQ = [
  ['The world', [
    ['Why is it called Salt Meridian?', 'After the survey line the Republic drew down the middle of the dry sea. The two halves miss each other by four kilometres, and most of the war happens in that gap. People who live there just say "the salt".'],
    ['What are they fighting over?', 'Water, first. The brine under the crust gives both lithium and clean water. The Compact needs it to drink, the Union needs it to work, and the Drift need to be allowed to cross it. Lithium pays for everything else.'],
    ['Who are the good guys?', 'Each side has a campaign and in each one you will find they have a point. The Compact is keeping four cities alive. The Union was abandoned and overcharged. The Drift were drawn off the map.'],
    ['Which story really happened?', 'All three campaigns start in the same spring and end differently. We have not picked one. Sabe says the true ending is the one where everyone got home.'],
    ['What is the long table?', 'After the Dry Year, nine people met in the ruined opera house to divide the salt. There were nine chairs and one jug of water. In the game it is a run of eight battles against the other commanders, one after another.'],
  ]],
  ['Playing', [
    ['Which side should I start with?', 'The Tern Compact. Its first mission teaches the basics and its units forgive mistakes. Try the Kiln Union next if you like pushing forward, or the Drift if you like getting away with it.'],
    ['What beats what?', 'Rifles beat rocket teams. Rocket teams beat tanks and aircraft. Tanks beat vehicles and buildings. Flak beats aircraft and infantry. Artillery beats buildings and turrets. Mix at least two kinds and keep the soft ones behind.'],
    ['Why has my hauler stopped?', 'It only works beds inside the ring of one of your bases, and the beds there may be empty. Take a squad to a new bed and build a Command next to it. Or build an Exchange, or capture a brine well.'],
    ['How do I build a second base?', 'Send any ground squad to the spot, open Build and choose New base. It has to be well away from your other base and from enemy buildings.'],
    ['How do I see what a unit does during a battle?', 'Tap the i on its card, or hold the card down.'],
    ['Why is the map different every time?', 'The salt moves. Every battle rolls new ridges, brine, beds and ruins, and both sides always get the same ground. Missions keep their story and their places, but what lies between them shifts.'],
    ['What are the pale, cracked patches?', 'Thin crust over old brine. Vehicles wear it down, heavy ones fastest, and when it goes it takes whatever is on top with it. The hole stays for the rest of the battle and only hover units can cross it. You can use that.'],
    ['How do hidden units work?', 'Units marked as hidden cannot be seen until they fire. Scouts, turrets and air towers find them from close by. The Compact marksman is hidden only while still.'],
    ['How do I earn powers?', 'Destroy enemies to earn command stars, then spend them under Powers. Every side has its own list, from a quick look at the map up to a wide lane of bombs.'],
    ['How many missions are there?', 'Twenty-one, seven for each side, each on Easy, Normal or Hard. There is also skirmish on twelve maps, the long table, and battles with friends.'],
    ['Can I play with friends?', 'Yes, up to four of you, against each other or together against the computer. Choose Play with friends, create a game and send the link. Everybody needs an internet connection and the same version, so reload the page first.'],
    ['Are my games saved?', 'Yes, in the browser you play in, every 15 seconds and when you leave. There are three slots of your own as well. Clearing your browser data clears them.'],
    ['It is slow or my phone is hot.', 'Open Settings and set Graphics to Light.'],
  ]],
];
