import type { Expr } from "../../game/scene";

export type DateChoice = { label: string; delta: number; reply: string };
export type DateBeat = { bg: string; expr?: Expr; scene: string; line?: string; choices: DateChoice[] };

export const MARLOWE_DATE_BEATS: DateBeat[] = [
      {
        bg: "stand",
        expr: "happy",
        scene:
          "The orchard smells like woodsmoke and cold apples. Marlowe is waiting by the farm stand in an olive utility jacket over a cream henley, her black leather crossbody bag stuffed so full it won't close. She spots you, waves with her whole arm, and nearly knocks over a crate of Honeycrisps.",
        line: "Hi! You're here! I brought a blanket and a thermos of hot cider. They're in the bag, which is why the bag looks like that. I'm talking really fast. I do that when I'm nervous. I'm not nervous. Okay, I'm a little nervous.",
        choices: [
          { label: "You look great. And it's okay to be nervous. I am too.", delta: 2, reply: "Marlowe lets out a big breath and laughs. Oh, thank goodness. Okay. Two nervous people and a thermos. We'll be fine." },
          { label: "A whole thermos? You came prepared.", delta: 1, reply: "Always! Bakers plan ahead. You'd be amazed what fits in this bag." },
          { label: "Wow, you really do talk fast.", delta: -1, reply: "Marlowe's smile wobbles. Yeah. I've been told. I'll slow down." },
        ],
      },
      {
        bg: "stand",
        scene:
          "At the stand, a farmer has set out paper cups of sliced apples to taste. Marlowe takes this extremely seriously, tasting each one with her eyes closed.",
        line: "Okay. Ranking. Honeycrisp is too sweet to bake with, Granny Smith is for pies and nothing else, and Cortland is criminally underrated. It doesn't brown when you slice it! Nobody talks about that!",
        choices: [
          { label: "What's your number one? And why?", delta: 2, reply: "Marlowe lights up. Northern Spy. It holds its shape in a pie and tastes like October. My grandma swore by it, and she was never wrong about apples." },
          { label: "I had no idea apples were this complicated.", delta: 1, reply: "Oh, they're very complicated. I could go for an hour. I won't. Maybe twenty minutes." },
          { label: "An apple's an apple.", delta: -1, reply: "Marlowe gasps, then sighs. I'm going to pretend you didn't say that. For both our sakes." },
        ],
      },
      {
        bg: "stand",
        scene:
          "Marlowe digs into her bag and pulls out a paper bundle tied with string. It's still a little warm.",
        line: "New batch. Brown butter and cinnamon. I made a dozen and hid them on top of the fridge, because if my brothers find cookies, they're gone in an hour. Brothers are basically raccoons.",
        choices: [
          { label: "Thank you. Now tell me about the raccoons. All four of them.", delta: 2, reply: "Marlowe laughs so loud the farmer looks over. Okay, so. The oldest thinks he's my dad, the twins are a menace, and the baby is six foot two. And my sisters are the only reason I'm still sane." },
          { label: "These smell amazing.", delta: 1, reply: "Right? Eat one now, while it's warm. That's the rule." },
          { label: "Cookies before lunch?", delta: -1, reply: "It's a date! The rules are different on dates. Marlowe tucks the bundle back into her bag a little stiffly." },
        ],
      },
      {
        bg: "stand",
        expr: "happy",
        scene:
          "Near the gate hangs an old wooden sign with the orchard's name burned into it. Marlowe runs her paw along the edge.",
        line: "We came here every fall when I was a kid. My dad drove all nine of us in this awful green van. No fighting over the radio allowed, so he made us sing instead. Really badly. I still know all the harmonies.",
        choices: [
          { label: "What's your favorite memory from those drives?", delta: 2, reply: "Marlowe goes soft. My grandma riding up front, cutting apple slices with her little pocketknife and passing them back. She always gave me the first one. She said bakers taste first." },
          { label: "Nine people in one van sounds like chaos.", delta: 1, reply: "Total chaos. The best kind." },
          { label: "Sounds kind of corny.", delta: -1, reply: "Maybe. Marlowe drops her paw from the sign. I liked it, though." },
        ],
      },
      {
        bg: "rows",
        expr: "happy",
        scene:
          "Out in the rows, the trees are heavy with red apples. Marlowe claims a wooden ladder and starts climbing before you can offer.",
        line: "I'm going up! The best ones are always at the top, everybody knows that. Hold the ladder for me? And don't judge my ladder form.",
        choices: [
          { label: "Hold the ladder steady and call out the best apples you can see.", delta: 2, reply: "Up there! No, left! Marlowe follows your directions, laughing, and drops a perfect apple right into your hands. Teamwork!" },
          { label: "Be careful up there.", delta: 1, reply: "I'm always careful! Mostly. Marlowe grins down at you." },
          { label: "Wander off to look at another tree.", delta: -1, reply: "Marlowe looks down and finds nobody holding the ladder. Oh. Okay. She climbs down slowly, on her own." },
        ],
      },
      {
        bg: "rows",
        expr: "neutral",
        scene:
          "You sit on overturned crates between the trees. Marlowe turns an apple over in her paws and goes quiet for ten whole seconds, which you suspect is a personal record.",
        line: "Can I tell you the real worry? It's not the money. It's that I finally open the bakery, and the cinnamon rolls aren't as good as Grandma's, and everyone can tell. It's her recipe. I don't want to be the one who lets it down.",
        choices: [
          { label: "You won't let it down. You'll earn it. And I'm going to be your first customer.", delta: 2, reply: "Marlowe looks at you for a long moment, eyes shining. First customer. Okay. I'm holding you to that. You get the first roll out of the oven." },
          { label: "Recipes change over time. That's okay.", delta: 1, reply: "Maybe. I just want her to be proud of me. Marlowe smiles a little." },
          { label: "So don't use her recipe.", delta: -1, reply: "Marlowe stares at you. It's not about the recipe. Never mind." },
        ],
      },
      {
        bg: "rows",
        expr: "awkward",
        scene:
          "A breeze shakes a few leaves loose. Marlowe glances over at you, then down at her boots.",
        line: "Honest question. Am I too loud? With six siblings, you had to be loud to get the last roll. But sometimes I think I'd like one person I can just be quiet with.",
        choices: [
          { label: "I like you loud. And I can do quiet too. We can have both.", delta: 2, reply: "Marlowe bumps her shoulder against yours and leaves it there. Both. Yeah. I'd like both." },
          { label: "You're not too loud.", delta: 1, reply: "Okay. Good. Marlowe relaxes, just a little." },
          { label: "Maybe a little, yeah.", delta: -1, reply: "Oh. Marlowe laughs, but it's quieter than usual. Noted." },
        ],
      },
      {
        bg: "barn",
        expr: "neutral",
        scene:
          "By the time you reach the cider barn, the sky has gone orange and purple. Marlowe spreads her blanket by the hay wagon and pours two cups of hot cider from the thermos.",
        line: "Okay, your turn. Pretend the bakery opens tomorrow. What's on the menu? You only get three things.",
        choices: [
          { label: "Your grandma's cinnamon rolls, a Northern Spy apple pie, and whatever you're excited to bake that week.", delta: 2, reply: "Marlowe sets her cup down very carefully. You were listening. The whole time. Nobody listens that well when I talk about apples." },
          { label: "Croissants, muffins and coffee.", delta: 1, reply: "Classic! Safe. I can work with safe." },
          { label: "Can it just be cookies?", delta: -1, reply: "Just cookies? Marlowe laughs, a little thinly. I'll put that in the suggestion box." },
        ],
      },
      {
        bg: "barn",
        expr: "awkward",
        scene:
          "Marlowe's phone buzzes inside her bag. She checks it, and her eyes go wide. It's her mom. She answers, and the very first thing you hear is: Did you meet anyone nice?",
        line: "Mom! I'm at the orchard, I'm... yes. Yes, I'm with someone. No, you can't... She wants to say hi to you. I'm so sorry. You don't have to.",
        choices: [
          { label: "Take the phone and say hi to her mom, nice and easy.", delta: 2, reply: "You say hello, and her mom says something that makes you laugh. Marlowe hides her face in her jacket collar, but she's grinning. Okay, she likes you. That's a problem now. She's going to ask about you every single day." },
          { label: "Wave at the phone and let Marlowe handle it.", delta: 1, reply: "Marlowe says goodbye fast and hangs up. She says hi. And that you have nice manners, apparently." },
          { label: "Ask Marlowe to hang up.", delta: -1, reply: "Marlowe hangs up quickly. Sorry. That was... sorry. She shoves the phone back in her bag." },
        ],
      },
      {
        bg: "barn",
        expr: "happy",
        scene:
          "The first stars come out over the barn roof. The lantern on the hay wagon flickers, and a cold wind tugs at the blanket. Marlowe zips her jacket halfway and shivers anyway.",
        line: "You know what's weird? This is the first whole day in months I haven't worried about rent, or ovens, or any of it. Not once. I think that's because of you.",
        choices: [
          { label: "Pull the blanket around both of you and sit a little closer.", delta: 2, reply: "Marlowe tucks herself against your side, warm and solid, and lets out a long, happy sigh. Yeah. This is nice. This is really nice." },
          { label: "I'm glad you got a day off from worrying.", delta: 1, reply: "Me too. Marlowe smiles into her cider. I should do this more." },
          { label: "It's getting cold. Should we pack up?", delta: -1, reply: "Oh. Sure. Marlowe starts folding the blanket, a little too quickly." },
        ],
      },
];

export const SAOIRSE_DATE_BEATS: DateBeat[] = [
      {
        bg: "dunes",
        expr: "happy",
        scene:
          "The boardwalk glows orange in the last of the sunset. Saoirse is already waiting at the top of the dune path, ukulele slung on her back, a thermos poking out of her small black shoulder bag. Her cream turtleneck is tucked into light jeans, and she is standing way too casually for someone who has clearly been there a while.",
        line: "Oh, hey. I just got here. Totally just got here. Okay, forty minutes ago. I brought chili hot chocolate, because I know you pay attention. Don't make it weird.",
        choices: [
          { label: "I wouldn't have missed it. And you look relaxed. I like it on you.", delta: 2, reply: "Saoirse opens her mouth for a comeback, and nothing comes out. Relaxed. Huh. Nobody's said that to me in a year. Okay. You can stay." },
          { label: "Chili hot chocolate. Bold choice.", delta: 1, reply: "Bold is the whole brand. She unscrews the lid and hands you the first cup." },
          { label: "Forty minutes early? Somebody's eager.", delta: -1, reply: "Saoirse's grin goes flat. I'm not eager. I'm punctual. There's a difference. She hands you the cup without looking at you." },
        ],
      },
      {
        bg: "dunes",
        scene:
          "She stops halfway down the boardwalk, where the dunes open up. The sun is half under the water, and the whole sky has gone peach and violet.",
        line: "No parking lot. Look at that. That's the first view I've had in a year that isn't through a window.",
        choices: [
          { label: "What's it like being somewhere with no schedule?", delta: 2, reply: "Saoirse thinks about it for longer than she'd like to admit. Weird. Like waiting for a cue that never comes. I think I like it." },
          { label: "It's a great view.", delta: 1, reply: "It really is. She leans on the railing and, for once, doesn't say anything else." },
          { label: "You can see the ocean from a lot of places.", delta: -1, reply: "Sure. Saoirse shrugs, and some of the glow goes out of her. Not like this, though." },
        ],
      },
      {
        bg: "dunes",
        expr: "happy",
        scene:
          "The boardwalk narrows, and the dune grass whispers on both sides. Saoirse swings the ukulele around to her front, just to hold it, and plucks one string.",
        line: "I grew up in a town like this. Tiny. Loud gulls, one stoplight. My older cousin taught me ukulele at bonfires. The first song I ever played was a disaster, and I still know every wrong note, in order.",
        choices: [
          { label: "Play me a few of the wrong ones.", delta: 2, reply: "Saoirse laughs, sharp and surprised, then plays three truly awful notes on purpose, perfectly. See? Perfect. I've had a lot of time to practice those." },
          { label: "It sounds like a good place to learn.", delta: 1, reply: "It was. Mostly because nobody was really listening." },
          { label: "So that's why you play the ukulele.", delta: -1, reply: "Saoirse's fingers stop on the strings. It's not a thesis. It's a ukulele. She swings it back over her shoulder." },
        ],
      },
      {
        bg: "dunes",
        expr: "awkward",
        scene:
          "At the end of the boardwalk, a few feet from the fire pit, Saoirse unwraps a foil bundle with a flourish. Four potatoes, shoved into the coals while she waited for you. They are black as charcoal.",
        line: "I said I cook badly. I did not say I cook nothing. These were going to be incredible. Okay, they're ruined. Don't look at them.",
        choices: [
          { label: "Take a bite of the burnt one with a straight face and ask for seconds.", delta: 2, reply: "Saoirse watches you chew. Her whole face cracks. That's the worst lie I've ever seen. Thank you. She takes a bite, winces, and keeps laughing anyway." },
          { label: "They smell like a campfire, at least.", delta: 1, reply: "Okay, that's accurate. She tips the foil toward the fire. Campfire flavor. It's a feature." },
          { label: "These are inedible.", delta: -1, reply: "I know they're inedible. Saoirse folds the foil closed. I was trying." },
        ],
      },
      {
        bg: "fire",
        expr: "happy",
        scene:
          "Down on the sand, the fire pit is ringed with driftwood logs and plaid blankets, and the light is turning blue. Saoirse points at a pile of kindling like a stage manager giving a cue.",
        line: "Okay. You, kindling. Small stuff first, big stuff later, nothing damp. I'll be supervising from this log. Don't look at me like that. Supervising is a skill.",
        choices: [
          { label: "Take orders, and tease her right back about the supervising.", delta: 2, reply: "Yes, boss. Do I get a clipboard? Saoirse throws a pinecone and hits you dead on. It's a headset. Imaginary. The fire catches on the third try, and she cheers like she built it herself." },
          { label: "Ask which pile counts as kindling.", delta: 1, reply: "That pile. The sticks. Not the log. Saoirse sighs happily. She loves being asked." },
          { label: "Take over and build it your way.", delta: -1, reply: "Sure. Go ahead. Saoirse crosses her arms and says nothing while it takes you three tries. Somehow that's worse." },
        ],
      },
      {
        bg: "fire",
        expr: "neutral",
        scene:
          "The fire is crackling now. Saoirse pulls the ukulele around, tunes it by ear, and stops with one paw on the neck.",
        line: "Okay. Everybody always says play something happy. So I'm asking the other way around. What do you want me to play? And if you say whatever, I'm leaving.",
        choices: [
          { label: "Whatever you'd play if nobody asked you for anything.", delta: 2, reply: "Saoirse goes still, the pick halfway to the strings. Nobody ever... okay. Okay. Give me a second. She plays something slow, to the fire and not to you, and you can feel that it's only hers." },
          { label: "Play your favorite.", delta: 1, reply: "Favorite. Hard. I have eleven. She picks one anyway." },
          { label: "Something happy.", delta: -1, reply: "Happy. Of course. She launches into a bright, bouncy tune, grinning so tightly it never reaches her eyes." },
        ],
      },
      {
        bg: "fire",
        expr: "awkward",
        scene:
          "She plays the new song quietly, her voice rough at the edges. It's about leaving home. The last verse turns around and is about finding somewhere that isn't far away. When it ends, Saoirse doesn't look up.",
        line: "That one doesn't have a title yet. You're the first person who's ever heard it. So. Honest review. And don't say nice.",
        choices: [
          { label: "The line about somewhere that isn't far away stayed with me.", delta: 2, reply: "Saoirse's ears go up. That's the line I couldn't write for months. You caught the exact one. She's quiet for a moment. I might owe you a credit." },
          { label: "It sounded honest. Like you meant every word.", delta: 1, reply: "She nods slowly. Okay. That's the right kind of nice. I'll allow it." },
          { label: "It was nice.", delta: -1, reply: "Nice. Saoirse laughs, and it doesn't sound like a laugh. I told you not to say that." },
        ],
      },
      {
        bg: "shore",
        expr: "neutral",
        scene:
          "Later, you walk down to the water. The moon is up, fat and white, and the waves look like beaten silver. Saoirse stops where the sand turns wet and pulls her turtleneck sleeves down over her paws.",
        line: "Can I tell you something I haven't told anyone? I'm thinking about staying in one city for a while. Not touring constantly. A place with my plants in it. A caf\u00e9 where I always know the good stool. Is that crazy? Don't say nice.",
        choices: [
          { label: "It's not crazy. What would you want it to look like?", delta: 2, reply: "Saoirse stares at the water. Honestly? Mornings. Plants that survive. Playing the same room enough times that the regulars start requesting the weird songs. She laughs at herself, softer. I've never said that out loud." },
          { label: "That doesn't sound crazy at all.", delta: 1, reply: "Thanks. Saoirse lets out a breath. I didn't know if it would sound normal out loud." },
          { label: "You'd get bored in a month.", delta: -1, reply: "Bored. Maybe. Saoirse pulls her sleeves down tighter. Forget I said it." },
        ],
      },
      {
        bg: "shore",
        expr: "happy",
        scene:
          "The wind drops, and everything goes quiet except the waves. Saoirse picks up a flat gray rock and turns it over in her paws.",
        line: "I can't sleep in quiet hotel rooms. That's the real reason the beige walls got to me. The quiet in those rooms is empty. This is quiet too, and it doesn't feel empty. I don't know why. Also, this rock is Gerald now. He's judging you.",
        choices: [
          { label: "Sit down next to her and say nothing for a while.", delta: 2, reply: "You sit. The waves go in and out. After a long time, Saoirse leans her shoulder against yours and doesn't say a word. Finally, very quietly: See? Not empty." },
          { label: "Ask Gerald the rock what he thinks.", delta: 1, reply: "He says you're okay. Saoirse sets him down gently on the sand. Gerald is very hard to impress." },
          { label: "Start talking about anything, to fill the quiet.", delta: -1, reply: "You talk, and Saoirse nods in the right places, but the quiet has gone somewhere. She tosses Gerald into the surf." },
        ],
      },
      {
        bg: "shore",
        expr: "awkward",
        scene:
          "Behind you, the fire has burned down to a glow. Saoirse looks back at it, then out at the water, and the grin she's worn all night finally slips.",
        line: "I'm home next week, and then I'm gone again for a little while, until I figure out the staying thing. So what happens after tonight? And don't say we'll see how it goes.",
        choices: [
          { label: "I'll save you the good stool.", delta: 2, reply: "Saoirse's whole face softens. You kept it. Of course you did. Then I'm coming back for it. Every time." },
          { label: "I'd like to see you again.", delta: 1, reply: "Good. That's good. I'd like that too. She smiles down at the sand." },
          { label: "We'll see how it goes.", delta: -1, reply: "We'll see. Saoirse nods slowly, and her voice goes light and breezy. Sure. We'll see." },
        ],
      },
];

export const WREN_DATE_BEATS: DateBeat[] = [
      {
        bg: "lobby",
        expr: "neutral",
        scene:
          "The planetarium lobby smells like old wood and floor polish. Under the big brass orrery, Wren is already waiting, two paper tickets held in both rust-feathered hands. She's traded the lace dress for a charcoal cable-knit cardigan, a burgundy velvet skirt and a few layers of silver necklaces, and she keeps touching them like she's checking they're still there.",
        line: "You came. I mean, obviously you came, you said you would. I got here forty minutes early. I almost talked myself out of it twice on the bus.",
        choices: [
          { label: "I'm glad you didn't. You look really lovely tonight.", delta: 2, reply: "Wren looks down at her cardigan, then back up at you, pink spreading under her feathers. ...Thank you. I changed three times. Pip voted on the last one." },
          { label: "Forty minutes? You must really like this place.", delta: 1, reply: "I do. And being early is easier than walking in when everyone's already looking." },
          { label: "Talked yourself out of it? Should I be worried?", delta: -1, reply: "It's not about you. Wren's grip tightens on the tickets. It's just how my head works." },
        ],
      },
      {
        bg: "lobby",
        scene: "She leads you to the orrery. The little brass planets tick slowly around a polished sun, and she recites the plaque without looking at it.",
        line: "A clockmaker built this in 1886. He never looked through a real telescope. He worked out every orbit from library books, and it's off by a few degrees. I like it more because of that.",
        choices: [
          { label: "He built the whole sky out of library books. He sounds like someone you'd get along with.", delta: 2, reply: "Wren lets out a small, surprised laugh. I would have written him letters. Long ones. About orbital periods." },
          { label: "You know a lot about this place.", delta: 1, reply: "I've read every plaque in here. Some of them twice. ...Most of them twice." },
          { label: "Off by a few degrees? So it's wrong.", delta: -1, reply: "Hm. Wren tilts her head. I suppose that's one way to look at it." },
        ],
      },
      {
        bg: "lobby",
        scene: "Along the far wall hang framed star charts, yellowed at the edges. Wren stops in front of one with a faded handwritten card pinned beside it.",
        line: "Remember the letter from the archives? The one where someone wrote every week for two years? I found more of them. The writer was an astronomer's assistant. They signed off every letter with the date and which stars were out that night.",
        choices: [
          { label: "So even without an answer, they kept telling someone what the sky looked like. That's beautiful.", delta: 2, reply: "Wren nods slowly. That's exactly what I thought. I didn't think anyone else would see it that way." },
          { label: "Did you find out if they ever got an answer?", delta: 1, reply: "Not yet. I'm still looking. Some of those boxes haven't been opened in eighty years." },
          { label: "You think about work a lot, huh?", delta: -1, reply: "Oh. Sorry. Wren steps back from the chart. I'll stop." },
        ],
      },
      {
        bg: "lobby",
        scene: "On the way to the theater doors you pass the little gift shop. Wren slows down in front of a spinning rack of enamel pins.",
        line: "I promised Pip I'd bring him a pin. He has thirty-one on his backpack, and he can tell you where every single one came from. He made me swear I'd pick a good one.",
        choices: [
          { label: "Let me help. He'll want one with a story behind it, so let's find the strangest one here.", delta: 2, reply: "Wren brightens and holds up a tiny Saturn wearing sunglasses. This one. He'll ask who picked it, and I'll tell him it was you." },
          { label: "That's sweet. Grab whichever one you like.", delta: 1, reply: "Wren considers the rack for a long time and picks a plain silver star. He'll like it. Probably." },
          { label: "Thirty-one pins? That's a lot of pins.", delta: -1, reply: "It's his thing. Wren puts the pin back. Not everyone has to get it." },
        ],
      },
      {
        bg: "dome",
        expr: "neutral",
        scene: "The theater is dim and round, and the seats lean so far back you're almost lying down. The lights fade, the dome fills with stars, and Wren goes very still beside you.",
        line: "When I was little, my dad used to bring me here. He always found Cassiopeia first. The W, there. He said if I ever got lost, I could find it and work out which way was north. ...I haven't been back since.",
        choices: [
          { label: "Thank you for bringing me here. I'll always look for the W now too.", delta: 2, reply: "Wren is quiet for a moment. Then, very softly: I'd like that. Someone else knowing it's there." },
          { label: "That's a really nice memory.", delta: 1, reply: "It is. Wren keeps her eyes on the dome. It's one of my favorites." },
          { label: "Couldn't you just use your phone to find north?", delta: -1, reply: "...Yes. Wren's voice goes flat. You could." },
        ],
      },
      {
        bg: "dome",
        scene: "The show swings past Saturn's rings and out toward a glowing purple nebula. On the shared armrest, Wren's hand rests very close to yours. She has definitely noticed.",
        line: "This is the part where the music gets very dramatic. Fair warning.",
        choices: [
          { label: "Turn your hand over, palm up, and let her decide.", delta: 2, reply: "After a second, Wren slips her rust-feathered hand into yours. She doesn't look over, but she squeezes, just once." },
          { label: "Lean over and whisper, \u201CThanks for the warning.\u201D", delta: 1, reply: "Wren smiles in the dark. You're welcome. I'm very considerate." },
          { label: "Check your phone while the music swells.", delta: -1, reply: "The screen lights up your face. Wren glances at it, then quietly pulls her hand back into her lap." },
        ],
      },
      {
        bg: "dome",
        expr: "happy",
        scene: "The lights come up slowly. People shuffle out around you, but Wren stays in her seat a moment longer, blinking up at the empty dome.",
        line: "Sorry. I'm being quiet again. It's a good quiet, though. I'm just keeping it for a second.",
        choices: [
          { label: "Take your time. I like your quiet. I'm not going anywhere.", delta: 2, reply: "Wren looks over, and her whole face softens. You remembered. Quiet, not mysterious." },
          { label: "Want to go up to the observation deck?", delta: 1, reply: "Yes. Okay. Wren stands and smooths her skirt. The deck is the best part." },
          { label: "You're doing the mysterious thing again.", delta: -1, reply: "Wren's feathers flatten a little. I told you. I don't love that word." },
        ],
      },
      {
        bg: "deck",
        expr: "neutral",
        scene: "Up on the rooftop deck, the night air is cold and clear. String lights glow along the stone railing, and an old brass telescope points at a thin crescent moon.",
        line: "Okay, a hypothetical. You get a reading nook like mine, except it's under the actual sky. What do you put in it?",
        choices: [
          { label: "A big blanket, a lamp, a stack of your recommendations, and room for two.", delta: 2, reply: "Wren stares at you, then looks away, smiling hard at the moon. ...That's the right answer. I didn't know there was a right answer until just now." },
          { label: "A good chair and a lamp. Keep it simple.", delta: 1, reply: "Practical. I respect that. I'd add a skylight to mine, if I could. I've thought about it a lot." },
          { label: "Honestly? I don't really read.", delta: -1, reply: "Oh. Wren nods slowly. That's okay. I talk about books enough for two people." },
        ],
      },
      {
        bg: "deck",
        scene: "Wren's phone buzzes. She reads the screen and lets out a long-suffering sigh that doesn't quite hide her smile.",
        line: "It's Pip. He wants to know if you're \u201Cthe weather app person.\u201D He's expecting a full report. What should I tell him?",
        choices: [
          { label: "Tell him the forecast is clear skies, and that I'd like to meet him soon.", delta: 2, reply: "Wren types it out word for word and shows you. Three seconds later, a whole row of exclamation points. He's going to be impossible now." },
          { label: "Tell him it's going well.", delta: 1, reply: "Wren types it, considers it, and adds a star. There. That's more accurate." },
          { label: "Tell him to mind his own business.", delta: -1, reply: "Wren frowns at the screen. He's twelve. He's allowed to care about me." },
        ],
      },
      {
        bg: "deck",
        scene: "A cold wind sweeps across the deck. Wren pulls her cardigan sleeves down over her hands and shivers, trying very hard not to make it a thing.",
        line: "I'm fine. This is fine. I picked a cardigan for how it looks, and I'm living with that decision. At least it's not raining this time.",
        choices: [
          { label: "Put your jacket around her shoulders and stand a little closer to block the wind.", delta: 2, reply: "Wren hesitates, then lets you settle it over her shoulders. She leans into you, just slightly. ...It's warm. Thank you." },
          { label: "Want to head inside for a bit?", delta: 1, reply: "In a minute. Wren tucks her hands deeper into her sleeves. I want to look at the moon a little longer." },
          { label: "You should have brought a coat.", delta: -1, reply: "Yes. Thank you. Wren hugs her elbows. Very helpful." },
        ],
      },
];
