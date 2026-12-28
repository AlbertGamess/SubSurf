// Rarities, worlds and the 230 brainrots (all original characters).
const RAR = [
  { k:'Common',    c:'#c9d2da', say:'Common' },
  { k:'Uncommon',  c:'#4fdc6a', say:'Uncommon' },
  { k:'Rare',      c:'#3fa4ff', say:'Rare!' },
  { k:'Epic',      c:'#b65cff', say:'Epic!' },
  { k:'Mythic',    c:'#ff4f8f', say:'Mythic!' },
  { k:'Legendary', c:'#ffb921', say:'Legendary!!' },
  { k:'Secret',    c:'#f4f4f4', say:'Secret!!!' },
  { k:'IMPOSSIBLE',c:'#ff2a1a', say:'IMPOSSIBLE! How?!' },
];
const PER = 23;
const WORLDS = [
  { n:'Goofy Meadow',        L:1, I:'last',     S:'stomp',   p:['#4f9be0','#cfe6f5','#4f8a34','#2f5f22'] },
  { n:'Soggy Beach',         L:2, L2:'shy',     S:'void',    p:['#2f9fd8','#ffe9c4','#ecd29a','#2aa3a8'] },
  { n:'Crunchy Desert',      L:2, L2:'still',   S:'fakewall',p:['#6fa9d6','#ffd9a0','#d99a52','#a8642c'] },
  { n:'Brrr Mountain',       L:1, I:'still5',   S:'follow',  p:['#7fa8d0','#e8f1fa','#f4f8fc','#9db8d4'] },
  { n:'Honk Honk City',      L:1, I:'lightning',S:'simon',   p:['#0b1030','#ff4fa0','#1b2340','#0c1122'] },
  { n:'Spicy Volcano',       L:2, L2:'shy',     S:'void',    p:['#2a0f12','#ff6a1f','#3a2b2a','#140c0c'] },
  { n:"Grandma's Kitchen",   L:1, I:'rng',      S:'stomp',   p:['#f3e3c3','#ffd98a','#b5793f','#7d4b22'] },
  { n:'Moon But Worse',      L:2, L2:'still',   S:'follow',  p:['#000005','#28304a','#a9a9ad','#5d5d63'] },
  { n:'The Endless Office',  L:2, L2:'shy',     S:'fakewall',p:['#e4d98a','#fff7c0','#c9b75c','#8d7d33'] },
  { n:'Tower of Tears',      L:1, I:'summit',   S:'void',    p:['#ff8f6a','#ffd9b0','#8d6f9a','#4a3a66'] },
];
const LIST = [
`Mooshi Barrelini:cow:barrel;Porkolo Pumpkolo:pig:pumpkin;Quackolino Bootolino:duck:boot;Capibucketto Splashetto:capy:bucket;Bunnaroni Carotoni:bunny:carrot;Frogatto Shroomatto:frog:shroom
Goatissimo Tirelissimo:goat:tire;Bzz Bzz Cornarro:bee:corn;Cluckatini Eggatini:chicken:egg;Snailione Melonione:snail:melon;Owluccio Lampuccio:owl:bulb
Ratatino Cheesolino:rat:cheese;Doggo Picklodoggo:dog:pickle;Llamarama Drumarama:llama:drum;Turtellini Burgellini:turtle:burger
Bearnardo Strawbardo:bear:berry;Catastrofo Cactofo:cat:cactus;Crabolo Appolo:crab:apple
Elefuffo Cupcuffo:elephant:cupcake;Gigi Giraffagigi:giraffe:cone
Pandoro Donutoro:panda:donut
Stumpolino Dumpolino:monkey:log
Ultimo Finalissimo:unicorn:trophy`,
`Cococrabbo Clacclac:crab:coconut;Fishy Fishy Bananishi:fish:banana;Penguino Icecremino:penguin:icecream;Ducky Donutucky:duck:donut;Octopoppo Bucketoppo:octo:bucket;Turtolo Pinapolo:turtle:pineapple
Sharkasso Surfasso:shark:surf;Walrusso Melonusso:walrus:melon;Doggo Hotdoggo Doggo:dog:hotdog;Froggo Coconoggo:frog:coconut;Catto Sushatto:cat:sushi
Porcolino Barrelino Blub:pig:barrel;Ratto Surfatto:rat:surf;Crocochillo Soapillo:croc:soap;Beebop Pinebop:bee:pineapple
Flappo Shellappo:chicken:shell;Mooncow Lagooncow:cow:shell;Squiddo Bulbiddo:octo:bulb
Llamaroni Splasheroni:llama:hydrant;Capy Capy Bananapi:capy:banana
Bunnito Tacoburrito:bunny:taco;Shyshell Nolookini:snail:shell
Invisibilo Bridgilo:owl:lantern`,
`Cactuccio Goatuccio:goat:cactus;Lizzo Croclizzo Pot:croc:vase;Ratamun Tombamun:rat:pyramid;Chickeno Chilleno:chicken:chili;Bunnardo Sandardo:bunny:vase;Doggopyra Midabarka:dog:pyramid
Mumu Mumiya Milk:cow:vase;Turbo Turtaco:turtle:taco;Llamacacta Prickla:llama:cactus;Owlanubo Tubo:owl:pyramid;Snailahara Soap:snail:soap
Beezert Desserto:bee:cupcake;Porkupot Potporku:pig:vase;Monkastone Bonkastone:monkey:anvil;Froggypta Hoppypta:frog:pyramid
Fennecatto Runatto:cat:chili;Digadiggo Diggodog:dog:barrel;Miragini Nothereini:giraffe:lantern
Fakaraoh Fakafaka:lion:pyramid;Blinkadilla Blankadilla:elephant:drum
Sphinxolino Jumpolino:lion:cube;Statuatto Dontmovatto:bear:anvil
Wallywalk Throughini:panda:vase`,
`Pinguccio Freezuccio:penguin:icecube;Snowbunno Ballunno:bunny:snowball;Brrbear Mugbear:bear:mug;Foxi Doggi Kettleggi:dog:kettle;Walrini Icetini:walrus:icecube;Owlissimo Snowissimo:owl:snowball
Cattuccino Mittenino:cat:mug;Moofrost Toastfrost:cow:toaster;Quackicle Popsickle:duck:icecream;Goatski Skigoatski:goat:surf;Ratinsky Kettlinsky:rat:kettle
Porkice Slippyslice:pig:icecube;Frogsicle Dripsicle:frog:icecream;Llamabrr Lampabrr:llama:bulb;Pandabrr Snowpandurr:panda:snowball
Zoomguin Skidadguin:penguin:tire;Burrowbun Frostybun:bunny:icecube;Yetinotto Seenotto:monkey:snowball
Copyguin Pastaguin:penguin:tv;Turtblink Frostblink:turtle:snowball
Slippo Slideroni Oh No:walrus:barrel
Followino Glowino:lion:lantern
Doonothino Forevero:walrus:clock`,
`Hydranto Doggolanto:dog:hydrant;Taxicatto Beepatto:cat:taxi;Pigeonna Pizzonna:duck:pizza;Rattobus Honkobus:rat:taxi;Conefroggo Trafficoggo:frog:cone;Cowputer Moonitor:cow:tv
Discopanda Boogiepanda:panda:disco;Friescapy Saltycapy:capy:fries;Bunnaphone Ringaphone:bunny:phone;Goatamachine Snackamachine:goat:vending;Owltv Channelowlo:owl:tv
Beebeep Phoneep:bee:phone;Llamadisco Dramadisco:llama:disco;Turtburg Ketchuburg:turtle:fries;Bearpizza Slicebearza:bear:pizza
Skateshark Sprintark:shark:taxi;Manholo Gooddiggolo:croc:hydrant;Ghostwifi Nobarsini:octo:phone
Copycatto Pastecatto:cat:tv;Glitchicken Lagicken:chicken:tv
Rooftopo Parkouropo:rat:cone
Beepboopo Simonopo:monkey:cube
Zoomzoomino Bye Byeino:bunny:rocket`,
`Chillicroco Hotoloco:croc:chili;Lavapiggo Bakonboiled:pig:lavarock;Magmoo Flamoo:cow:lavarock;Emberfroggo Burnboggo:frog:candle;Toastaduck Quacktoast:duck:toaster;Anvilrat Heavyrat:rat:anvil
Goaticano Volgoato:goat:lavarock;Candlebee Dripbee:bee:candle;Spicyllama Nollama:llama:chili;Ashowl Dustowl:owl:lavarock;Bearbeque Grillbeque:bear:burger
Hotturtle Potturtle:turtle:kettle;Smokasnail Slowkasnail:snail:lavarock;Panchili Dachili:panda:chili;Bunnaboil Oilboil:bunny:kettle
Crabaflame Scuttleflame:crab:lavarock;Molemonk Holemonk:monkey:barrel;Smokescreeno Unseeno:cat:candle
Trickano Trollcano:elephant:lavarock;Blinkember Dontremember:chicken:candle
Lavaleapo Weepaweepo:lion:chili;Shyroasto Nopeeko:shark:toaster
Leapofaitho Eleventho:penguin:lavarock`,
`Toastocatto Poppatto:cat:toaster;Eggapiggo Friggo:pig:egg;Cheesaduck Quackamole:duck:cheese;Muggafroggo Sluggo:frog:mug;Tacorat Crunchorat:rat:taco;Burgerbee Bzzburger:bee:burger
Kettlecow Moowhistle:cow:kettle;Cupcapy Frostcapy:capy:cupcake;Avogoato Holyguaco:goat:avocado;Sushisnail Wasabisnail:snail:sushi;Owlspresso Hootspresso:owl:mug
Pizzapanda Extrapanda:panda:pizza;Hotdogghini Mustardini:llama:hotdog;Bunavocado Pitbunado:bunny:avocado;Fishfry Chipfry:fish:fries
Runawaydonut Neverdonut:elephant:donut;Crumbdiggo Underuggo:chicken:cheese;Steamghosto Boilghosto:octo:kettle
Fakecakeo Mistakeo:bear:cupcake;Popcornio Blinkornio:turtle:corn
Fridgetopo Topopo:walrus:fries
Buttero Slippero:lion:cheese
Rarissimo Onceinalifetimo:croc:trophy`,
`Rocketrat Launcharat:rat:rocket;Moonmoo Loonmoo:cow:rocket;Ufowlo Hoverowlo:owl:ufo;Cosmocapy Spacenapi:capy:rocket;Alienbun Beambun:bunny:ufo;Planetpiggo Orbiggo:pig:planet
Starduck Quackstronaut:duck:rocket;Meteogoat Bleateorite:goat:planet;Batterybear Lowbattery:bear:battery;Satellama Orbitllama:llama:planet;Gravifroggo Floatoggo:frog:ufo
Turtlenaut Slownaut:turtle:rocket;Cheesemoono Gorgomoono:cat:cheese;Beeyond Buzzyond:bee:planet;Snaceship Snailship:snail:ufo
Cometcat Zoomcat:cat:rocket;Craterdiggo Moondoggo:dog:planet;Darkmattero Whattero:octo:planet
Impastaro Susparo:penguin:ufo;Warpanda Wherepanda:panda:ufo
Astroleapo Giantstepo:lion:rocket;Zerothink Zeromove:elephant:battery
Orbino Followmeorbino:unicorn:planet`,
`Staplerat Clickarat:rat:battery;Printercow Papermoo:cow:printer;Mondayduck Tiredduck:duck:clock;Coffeegoat Deadlinegoat:goat:mug;Emailowl Replyowl:owl:printer;Chairfrog Swivelfrog:frog:chair
Binderbear Bindabear:bear:book;Memocatto Meowmo:cat:book;Lampallama Overtimellama:llama:lamp;Bossapig Bossbacon:pig:chair;Clockasnail Latesnail:snail:clock
Paperbun Clipbun:bunny:printer;Batterybee Lowbuzz:bee:battery;Bookadog Fetchbook:dog:book;Turtlemail Slowmail:turtle:printer
Meetingrunno Nopenope:chicken:chair;Carpetcrabbo Underrugbo:crab:book;Flickero Whosthero:octo:lamp
Copymachinea Copymachinea:penguin:printer;Lostkeyso Whereitgo:monkey:clock
Coffeebreako Fakebreako:capy:mug;Peekaboss Nopeekaboss:panda:chair
Wallhuggo Hugwallo:elephant:book`,
`Climbagoat Upagoat:goat:cone2;Bricknduck Stackduck:duck:cube;Laddercat Badladdercat:cat:lantern;Pebblepig Rollpig:pig:snowball2;Rookowl Checkowl:owl:book2;Froggotower Hopopower:frog:cube
Cloudcow Fluffmoo:cow:snowball;Bellbear Dingbear:bear:lantern;Bunstair Nextstair:bunny:cube;Ropedog Nopedog:dog:drum;Snailevator Outoforder:snail:cube
Ledgellama Edgellama:llama:lantern;Bananaturtle Slipturtle:turtle:banana;Wobblerat Gobblerat:rat:melon;Balancebee Fallbee:bee:disco
Sprintichick Eggscapo:chicken:tire;Mortarmole Bricksnout:capy:anvil;Mistpanda Missedpanda:panda:lantern
Fakeflago Notflago:monkey:trophy;Hereandtherino Nowherino:octo:cube
Almosto Topposto:giraffe:trophy
Ledgeunderino Peekunderino:penguin:lantern
Ragequitto Controllersmasho:lion:trophy`];

const SCENE_HOW = r => r;
const BR = [];
LIST.forEach((txt, w) => {
  const W = WORLDS[w], all = txt.split(/[;\n]/).map(s => s.trim()).filter(Boolean);
  const maze = w === 8, tower = w === 9;
  const hows = [
    ...Array(6).fill([0,'open']), [1,'behind'],[1,'behind'],[1,'behind'],[1,'top'],[1,'top'],
    [2,'tiny'],[2,maze?'camo':'high'],[2,'camo'],[2,maze||w%2?'tiny':'high'],
    [3,'runner'],[3,'dig'],[3,'ghost'], [4,'decoy'],[4,'blink'],
    [5,maze?'still':tower?'deck':'obby'], ...(W.L===2?[[5,W.L2]]:[]), [6,W.S], ...(W.I?[[7,W.I]]:[]) ];
  if (all.length !== PER || hows.length !== PER) console.error('count', w, all.length, hows.length);
  all.forEach((s, i) => { const [n,h,b] = s.split(':'); BR.push({ id:BR.length, w, i, n, h, b:b.replace(/2$/,''), r:hows[i][0], how:hows[i][1] }); });
});

const HINT = {
  open:'Just standing there. Seriously.', behind:'Hiding behind something. Badly.', top:'On top of something you can climb.',
  tiny:'It is VERY small. Look at the floor.', high:'Follow the floating platforms up.', camo:'Same colour as the ground. Lying down.',
  runner:'It runs. It gets tired after 4 seconds. Do you?', dig:'Find the wiggly dirt. Stand on it. Wait.', ghost:'Invisible until you are close. Listen for giggles.',
  decoy:'Five of them, one is real. The real one jumps late.', blink:'It teleports. Seven times. Keep going.',
  obby:'The long, evil parkour. Some platforms are lies.', deck:'The fifth balcony of the tower.',
  shy:'It hides when you look at it. Turn around and walk backwards.', still:'Stand in the gold circle for 45 seconds. DO NOT MOVE.',
  stomp:'Something here wants to be jumped on. A LOT.', void:'At the edge there are sparkles over nothing. Trust them.',
  fakewall:'One of these is not solid. Walk into things.', follow:'Follow the little light. Not too fast.',
  simon:'Four coloured pads. Copy the order. Do not mess up.',
  last:'Find the other 229 first. Then look behind where you started.', still5:'Do nothing for 5 minutes. Nothing. No touching. It will try to trick you.',
  lightning:'Faster than you. Dodges on the ground. Land on it from above.', rng:'Shows up when it feels like it, for 6 seconds. Good luck.',
  summit:'The very top. No checkpoints after the fifth balcony. Bye.',
};
const LAUGH = ['skill issue','LOL','that was your best try?','my grandma jumps better','oof','gravity: 1, you: 0','you were SO close. not really','again? AGAIN?','bro forgot how to jump','the floor says hi','ouch. embarrassing','have you tried not falling'];
const FOOLED = ['you got fooled by cardboard','YOU FOUND... NOTHING','it was fake. like your confidence','hahaha NO','trust issues unlocked','so close! just kidding'];
