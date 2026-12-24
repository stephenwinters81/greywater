// The people of Thornmere: who they are, what they do all day, what they buy and sell, and what they will talk about.
// An ordinary boat-building and fishing town. Loaded after people.js, and adds to the same lists. town:1 marks somebody as living here.
{const T1=l=>l.map(p=>({...p,town:1})),guard={top:0x5a3f34,mail:0x7a8078,cloak:0x24505a,leg:0x33303a};
PEOPLE.push(...T1([
 {id:'greta',name:'Greta Moll, innkeeper',x:40.1,z:418.3,ry:-.62,held:'broom',work:'sweep',look:{trim:0xd0a860,iris:0x4a5a6a,top:0x2f5a62,sleeve:0xc0b098,skirt:0x3a3440,apron:1,hair:0xc8a060,long:1,jaw:1.1,skin:0xc89a80},idle:['Mind your head. It used to be a boat.','Chowder is on. Chowder is always on.']},
 {id:'garrick',name:'Garrick Broad, smith',x:43.65,z:434,ry:-1.95,work:'hammer',held:'hammer',s:1.06,look:{stern:1,jaw:1.3,top:0x5a4034,sleeve:0x8a5f48,apron:1,hair:0x15110e,stubble:1,skin:0x5f4030},idle:['Nails. It is always nails.','Stand back from the kiln, please.']},
 {id:'tilda',name:'Tilda Skerry, fishmonger',x:24.92,z:420.66,ry:.75,work:'chat',look:{trim:0x9ac0c8,top:0x7a3a3a,sleeve:0xa89a88,skirt:0x34404a,apron:1,hair:0x8a4a2a,long:1,nose:1.15,skin:0xd0a088},idle:['Fresh this morning! The fish, I mean.','Two for the price of nearly two!']},
 {id:'rowan',name:'Rowan Apley, greengrocer',x:39.25,z:441.35,ry:-2.7,work:'chat',look:{top:0x5f7a3f,sleeve:0xb8a888,leg:0x4a3a30,hair:0x4a3020,beard:0x4a3020,beardL:.1,skin:0xa8785a},idle:['Honey, apples, honest advice!','The bees say it will stay dry.']}]));
FOLK.push(...T1([
 {id:'hamish',name:'Hamish Oake, boatbuilder',s:1.03,look:{top:0x3f5a6a,sleeve:0xa89a80,leg:0x3f362e,apron:1,hair:0x9a9088,beard:0xa8a098,beardL:.2,jaw:1.2},jobs:[[21.4,435.9,0,'hammer','hammer','hammer'],[23.7,439.4,-2.5,'hammer','hammer','hammer'],[19.4,438.9,.2,'pick',0],[30.6,429.4,-.7,'chat',0]],idle:['Measure twice. Swear once.','She will float. They mostly do.']},
 {id:'una',name:'Una Skerry, fisher',look:{top:0x7a7040,sleeve:0x8a8a78,leg:0x2f3a44,cloak:0x3a4a50,hair:0x2a1a14,long:1,iris:0x5a8a9a,skin:0xb08060},jobs:[[-6.5,446.3,-2.55,'fish','rod','rod']],idle:['Quiet out here. That is the point.','Something big just went under the jetty.']},
 {id:'bram',name:'Bram Teller, fisher',look:{top:0x4a4a5a,sleeve:0x7a7468,leg:0x3a3a34,hair:0x6a5a4a,beard:0x6a5a4a,beardL:.12,nose:1.25},jobs:[[15.3,426.7,-1.9,'hang',0,'basket'],[14.3,424.7,-1.8,'hang',0,'basket'],[26.4,422.6,-2.4,'chat','basket','basket'],[11,443,-2,'pick',0,'basket']],idle:['My knees say wind from the lake.','Do not step on the net. Too late.']},
 {id:'sunniva',name:'Sunniva Reed, net-maker',look:{top:0x8a5a7a,sleeve:0xc8b8a8,skirt:0x3f3a54,hair:0xd8b878,long:1,trim:0xe0c890,skin:0xd8ac94,iris:0x5a86a0},jobs:[[18.2,445.7,.3,'hang',0],[19.1,445.5,.3,'hang',0],[27.7,452.5,.1,'hang',0],[31.2,433.4,-2.2,'chat',0,'basket']],idle:['A net is mostly holes. The trick is the rest.','One more row, then soup.']},
 {id:'odette',name:'Odette Finch, beekeeper',look:{top:0xb08a3a,sleeve:0xd8ccb0,skirt:0x5a4a34,hair:0x5a3a28,long:1,skin:0x7a5440},jobs:[[58,434.4,.9,'pick',0,'basket'],[58.4,427.6,1.7,'hoe','hoe','hoe'],[58.2,425,1.7,'hoe','hoe','hoe'],[39.9,438.8,.3,'chat','basket','basket']],idle:['Walk slowly and hum. It works on bees and on people.','The clover is early this year.']},
 {id:'colm',name:'Old Colm, ferryman',look:{top:0x3a4a5a,cloak:0x5a4a3a,leg:0x34302c,hair:0xd8d4cc,beard:0xe0dcd4,beardL:.26,nose:1.35,skin:0xb88a70},jobs:[[27.15,432.3,2.1,"sit"]],idle:['I have rowed that lake more times than it has fish.','Sit down. The fire is free.']},
 {id:'ivo',name:'Ivo Marsh, watchman',watch:1,s:1.05,look:{...guard,helm:0x7a8a88,stern:1,jaw:1.25,skin:0x6a4634},held:'blade',off:'shield',jobs:[[23.2,415,-2.8,'stand'],[31.2,420.8,3,'stand'],[26.6,428,-1,'stand']],idle:['Road is quiet. Good.','Carts to the left, if you please.']},
 {id:'signy',name:'Signy Hale, watchwoman',watch:1,s:1.02,look:{...guard,long:1,hair:0xb89058,iris:0x6a8a9a,skin:0xd0a48c},held:'blade',off:'shield',jobs:[[48.8,428.8,1.4,'stand'],[36.4,436,2.6,'stand'],[33,421.6,-2.9,'stand']],idle:['I like the early watch. You get the lake to yourself.','Nobody steals a boat twice.']},
 {id:'tor',name:'Tor Vance, watchman',watch:1,s:1.08,look:{...guard,helm:0x7a8a88,beard:0x7a4a28,beardL:.18,skin:0xc09478},held:'blade',off:'shield',jobs:[[34.6,448.3,.2,'stand'],[28,443,-.6,'stand'],[37.8,426.4,1.2,'stand']],idle:['Shield is heavy. Lunch was heavier.','All well at the south end.']},
 {id:'wren',name:'Wren',s:.62,child:1,look:{jaw:.85,top:0x3f7a7a,skirt:0x2f4a5a,trim:0xe8d0a0,hair:0x2a1812,long:1,skin:0x9a6a4c},jobs:[[33,431]],idle:['You cannot catch me on the ropes!','Barnacle, fetch! No, the other one!']},
 {id:'teo',name:'Teo',s:.58,child:1,look:{jaw:.86,top:0xb06a3a,trim:0x5a7a8a,leg:0x3a4048,hair:0xb07a40},jobs:[[34,432]],idle:['I am a boat!','First one to the big mast wins!']}]));
Object.assign(BIO,{
greta:'Forties, tall, loud, generous. Runs the Upturned Keel, an inn made from a very large old boat. Laughs at her own jokes. Wants the roof tarred before winter and somebody else to do it.',
garrick:'Thirties, calm, tidy, a little gloomy. Makes nails, hooks and rudder fittings by the hundred. Buys iron and logs at a good price because there is no quarry here.',
tilda:'Forties, quick, sharp, cheerful. Sells what her sister Una catches. Haggles for the fun of it.',
rowan:'Fifties, gentle, talkative. Sells vegetables and his neighbour Odette\'s honey. Gives advice nobody asked for, and it is usually right.',
hamish:'Sixties, exact, proud, grumbles at wood. Has built most of the boats on the lake. Working on a small one for Teo and Wren and pretending it is for somebody else.',
una:'Thirties, says little, sees a lot. Fishes from the end of the jetty from first light. Tilda is her sister.',
bram:'Fifties, slow, good-humoured, always reading the weather from his joints. Dries and smokes fish.',
sunniva:'Twenties, neat, funny, patient. Knots nets for the whole shore, and hums while she does it.',
odette:'Thirties, calm, practical, moves slowly because of the bees. Keeps the hives and the cabbages at the east end.',
colm:'Seventy-six, retired ferryman, full of short stories about passengers. Never tells the same one the same way.',
ivo:'Forties, courteous, orderly. Keeps the north road into Thornmere and likes people to walk on the left.',
signy:'Thirties, easy-going, sharp-eyed. Keeps the east side, and rows before breakfast.',
tor:'Twenties, large, friendly, always hungry. Keeps the south end.',
wren:'Eight, fearless, climbs everything. Barnacle the dog goes where she goes.',
teo:'Six, pretends to be things: a boat, a heron, a very small smith.'});
Object.assign(CASTING,{greta:['bf_alice',.97],garrick:['bm_george',.97],tilda:['bf_emma',1.06],rowan:['bm_fable',.96],hamish:['bm_lewis',.96],una:['bf_isabella',.95],bram:['bm_daniel',.93],sunniva:['bf_isabella',1.03],odette:['bf_emma',.94],colm:['bm_lewis',.9],ivo:['bm_george',1],signy:['bf_alice',1.01],tor:['bm_fable',.98],wren:['bf_lily',1.12],teo:['bf_lily',1.18]});
Object.assign(VOICES,{greta:['airy',1,.9,0],garrick:['rounded',.92,.75,1],tilda:['airy',1.15,1.05,3],rowan:['buttery',.95,.85,2],hamish:['buttery',.88,.7,5],una:['glassy',.92,.9,4],bram:['rounded',.86,.75,1],sunniva:['glassy',1.05,1.1,0],odette:['airy',.92,1,3],colm:['buttery',.8,.75,2],ivo:['rounded',.95,.8,5],signy:['airy',1,.95,4],tor:['rounded',1.02,.75,1],wren:['airy',1.2,1.65,0],teo:['glassy',1.15,1.75,3]});
Object.assign(HELLO,{
greta:any('Welcome to the Upturned Keel! Sit anywhere that is not wet.','Long walk down the south road, is it not? Come in.'),
garrick:any('Afternoon. If it holds a boat together, I make it.','Careful, that one is still hot.'),
tilda:any('Trout, trout, smoked trout, or the special. The special is trout.','Come close, they do not bite any more.'),
rowan:any('Ah, a hungry face. I have just the thing.','Try the honey. Go on, one spoon.'),
hamish:any('Do not lean on her. She is not finished.','Hold that. No, the other end. Never mind.'),
una:any('Hm. Hello.','You can fish here, if you are quiet.'),
bram:any('Mind the racks. Everything smells of smoke, me included.','Wind is turning. Feel that?'),
sunniva:any('Hello! Keep talking, my hands know the way.','Do you have small fingers? No? Pity.'),
odette:any('Slowly, please. They notice hurry.','Good day. That one is only curious.'),
colm:any('Sit, sit. Did I ever tell you about the man with the goose?','You came by the road? Dry way to travel.'),
ivo:any('Welcome to Thornmere. Keep to the left on the jetty, please.','Good day, traveller.'),
signy:any('Come from Greywater? You will want to sit down.','Morning. Lovely light on the water.'),
tor:any('Hello! Have you eaten? I have not.','All well down this end.'),
wren:any('Can you climb? I can climb that. All of it.','This is Barnacle. He can swim better than you.'),
teo:any('Shh. I am a heron.','I am a boat today.')});
Object.assign(ASK,{
greta:[['Was this really a boat?','A big one. She hauled timber on the lake until she was more patch than plank. Somebody turned her over to dry, and somebody else hung a door on her.',[['Does the roof leak?','It is a boat, my dear. It is very good at keeping water on the other side.']]],['What is Thornmere like?','Fish, boats, nails and gossip. We send boats and smoked trout up the road, and Greywater sends back flour and wool.'],['Who should I meet?','Hamish, if you like boats. Tilda, if you like fish. Colm, if you have all afternoon.']],
garrick:[['What do you make?','Nails. Four hundred to a small boat. Then hooks, hinges and rudder pins, and then more nails.',[['Do you make swords?','When asked. Brannoc in Greywater has the better hand for it, and I have told him so once.']]],['Do you need anything?','Iron. There is no quarry down here, so it all comes by cart. Bring me ore, bars or logs and I will pay more than they do up the road.'],['Can I use your forge?','You may. Kiln, anvil and bench are all here. Sweep up after.']],
tilda:[['Who catches all this?','My sister Una. She sits at the end of the jetty and says nothing, and I stand here and say it all for her.'],['What do you pay for trout?','More than your fire does. Bring me raw ones and I will do the rest.'],['Is it a good market?','Two carts a week from Greywater, and everybody eats. I cannot complain. I do, but I cannot.']],
rowan:[['Tell me about the honey.','Odette keeps the bees, I keep the stall. She says they like the heather up the road. A spoonful will put you right after a long walk.'],['What grows here?','Cabbages, onions, small apples. The soil is damp and so are we.'],['Any advice for the road?','Eat before you are hungry, and do not cut through the woods after dark.']],
hamish:[['What are you building?','A small boat. For nobody in particular. Nobody in particular is about this tall and thinks he is a heron.',[['That is kind.','It is practice. Do not spread it about.']]],['How long does a boat take?','Two months, if the wood behaves. Three, because it never does.'],['Why are the houses boats?','A hull is the best roof there is. When one gets too old for the water, up it goes. Nothing is wasted here but time.']],
una:[['Is the fishing good?','Good enough. Off the end, where the rings are. Press on with it and wait.'],['You are quiet.','Tilda used up all the words.']],
bram:[['How do you smoke a trout?','Split it, salt it, hang it, leave it alone. People always forget the last one.'],['Will it rain?','Left knee says no. Right knee says do not trust the left.'],['Have you been to Greywater?','Once a month with the cart. Good bread. Too many stairs.']],
sunniva:[['How many knots are in a net?','About two thousand. I count for the first hundred and sing for the others.'],['Do you know Wil, in Greywater?','I sold him a net once. He has written to me about it. Twice.'],['Do you like the work?','I like that somebody eats supper because of it.']],
odette:[['Do the bees sting?','They would rather not. It is a bad day for them too.'],['Where do they fly?','Up to the heather, mostly. You can tell by the colour of the honey.'],['And the cabbages?','They ask for nothing and get slugs. I admire them.']],
colm:[['Tell me about the goose.','A man wanted to cross with a goose. Halfway over, the goose got out and swam. It was waiting for us on the other side. I charged him for one passenger.',[['Is that true?','The price is true.']]],['Do you miss the ferry?','I miss the mornings. My back misses nothing.'],['Is the lake deep?','Deeper than my oar. I never asked further.']],
ivo:[['Is it safe here?','Mostly. Bandits try the road now and then, when they have a camp nearby. Three of us and a good bell are usually enough.'],['Do you know the Greywater watch?','I trained a summer with Freya Stroud. I still count my feet.'],['Why the left?','Because somebody has to pick one.']],
signy:[['What do you watch for?','Smoke in the woods that is not ours. If you see any, there is a camp under it.'],['Can you row across?','In a quarter of an hour, with flat water. I do it before breakfast. Nobody believes me.']],
tor:[['What is good to eat?','Everything at the Keel. Start with the chowder. End with the chowder.'],['Have you fought bandits?','A few times. They look at me, and then they look for somebody else.']],
wren:[['What can you see from up there?','The whole lake. And Greta\'s washing. And you, before you saw me.'],['Is that your dog?','Barnacle is everybody\'s dog, but he likes me best because I have sausages.']],
teo:[['What are you today?','A boat. I was a heron, but you have to stand still.'],['Do you go to school?','Greta teaches us sums with spoons. I owe her four spoons.']]});
// neighbours in Greywater know the place too
ASK.marrick.push(['What is down the south road?','Thornmere, on the lake. A good morning on foot. They live under boats down there, and the chowder is worth the blisters.',[['Is the road safe?','Safe enough by day. Stay on it, and look out for smoke in the trees.']]]);
ASK.ysolde.push(['Is there another town near here?','Thornmere, at the far end of the south road. Take them iron or logs, they pay well. Bring back honey.']);
ASK.maren.push(['Do you get visitors from other towns?','From Thornmere, mostly, down by the lake. Greta keeps the inn there. We write to each other to complain about roofs.']);
Object.assign(ITEMS,{honey:{n:'Jar of honey',d:'Heals 10. Select to eat.',heal:10}});
Object.assign(TRADE,{greta:{buy:{cooked:6,roast:9,chop:8,log:4},sell:{bread:5,cooked:9}},garrick:{buy:{log:6,ore:7,coal:6,ironbar:14,steelbar:22},sell:{}},tilda:{buy:{trout:5},sell:{cooked:8}},rowan:{buy:{petal:6,hide:8,bristle:8},sell:{honey:8}},hamish:{buy:{log:6},sell:{}}});
Object.assign(THANKS,{greta:'Straight in the pot. Thank you.',garrick:'Good. That is a week of nails.',tilda:'Lovely, look at the eye on that one.',rowan:'Pretty things. The bees will be jealous.',hamish:'Straight grain. I can use that.'});
for(const id of['greta','garrick','tilda','rowan','hamish'])trader(id)}
