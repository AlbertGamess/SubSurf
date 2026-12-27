// Everything the narrator says. Each key is also a recording: v/<key>.mp3
window.LINES={
intro:"The Moon has lost its birthday cake! Tap the heroes who are going to find it.",
rules:"Here's how it works. I tell you what's happening, and you choose what to do. Then you roll. Four, five or six works. One, two or three means trouble!",
turn_wizard:"Wizard, what do you do?",
turn_cat:"Cat detective, what do you do?",
turn_pirate:"Space pirate, what do you do?",
turn_robot:"Robot, what do you do?",
good:"You're good at this, so roll two dice and keep the best one!",
roll:"Roll the die!",
s0:"You land on the Moon. There's a trail of cake crumbs in the dust, and it goes off into the dark.",
s0_magic_y:"The crumbs light up like tiny stars. And look, one of them is a candle!",
s0_magic_n:"Oh no. The crumbs float up and stick to everybody's helmet. You follow them anyway.",
s0_clues_y:"Chocolate, with strawberry jam. And under the biggest crumb, you find a candle!",
s0_clues_n:"You find a very important clue. It's your own footprint. Never mind, keep going!",
s0_brave_y:"You charge into the dark, and trip over something. It's a birthday candle!",
s0_brave_n:"You run so fast that you bounce, all the way up, and land on your bottom.",
s0_kind_y:"A tiny moon mouse says thank you for asking, and gives you a candle!",
s0_kind_n:"You ask a rock for directions. The rock says nothing. It is a rock.",
s1:"The trail stops at a giant crack in the Moon. It's very, very deep. How do you get across?",
s1_magic_y:"Whoosh! A gust of magic carries you all over, and blows a candle into your hands.",
s1_magic_n:"The spell works, but it carries you across upside down.",
s1_clues_y:"You work out the perfect place to jump. And that's just where a candle was hiding!",
s1_clues_n:"You measure it carefully. With the wrong end of the ruler. That was a wobbly jump!",
s1_brave_y:"What a jump! You grab a candle out of the air, right in the middle.",
s1_brave_n:"You jump, you wave your arms about, and you land flat on your face. But you're across!",
s1_kind_y:"You hold hands and jump together. On the other side, there's a candle waiting.",
s1_kind_n:"You all say, after you. No, after you! And then everybody falls over at once.",
s2:"The crumbs go into a cave. It's pitch black, and something in there is snoring.",
s2_magic_y:"The crystals wake up and fill the cave with light. There's a candle on the floor!",
s2_magic_n:"You make a light. Unfortunately, it's your nose. Now your nose is glowing.",
s2_clues_y:"You follow the echo, step by step, straight to a hidden candle!",
s2_clues_n:"You say, it's this way! And you walk straight into a wall.",
s2_brave_y:"You march in first, singing loudly. The dark is not so scary. And there's a candle!",
s2_brave_n:"Something touches your shoulder. Aaah! Oh. It was your own hand.",
s2_kind_y:"You help everyone along in the dark, and somebody puts a candle in your hand. Who was that?",
s2_kind_n:"You hold someone's hand in the dark. It's very furry. Wait. Whose hand is that?",
s3:"There's the cake! But a huge furry monster is fast asleep, right in front of it. What do you do?",
s3_magic_y:"You make it snow popcorn. The monster wakes up laughing, and gives you a candle!",
s3_magic_n:"You try to turn invisible. Only your boots disappear. The monster opens one eye.",
s3_clues_y:"You spot a party hat under its arm. It only wanted a party! And it was keeping a candle safe.",
s3_clues_n:"You tiptoe closer, and step on the squeakiest rock on the whole Moon. Squeak!",
s3_brave_y:"You say, good morning! The monster likes brave people. It hands you a candle.",
s3_brave_n:"You shout, give back that cake! And the monster sneezes all over you.",
s3_kind_y:"You give the monster a gentle tickle. It giggles, and finds a candle in its fur.",
s3_kind_n:"You give it a cuddle. It cuddles you back. It does not let go for a very long time.",
end:"I'm sorry I took the cake, says the monster. Nobody invited me to the party. So, you invite it!",
c0:"No candles at all! So the stars are your candles tonight. Happy birthday, Moon!",
c1:"You found one candle, and it's the brightest one ever. Blow it out, and make a wish!",
c2:"You found two candles! Blow them out, and make a wish!",
c3:"You found three candles! Blow them out, and make a wish!",
c4:"You found all four candles! You are the best cake finders on the Moon. Blow them out!",
bye:"Happy birthday, Moon! The end. Shall we play again?"
};

LINES.b_intro="It is the monster's birthday today! But the wind has blown all its presents across the Moon. Tap the heroes who are going to help.";
LINES.b_s0='You land on the Moon. Ribbons and wrapping paper are flying everywhere. One present is hiding close by.';
LINES.b_s0_magic_y='You wave your hands, and all the ribbons tie themselves into one big arrow. It points at a present!';
LINES.b_s0_magic_n='The ribbons tie themselves around you. Now you look like a present. A very wriggly one.';
LINES.b_s0_clues_y="The wrapping paper has tiny teeth marks. You follow them, and there's a present in a crater!";
LINES.b_s0_clues_n='You study a ribbon for ten whole minutes. It is a ribbon. You are sure of it now.';
LINES.b_s0_brave_y='You leap onto a flying box and ride it like a horse. Yee-haa! You caught a present!';
LINES.b_s0_brave_n='You jump, you miss, and you roll down the hill like a snowball.';
LINES.b_s0_kind_y='You help a moon mouse out of the paper. It was sitting on a present all along!';
LINES.b_s0_kind_n='You say sorry to a box because you stepped on it. The box is empty. It forgives you.';
LINES.b_s1='You reach the giant crack. A present is floating right in the middle of it. What now?';
LINES.b_s1_magic_y='You make a bridge out of moonlight. You walk across and pick up the present on the way!';
LINES.b_s1_magic_n='You make a bridge out of jelly. It was a very bouncy walk.';
LINES.b_s1_clues_y='You count the wind. One, two, three, now! The present flies straight into your arms!';
LINES.b_s1_clues_n='You count the wind. One, two, four. Oh. You forgot three. Whoops!';
LINES.b_s1_brave_y='You do a flying somersault and catch the present with your feet. Wow!';
LINES.b_s1_brave_n='You do a flying somersault and catch absolutely nothing. But it looked great.';
LINES.b_s1_kind_y="You make a chain, holding each other's boots. The last one grabs the present!";
LINES.b_s1_kind_n='You make a chain, but somebody is ticklish. Everybody falls over laughing.';
LINES.b_s2='The cave is dark, and you hear a voice. It says, who is there? Who is there? Who is there?';
LINES.b_s2_magic_y='The crystals light up. It was only an echo! And there is a present between the crystals.';
LINES.b_s2_magic_n='You magic up a lamp. The lamp says, who is there? too. Great. Now there are two.';
LINES.b_s2_clues_y="You shake things and listen. Rattle, rattle. That's not a rock. That's a present!";
LINES.b_s2_clues_n='You shake a rock and listen. The rock is not a present. It is quite an angry crab.';
LINES.b_s2_brave_y='You shout, it is me! And a present falls from the ceiling because of the echo.';
LINES.b_s2_brave_n='You shout, it is me! The cave answers, who is me? Now you are not sure either.';
LINES.b_s2_kind_y='You answer very politely. A shy little bat flies down and brings you a present.';
LINES.b_s2_kind_n='You have a long chat with your own echo. It agrees with everything you say.';
LINES.b_s3='The birthday monster is fast asleep. It cried itself to sleep because there were no presents. How do you wake it?';
LINES.b_s3_magic_y='Balloons grow out of the ground like flowers! The monster claps, and finds one more present.';
LINES.b_s3_magic_n='You magic up a trumpet. It plays the song so badly that the Moon covers its ears.';
LINES.b_s3_clues_y='You look under its big feet. There it is! It was sleeping on its own present.';
LINES.b_s3_clues_n='You look under its arm. It smells like old socks and cheese. You stop looking.';
LINES.b_s3_brave_y='You sing happy birthday as loud as you can. The monster sings too, and a present pops out!';
LINES.b_s3_brave_n='You sing so loud that your own helmet falls down over your eyes.';
LINES.b_s3_kind_y="You whisper, we didn't forget you. The monster smiles, and shows you a secret present.";
LINES.b_s3_kind_n='You give it a tissue. It blows its nose so hard that you fly backwards.';
LINES.b_end="You found my presents! says the monster. This is the best day of my whole furry life. Let's have cake!";
LINES.b_c0="No presents at all? The monster doesn't mind. You came, and that is the best present. Happy birthday!";
LINES.b_c1="You found one present. It's a hat for your nose! The monster loves it. Blow out the candle!";
LINES.b_c2='You found two presents! The monster is hugging both of them. Blow out the candles!';
LINES.b_c3='You found three presents! The monster is dancing. The whole Moon is shaking! Blow out the candles!';
LINES.b_c4='You found every present! The monster says you are its best friends forever. Blow out the candles!';
LINES.b_bye='Happy birthday, monster! The end. Shall we play again?';
LINES.c_intro='Crash! A little star fell out of the sky and broke into pieces. Tap the heroes who are going to fix it.';
LINES.c_s0='You land on the Moon. The ground is still warm where the star came down. Something is twinkling.';
LINES.c_s0_magic_y='You sing a star song, and a piece of the star sings back. You found it!';
LINES.c_s0_magic_n='You turn a rock into a star. It is a very ugly star. It says moo.';
LINES.c_s0_clues_y='You see that all the scratches point the same way. And there it is, a shiny piece of star!';
LINES.c_s0_clues_n="You find something shiny and pick it up. It's your own helmet in a mirror. Hello, you!";
LINES.c_s0_brave_y='You reach into the hot crater, quick as a flash, and pull out a piece of star!';
LINES.c_s0_brave_n='Ouch, hot, hot, hot! You do a very good dance, though.';
LINES.c_s0_kind_y="You say, don't be scared. A piece of star rolls out from behind a rock, right to your feet.";
LINES.c_s0_kind_n="You read a bedtime story to the crater. The crater falls asleep. That didn't help.";
LINES.c_s1="One piece of star is stuck high above the giant crack, and it's shivering. How do you get it?";
LINES.c_s1_magic_y='You blow a giant bubble and float up. Pop! You land on the other side with the piece of star.';
LINES.c_s1_magic_n="You blow a giant bubble. You get stuck inside. Now you're a hamster.";
LINES.c_s1_clues_y='You throw a pebble, then another. Now you know exactly where to stand. It drops into your hat!';
LINES.c_s1_clues_n='You draw a perfect plan in the dust. Then somebody sneezes. Goodbye, plan.';
LINES.c_s1_brave_y='You run, you jump, you stretch. Got it! And you land on one leg like a flamingo.';
LINES.c_s1_brave_n='You run, you jump, and your boots stay behind. Now you have cold feet.';
LINES.c_s1_kind_y="You climb on each other's shoulders, very slowly, and give the piece of star a warm hug.";
LINES.c_s1_kind_n="You climb on each other's shoulders. The one at the bottom needs to scratch their nose. Oh dear.";
LINES.c_s2="A piece of star has rolled into the cave. But it's so sad that it has stopped shining.";
LINES.c_s2_magic_y='You wake up all the crystals. The piece of star sees its friends, and shines again!';
LINES.c_s2_magic_n='You wake up all the bats instead. They are not happy. They wanted to sleep until Tuesday.';
LINES.c_s2_clues_y='You find one warm spot on the cold floor. The piece of star is right under it!';
LINES.c_s2_clues_n="You find one warm spot on the cold floor. It's where the cat sat. Keep looking.";
LINES.c_s2_brave_y='You close your eyes and tell the best joke you know. The star giggles and lights up!';
LINES.c_s2_brave_n='You tell the best joke you know. Silence. Even the echo is not laughing.';
LINES.c_s2_kind_y='You sit down in the dark and wait. Slowly, slowly, a small light comes and sits next to you.';
LINES.c_s2_kind_n="You sit down in the dark. On somebody's sandwich. Squish.";
LINES.c_s3="The furry monster is asleep, and it's hugging the last piece of star like a teddy bear. What do you do?";
LINES.c_s3_magic_y='You make a cuddly toy appear. The monster takes it, and gives you the piece of star!';
LINES.c_s3_magic_n='You make a cuddly toy appear. The monster takes that too. Now it has two.';
LINES.c_s3_clues_y="You notice that it's afraid of the dark. You leave your torch, and it gives you the star!";
LINES.c_s3_clues_n='You try to swap the star for a carrot. The monster eats the carrot in its sleep.';
LINES.c_s3_brave_y='You climb all the way up its tummy and ask, please may I? It nods. Yes, you may!';
LINES.c_s3_brave_n='You climb up its tummy. It breathes in, it breathes out, and you slide all the way down. Wheee!';
LINES.c_s3_kind_y='You say, the star wants to go home. The monster wipes a tear, and lets it go.';
LINES.c_s3_kind_n="You hug the monster too. Now nobody can move. It's quite nice, really.";
LINES.c_end="I only wanted a night light, says the monster. So I baked a cake to say sorry. Let's put the star together!";
LINES.c_c0='No pieces at all! But look up. All the other stars are shining extra bright to help. Good night!';
LINES.c_c1='You found one piece. A tiny star is still a star! Blow, and send it home.';
LINES.c_c2='You found two pieces! The star is winking at you. Blow, and send it home.';
LINES.c_c3='You found three pieces! The star is nearly as good as new. Blow, and send it home.';
LINES.c_c4="You found every piece! It's the brightest star in the whole sky. Blow, and send it home.";
LINES.c_bye='Good night, little star! The end. Shall we play again?';
