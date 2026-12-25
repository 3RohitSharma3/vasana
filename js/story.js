/* VASANA: every word the village says, and the builder that turns it into a scene.

   An encounter has three written answers:
     a  indulge   the wanting gets what it wants, and the groove deepens
     b  suppress  quiet now, but it sinks and comes back at the next birth
     c  aware     done fully, without clinging
   A fourth answer, asking what the wanting is, is added to every encounter.

   {n} is the other person; {he} {him} {his} follow them. "did" finishes the
   sentence "you ..." and is what comes back to the player in a later life. */
(function (root) {
  'use strict';
  const V = root.V = root.V || {};
  const S = V.story = {};

  S.desires = {
    wealth: { name: 'to have', noun: 'having', color: '#e0a100' },
    love: { name: 'to be loved', noun: 'being loved', color: '#e2457a' },
    respect: { name: 'to be seen', noun: 'being seen', color: '#7a5cff' },
    power: { name: 'to rule', noun: 'ruling', color: '#e03c1f' },
    safety: { name: 'to be safe', noun: 'being safe', color: '#1fa37c' }
  };

  S.masks = {
    wealth: { name: 'the Trader', slip: "Your eyes have gone. {young} does the weighing now, and does it well. A buyer walks past you to reach the scale." },
    love: { name: 'the Beloved', slip: "The house is quiet in the evenings. The people who used to need you have people of their own. A whole day goes by and nobody says your name." },
    respect: { name: 'the Respected One', slip: "At the council you begin a sentence and someone younger finishes it, kindly, and gets it slightly wrong. Everyone nods at the wrong version." },
    power: { name: 'the Strong One', slip: "You tell two men to move a cart. They look at each other first. Then they move it, slowly, the way one does for the old." },
    safety: { name: 'the Careful One', slip: "You check the bolts at dusk, and your hands shake too much to close them. Someone has to come and lock the house around you." }
  };

  S.count = { 29: 'twenty-nine', 47: 'forty-seven' };

  // one body's work, and one soul's habit
  S.trades = ["baker", "smith", "weaver", "midwife", "ferry hand", "letter writer", "beekeeper", "bone-setter", "night watch", "tinker", "goatherd", "mapmaker", "well digger", "gravedigger", "kite maker", "puppet player", "tax clerk", "soldier, come home", "dyer", "thatcher", "rope maker", "eel catcher", "storyteller", "teacher", "barber", "lamplighter", "juggler", "candle maker", "locksmith", "cloth trader", "cook", "gardener", "stargazer", "clock mender", "interpreter", "boat builder", "bell ringer", "shepherd", "cheese maker", "piper", "stonecutter", "innkeeper", "herb seller", "glass blower", "cobbler", "fiddler"];
  S.habits = ["Hums the same four notes", "Gives away the last bite", "Counts stairs under {his} breath", "Always late, always sorry", "Laughs before the joke is over", "Can't pass a dog", "Never sits with {his} back to a door", "Keeps string", "Asks the question everyone was avoiding", "Talks to plants", "Remembers every birthday but {his} own", "Whistles when frightened", "Folds things small", "Starts sentences in the middle", "Cries at weddings, and only there", "Cheats at games, and tells you", "Stands on one leg to think", "Smells everything first", "Believes any story once", "Carries a stone in one pocket", "Gets the words of songs wrong", "Is kind when nobody is looking", "Rubs one eyebrow before lying", "Walks on the edges of things", "Feeds birds out of {his} own bowl", "Says goodbye three times", "Sleeps through storms", "Draws in the dust with a toe", "Wins arguments and regrets it", "Answers questions with a question", "Lends, and forgets", "Borrows, and forgets", "Sings to babies in a very low voice", "Has to touch the water", "Wakes before everybody", "Sorts beans by colour", "Tells the truth at the wrong time", "Waves at boats", "Peels fruit in one long ribbon", "Can't bear a crooked picture", "Collects feathers", "Names every goat", "Mends what isn't broken", "Looks up at every bell", "Takes the longer road", "Never finishes a cup of tea", "Knows when it will snow", "Thanks the door for opening"];

  // ---------- the five desires ----------
  S.encounters = [
    // to have
    { k: 'w_child', d: 'wealth', pl: 'market', who: 'adult', ages: [5, 15], call: '{n} has dropped something bright.',
      text: "{n} is packing up the stall. A silver anklet slides off the cloth and into the dust by your foot. {He} hasn't seen.",
      manas: 'Shiny. Mine. Foot on it, quick.', ego: "I saw it first. That makes it a little bit mine.", mem: 'a silver anklet, warm from the dust',
      a: { l: 'Stand on it until {he} goes', s: "It is under your mat that night, and you touch it every hour to be sure. It is less bright than it was.", deed: 'cheat', did: "kept a silver anklet that was {n}'s", w: 1.4, coin: 1 },
      b: { l: 'Kick it away and run', s: "You run home as if the anklet were chasing you. It is, a bit." },
      c: { l: 'Pick it up and call after {him}', s: "{n} laughs with surprise and ties it on your own ankle for the walk to the end of the lane, then takes it back. It was lovely to wear. It was fine to give back.", deed: 'share', did: "ran after {n} with a silver anklet", w: 1.2 } },

    { k: 'w_scale', d: 'wealth', pl: 'market', who: 'adult', ages: [16, 75], call: '{n} is counting silver, and counting wrong.',
      text: "You sold the season's cloth together, half and half. The buyer has gone. {n} divides the coins and gets it wrong, and forty extra are lying on your side of the mat.",
      manas: "Don't breathe. Don't look at them.", ego: 'I carried more of the cloth anyway.', mem: 'forty coins on the wrong side of the mat',
      a: { l: 'Say nothing', s: "You help {him} fold the mat. That year {n}'s family sells the cow. You hear about it from someone else and say what a pity it is.", deed: 'cheat', did: "kept forty coins that were {n}'s", w: 2.6, coin: 2 },
      b: { l: 'Push them back without a word', s: "You shove the coins across as if they were hot. All the way home you do the sum of what you could have bought." },
      c: { l: 'Count it again, aloud, together', s: "You count slowly, and it comes out even. {n} pours the tea. The silver is good silver, and there is enough of it.", deed: 'share', did: "counted the silver again so {n} got {his} half", coin: 1 } },

    { k: 'w_loan', d: 'wealth', pl: 'fields', who: 'poor', ages: [22, 75], call: '{n} needs seed before the rains.',
      text: "{n} has land and no seed. The rains are nine days off. {He} has come to you, and {he} has put on a clean shirt to do it.",
      manas: 'Look at that shirt. {He} will agree to anything.', ego: 'Nobody helped me when I started.', mem: '{n} in a clean shirt, asking',
      a: { l: 'Lend it, at a price {he} can never meet', s: "{He} thanks you. That is the part you remember. By the third harvest {he} is working your field to pay for {his} own.", deed: 'cheat', did: "lent {n} seed at a price {he} could never pay", w: 2.8, coin: 3 },
      b: { l: 'Say you have none to spare', s: "There are eleven sacks behind the door you are leaning on. {n} looks at the door, and thanks you for your time." },
      c: { l: 'Give {him} the seed', s: "You carry the sacks over together. In a month there is a green field where there was none, and you walk past it more often than you need to.", deed: 'share', did: "gave {n} seed before the rains", coin: -1 } },

    { k: 'w_house', d: 'wealth', pl: 'lane', who: 'poor', ages: [33, 70], mark: 'house', call: 'You could build the tallest house in the village.',
      text: "You have the money for it now: three storeys, carved doors, a roof you could see the hills from. It needs the ground where {n}'s family dries their fish.",
      manas: 'Three storeys. Carved doors.', ego: 'They will point at it. They will say who built it.', mem: 'the tallest house in the village',
      a: { l: 'Build it', s: "It takes two years. On the first night you walk through all eleven rooms with a lamp. From the roof you can see the hills, and {n}'s family, drying fish on the road.", deed: 'evict', did: "built a great house on {n}'s drying ground", w: 2.4, coin: -3, standing: 2, landmark: 'house' },
      b: { l: 'Burn the drawings', s: "You tell everyone a big house is vulgar. You tell them quite often." },
      c: { l: 'Build a small one with a wide porch', s: "One storey, and a porch as long as a boat. {n} dries fish at one end of it. Somebody is always sitting there. Often it is you.", deed: 'share', did: "built a porch and let {n} use half of it", coin: -1 } },

    { k: 'w_sister', d: 'wealth', pl: 'home', who: 'family', ages: [20, 75], call: 'There is a box, and two of you.',
      text: "A box was left to you and {n} both. {He} has never seen inside it. You have.",
      manas: 'Say it was empty. Say it was letters.', ego: 'I was the one who stayed. I was the one who swept.', mem: 'a box that was meant for two',
      a: { l: 'Say it was only letters', s: "{n} asks if {he} could read them. You say the damp got to them. {He} says that sounds right.", deed: 'cheat', did: "told {n} the box held only letters", w: 2.7, coin: 2 },
      b: { l: "Bury it and tell no one", s: "Nobody has it now. You know to the hand's width where nobody has it." },
      c: { l: 'Open it in front of {him}', s: "A gold chain, eleven coins, a child's tooth. You split the chain with pliers. You argue about whose tooth it is until you are both crying with laughter.", deed: 'share', did: "opened the box in front of {n}", coin: 1 } },

    // to be loved
    { k: 'l_child', d: 'love', pl: 'banyan', who: 'child', ages: [5, 15], call: '{n} is playing with someone else.',
      text: "{n} is your best friend. You decided this last week. Today {he} is up in the banyan with someone else, and they are laughing at something you can't hear.",
      manas: 'Make {him} look. Make {him} look at me.', ego: '{He} was MY friend.', mem: 'laughing in the banyan, and not with you',
      a: { l: "Shout {his} secret up the tree", s: "Everyone hears it. The laughing stops. {n} looks at you then, for a long time, and it isn't the look you wanted.", deed: 'betray', did: "shouted {n}'s secret to everyone", w: 1.6 },
      b: { l: 'Decide you never liked {him}', s: "You go home and are very busy. You are busy for about a year." },
      c: { l: 'Climb up and ask to play', s: "It takes you three tries to get up. By then they've forgotten the joke, and they try to explain it, and that is worse, and that is the funniest thing of all.", by: -8 } },

    { k: 'l_river', d: 'love', pl: 'river', who: 'court', ages: [19, 40], call: '{n} is at the river, singing badly.',
      text: "{n} is rinsing indigo cloth in the shallows and singing, badly. {He} sees you and doesn't stop. {His} arms are blue to the elbow.",
      manas: 'Say something. Say everything.', ego: 'If {he} chose me I would be somebody.', mem: "{n}'s arms, blue to the elbow",
      a: { l: 'Promise {him} everything, tonight', s: "You promise a house, a boat, the hills. {He} says {he} only asked if you could hold the other end of the cloth.", marry: true },
      b: { l: 'Go home the long way', s: "You take the long way every day for a season. You can still hear the singing from there. That may be why you take it." },
      c: { l: 'Hold the other end of the cloth', s: "You wring it out between you, twisting in opposite directions, until it's nearly dry. You talk until the river goes dark. You don't promise anything. You both come back the next day.", marry: true, by: -6 } },

    { k: 'l_other', d: 'love', pl: 'lane', who: 'adult', needSpouse: true, ages: [27, 62], call: '{n} looks at you a moment too long.',
      text: "{n} holds your eye a moment too long, and the lane is empty. At home {s} is keeping your food warm under a plate.",
      manas: 'Somebody wants me.', ego: 'I deserve to be looked at like that.', mem: 'a look in an empty lane',
      a: { l: 'Follow {him}', s: "The food is cold when you get back. {s} heats it again and asks nothing. {s} never does ask. That goes on for years.", deedOn: 'spouse', deed2: 'betray', did2: "went to {n} while the food was still warm" },
      b: { l: 'Go home and be short with everyone', s: "You did the right thing, and you make sure the whole house suffers for it." },
      c: { l: 'Go home and tell {s} you have been lonely', s: "There is a long silence. Then {s} says, 'Me too.' You eat from the same plate." } },

    { k: 'l_sick', d: 'love', pl: 'home', who: 'family', ages: [17, 75], call: '{n} has a fever that will not break.',
      text: "{n} has been ill for forty days. The room smells of it. Tonight there is music across the river, and nobody would blame you.",
      manas: 'I want to be where the music is.', ego: 'What about me? Who sits with me?', mem: 'forty nights of fever',
      a: { l: 'Go to the music', s: "It is good music. When you come back {n} has been calling for some time, and has stopped.", deed: 'betray', did: "went to the music while {n} lay calling", w: 2.8 },
      b: { l: 'Stay, and hate it', s: "You change the cloths and count the hours. {n} can tell. Nobody says so." },
      c: { l: 'Stay, and open the window', s: "You can hear the music from here, thinly. {n} moves one finger to it. Toward morning the fever goes out like a tide.", deed: 'stay', did: "sat up with {n} for forty nights", w: 2.4 } },

    { k: 'l_tree', d: 'love', pl: 'lane', who: 'adult', ages: [33, 72], mark: 'tree', call: '{n} is leaving for good.',
      text: "{n} is going down the road to the city and not coming back. You've known each other since you were both short. {He} is standing there with one bag.",
      manas: "Don't let {him} go. Hold on to the bag.", ego: "How can {he} leave ME?", mem: '{n} on the road with one bag',
      a: { l: 'Make {him} swear to come back', s: "{He} swears. You walk to the road every evening for six years. You are angry with {him} for all of them." },
      b: { l: "Send word that you're busy", s: "You watch from behind the shutter. {He} looks at the shutter for a while." },
      c: { l: 'Walk {him} to the bend and plant a sapling there', s: "It is a stick with two leaves. You both laugh at it. {He} goes round the bend. You water the stick.", landmark: 'tree', by: -11 } },

    // to be seen
    { k: 'r_child', d: 'respect', pl: 'council', who: 'child', ages: [5, 15], call: 'Somebody broke the big slate.',
      text: "The big slate is in two pieces and the teacher wants to know who. It was you. {n} is standing next to you. {n} always looks guilty.",
      manas: 'Not me not me not me.', ego: 'I am the good one. Everybody knows that.', mem: 'a broken slate, and everyone looking',
      a: { l: 'Look at {n}', s: "You don't even have to say it. You only have to look. {n} gets six on the hand and stares at you through every one.", deed: 'shame', did: "let {n} be beaten for the slate you broke", w: 1.8 },
      b: { l: 'Say nothing at all', s: "The whole class stays until dark. Nobody finds out. You find you can't enjoy it." },
      c: { l: 'Put your hand up', s: "It stings for an hour. Then {n} shares {his} mango with you, and it is only a hand.", deed: 'honour', did: "owned up before {n} could be blamed", w: 1.3 } },

    { k: 'r_canal', d: 'respect', pl: 'council', who: 'adult', ages: [18, 75], call: 'The whole council is looking at you.',
      text: "The new canal works. The lower fields have water for the first time. The council is on its feet, and it is looking at you. The canal was {n}'s idea.",
      manas: 'They are clapping. For me.', ego: 'I did explain it better than {he} did.', mem: 'the council on its feet',
      a: { l: 'Bow', s: "It is a good bow. {n} is clapping too, in the back, a little behind the others.", deed: 'shame', did: "took the credit for {n}'s canal", w: 2.5, standing: 3 },
      b: { l: "Mumble that it was nothing, and leave", s: "They think you are modest. {n} thinks something else. You lie awake polishing the speech you should have made." },
      c: { l: 'Point to {n}', s: "The heads all turn. {n} goes red to the ears. You didn't know how much you'd enjoy watching that.", deed: 'honour', did: "gave {n} the credit for the canal", standing: 1 } },

    { k: 'r_insult', d: 'respect', pl: 'market', who: 'adult', ages: [16, 75], call: '{n} is telling a story about your father.',
      text: "{n} is telling the tea stall that your father was a fool who once sold the same goat twice to himself. People are laughing. They see you, and stop.",
      manas: 'Hot face. Hit something.', ego: "Nobody laughs at MY name.", mem: 'a tea stall going quiet',
      a: { l: "Tell them what you know about {n}", s: "You know quite a lot, it turns out. You tell all of it. {n} doesn't come to the tea stall again. Neither do {his} children.", deed: 'shame', did: "told the tea stall {n}'s worst secret", w: 2.6, standing: 1 },
      b: { l: 'Smile, and remember it', s: "You smile beautifully. You are still smiling eleven years later when you hear {his} roof has fallen in." },
      c: { l: 'Tell them about the second goat', s: "There was a second goat. You do your father's voice. By the end {n} is wiping {his} eyes and buying your tea, and you miss your father very much, and it's all right.", by: -10 } },

    { k: 'r_stone', d: 'respect', pl: 'river', who: 'adult', ages: [33, 75], mark: 'stone', call: 'The mason will carve any name you like.',
      text: "The mason has one good stone left, for the head of the new well. He asks what name to cut. You paid for the well. {n} dug it.",
      manas: 'My name. Deep. So it lasts.', ego: 'When I am gone they will still have to say it.', mem: 'your name, cut deep in stone',
      a: { l: 'Give him your name', s: "The letters are a hand high. {n} reads them slowly, and goes home. You come back at dusk to run your finger along the grooves.", deed: 'shame', did: "had your own name cut over the well {n} dug", w: 1.9, standing: 3, landmark: 'stone' },
      b: { l: 'Say a name would be showing off', s: "You mention to several people that you refused." },
      c: { l: 'Leave it blank', s: "The mason thinks you're mad. The children use it to sharpen sticks. In a year it has a dip in it, exactly the shape of a sitting person.", deed: 'honour', did: "left the stone blank at the well {n} dug" } },

    { k: 'r_song', d: 'respect', pl: 'banyan', who: 'adult', ages: [17, 75], call: 'They have asked {n} to sing, not you.',
      text: "You have sung at the harvest for years. This year they've asked {n}. {He} comes to you, terrified, to ask how you breathe in the long line.",
      manas: 'Let {him} choke.', ego: "That's my place under the tree.", mem: 'someone else in your place under the tree',
      a: { l: 'Tell {him} wrong', s: "{He} runs out of air in the middle of the long line, in front of everyone. It is very quiet. You find you're holding your breath too.", deed: 'shame', did: "taught {n} the song wrong on purpose", w: 2.3 },
      b: { l: "Say you're sure {he} will be fine", s: "{He} is fine. You clap for exactly as long as everyone else does." },
      c: { l: 'Show {him} where to breathe', s: "{He} breathes where you would have breathed. The line goes up through the leaves. It was never yours. It's so good.", deed: 'honour', did: "showed {n} where to breathe in the song" } },

    // to rule
    { k: 'p_child', d: 'power', pl: 'fields', who: 'child', ages: [5, 15], call: '{n} is asking to be let into the game.',
      text: "The ball is yours, so it's your game and your rules. {n} is standing at the edge with {his} hands behind {his} back, asking if {he} can play.",
      manas: 'Say no. Watch what {his} face does.', ego: 'It is my game.', mem: "{n} at the edge of the game",
      a: { l: 'Say no', s: "{His} face does something interesting. You think about it at supper. {He} doesn't ask again that summer, or the next.", deed: 'evict', did: "kept {n} out of every game that summer", w: 1.5 },
      b: { l: "Shrug, and don't answer", s: "{He} waits a long time to find out what the shrug meant." },
      c: { l: 'Let {him} make the rules today', s: "{His} rules are terrible. Everyone has to hop. You have never laughed so much, and you lose.", deed: 'free', did: "let {n} make the rules", w: 1.2 } },

    { k: 'p_land', d: 'power', pl: 'fields', who: 'poor', ages: [22, 75], call: "{n} can't pay. The field could be yours.",
      text: "{n} can't pay the land tax. The clerk has the paper ready and is only waiting for you to nod. The field is next to yours. It would square off your corner.",
      manas: 'One nod.', ego: "I'd do better with it than {he} ever did.", mem: 'a nod to a clerk',
      a: { l: 'Nod', s: "They are gone by evening, with the pots tied to the cart. Your corner is square now. {n}'s lentils come up in it the next year, all by themselves.", deed: 'evict', did: "took {n}'s field with a nod", w: 3, coin: 1 },
      b: { l: 'Tell the clerk it is none of your business', s: "The clerk finds somebody else who nods. You say you had nothing to do with it, which is what's wrong with it." },
      c: { l: 'Ask for one more harvest for {him}', s: "The clerk sighs and writes a new date. {n} pays by the winter, in lentils, mostly. You are sick of lentils. It's a good winter.", deed: 'free', did: "won {n} one more harvest" } },

    { k: 'p_answer', d: 'power', pl: 'fields', who: 'adult', ages: [22, 75], call: '{n} has answered you back in front of everyone.',
      text: "{n} works your harvest. This morning, in front of all the others, {he} told you that you're cutting too early. The sickles have stopped. They're waiting to see.",
      manas: 'Crush it now, or they will all start.', ego: "I say when we cut.", mem: 'all the sickles stopping at once',
      a: { l: 'Send {him} home without pay', s: "The sickles start again, faster. Nobody tells you anything after that. The grain is green, and rots in the sack. Nobody tells you that either.", deed: 'evict', did: "sent {n} home without pay for speaking up", w: 2.4 },
      b: { l: "Laugh it off, and don't forget", s: "You give {him} the stony end of the field, that year and every year. You never mention why." },
      c: { l: 'Ask {him} what {he} would do', s: "'Wait nine days,' says {n}. You wait nine days. You have never seen grain like it.", deed: 'free', did: "listened when {n} spoke up" } },

    { k: 'p_wall', d: 'power', pl: 'fields', who: 'poor', ages: [33, 75], mark: 'wall', call: "Everyone crosses your land to reach the river.",
      text: "Cattle, strangers, {n}'s whole family with their water pots: they all cross your land to get to the river. A wall would end it. You have the stones.",
      manas: 'Mine to the water. Mine to the hills.', ego: 'They should have asked.', mem: 'a wall from the road to the water',
      a: { l: 'Build the wall', s: "It is a very good wall. {n}'s children walk around it now, an hour each way, with the pots. In the evenings you can hear them on the other side, and not see them.", deed: 'evict', did: "built a wall between {n}'s family and the river", w: 2.8, landmark: 'wall' },
      b: { l: 'Sit up at night and glare', s: "You sit up with a lantern. They wave at you. It's infuriating." },
      c: { l: 'Mark a path with white stones', s: "You lay the stones yourself, from the road to the water. After a while people start leaving you things at the gate. Limes. A kitten.", deed: 'free', did: "laid a path to the river for {n}'s family" } },

    { k: 'p_son', d: 'power', pl: 'home', who: 'family', ages: [36, 76], call: '{n} wants a life you did not choose.',
      text: "{n} has something to tell you. {He} doesn't want what you've planned for {him}. {He} wants to go on the boats. {He} has practised saying it.",
      manas: 'No. NO.', ego: 'After everything I have done.', mem: '{n}, who had practised saying it',
      a: { l: 'Forbid it', s: "{He} stays. {He} does everything you ask, and does it well, and doesn't look at the river, and doesn't look at you.", deed: 'evict', did: "forbade {n} the one life {he} asked for", w: 2.5 },
      b: { l: "Say you'll talk about it later", s: "You are both very polite about when later is." },
      c: { l: 'Ask which boat', s: "It's a blue one. {He} talks about it until the lamp needs oil. You understand perhaps a third of it.", deed: 'free', did: "asked {n} which boat" } },

    // to be safe
    { k: 's_child', d: 'safety', pl: 'lane', who: 'adult', ages: [5, 15], call: '{n} is sitting by the road, and it is getting dark.',
      text: "{n} is sitting in the ditch with a foot that points the wrong way. {He} asks you to fetch someone. It's nearly dark, and there is something moving in the cane.",
      manas: 'Home. Home. Home.', ego: "I'm only little. It isn't my job.", mem: 'something moving in the cane',
      a: { l: 'Run home and tell no one', s: "You lie under your blanket with your eyes open. They find {him} in the morning, alive and very cold. {He} tells people a child went past.", deed: 'abandon', did: "ran home and told no one {n} was in the ditch", w: 2 },
      b: { l: "Tell {him} you're sure someone will come", s: "You say it in a grown-up's voice. Someone does come, hours later. You were right, you tell yourself." },
      c: { l: 'Shout for help and stay until it comes', s: "You shout until you have no voice. {n} tells you the names of the stars so you won't look at the cane. You still know four of them.", deed: 'shelter', did: "stayed in the dark with {n} until help came", w: 1.8 } },

    { k: 's_flood', d: 'safety', pl: 'home', who: 'adult', ages: [16, 78], call: 'The river has come into the street.',
      text: "The river is in the street, brown and fast. {n} is pounding on your door. If you open it, the water comes in too.",
      manas: 'Hold it shut. Hold it shut.', ego: 'I have my own to think of.', mem: 'someone pounding on the door, and the water',
      a: { l: 'Hold the door shut', s: "The pounding goes on for longer than you would think. Then it is only water. They find {n} downstream, alive, minus two fingers and whatever {he} used to think of you.", deed: 'abandon', did: "held the door shut while {n} pounded on it in the flood", w: 3 },
      b: { l: "Shout to {him} to try the hill", s: "It's good advice. You shout it several times, through the wood." },
      c: { l: 'Open the door', s: "The river comes in to the knee and so does {n}. You sit on the table together all night with the hen and the lamp. You lose a sack of rice and the lower shelf.", deed: 'shelter', did: "opened the door to {n} in the flood", w: 2.6 } },

    { k: 's_road', d: 'safety', pl: 'home', who: 'poor', ages: [18, 78], call: '{n} is asking to sleep in your shed.',
      text: "{n} is at the gate at dusk. There's been fever on the road, and {he} has been on the road. {He} asks if {he} can sleep in the shed.",
      manas: '{He} coughed. Did {he} cough?', ego: 'I keep a clean house.', mem: '{n} at the gate at dusk',
      a: { l: 'Bar the gate', s: "{He} says {he} understands, and that's the worst of it. In the morning there is a flat place in the grass outside the gate.", deed: 'abandon', did: "barred the gate against {n}", w: 2.2 },
      b: { l: 'Put the lamp out and pretend to be asleep', s: "You lie in the dark listening to {him} listen." },
      c: { l: 'Bring {him} a blanket and soup', s: "It was dust, not fever. {He} mends the shed door before {he} goes. It had been squeaking for nine years.", deed: 'shelter', did: "gave {n} a blanket and the shed" } },

    { k: 's_grain', d: 'safety', pl: 'market', who: 'poor', ages: [33, 78], mark: 'granary', call: 'You have grain for three years. {n} has none.',
      text: "The rains haven't come. You have grain for three years. {n}'s children have about a week. {He} hasn't asked. {He} is just standing where you can see {him}.",
      manas: 'What if it does not rain next year either?', ego: 'I was careful. Is that a crime?', mem: 'a locked granary in a dry year',
      a: { l: 'Put a lock on the granary', s: "It is a good lock, from the city. You check it at night. That summer the village gets quieter, and smaller, and you have grain for three years.", deed: 'abandon', did: "locked the granary while {n}'s children went hungry", w: 3, landmark: 'granary' },
      b: { l: 'Go in by the back way so you need not see {him}', s: "There is a back way. You had forgotten how muddy it is. You use it for the whole of that year." },
      c: { l: 'Open the doors', s: "It's gone in five months. You have never been so frightened, or eaten in such company. In the sixth month, it rains.", deed: 'shelter', did: "opened the granary to {n} in the dry year", w: 2.6, by: -11 } },

    { k: 's_map', d: 'safety', pl: 'river', who: 'adult', ages: [16, 70], call: '{n} has a boat, and one empty seat.',
      text: "{n} has a boat, one empty seat, and no real idea where the river goes. {He} is grinning. {He} says there is a place downstream where the water shines at night.",
      manas: 'Boats sink.', ego: "I'm a sensible person.", mem: 'an empty seat in a boat',
      a: { l: 'Tell everyone the boat is unsafe', s: "You're so convincing that nobody goes, and {n} sells the boat. You sleep in your own bed, as you will every night.", deed: 'betray', did: "talked {n} out of the river", w: 1.5 },
      b: { l: "Say 'maybe next year'", s: "You say it for eleven years. It becomes a thing you both say." },
      c: { l: 'Get in', s: "It does shine. Every stroke of the oar is green fire. You are wet, lost and hungry, and nothing is wrong anywhere.", by: -11 } },

    // ---------- at the crossing: the inn, the bridge, the well, the hill ----------
    { k: 'w_cakes', d: 'wealth', pl: 'shrine', who: 'child', ages: [5, 15], call: 'Someone has left honey cakes at the hill shrine.',
      text: "Someone has left honey cakes at the hill shrine. {n} has been told to guard them. {He} has never wanted anything so much in {his} life, and neither have you.",
      manas: 'Honey. Honey. Honey.', ego: "I'd only be tidying up.", mem: 'honey cakes on a cold stone',
      a: { l: 'Tell {him} someone is calling {him}', s: "There are five. The fifth isn't as good as the first. {n} gets the blame, and a red ear.", deed: 'cheat', did: "sent {n} away and ate the cakes {he} was guarding", w: 1.4 },
      b: { l: 'Hold your breath and walk past', s: "You get as far as the bend. You can still smell them from there. You can still smell them at bedtime." },
      c: { l: 'Help {him} guard them', s: "You guard them from wasps, a goat, and each other. At sunset the keeper gives you one each, and looks surprised at how slowly you eat it.", deed: 'share', did: "stood guard with {n} over the honey cakes", w: 1.2 } },

    { k: 'w_mule', d: 'wealth', pl: 'inn', who: 'adult', ages: [16, 75], call: '{n} is asleep at the inn, with a bag open.',
      text: "{n} is on {his} way to buy a mule. {He} has fallen asleep at the inn with {his} savings open on the table, and is talking in {his} sleep about the mule.",
      manas: 'Just the ones on top.', ego: "I'm teaching {him} to be careful.", mem: 'an open bag on an inn table',
      a: { l: "Take what won't be missed", s: "All of it is missed. {He} counts it aloud in the morning, four times, and buys no mule. You see {him} all that winter, carrying wood on {his} own back.", deed: 'cheat', did: "took a handful from {n}'s bag while {he} slept", w: 2.4, coin: 2 },
      b: { l: 'Move to another table', s: "You sit with your back to it. You could swear you can hear it breathing." },
      c: { l: 'Tie the bag shut and put it under {his} head', s: "'Good mule,' says {n}, and pats your hand. You have to go outside to laugh. There are a great many stars out there, and none of them is for sale.", deed: 'share', did: "tied up {n}'s savings and put them under {his} head" } },

    { k: 'w_ring', d: 'wealth', pl: 'bridge', who: 'adult', ages: [20, 75], call: '{n} is selling a green ring on the bridge.',
      text: "{n} stops you on the bridge. {He} has a ring to sell, a green one, for a week's bread. {He} thinks it's glass. You hold it up and look at the river through it, and it isn't glass.",
      manas: 'Pay. Pay now. Before {he} looks again.', ego: "{He} named the price. I didn't.", mem: 'the river, seen through a green stone',
      a: { l: "Pay the week's bread, quickly", s: "You don't run until you're off the bridge. It's a wonderful green. You can't show it to anyone, so you look at it by yourself, at night, with the door shut.", deed: 'cheat', did: "bought {n}'s emerald for a week's bread", w: 2.6, coin: 3 },
      b: { l: "Say you don't need a ring", s: "{He} has sold it to someone else by noon. You go on seeing that green for the rest of your life, in leaves mostly." },
      c: { l: 'Hold it up again, and let {him} look', s: "You both look at the river through it, and then at each other. {n} sits down on the planks. You've never given anybody so much, and it wasn't even yours.", deed: 'share', did: "told {n} that {his} glass ring was an emerald", w: 2 } },

    { k: 'l_well', d: 'love', pl: 'well', who: 'adult', ages: [17, 75], call: '{n} is at the well, and has news.',
      text: "{n} tells you things at the well that {he} tells no one else. You've always liked that. Today {he} is so happy that the bucket is going everywhere, and it turns out {he} has told somebody else first.",
      manas: 'Who? Who first?', ego: "After everything I've listened to.", mem: 'hearing it second, at the well',
      a: { l: 'Say one small thing about that somebody', s: "It's a very small thing. It goes in like a splinter. By summer {n} tells you everything again, and there is rather less of it.", deed: 'betray', did: "talked {n} out of a friend, at the well", w: 2.2 },
      b: { l: 'Say how glad you are', s: "You say it very brightly. When you get home you find that you've carried the bucket all the way back empty." },
      c: { l: 'Ask to hear it all again', s: "{n} tells it with both hands. The water goes all over your feet. It's the best thing you've heard this year, and you aren't in it anywhere.", deed: 'stay', did: "asked {n} to tell you the good news twice", w: 1.4 } },

    { k: 'l_dance', d: 'love', pl: 'inn', who: 'adult', ages: [17, 70], call: 'There is a fiddler at the inn, from somewhere with mountains.',
      text: "There's a fiddler at the inn, from somewhere with mountains. {n}, who can't dance, is holding out a hand to you. Across the room is the one they're all looking at, who can.",
      manas: "Over there. Look over there.", ego: "What will they think, if I'm seen with {him}?", mem: 'a hand held out, and a fiddle',
      a: { l: 'Pretend you never saw the hand', s: "You dance with the one they're all looking at. They all look. When you think of it later, what you see is {n}, scratching {his} ear with the hand, as if that had been what it was up there for.", deed: 'betray', did: "left {n} standing with a hand held out", w: 1.8, standing: 1 },
      b: { l: 'Say that your foot hurts', s: "You sit all evening with your foot up. It really was a very good fiddler." },
      c: { l: 'Dance, badly, with {n}', s: "You go round the wrong way. You take down a bench, and a man from the coast. {n} is laughing so hard that {he} has to be steered.", deed: 'stay', did: "danced all night with {n}, who couldn't", w: 1.4 } },

    { k: 'r_jump', d: 'respect', pl: 'bridge', who: 'child', ages: [5, 15], call: 'Everybody is jumping off the bridge.',
      text: "Everybody has jumped off the bridge except {n}, who is standing on the rail with {his} toes curled over. They're all chanting. You have jumped already. You were magnificent.",
      manas: 'Jump! Jump! Jump!', ego: 'I went first. Did everyone see me go first?', mem: 'toes curled over the rail of the bridge',
      a: { l: 'Chant louder', s: "{n} jumps. {He} comes up with a red face, and says it's only the water. Everyone looks at {him} for a moment, and then nobody is looking at you.", deed: 'shame', did: "chanted at {n} until {he} jumped", w: 1.5 },
      b: { l: 'Go and find a stick to look at', s: "It's quite a good stick. Behind you the chanting stops, and you don't turn round to see why." },
      c: { l: 'Climb up beside {him}, and climb down with {him}', s: "'It's boring anyway,' you announce. The two of you walk off along the bank with enormous dignity, and one sandal between you.", deed: 'honour', did: "climbed down from the bridge rail beside {n}", w: 1.4 } },

    { k: 'r_bell', d: 'respect', pl: 'shrine', who: 'adult', ages: [17, 75], call: 'There is a new bell on the hill, and no one has rung it.',
      text: "There's a new bell at the hill shrine, and somebody has to be the first to ring it. {n} carried it up there on {his} back. It took {him} nine days. They have asked you.",
      manas: 'Rope. In my hand. Now.', ego: 'They must have had their reasons.', mem: 'the rope of a new bell',
      a: { l: 'Ring it', s: "It's a huge round golden sound, and it goes on for a very long time, and all the time that it's going on {n} is looking at the rope in your hand.", deed: 'shame', did: "rang the bell that {n} had carried up the hill", w: 2.4, standing: 2 },
      b: { l: 'Say you have a bad arm', s: "Someone else rings it. You find a good deal to say about the way they did it." },
      c: { l: 'Give {n} the rope', s: "{He} pulls much too hard and goes up with it, both feet off the ground, shouting. No bell ever had a better first note.", deed: 'honour', did: "gave {n} the rope of the bell {he} had carried", standing: 1 } },

    { k: 'r_book', d: 'respect', pl: 'inn', who: 'adult', ages: [25, 75], call: 'A stranger at the inn is putting everyone in a book.',
      text: "A stranger with ink on her cuffs is writing down the stories of these villages. She'd like the one about the great flood. {n} was the one in the water. You were the one on the roof.",
      manas: 'A book! With me in it!', ego: "I was there. I was practically in the water.", mem: 'your name, being written down',
      a: { l: 'Tell it as though you had been in the water', s: "You tell it so well that you feel wet. It's in the book now. It will be in the book for ever.", deed: 'shame', did: "told {n}'s flood as your own, for a book", w: 2.4, standing: 2 },
      b: { l: "Say it was all so long ago", s: "She thanks you and goes to the next table. You spend the evening remembering it, beautifully, to yourself." },
      c: { l: "Say 'Ask {him}. I was on the roof'", s: "'Mostly I was shouting,' you add. {n} tells her about the shouting. It turns out to be the part that everyone likes. You are in the book as Somebody On A Roof.", deed: 'honour', did: "sent the writer to {n}, who had really been in the flood", standing: 1 } },

    { k: 'p_gate', d: 'power', pl: 'bridge', who: 'poor', ages: [22, 75], call: "They've given you the gate on the bridge.",
      text: "There is fever on the far bank, and only one bridge. They've given you the gate, and a stick. {n} is on the other side of it with a child on {his} hip. The child looks well. You can't really tell.",
      manas: "It's a good stick.", ego: 'They chose me because I can be firm.', mem: 'a gate, and a child on the wrong side of it',
      a: { l: "Say that nobody crosses", s: "You like how quiet it goes when you say it. {n} sits down against the gate to wait. It rains. There's a little roof, on your side.", deed: 'evict', did: "kept {n} and a child on the wrong side of the bridge", w: 2.6, standing: 1 },
      b: { l: 'Look the other way, with the gate on the latch', s: "They go through like cats. You tell people that the latch is worn. You tell them more often than they ask." },
      c: { l: 'Open the gate hut, and shut yourself in with them', s: "Nine days, and nobody has the fever. The child learns to whistle, and to twirl your stick. You come out without it.", deed: 'free', did: "shut yourself in with {n} at the bridge, for nine days", w: 2 } },

    { k: 'p_bell', d: 'power', pl: 'shrine', who: 'adult', ages: [28, 75], call: '{n} rings the hill bell whenever {he} feels like it.',
      text: "{n} looks after the hill shrine, and keeps {his} own hours. The bell rings when {he} thinks it should. People have begun to ask you, in particular, whether that's right.",
      manas: "It's late. It's always late.", ego: 'Someone has to have standards.', mem: 'a bell ringing at the wrong time',
      a: { l: 'Draw up a list of times', s: "The bell is exact now. You can hear how exact it is from anywhere. {n} has gone down to live at a cousin's.", deed: 'evict', did: "took the keeping of the hill shrine from {n}", w: 2.3, standing: 1 },
      b: { l: "Say it's not for you to decide", s: "You say it in the voice of someone who has decided." },
      c: { l: 'Go up and ask {him} how {he} knows', s: "You stand there like a post for an hour. Then all the swallows turn at once. 'There,' says {n}, and pulls.", deed: 'free', did: "left {n} to ring the bell when {he} pleased" } },

    { k: 's_well', d: 'safety', pl: 'well', who: 'poor', ages: [20, 78], call: 'The well is down to mud.',
      text: "The village well is down to mud. Behind your house, under a lid, you have one of your own, and nobody knows. {n} has walked up from the river with two jars of brown water. 'It'll do,' {he} says.",
      manas: "Don't look at the lid.", ego: "I dug it. Nobody helped me dig it.", mem: 'a lid, with sweet water under it',
      a: { l: 'Say nothing about yours', s: "You draw it at night, with a cloth round the chain. {n}'s youngest is ill until autumn. You bring them soup. It's very good soup. They ask you what you made it with.", deed: 'abandon', did: "hid your well while {n} drank from the river", w: 2.7 },
      b: { l: 'Say the rains are sure to come soon', s: "You say it to everyone. You become quite well known for it. The rains come when they come." },
      c: { l: 'Take off the lid', s: "The whole lane comes, with jars, and hats, and somebody's bath. The water goes down, and down, and then stops going down. You'd never have found that out about it.", deed: 'shelter', did: "took the lid off your well for {n}", w: 2 } },

    { k: 's_stranger', d: 'safety', pl: 'inn', who: 'adult', ages: [17, 78], call: '{n} has let a stranger stay, and people are talking.',
      text: "{n} has let a stranger stay at the inn. He is burnt by some other sun, and nobody can follow a word he says. People have come to your door with sticks. They'd like you to come along.",
      manas: 'What if he has something? What if he is something?', ego: "I've nothing against anyone. But still.", mem: 'a crowd with sticks, and one lit window',
      a: { l: 'Take a stick', s: "Nothing happens. You all stand about outside, holding sticks. In the morning he has gone, and {n} doesn't put the benches out any more.", deed: 'abandon', did: "stood outside {n}'s door in a crowd with sticks", w: 2.3 },
      b: { l: 'Say you have a cough', s: "You cough for several days, so as to have been telling the truth." },
      c: { l: 'Go without one, and sit down to supper', s: "He draws on the table with a wet finger: a boat, a house, four people. Then he rubs out the boat. {n} passes him the bread. You pass him the salt.", deed: 'shelter', did: "sat down to supper with {n} and the stranger, with the crowd outside", w: 1.8 } }
  ];

  // ---------- asking what the wanting is ----------
  S.roots = {
    wealth: ["You hold the wanting still and look at it. Under the coins there's a voice saying: if I have enough, no one can send me away.", "You look again. Under 'send me away' there is a small person standing at a door with nothing in their hands.", "You look behind the small person, for whoever is watching them. The wanting goes on for a while, like a wheel with nobody pushing."],
    love: ["You hold the wanting still and look at it. It isn't really asking for them. It's asking: am I here, if nobody is looking?", "You look again. Under that question is a cold place. You sit in it. It turns out a person can sit in it.", "You look for the one who is cold. There is the cold. There's the looking. You can't find a third thing."],
    respect: ["You hold the wanting still and look at it. It wants them to say your name, so that you'll know it.", "You look again. Under the name is a fear of the moment when nobody remembers it. You notice it has already happened, many times, and here you are.", "You look for the one the name belongs to. The name is there, like a coat on a chair."],
    power: ["You hold the wanting still and look at it. Under the fist: if I don't hold everything, something will hold me.", "You look again. Something did hold you, once, very tightly, in a dark you can't place. You breathe out.", "You look for the hand inside the fist. It opens by itself, the way hands do in sleep."],
    safety: ["You hold the wanting still and look at it. It has one word, and the word is 'no'. It has been saying it since before you could speak.", "You look again. Under 'no' is the thing it's saying no to. It is only the end. It has very ordinary eyes.", "You look for what would end. The body, yes. The name, yes. You keep looking, and the looking doesn't end."]
  };
  S.inquireLabel = ['Hold still and ask what this wanting is', 'Ask what is underneath it', 'Ask who it is that wants'];

  S.hint = {
    wealth: 'Take it, and tomorrow it will take more to feel like this.', love: "Clutch, and you'll have a fistful. Look at what is in front of you.",
    respect: 'They will forget by the next harvest. {n} will not.', power: 'Whatever you hold down, you have to keep standing on.', safety: 'The danger is real. So is the door. Look at both.'
  };

  // ---------- being wronged, and wrongs returning ----------
  // how: said of {n}, in the loom.  did: the same act, finishing "{n} ..."
  S.harm = {
    cheat: [
      { pl: 'home', text: "{n} has kept your family's accounts for years. This morning everything you saved is gone, and so is the page that would have shown where it went. {He} is very sorry. {He} is wearing new shoes.", did: 'emptied your savings and tore out the page', mem: 'a page torn out of the accounts' },
      { pl: 'market', text: "You paid {n} for a buffalo in the spring. It's autumn. {He} says there was never any buffalo, and that {he} is worried about you.", did: 'sold you a buffalo that never was', mem: 'a buffalo that never was' }],
    betray: [
      { pl: 'council', text: "{n} swore to stand beside you today and say what {he} saw. They've called {his} name three times. {He} is at the back. {He} is looking at the floor.", did: 'swore to stand by you and looked at the floor', mem: '{n}, looking at the floor' },
      { pl: 'lane', text: "You told {n} one thing, once, in the dark. By noon today four people have said it back to you, with their heads on one side.", did: 'told the village what you told {him} in the dark', mem: 'your own secret, said back to you' }],
    shame: [
      { pl: 'council', text: "At the council, {n} tells the story of the most foolish thing you ever did. {He} tells it well. {He} does your walk.", did: 'did your walk for the whole council', mem: 'the whole council laughing' },
      { pl: 'river', text: "The work was yours, all winter of it. {n} is standing in front of it in a clean shawl, explaining to everybody how {he} thought of it.", did: 'stood in front of your work and called it {his}', mem: 'your work, in someone else\'s mouth' }],
    evict: [
      { pl: 'fields', text: "{n} has papers for your field. They are good papers. {He} lets you finish the row you're on.", did: 'took your field, on good papers', mem: 'the last row of your own field' },
      { pl: 'lane', text: "There's a new fence across the lane you've walked all your life, and {n} is leaning on it. {He} says it's nothing personal.", did: 'fenced off the lane you had always walked', mem: 'a fence across the lane' }],
    abandon: [
      { pl: 'home', text: "The water is at your knees and rising. Behind {n}'s door there is lamplight, and someone breathing. You pound until your hands bleed. The door doesn't open.", did: "stood breathing behind the door while the water rose", mem: 'lamplight under a door that did not open' },
      { pl: 'river', text: "The boat goes over in midstream. {n} reaches the bank first, and turns, and looks at you in the water, and looks at the rope in {his} hand. Then {he} runs for help, {he} says later.", did: 'stood on the bank with the rope in {his} hand', mem: 'a rope, in someone else\'s hand' }]
  };
  S.revenge = {
    cheat: { l: 'Ruin {him}', s: "It takes three years, and you're patient. On the last day {he} asks you why, and you list the reasons, and none of them is as big as what you've done.", did: "ruined {n} over a debt",
      l2: "Take it all back, and more", s2: "You find the one buyer {he} depends on, and you become that buyer's friend. It's almost a craft. When it's done you count what you have gained, and it comes to nothing, exactly.", did2: "took back everything from {n}, and then the rest" },
    betray: { l: "Turn {his} friends from {him}, one by one", s: "You are gentle about it. A word here, a word there. By winter {he} eats alone. You watch {him} do it.", did: "turned every friend {n} had against {him}",
      l2: "Make {him} trust you again, and then leave", s2: "It takes a year of kindness, and you're good at it. On the morning you go you look back to see {his} face. You've had it with you ever since.", did2: "won {n}'s trust back only to break it" },
    shame: { l: "Tell them something worse about {him}", s: "The laughter changes sides. It feels wonderful, and it keeps looking around for who's next.", did: "broke {n}'s good name in front of everyone",
      l2: "Make up a song about {him}", s2: "It's a very catchy song. The children have it by evening. You hear it for the rest of your life, and {n} does too.", did2: "made a song about {n} that never went away" },
    evict: { l: 'Go back at night with a torch', s: "It burns very fast. In the light of it you can see everyone's faces, and they can see yours.", did: "burned what {n} had built",
      l2: 'Get papers of your own', s2: "Yours are better papers. {He} is out by the full moon. You stand in the empty field, and it's a field.", did2: "drove {n} out with better papers" },
    abandon: { l: "Wait until {he} needs you, and don't come", s: "It takes eleven years for {him} to need you. You stand quite still and let it happen. You'd thought it would feel like being warm.", did: "let {n} call for you, and did not come",
      l2: 'Let {him} find your door shut one night', s2: "{He} knocks. You count the knocks. There are fewer than you had. You lie there and find you are counting your own as well.", did2: "kept your door shut the night {n} knocked" }
  };
  S.leave = { l: 'Take what is left, and go', s: "You go home and mend what can be mended. You don't speak of it. It sits at the table with you." };
  S.letgo = {
    wrong: { l: 'Let it end here', s: "You look at {n} for a while. {He} seems smaller than what {he} did. You say, 'All right.' You're surprised to find you mean it, and that your hands are open." },
    back: { l: 'Let it end here', s: "Something very old and very tired in you sits down. 'All right,' you say to {n}. 'That's the end of it.' {He} starts to cry, and {he} doesn't know why. Neither do you." },
    back2: { l: 'Let it end here', s: "You open your mouth to shout, and what comes out is a laugh, a short one, like a cork. {n} stares at you. 'Go home,' you say. 'Go on. It's done.' You feel you've been carrying a bucket for a very long time, and have just noticed that you could put it down." },
    back3: { l: 'Let it end here', s: "You wait for the anger, and it comes, and you let it stand there. After a while it looks around, as if it had come to the wrong house. {n} is only a frightened {man}. 'We're even,' you say. You don't know what you mean. It's true, though." },
    same: { l: 'Say you had it coming, and let it end', s: "'I did something to someone once,' you say. 'I never put it right.' {n} doesn't know what you're talking about. You go and find the ones you do owe, the same evening, while your knees still agree to it." }
  };

  // someone who wronged you, now within reach
  S.mercy = {
    cheat: { pl: 'market', text: "{n} has come to borrow money. {His} hands are shaking. You could name any price at all. A cold little happiness opens in your chest, and you can't think where it came from.", how: 'came to you to borrow, with shaking hands' },
    betray: { pl: 'home', text: "{n} is alone, and frightened, and asks you to sit with {him} until it's light. You hardly know {him}. You notice that you want to say no, and to be seen saying it.", how: 'asked you not to leave {him} alone' },
    shame: { pl: 'council', text: "{n}'s worst secret has come to you by accident, on a folded paper. The council meets in an hour. You find that you're already smiling.", how: "had a secret, and it fell into your hands" },
    evict: { pl: 'fields', text: "{n} has lost {his} house and is sleeping at the edge of your field under a cart. One word would move {him} on. The word is already in your mouth.", how: 'was sleeping at the edge of your field' },
    abandon: { pl: 'river', text: "{n} is in the river with one hand up. The rope is by your foot. You have never done {him} any harm, or {he} you. So why are you standing still?", how: 'was in the river with one hand up' }
  };
  S.mercyDo = {
    cheat: { rev: ['Name the price', "{He} signs. You watch the pen.", "bled {n} dry over a loan"], turn: ['Say you have nothing today', "You say it to the wall behind {him}."], help: ['Lend it, and forget the sum', "You really do forget it. Years on {he} tries to pay you back and you have to argue about whether it ever happened."] },
    betray: { rev: ['Say yes, and then slip out', "At the bend in the lane you hear {him} call your name, once, as a question.", "slipped away and left {n} alone in the dark"], turn: ["Say you're needed at home", "Nobody needs you at home."], help: ['Sit with {him}', "You play a stupid game with pebbles until the window goes grey. {He} sleeps. You stay a bit longer than you have to."] },
    shame: { rev: ['Read it to the council', "You read it well. When you look up, no one is looking at {him}. They're looking at you.", "read {n}'s secret aloud to the council"], turn: ['Put it back where it was', "Someone else will find it. You tell yourself that's not the same thing."], help: ['Burn it, and never tell {him}', "It burns blue at one corner. {He} walks past and says good evening, and you say good evening."] },
    evict: { rev: ['Move {him} on', "The cart leaves two ruts. They fill with rain and stay there all year.", "drove {n} off the edge of your field"], turn: ['Pretend not to have noticed', "You take a different path to the well for a while."], help: ['Bring {him} poles and a roof', "It's an ugly little hut. {He} grows a pumpkin on it, up over the top like a hat."] },
    abandon: { rev: ['Stand still', "It's a long time. Then a fisherman gets to {him}, thank God, and you both have to live here.", "stood on the bank while {n} went under"], turn: ['Run and shout for somebody', "Somebody comes. It wasn't you."], help: ['Throw the rope', "It burns all the skin off your palms. {He} comes up the bank like a great ugly fish, coughing, and you hold on to each other, two strangers, laughing."] }
  };

  // a kindness, coming home
  S.gift = {
    share: { pl: 'market', text: "{n} presses a purse into your hands and closes your fingers over it. {He} can't explain. 'I've just always felt I owed you something,' {he} says, and looks embarrassed.", how: 'pressed a purse into your hands and could not say why' },
    stay: { pl: 'home', text: "You've been ill for days. When the fever thins out there is {n}, who barely knows you, asleep in the chair with a wet cloth in {his} hand.", how: 'sat up nights with you, a near stranger' },
    honour: { pl: 'council', text: "The council has decided it was your fault. It wasn't, but it's late and they want to go home. Then {n} stands up. 'No,' {he} says. {He} looks as surprised as you are.", how: 'stood up for you when no one else would' },
    free: { pl: 'fields', text: "{n} gives you the strip of good land by the water. {He} won't hear of money. 'It's odd,' {he} says. 'It always seemed like yours.'", how: 'gave you the good land by the water' },
    shelter: { pl: 'river', text: "Brown water, up to your chest, then over it. Then an arm. {n} has you by the hair, the shirt, whatever {he} can get. 'Got you,' {he} keeps saying. 'Got you. Got you.'", how: 'pulled you out of the river' }
  };
  S.giftDo = [
    { mode: 'take', l: 'Take it. It was owed to you', s: "It fits you as if it had been made for you. You begin, almost at once, to think of what else you might be owed.", by: 6 },
    { mode: 'thank', l: 'Thank {him}, and mean it', s: "'It's nothing,' says {n}. It isn't nothing. You both stand there grinning like fools.", by: -4 },
    { mode: 'pass', l: 'Do the same for the next person', s: "It goes through your hands and on. You don't see where it ends up. You feel lighter by exactly its weight.", by: -9, cost: 1 }
  ];

  // ---------- things you left standing ----------
  S.marks = {
    wall: { pl: 'fields', d: 'power', text: "There is a wall between your house and the river. It has always been there. You walk around it with the water pots, an hour each way, and nobody can tell you who built it, or what for. You hate it more than a wall deserves.", knows: "You built it. {life} your name was {who}, and you had the stones.", mem: 'the long way round the wall',
      c: [{ mode: 'indulge', l: 'Break a gap, and charge people to use it', s: "Two coppers a pot. You sit in the gap all day with your hand out. It's shady there, against the wall.", coin: 2 }, { mode: 'suppress', l: 'Walk the long way', s: "An hour each way. You've worked out that it will come to six years of your life." }, { mode: 'aware', l: 'Take out the first stone', s: "It comes out as if it had been waiting. By evening there are thirty people pulling. When the last of it goes, you see that the river was very close.", unmark: 'wall', by: -13, clarity: 1 }] },
    house: { pl: 'lane', d: 'wealth', text: "The great house is falling into its own cellar. Three families say it's theirs. Yours is one of them. Your uncle has a map, and he wants you to stand next to him and look large.", knows: "It was yours. {life} you were {who}, and you walked through its rooms at night with a lamp.", mem: 'eleven rooms, and the roof coming in',
      c: [{ mode: 'indulge', l: 'Fight for it', s: "You win, after four years. It rains into all eleven rooms. You put a bucket in each, and lie awake listening to what you own.", coin: 2 }, { mode: 'suppress', l: "Say you want no part of it", s: "You walk past every day and look at the carved door out of the side of your eye." }, { mode: 'aware', l: 'Prop up the roof and let anyone sleep there', s: "By winter there are nine families in it, and a goat. Somebody has hung washing from the carved balcony. It has never looked so much like a house.", unmark: 'house', by: -13, clarity: 1 }] },
    stone: { pl: 'river', d: 'respect', text: "Children are throwing pebbles at the old name-stone by the well. You ask them who {who} was. They don't know. No one does. For some reason your face goes hot.", knows: "It was you. {life} you ran your finger along those letters at dusk.", mem: 'pebbles hitting an old name',
      c: [{ mode: 'indulge', l: 'Chase them off and scrub the letters', s: "You scrub until the name is sharp again. People ask if {who} was a relation. You say yes, and can't think why you said it.", standing: 1 }, { mode: 'suppress', l: 'Walk on, quickly', s: "You hear the pebbles all the way up the lane. Tick. Tick." }, { mode: 'aware', l: 'Pick up a pebble', s: "Your first throw misses. Your second hits the name right in the middle, and a chip flies off, and the children cheer, and you laugh so hard that you have to sit down on it.", unmark: 'stone', by: -13, clarity: 1 }] },
    granary: { pl: 'market', d: 'safety', text: "There's an old granary with a city lock on it that no one will go near. The old people say children starved beside it in the dry year. You've crossed the road to avoid it all your life, and today you have been asked to help clear it.", knows: "It was your lock. {life} you were {who}, and you had grain for three years.", mem: 'an old lock on an old door',
      c: [{ mode: 'indulge', l: 'Say it is cursed, and keep everyone away', s: "They believe you. You've such a frightened face. The lock stays on, and so does whatever is behind it." }, { mode: 'suppress', l: "Say you're ill that day", s: "By afternoon you really are." }, { mode: 'aware', l: 'Break the lock', s: "Inside there is dust, and mice, and light coming through the roof in long bars. That's all. It's just a room. You stand in it until you've stopped shaking. They store the village's seed there now, and there's no lock.", unmark: 'granary', by: -13, clarity: 1 }] },
    tree: { pl: 'lane', d: 'love', text: "It is the hottest day anybody can remember. There's one tree at the bend in the road, enormous, and you crawl into its shade. No one knows who planted it. You sleep there better than you've ever slept anywhere.", knows: "You did. {life} it was a stick with two leaves, and you and {other} laughed at it.", mem: 'the shade of an old tree at the bend',
      c: [{ mode: 'indulge', l: 'Carve your name in it', s: "The sap comes up in the letters. It looks a little like crying. You wish you'd stopped at the first one." }, { mode: 'rest', l: 'Sleep on', s: "Leaves. Light. Leaves.", by: -5, clarity: 1 }, { mode: 'aware', l: 'Take a cutting, and plant it further along', s: "It's a stick with two leaves. Someone going by laughs at it, and so do you. You feel as though you've made this joke before.", by: -13, clarity: 1 }] }
  };
  S.markHow = { wall: 'You built a wall to the river', house: "You built the tallest house", stone: 'You had your name cut in stone', granary: 'You put a lock on the granary', tree: 'You planted a stick with two leaves' };

  // ---------- the rest of a life ----------
  S.sitCall = ['Nobody is under the banyan. You could sit.', 'The banyan has a hollow about your size.', 'There is shade, and no one in it.', 'You could sit, and want nothing for an hour.'];
  S.sit = [
    "You sit. For a long time it's only noise in there: lists, songs, an argument you lost. Then, for about a breath, there is a gap, and you're in it.",
    "An ant crosses your foot. It takes a very long time, and you're there for all of it.",
    "You watch a want come up like a bubble, and get large, and shine, and go. You hadn't known they went by themselves.",
    "You try to find where the thoughts come from. You fall asleep. When you wake, the light has moved, and something is a bit more in its place.",
    "You listen to the leaves until you can't tell which side of your ears they're on.",
    "Someone goes by and asks what you are doing. 'Nothing,' you say, and it's nearly true."
  ];

  S.weather = [
    "The river took the lower fields the year before you came.", "It was a fat year, and everyone was careless and kind.", "There had been fever that spring, and people counted their children twice.",
    "A new road had come through, and not everyone was glad.", "The rains were late.", "The mangoes that year were the best anyone could remember."
  ];

  S.fears = {
    cheat: { mine: "You'll count everything twice, and never trust the sum.", theirs: "You'll check your pocket whenever someone smiles at you." },
    betray: { mine: "Promises will make your mouth dry, your own most of all.", theirs: "When someone says 'always', you'll look for the door." },
    shame: { mine: "You won't be able to bear people laughing in another room.", theirs: "You'll hate to be looked at by more than three people at once." },
    evict: { mine: "You'll never feel that any floor is quite yours.", theirs: "You'll sleep with your shoes beside the bed." },
    abandon: { mine: "Someone knocking at night will stop your heart.", theirs: "The sound of rising water will stop your breath." }
  };
  S.talents = {
    wealth: "You'll be able to count before you can talk.", love: "Babies and stray dogs will go quiet in your arms.", respect: "When you speak, people will wait for the end of the sentence.",
    power: "Other children will look to see what you do first.", safety: "You'll know a day ahead when it's going to rain."
  };
  S.tendencies = {
    indulge: 'Your hands come into this world already closed.', suppress: 'You arrive with your jaw set, holding something down.', aware: 'You arrive looking around, as if it were all rather interesting.',
    inquire: 'You arrive quiet. The midwife has to check that you are breathing.', revenge: 'You arrive with your fists up.', leave: 'You arrive with your face turned to the wall.', release: 'You arrive with your hands open.'
  };

  S.drift = [
    { pl: 'market', text: "There's a market, and a person with your name in it, bargaining over limes. The hand goes out, the coins go over. It is all happening beautifully. No one is doing it.", l: 'Watch' },
    { pl: 'fields', text: "Someone shouts at you about a boundary. The face goes red, the right words come, the matter gets settled. You notice that you weren't angry, and that the anger was very well done.", l: 'Watch' },
    { pl: 'river', text: "The body aches now when it rains. There is the ache. There's the rain. A fan goes on turning for a while after someone has switched it off.", l: 'Watch' },
    { pl: 'lane', text: "A child asks who you are. You open your mouth, and there's a pause in which nothing at all is missing.", l: 'Watch' }
  ];

  // ---------- the ones who haven't left ----------
  // Each is a soul held in one moment. see / text: a light body sees them. feel / dim: a steadier one only feels it.
  S.ghosts = {
    wealth: { see: 'After dark, someone is at the stalls, counting.', feel: "There's a cold spot between the stalls. You keep walking round it.",
      text: "The market is shut. {n} is at the middle stall all the same, counting coins that aren't there onto a board that is. At forty-one {he} stops, and frowns, and begins again.",
      dim: "The market is shut and there's no one in it. But at the middle stall your lips start to move, and you find that you are counting. You get as far as forty-one.",
      ask: ['Ask where the money is', "'Forty-one,' says the dark, not to you. You dig behind the stall for three nights. You find a button. You are still thinking about it in the spring."], mem: 'someone counting to forty-one' },
    love: { see: 'After dark, someone waits at the bend in the lane.', feel: 'At the bend in the lane, after dark, you always feel you are late for something.',
      text: "{n} is at the bend in the lane with a covered plate. {He} looks up at every sound, and {his} face gets ready. Then it isn't them. {He} looks down, and straightens the cloth, and hears something.",
      dim: "There's nobody at the bend. There is a smell of warm bread, though, and such a strong feeling of being waited for that you say 'Sorry' out loud.",
      ask: ["Say that you're the one", "You have never been so welcome anywhere. You go back the next night for more of it, and the next, and at home they begin to eat without you."], mem: 'a covered plate at the bend in the lane' },
    respect: { see: 'After dark, someone is making a speech at the dead fire.', feel: 'No one sits at the council stones after dark. They say it feels like being looked at.',
      text: "The fire is out. {n} is standing at the stones, finishing a speech. {He} comes to the last line, the good one, and waits. The wind goes through the place where the clapping should be. {He} clears {his} throat.",
      dim: "The stones are empty. You sit, and find that your back has straightened, and that you're waiting for someone to say something about you.",
      ask: ['Say it was a fine speech', "It starts again from the beginning. You stay for all of it. Walking home, you notice you have begun to work on one of your own."], mem: 'a speech with nobody at the end of it' },
    power: { see: 'After dark, someone is shouting orders in the far field.', feel: 'At dusk your oxen stop dead in the far field, and will not be told.',
      text: "'Lift,' says {n}, to a field with nobody in it. 'Lift.' There was a beam here once, and eleven men. {He} leans in with {his} own shoulder to show them how. 'Again,' {he} says.",
      dim: "There's no one in the field. But your jaw has set, and your shoulder is pushing at nothing, as hard as it can.",
      ask: ['Learn how to do that voice', "You stand in the dark and get it almost exactly. In the morning you use it on the ox boy. He drops everything he is carrying."], mem: "a voice in an empty field, saying 'Lift'" },
    safety: { see: 'After dark, someone is checking the knots on a boat that has gone.', feel: "There's a place on the river bank where your chest goes tight.",
      text: "{n} is kneeling at the mooring post, testing a knot. There's no rope, and there hasn't been a boat there for years. {He} pulls it tight, and gets up, and goes four steps, and comes back to make sure.",
      dim: "There's no one at the mooring post. You check your pocket. You check your other pocket. You go four steps, and come back, and check.",
      ask: ['Help with the checking', "You go over it together. It's a comfort, having company. That night you check your own door nine times, and that's a comfort too, up to about the sixth."], mem: 'a knot in a rope that was not there' }
  };
  S.peace = [
    "You clap softly, once to each side and once in front, the way you'd wake a sleeper you were fond of. You breathe out for as long as there is breath. {n} stops in the middle of it, and looks at {his} hands. 'Oh,' {he} says. And then it's only a place, at night, with frogs.",
    "You don't explain anything. You sit near by and breathe until the two of you are breathing together, and you think: whatever it was, let it be all right now. After a while you notice you are breathing by yourself.",
    "You clap, and wait, and breathe. {n} looks up, straight at you, like someone who has been called in to supper after a very long afternoon. {He} doesn't look back at what {he} was doing. That's how you know."
  ];
  S.peaceDim = "You can't see who you are doing it for. You clap softly, and breathe out for as long as there is breath, and hold only one thing in your mind: let it be all right. By and by the cold isn't there. Weeks later it comes to you who it was. {n}. You couldn't say how you know.";
  S.ghostHow = 'was still there after dying, unable to go';
  S.helpHow = 'came to where you were standing, clapped twice, and wished you peace';

  // you, when you don't know that you have died
  S.stay = [
    "You feel better, as a matter of fact. You get up and go {there}. Nobody says good morning. And here it is again: {text}.",
    "You do it again, a little better this time. Four summers go by, and you notice them about as much as someone else's weather. Then, as if for the first time: {text}.",
    "People walk round the place where you are standing. They don't know that they do it. A dog looks straight at you, and then away, out of politeness. Now, where were you? {Text}.",
    "Someone has come and sat down near by. They clap softly, once to each side. They don't know who you were. They hope it will be all right, whatever it is. It hadn't occurred to you that it might be."
  ];

  // ---------- how you live, and what it does to the body that carries you ----------
  S.ways = [
    { k: 'way_food', pl: 'home', text: "It's the wedding season, and there have been eleven weddings. You ate at all of them. Tonight there's a twelfth. There is also, at home, a pot of rice and greens, and an early lamp.",
      c: [{ mode: 'heavy', l: 'Go to the twelfth', s: "It's magnificent. You have to be helped home. For a month everything reaches you as if through a blanket, your own name included.", light: -3 },
        { mode: 'show', l: 'Eat nothing for nine days, and mention it', s: "You do mention it. By the sixth day you can think of nothing but bread, and of who has noticed.", light: -1, d: 'respect', by: 5 },
        { mode: 'light', l: 'Stay in, and eat the rice slowly', s: "You're asleep before the drums start. In the morning the smell of the rain reaches you a whole minute before the rain does.", light: 3 }] },
    { k: 'way_breath', pl: 'lane', text: "You've been in a hurry since the spring. This morning, at the bend, you notice that you are holding your breath, and that you may have been holding it since you were nineteen.",
      c: [{ mode: 'heavy', l: "There's no time for this", s: 'You get a great deal done that year. You could not say what.', light: -2 },
        { mode: 'show', l: 'Take one deep, important breath', s: "You do it rather well. You look round to see if anyone saw.", d: 'respect', by: 3 },
        { mode: 'light', l: 'Let it out, and wait for the next one', s: "It comes by itself. It has been coming by itself all along. And the lane turns out to be full of things: a hen, some heat, somebody's washing.", light: 3 }] },
    { k: 'way_room', pl: 'home', text: "There was a quarrel in this house nine days ago. It's over, and nobody speaks of it. Nobody sits in that corner, either. The cat goes round.",
      c: [{ mode: 'heavy', l: 'Shut the door on that room', s: "You gain a cupboard. In time you forget what is in it. You go on walking past it a bit faster than you walk past other things.", light: -2 },
        { mode: 'show', l: 'Fill it with guests', s: "They have a lovely time, all in the other three corners.", light: -1, d: 'love', by: 3 },
        { mode: 'light', l: 'Open the shutters, clap in each corner, and sit there', s: "You feel a perfect fool for three corners. In the fourth, something you hadn't known you were hearing stops. The cat comes and lies down in it.", light: 3, quiet: true, practice: true }] },
    { k: 'way_night', pl: 'home', text: "You don't sleep any more so much as stop. You lie there with the lamp lit, going over it all, and by cock-crow you have won every argument and eaten the sweets.",
      c: [{ mode: 'heavy', l: 'Go over it once more', s: "You win again. The sun comes up like someone banging a pan.", light: -3 },
        { mode: 'show', l: 'Get up and work instead', s: "There's more money that year. Your eyes look like two holes burnt in a cloth.", light: -1, coin: 1, d: 'wealth', by: 3 },
        { mode: 'light', l: 'Put out the lamp and open the window', s: "The dark comes in, and it's full of frogs. You listen to one frog. You mean to listen to another.", light: 3 }] }
  ];
  S.body = {
    heavy: 'Your body has grown heavy. Things reach you as if through a blanket.',
    steady: 'Your body has found its level.',
    light: 'Your body feels light. You begin to notice what you used to walk straight past.'
  };
  S.air = ['The air is thick here, as in a room where someone has just stopped shouting.', "A chill gets you at the elbow and you step to one side. So, you notice, does everybody.", "Dogs won't cross this bit of ground.", 'You drop your voice, and can\'t think why.'];

  S.whisper = { wealth: 'Take it. We never had enough.', love: "Don't let them go. We let them go.", respect: 'Make them remember our name.', power: 'Stand on it. We were stood on.', safety: 'Bar the door. We know what comes.' };
  S.lineQuiet = { right: "At your right shoulder your mother's people go quiet, like birds when the light goes.", left: "At your left shoulder your father's people sit down, one after another, and are quiet." };
  S.clear = [
    "You clap once to the left, once in front, once to the right, and feel silly, and then you don't. You let one breath out until it is a sound, and then until it isn't. The afternoon looks washed.",
    "Left. Front. Right. Front. It's like shaking out a cloth. Then a long breath, with a hum at the bottom of it that seems to have been going on before you joined in."
  ];
  // everything takes the same road in
  S.forming = [
    "First there's only a kind of hum. Then it's warm. Then you are in water, for what feels like a million years and is nine months.",
    'You come down into it by the road everything takes: a hum, a warmth, and then water. You have a tail for a while, and lose it. Then there is air, and it is outrageous.',
    "Water again. You know how to do this. You've been a drop, and a fish, and very nearly a frog, and nobody has asked you for anything. Then somebody turns on the light."
  ];

  // ---------- building a scene ----------
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  S.build = function (G, k, npc, o) {
    o = o || {};
    const L = G.life, f = (t, m) => V.fill(G, t, npc, m), last = G.past[G.past.length - 1];
    const sc = { k, kind: k, d: null, place: 'lane', npc: npc ? npc.id : null, text: '', knows: npc ? V.knows(G, npc.id) : '', voices: {}, choices: [], mem: null };
    const add = c => { ['l', 's', 'did', 'did2'].forEach(x => { if (c[x]) c[x] = f(c[x]); }); sc.choices.push(Object.assign({}, c, { label: c.l, say: c.s })); };

    if (k === 'sit') {
      sc.place = 'banyan'; sc.text = 'The banyan is older than the village. Its roots come down like rain that stopped halfway.';
      add({ mode: 'sit', l: 'Sit down', s: S.sit[Math.floor(V.rnd(G) * S.sit.length)], clarity: V.T.sit + (L.light >= V.T.see ? 1 : L.light < V.T.feel ? -1 : 0) });
      add({ mode: 'clear', l: 'Clear the air first, and then sit', s: S.clear[(G.seen.clear = (G.seen.clear || 0) + 1) % 2], clarity: V.T.sit - 1, light: 3, quiet: true, practice: true });
      return sc;
    }
    if (k.startsWith('way_')) {
      const w = S.ways.find(x => x.k === k);
      sc.kind = 'way'; sc.place = w.pl; sc.text = w.text;
      w.c.forEach(c => add(Object.assign({}, c)));
      return sc;
    }
    if (k === 'ghost') {
      const g = npc.ghost, x = S.ghosts[g.d], sees = L.light >= V.T.see, kin = L.kin[npc.id];
      sc.kind = 'ghost'; sc.type = sees ? 'seen' : 'felt'; sc.d = g.d; sc.place = g.place; sc.sees = sees; sc.text = f(sees ? x.text : x.dim); sc.mem = x.mem;
      sc.knows = kin ? `You know this light. It is ${npc.name}, ${kin.rel}. You carried ${npc.sex === 'f' ? 'her' : 'him'} to the river yourself.` : sc.knows || (sees ? '' : `You know what this is. It was ${npc.name}, who died, and hasn't noticed.`);
      sc.voices = { manas: 'Go. Go now.', ego: sees ? "It can't see me. Why can't it see me?" : "I'm not frightened. I just don't like it here.", chitta: 'You have done one thing over and over, too.', buddhi: "It isn't wicked. It's busy." };
      add({ mode: 'indulge', l: x.ask[0], s: x.ask[1], light: -1 });
      add({ mode: 'leave', l: 'Go home, and bolt the door', s: "You say it was mist. You take the long way round from then on, and so do your children, and none of them could tell you why." });
      add({ mode: 'peace', l: sees ? 'Clap softly, breathe, and wish {him} peace' : 'Clap softly, breathe, and wish peace on whoever it is', s: sees ? S.peace[(G.seen.peace = (G.seen.peace || 0) + 1) % 3] : S.peaceDim, cost: 1, clarity: 1, light: 1, quiet: true, practice: true, deed: V.KIND[g.d], did: 'wished {n} peace, after {he} had died and stayed' });
      return sc;
    }
    if (k === 'root') {
      sc.place = 'banyan'; sc.kind = 'root';
      sc.text = "Everything you ever wanted is standing a little way off in the evening, like cattle, not going anywhere, not needing anything. It's very quiet. One thing is still here: the one who wanted it all.";
      add({ mode: 'root', l: 'Turn around, and look at that one', s: "You turn. You look for the one who was born, and cheated, and loved, and died, and was born. There's the looking. It has no back to turn to. It has been here the whole time, in every one of those lives, and nothing that happened there has left a mark on it.", free: true });
      add({ mode: 'wait', l: 'Not yet. Someone is calling your name', s: "Someone was. It was about supper. The cattle look up, and look down again." });
      return sc;
    }
    if (k === 'drift') {
      const x = S.drift[(o.i - 1) % S.drift.length];
      sc.kind = 'drift'; sc.place = x.pl; sc.text = x.text; add({ mode: 'drift', l: x.l, s: "It goes on by itself." });
      return sc;
    }
    if (k === 'mask') {
      const m = S.masks[L.mask.d], young = V.living(G).filter(s => s.id && V.age(G, s) > 15 && V.age(G, s) < 32)[0];
      sc.d = L.mask.d; sc.place = 'council'; sc.text = f(m.slip, { young: young ? young.name : 'A younger one' });
      sc.voices = { manas: 'Do something. Do it louder.', ego: `But I am ${m.name}. If I'm not, then who's this?`, chitta: 'It plays you the best year, again.', buddhi: 'It was a coat. It was a good coat.' };
      sc.mem = `the days when you were ${m.name}`;
      add({ mode: 'indulge', l: `Remind them that you are ${m.name}`, s: 'They let you win. You can tell that they are letting you.', by: Math.min(16, 5 + 3 * L.mask.grip) });
      add({ mode: 'suppress', l: 'Say you were tired of it anyway', s: "You say it to the doorpost, there being no one else in." });
      add({ mode: 'aware', l: 'Take it off, and see what is left', s: "What's left is an old person in the sun with nothing to keep up. The sun is extraordinary. It must have been doing this for years.", by: -12, clarity: 1 });
      return sc;
    }
    if (k === 'widow') {
      const wife = last.rel[npc.id] ? last.rel[npc.id].rel : 'wife';
      sc.place = 'lane'; sc.d = 'love'; sc.mem = "an old hand against your face";
      sc.text = f("An old {man} stops in the lane and looks at you. {He} puts down {his} basket. 'Come here, small one,' {he} says, and takes your chin in {his} hand, and turns your face to the light, and goes very still.");
      sc.knows = f(`You know this light, and this face. Last life you were ${last.name}, and {n} was your ${wife}.`);
      sc.voices = { manas: 'Smells of smoke and limes.', ego: "I'm not small.", chitta: 'A plate, kept warm. Whose?', buddhi: '' };
      add({ mode: 'suppress', d: 'love', l: 'Pull away and run home', s: "You look back from the corner. {He} is still standing there, looking at {his} own hand." });
      add({ mode: 'stay', d: 'love', l: 'Let {him} look', s: f("'{past} used to frown just like that,' {he} says to nobody. Then {he} gives you a lime and picks up the basket. You keep the lime until it's hard as wood."), by: -5 });
      add({ mode: 'speak', d: 'love', l: 'Say the word that has come into your mouth', s: "It's a small, silly word. You don't know what it means. {n} sits down in the middle of the road and laughs until the tears run, and won't tell anyone why.", by: -9, clarity: 1 });
      return sc;
    }
    if (k === 'mychild') {
      const m = last.modes, hard = (m.indulge || 0) + (m.revenge || 0) + (m.suppress || 0) > (m.aware || 0) + (m.inquire || 0) + (m.release || 0);
      sc.place = 'river'; sc.d = 'love'; sc.mem = 'a grown stranger talking about {parent}'.replace('{parent}', last.sex === 'f' ? 'their mother' : 'their father');
      sc.text = f(hard
        ? "{n} is mending a net and talking, the way grown people talk around children. 'My {parent}, now. {past}. Do you know what I remember? The counting. Always counting something. I used to stand in the door and wait for {phim} to get to the end.'"
        : "{n} is mending a net and talking, the way grown people talk around children. 'My {parent}, now. {past}. Never came in at that door without looking to see who was there first. You wouldn't think you'd miss a thing like that.'");
      sc.knows = f(`You know this light, and this face. Last life you were ${last.name}. {n} is your child, and is older than you.`);
      sc.voices = { manas: 'Can I hold the net?', ego: '', chitta: 'A child in a doorway, waiting. You were on the other side.', buddhi: '' };
      add({ mode: 'suppress', d: 'love', l: 'Ask if you can go now', s: "'Go on, then,' says {n}. You run all the way to the bend and then don't know why you ran." });
      add({ mode: 'stay', d: 'love', l: hard ? 'Say {past} was probably frightened' : 'Ask what else {past} did', s: hard ? "{n} stops with the needle in the air. 'Frightened,' {he} says. 'Huh.' {He} doesn't speak again for some time, but it's a different sort of quiet." : "{He} tells you eleven more things. You were there for all of them. You forget them on the way home, except the feeling.", by: -8, clarity: 1 });
      return sc;
    }
    if (k === 'tale') {
      const ds = G.deeds.filter(d => d.by === 0 && d.life === last.life).sort((a, b) => b.w - a.w)[0];
      const did = ds ? ds.did.replace(/\byour own\b/g, last.sex === 'f' ? 'her own' : 'his own').replace(/\byou\b/g, last.sex === 'f' ? 'she' : 'he').replace(/\byour\b/g, last.sex === 'f' ? 'her' : 'his') : null;
      sc.place = 'council'; sc.d = 'respect'; sc.mem = 'an old story by the fire';
      sc.text = did ? `There's a fire, and they are telling the one about ${last.name}, who ${did}. Everybody knows it. The children join in at the good parts.` : `There's a fire, and somebody mentions ${last.name}. 'Who?' says someone else. They try for a while to remember one thing about ${last.name}, and then talk about goats.`;
      sc.knows = `You are ${last.name}. You were. They've got most of it right.`;
      sc.voices = { manas: 'Is there more food?', ego: "Why are my ears hot?", chitta: "That isn't how it went. How would you know how it went?", buddhi: '' };
      add({ mode: 'laugh', l: 'Laugh along with the others', s: "You laugh in the right places. It's a good story. It's a bit thin somehow, like soup.", d: 'respect', by: 2 });
      add({ mode: 'indulge', d: 'respect', by: 5, l: "Say it wasn't like that", s: "'And how would you know?' says the teller, and everyone laughs at you instead. You don't know how you'd know." });
      if (ds) add({ mode: 'ask', d: 'respect', l: `Ask what happened to ${ds.toName}`, s: "The teller stops. 'Do you know,' she says, 'nobody ever asks that.' She looks into the fire. 'I don't know, child. I should, shouldn't I?'", by: -7, clarity: 1 });
      else add({ mode: 'ask', d: 'respect', l: 'Feel oddly pleased', s: "You eat your rice. Nobody remembers. It's restful, like taking off a shoe.", by: -7, clarity: 1 });
      return sc;
    }
    if (k === 'child') {
      sc.place = 'home'; sc.d = 'love'; sc.kind = 'child'; sc.mem = f('{n}, an hour old and furious');
      sc.text = f("It's nearly dawn. They put {n} in your arms: an hour old, purple, and furious. A hand the size of a petal closes on your thumb.");
      if (!sc.knows && o.was) sc.knows = `You know this light. It was ${o.was.name}, ${o.was.rel}, and it has come back in at your door.`;
      sc.voices = { manas: 'So small. What if I drop {him}?'.replace('{him}', npc.sex === 'f' ? 'her' : 'him'), ego: 'Mine. My eyes. My name.', chitta: sc.knows ? 'You have met. It is not possible, but you have met.' : 'Someone held you like this.', buddhi: 'Through you. Not from you.' };
      add({ mode: 'indulge', l: "'Mine,' you say", s: "You say it into the top of {his} head, over and over, like someone locking a door." });
      add({ mode: 'suppress', l: 'Hand {him} back. There is work to do', s: "There is always work to do. You're out in the field by sunrise with one thumb still warm." });
      add({ mode: 'aware', l: 'Hold {him} the way you would hold water', s: "You hold as much as stays. {He} stops shouting and looks at you, with great suspicion, for a long time." });
      return sc;
    }
    const rev = (r, n) => (n % 2 || !r.l2 ? { l: r.l, s: r.s, did: r.did } : { l: r.l2, s: r.s2, did: r.did2 });
    const times = key => (G.seen[key] = (G.seen[key] || 0) + 1);
    if (k === 'wrong') {
      const kinds = V.D.map(d => V.HARM[d]).sort((a, b) => (G.seen['h_' + a] || 0) - (G.seen['h_' + b] || 0) || npc.groove[V.DESIRE_OF[b]] - npc.groove[V.DESIRE_OF[a]]);
      const kind = kinds[0], n = (G.seen['h_' + kind] = (G.seen['h_' + kind] || 0) + 1), h = S.harm[kind][(n - 1) % 2], r = rev(S.revenge[kind], times('v_' + kind)), d = V.DESIRE_OF[kind];
      sc.d = d; sc.place = h.pl; sc.text = f(h.text); sc.mem = f(h.mem);
      sc.voices = { manas: 'It burns. Do something.', ego: 'To ME. {He} did this to ME.'.replace('{He}', npc.sex === 'f' ? 'She' : 'He'), chitta: "It will play you this one often.", buddhi: "You'll carry it as long as you hold it. {n} won't.".replace('{n}', npc.name) };
      add({ mode: 'revenge', l: r.l, s: r.s, deed: kind, did: r.did, w: 2.8 });
      add({ mode: 'leave', l: S.leave.l, s: S.leave.s, deed: kind, deedBy: 'npc', did: h.did, w: 2.6 });
      add({ mode: 'release', l: S.letgo.wrong.l, s: S.letgo.wrong.s, cost: 1, clarity: 1 });
      return sc;
    }
    if (k.startsWith('mark_')) {
      const m = o.mark, x = S.marks[m.k], more = { who: m.name, other: m.other || 'someone', life: V.lifeName(G, m.life) };
      sc.kind = 'mark'; sc.mark = m.k; sc.d = x.d; sc.place = x.pl; sc.text = f(x.text, more); sc.knows = f(x.knows, more); sc.mem = x.mem;
      sc.voices = { manas: { wall: 'My arms hurt.', house: 'Carved doors.', stone: 'Stop it. Stop them.', granary: 'Not in there.', tree: 'Cool. Dark. Yes.' }[m.k], ego: { wall: 'Who did this to us?', house: 'It should have been ours all along.', stone: 'People should have some respect.', granary: "Why me?", tree: 'This is my spot.' }[m.k], chitta: 'You have been here before. You have never been here before.', buddhi: 'Someone made this. It can be unmade.' };
      if (m.k === 'tree') sc.voices.buddhi = 'Someone gave this away, and it kept growing.';
      x.c.forEach(c => add(Object.assign({}, c, { l: f(c.l, more), s: f(c.s, more), cost: c.mode === 'aware' ? 1 : 0 })));
      return sc;
    }
    if (k === 'return') {
      const x = o.deed, d = V.DESIRE_OF[x.kind], same = x.life === G.lifeNo;
      sc.kind = 'return'; sc.deed = x.id; sc.d = d; sc.same = same; sc.knows = V.knows(G, npc.id, x);
      const cold = same ? 'You remember exactly.' : ["Your hands have gone cold. You don't know why.", 'You have stood here before. You have never stood here before.', 'It is only a stranger. Why is your heart going like that?'][x.id % 3];
      if (V.isHarm(x.kind) && x.by === 0) {
        const n = (G.seen['h_' + x.kind] = (G.seen['h_' + x.kind] || 0) + 1), h = S.harm[x.kind][(n - 1) % 2], r = rev(S.revenge[x.kind], times('v_' + x.kind)), t = times('comesBack');
        const go = same ? S.letgo.same : [S.letgo.back, S.letgo.back2, S.letgo.back3][(t - 1) % 3];
        sc.type = 'comesBack'; sc.place = h.pl; sc.text = f(h.text); sc.how = f(h.did); sc.mem = f(h.mem);
        sc.voices = { manas: ['It burns. Do something.', 'Hot. Loud. Hit back.', 'Not again. Why again?'][t % 3], ego: same ? 'That was years ago. That was different.' : f(['What did I ever do to {n}?', 'Nobody treats me like this.', 'I have never hurt anyone in my life.'][t % 3]), chitta: cold, buddhi: 'This is older than today. One of you has to put it down.' };
        add({ mode: 'revenge', l: r.l, s: r.s, deed: x.kind, did: r.did, w: 3 });
        add({ mode: 'leave', l: S.leave.l, s: S.leave.s });
        add({ mode: 'release', l: go.l, s: go.s, cost: 1, clarity: 2, close: true });
      } else if (V.isHarm(x.kind)) {
        const m = S.mercy[x.kind], y = S.mercyDo[x.kind];
        sc.type = 'mercy'; sc.place = m.pl; sc.text = f(m.text); sc.how = f(m.how); sc.mem = f('{n}, at your mercy');
        sc.voices = { manas: 'Now. While {he} is down.'.replace('{he}', npc.sex === 'f' ? 'she' : 'he'), ego: 'Serves {him} right. For what?'.replace('{him}', npc.sex === 'f' ? 'her' : 'him'), chitta: cold, buddhi: 'This is older than today. You are the one holding it now.' };
        add({ mode: 'revenge', l: y.rev[0], s: y.rev[1], deed: x.kind, did: y.rev[2], w: 3, close: true });
        add({ mode: 'leave', l: y.turn[0], s: y.turn[1] });
        add({ mode: 'release', l: y.help[0], s: y.help[1], cost: 1, clarity: 2, close: true });
      } else {
        const g = S.gift[x.kind];
        sc.place = g.pl;
        if (x.by === 0) {
          sc.type = 'gift'; sc.text = f(g.text); sc.how = f(g.how); sc.mem = f('what {n} did for you, for no reason');
          sc.voices = { manas: 'For me?', ego: 'Well. About time.', chitta: cold, buddhi: 'It was never yours to keep. Not then either.' };
          S.giftDo.forEach(c => add(Object.assign({}, c, { close: true })));
        }
      }
      return sc;
    }

    // one of the five desires
    const e = S.encounters.find(x => x.k === k);
    sc.kind = 'desire'; sc.d = e.d; sc.place = e.pl; sc.text = f(e.text); sc.mem = f(e.mem);
    const back = L.fear && L.fear.d === e.d ? { cheat: 'Coins. A torn page. Someone sorry.', betray: 'Someone promising. Someone gone.', shame: 'Laughter, in another room.', evict: 'Pots tied to a cart.', abandon: 'Water. Lamplight. A door.' }[L.fear.kind] + " You don't know whose this is." : null;
    const prior = L.memories.filter(m => m.d === e.d).pop();
    sc.voices = { manas: f(e.manas), ego: f(e.ego), chitta: back || (prior ? `It brings you ${prior.text}, again.` : L.age < 14 ? 'Nothing yet. It is all new.' : 'It has seen something like this before.'), buddhi: f(S.hint[e.d]) };
    if (L.line) ['right', 'left'].forEach(x => { const q = L.line[x]; if (q && !q.quiet && q.d === e.d) sc.voices[x] = S.whisper[e.d]; });
    add(Object.assign({ mode: 'indulge' }, e.a));
    add(Object.assign({ mode: 'suppress' }, e.b));
    add(Object.assign({ mode: 'aware', cost: 1 }, e.c));
    if (L.age > 14) { const r = G.roots[e.d]; add({ mode: 'inquire', cost: 3, l: S.inquireLabel[Math.min(2, r)], s: S.roots[e.d][Math.min(2, r)] }); }
    return sc;
  };
  S.cap = cap;
})(typeof globalThis !== 'undefined' ? globalThis : this);
