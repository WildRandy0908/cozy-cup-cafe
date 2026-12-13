import { useState, useEffect, useRef, type CSSProperties, type ReactNode, type ChangeEvent } from "react";
import { asset } from "./asset";
import { loadPersisted, savePersisted, systemPrefersDark } from "./persist";
import { clearStoryFile } from "../story/save";
import { theme } from "./theme";
import StoryMode from "../story/StoryMode";

type Expr = "neutral" | "happy" | "awkward";
type Bg = "interior" | "window" | "counter";

type Palette = {
  accent: string;
  tint: string;
  base: string;
  foam: string;
};

type Choice = {
  label: string;
  delta: number;
  reply: string;
  expr?: Expr;
};

type Beat = {
  scene: string;
  line?: string;
  expr?: Expr;
  bg?: Bg;
  choices: Choice[];
  drink?: boolean;
};

type DrinkPart = { id: string; name: string };

type Drink = {
  question: string;
  bases: DrinkPart[];
  extras: DrinkPart[];
  favoriteBase: string;
  favoriteExtra: string;
  perfect: string;
  close: string;
  miss: string;
};

type Ending = { title: string; text: string; line: string };

type Character = {
  id: string;
  name: string;
  tagline: string;
  blurb: string;
  species: string;
  portraits: Record<Expr, string>;
  bg: Bg;
  palette: Palette;
  startAffection: number;
  beats: Beat[];
  drink: Drink;
  endings: { great: Ending; friendzoned: Ending };
};

const BACKGROUNDS: Record<Bg, { src: string; alt: string }> = {
  interior: { src: asset("art/backgrounds/bg_interior.webp"), alt: "Inside the cozy café, with wooden shelves, plants and warm pendant lamps" },
  window: { src: asset("art/backgrounds/bg_window.webp"), alt: "A cushioned window seat on a rainy evening" },
  counter: { src: asset("art/backgrounds/bg_counter.webp"), alt: "The café counter with a copper espresso machine and a case of pastries" },
};

const CAFE: Palette = {
  accent: "#A8653A",
  tint: "rgba(168, 101, 58, 0.14)",
  base: "#6B4226",
  foam: "#F6E7CF",
};

const RAIN_DAY = "Rain taps on the café window. The espresso machine hisses, and the little bell over the door rings.";

const WREN: Character = {
  id: "wren",
  name: "Wren",
  tagline: "The quiet, observant library archivist",
  blurb: "Tucked in the corner booth in her black gothic lace dress, with a novel, a notebook and a dry sense of humor she only shows once she's comfortable.",
  species: "owl",
  portraits: {
    neutral: asset("art/wren/portrait_neutral.webp"),
    happy: asset("art/wren/portrait_happy.webp"),
    awkward: asset("art/wren/portrait_awkward.webp"),
  },
  bg: "window",
  palette: { accent: "#4F8A6B", tint: "rgba(79, 138, 107, 0.14)", base: "#4A6B3F", foam: "#EAF2E1" },
  startAffection: 0,
  beats: [
    {
      scene: RAIN_DAY + " Wren flutters in, shakes the raindrops from her cream and golden-tan feathers, smooths the lace collar of her black dress, and heads for the corner booth, notebook already tucked under one rust-feathered wing.",
      line: "Oh. Hi. I think I've taken your booth again. I can move, if you want.",
      expr: "neutral",
      choices: [
        { label: "Keep it. You always sit facing the door, like you're keeping watch.", delta: 2, reply: "You noticed that? Wren blinks behind her round glasses. ...Most people don't notice things like that." },
        { label: "No worries, it's anyone's booth.", delta: 1, reply: "That's kind of you. Wren nods and settles back in." },
        { label: "Actually, I was saving it.", delta: -1, reply: "Oh. I'll move. Wren gathers her things a little too quickly." },
      ],
    },
    {
      scene: "You bring over a glass of water and linger by the table. Wren's notebook is open to a page of neat, tiny handwriting.",
      line: "I work in the library archives. Old letters, maps, things people forgot they saved. It's quiet work. I like it more than I probably should.",
      choices: [
        { label: "What's the most interesting thing you've found?", delta: 2, reply: "A shopping list from 1911. It just said 'bread, candles, and something nice for her.' I've wondered about 'her' for months. Wren almost smiles." },
        { label: "Quiet sounds nice.", delta: 1, reply: "It is. Most days." },
        { label: "That sounds kind of dull.", delta: -1, reply: "People say that. Wren looks back down at her notebook." },
      ],
    },
    {
      scene: "Wren's phone buzzes on the table. She glances at it, and her expression softens.",
      line: "Sorry. That's my little brother, Pip. He's twelve and thinks I'm his personal weather service. I look after him most afternoons, so I get all the questions. He wants to know if it'll rain on Saturday for his game.",
      choices: [
        { label: "Tell him I'll check the forecast too. Two opinions are better than one.", delta: 2, reply: "Wren laughs, a small surprised sound. He'd love that. He'd ask you a hundred follow-up questions." },
        { label: "That's sweet that he checks in with you.", delta: 2, reply: "He does. A lot. Wren smiles down at the phone." },
        { label: "Can't he just look it up himself?", delta: -1, reply: "He could. He likes asking me, though. Wren puts the phone face down." },
      ],
    },
    {
      scene: "The rain picks up outside. You lean on the counter.",
      line: "Um... would you want to sit? If you're not busy. You seem busy. You're probably busy.",
      expr: "neutral",
      choices: [
        { label: "I'm not too busy for you. Let me grab a chair.", delta: 2, reply: "Oh. Wren scoots her notebook over to make room, and the feathers by her ears fluff up." },
        { label: "Sure, for a few minutes.", delta: 1, reply: "A few minutes is good. Wren smiles shyly." },
        { label: "Maybe later.", delta: -1, reply: "Of course. Later. Wren goes back to her notebook." },
      ],
    },
    {
      scene: "You sit across from Wren. It's your turn to make the drinks.",
      line: "You remember everyone's order. I've been wondering what you'd guess for mine.",
      bg: "counter",
      choices: [],
      drink: true,
    },
    {
      scene: "The rain has slowed to a drizzle. The café hums quietly around you.",
      line: "Can I ask you something? Do you ever feel like being quiet with someone is better than talking?",
      choices: [
        { label: "With the right person, yes. This feels like that.", delta: 2, reply: "Wren's eyes soften behind her glasses. ...Yeah. It does." },
        { label: "Sometimes. It's peaceful.", delta: 1, reply: "Peaceful. Yes, that's the word." },
        { label: "Not really, silence is awkward.", delta: -1, reply: "Oh. Wren looks down at the table. I suppose it can be." },
      ],
    },
    {
      scene: "Wren taps her pen against the notebook, then stops, as if deciding something.",
      line: "Okay, honest opinion. People always tell me I'm 'mysterious.' I think they mean quiet. There's a difference, and it kind of bugs me.",
      choices: [
        { label: "Quiet isn't mysterious. It just means you're paying attention. And you are.", delta: 2, reply: "Wren stares at you for a second, then laughs softly. Okay. You can stay." },
        { label: "I get that. People label you without asking.", delta: 2, reply: "Exactly. Thank you." },
        { label: "Well, you are a little mysterious.", delta: -1, reply: "Hm. Wren raises an eyebrow. Noted." },
      ],
    },
    {
      scene: "The sky outside has turned a soft gold. Wren closes her notebook and holds it to her chest.",
      line: "Today was really nice. I usually come here to be alone. I didn't want to be, today.",
      choices: [
        { label: "Then let's not be alone next time either.", delta: 2, reply: "Wren's whole face lights up. ...I'd like that. A lot." },
        { label: "I'm glad you stayed.", delta: 1, reply: "Me too. Very glad." },
        { label: "Well, the rain kept us in.", delta: -1, reply: "Oh. Yes. The rain. Wren nods slowly." },
      ],
    },
  ],
  drink: {
    question: "Wren once mentioned she likes something warm and a little grassy. Pick a base and a topping.",
    bases: [
      { id: "matcha", name: "Matcha latte" },
      { id: "espresso", name: "Double espresso" },
      { id: "cocoa", name: "Hot cocoa" },
    ],
    extras: [
      { id: "honey", name: "Honey" },
      { id: "cinnamon", name: "Cinnamon" },
      { id: "caramel", name: "Caramel drizzle" },
    ],
    favoriteBase: "matcha",
    favoriteExtra: "honey",
    perfect: "Wren wraps both wings around the cup. Honey matcha... You remembered. She looks up at you, quietly delighted.",
    close: "Oh, that's really close to my favorite. Wren takes a thoughtful sip and smiles.",
    miss: "Thank you, that's... nice. Wren takes a polite sip and sets it down.",
  },
  endings: {
    great: {
      title: "The Seat by the Window",
      text: "At the door, Wren hesitates, then turns back. The rain has stopped, and for once she doesn't seem in a hurry to leave.",
      line: "Next rainy day... I'll save you the seat across from me.",
    },
    friendzoned: {
      title: "Friends, Probably",
      text: "Wren lingers at the door with her notebook against her chest and gives you a small, genuine smile. It was a nice afternoon, the kind you have with a friend, and she seems to have quietly decided that is what you are.",
      line: "Thanks for sitting with me. You're easy to be quiet with. Maybe we could do this again, as friends.",
    },
  },
};

const MARLOWE: Character = {
  id: "marlowe",
  name: "Marlowe",
  tagline: "The warm, determined baker with big plans",
  blurb: "Shows up every morning in her cozy light-blue cable-knit cardigan with a tray of pastries, flour in her wavy black hair, and a laugh you can hear from the sidewalk. She's saving up to open her own bakery.",
  species: "bear",
  portraits: {
    neutral: asset("art/marlowe/portrait_neutral.webp"),
    happy: asset("art/marlowe/portrait_happy.webp"),
    awkward: asset("art/marlowe/portrait_awkward.webp"),
  },
  bg: "interior",
  palette: { accent: "#D2703A", tint: "rgba(210, 112, 58, 0.14)", base: "#B8652A", foam: "#FFF1DA" },
  startAffection: 0,
  beats: [
    {
      scene: "Saturday morning. Sunlight pools on the counter. The door bangs open and Marlowe lumbers in, black curls bouncing, her little apron dusted with flour, carrying a tray of cinnamon rolls.",
      line: "Morning! I brought cinnamon rolls. I was going to save them all for the café, but I ate one on the way. Okay, two. Don't tell.",
      expr: "happy",
      bg: "counter",
      choices: [
        { label: "Your secret's safe with me. Was it worth it?", delta: 2, reply: "So worth it. Marlowe grins. They were the test batch. I had to make sure they were good enough!" },
        { label: "Morning, Marlowe. Smells amazing.", delta: 1, reply: "Right? I was up at five for these." },
        { label: "We're trying to cut back on sugar.", delta: -1, reply: "Oh. Marlowe's grin wobbles. Well, they're here if anyone changes their mind." },
      ],
    },
    {
      scene: "Marlowe settles onto a stool at the counter, which creaks a little under the big cuddly bear, and watches you wipe down the espresso machine.",
      line: "Can I tell you something? I've been saving for my own bakery for two years. Some days I think I'll make it. Some days I count the jar and get nervous.",
      choices: [
        { label: "Two years of saving is real dedication. Tell me about the bakery.", delta: 2, reply: "Really? Okay! Marlowe leans in, eyes bright. Small. Sunny. A big window so people can watch me work. And a bell on the door." },
        { label: "You'll get there.", delta: 1, reply: "You think so? Marlowe smiles, a little hopeful." },
        { label: "Bakeries fail all the time.", delta: -1, reply: "Yeah... I know. Marlowe looks down at her paws." },
      ],
    },
    {
      scene: "Marlowe holds out her paws: a small burn on one knuckle, flour caught in the fur.",
      line: "Burned myself again. I get impatient and grab the tray too soon. My mom says I'm stubborn. She's not wrong.",
      choices: [
        { label: "Let me get you some ice. And tell me what you were rushing for.", delta: 2, reply: "Aww. Marlowe lets you fuss over her paw. I wanted them ready before the morning rush. I hate letting people down." },
        { label: "Stubborn can be a good thing.", delta: 1, reply: "Ha! Tell my mom that." },
        { label: "You should be more careful.", delta: -1, reply: "You sound just like her. Marlowe pouts, but only half." },
      ],
    },
    {
      scene: "The morning rush has passed. The café is quiet except for the radio playing something jazzy.",
      line: "Hey. So. I was wondering if you'd want to hang out sometime? Like, properly. I've been trying to ask for a week, honestly.",
      expr: "neutral",
      choices: [
        { label: "A week? I'd have said yes on day one.", delta: 2, reply: "Marlowe nearly knocks over the sugar jar. Really? Oh, I'm so glad I finally asked." },
        { label: "I'd like that.", delta: 2, reply: "Marlowe beams so brightly the room feels warmer." },
        { label: "Aren't we hanging out now?", delta: 0, reply: "Well, yeah, but... never mind. Marlowe laughs it off." },
        { label: "I'm pretty busy this week, honestly.", delta: -1, reply: "Oh. Right, of course. Marlowe's smile flickers. No worries. I get it." },
      ],
    },
    {
      scene: "You step behind the counter. Marlowe leans on her elbows, watching with interest.",
      line: "Okay, your turn. Make me something. I want to see what you'd pick for me.",
      expr: "happy",
      bg: "counter",
      choices: [],
      drink: true,
    },
    {
      scene: "Marlowe breaks a cinnamon roll in half and offers you the bigger piece.",
      line: "This is my grandma's recipe. She taught me when I was seven. I changed one thing, the orange zest, and she still pretends to be offended.",
      choices: [
        { label: "Does she secretly like your version better?", delta: 2, reply: "She does! She asked for the recipe last Christmas. Marlowe laughs. I'll never let her forget it." },
        { label: "Mm! It's delicious.", delta: 1, reply: "Thank you! Marlowe does a tiny happy wiggle on the stool." },
        { label: "I can't really taste the orange.", delta: -1, reply: "Hmm. Marlowe squints at the roll. Maybe it's a subtle batch." },
      ],
    },
    {
      scene: "Marlowe pulls out her phone and shows you a photo of a big, loud family dinner, with bears of every size crowded around a table.",
      line: "That's my family. Four brothers, two sisters, and everyone talks at once. I love them, but sometimes I just want one quiet person to talk to.",
      choices: [
        { label: "I can be your quiet person. Or your loud one, if you need backup.", delta: 2, reply: "Marlowe laughs so hard she snorts. Backup! I'd like that. Both, maybe." },
        { label: "They look like a lot of fun.", delta: 2, reply: "They are. Exhausting, but fun." },
        { label: "Big families sound stressful.", delta: -1, reply: "Sometimes. Marlowe puts her phone away." },
      ],
    },
    {
      scene: "The afternoon sun slants across the counter. The tray is empty except for crumbs.",
      line: "I should get back to work. But this was the best morning I've had in ages. I'm not just saying that.",
      bg: "counter",
      choices: [
        { label: "Then let's do it again soon. I mean it too.", delta: 2, reply: "Deal! Marlowe holds out a floury paw to shake on it." },
        { label: "Mine too, Marlowe.", delta: 1, reply: "Marlowe grins and bumps your shoulder with a floury paw." },
        { label: "Yeah, it was fine.", delta: -1, reply: "Fine. Okay. Marlowe laughs, a little uncertain." },
      ],
    },
  ],
  drink: {
    question: "Marlowe loves a little sweetness and spice in her cup. Pick a base and a topping.",
    bases: [
      { id: "chai", name: "Chai latte" },
      { id: "coldbrew", name: "Cold brew" },
      { id: "tea", name: "Green tea" },
    ],
    extras: [
      { id: "cinnamon", name: "Cinnamon" },
      { id: "honey", name: "Honey" },
      { id: "mint", name: "Fresh mint" },
    ],
    favoriteBase: "chai",
    favoriteExtra: "cinnamon",
    perfect: "Marlowe takes one sip and gasps. Cinnamon chai! That's exactly what I would've picked. You pay attention, don't you?",
    close: "Ooh, not bad! Marlowe nods approvingly. Pretty close to my favorite.",
    miss: "Marlowe takes a sip and smiles bravely. Interesting combo! Very... adventurous.",
  },
  endings: {
    great: {
      title: "A Morning to Remember",
      text: "At the door, Marlowe spins around and hands you a small paper bag. Inside is one cinnamon roll, slightly lopsided, still warm.",
      line: "Tomorrow, same time? I'll bring the pastries. You bring the good conversation.",
    },
    friendzoned: {
      title: "Best Buddies",
      text: "Marlowe presses a paper bag of pastries into your hands and wraps you in a big, warm hug, the kind you give your favorite regular. The laugh is real, and so is the way she says \"buddy.\"",
      line: "This was so fun! You're such a good friend, I mean it! Come by the bakery anytime, buddy!",
    },
  },
};

const SAOIRSE: Character = {
  id: "saoirse",
  name: "Saoirse",
  tagline: "The confident fox with a soft side",
  blurb: "Plays Thursday nights in a red blazer with rolled sleeves, has a comeback for everything, and is quietly tired of being known only as the musician.",
  species: "fox",
  portraits: {
    neutral: asset("art/saoirse/portrait_neutral.webp"),
    happy: asset("art/saoirse/portrait_happy.webp"),
    awkward: asset("art/saoirse/portrait_awkward.webp"),
  },
  bg: "interior",
  palette: { accent: "#5B6BB5", tint: "rgba(91, 107, 181, 0.14)", base: "#3A2A24", foam: "#F3E3CC" },
  startAffection: 0,
  beats: [
    {
      scene: "Thursday evening. Fairy lights glow along the café shelves. Saoirse tunes a ukulele on the little open-mic stage, red blazer sleeves rolled up, big fluffy tail swishing lazily, then spots you.",
      line: "Well, if it isn't my favorite barista. You saved me the good stool, didn't you? Don't deny it.",
      expr: "neutral",
      choices: [
        { label: "Maybe. You'll have to stick around to find out.", delta: 2, reply: "Oh, a challenge. Saoirse's ears perk up. I like people who push back." },
        { label: "Good to see you, Saoirse.", delta: 1, reply: "Smooth. Very smooth. For a barista." },
        { label: "I didn't save it for anyone.", delta: -1, reply: "Ouch. Okay. Saoirse shrugs, but her tail stops swishing." },
      ],
    },
    {
      scene: "After the set, Saoirse slides onto a stool, ukulele propped against the counter.",
      line: "Honest review. And don't say 'it was nice.' Everyone says nice. I want to know what you actually thought.",
      choices: [
        { label: "The slow one in the middle got me. You looked like you meant every word.", delta: 2, reply: "Saoirse blinks, caught off guard. That one's about leaving home. Nobody usually mentions it." },
        { label: "You had the whole room listening.", delta: 1, reply: "I'll take it. Saoirse grins." },
        { label: "It was nice.", delta: -1, reply: "Nice. Saoirse sighs. Okay, barista." },
      ],
    },
    {
      scene: "Saoirse spins a coffee stirrer between her paws, watching you.",
      line: "Can I be honest? Everyone here calls me 'the musician girl.' Like that's all I am. Sometimes I want someone to ask me anything else.",
      choices: [
        { label: "Okay. What do you do on a day when there's no show?", delta: 2, reply: "Saoirse smiles, surprised. I cook badly. I talk to my plants. I sleep until noon. Riveting, right? ...Thanks for asking." },
        { label: "That sounds frustrating.", delta: 1, reply: "It is, a little. Thanks for getting it." },
        { label: "Well, you are a musician.", delta: -2, reply: "Right. Saoirse looks away. I am." },
      ],
    },
    {
      scene: "The crowd has thinned out. Saoirse rests her chin on one paw.",
      line: "You know, I've been on the road a lot this year. Different town every week. This café is one of the few places that feels familiar.",
      expr: "neutral",
      choices: [
        { label: "Then I'm glad you keep coming back. It's nicer when you're here.", delta: 2, reply: "Saoirse's smirk softens into something real. ...Well. Good." },
        { label: "That sounds lonely.", delta: 0, reply: "It can be. Saoirse shrugs, but gently." },
        { label: "Traveling sounds exciting.", delta: -1, reply: "Everyone says that. Saoirse taps the counter. It's mostly airports and beige walls." },
      ],
    },
    {
      scene: "You turn to the espresso machine. Saoirse watches your hands with interest.",
      line: "Go on, then. Surprise me. I like being surprised.",
      bg: "counter",
      choices: [],
      drink: true,
    },
    {
      scene: "Saoirse pulls a crumpled notebook from the pocket of her red blazer and smooths it on the counter.",
      line: "I've been writing something new. It's not finished, and it's more honest than my usual stuff. I haven't shown anyone.",
      choices: [
        { label: "I'd like to hear it, but only if you want to share it.", delta: 2, reply: "I do. With you. Saoirse reads a few quiet lines, glancing up to see your face." },
        { label: "What's it about?", delta: 2, reply: "Being far from home. And finding somewhere that isn't." },
        { label: "Maybe when it's finished.", delta: -1, reply: "Sure. When it's finished. Saoirse tucks the notebook away." },
      ],
    },
    {
      scene: "Saoirse tells you about the plants in her apartment, counting them on her paws.",
      line: "Fourteen plants. I name all of them. The fern is Beyoncé. The cactus is Gerald. My neighbor thinks I'm odd. I think my neighbor is boring.",
      expr: "happy",
      choices: [
        { label: "Why is the cactus named Gerald? I have to know.", delta: 2, reply: "Because he looks like a Gerald! Saoirse laughs so hard she snorts, then covers her muzzle with her paw." },
        { label: "I'd love to meet Gerald.", delta: 2, reply: "He'd like you. He's a good judge of character." },
        { label: "Naming plants is kind of weird.", delta: -1, reply: "Weird is fine by me. Saoirse raises an eyebrow." },
      ],
    },
    {
      scene: "The fairy lights flicker as the café starts to close. Saoirse slings the ukulele over one shoulder.",
      line: "So. We're closing up. Are you going to let me walk out of here without saying something good?",
      choices: [
        { label: "Stay a few more minutes. I'm not ready for you to go.", delta: 2, reply: "Saoirse grins, then sits back down. Okay. A few more minutes." },
        { label: "Same time next Thursday?", delta: 1, reply: "I'll be here." },
        { label: "I should finish closing up.", delta: -1, reply: "Of course. Duty calls. Saoirse gives a little salute with one paw." },
      ],
    },
  ],
  drink: {
    question: "Saoirse likes things bold, a little sweet, a little bitter. Pick a base and a topping.",
    bases: [
      { id: "mocha", name: "Mocha" },
      { id: "flatwhite", name: "Flat white" },
      { id: "herbal", name: "Herbal tea" },
    ],
    extras: [
      { id: "chili", name: "Chili flakes" },
      { id: "whip", name: "Whipped cream" },
      { id: "vanilla", name: "Vanilla syrup" },
    ],
    favoriteBase: "mocha",
    favoriteExtra: "chili",
    perfect: "Saoirse sips, eyes widening. A chili mocha? Sweet, bitter, and a kick. Okay, you definitely pay attention.",
    close: "Ooh, there's something here. Saoirse swirls the cup. Close to my usual.",
    miss: "Saoirse sips and tilts her head. Bold choice. Not my bold choice, but bold.",
  },
  endings: {
    great: {
      title: "One More for the Road",
      text: "Outside under the fairy lights, Saoirse lingers by the door, ukulele over her shoulder, and looks back at you like she's already planning the next time.",
      line: "Next Thursday. And after that... we'll see.",
    },
    friendzoned: {
      title: "Strictly Friends",
      text: "Saoirse slings the ukulele over her shoulder and gives your arm a friendly punch. She likes you, truly. Just not like that, and she is too honest to pretend otherwise.",
      line: "You're good people, you know that? Come to a show sometime. Bring friends.",
    },
  },
};

const CHARACTERS: Character[] = [WREN, MARLOWE, SAOIRSE];

type EndingKey = "great" | "friendzoned";

// Affection is tracked in half-hearts: 2 half-hearts = 1 heart, and 8 hearts = 16 half-hearts.
// A perfect date earns exactly 8 hearts: 7 best dialogue choices (+1 heart each) plus a perfect drink (+1 heart).
const MAX_HALF_HEARTS = 16;
const HEART_COUNT = 8;
const UNLOCK_HALF_HEARTS = 10; // 5 hearts unlocks Chapter 2

function clamp(n: number): number {
  return Math.max(0, Math.min(MAX_HALF_HEARTS, n));
}

// Maps a choice/drink delta (+3/+2/+1/0/-1/-2) to half-hearts.
function halfHeartsFor(delta: number): number {
  if (delta >= 2) return 2;
  if (delta === 1) return 1;
  if (delta === 0) return 0;
  if (delta === -1) return -1;
  return -2;
}

function endingFor(halfHearts: number): EndingKey {
  // 5+ hearts gets her number (and unlocks Chapter 2). Under 5 hearts she keeps you in the friend zone.
  return halfHearts >= UNLOCK_HALF_HEARTS ? "great" : "friendzoned";
}

function moodFor(halfHearts: number): string {
  if (halfHearts >= 14) return "Smitten";
  if (halfHearts >= 11) return "Warming up";
  if (halfHearts >= 8) return "Friendly";
  if (halfHearts >= 5) return "A little shy";
  return "Unsure";
}

function moodExpr(halfHearts: number): Expr {
  if (halfHearts >= 11) return "happy";
  if (halfHearts >= 5) return "neutral";
  return "awkward";
}

function formatHearts(halfHearts: number): string {
  const hearts = halfHearts / 2;
  return Number.isInteger(hearts) ? `${hearts}` : hearts.toFixed(1);
}

function deltaLabel(delta: number): string {
  if (delta >= 2) return "Hearts flutter";
  if (delta === 1) return "A little warmer";
  if (delta === 0) return "No change";
  return "A bit awkward";
}

// Result badge in hearts, matching the 8-heart meter (stored internally in half-hearts).
function signedHearts(delta: number): string {
  const half = halfHeartsFor(delta);
  if (half === 0) return "0 \u2665";
  const sign = half > 0 ? "+" : "\u2212";
  const abs = Math.abs(half);
  const whole = Math.floor(abs / 2);
  const frac = abs % 2 === 1 ? "\u00bd" : "";
  const num = whole === 0 ? frac : `${whole}${frac}`;
  return `${sign}${num} \u2665`;
}

// Seeded shuffle: the order of choices is random for each moment, but stays the same
// while that moment is on screen (same seed = same order on every re-render).
function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seededShuffle<T>(items: readonly T[], seed: number): T[] {
  const arr = items.slice();
  let a = seed >>> 0;
  const rand = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function newRunSeed(): number {
  return Math.floor(Math.random() * 4294967296);
}


// Transparent portrait cut-outs. The files live in public/art.
const PORTRAIT_WREN_NEUTRAL =
  asset("art/wren/portrait_neutral.webp");
const PORTRAIT_WREN_HAPPY =
  asset("art/wren/portrait_happy.webp");
const PORTRAIT_WREN_AWKWARD =
  asset("art/wren/portrait_awkward.webp");
const PORTRAIT_MARLOWE_NEUTRAL =
  asset("art/marlowe/portrait_neutral.webp");
const PORTRAIT_MARLOWE_HAPPY =
  asset("art/marlowe/portrait_happy.webp");
const PORTRAIT_MARLOWE_AWKWARD =
  asset("art/marlowe/portrait_awkward.webp");
const PORTRAIT_SAOIRSE_NEUTRAL =
  asset("art/saoirse/portrait_neutral.webp");
const PORTRAIT_SAOIRSE_HAPPY =
  asset("art/saoirse/portrait_happy.webp");
const PORTRAIT_SAOIRSE_AWKWARD =
  asset("art/saoirse/portrait_awkward.webp");

// Full-screen café interior for the title and select screens.
const BG_INTERIOR_FULL =
  asset("art/backgrounds/bg_interior.webp");

// High-resolution full-body cut-outs (720x960) for the full-screen Chapter 1 date and ending screens (inline, no extra asset).

const CLOSE_WREN_NEUTRAL =
  asset("art/wren/close_neutral.webp");

const CLOSE_WREN_HAPPY =
  asset("art/wren/close_happy.webp");

const CLOSE_WREN_AWKWARD =
  asset("art/wren/close_awkward.webp");

const CLOSE_MARLOWE_NEUTRAL =
  asset("art/marlowe/close_neutral.webp");

const CLOSE_MARLOWE_HAPPY =
  asset("art/marlowe/close_happy.webp");

const CLOSE_MARLOWE_AWKWARD =
  asset("art/marlowe/close_awkward.webp");

const CLOSE_SAOIRSE_NEUTRAL =
  asset("art/saoirse/close_neutral.webp");

const CLOSE_SAOIRSE_HAPPY =
  asset("art/saoirse/close_happy.webp");

const CLOSE_SAOIRSE_AWKWARD =
  asset("art/saoirse/close_awkward.webp");


// Large close-up character for the full-screen Chapter 1 screens.
function ClosePortrait({ character, expr, date }: { character: Character; expr: Expr; date?: boolean }) {
  const alt = `${character.name} the ${character.species}, ${
    expr === "happy" ? "happy and blushing" : expr === "awkward" ? "looking a little awkward" : "smiling gently"
  }`;
  let src = CLOSE_SAOIRSE_NEUTRAL;
  if (character.id === "wren") {
    src = expr === "happy" ? CLOSE_WREN_HAPPY : expr === "awkward" ? CLOSE_WREN_AWKWARD : CLOSE_WREN_NEUTRAL;
  } else if (character.id === "marlowe") {
    src = expr === "happy" ? CLOSE_MARLOWE_HAPPY : expr === "awkward" ? CLOSE_MARLOWE_AWKWARD : CLOSE_MARLOWE_NEUTRAL;
  } else if (expr === "happy") {
    src = CLOSE_SAOIRSE_HAPPY;
  } else if (expr === "awkward") {
    src = CLOSE_SAOIRSE_AWKWARD;
  }
  if (date && CLOSE_C3[character.id]) src = CLOSE_C3[character.id][expr];
  return (
    <img
      src={src}
      alt={alt}
      style={{
        display: "block",
        width: "100%",
        height: "auto",
        aspectRatio: "3 / 5",
        objectFit: "contain",
        filter: "drop-shadow(0 10px 18px rgba(20, 10, 5, 0.35))",
      }}
    />
  );
}

// Full-screen, softly blurred scene background from the existing background assets.
function FullscreenBackdrop({ bg, dark }: { bg: Bg; dark: boolean }) {
  const scene = BACKGROUNDS[bg];
  const backdrop = (
    <img src={scene.src} alt={scene.alt} style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }} />
  );
  return (
    <div aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top: "-3%",
          bottom: "-3%",
          left: "50%",
          transform: "translateX(-50%)",
          height: "106%",
          aspectRatio: "16 / 9",
          filter: "blur(3px)",
        }}
      >
        {backdrop}
      </div>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: dark
            ? "linear-gradient(to bottom, rgba(20, 10, 5, 0.34) 0%, rgba(20, 10, 5, 0.22) 35%, rgba(20, 10, 5, 0.40) 70%, rgba(20, 10, 5, 0.62) 100%)"
            : "linear-gradient(to bottom, rgba(36, 20, 12, 0.10) 0%, rgba(36, 20, 12, 0.04) 35%, rgba(36, 20, 12, 0.16) 70%, rgba(36, 20, 12, 0.34) 100%)",
        }}
      />
    </div>
  );
}


// Her normal café picture, as in Chapter 1 with nothing on top: the blurred café scene and her close-up portrait.
function CafeScene({ character, dark, full }: { character: Character; dark: boolean; full: boolean }) {
  return (
    <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", backgroundColor: "#3A2418" }}>
      <FullscreenBackdrop bg={character.bg} dark={dark} />
      <div
        style={{
          position: "absolute",
          left: "50%",
          transform: "translateX(-50%)",
          top: full ? "78px" : "7%",
          width: full ? "125%" : "132%",
          zIndex: 2,
          pointerEvents: "none",
        }}
      >
        <ClosePortrait character={character} expr="neutral" />
      </div>
    </div>
  );
}

function Portrait({ character, expr, width }: { character: Character; expr: Expr; width: string }) {
  const alt = `${character.name} the ${character.species}, ${
    expr === "happy" ? "happy and blushing" : expr === "awkward" ? "looking a little awkward" : "smiling gently"
  }`;
  let src = PORTRAIT_SAOIRSE_NEUTRAL;
  if (character.id === "wren") {
    src = expr === "happy" ? PORTRAIT_WREN_HAPPY : expr === "awkward" ? PORTRAIT_WREN_AWKWARD : PORTRAIT_WREN_NEUTRAL;
  } else if (character.id === "marlowe") {
    src =
      expr === "happy" ? PORTRAIT_MARLOWE_HAPPY : expr === "awkward" ? PORTRAIT_MARLOWE_AWKWARD : PORTRAIT_MARLOWE_NEUTRAL;
  } else if (expr === "happy") {
    src = PORTRAIT_SAOIRSE_HAPPY;
  } else if (expr === "awkward") {
    src = PORTRAIT_SAOIRSE_AWKWARD;
  }
  return (
    <img
      src={src}
      alt={alt}
      style={{ display: "block", width, height: "auto", aspectRatio: "3 / 4", objectFit: "contain" }}
    />
  );
}

function Hearts({ value, color, empty, count, size }: { value: number; color: string; empty: string; count?: number; size?: number }) {
  const total = count ?? HEART_COUNT;
  const px = size ?? 18;
  const hearts = Array.from({ length: total }, (_, i) => i);
  return (
    <div style={{ display: "flex", gap: 2, flexWrap: "nowrap" }} aria-label={`Affection ${formatHearts(value)} out of ${total} hearts`}>
      {hearts.map((i) => {
        const fill = Math.max(0, Math.min(1, (value - i * 2) / 2));
        const clipId = `heart-clip-${total}-${i}`;
        return (
          <svg key={i} viewBox="0 0 24 24" width={px} height={px} aria-hidden="true">
            <defs>
              <clipPath id={clipId}>
                <rect x="0" y="0" width={24 * fill} height="24" />
              </clipPath>
            </defs>
            <path
              d="M12 21 C6 16.5 2 13.2 2 8.8 C2 5.6 4.4 3.5 7 3.5 C8.9 3.5 10.7 4.6 12 6.4 C13.3 4.6 15.1 3.5 17 3.5 C19.6 3.5 22 5.6 22 8.8 C22 13.2 18 16.5 12 21 Z"
              fill={empty}
            />
            <path
              d="M12 21 C6 16.5 2 13.2 2 8.8 C2 5.6 4.4 3.5 7 3.5 C8.9 3.5 10.7 4.6 12 6.4 C13.3 4.6 15.1 3.5 17 3.5 C19.6 3.5 22 5.6 22 8.8 C22 13.2 18 16.5 12 21 Z"
              fill={color}
              clipPath={`url(#${clipId})`}
            />
          </svg>
        );
      })}
    </div>
  );
}

// ---------- Typewriter text, broken hearts, bubble colors, game-over copy ----------
const TYPE_CPS = 35; // characters per second
const MAX_BROKEN = 3;

// Types its text left to right. Give it a unique key per line. Changing `skip` (a counter) finishes the line instantly.
// The not-yet-typed rest is kept in the layout (hidden), so nothing jumps while it types.
function Typewriter({ text, skip, onDone }: { text: string; skip: number; onDone: () => void }) {
  const reduce = typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Count whole characters (not UTF-16 halves), so emoji never show half-typed.
  const chars = Array.from(text);
  const total = chars.length;
  const [n, setN] = useState(reduce ? total : 0);
  const firstSkip = useRef(skip);
  const doneRef = useRef(false);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;
  useEffect(() => {
    if (total === 0) return;
    const start = Date.now();
    const id = setInterval(() => {
      const k = Math.min(total, Math.floor(((Date.now() - start) * TYPE_CPS) / 1000));
      setN((prev: number) => Math.max(prev, k));
      if (k >= total) clearInterval(id);
    }, 33);
    return () => clearInterval(id);
  }, [text]);
  useEffect(() => {
    if (skip !== firstSkip.current) setN(total);
  }, [skip, text]);
  useEffect(() => {
    if (n >= total && !doneRef.current) {
      doneRef.current = true;
      onDoneRef.current();
    }
  }, [n, text]);
  return (
    <>
      <span>{chars.slice(0, n).join("")}</span>
      <span aria-hidden="true" style={{ visibility: "hidden" }}>
        {chars.slice(n).join("")}
      </span>
    </>
  );
}

// One cracked heart per broken heart (max 3). The newest one pops and shakes when it appears.
function BrokenHearts({ count, color, size }: { count: number; color: string; size: number }) {
  if (count <= 0) return null;
  const shown = Math.min(count, MAX_BROKEN);
  return (
    <div role="img" aria-label={`${shown} of ${MAX_BROKEN} broken hearts`} style={{ display: "flex", alignItems: "center", gap: 3 }}>
      <style>{`
        @keyframes ccBreak {
          0% { transform: scale(0.2) rotate(-14deg); opacity: 0; }
          40% { transform: scale(1.6) rotate(10deg); opacity: 1; }
          55% { transform: scale(1.25) rotate(-9deg); }
          70% { transform: scale(1.12) rotate(6deg); }
          85% { transform: scale(1.04) rotate(-3deg); }
          100% { transform: scale(1) rotate(0deg); }
        }
      `}</style>
      {Array.from({ length: shown }, (_, i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          width={size}
          height={size}
          aria-hidden="true"
          style={{ display: "block", animation: i === shown - 1 ? "ccBreak 0.7s ease-out" : undefined }}
        >
          <g transform="translate(-0.9 0.4) rotate(-5 12 21)">
            <path d="M12 21 L10.4 17.2 L13.2 14.4 L10.6 11 L12 6.6 C10.9 4.6 9 3.4 7 3.6 C4.5 3.9 2.4 6 2.4 8.9 C2.4 13.1 7.4 17.4 12 21 Z" fill={color} />
          </g>
          <g transform="translate(0.9 0.4) rotate(5 12 21)">
            <path d="M12 21 L10.4 17.2 L13.2 14.4 L10.6 11 L12 6.6 C13.1 4.6 15 3.4 17 3.6 C19.5 3.9 21.6 6 21.6 8.9 C21.6 13.1 16.6 17.4 12 21 Z" fill={color} />
          </g>
        </svg>
      ))}
    </div>
  );
}

// Chapter 2 outgoing bubble colors: each character's own UI color. Light mode darkens it slightly where white text needs
// 4.5:1 contrast; dark mode uses the character's light accent with dark text.
const BUBBLE_COLORS: Record<string, { light: { bg: string; text: string }; dark: { bg: string; text: string } }> = {
  wren: { light: { bg: "#477C60", text: "#FFFFFF" }, dark: { bg: "#8FCBAB", text: "#1E140E" } },
  marlowe: { light: { bg: "#B25F31", text: "#FFFFFF" }, dark: { bg: "#F0A066", text: "#1E140E" } },
  saoirse: { light: { bg: "#5B6BB5", text: "#FFFFFF" }, dark: { bg: "#A8B3EE", text: "#1E140E" } },
};

// Three broken hearts = game over. Copy is per character and chapter.
const GAME_OVER: Record<string, { c1: { title: string; text: string; line: string; brief: string }; c2: { title: string; text: string; brief: string } }> = {
  wren: {
    c1: {
      title: "The Empty Corner Booth",
      text: "Wren had been working up to staying a while. After a few too many careless answers, she tucked her notebook under her wing and decided she'd had enough. She left before her tea went cold, and the corner booth sat empty again.",
      line: "I think I'm going to head home. Thank you for the tea.",
      brief: "Wren got upset and decided to leave the caf\u00E9.",
    },
    c2: {
      title: "Seen, Then Silent",
      text: "After a string of careless texts, Wren stopped replying. When you tried again, your message wouldn't go through. She decided her quiet was better kept to herself than spent waiting on you.",
      brief: "Wren blocked you.",
    },
  },
  marlowe: {
    c1: {
      title: "Out Before the Rush",
      text: "Marlowe kept her smile up as long as she could, but the little stings added up. She wrapped the last cinnamon roll, hung her apron over her arm and said she had to get back to the bakery. The door closed a little too quietly behind her.",
      line: "I should go. I've got a lot of baking to do.",
      brief: "Marlowe got upset and decided to leave the caf\u00E9.",
    },
    c2: {
      title: "Message Not Delivered",
      text: "Marlowe's cheerful texts slowed down, then stopped. After one too many careless replies she blocked your number. Now every message you send just sits there, undelivered.",
      brief: "Marlowe blocked you.",
    },
  },
  saoirse: {
    c1: {
      title: "Out Under the Fairy Lights",
      text: "Saoirse's grin faded well before closing time. She slung the ukulele over her shoulder, said she'd come here to feel seen, not sized up, and walked out under the fairy lights without looking back.",
      line: "You know what? I'm going to call it a night.",
      brief: "Saoirse got upset and decided to leave the caf\u00E9.",
    },
    c2: {
      title: "Blocked",
      text: "Saoirse had been honest with you, and she'd had enough of the careless answers. From her hotel room, she blocked you, and the thread went quiet.",
      brief: "Saoirse blocked you.",
    },
  },
};

// Chapter 2 ghosting: when she would ask about a second date and the meter is below 4 hearts (8 half-hearts),
// she loses interest. Her texts taper off, then she stops replying. No second date, unlocks or Chapter 2 achievement.
const GHOST_HALF = 8;
const GHOSTED: Record<string, { title: string; text: string; brief: string; taper: string[] }> = {
  wren: {
    title: "Left on Read",
    text: "Wren's replies got shorter, then slower. By the time she might have asked about a second date, she had already put her phone face down and let the thread go quiet. Your last few messages stayed marked as read.",
    brief: "Wren lost interest and stopped replying before a second date came up.",
    taper: ["ok", "pip needs help with homework", "night"],
  },
  marlowe: {
    title: "Gone Cold",
    text: "The exclamation points disappeared one by one. Marlowe had half planned to ask you out again, but the spark wasn't there, and her texts went stale like day-old bread. Your messages sat unanswered.",
    brief: "Marlowe lost interest and stopped replying before a second date came up.",
    taper: ["haha, yeah", "got dough to prep", "talk soon, maybe"],
  },
  saoirse: {
    title: "Gone Quiet",
    text: "Saoirse's replies got shorter, then slower. She never got around to asking about a second date, and her next show came and went without a word to you. Your messages stayed on read.",
    brief: "Saoirse lost interest and stopped replying before a second date came up.",
    taper: ["huh", "cool", "soundcheck", "gotta run"],
  },
};

// Light / dark UI palettes for the game's own interface (Settings screen toggle).
// Light keeps the original cream, brown and warm look; dark is a cozy dark-roast palette.
type UiColors = {
  pageBg: string;
  panelBg: string;
  panelBorder: string;
  text: string;
  textMuted: string;
  label: string;
  primaryBg: string;
  primaryText: string;
  quietBg: string;
  choiceBg: string;
  choiceBorder: string;
  track: string;
  stageBg: string;
  stageBorder: string;
  glassBg: string;
  glassBorder: string;
  glassText: string;
  glassMuted: string;
  glassLabel: string;
  pillBg: string;
  lockedBg: string;
  lockedBorder: string;
  lockedText: string;
  phone: string;
  caramelBg: string;
  caramelText: string;
  menuOverlay: string;
  napkinBg: string;
  napkinBorder: string;
  napkinText: string;
  napkinLabel: string;
  segTrack: string;
  segActiveBg: string;
  segActiveText: string;
  segIdleText: string;
};

const LIGHT_UI: UiColors = {
  pageBg: "#FBF7F1",
  panelBg: "#FFFDF9",
  panelBorder: "#E6D8C6",
  text: "#3A2A22",
  textMuted: "#6B5648",
  label: "#7A6452",
  primaryBg: "#2E2823",
  primaryText: "#FFFFFF",
  quietBg: "#F1EAE1",
  choiceBg: "#F3ECE3",
  choiceBorder: "#E3D6C6",
  track: "#E8DCCD",
  stageBg: "#F3ECE3",
  stageBorder: "#E3D6C6",
  glassBg: "rgba(255, 248, 236, 0.90)",
  glassBorder: "rgba(255, 255, 255, 0.55)",
  glassText: "#3A2A22",
  glassMuted: "#5F4B3C",
  glassLabel: "#7A6452",
  pillBg: "rgba(255, 248, 236, 0.92)",
  lockedBg: "rgba(255, 255, 255, 0.45)",
  lockedBorder: "rgba(90, 70, 55, 0.35)",
  lockedText: "#5F4B3C",
  phone: "#8A4A3A",
  caramelBg: "#A8653A",
  caramelText: "#FFF8EC",
  menuOverlay: "linear-gradient(to bottom, rgba(36, 20, 12, 0.28) 0%, rgba(36, 20, 12, 0.30) 30%, rgba(36, 20, 12, 0.45) 100%)",
  napkinBg:
    "repeating-linear-gradient(to bottom, #FFFDF7 0px, #FFFDF7 27px, rgba(120, 150, 190, 0.22) 27px, rgba(120, 150, 190, 0.22) 28px)",
  napkinBorder: "#E3D3B6",
  napkinText: "#3A2A22",
  napkinLabel: "#8A7259",
  segTrack: "#EFE4D6",
  segActiveBg: "#A8653A",
  segActiveText: "#FFF8EC",
  segIdleText: "#5F4B3C",
};

const DARK_UI: UiColors = {
  pageBg: "#221610",
  panelBg: "#34231A",
  panelBorder: "#5A4030",
  text: "#F6EBD9",
  textMuted: "#D2BCA4",
  label: "#C9B096",
  primaryBg: "#E0A868",
  primaryText: "#2A1A10",
  quietBg: "#46301F",
  choiceBg: "#3E2B1F",
  choiceBorder: "#6A4C38",
  track: "#52392A",
  stageBg: "#2A1C14",
  stageBorder: "#5A4030",
  glassBg: "rgba(40, 26, 18, 0.90)",
  glassBorder: "rgba(224, 168, 104, 0.34)",
  glassText: "#F6EBD9",
  glassMuted: "#D8C3AA",
  glassLabel: "#C9B096",
  pillBg: "rgba(40, 26, 18, 0.90)",
  lockedBg: "rgba(255, 236, 210, 0.08)",
  lockedBorder: "rgba(224, 196, 160, 0.38)",
  lockedText: "#D8C3AA",
  phone: "#F0A58F",
  caramelBg: "#C9844A",
  caramelText: "#2A1A10",
  menuOverlay: "linear-gradient(to bottom, rgba(20, 10, 5, 0.46) 0%, rgba(20, 10, 5, 0.50) 30%, rgba(20, 10, 5, 0.66) 100%)",
  napkinBg:
    "repeating-linear-gradient(to bottom, #44301F 0px, #44301F 27px, rgba(224, 196, 160, 0.20) 27px, rgba(224, 196, 160, 0.20) 28px)",
  napkinBorder: "#6E5240",
  napkinText: "#F6EBD9",
  napkinLabel: "#D2BCA4",
  segTrack: "#2A1C14",
  segActiveBg: "#E0A868",
  segActiveText: "#2A1A10",
  segIdleText: "#D2BCA4",
};

// Character accents lightened for the dark panels so names, hearts and warm lines stay readable.
const DARK_ACCENTS: Record<string, { accent: string; tint: string }> = {
  wren: { accent: "#8FCBAB", tint: "rgba(143, 203, 171, 0.22)" },
  marlowe: { accent: "#F0A066", tint: "rgba(240, 160, 102, 0.22)" },
  saoirse: { accent: "#A8B3EE", tint: "rgba(168, 179, 238, 0.24)" },
};

const WARM_LAST_MOMENTS: Record<string, string> = {
  wren: "She hesitates, then adds quietly, \u201cI don't really want to go home yet.\u201d",
  marlowe: "She beams and squeezes your hand. \u201cI'm really glad I came in today.\u201d",
  saoirse: "She catches your eye, and her grin turns softer. \u201cYou're easy to talk to. Don't let that go to your head.\u201d",
};

type NumberGift = {
  phone: string;
  moment: string;
  line: string;
  perfectMoment: string;
  perfectLine: string;
};

// Fictional 555-01xx numbers, handed over on a napkin when a date ends with 5+ hearts.
const NUMBER_GIFTS: Record<string, NumberGift> = {
  wren: {
    phone: "555-0142",
    moment:
      "At the door, Wren hesitates, then tears a corner from her notebook and writes on it carefully. She holds it out to you with one rust-feathered wing, cheeks turning pink behind her round glasses.",
    line: "This is my number. You don't have to use it. ...But I'd like it if you did.",
    perfectMoment:
      "At the door, Wren takes out her notebook, writes something slowly, and folds the page in half. When she hands it to you, there's a tiny heart drawn beside her name, and her feathers are all fluffed up.",
    perfectLine: "I wrote my number down. I'd really like it if you texted me. I think I'd check my phone a lot.",
  },
  marlowe: {
    phone: "555-0187",
    moment:
      "Marlowe pats her apron pockets, finds a pen, and scribbles on a clean coffee sleeve. She presses it into your hand with a big, warm grin and a dusting of flour.",
    line: "Here! My number. Text me, okay? I want to hear how your day's going.",
    perfectMoment:
      "Marlowe grabs a coffee sleeve, writes her number in big loopy handwriting, and doodles a little heart beside it. She hands it over with both paws, beaming.",
    perfectLine: "Okay, don't laugh, I drew a heart. Text me tonight? I already know I'll be waiting.",
  },
  saoirse: {
    phone: "555-0163",
    moment:
      "Saoirse plucks a napkin from the counter, borrows your pen, and writes her number with a flourish. She slides it across to you, one ear tilted, smirking.",
    line: "Here. Don't lose it. I don't give this to just anyone.",
    perfectMoment:
      "Saoirse writes her number on a napkin, adds a little heart, and tucks it into your shirt pocket herself, tail swishing happily.",
    perfectLine: "Text me. I'll act cool about it. I won't be, but I'll act it.",
  },
};

// Special ending for an exactly perfect 8-heart date: warmer and more affectionate, still PG.
const PERFECT_ENDINGS: Record<string, Ending> = {
  wren: {
    title: "Glad You Stayed",
    text: "The rain has stopped, and the window glows gold. Wren doesn't reach for her notebook. She just looks at you over her round glasses, smiling softly, like she wants to remember this.",
    line: "I'm glad I talked to you today. I'm usually careful with people. I don't think I want to be careful with you.",
  },
  marlowe: {
    title: "The Best Morning",
    text: "Marlowe doesn't head back to work after all. She pulls you into a big, warm bear hug, laughing, and when she lets go she's still holding onto your sleeve.",
    line: "I was nervous all morning about today. And it was perfect. I want a hundred more mornings like this.",
  },
  saoirse: {
    title: "Staying a Little Longer",
    text: "Under the fairy lights, Saoirse sets the ukulele down and just sits with you, no jokes for once. Her smirk has softened into something real.",
    line: "Okay, I'm officially smitten. Don't let it go to your head... actually, go ahead. You earned it.",
  },
};

function NapkinCard({ name, phone, heart, accent, ui }: { name: string; phone: string; heart: boolean; accent: string; ui: UiColors }) {
  return (
    <div
      aria-label={`${name}'s phone number: ${phone}`}
      style={{
        alignSelf: "center",
        width: "82%",
        maxWidth: 280,
        boxSizing: "border-box",
        padding: "14px 16px 16px",
        borderRadius: 4,
        background: ui.napkinBg,
        border: `1px solid ${ui.napkinBorder}`,
        boxShadow: "2px 4px 10px rgba(40, 24, 14, 0.18)",
        transform: "rotate(-1.5deg)",
        textAlign: "center",
        color: ui.napkinText,
        position: "relative",
      }}
    >
      <div style={{ fontSize: 12, letterSpacing: "0.12em", textTransform: "uppercase", color: ui.napkinLabel }}>Call me?</div>
      <div style={{ fontSize: 20, fontWeight: 600, marginTop: 6, color: accent }}>{name}</div>
      <div style={{ fontSize: 26, fontWeight: 600, letterSpacing: "0.06em", marginTop: 2 }}>
        {phone}
        {heart ? <span style={{ color: "#C2465A", marginLeft: 8 }}>♥</span> : null}
      </div>
    </div>
  );
}

function PhoneIcon({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" style={{ display: "block", flex: "0 0 auto" }}>
      <path
        d="M6.6 3.5 C7.2 3.3 7.9 3.6 8.2 4.2 L9.6 7.1 C9.9 7.7 9.7 8.3 9.2 8.7 L8.1 9.6 C9.1 11.7 10.8 13.4 12.9 14.4 L13.8 13.3 C14.2 12.8 14.8 12.6 15.4 12.9 L18.3 14.3 C18.9 14.6 19.2 15.3 19 15.9 L18.3 18.1 C18.1 18.8 17.4 19.2 16.7 19.1 C10.3 18.3 5.2 13.2 4.4 6.8 C4.3 6.1 4.7 5.4 5.4 5.2 Z"
        fill={color}
      />
    </svg>
  );
}

function LockIcon({ open, color }: { open: boolean; color: string }) {

  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" style={{ display: "block", flex: "0 0 auto" }}>
      {open ? (
        <path d="M8 10 V7 a4 4 0 0 1 7.6 -1.7" stroke={color} strokeWidth="2.2" fill="none" strokeLinecap="round" />
      ) : (
        <path d="M8 10 V7 a4 4 0 0 1 8 0 v3" stroke={color} strokeWidth="2.2" fill="none" strokeLinecap="round" />
      )}
      <rect x="5" y="10" width="14" height="10" rx="2.5" fill={color} />
      <circle cx="12" cy="14.5" r="1.4" fill="#FFF8EC" />
    </svg>
  );
}

const SELFIE_WREN = asset("art/wren/selfie.webp");

const SELFIE_MARLOWE = asset("art/marlowe/selfie.webp");

const SELFIE_SAOIRSE = asset("art/saoirse/selfie.webp");

// ---------- Chapter 2: texting ----------
type Ch2Msg = { from: "her" | "you" | "system"; text?: string; selfie?: boolean; hearted?: boolean };

type Ch2Choice = {
  label: string;
  delta: number; // +2 = best (+1 heart), +1 = ok (+1/2), -1 = miss (-1/2)
  reactions: string[];
};

type Ch2Location = { id: string; name: string; reactions: string[] };

type Ch2Exchange = {
  her: string[];
  selfie?: boolean;
  prompt?: string;
  choices?: Ch2Choice[];
  locations?: Ch2Location[];
};

type Ch2Script = {
  exchanges: Ch2Exchange[];
  closing: { warm: string[]; lukewarm: string[]; awkward: string[] };
  summary: { warm: string; lukewarm: string; awkward: string };
};

type Ch2Tier = "warm" | "lukewarm" | "awkward";

function ch2Tier(half: number): Ch2Tier {
  if (half >= 12) return "warm"; // 6+ hearts
  if (half >= 6) return "lukewarm"; // 3 to 5.5 hearts
  return "awkward";
}

const CH2_SCRIPTS: Record<string, Ch2Script> = {
  wren: {
    exchanges: [
      {
        her: ["hi 🙂", "it's wren", "from the café", "i typed this three times 🙈", "i'm not great at starting conversations"],
        choices: [
          { label: "You're doing fine. I'm really glad you texted.", delta: 2, reactions: ["oh", "okay", "that's a relief 😌", "i was sure i'd already messed it up"] },
          { label: "Hi Wren! Nice to hear from you.", delta: 1, reactions: ["hi 🙂"] },
          { label: "Who is this?", delta: -1, reactions: ["…it's wren", "from the corner booth 🌧️"] },
        ],
      },
      {
        her: ["pip asked me who i kept smiling at my phone about", "i told him it was the weather app 🌦️", "he didn't believe me 😅"],
        choices: [
          { label: "Tell Pip I said hi. And that the forecast is looking good.", delta: 2, reactions: ["ha", "he'll love that 🥹", "he's already asking if you're nice", "i said yes 🤍"] },
          { label: "The weather app, huh?", delta: 1, reactions: ["it was the best lie i had 🙈"] },
          { label: "Kids are nosy.", delta: -1, reactions: ["he is", "but he's mine, so i let it slide"] },
        ],
      },
      {
        her: ["i found a letter at work today, from the 1940s 📜", "someone wrote to their sweetheart every week for two years without an answer", "i keep wondering if they'd have stopped if they knew 💭"],
        choices: [
          { label: "I don't think so. Some things are worth writing even without an answer.", delta: 2, reactions: ["that's… a really nice way to think about it 🥹", "i think i agree"] },
          { label: "That's kind of sad.", delta: 1, reactions: ["a little", "but kind of hopeful too 🌱"] },
          { label: "They should have moved on.", delta: -1, reactions: ["maybe", "i don't know"] },
        ],
      },
      {
        her: ["can i tell you something?", "i almost didn't come to the café that day ☔", "i was tired and it was raining", "i'm glad i went 🤍"],
        choices: [
          { label: "Me too. It was the best part of my week.", delta: 2, reactions: ["really?", "okay", "i'm smiling at my phone again 🥺", "pip is going to notice"] },
          { label: "I'm glad you did too.", delta: 1, reactions: ["thanks 🙂"] },
          { label: "Rain is the worst.", delta: -1, reactions: ["i kind of like the rain, actually 🌧️"] },
        ],
      },
      {
        her: ["okay", "i took a picture 📷", "in my reading nook 📖", "i've been deciding whether to send it for ten minutes", "here 🫣"],
        selfie: true,
        prompt: "How do you reply to her selfie?",
        choices: [
          { label: "You look really happy there. I like seeing you like that.", delta: 2, reactions: ["i was happy", "i was thinking about today 🤍", "thank you", "that was a good thing to say"] },
          { label: "Cozy nook! Is that where you read?", delta: 1, reactions: ["yes", "it's my favorite spot in the apartment 📚"] },
          { label: "Whoa. Um. Wow.", delta: 1, reactions: ["is that good?", "i'll assume it's good 🙈"] },
          { label: "Nice. What are you reading?", delta: -1, reactions: ["oh", "a mystery 🔍", "it's fine"] },
        ],
      },
      {
        her: ["question", "and be honest", "do you think i'm too quiet?", "people say that"],
        choices: [
          { label: "No. I think you choose your words. I like listening to you.", delta: 2, reactions: ["…huh", "nobody's said it like that before 🥺"] },
          { label: "Quiet is fine.", delta: 1, reactions: ["okay", "good"] },
          { label: "A little, yeah.", delta: -1, reactions: ["oh", "okay"] },
        ],
      },
      {
        her: ["pip wants to meet you now 😳", "i told him to calm down", "i'm only a little embarrassed 😳"],
        choices: [
          { label: "I'd like to meet him. He sounds like he looks out for you.", delta: 2, reactions: ["he does", "he's very protective 🛡️", "it's funny, since he's so small", "he'd interrogate you 😅", "i'd let him 🤍"] },
          { label: "Ha, that's sweet.", delta: 1, reactions: ["it is", "mostly"] },
          { label: "That's a bit much.", delta: -1, reactions: ["maybe", "sorry"] },
        ],
      },
      {
        her: ["so", "would you want to go somewhere together? 🥺", "a second date", "i've been trying to ask for a while"],
        choices: [
          { label: "Yes. I'd really like that. Where were you thinking?", delta: 2, reactions: ["oh good", "i had a few ideas", "i wrote them down, obviously 📓"] },
          { label: "Sure, that sounds nice.", delta: 1, reactions: ["okay", "i had a few ideas"] },
          { label: "Maybe. We'll see.", delta: -1, reactions: ["oh", "okay", "well, i had a few ideas, if you want them"] },
        ],
      },
      {
        her: ["here's my list 📝", "pick whichever sounds nicest"],
        prompt: "Where should your second date be?",
        locations: [
          {
            id: "bookstore",
            name: "The old bookstore",
            reactions: ["the old bookstore 📚", "it has creaky floors and a cat that sleeps on the atlases 🐈", "i know the owner", "she'll let us stay late"],
          },
          {
            id: "planetarium",
            name: "The planetarium",
            reactions: ["the planetarium 🌌", "i went once as a kid and never forgot it", "i'd like to see it again ✨", "with you 🤍"],
          },
          {
            id: "conservatory",
            name: "The botanical garden conservatory",
            reactions: ["the conservatory 🌿", "it's warm and green even when it's cold outside", "i think you'd like it 🌸"],
          },
        ],
      },
    ],
    closing: {
      warm: ["it's a date, then ✨", "goodnight", "i'm glad you texted back 🤍"],
      lukewarm: ["it's a date, then ✨", "goodnight", "talk soon? 🌙"],
      awkward: ["okay", "see you there", "goodnight"],
    },
    summary: {
      warm: "Wren started out careful, and little by little let you in. By the end she was telling you things she doesn't usually say out loud.",
      lukewarm: "You and Wren traded some thoughtful texts. She's still a little guarded, but she's glad you kept talking.",
      awkward: "The texts with Wren were a little bumpy, but she still wants to see you again.",
    },
  },
  marlowe: {
    exchanges: [
      {
        her: ["Hi!!", "It's Marlowe! 💛", "I got home and I've been smiling since the café 😊", "Is that weird? 🙈", "Be honest 😅"],
        choices: [
          { label: "Not weird. I've been smiling too.", delta: 2, reactions: ["Oh good!! 🥹", "Okay I was a little nervous sending that 😅"] },
          { label: "Hi Marlowe! Not weird.", delta: 1, reactions: ["Phew 😌", "Okay good"] },
          { label: "A little weird.", delta: -1, reactions: ["Oh", "Okay", "I'll try to be less smiley 😁", "Kidding 😂", "Mostly"] },
        ],
      },
      {
        her: ["Big news 👀", "I found a little storefront for rent near the park 🏪", "Big windows 🪟", "It's a bit run down but I can see it"],
        choices: [
          { label: "That sounds amazing. Tell me everything you'd change.", delta: 2, reactions: ["Okay!!", "I'd paint the walls warm yellow 💛", "And put a long wooden counter by the window", "And plants 🪴", "Lots of plants 🌿"] },
          { label: "Exciting! Are you going to look at it?", delta: 1, reactions: ["Tomorrow!", "I'm nervous but excited 🥹"] },
          { label: "Rent is expensive these days.", delta: -1, reactions: ["Yeah… I know", "I'm trying not to think about that part 😬"] },
        ],
      },
      {
        her: ["Can I admit something? 🙈", "I act confident but I worry a lot", "About the bakery, about money, about whether people actually like me"],
        choices: [
          { label: "Thank you for telling me. For what it's worth, I like you. A lot.", delta: 2, reactions: ["Oh", "Okay now I'm blushing at my phone in my kitchen 😊"] },
          { label: "Everyone worries sometimes.", delta: 1, reactions: ["True", "It helps to hear that"] },
          { label: "You shouldn't worry so much.", delta: -1, reactions: ["Haha 😅", "If only it were that easy"] },
        ],
      },
      {
        her: ["My brother ate the last of the cookies I was saving 🍪😤", "I'm not mad 🙃", "I'm just disappointed", "Okay I'm a little mad 😤"],
        choices: [
          { label: "Want me to come over and help you bake a new batch? I'd be a terrible helper but a great taste tester.", delta: 2, reactions: ["YES 🙌", "You'd get flour everywhere and I'd love it 🥰"] },
          { label: "Brothers, huh?", delta: 1, reactions: ["Right?? 😩", "He says he was 'hungry'", "He's always hungry"] },
          { label: "They're just cookies.", delta: -1, reactions: ["They were MY cookies 😭"] },
        ],
      },
      {
        her: ["Okay I took a selfie in the kitchen 🤳", "There's flour on my nose 😂", "I wanted you to see it anyway 🥰"],
        selfie: true,
        prompt: "How do you reply to her selfie?",
        choices: [
          { label: "Flour on your nose and all, you look happy. I love that.", delta: 2, reactions: ["I AM happy! 😄", "Okay that made my whole night 💛"] },
          { label: "Ha! Very cute. Busy baking?", delta: 1, reactions: ["Always! 🧁", "Trying a new recipe tonight 🍰"] },
          { label: "Wow, Marlowe. I don't know what to say.", delta: 1, reactions: ["Is that a good wow? 👀", "I'll say it's a good wow! ✨"] },
          { label: "Cool pic.", delta: -1, reactions: ["Cool?", "Just cool? 🥲", "Aw 🥺"] },
        ],
      },
      {
        her: ["Honest question 🤔", "What did you think of me the first time I came into the café?"],
        choices: [
          { label: "That you were warm, and loud in the best way, and that I wanted to know you.", delta: 2, reactions: ["Loud in the best way!! 😂", "I'll take it", "That's so sweet 🥰"] },
          { label: "That you seemed really cheerful.", delta: 1, reactions: ["I try! 😄"] },
          { label: "I don't really remember.", delta: -1, reactions: ["Oh", "Okay"] },
        ],
      },
      {
        her: ["My mom called and asked if I'd met anyone nice 📞", "I said maybe 🙈", "Then I panicked and said I had to go 😭"],
        choices: [
          { label: "Maybe? I'll take maybe. I'll work on making it a yes.", delta: 2, reactions: ["Haha! 😂", "You're making it very easy 😊"] },
          { label: "Moms always know.", delta: 1, reactions: ["She does", "It's scary 😬"] },
          { label: "Why would you tell her that?", delta: -1, reactions: ["I didn't mean anything by it…"] },
        ],
      },
      {
        her: ["So", "Would you want to go on a second date with me? 🥺", "I've been wanting to ask all day 🙈"],
        choices: [
          { label: "Yes! I've been hoping you'd ask.", delta: 2, reactions: ["Really?? 🥹", "Okay!!", "I have ideas! 💡"] },
          { label: "Sure, I'd like that.", delta: 1, reactions: ["Yay! 🎉", "I have ideas! 💡"] },
          { label: "I guess so.", delta: -1, reactions: ["Oh", "Okay", "I have a few ideas…"] },
        ],
      },
      {
        her: ["I wrote down a few places 📝", "Pick one! ✨"],
        prompt: "Where should your second date be?",
        locations: [
          {
            id: "farmers_market",
            name: "The farmers market",
            reactions: ["The farmers market!! 🍓", "I go every Sunday for berries and honey 🍯", "We can taste everything and I'll tell you which stalls are the best"],
          },
          {
            id: "baking_class",
            name: "A baking class",
            reactions: ["A baking class!! 🥖", "I promise I won't take over 🤞", "Okay I'll try not to"],
          },
          {
            id: "apple_orchard",
            name: "The apple orchard",
            reactions: ["The apple orchard!! 🍎", "My family used to go every fall 🍂", "I'll bring a blanket and something warm to drink ☕"],
          },
        ],
      },
    ],
    closing: {
      warm: ["It's a date!! 🥳", "I'm already so excited 💛", "Goodnight", "I'm really glad I texted you 💛"],
      lukewarm: ["It's a date!", "I'm excited 😊", "Goodnight! 🌙", "Talk soon 😊"],
      awkward: ["Okay!", "See you there", "Goodnight"],
    },
    summary: {
      warm: "Marlowe let you see past the big laugh: the bakery dream, the worrying, the stubborn streak. And she trusted you with all of it.",
      lukewarm: "You and Marlowe traded some cheerful texts. She's happy you kept the conversation going.",
      awkward: "The texts with Marlowe were a little bumpy, but she still wants to see you again.",
    },
  },
  saoirse: {
    exchanges: [
      {
        her: ["Hey", "It's me", "I was going to play it cool and wait for you to text", "I lasted about an hour 😅"],
        choices: [
          { label: "An hour? I'm flattered. I was hoping you'd text.", delta: 2, reactions: ["Were you? 👀", "Okay", "Good", "Then we're even 😌"] },
          { label: "Hey Saoirse!", delta: 1, reactions: ["Hey, barista ☕"] },
          { label: "You could have waited.", delta: -1, reactions: ["Wow", "Okay"] },
        ],
      },
      {
        her: ["I'm in a hotel room in another city tonight", "The walls are beige", "The view is a parking lot 🅿️", "Very glamorous tour life 🙄"],
        choices: [
          { label: "That sounds lonely. Want some company, even by text?", delta: 2, reactions: ["…Yeah", "Actually, yeah 🥲", "Thanks for not saying 'that sounds exciting' 🖤"] },
          { label: "At least you're traveling.", delta: -1, reactions: ["Sure", "It has its moments", "Anyway"] },
          { label: "Sounds rough.", delta: 1, reactions: ["It is, a bit"] },
        ],
      },
      {
        her: ["Someone at the show tonight asked me to play 'something happy' 🙄", "I did", "But I kept thinking about how nobody asks what I want to play"],
        choices: [
          { label: "What would you play, if nobody asked for anything?", delta: 2, reactions: ["Something quiet", "Something I wrote at 2 am 🌙", "I'd play it for you first, I think 🎶"] },
          { label: "That's frustrating.", delta: 1, reactions: ["A little", "I'm used to it 🤷"] },
          { label: "Happy songs are good though.", delta: -1, reactions: ["Sure", "They are"] },
        ],
      },
      {
        her: ["Tell me something true 👀", "Not a compliment", "Something real"],
        choices: [
          { label: "I get nervous before I text you, because I want to get it right.", delta: 2, reactions: ["Huh", "That's a good true thing 🖤", "Thank you"] },
          { label: "I had a long day.", delta: 1, reactions: ["Fair", "Me too"] },
          { label: "I can't think of anything.", delta: -1, reactions: ["Okay", "Maybe next time"] },
        ],
      },
      {
        her: ["Okay", "Selfie from backstage 📸", "I look tired, but it's honest 🥱"],
        selfie: true,
        prompt: "How do you reply to her selfie?",
        choices: [
          { label: "You look like yourself. I like that better than polished.", delta: 2, reactions: ["Like myself", "Okay, that's the nicest thing anyone's said to me this week 🥲"] },
          { label: "You look great. Long day?", delta: 1, reactions: ["Long day 😴", "Good day, though 🎶"] },
          { label: "Wow. I'm speechless.", delta: 1, reactions: ["Speechless? 😏", "I'll take it"] },
          { label: "Nice. Is that a new ukulele?", delta: -1, reactions: ["The ukulele? 🙄", "Really? 🙄"] },
        ],
      },
      {
        her: ["I disagree with you about something, by the way 😏", "You said the café's quiet hours are the best", "Wrong 😌", "The busy hours are better", "More stories 🎭"],
        choices: [
          { label: "Okay, convince me. What stories?", delta: 2, reactions: ["Oh, you want a debate 😏", "Good", "There's a couple who argue about muffins every Tuesday", "It's art 🎨"] },
          { label: "Maybe you're right.", delta: 1, reactions: ["I usually am 😎"] },
          { label: "Nope. Quiet hours are better.", delta: -1, reactions: ["Hm 🤔", "We'll see about that 😏"] },
        ],
      },
      {
        her: ["I'm home next week 🏠", "My plants missed me 🪴", "Gerald looked judgmental 🌵"],
        choices: [
          { label: "Tell Gerald I said hi. And tell me when you're free.", delta: 2, reactions: ["He says hi back 🌵", "Probably", "And I'm free", "A lot", "For you 😉"] },
          { label: "Welcome home!", delta: 1, reactions: ["Thanks", "It's good to be back"] },
          { label: "Plants don't miss people.", delta: -1, reactions: ["Gerald would disagree 🌵"] },
        ],
      },
      {
        her: ["So", "Second date 👀", "I'm asking", "Where should we go? 🗺️"],
        choices: [
          { label: "Anywhere I get to spend time with you.", delta: 2, reactions: ["Smooth 😏", "Okay, pick one, then"] },
          { label: "Sure, what did you have in mind?", delta: 1, reactions: ["A few ideas", "Pick one"] },
          { label: "Maybe.", delta: -1, reactions: ["Maybe?", "Pick one anyway 🙄"] },
        ],
      },
      {
        her: ["Here are my ideas", "Choose"],
        prompt: "Where should your second date be?",
        locations: [
          {
            id: "open_mic",
            name: "Open-mic night",
            reactions: ["Open-mic night 🎤", "I'll play, but I'll sit with you after 🎸", "You're coming, right? 👀", "Good"],
          },
          {
            id: "record_store",
            name: "The record store",
            reactions: ["The record store 💿", "We can dig through crates and argue about what's good", "I like arguing with you 😏"],
          },
          {
            id: "beach_bonfire",
            name: "A beach bonfire",
            reactions: ["A beach bonfire 🔥", "Blankets, stars, no schedule 🌌", "I could use a night with no schedule 🌊"],
          },
        ],
      },
    ],
    closing: {
      warm: ["It's a date 😏", "Don't be late ⏰", "Goodnight", "I'm glad I texted first 🖤"],
      lukewarm: ["It's a date 😏", "Goodnight"],
      awkward: ["Okay", "See you there", "Night"],
    },
    summary: {
      warm: "Saoirse dropped the cool act a little at a time, and told you about the road, the beige hotel rooms and what she really wants. She liked that you listened.",
      lukewarm: "You and Saoirse traded some honest, teasing texts. She's curious about you.",
      awkward: "The texts with Saoirse were a little bumpy, but she still wants to see you again.",
    },
  },
};
const SELFIES: Record<string, string> = {
  wren: SELFIE_WREN,
  marlowe: SELFIE_MARLOWE,
  saoirse: SELFIE_SAOIRSE,
};

const SELFIE_MARK = "__selfie__";

type Ch2Run = {
  seed: number;
  exIndex: number;
  phase: "reveal" | "choice" | "after" | "done" | "blocked" | "over" | "ghosting" | "ghost";
  queue: string[];
  log: Ch2Msg[];
  half: number;
  endingShown: boolean;
  zoom: boolean;
  picks: number[];
  busy: boolean; // her latest message is still typing
  broken: number; // broken hearts this run
  ghost: boolean; // she lost interest: the queue holds her last texts, then the thread ends
  noticePending: boolean; // the player hearted one of her texts and she has not reacted to it yet
  noticed: boolean; // she has already noticed a heart in this run (she only does it once)
};

function newCh2Run(): Ch2Run {
  return { seed: newRunSeed(), exIndex: 0, phase: "reveal", queue: [], log: [], half: 0, endingShown: false, zoom: false, picks: [], busy: false, broken: 0, ghost: false, noticePending: false, noticed: false };
}

// What she texts, once, when she notices the player hearting one of her messages (cosmetic only).
const CH2_NOTICE: Record<string, string[]> = {"wren": ["wait, did you just heart that? 🥺", "i saw that", "i'm choosing to be very normal about it 🤍"], "marlowe": ["Did you just heart that?? 🥰", "I SAW IT", "Okay I'm doing a little dance in my kitchen 💃"], "saoirse": ["Did you just heart that? 👀", "Noted", "Don't make it a habit, or do 😏"]};

// The player's own replies go out the same way hers do: one bubble per sentence, no full stops.
function ch2Bubbles(text: string): string[] {
  const parts = text.replace(/\.\.\./g, "\u2026").match(/[^.!?]+(?:[.!?]+|$)/g) ?? [text];
  const out = parts.map((p) => p.trim().replace(/\.+$/, "")).filter((p) => p.length > 0);
  return out.length > 0 ? out : [text];
}

// Messages of an exchange that arrive before the player can reply (her texts, plus the selfie).
function ch2Incoming(ex: Ch2Exchange): string[] {
  return ex.selfie ? [...ex.her, SELFIE_MARK] : [...ex.her];
}

// Lower-case a location name for use mid-sentence ("The record store" -> "the record store", "Open-mic night" -> "open-mic night").
function lcPlace(name: string): string {
  return name.replace(/^(The|A) /, (m) => m.toLowerCase()).replace(/^Open-mic/, "open-mic");
}

function ch2LocationName(charId: string, locId: string | undefined): string | null {
  if (!locId) return null;
  const script = CH2_SCRIPTS[charId];
  if (!script) return null;
  for (const ex of script.exchanges) {
    const found = ex.locations?.find((l) => l.id === locId);
    if (found) return found.name;
  }
  return null;
}

// ---------- Chapter 3: Your First Date (the second date itself: Wren's planetarium, Marlowe's apple orchard and Saoirse's beach bonfire) ----------
type Ch3Bg = "lobby" | "dome" | "deck" | "stand" | "rows" | "barn" | "dunes" | "fire" | "shore";
type Ch3Beat = { scene: string; line?: string; expr?: Expr; bg: Ch3Bg; choices: Choice[] };
type Ch3EndingKey = "peck" | "kiss" | "makeout" | "hug" | "goodnight";
const CH3_ENDING_KEYS: Ch3EndingKey[] = ["peck", "kiss", "makeout", "hug", "goodnight"];
type Ch3Ending = Ending & { badge: string; expr: Expr; short: string };
type Ch3Script = {
  location: string; // the Chapter 2 second-date location this chapter is written for
  place: string; // lower-case place name for notes, e.g. "the planetarium"
  placeTitle: string; // Codex heading, e.g. "The planetarium"
  endBg: Ch3Bg; // goodnight and ending backdrop
  galleryBg: Ch3Bg; // Gallery date picture backdrop
  sections: { from: number; to: number; prefix: string }[]; // Brief tab paragraphs
  beats: Ch3Beat[];
  goodnight: { scene: string; kissLine: string; plainLine: string };
  endings: Record<Ch3EndingKey, Ch3Ending>;
  gameOver: { title: string; text: string; line: string; brief: string };
  brief: (string[] | null)[];
};

// 10 hearts this chapter (20 half-hearts). Every best answer is +1 heart, so a perfect date is exactly 10 hearts.
const CH3_MAX_HALF = 20;
const CH3_HEART_COUNT = 10;
const CH3_KISS_HALF = 10; // 5+ hearts: she'd like to be kissed goodnight

function clamp3(n: number): number {
  return Math.max(0, Math.min(CH3_MAX_HALF, n));
}

// 5-6 hearts: an awkward peck. 7-8 hearts: a real kiss. 9-10 hearts: a long, passionate one.
function ch3KissEnding(half: number): Ch3EndingKey {
  if (half >= 18) return "makeout";
  if (half >= 14) return "kiss";
  return "peck";
}

// The 8-heart mood words and expressions, scaled to the 10-heart meter.
function ch3Mood(half: number): string {
  return moodFor(Math.round((half * MAX_HALF_HEARTS) / CH3_MAX_HALF));
}
function ch3MoodExpr(half: number): Expr {
  return moodExpr(Math.round((half * MAX_HALF_HEARTS) / CH3_MAX_HALF));
}

const BG_BEACH_DUNES =
  asset("art/backgrounds/bg_beach_dunes.webp");
const BG_BEACH_FIRE =
  asset("art/backgrounds/bg_beach_fire.webp");
const BG_BEACH_SHORE =
  asset("art/backgrounds/bg_beach_shore.webp");
const BG_ORCHARD_STAND =
  asset("art/backgrounds/bg_orchard_stand.webp");
const BG_ORCHARD_ROWS =
  asset("art/backgrounds/bg_orchard_rows.webp");
const BG_ORCHARD_BARN =
  asset("art/backgrounds/bg_orchard_barn.webp");
const BG_PLANET_LOBBY =
  asset("art/backgrounds/bg_planet_lobby.webp");
const BG_PLANET_DOME =
  asset("art/backgrounds/bg_planet_dome.webp");
const BG_PLANET_DECK =
  asset("art/backgrounds/bg_planet_deck.webp");

const CH3_BACKGROUNDS: Record<Ch3Bg, { src: string; alt: string }> = {
  lobby: { src: BG_PLANET_LOBBY, alt: "The planetarium lobby, with a brass orrery, framed star charts and warm globe lamps" },
  dome: { src: BG_PLANET_DOME, alt: "Inside the planetarium dome during the star show, under a projected Milky Way" },
  deck: { src: BG_PLANET_DECK, alt: "The planetarium's rooftop observation deck at night, with a brass telescope, string lights and a crescent moon" },
  stand: { src: BG_ORCHARD_STAND, alt: "The orchard farm stand in autumn, with crates of red apples, pumpkins and a chalkboard sign" },
  rows: { src: BG_ORCHARD_ROWS, alt: "Rows of apple trees heavy with red fruit, a wooden ladder and baskets in the golden afternoon light" },
  barn: { src: BG_ORCHARD_BARN, alt: "The red cider barn at dusk, with a hay wagon, lanterns and string lights under an orange and purple sky" },
  dunes: { src: BG_BEACH_DUNES, alt: "A boardwalk through beach dunes at sunset, with tall grass, a lantern post and an orange and violet sky over the sea" },
  fire: { src: BG_BEACH_FIRE, alt: "A bonfire on the beach at blue hour, with driftwood logs, plaid blankets, lanterns and stars over the water" },
  shore: { src: BG_BEACH_SHORE, alt: "The shoreline under a full moon, with silver waves, a lantern on the sand and a glowing path across the water" },
};

// Saoirse's beach outfit: cream ribbed turtleneck, light-wash high-waisted jeans, black belt with a silver buckle, silver chain with a navy heart, silver heart earrings, black shoulder bag, ukulele on her back.
const CLOSE_SAOIRSE_C3: Record<Expr, string> = {
  neutral:
    asset("art/saoirse_ch3/close_neutral.webp"),
  happy:
    asset("art/saoirse_ch3/close_happy.webp"),
  awkward:
    asset("art/saoirse_ch3/close_awkward.webp"),
};
const PORTRAIT_SAOIRSE_C3: Record<Expr, string> = {
  neutral:
    asset("art/saoirse_ch3/portrait_neutral.webp"),
  happy:
    asset("art/saoirse_ch3/portrait_happy.webp"),
  awkward:
    asset("art/saoirse_ch3/portrait_awkward.webp"),
};

// Marlowe's orchard outfit: olive utility jacket worn open, cream henley, black leggings, black leather crossbody bag.
const CLOSE_MARLOWE_C3: Record<Expr, string> = {
  neutral:
    asset("art/marlowe_ch3/close_neutral.webp"),
  happy:
    asset("art/marlowe_ch3/close_happy.webp"),
  awkward:
    asset("art/marlowe_ch3/close_awkward.webp"),
};
const PORTRAIT_MARLOWE_C3: Record<Expr, string> = {
  neutral:
    asset("art/marlowe_ch3/portrait_neutral.webp"),
  happy:
    asset("art/marlowe_ch3/portrait_happy.webp"),
  awkward:
    asset("art/marlowe_ch3/portrait_awkward.webp"),
};

// Wren's date outfit: charcoal cable-knit cardigan, burgundy velvet skirt, layered silver necklaces.
const CLOSE_WREN_C3: Record<Expr, string> = {
  neutral:
    asset("art/wren_ch3/close_neutral.webp"),
  happy:
    asset("art/wren_ch3/close_happy.webp"),
  awkward:
    asset("art/wren_ch3/close_awkward.webp"),
};
const PORTRAIT_WREN_C3: Record<Expr, string> = {
  neutral:
    asset("art/wren_ch3/portrait_neutral.webp"),
  happy:
    asset("art/wren_ch3/portrait_happy.webp"),
  awkward:
    asset("art/wren_ch3/portrait_awkward.webp"),
};

const CLOSE_C3: Record<string, Record<Expr, string>> = { wren: CLOSE_WREN_C3, marlowe: CLOSE_MARLOWE_C3, saoirse: CLOSE_SAOIRSE_C3 };
const PORTRAIT_C3: Record<string, Record<Expr, string>> = { wren: PORTRAIT_WREN_C3, marlowe: PORTRAIT_MARLOWE_C3, saoirse: PORTRAIT_SAOIRSE_C3 };

const CH3_SCRIPTS: Record<string, Ch3Script> = {
  wren: {
    location: "planetarium",
    place: "the planetarium",
    placeTitle: "The planetarium",
    endBg: "deck",
    galleryBg: "dome",
    sections: [
      { from: 0, to: 4, prefix: "In the lobby, you" },
      { from: 4, to: 7, prefix: "Under the dome, you" },
      { from: 7, to: 10, prefix: "Up on the deck, you" },
    ],
    beats: [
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
    ],
    goodnight: {
      scene:
        "The last of the crowd has gone down the stairs. It's just the two of you, the string lights and the moon. Wren turns to face you, glasses catching the light, fingers fidgeting with the cross on her necklace.",
      kissLine: "I had a really good time tonight. I don't usually say things like that out loud. So. I'm saying it.",
      plainLine: "Thank you for coming tonight. I should probably get home. Pip will want his pin.",
    },
    endings: {
      peck: {
        badge: "Awkward peck",
        short: "An awkward peck",
        expr: "awkward",
        title: "A Few Degrees Off",
        text: "You both lean in at the same moment, a little too fast. Her glasses bump your face, knock sideways, and the kiss lands somewhere near the edge of her beak. For a second you just stare at each other. Then Wren laughs, really laughs, and pushes her glasses back into place.",
        line: "That was terrible. The aim, I mean. Not you. Can we try again sometime? With more planning. I'll make notes.",
      },
      kiss: {
        badge: "Meaningful kiss",
        short: "A real first kiss",
        expr: "happy",
        title: "Which Way Is North",
        text: "Wren closes her eyes before you're even close. The kiss is soft and unhurried, and when you finally pull back, her hand is still holding on to your sleeve, like she isn't ready to let the moment go yet.",
        line: "I'm glad I didn't skip tonight. I'm really, really glad.",
      },
      makeout: {
        badge: "Passionate kiss",
        short: "A passionate kiss under the stars",
        expr: "happy",
        title: "Every Star Out Tonight",
        text: "Wren is the one who closes the distance. The first kiss is careful. The second one isn't. Her wings slide up around your neck, your jacket slips off her shoulders and neither of you notices, and the city lights, the cold and the whole sky fade away until it's only the two of you.",
        line: "...Okay. Wow. I think I've forgotten how to find north.",
      },
      hug: {
        badge: "Not yet",
        short: "A long hug instead of a kiss",
        expr: "happy",
        title: "A Gentle Orbit",
        text: "You open your arms instead, and Wren steps right into them. She tucks her head under your chin and holds on, warm and quiet, while the wind tugs at the string lights.",
        line: "Thank you for not rushing. ...Next time, though. I'm writing that down.",
      },
      goodnight: {
        badge: "Polite goodnight",
        short: "A polite goodnight",
        expr: "neutral",
        title: "Goodnight, Then",
        text: "Wren walks you to the bottom of the stairs and gives you a small, polite smile. It was a nice night, she says, and she mostly means it. She tucks the ticket stubs into her satchel, and you can tell she's already deciding how much of tonight to tell Pip.",
        line: "Thanks for coming. I'll text you. Goodnight.",
      },
    },
    gameOver: {
      title: "The Early Bus Home",
      text: "Somewhere between the exhibits and the stars, the careless answers added up. Wren tucked the ticket stubs into her satchel, said Pip would be waiting up, and walked to the bus stop alone. The star show went on without her.",
      line: "I think I'm going to head home. Thank you for coming.",
      brief: "Wren got upset and left the planetarium early.",
    },
    brief: [
      ["told her she looked lovely", "asked if she really likes the planetarium", "asked if you should be worried"],
      ["said the clockmaker sounded like her kind of person", "said she knows a lot about the place", "called the orrery wrong"],
      ["called the unanswered letters beautiful", "asked if the letters were ever answered", "said she thinks about work a lot"],
      ["helped pick the strangest pin for Pip", "let her pick Pip's pin", "said thirty-one pins was a lot"],
      ["promised to look for Cassiopeia too", "said it was a nice memory", "suggested a phone could find north"],
      ["offered her your hand", "thanked her for the warning", "checked your phone during the show"],
      ["let her keep her quiet", "suggested the observation deck", "called her mysterious again"],
      ["described a reading nook for two", "kept your reading nook simple", "admitted you don't really read"],
      ["sent Pip a clear-skies forecast", "told Pip it was going well", "told Pip to mind his own business"],
      ["gave her your jacket", "offered to head inside", "said she should have brought a coat"],
    ],
  },
  marlowe: {
    location: "apple_orchard",
    place: "the apple orchard",
    placeTitle: "The apple orchard",
    endBg: "barn",
    galleryBg: "barn",
    sections: [
      { from: 0, to: 4, prefix: "At the farm stand, you" },
      { from: 4, to: 7, prefix: "Out in the rows, you" },
      { from: 7, to: 10, prefix: "By the cider barn, you" },
    ],
    beats: [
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
    ],
    goodnight: {
      scene:
        "The barn lights click off one by one. You walk her back toward the gate with a basket of apples between you. At her car, Marlowe stops, turns, and looks up at you, fidgeting with the strap of her bag.",
      kissLine: "I had the best day. Like, the best. I don't want it to end yet. Is that silly?",
      plainLine: "Thanks for today. I should get these apples home before my brothers find them.",
    },
    endings: {
      peck: {
        badge: "Awkward peck",
        short: "An awkward peck",
        expr: "awkward",
        title: "Nose First",
        text: "You both lean in, and Marlowe's nose gets there first. You bump snouts, she squeaks, and the kiss lands somewhere near the corner of her mouth. Then she laughs so hard she has to hold on to your arm.",
        line: "I'm so bad at this! Okay. Again sometime. With practice. Lots of practice.",
      },
      kiss: {
        badge: "Meaningful kiss",
        short: "A real first kiss",
        expr: "happy",
        title: "The Gate at Dusk",
        text: "Marlowe rests one warm paw against your cheek and kisses you, slow and sure. When she pulls back she doesn't let go, and she's smiling like she just pulled a perfect batch out of the oven.",
        line: "Huh. I wasn't nervous at all. Not even a little.",
      },
      makeout: {
        badge: "Passionate kiss",
        short: "A passionate kiss by the cider barn",
        expr: "happy",
        title: "Until the Lantern Went Out",
        text: "Marlowe pulls you in by your jacket and kisses you like she's been waiting all day, because she has. The basket tips over, apples roll across the grass, and neither of you cares. The lantern burns low, the dusk fades, and the rest of the world goes quiet for a while.",
        line: "We dropped all the apples. I don't care about the apples. At all.",
      },
      hug: {
        badge: "Not yet",
        short: "A big bear hug instead of a kiss",
        expr: "happy",
        title: "A Real Bear Hug",
        text: "You open your arms instead, and Marlowe steps right into them and squeezes, a full, warm, lift-you-off-your-feet hug. She smells like cider and cinnamon.",
        line: "Not yet is good. Not yet means later. Next fall, then. Or, you know. Sooner.",
      },
      goodnight: {
        badge: "Polite goodnight",
        short: "A friendly goodnight",
        expr: "neutral",
        title: "Goodnight at the Gate",
        text: "Marlowe gives you a quick, friendly hug at her car and presses a bag of apples into your hands for the road. It was a fun day, she says, and she means it, even if something didn't quite click. She waves out the window all the way down the drive.",
        line: "Thanks for coming! Get home safe, okay? I'll text you.",
      },
    },
    gameOver: {
      title: "Half a Basket",
      text: "Somewhere between the farm stand and the trees, the careless answers added up. Marlowe folded up her blanket, said her family was expecting her for dinner, and drove off alone with a half-empty basket. The thermos of cider went home unopened.",
      line: "I think I'm going to head home. Thanks for coming out.",
      brief: "Marlowe got upset and left the orchard early.",
    },
    brief: [
      ["told her you were nervous too", "noticed she came prepared", "said she talks fast"],
      ["asked for her number one apple", "admitted apples were complicated", "said an apple's an apple"],
      ["asked about all four brothers", "said the cookies smelled amazing", "questioned cookies before lunch"],
      ["asked for her favorite memory", "called the van trips chaos", "called it corny"],
      ["held the ladder and spotted apples", "told her to be careful", "wandered off from the ladder"],
      ["promised to be her first customer", "said recipes can change", "told her to skip the recipe"],
      ["said you could have both", "said she isn't too loud", "said she's a little loud"],
      ["planned a menu around her", "picked a classic menu", "asked for just cookies"],
      ["said hi to her mom", "let her handle the call", "asked her to hang up"],
      ["shared the blanket", "was glad she got a day off", "suggested packing up"],
    ],
  },
  saoirse: {
    location: "beach_bonfire",
    place: "the beach bonfire",
    placeTitle: "The beach bonfire",
    endBg: "shore",
    galleryBg: "fire",
    sections: [
      { from: 0, to: 4, prefix: "On the dune path, you" },
      { from: 4, to: 7, prefix: "At the bonfire, you" },
      { from: 7, to: 10, prefix: "On the shoreline, you" },
    ],
    beats: [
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
    ],
    goodnight: {
      scene:
        "The fire is nothing but embers by the time you walk her back up the boardwalk. At the top of the dunes, by the old lantern post, Saoirse stops and turns, the ukulele knocking softly against her back, and looks at you for a long moment.",
      kissLine: "I had a joke ready for this part, and I forgot it. So. Goodnight? Or not just goodnight?",
      plainLine: "I had a good night. Text me, okay? I mean it. Mostly.",
    },
    endings: {
      peck: {
        badge: "Awkward peck",
        short: "An awkward peck",
        expr: "awkward",
        title: "Good Aim, Bad Timing",
        text: "You both lean in. The ukulele on her back swings around on its strap and bonks you right on the forehead, and the kiss lands somewhere near the corner of her muzzle. Saoirse bursts out laughing, one paw clamped over her face.",
        line: "I had the aim all planned. I swear. Somebody should have warned the ukulele.",
      },
      kiss: {
        badge: "Meaningful kiss",
        short: "A real first kiss",
        expr: "happy",
        title: "The Quiet Kind",
        text: "Saoirse takes a step closer and kisses you, slow and sure, with the last of the firelight glowing at the bottom of the dunes. When she pulls back, she stays close, and for once she has nothing quick to say.",
        line: "Huh. No comeback. That's new.",
      },
      makeout: {
        badge: "Passionate kiss",
        short: "A passionate kiss by the water",
        expr: "happy",
        title: "Until the Fire Burned Down",
        text: "Saoirse pulls you in close and kisses you like she's been rehearsing it all night, and then a little more. The ukulele thumps against her back, the waves keep time, and behind you the last of the fire burns down to red. The night fades out around the two of you, warm and quiet, until all that's left is the sound of the surf.",
        line: "Okay. That one wasn't on the set list. We should add it.",
      },
      hug: {
        badge: "Not yet",
        short: "A long hug instead of a kiss",
        expr: "happy",
        title: "A Slow Song",
        text: "You open your arms instead, and Saoirse steps right into them, her head tucked under your chin, the ukulele a warm lump between you. She holds on for a long time, and the surf keeps time.",
        line: "Slow song, then. I like slow songs.",
      },
      goodnight: {
        badge: "Polite goodnight",
        short: "A friendly goodnight",
        expr: "neutral",
        title: "See You Thursday",
        text: "Saoirse bumps your fist with hers at the top of the boardwalk, grinning, and says tonight was good. She means it, even if something didn't quite click. She backs down the path, ukulele on her back, and waves until the dunes swallow her up.",
        line: "Thursday. Save me the good stool. And I'll text. Mostly.",
      },
    },
    gameOver: {
      title: "Left Before the Last Song",
      text: "Somewhere between the boardwalk and the bonfire, the careless answers piled up. Saoirse picked up her ukulele and the blanket, said she had an early call, and walked back up the boardwalk alone. The fire burned down to embers, and the thermos of chili hot chocolate went home unopened.",
      line: "I think I'm gonna call it. I've got an early call. Thanks for coming out.",
      brief: "Saoirse got upset and left the bonfire early.",
    },
    brief: [
      ["said you wouldn't have missed it and that she looks relaxed", "called her chili hot chocolate a bold choice", "teased her for being early"],
      ["asked what it's like to have no schedule", "said it's a great view", "said you can see the ocean anywhere"],
      ["asked her to play some of the wrong notes", "said it sounds like a good place to learn", "said that explains the ukulele"],
      ["ate a burnt potato and asked for seconds", "said they smell like a campfire", "said the potatoes were inedible"],
      ["took her orders and teased her back", "asked which pile was the kindling", "took over building the fire"],
      ["asked her to play whatever she wanted", "asked for her favorite", "asked for something happy"],
      ["quoted the line that stayed with you", "said it sounded honest", "said it was nice"],
      ["asked what staying in one place would look like for her", "said it doesn't sound crazy", "said she'd get bored"],
      ["sat with her and let the quiet be", "asked Gerald the rock what he thinks", "filled the quiet with chatter"],
      ["promised to save her the good stool", "said you'd like to see her again", "said you'll see how it goes"],
    ],
  },
};

type Ch3Run = {
  seed: number;
  beat: number;
  half: number;
  broken: number;
  lastBroken: boolean;
  picks: number[];
  reply: string | null;
  lastDelta: number | null;
  replyExpr: Expr | null;
  narrDone: boolean;
  stage: "play" | "goodnight" | "end" | "over";
  ending: Ch3EndingKey | null;
};

function newCh3Run(): Ch3Run {
  return { seed: newRunSeed(), beat: 0, half: 0, broken: 0, lastBroken: false, picks: [], reply: null, lastDelta: null, replyExpr: null, narrDone: false, stage: "play", ending: null };
}

// Chapter 3 is playable once Chapter 2 is finished and the second date is the location the chapter is written for.
function ch3Ready(id: string, records: Record<string, CharRecords>, locations: Record<string, string>): boolean {
  const sc = CH3_SCRIPTS[id];
  const rc = records[id];
  return !!sc && locations[id] === sc.location && !!(rc && rc.c2 && !rc.c2.over);
}

function ch3Brief(charId: string, rec: Ch3Record): string[] {
  const sc = CH3_SCRIPTS[charId];
  if (!sc) return [];
  const out: string[] = [];
  for (const sec of sc.sections) {
    const gists = gistsFor(sc.brief, rec.picks, sec.from, Math.min(sec.to, sc.beats.length));
    if (gists.length > 0) out.push(`${sec.prefix} ${joinList(gists)}.`);
  }
  if (rec.over) {
    out.push(`Ended early: ${sc.gameOver.brief}`);
    return out;
  }
  if (rec.end) out.push(`The night ended with ${sc.endings[rec.end].short.toLowerCase()}.`);
  return out;
}

// Chapter 3 backdrops, and the Gallery date picture (each character in her date outfit on her chosen backdrop).
function PlanetBackdrop({ bg, dark }: { bg: Ch3Bg; dark: boolean }) {
  const scene = CH3_BACKGROUNDS[bg];
  return (
    <div aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top: "-3%",
          bottom: "-3%",
          left: "50%",
          transform: "translateX(-50%)",
          height: "106%",
          aspectRatio: "16 / 9",
          filter: "blur(3px)",
        }}
      >
        <img src={scene.src} alt="" style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: dark
            ? "linear-gradient(to bottom, rgba(8, 6, 20, 0.30) 0%, rgba(8, 6, 20, 0.18) 35%, rgba(8, 6, 20, 0.38) 70%, rgba(8, 6, 20, 0.60) 100%)"
            : "linear-gradient(to bottom, rgba(14, 10, 30, 0.06) 0%, rgba(14, 10, 30, 0.02) 35%, rgba(14, 10, 30, 0.14) 70%, rgba(14, 10, 30, 0.32) 100%)",
        }}
      />
    </div>
  );
}

function DateScene({ charId, dark, full }: { charId: string; dark: boolean; full: boolean }) {
  const dc = CHARACTERS.find((x) => x.id === charId) ?? WREN;
  const dsc = CH3_SCRIPTS[charId] ?? CH3_SCRIPTS.wren;
  return (
    <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", backgroundColor: "#120E24" }}>
      <PlanetBackdrop bg={dsc.galleryBg} dark={dark} />
      <div
        style={{
          position: "absolute",
          left: "50%",
          transform: "translateX(-50%)",
          top: full ? "78px" : "7%",
          width: full ? "125%" : "132%",
          zIndex: 2,
          pointerEvents: "none",
        }}
      >
        <ClosePortrait character={dc} expr="happy" date />
      </div>
    </div>
  );
}

// ---------- Codex (bio facts + chapter recaps) and save codes ----------
type BioFact = { id: string; chapter: 1 | 2 | 3; at: number; text: string };

// A fact unlocks once the player has answered the moment it is revealed in:
// chapter 1 = the date moment (beat) index, chapter 2 = the text exchange index, chapter 3 = the date moment index.
const BIO_FACTS: Record<string, BioFact[]> = {
  wren: [
    { id: "wren_1a", chapter: 1, at: 1, text: "She works in the library archives, with old letters, maps and things people forgot they saved." },
    { id: "wren_1b", chapter: 1, at: 2, text: "She looks after her little brother, Pip, who is twelve." },
    { id: "wren_1c", chapter: 1, at: 6, text: "People call her \u201Cmysterious.\u201D She's just quiet, and the label bugs her." },
    { id: "wren_1d", chapter: 1, at: 7, text: "She usually comes to the caf\u00E9 to be alone." },
    { id: "wren_2a", chapter: 2, at: 3, text: "She almost skipped the caf\u00E9 that rainy day, and she's glad she didn't." },
    { id: "wren_2b", chapter: 2, at: 4, text: "She has a reading nook at home." },
    { id: "wren_2c", chapter: 2, at: 6, text: "Pip is curious about you and wants to meet you." },
    { id: "wren_3a", chapter: 3, at: 3, text: "Pip collects enamel pins. He has thirty-one on his backpack and knows where every one came from." },
    { id: "wren_3b", chapter: 3, at: 4, text: "Her dad used to take her to the planetarium and always found Cassiopeia first. It's still the first constellation she looks for." },
    { id: "wren_3c", chapter: 3, at: 7, text: "If she could change one thing about her reading nook, she'd add a skylight." },
    { id: "wren_3d", chapter: 3, at: 8, text: "Pip calls you \u201Cthe weather app person.\u201D" },
  ],
  marlowe: [
    { id: "marlowe_1a", chapter: 1, at: 1, text: "She's been saving for two years to open her own bakery." },
    { id: "marlowe_1b", chapter: 1, at: 2, text: "She gets impatient in the kitchen, and her mom calls her stubborn." },
    { id: "marlowe_1c", chapter: 1, at: 5, text: "Her grandma taught her the cinnamon roll recipe when she was seven." },
    { id: "marlowe_1d", chapter: 1, at: 6, text: "She has four brothers and two sisters, and sometimes wants one quiet person to talk to." },
    { id: "marlowe_2a", chapter: 2, at: 1, text: "She found a run-down little storefront for rent near the park." },
    { id: "marlowe_2b", chapter: 2, at: 2, text: "She worries about the bakery, about money, and about whether people like her." },
    { id: "marlowe_2c", chapter: 2, at: 6, text: "Her mom keeps asking whether she's met anyone nice." },
    { id: "marlowe_3a", chapter: 3, at: 1, text: "She ranks apples very seriously. Cortland is underrated, and Northern Spy is her favorite for pies." },
    { id: "marlowe_3b", chapter: 3, at: 3, text: "Every fall, her dad drove all nine of them to the orchard in a green van and made everyone sing instead of fighting over the radio." },
    { id: "marlowe_3c", chapter: 3, at: 5, text: "Her real worry about the bakery isn't money. It's not living up to her grandma's cinnamon roll recipe." },
    { id: "marlowe_3d", chapter: 3, at: 8, text: "Her mom called in the middle of your date to ask whether she'd met anyone nice." },
  ],
  saoirse: [
    { id: "saoirse_1a", chapter: 1, at: 2, text: "She's tired of being known only as \u201Cthe musician girl.\u201D" },
    { id: "saoirse_1b", chapter: 1, at: 3, text: "She's been on the road all year, and this caf\u00E9 is one of the few places that feels familiar." },
    { id: "saoirse_1c", chapter: 1, at: 5, text: "She's writing a new song that's more honest than her usual ones. She hasn't shown anyone." },
    { id: "saoirse_1d", chapter: 1, at: 6, text: "She keeps fourteen plants in her apartment and names every one." },
    { id: "saoirse_2a", chapter: 2, at: 2, text: "People ask her to play something happy, but nobody asks what she wants to play." },
    { id: "saoirse_2b", chapter: 2, at: 5, text: "She thinks the busy hours at the caf\u00E9 beat the quiet ones. More stories." },
    { id: "saoirse_2c", chapter: 2, at: 6, text: "Her plants miss her when she's on tour, and Gerald the cactus looks judgmental about it." },
    { id: "saoirse_3a", chapter: 3, at: 2, text: "She grew up in a small seaside town, and an older cousin taught her ukulele at beach bonfires." },
    { id: "saoirse_3b", chapter: 3, at: 6, text: "You're the first person to hear her unfinished song. It's about leaving home, ends on finding somewhere close, and has no title yet." },
    { id: "saoirse_3c", chapter: 3, at: 7, text: "She's thinking about staying in one city for a while instead of touring constantly." },
    { id: "saoirse_3d", chapter: 3, at: 8, text: "She can't sleep in quiet hotel rooms. The beach is the first quiet that doesn't feel empty." },
  ],
};

// Short "you ..." phrases for the Brief tab, in the same order as each moment's choices (null = no pick, e.g. the drink).
const BRIEF_C1: Record<string, (string[] | null)[]> = {
  wren: [
    ["told her to keep the booth, since she always sits facing the door", "said the booth was anyone's", "said you were saving the booth for someone"],
    ["asked about the most interesting thing she'd found in the archives", "said the quiet sounded nice", "said her work sounded dull"],
    ["offered to check the forecast for Pip too", "said it was sweet that Pip checks in on her", "asked why Pip couldn't look it up himself"],
    ["pulled up a chair and sat with her", "agreed to sit for a few minutes", "said maybe later"],
    null,
    ["said quiet with the right person beats talking", "said the quiet felt peaceful", "said the silence felt awkward"],
    ["told her quiet isn't mysterious, just thoughtful", "said people label her without asking", "called her a little mysterious"],
    ["said you'd rather not be alone next time either", "said you were glad she stayed", "put the afternoon down to the rain"],
  ],
  marlowe: [
    ["kept her secret about the rolls and asked if they were worth it", "said the rolls smelled amazing", "said the caf\u00E9 was cutting back on sugar"],
    ["asked about her bakery dream", "told her she'd get there", "pointed out that bakeries fail"],
    ["got her ice and asked what she was rushing for", "said stubborn can be a good thing", "told her to be more careful"],
    ["said you'd have said yes on day one", "said you'd like to hang out", "asked if you weren't already hanging out", "said you were busy this week"],
    null,
    ["asked if her grandma secretly prefers the new recipe", "said the roll was delicious", "said you couldn't taste the orange"],
    ["offered to be her quiet person or her loud backup", "said her family looked fun", "said big families sound stressful"],
    ["promised to do it again soon", "said the morning was great for you too", "called the morning fine"],
  ],
  saoirse: [
    ["teased her to stick around and find out about the stool", "said it was good to see her", "said you hadn't saved the stool for anyone"],
    ["told her the slow song in the middle got you", "said she had the whole room listening", "said her set was nice"],
    ["asked what she does on a day with no show", "said being called the musician girl sounds frustrating", "pointed out that she is a musician"],
    ["said you're glad she keeps coming back", "said life on the road sounds lonely", "said touring sounds exciting"],
    null,
    ["asked to hear the new song only if she wanted to share it", "asked what the song is about", "said maybe when it's finished"],
    ["asked why the cactus is named Gerald", "said you'd love to meet Gerald", "said naming plants is weird"],
    ["asked her to stay a few more minutes", "asked about same time next Thursday", "said you should finish closing"],
  ],
};

const BRIEF_C2: Record<string, (string[] | null)[]> = {
  wren: [
    ["told her you were glad she texted", "said hi back warmly", "asked who was texting"],
    ["sent a hello to Pip", "teased her about the weather-app excuse", "said kids are nosy"],
    ["said some things are worth writing even without an answer", "said the letters were sad", "said the writer should have moved on"],
    ["said that day was the best part of your week", "said you were glad she came too", "said rain is the worst"],
    ["told her she looked happy in her nook", "asked if the nook is where she reads", "were speechless at her selfie", "asked what she was reading"],
    ["told her she chooses her words and you like listening", "said quiet is fine", "agreed she's a little quiet"],
    ["said you'd like to meet Pip", "said it was sweet", "said it was a bit much"],
    ["said yes to a second date", "said a second date sounded nice", "said maybe"],
  ],
  marlowe: [
    ["said you'd been smiling too", "said it wasn't weird", "said it was a little weird"],
    ["asked what she'd change about the storefront", "asked if she'd go look at it", "mentioned how expensive rent is"],
    ["thanked her for telling you and said you like her a lot", "said everyone worries sometimes", "told her not to worry so much"],
    ["offered to help her bake a new batch", "teased her about her brother", "said they're just cookies"],
    ["told her the flour on her nose made her look happy", "asked if she was busy baking", "didn't know what to say to her selfie", "called the pic cool"],
    ["told her she seemed warm and loud in the best way", "said she seemed really cheerful", "said you didn't remember"],
    ["said you'd work on turning her maybe into a yes", "said moms always know", "asked why she'd told her mom"],
    ["said yes to a second date", "said you'd like that", "said you guessed so"],
  ],
  saoirse: [
    ["said you were hoping she'd text", "said hey", "said she could have waited"],
    ["offered her company by text", "said at least she's traveling", "said it sounds rough"],
    ["asked what she'd play if nobody asked for anything", "said that's frustrating", "said happy songs are good"],
    ["admitted you get nervous before texting her", "said you'd had a long day", "couldn't think of anything true"],
    ["told her she looks like herself, better than polished", "asked if she'd had a long day", "were speechless at her selfie", "asked about her ukulele"],
    ["asked her to convince you with stories", "said maybe she's right", "stood by the quiet hours"],
    ["sent hello to Gerald and asked when she's free", "welcomed her home", "said plants don't miss people"],
    ["said anywhere with her works", "asked what she had in mind", "said maybe"],
  ],
};

type Ch1Record = { picks: number[]; drink: string; half: number; over?: boolean };
type Ch2Record = { picks: number[]; half: number; over?: boolean; ghost?: boolean };
type Ch3Record = { picks: number[]; half: number; end: Ch3EndingKey | ""; over?: boolean };
type CharRecords = { c1?: Ch1Record; c2?: Ch2Record; c3?: Ch3Record };

// Everything a save code holds.
type Progress = {
  unlocked: Record<string, boolean>;
  numbers: Record<string, boolean>;
  achievements: Record<string, boolean>;
  facts: Record<string, boolean>;
  locations: Record<string, string>;
  records: Record<string, CharRecords>;
};

type DecodeResult = { ok: true; data: Progress } | { ok: false; error: string };

const SAVE_PREFIX = "CC1";

function withPick(arr: number[], index: number, value: number): number[] {
  const next = arr.slice();
  while (next.length <= index) next.push(-1);
  next[index] = value;
  return next;
}

function toB64Url(s: string): string {
  return window.btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64Url(s: string): string {
  let t = s.replace(/-/g, "+").replace(/_/g, "/");
  while (t.length % 4 !== 0) t += "=";
  return window.atob(t);
}

function saveChecksum(payload: string): string {
  return hashString(`${SAVE_PREFIX}|${payload}`).toString(36).padStart(7, "0");
}

function trueKeys(r: Record<string, boolean>): string[] {
  return Object.keys(r).filter((k) => r[k]);
}

function encodeSave(p: Progress): string {
  type SavedRec = { a?: { p: number[]; d: string; h: number; o?: number }; b?: { p: number[]; h: number; o?: number; g?: number }; c?: { p: number[]; h: number; e: string; o?: number } };
  const recs: Record<string, SavedRec> = {};
  for (const id of Object.keys(p.records)) {
    const r = p.records[id];
    const out: SavedRec = {};
    if (r.c1) out.a = { p: r.c1.picks, d: r.c1.drink, h: r.c1.half, ...(r.c1.over ? { o: 1 } : {}) };
    if (r.c2) out.b = { p: r.c2.picks, h: r.c2.half, ...(r.c2.over ? { o: 1 } : {}), ...(r.c2.ghost ? { g: 1 } : {}) };
    if (r.c3) out.c = { p: r.c3.picks, h: r.c3.half, e: r.c3.end, ...(r.c3.over ? { o: 1 } : {}) };
    if (out.a || out.b || out.c) recs[id] = out;
  }
  const json = JSON.stringify({
    u: trueKeys(p.unlocked),
    n: trueKeys(p.numbers),
    a: trueKeys(p.achievements),
    f: trueKeys(p.facts),
    l: p.locations,
    r: recs,
  });
  const payload = toB64Url(json);
  return `${SAVE_PREFIX}.${payload}.${saveChecksum(payload)}`;
}

function asRecord(v: unknown): Record<string, unknown> | null {
  return typeof v === "object" && v !== null && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
}

function cleanPicks(v: unknown, maxLen: number): number[] | null {
  if (!Array.isArray(v) || v.length > maxLen) return null;
  const out: number[] = [];
  for (const x of v) {
    if (typeof x !== "number" || !Number.isInteger(x) || x < -1 || x > 3) return null;
    out.push(x);
  }
  return out;
}

function cleanHalf(v: unknown): number | null {
  return typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= MAX_HALF_HEARTS ? v : null;
}

const SAVE_ERROR_FORMAT = "That doesn't look like a Cozy Cup save code. Make sure you copied the whole thing.";
const SAVE_ERROR_CHANGED = "That code looks incomplete or changed. Try copying it again.";

function decodeSave(raw: string): DecodeResult {
  const text = raw.replace(/\s+/g, "");
  if (text.length === 0) return { ok: false, error: "Paste a save code first." };
  const parts = text.split(".");
  if (parts.length !== 3 || parts[0] !== SAVE_PREFIX) return { ok: false, error: SAVE_ERROR_FORMAT };
  if (!/^[A-Za-z0-9_-]*$/.test(parts[1]) || saveChecksum(parts[1]) !== parts[2]) return { ok: false, error: SAVE_ERROR_CHANGED };
  let parsed: unknown;
  try {
    parsed = JSON.parse(fromB64Url(parts[1]));
  } catch {
    return { ok: false, error: SAVE_ERROR_CHANGED };
  }
  const root = asRecord(parsed);
  if (!root) return { ok: false, error: SAVE_ERROR_CHANGED };

  const charIds = CHARACTERS.map((c) => c.id);
  const factIds = new Set<string>();
  for (const id of charIds) for (const f of BIO_FACTS[id] ?? []) factIds.add(f.id);
  const achIds = new Set(ACHIEVEMENTS.map((a) => a.id));

  const listOf = (v: unknown, allowed: (s: string) => boolean): Record<string, boolean> | null => {
    if (v === undefined) return {};
    if (!Array.isArray(v)) return null;
    const out: Record<string, boolean> = {};
    for (const x of v) {
      if (typeof x !== "string" || !allowed(x)) return null;
      out[x] = true;
    }
    return out;
  };

  const unlocked = listOf(root.u, (s) => charIds.includes(s));
  const numbers = listOf(root.n, (s) => charIds.includes(s));
  const achievements = listOf(root.a, (s) => achIds.has(s));
  const facts = listOf(root.f, (s) => factIds.has(s));
  if (!unlocked || !numbers || !achievements || !facts) return { ok: false, error: SAVE_ERROR_CHANGED };

  const locations: Record<string, string> = {};
  const locRoot = root.l === undefined ? {} : asRecord(root.l);
  if (!locRoot) return { ok: false, error: SAVE_ERROR_CHANGED };
  for (const id of Object.keys(locRoot)) {
    const v = locRoot[id];
    if (!charIds.includes(id) || typeof v !== "string" || ch2LocationName(id, v) === null) return { ok: false, error: SAVE_ERROR_CHANGED };
    locations[id] = v;
  }

  const records: Record<string, CharRecords> = {};
  const recRoot = root.r === undefined ? {} : asRecord(root.r);
  if (!recRoot) return { ok: false, error: SAVE_ERROR_CHANGED };
  for (const id of Object.keys(recRoot)) {
    const ch = CHARACTERS.find((c) => c.id === id);
    const entry = asRecord(recRoot[id]);
    if (!ch || !entry) return { ok: false, error: SAVE_ERROR_CHANGED };
    const out: CharRecords = {};
    if (entry.a !== undefined) {
      const a = asRecord(entry.a);
      const picks = a ? cleanPicks(a.p, ch.beats.length) : null;
      const half = a ? cleanHalf(a.h) : null;
      const drinkText = a && typeof a.d === "string" ? a.d : null;
      if (!picks || half === null || drinkText === null) return { ok: false, error: SAVE_ERROR_CHANGED };
      if (drinkText !== "") {
        const [b, e] = drinkText.split("|");
        if (!ch.drink.bases.some((x) => x.id === b) || !ch.drink.extras.some((x) => x.id === e)) return { ok: false, error: SAVE_ERROR_CHANGED };
      }
      out.c1 = { picks, drink: drinkText, half, ...(a && a.o === 1 ? { over: true } : {}) };
    }
    if (entry.b !== undefined) {
      const b = asRecord(entry.b);
      const picks = b ? cleanPicks(b.p, 9) : null;
      const half = b ? cleanHalf(b.h) : null;
      if (!picks || half === null) return { ok: false, error: SAVE_ERROR_CHANGED };
      out.c2 = { picks, half, ...(b && (b.o === 1 || b.g === 1) ? { over: true } : {}), ...(b && b.g === 1 ? { ghost: true } : {}) };
    }
    if (entry.c !== undefined) {
      // Chapter 3 (added in v17). Older codes simply have no "c" entry.
      const c = asRecord(entry.c);
      const sc = CH3_SCRIPTS[id];
      const picks = c && sc ? cleanPicks(c.p, sc.beats.length) : null;
      const half = c && typeof c.h === "number" && Number.isInteger(c.h) && c.h >= 0 && c.h <= CH3_MAX_HALF ? c.h : null;
      const endRaw = c && typeof c.e === "string" ? c.e : null;
      const end = endRaw === "" ? "" : CH3_ENDING_KEYS.find((k) => k === endRaw) ?? null;
      if (!picks || half === null || end === null) return { ok: false, error: SAVE_ERROR_CHANGED };
      out.c3 = { picks, half, end, ...(c && c.o === 1 ? { over: true } : {}) };
    }
    records[id] = out;
  }
  // Older codes have no Perfect Date / Broken Heart entries: work them out from the saved runs.
  for (const id of Object.keys(records)) {
    const rc = records[id];
    if (rc.c1 && !rc.c1.over && rc.c1.half >= MAX_HALF_HEARTS && PERFECT_ENDINGS[id]) achievements[`${id}_perfect`] = true;
    if ((rc.c1 && rc.c1.over) || (rc.c2 && rc.c2.over && !rc.c2.ghost) || (rc.c3 && rc.c3.over)) achievements[`${id}_broken`] = true;
    if (rc.c3 && !rc.c3.over && achIds.has(`${id}_ch3`)) {
      achievements[`${id}_ch3`] = true;
      if (rc.c3.end === "makeout" && achIds.has(`${id}_starstruck`)) achievements[`${id}_starstruck`] = true;
      if (rc.c3.end === "hug" && achIds.has(`${id}_orbit`)) achievements[`${id}_orbit`] = true;
    }
  }
  return { ok: true, data: { unlocked, numbers, achievements, facts, locations, records } };
}

function joinList(items: string[]): string {
  if (items.length <= 1) return items.join("");
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

function gistsFor(table: (string[] | null)[], picks: number[], from: number, to: number): string[] {
  const out: string[] = [];
  for (let i = from; i < to; i++) {
    const options = table[i];
    const pick = picks[i];
    if (options && pick !== undefined && pick >= 0 && options[pick]) out.push(options[pick]);
  }
  return out;
}

function ch1Ending(ch: Character, half: number): { title: string; perfect: boolean } {
  const perfect = half >= MAX_HALF_HEARTS && !!PERFECT_ENDINGS[ch.id];
  return { title: perfect ? PERFECT_ENDINGS[ch.id].title : ch.endings[endingFor(half)].title, perfect };
}

function ch1Brief(ch: Character, rec: Ch1Record): string[] {
  const table = BRIEF_C1[ch.id] ?? [];
  const drinkAt = ch.beats.findIndex((b) => b.drink);
  const out: string[] = [];
  const before = gistsFor(table, rec.picks, 0, drinkAt < 0 ? ch.beats.length : drinkAt);
  if (before.length > 0) out.push(`You ${joinList(before)}.`);
  if (drinkAt >= 0 && rec.drink) {
    const [b, e] = rec.drink.split("|");
    const base = ch.drink.bases.find((x) => x.id === b);
    const extra = ch.drink.extras.find((x) => x.id === e);
    if (base && extra) {
      const baseOk = b === ch.drink.favoriteBase;
      const extraOk = e === ch.drink.favoriteExtra;
      const verdict = baseOk && extraOk ? "exactly her favorite" : baseOk || extraOk ? "close to her favorite" : "not quite her taste";
      out.push(`At the counter you made her a ${base.name.toLowerCase()} with ${extra.name.toLowerCase()}, ${verdict}.`);
    }
    const after = gistsFor(table, rec.picks, drinkAt + 1, ch.beats.length);
    if (after.length > 0) out.push(`Later, you ${joinList(after)}.`);
  }
  if (rec.over && GAME_OVER[ch.id]) out.push(`Ended early: ${GAME_OVER[ch.id].c1.brief}`);
  return out;
}

function ch2Brief(charId: string, rec: Ch2Record, locName: string | null): string[] {
  const table = BRIEF_C2[charId] ?? [];
  const script = CH2_SCRIPTS[charId];
  const out: string[] = [];
  const first = gistsFor(table, rec.picks, 0, 4);
  if (first.length > 0) out.push(`You ${joinList(first)}.`);
  const second = gistsFor(table, rec.picks, 4, 8);
  if (second.length > 0) out.push(`Then you ${joinList(second)}.`);
  if (rec.over) {
    if (rec.ghost && GHOSTED[charId]) out.push(`Ghosted: ${GHOSTED[charId].brief}`);
    else if (GAME_OVER[charId]) out.push(`Ended early: ${GAME_OVER[charId].c2.brief}`);
    return out;
  }
  if (locName) out.push(`For the second date, you picked ${locName}.`);
  if (script) out.push(script.summary[ch2Tier(rec.half)]);
  return out;
}

// ---------- Achievements ----------
// Data list so more achievements can be added later: give it an id, the character it belongs to,
// a title, a one-line description, and which chapter completion unlocks it ("ch1" or "ch2").
type AchievementChapter = "ch1" | "ch2" | "ch3" | "starstruck" | "orbit" | "perfect" | "broken";
type Achievement = {
  id: string;
  character: string;
  title: string;
  description: string;
  check: AchievementChapter;
};

const ACHIEVEMENTS: Achievement[] = [
  { id: "wren_ch1", character: "wren", title: "First Coffee with Wren", description: "Finish First Impressions with Wren", check: "ch1" },
  { id: "wren_ch2", character: "wren", title: "Keeping in Touch", description: "Finish Chapter 2 with Wren", check: "ch2" },
  { id: "wren_ch3", character: "wren", title: "Under the Dome", description: "Finish Chapter 3: Your First Date with Wren", check: "ch3" },
  { id: "wren_starstruck", character: "wren", title: "Starstruck", description: "Share a passionate kiss with Wren under the stars (9+ hearts)", check: "starstruck" },
  { id: "wren_orbit", character: "wren", title: "Gentle Orbit", description: "Choose \u201CNot yet\u201D and hug Wren goodnight instead", check: "orbit" },
  { id: "marlowe_ch1", character: "marlowe", title: "A Morning with Marlowe", description: "Finish First Impressions with Marlowe", check: "ch1" },
  { id: "marlowe_ch2", character: "marlowe", title: "Good to Hear From You", description: "Finish Chapter 2 with Marlowe", check: "ch2" },
  { id: "marlowe_ch3", character: "marlowe", title: "Cider and Stars", description: "Finish Chapter 3: Your First Date with Marlowe", check: "ch3" },
  { id: "marlowe_starstruck", character: "marlowe", title: "Apple of My Eye", description: "Share a passionate kiss with Marlowe by the cider barn (9+ hearts)", check: "starstruck" },
  { id: "marlowe_orbit", character: "marlowe", title: "Next Fall", description: "Choose \u201CNot yet\u201D and give Marlowe a bear hug instead", check: "orbit" },
  { id: "saoirse_ch1", character: "saoirse", title: "An Evening with Saoirse", description: "Finish First Impressions with Saoirse", check: "ch1" },
  { id: "saoirse_ch2", character: "saoirse", title: "Still Talking", description: "Finish Chapter 2 with Saoirse", check: "ch2" },
  { id: "saoirse_ch3", character: "saoirse", title: "Beside the Fire", description: "Finish Chapter 3: Your First Date with Saoirse", check: "ch3" },
  { id: "saoirse_starstruck", character: "saoirse", title: "Her Best Verse", description: "Share a passionate kiss with Saoirse by the water (9+ hearts)", check: "starstruck" },
  { id: "saoirse_orbit", character: "saoirse", title: "A Slow Song", description: "Choose \u201CNot yet\u201D and hold Saoirse in a long hug instead", check: "orbit" },
  { id: "wren_perfect", character: "wren", title: "Perfect Date with Wren", description: "Get the perfect ending with Wren in First Impressions", check: "perfect" },
  { id: "wren_broken", character: "wren", title: "Broken Heart: Wren", description: "Get a game over from 3 broken hearts with Wren", check: "broken" },
  { id: "marlowe_perfect", character: "marlowe", title: "Perfect Date with Marlowe", description: "Get the perfect ending with Marlowe in First Impressions", check: "perfect" },
  { id: "marlowe_broken", character: "marlowe", title: "Broken Heart: Marlowe", description: "Get a game over from 3 broken hearts with Marlowe", check: "broken" },
  { id: "saoirse_perfect", character: "saoirse", title: "Perfect Date with Saoirse", description: "Get the perfect ending with Saoirse in First Impressions", check: "perfect" },
  { id: "saoirse_broken", character: "saoirse", title: "Broken Heart: Saoirse", description: "Get a game over from 3 broken hearts with Saoirse", check: "broken" },
];

// ---------- Lo-fi background music (synthesized, no audio files) ----------
// Lo-fi background music, synthesized with the Web Audio API (no audio files).
// Works with a live AudioContext or an OfflineAudioContext (used for the preview render).
function createLofiEngine(ctx: BaseAudioContext) {
  const BPM = 76;
  const BEAT = 60 / BPM;
  const BAR = BEAT * 4;
  const LOOP_BARS = 8;
  const SWING = 0.14; // fraction of a 16th that off-beat 16ths are pushed late
  const MASTER = 0.25;

  // Master chain: warmth lowpass -> master gain (fades) -> gentle soft clip -> destination
  const warmth = ctx.createBiquadFilter();
  warmth.type = "lowpass";
  warmth.frequency.value = 4200;
  warmth.Q.value = 0.5;
  const master = ctx.createGain();
  master.gain.value = 0;
  const clip = ctx.createWaveShaper();
  {
    const n = 1024;
    const curve = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1)) * 2 - 1;
      curve[i] = Math.tanh(x * 1.2) / Math.tanh(1.2);
    }
    clip.curve = curve;
  }
  warmth.connect(master);
  master.connect(clip);
  clip.connect(ctx.destination);

  // Shared noise buffer (2 s)
  const noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  {
    const d = noiseBuf.getChannelData(0);
    let seed = 12345;
    for (let i = 0; i < d.length; i++) {
      seed = (seed * 16807) % 2147483647;
      d[i] = seed / 1073741823.5 - 1;
    }
  }

  const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

  // Progression (8 bars): Fmaj7, Em7, Dm7, Cmaj7, Bbmaj7, Am7, Gm7, C9. keys = electric-piano voicing, bass = root.
  const PROG = [
    { keys: [57, 60, 64, 67], bass: 41 }, // Fmaj7
    { keys: [55, 59, 62, 64], bass: 40 }, // Em7
    { keys: [53, 57, 60, 64], bass: 38 }, // Dm7
    { keys: [52, 55, 59, 62], bass: 36 }, // Cmaj7
    { keys: [53, 57, 60, 62], bass: 34 }, // Bbmaj7
    { keys: [52, 55, 57, 60], bass: 33 }, // Am7
    { keys: [53, 58, 62, 65], bass: 31 }, // Gm7
    { keys: [52, 58, 62, 64], bass: 36 }, // C9
  ];

  function epiano(t: number, midi: number, dur: number, vel: number) {
    const f = mtof(midi);
    const g = ctx.createGain();
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(2400, t);
    lp.frequency.exponentialRampToValueAtTime(900, t + dur);
    g.connect(lp);
    lp.connect(warmth);
    const o1 = ctx.createOscillator();
    o1.type = "triangle";
    o1.frequency.value = f;
    const o2 = ctx.createOscillator();
    o2.type = "sine";
    o2.frequency.value = f;
    o2.detune.value = 7; // gentle chorus-like beating
    const o3 = ctx.createOscillator(); // soft tine overtone
    o3.type = "sine";
    o3.frequency.value = f * 2;
    const g3 = ctx.createGain();
    g3.gain.value = 0.12;
    o1.connect(g);
    o2.connect(g);
    o3.connect(g3);
    g3.connect(g);
    const peak = 0.16 * vel;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.015);
    g.gain.exponentialRampToValueAtTime(peak * 0.55, t + 0.6);
    g.gain.setValueAtTime(peak * 0.55, t + dur);
    g.gain.exponentialRampToValueAtTime(0.0005, t + dur + 0.5);
    const end = t + dur + 0.55;
    o1.start(t); o2.start(t); o3.start(t);
    o1.stop(end); o2.stop(end); o3.stop(end);
  }

  function bass(t: number, midi: number, dur: number, vel: number) {
    const f = mtof(midi);
    const g = ctx.createGain();
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 500;
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.value = f;
    const o2 = ctx.createOscillator();
    o2.type = "triangle";
    o2.frequency.value = f;
    const g2 = ctx.createGain();
    g2.gain.value = 0.25;
    o.connect(g);
    o2.connect(g2);
    g2.connect(g);
    g.connect(lp);
    lp.connect(warmth);
    const peak = 0.42 * vel;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.02);
    g.gain.setValueAtTime(peak, t + dur * 0.8);
    g.gain.exponentialRampToValueAtTime(0.0005, t + dur + 0.08);
    o.start(t); o2.start(t);
    o.stop(t + dur + 0.1); o2.stop(t + dur + 0.1);
  }

  function kick(t: number, vel: number) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(120, t);
    o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.75 * vel, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0005, t + 0.32);
    o.connect(g);
    g.connect(warmth);
    o.start(t);
    o.stop(t + 0.35);
  }

  function snare(t: number, vel: number) {
    const n = ctx.createBufferSource();
    n.buffer = noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 1800;
    bp.Q.value = 0.7;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.28 * vel, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0005, t + 0.16);
    n.connect(bp);
    bp.connect(g);
    g.connect(warmth);
    n.start(t);
    n.stop(t + 0.2);
    // soft body tone
    const o = ctx.createOscillator();
    const og = ctx.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(190, t);
    o.frequency.exponentialRampToValueAtTime(150, t + 0.08);
    og.gain.setValueAtTime(0.12 * vel, t);
    og.gain.exponentialRampToValueAtTime(0.0005, t + 0.1);
    o.connect(og);
    og.connect(warmth);
    o.start(t);
    o.stop(t + 0.12);
  }

  function hat(t: number, vel: number, open: boolean) {
    const n = ctx.createBufferSource();
    n.buffer = noiseBuf;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 7000;
    const g = ctx.createGain();
    const dur = open ? 0.18 : 0.045;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.07 * vel, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0004, t + dur);
    n.connect(hp);
    hp.connect(g);
    g.connect(warmth);
    n.start(t);
    n.stop(t + dur + 0.02);
  }

  // Vinyl crackle + tape hiss, continuous while playing
  let crackleNodes: AudioScheduledSourceNode[] | null = null;
  function startCrackle(t: number) {
    if (crackleNodes) return;
    const hiss = ctx.createBufferSource();
    hiss.buffer = noiseBuf;
    hiss.loop = true;
    const hissLp = ctx.createBiquadFilter();
    hissLp.type = "lowpass";
    hissLp.frequency.value = 3500;
    const hissHp = ctx.createBiquadFilter();
    hissHp.type = "highpass";
    hissHp.frequency.value = 800;
    const hissG = ctx.createGain();
    hissG.gain.value = 0.012;
    hiss.connect(hissHp);
    hissHp.connect(hissLp);
    hissLp.connect(hissG);
    hissG.connect(warmth);
    hiss.start(t);

    // crackle: looping noise shaped into sparse pops via a waveshaper
    const cr = ctx.createBufferSource();
    cr.buffer = noiseBuf;
    cr.loop = true;
    cr.playbackRate.value = 0.73;
    const shaper = ctx.createWaveShaper();
    {
      const n = 2048;
      const curve = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const x = (i / (n - 1)) * 2 - 1;
        const a = Math.abs(x);
        curve[i] = a > 0.93 ? Math.sign(x) * Math.pow((a - 0.93) / 0.07, 2) : 0;
      }
      shaper.curve = curve;
    }
    const crBp = ctx.createBiquadFilter();
    crBp.type = "bandpass";
    crBp.frequency.value = 2600;
    crBp.Q.value = 0.8;
    const crG = ctx.createGain();
    crG.gain.value = 0.35;
    cr.connect(shaper);
    shaper.connect(crBp);
    crBp.connect(crG);
    crG.connect(warmth);
    cr.start(t);
    crackleNodes = [hiss, cr];
  }
  function stopCrackle(t: number) {
    if (!crackleNodes) return;
    for (const n of crackleNodes) {
      try { n.stop(t); } catch (e) {}
    }
    crackleNodes = null;
  }

  // Deterministic small variations per loop pass
  function rnd(seed: number) {
    const x = Math.sin(seed * 12.9898) * 43758.5453;
    return x - Math.floor(x);
  }

  function scheduleBar(barIndex: number, t0: number) {
    const loop = Math.floor(barIndex / LOOP_BARS);
    const bar = barIndex % LOOP_BARS;
    const chord = PROG[bar];
    const S16 = BEAT / 4;
    const sw = (sixteenth: number) => t0 + sixteenth * S16 + (sixteenth % 2 === 1 ? SWING * S16 : 0);

    // Keys: chord on beat 1; a soft re-hit / second voicing later in some bars for variety
    const roll = 0.018;
    chord.keys.forEach((m, i) => epiano(t0 + i * roll, m, BAR * 0.9, 0.9));
    if (bar % 2 === 1 || (loop % 2 === 1 && bar % 4 === 2)) {
      const at = sw(10);
      chord.keys.forEach((m, i) => epiano(at + i * roll, m + (bar === 7 ? 12 : 0), BEAT * 1.2, 0.55));
    }
    // occasional high color note in later loops
    if (loop % 2 === 1 && (bar === 3 || bar === 7)) {
      epiano(sw(14), chord.keys[3] + 12, BEAT * 0.8, 0.35);
    }

    // Bass: root on 1, fifth or octave on the "and" of 3 in some bars
    bass(t0, chord.bass, BEAT * 2.2, 1);
    if (bar % 2 === 0) bass(sw(10), chord.bass + 7, BEAT * 1.3, 0.7);
    else bass(t0 + BEAT * 2, chord.bass, BEAT * 1.6, 0.8);

    // Drums: lazy hip-hop
    kick(t0, 1);
    kick(sw(10) - SWING * S16 + (bar % 2 === 1 ? BEAT * 0.0 : 0), 0.8); // beat 2.5 area
    if (loop % 2 === 1 && bar === 6) kick(sw(14), 0.55);
    snare(t0 + BEAT * 1, 0.9);
    snare(t0 + BEAT * 3, 0.95);
    if (bar === 7) snare(sw(15), 0.35); // little fill at the end of the loop
    for (let s = 0; s < 16; s += 2) {
      const accent = s % 4 === 0 ? 1 : 0.7;
      hat(sw(s), accent * (0.85 + 0.15 * rnd(barIndex * 16 + s)), false);
    }
    if (bar % 4 === 3) hat(sw(7), 0.6, true);
  }

  // Look-ahead scheduler
  let nextBar = 0;
  let nextBarTime = 0;
  let timer: ReturnType<typeof setInterval> | null = null;
  let playing = false;

  function tick() {
    while (nextBarTime < ctx.currentTime + 0.3) {
      scheduleBar(nextBar, nextBarTime);
      nextBar += 1;
      nextBarTime += BAR;
    }
  }

  return {
    start() {
      if (playing) return;
      playing = true;
      const now = ctx.currentTime;
      startCrackle(now);
      if (nextBarTime < now + 0.05) nextBarTime = now + 0.08;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(MASTER, now + 1.5);
      tick();
      timer = setInterval(tick, 50);
    },
    stop() {
      if (!playing) return;
      playing = false;
      if (timer) clearInterval(timer);
      timer = null;
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(0, now + 0.8);
      stopCrackle(now + 0.85);
    },
    isPlaying() { return playing; },
    // For offline rendering: schedule a fixed number of bars from t=0 and fade at the end.
    renderBars(bars: number, fadeIn: number, fadeOutAt: number, total: number) {
      startCrackle(0);
      for (let b = 0; b < bars; b++) scheduleBar(b, b * BAR);
      master.gain.setValueAtTime(0, 0);
      master.gain.linearRampToValueAtTime(MASTER, fadeIn);
      master.gain.setValueAtTime(MASTER, fadeOutAt);
      master.gain.linearRampToValueAtTime(0, total);
    },
    barSeconds: BAR,
  };
}

type LofiEngine = ReturnType<typeof createLofiEngine>;
function neutralPortrait(id: string): string {
  if (id === "wren") return PORTRAIT_WREN_NEUTRAL;
  if (id === "marlowe") return PORTRAIT_MARLOWE_NEUTRAL;
  return PORTRAIT_SAOIRSE_NEUTRAL;
}


function getInitial(): { progress: Progress; darkMode: boolean; musicOn: boolean } {
  const empty: Progress = { unlocked: {}, numbers: {}, achievements: {}, facts: {}, locations: {}, records: {} };
  const saved = loadPersisted();
  const darkFallback = systemPrefersDark();
  if (!saved) return { progress: empty, darkMode: darkFallback, musicOn: true };
  let progress = empty;
  try {
    const decoded = decodeSave(encodeSave(saved.progress as Progress));
    if (decoded.ok) progress = decoded.data;
  } catch {
    progress = empty;
  }
  return {
    progress,
    darkMode: typeof saved.darkMode === "boolean" ? saved.darkMode : darkFallback,
    musicOn: saved.musicOn !== false,
  };
}

export default function CafeDate() {


  const [charId, setCharId] = useState<string | null>(null);
  const [beatIndex, setBeatIndex] = useState(0);
  const [affection, setAffection] = useState(0);
  const [reply, setReply] = useState<string | null>(null);
  const [lastDelta, setLastDelta] = useState<number | null>(null);
  const [replyExpr, setReplyExpr] = useState<Expr | null>(null);
  const [finished, setFinished] = useState(false);
  const [drinkBase, setDrinkBase] = useState<string | null>(null);
  const [drinkExtra, setDrinkExtra] = useState<string | null>(null);
  const [runSeed, setRunSeed] = useState<number>(() => newRunSeed());
  const [onTitle, setOnTitle] = useState(true);
  const [storyOpen, setStoryOpen] = useState(false);
  // Chapter 2 unlocks per character. Progress is kept in localStorage and can also travel as a save code.
  const bootRef = useRef<ReturnType<typeof getInitial> | null>(null);
  if (bootRef.current === null) bootRef.current = getInitial();
  const boot = bootRef.current;
  const [chapter2Unlocked, setChapter2Unlocked] = useState<Record<string, boolean>>(boot.progress.unlocked);
  const [chapterView, setChapterView] = useState<string | null>(null);
  // Phone numbers received per character.
  const [numberReceived, setNumberReceived] = useState<Record<string, boolean>>(boot.progress.numbers);
  // Light / dark mode. The first visit follows the phone; the toggle is remembered.
  const [darkMode, setDarkMode] = useState(boot.darkMode);
  const [settingsOpen, setSettingsOpen] = useState(false);
  // Achievements screen, unlocked achievements (by id) and the unlock toast, all for this play session only.
  const [achievementsOpen, setAchievementsOpen] = useState(false);
  // Gallery screen and the picture opened full screen ({ id, kind }), for this play session only.
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [galleryView, setGalleryView] = useState<{ id: string; kind: "cafe" | "selfie" | "date" } | null>(null);
  const [unlockedAchievements, setUnlockedAchievements] = useState<Record<string, boolean>>(boot.progress.achievements);
  const [achievementToast, setAchievementToast] = useState<string[] | null>(null);
  // Chapter 2 (texting) runs and chosen second-date locations, per character, for this play session only.
  const [ch2Runs, setCh2Runs] = useState<Record<string, Ch2Run>>({});
  const [ch2Locations, setCh2Locations] = useState<Record<string, string>>(boot.progress.locations);
  const ch2ThreadRef = useRef<HTMLDivElement | null>(null);
  // Background music: on by default, session-only. The audio engine lives in refs so it keeps playing across screens.
  const [musicOn, setMusicOn] = useState(boot.musicOn);
  const musicOnRef = useRef(boot.musicOn);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const lofiRef = useRef<LofiEngine | null>(null);
  const musicStopTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Per-character chapter list opened from the "Chapters" button on the select screen.
  const [chaptersFor, setChaptersFor] = useState<string | null>(null);
  // Settings: in-game confirmation for "Reset progress".
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  // Chapter 1: each moment first shows its narration, then her line and the choices after "Continue".
  const [narrationDone, setNarrationDone] = useState(false);
  // Codex + save code state
  const [facts, setFacts] = useState<Record<string, boolean>>(boot.progress.facts);
  const [records, setRecords] = useState<Record<string, CharRecords>>(boot.progress.records);
  const [ch1Picks, setCh1Picks] = useState<number[]>([]);
  const [ch1Drink, setCh1Drink] = useState("");
  const [codexFor, setCodexFor] = useState<string | null>(null);
  const [codexTab, setCodexTab] = useState<"bio" | "brief">("bio");
  const [saveScreenOpen, setSaveScreenOpen] = useState(false);
  const [loadText, setLoadText] = useState("");
  const [loadMsg, setLoadMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [copyNote, setCopyNote] = useState<string | null>(null);
  // Typewriter + broken hearts (Chapter 1 run)
  const [typedState, setTypedState] = useState<{ stage: string; done: number }>({ stage: "", done: 0 });
  const [skipTok, setSkipTok] = useState(0);
  const [inputLock, setInputLock] = useState(false);
  const lockTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [broken, setBroken] = useState(0);
  const [lastBroken, setLastBroken] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  // Chapter 3 (the second date) run, for this play session only.
  const [ch3For, setCh3For] = useState<string | null>(null);
  const [ch3Run, setCh3Run] = useState<Ch3Run | null>(null);

  const startMusic = () => {
    try {
      const w = window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext };
      const Ctx = w.AudioContext ?? w.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtxRef.current) audioCtxRef.current = new Ctx();
      const ctx = audioCtxRef.current;
      if (musicStopTimer.current) {
        clearTimeout(musicStopTimer.current);
        musicStopTimer.current = null;
      }
      if (ctx.state === "suspended") void ctx.resume();
      if (!lofiRef.current) lofiRef.current = createLofiEngine(ctx);
      lofiRef.current.start();
    } catch (e) {
      // Audio unavailable (for example blocked by the sandbox): the game still works without music.
    }
  };

  const stopMusic = () => {
    const eng = lofiRef.current;
    const ctx = audioCtxRef.current;
    if (eng) eng.stop();
    if (musicStopTimer.current) clearTimeout(musicStopTimer.current);
    musicStopTimer.current = setTimeout(() => {
      if (!musicOnRef.current && ctx && ctx.state === "running") void ctx.suspend();
    }, 1000);
  };

  // iOS and browsers need a user gesture before audio can start: the first tap anywhere starts the music if it's enabled.
  useEffect(() => {
    const onGesture = () => {
      if (musicOnRef.current) startMusic();
    };
    window.addEventListener("pointerdown", onGesture, true);
    window.addEventListener("touchend", onGesture, true);
    window.addEventListener("keydown", onGesture, true);
    return () => {
      window.removeEventListener("pointerdown", onGesture, true);
      window.removeEventListener("touchend", onGesture, true);
      window.removeEventListener("keydown", onGesture, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    savePersisted({
      v: 1,
      darkMode,
      musicOn,
      progress: {
        unlocked: chapter2Unlocked,
        numbers: numberReceived,
        achievements: unlockedAchievements,
        facts,
        locations: ch2Locations,
        records,
      },
    });
  }, [darkMode, musicOn, chapter2Unlocked, numberReceived, unlockedAchievements, facts, ch2Locations, records]);

  const setMusic = (on: boolean) => {
    musicOnRef.current = on;
    setMusicOn(on);
    if (on) startMusic();
    else stopMusic();
  };

  const character = CHARACTERS.find((c) => c.id === charId) ?? null;
  const palette = character ? character.palette : CAFE;
  const ui = darkMode ? DARK_UI : LIGHT_UI;
  const darkAccent = character ? DARK_ACCENTS[character.id] : undefined;
  const accent = darkMode && darkAccent ? darkAccent.accent : palette.accent;
  const tint = darkMode && darkAccent ? darkAccent.tint : palette.tint;

  const startDate = (id: string) => {
    setCh3For(null);
    setCh3Run(null);
    setChaptersFor(null);
    setCodexFor(null);
    setCh1Picks([]);
    setCh1Drink("");
    setCharId(id);
    setNarrationDone(false);
    setBeatIndex(0);
    setAffection(0); // every date starts at 0 hearts
    setReply(null);
    setLastDelta(null);
    setReplyExpr(null);
    setFinished(false);
    setDrinkBase(null);
    setDrinkExtra(null);
    setRunSeed(newRunSeed());
    setBroken(0);
    setLastBroken(false);
    setGameOver(false);
  };

  const backToMenu = () => {
    setCh3For(null);
    setCh3Run(null);
    setChaptersFor(null);
    setCodexFor(null);
    setCharId(null);
    setReply(null);
    setLastDelta(null);
    setFinished(false);
    setGameOver(false);
  };

  // Settings > Reset progress: clears chapter progress and the story season, but keeps light/dark and music.
  const resetProgress = () => {
    clearStoryFile();
    setChapter2Unlocked({});
    setNumberReceived({});
    setUnlockedAchievements({});
    setAchievementToast(null);
    setCh2Runs({});
    setCh2Locations({});
    setFacts({});
    setRecords({});
    setCh1Picks([]);
    setCh1Drink("");
    setCodexFor(null);
    setSaveScreenOpen(false);
    setChapterView(null);
    setChaptersFor(null);
    setCh3For(null);
    setCh3Run(null);
    setCharId(null);
    setBeatIndex(0);
    setAffection(0);
    setReply(null);
    setLastDelta(null);
    setReplyExpr(null);
    setFinished(false);
    setDrinkBase(null);
    setDrinkExtra(null);
    setRunSeed(newRunSeed());
    setNarrationDone(false);
    setBroken(0);
    setLastBroken(false);
    setGameOver(false);
    setAchievementsOpen(false);
    setGalleryOpen(false);
    setGalleryView(null);
    setResetConfirmOpen(false);
    setSettingsOpen(false);
    setOnTitle(true);
  };

  const progress: Progress = {
    unlocked: chapter2Unlocked,
    numbers: numberReceived,
    achievements: unlockedAchievements,
    facts,
    locations: ch2Locations,
    records,
  };
  const saveCode = encodeSave(progress);

  useEffect(() => {
    if (!copyNote) return;
    const t = setTimeout(() => setCopyNote(null), 3500);
    return () => clearTimeout(t);
  }, [copyNote]);

  const selectSaveField = () => {
    const el = document.getElementById("save-code-field");
    if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
      el.focus();
      el.select();
      el.setSelectionRange(0, el.value.length);
    }
  };

  const copySave = () => {
    const fallback = () => {
      selectSaveField();
      let ok = false;
      try {
        ok = document.execCommand("copy");
      } catch {
        ok = false;
      }
      setCopyNote(ok ? "Copied!" : "Code selected. Use your device's copy command.");
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(saveCode).then(() => setCopyNote("Copied!"), fallback);
    } else {
      fallback();
    }
  };

  // Codex: a bio fact unlocks once the player has answered the moment it is revealed in.
  const unlockFacts = (id: string, chapter: 1 | 2 | 3, at: number) => {
    const ids = (BIO_FACTS[id] ?? []).filter((f) => f.chapter === chapter && f.at === at).map((f) => f.id);
    if (ids.length === 0) return;
    setFacts((prev) => {
      const next = { ...prev };
      for (const f of ids) next[f] = true;
      return next;
    });
  };

  // Opens Chapter 2 for a character: resumes a run in progress, or starts a fresh one (also when replaying a finished chapter).
  const openChapter2For = (id: string) => {
    setChapterView(id);
    setCh2Runs((prev) => {
      const existing = prev[id];
      if (existing && !existing.endingShown) return prev;
      const sc = CH2_SCRIPTS[id];
      return { ...prev, [id]: { ...newCh2Run(), queue: sc ? ch2Incoming(sc.exchanges[0]) : [] } };
    });
  };

  // Opens Chapter 3 (the second date) for a character, always as a fresh run.
  const startCh3 = (id: string) => {
    setChaptersFor(null);
    setCodexFor(null);
    setChapterView(null);
    setCharId(null);
    setFinished(false);
    setGameOver(false);
    setCh3For(id);
    setCh3Run(newCh3Run());
  };

  // Loading a save code replaces all progress and drops whatever was on screen.
  const applySave = (p: Progress) => {
    setChapter2Unlocked(p.unlocked);
    setNumberReceived(p.numbers);
    setUnlockedAchievements(p.achievements);
    setFacts(p.facts);
    setCh2Locations(p.locations);
    setRecords(p.records);
    setAchievementToast(null);
    setCh2Runs({});
    setChapterView(null);
    setChaptersFor(null);
    setCh3For(null);
    setCh3Run(null);
    setCodexFor(null);
    setCharId(null);
    setBeatIndex(0);
    setAffection(0);
    setReply(null);
    setLastDelta(null);
    setReplyExpr(null);
    setFinished(false);
    setDrinkBase(null);
    setDrinkExtra(null);
    setNarrationDone(false);
    setBroken(0);
    setLastBroken(false);
    setGameOver(false);
  };

  const loadSave = () => {
    const res = decodeSave(loadText);
    if ("error" in res) {
      setLoadMsg({ ok: false, text: res.error });
      return;
    }
    applySave(res.data);
    setLoadText("");
    setLoadMsg({ ok: true, text: "Save loaded. Your progress is back." });
  };

  // Typewriter plumbing: one line (or a short chain of lines) is typed at a time. `typedState` remembers how many lines of
  // the current stage are finished; a tap while typing bumps `skipTok`, which finishes the line instantly.
  const typedCount = (stage: string): number => (typedState.stage === stage ? typedState.done : 0);
  const markTyped = (stage: string, k: number) => setTypedState({ stage, done: k + 1 });
  const typedSeg = (stage: string, k: number, text: string): ReactNode => {
    const done = typedCount(stage);
    if (done > k) return text;
    if (done < k) return <span style={{ visibility: "hidden" }}>{text}</span>;
    return (
      <span key={`${stage}|${k}`}>
        <Typewriter text={text} skip={skipTok} onDone={() => markTyped(stage, k)} />
      </span>
    );
  };
  const skipNow = (typing: boolean, stage?: string) => {
    if (!typing) return;
    setSkipTok((t) => t + 1);
    // One tap finishes every remaining line of the current stage, not just the one being typed.
    if (stage) setTypedState({ stage, done: 99 });
    // Ignore buttons for a moment, so the tap that finishes a line can't also press the button that pops in.
    setInputLock(true);
    if (lockTimer.current) clearTimeout(lockTimer.current);
    lockTimer.current = setTimeout(() => setInputLock(false), 350);
  };
  useEffect(() => {
    return () => {
      if (lockTimer.current) clearTimeout(lockTimer.current);
    };
  }, []);
  const lockStyle: CSSProperties = inputLock ? { pointerEvents: "none" } : {};

  const page: CSSProperties = {
    width: "100%",
    maxWidth: 560,
    margin: "0 auto",
    boxSizing: "border-box",
    padding: "calc(16px + env(safe-area-inset-top)) calc(12px + env(safe-area-inset-right)) calc(28px + env(safe-area-inset-bottom)) calc(12px + env(safe-area-inset-left))",
    fontFamily: theme.font.family,
    color: ui.text,
    background: ui.pageBg,
    display: "flex",
    flexDirection: "column",
    gap: 14,
  };

  const card: CSSProperties = {
    border: `1px solid ${ui.panelBorder}`,
    borderRadius: theme.radius.xl,
    background: ui.panelBg,
    padding: 16,
    display: "flex",
    flexDirection: "column",
    gap: 12,
  };

  const choiceButton = (selected: boolean): CSSProperties => ({
    display: "block",
    width: "100%",
    textAlign: "left",
    minHeight: 48,
    padding: "12px 14px",
    borderRadius: theme.radius.lg,
    border: `1.5px solid ${selected ? accent : ui.choiceBorder}`,
    background: selected ? tint : ui.choiceBg,
    color: ui.text,
    fontFamily: "inherit",
    fontSize: theme.font.body1.fontSize,
    lineHeight: theme.font.body1.lineHeight,
    cursor: "pointer",
    boxSizing: "border-box",
  });

  const primaryButton: CSSProperties = {
    minHeight: 48,
    padding: "12px 18px",
    borderRadius: theme.radius.full,
    border: "none",
    background: ui.primaryBg,
    color: ui.primaryText,
    fontFamily: "inherit",
    fontSize: theme.font.body1.fontSize,
    fontWeight: theme.weight.medium,
    cursor: "pointer",
    flex: "1 1 160px",
  };

  const quietButton: CSSProperties = {
    ...primaryButton,
    background: ui.quietBg,
    color: ui.text,
    border: `1px solid ${ui.panelBorder}`,
  };

  const small: CSSProperties = {
    fontSize: theme.font.subtext.fontSize,
    lineHeight: theme.font.subtext.lineHeight,
    color: ui.textMuted,
  };

  const label: CSSProperties = {
    fontSize: theme.font.label.fontSize,
    lineHeight: theme.font.label.lineHeight,
    letterSpacing: "0.06em",
    textTransform: "uppercase",
    color: ui.label,
    fontWeight: theme.weight.medium,
  };

  const fullScreen: CSSProperties = {
    position: "relative",
    width: "100%",
    minHeight: "100dvh",
    boxSizing: "border-box",
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    fontFamily: theme.font.family,
    backgroundColor: "#3A2418",
    backgroundImage: `url("${BG_INTERIOR_FULL}")`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
  };

  const cafeBackdrop = (overlay: string) => (
    <>
      <div aria-hidden="true" style={{ position: "absolute", inset: 0, background: overlay, pointerEvents: "none" }} />
    </>
  );

  // Chapter 2 texting: reveal her messages one at a time with a short typing pause,
  // then move on to the next exchange once its replies have arrived.
  const ch2ActiveId = chapterView;
  const ch2ActiveRun = ch2ActiveId ? ch2Runs[ch2ActiveId] : undefined;
  useEffect(() => {
    if (!ch2ActiveId || !ch2ActiveRun || ch2ActiveRun.endingShown) return;
    const script = CH2_SCRIPTS[ch2ActiveId];
    if (!script) return;
    const run = ch2ActiveRun;
    const ex = script.exchanges[run.exIndex];
    const update = (fn: (r: Ch2Run) => Ch2Run) =>
      setCh2Runs((prev) => {
        const cur = prev[ch2ActiveId];
        return cur ? { ...prev, [ch2ActiveId]: fn(cur) } : prev;
      });

    const cName = CHARACTERS.find((c) => c.id === ch2ActiveId)?.name ?? "She";
    // Her next text appears after a short "typing..." pause, then types out; the next one waits until it has finished.
    const appendNext = (r: Ch2Run): Ch2Run => {
      if (r.queue.length === 0 || r.busy) return r;
      const [next, ...rest] = r.queue;
      const isSelfie = next === SELFIE_MARK;
      const m: Ch2Msg = isSelfie ? { from: "her", selfie: true } : { from: "her", text: next };
      return { ...r, queue: rest, log: [...r.log, m], busy: !isSelfie };
    };

    if (run.phase === "reveal") {
      if (run.busy) return;
      if (run.queue.length > 0) {
        const t = setTimeout(() => update(appendNext), run.log.length === 0 ? 900 : 750);
        return () => clearTimeout(t);
      }
      if (run.ghost) {
        const t = setTimeout(() => {
          setRecords((prev) => ({ ...prev, [ch2ActiveId]: { ...prev[ch2ActiveId], c2: { picks: run.picks, half: run.half, over: true, ghost: true } } }));
          update((r) => ({ ...r, log: [...r.log, { from: "system", text: `${cName} stopped replying` }], phase: "ghosting" }));
        }, 1300);
        return () => clearTimeout(t);
      }
      if (run.exIndex >= script.exchanges.length) {
        const t = setTimeout(() => update((r) => ({ ...r, phase: "done" })), 600);
        return () => clearTimeout(t);
      }
      update((r) => ({ ...r, phase: "choice" }));
      return;
    }

    if (run.phase === "choice" && run.noticePending && !run.noticed) {
      // She noticed the heart: a few quick texts, once per run, then the thread goes back to the player's reply.
      const t = setTimeout(
        () =>
          update((r) =>
            r.phase === "choice" && r.noticePending && !r.noticed
              ? { ...r, noticePending: false, noticed: true, phase: "reveal", queue: [...(CH2_NOTICE[ch2ActiveId] ?? [])] }
              : r,
          ),
        900,
      );
      return () => clearTimeout(t);
    }

    if (run.phase === "after") {
      if (run.busy) return;
      if (run.queue.length > 0) {
        const t = setTimeout(() => update(appendNext), 750);
        return () => clearTimeout(t);
      }
      const t = setTimeout(() => {
        if (run.broken >= MAX_BROKEN) {
          // Third broken heart: she blocks you. Nothing is unlocked; the run is recorded as ended early.
          setRecords((prev) => ({ ...prev, [ch2ActiveId]: { ...prev[ch2ActiveId], c2: { picks: run.picks, half: run.half, over: true } } }));
          update((r) => ({ ...r, log: [...r.log, { from: "system", text: `${cName} blocked you` }], phase: "blocked" }));
          return;
        }
        update((r) => {
          const nextIndex = r.exIndex + 1;
          const nextEx = script.exchanges[nextIndex];
          // The exchange just before the location list is where she asks about a second date. Below 4 hearts she ghosts instead.
          const askIndex = script.exchanges.findIndex((x) => x.locations) - 1;
          if (nextIndex === askIndex && r.half < GHOST_HALF && GHOSTED[ch2ActiveId]) {
            return { ...r, exIndex: nextIndex, phase: "reveal", queue: [...GHOSTED[ch2ActiveId].taper], ghost: true };
          }
          return { ...r, exIndex: nextIndex, phase: "reveal", queue: nextEx ? ch2Incoming(nextEx) : [] };
        });
      }, run.broken >= MAX_BROKEN ? 900 : 500);
      return () => clearTimeout(t);
    }

    if (run.phase === "blocked") {
      const t = setTimeout(() => update((r) => ({ ...r, phase: "over" })), 2600);
      return () => clearTimeout(t);
    }

    if (run.phase === "ghosting") {
      const t = setTimeout(() => update((r) => ({ ...r, phase: "ghost" })), 2600);
      return () => clearTimeout(t);
    }
  }, [ch2ActiveId, ch2ActiveRun]);

  const ch2LogLength = ch2ActiveRun ? ch2ActiveRun.log.length : 0;
  const ch2PhaseNow = ch2ActiveRun ? ch2ActiveRun.phase : "";
  useEffect(() => {
    const el = ch2ThreadRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [ch2LogLength, ch2PhaseNow, ch2ActiveId]);

  // Unlock every achievement for a character and chapter that isn't unlocked yet, and queue the toast.
  const unlockAchievements = (characterId: string, chapter: AchievementChapter | AchievementChapter[]) => {
    const checks = Array.isArray(chapter) ? chapter : [chapter];
    const fresh = ACHIEVEMENTS.filter(
      (a) => a.character === characterId && checks.includes(a.check) && !unlockedAchievements[a.id],
    );
    if (fresh.length === 0) return;
    setUnlockedAchievements((prev) => {
      const next = { ...prev };
      for (const a of fresh) next[a.id] = true;
      return next;
    });
    setAchievementToast(fresh.map((a) => a.title));
  };

  // Reaching a game-over screen (Chapter 1 or the Chapter 2 block) unlocks that character's Broken Heart.
  useEffect(() => {
    if (gameOver && charId) unlockAchievements(charId, "broken");
  }, [gameOver]);
  useEffect(() => {
    if (ch2PhaseNow === "over" && ch2ActiveId) unlockAchievements(ch2ActiveId, "broken");
  }, [ch2PhaseNow, ch2ActiveId]);
  const ch3StageNow = ch3Run ? ch3Run.stage : "";
  useEffect(() => {
    if (ch3StageNow === "over" && ch3For) unlockAchievements(ch3For, "broken");
  }, [ch3StageNow, ch3For]);

  // The chapter-end toast waits until the ending text has finished typing, then stays for 5 seconds.
  const endTypingNow =
    (finished && !gameOver && !!character && typedCount(`${runSeed}|${character.id}|end`) < 2) ||
    (!!ch3Run && ch3Run.stage === "end" && typedCount(`${ch3Run.seed}|c3|end`) < 2);
  useEffect(() => {
    if (!achievementToast || endTypingNow) return;
    const t = setTimeout(() => setAchievementToast(null), 5000);
    return () => clearTimeout(t);
  }, [achievementToast, endTypingNow]);

  const achievementToastNode =
    achievementToast && achievementToast.length > 0 && !endTypingNow ? (
      <div
        role="status"
        aria-live="polite"
        style={{
          position: "fixed",
          bottom: "calc(18px + env(safe-area-inset-bottom))",
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 40,
          width: "calc(100% - 24px)",
          maxWidth: 380,
          boxSizing: "border-box",
        }}
      >
        <button
          type="button"
          onClick={() => setAchievementToast(null)}
          aria-label="Dismiss achievement notification"
          style={{
            width: "100%",
            boxSizing: "border-box",
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "10px 14px",
            borderRadius: theme.radius.xl,
            border: `1.5px solid ${darkMode ? "#E0A868" : "#C98A4B"}`,
            background: darkMode ? "#3A2719" : "#FFF8EC",
            color: ui.text,
            boxShadow: "0 8px 22px rgba(20, 10, 5, 0.35)",
            fontFamily: "inherit",
            textAlign: "left",
            cursor: "pointer",
          }}
        >
          <span
            aria-hidden="true"
            style={{
              flex: "0 0 auto",
              width: 36,
              height: 36,
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: darkMode ? "#E0A868" : "#C98A4B",
            }}
          >
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <path
                d="M12 2.8l2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.7l-5.4 2.9 1.1-6.1L3.2 9.2l6.1-.8z"
                fill={darkMode ? "#2A1A10" : "#FFF8EC"}
              />
            </svg>
          </span>
          <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
            <span style={{ ...label, fontSize: 11 }}>
              {achievementToast.length > 1 ? "Achievements unlocked" : "Achievement unlocked"}
            </span>
            {achievementToast.map((t) => (
              <span key={t} style={{ fontWeight: theme.weight.semibold, fontSize: theme.font.body1.fontSize }}>
                {t}
              </span>
            ))}
          </span>
        </button>
      </div>
    ) : null;

  const saveFieldColors = {
    text: ui.glassText,
    muted: ui.glassMuted,
    fieldBg: darkMode ? "rgba(20, 12, 8, 0.55)" : "rgba(255, 255, 255, 0.72)",
    border: ui.glassBorder,
    btnBg: ui.caramelBg,
    btnText: ui.caramelText,
  };

  // One field + Copy button, used on the Save Code screen and on each chapter's end screen.
  const saveCodeBox = (
    caption: string,
    c: { text: string; muted: string; fieldBg: string; border: string; btnBg: string; btnText: string },
  ): ReactNode => (
    <div style={{ width: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 6 }}>
      <div
        style={{
          fontSize: theme.font.subtext.fontSize,
          lineHeight: theme.font.subtext.lineHeight,
          color: c.muted,
          fontWeight: theme.weight.medium,
          textAlign: "left",
        }}
      >
        {caption}
      </div>
      <div style={{ display: "flex", gap: 8, alignItems: "stretch" }}>
        <input
          id="save-code-field"
          type="text"
          readOnly
          value={saveCode}
          aria-label={caption}
          onFocus={selectSaveField}
          onClick={selectSaveField}
          style={{
            flex: "1 1 0",
            minWidth: 0,
            boxSizing: "border-box",
            minHeight: 44,
            padding: "8px 12px",
            borderRadius: theme.radius.lg,
            border: `1px solid ${c.border}`,
            background: c.fieldBg,
            color: c.text,
            fontFamily: "ui-monospace, Menlo, Consolas, monospace",
            fontSize: 16,
          }}
        />
        <button
          type="button"
          onClick={copySave}
          style={{
            flex: "0 0 auto",
            minHeight: 44,
            minWidth: 88,
            padding: "8px 16px",
            borderRadius: theme.radius.full,
            border: "none",
            background: c.btnBg,
            color: c.btnText,
            fontFamily: "inherit",
            fontSize: theme.font.body1.fontSize,
            fontWeight: theme.weight.semibold,
            cursor: "pointer",
          }}
        >
          {copyNote === "Copied!" ? "Copied!" : "Copy"}
        </button>
      </div>
      {copyNote && copyNote !== "Copied!" ? (
        <div style={{ fontSize: theme.font.subtext.fontSize, lineHeight: theme.font.subtext.lineHeight, color: c.muted, textAlign: "left" }}>
          {copyNote}
        </div>
      ) : null}
    </div>
  );

  if (saveScreenOpen) {
    return (
      <div style={fullScreen}>
        {cafeBackdrop(ui.menuOverlay)}
        <div
          style={{
            position: "relative",
            zIndex: 1,
            width: "100%",
            maxWidth: 560,
            minHeight: "100dvh",
            boxSizing: "border-box",
            padding: "calc(16px + env(safe-area-inset-top)) calc(12px + env(safe-area-inset-right)) calc(28px + env(safe-area-inset-bottom)) calc(12px + env(safe-area-inset-left))",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 14,
          }}
        >
          <div
            style={{
              width: "100%",
              boxSizing: "border-box",
              padding: "22px 18px",
              borderRadius: theme.radius.xl,
              background: ui.glassBg,
              border: `1px solid ${ui.glassBorder}`,
              boxShadow: "0 6px 18px rgba(20, 10, 5, 0.25)",
              color: ui.glassText,
              display: "flex",
              flexDirection: "column",
              gap: 14,
            }}
          >
            <h2
              style={{
                margin: 0,
                textAlign: "center",
                fontSize: theme.font.heading2.fontSize,
                lineHeight: theme.font.heading2.lineHeight,
                fontWeight: theme.weight.semibold,
              }}
            >
              Save Code
            </h2>
            <p style={{ margin: 0, textAlign: "center", lineHeight: 1.45, color: ui.glassMuted }}>
              Your save code holds all of your progress. Copy it somewhere safe, then paste it here next time to pick up where you left off.
            </p>
            {saveCodeBox("Your save code", saveFieldColors)}
            <div style={{ height: 1, background: ui.glassBorder }} />
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <label
                htmlFor="load-code-field"
                style={{
                  fontSize: theme.font.subtext.fontSize,
                  lineHeight: theme.font.subtext.lineHeight,
                  color: ui.glassMuted,
                  fontWeight: theme.weight.medium,
                }}
              >
                Load a save code
              </label>
              <textarea
                id="load-code-field"
                value={loadText}
                rows={3}
                placeholder="Paste a save code here"
                onChange={(e: ChangeEvent<HTMLTextAreaElement>) => {
                  setLoadText(e.target.value);
                  setLoadMsg(null);
                }}
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "10px 12px",
                  borderRadius: theme.radius.lg,
                  border: `1px solid ${ui.glassBorder}`,
                  background: saveFieldColors.fieldBg,
                  color: ui.glassText,
                  fontFamily: "ui-monospace, Menlo, Consolas, monospace",
                  fontSize: 16,
                  resize: "none",
                  wordBreak: "break-all",
                }}
              />
              <button
                type="button"
                onClick={loadSave}
                style={{ ...primaryButton, flex: "0 0 auto", width: "100%", background: ui.caramelBg, color: ui.caramelText, fontWeight: theme.weight.semibold }}
              >
                Load
              </button>
              {loadMsg ? (
                <div
                  role="status"
                  style={{
                    padding: "10px 12px",
                    borderRadius: theme.radius.lg,
                    textAlign: "center",
                    lineHeight: 1.4,
                    fontSize: theme.font.subtext.fontSize,
                    fontWeight: theme.weight.medium,
                    background: loadMsg.ok
                      ? darkMode ? "rgba(120, 190, 130, 0.18)" : "rgba(60, 130, 70, 0.14)"
                      : darkMode ? "rgba(240, 138, 120, 0.18)" : "rgba(178, 58, 44, 0.12)",
                    color: loadMsg.ok
                      ? darkMode ? "#B7E4BE" : "#2F6B39"
                      : darkMode ? "#F6A596" : "#A8322A",
                  }}
                >
                  {loadMsg.text}
                </div>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => {
                setSaveScreenOpen(false);
                setLoadMsg(null);
                setLoadText("");
              }}
              style={{ ...quietButton, flex: "0 0 auto", width: "100%", background: "transparent", color: ui.glassText, border: `1.5px solid ${ui.glassText}` }}
            >
              Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (settingsOpen) {
    const segButton = (active: boolean): CSSProperties => ({
      flex: "1 1 0",
      minHeight: 48,
      borderRadius: theme.radius.full,
      border: "none",
      background: active ? ui.segActiveBg : "transparent",
      color: active ? ui.segActiveText : ui.segIdleText,
      fontFamily: "inherit",
      fontSize: theme.font.body1.fontSize,
      fontWeight: active ? theme.weight.semibold : theme.weight.medium,
      cursor: "pointer",
      boxShadow: active ? "0 2px 6px rgba(20, 10, 5, 0.25)" : "none",
    });
    return (
      <div style={fullScreen}>
        {cafeBackdrop(ui.menuOverlay)}
        <div
          style={{
            position: "relative",
            zIndex: 1,
            width: "100%",
            maxWidth: 560,
            minHeight: "100dvh",
            boxSizing: "border-box",
            padding: "calc(16px + env(safe-area-inset-top)) calc(12px + env(safe-area-inset-right)) calc(28px + env(safe-area-inset-bottom)) calc(12px + env(safe-area-inset-left))",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 14,
          }}
        >
          <div
            style={{
              width: "100%",
              boxSizing: "border-box",
              padding: "24px 18px",
              borderRadius: theme.radius.xl,
              background: ui.glassBg,
              border: `1px solid ${ui.glassBorder}`,
              boxShadow: "0 6px 18px rgba(20, 10, 5, 0.25)",
              color: ui.glassText,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
              gap: 16,
            }}
          >
            <h2
              style={{
                margin: 0,
                fontSize: theme.font.heading2.fontSize,
                lineHeight: theme.font.heading2.lineHeight,
                fontWeight: theme.weight.semibold,
              }}
            >
              Settings
            </h2>
            <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
              <div style={{ ...label, color: ui.glassLabel }}>Appearance</div>
              <div
                role="group"
                aria-label="Appearance"
                style={{
                  display: "flex",
                  width: "100%",
                  maxWidth: 300,
                  boxSizing: "border-box",
                  padding: 4,
                  gap: 4,
                  borderRadius: theme.radius.full,
                  background: ui.segTrack,
                  border: `1px solid ${ui.panelBorder}`,
                }}
              >
                <button type="button" aria-pressed={!darkMode} onClick={() => setDarkMode(false)} style={segButton(!darkMode)}>
                  Light
                </button>
                <button type="button" aria-pressed={darkMode} onClick={() => setDarkMode(true)} style={segButton(darkMode)}>
                  Dark
                </button>
              </div>
            </div>
            <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
              <div style={{ ...label, color: ui.glassLabel }}>Music</div>
              <div
                role="group"
                aria-label="Music"
                style={{
                  display: "flex",
                  width: "100%",
                  maxWidth: 300,
                  boxSizing: "border-box",
                  padding: 4,
                  gap: 4,
                  borderRadius: theme.radius.full,
                  background: ui.segTrack,
                  border: `1px solid ${ui.panelBorder}`,
                }}
              >
                <button type="button" aria-pressed={musicOn} onClick={() => setMusic(true)} style={segButton(musicOn)}>
                  On
                </button>
                <button type="button" aria-pressed={!musicOn} onClick={() => setMusic(false)} style={segButton(!musicOn)}>
                  Off
                </button>
              </div>
            </div>
            <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 8, marginTop: 4 }}>
              <div style={{ ...label, color: ui.glassLabel }}>Progress</div>
              <button
                type="button"
                onClick={() => {
                  setLoadMsg(null);
                  setLoadText("");
                  setCopyNote(null);
                  setSaveScreenOpen(true);
                }}
                style={{
                  width: "100%",
                  maxWidth: 300,
                  minHeight: 48,
                  padding: "10px 18px",
                  borderRadius: theme.radius.full,
                  border: "none",
                  background: ui.caramelBg,
                  color: ui.caramelText,
                  fontFamily: "inherit",
                  fontSize: theme.font.body1.fontSize,
                  fontWeight: theme.weight.semibold,
                  cursor: "pointer",
                  boxSizing: "border-box",
                }}
              >
                Save Code
              </button>
              <button
                type="button"
                onClick={() => setResetConfirmOpen(true)}
                style={{
                  width: "100%",
                  maxWidth: 300,
                  minHeight: 48,
                  padding: "10px 18px",
                  borderRadius: theme.radius.full,
                  border: `1.5px solid ${darkMode ? "#F08A78" : "#B23A2C"}`,
                  background: "transparent",
                  color: darkMode ? "#F6A596" : "#A8322A",
                  fontFamily: "inherit",
                  fontSize: theme.font.body1.fontSize,
                  fontWeight: theme.weight.semibold,
                  cursor: "pointer",
                  boxSizing: "border-box",
                }}
              >
                Reset progress
              </button>
            </div>
            <button
              type="button"
              onClick={() => setSettingsOpen(false)}
              style={{
                ...primaryButton,
                flex: "0 0 auto",
                width: "100%",
                maxWidth: 240,
                marginTop: 4,
              }}
            >
              Back
            </button>
          </div>
        </div>
        {resetConfirmOpen ? (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reset-progress-title"
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 40,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 20,
              boxSizing: "border-box",
              background: "rgba(20, 10, 5, 0.55)",
            }}
          >
            <div
              style={{
                width: "100%",
                maxWidth: 340,
                boxSizing: "border-box",
                padding: "24px 20px 20px",
                borderRadius: theme.radius.xl,
                background: darkMode ? "#34231A" : "#FFF9F0",
                border: `1px solid ${ui.panelBorder}`,
                boxShadow: "0 16px 40px rgba(20, 10, 5, 0.45)",
                color: ui.text,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
                gap: 12,
              }}
            >
              <h3
                id="reset-progress-title"
                style={{
                  margin: 0,
                  fontSize: theme.font.heading2.fontSize,
                  lineHeight: theme.font.heading2.lineHeight,
                  fontWeight: theme.weight.semibold,
                }}
              >
                Are you sure?
              </h3>
              <p style={{ margin: 0, ...small, color: ui.textMuted, fontSize: theme.font.body1.fontSize, lineHeight: 1.45 }}>
                This erases chapter progress and the story mode season. Light, dark, and music stay.
              </p>
              <div style={{ display: "flex", gap: 10, width: "100%", marginTop: 6 }}>
                <button
                  type="button"
                  onClick={() => setResetConfirmOpen(false)}
                  style={{ ...quietButton, flex: "1 1 0", minWidth: 0 }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={resetProgress}
                  style={{
                    ...primaryButton,
                    flex: "1 1 0",
                    minWidth: 0,
                    background: "#B8322A",
                    color: "#FFFFFF",
                  }}
                >
                  Reset
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  if (achievementsOpen) {
    const unlockedCount = ACHIEVEMENTS.filter((a) => unlockedAchievements[a.id]).length;
    return (
      <div style={fullScreen}>
        {cafeBackdrop(ui.menuOverlay)}
        <div
          style={{
            position: "relative",
            zIndex: 1,
            width: "100%",
            maxWidth: 560,
            minHeight: "100dvh",
            boxSizing: "border-box",
            padding: "calc(16px + env(safe-area-inset-top)) calc(12px + env(safe-area-inset-right)) calc(28px + env(safe-area-inset-bottom)) calc(12px + env(safe-area-inset-left))",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 14,
          }}
        >
          <div
            style={{
              width: "100%",
              boxSizing: "border-box",
              padding: "22px 16px",
              borderRadius: theme.radius.xl,
              background: ui.glassBg,
              border: `1px solid ${ui.glassBorder}`,
              boxShadow: "0 6px 18px rgba(20, 10, 5, 0.25)",
              color: ui.glassText,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 14,
            }}
          >
            <h2
              style={{
                margin: 0,
                fontSize: theme.font.heading2.fontSize,
                lineHeight: theme.font.heading2.lineHeight,
                fontWeight: theme.weight.semibold,
              }}
            >
              Achievements
            </h2>
            <div style={{ ...small, color: ui.glassMuted, fontWeight: theme.weight.medium }}>
              {`${unlockedCount} / ${ACHIEVEMENTS.length} unlocked`}
            </div>
            <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 14 }}>
              {CHARACTERS.map((c) => {
                const cDark = darkMode ? DARK_ACCENTS[c.id] : undefined;
                const cAccent = cDark ? cDark.accent : c.palette.accent;
                const cTint = cDark ? cDark.tint : c.palette.tint;
                const list = ACHIEVEMENTS.filter((a) => a.character === c.id);
                if (list.length === 0) return null;
                return (
                  <div key={c.id} style={{ width: "100%", display: "flex", flexDirection: "column", gap: 8 }}>
                    <div style={{ ...label, color: cAccent, paddingLeft: 4 }}>{c.name}</div>
                    {list.map((a) => {
                      const unlocked = !!unlockedAchievements[a.id];
                      return (
                        <div
                          key={a.id}
                          style={{
                            width: "100%",
                            boxSizing: "border-box",
                            display: "flex",
                            alignItems: "center",
                            gap: 12,
                            padding: "10px 12px",
                            borderRadius: theme.radius.lg,
                            background: unlocked ? cTint : ui.lockedBg,
                            border: `1px solid ${unlocked ? cAccent : ui.lockedBorder}`,
                            opacity: unlocked ? 1 : 0.72,
                          }}
                        >
                          <div
                            style={{
                              width: 48,
                              height: 48,
                              borderRadius: "50%",
                              overflow: "hidden",
                              flex: "0 0 auto",
                              border: `2px solid ${unlocked ? cAccent : ui.lockedBorder}`,
                              background: cTint,
                              filter: unlocked ? "none" : "grayscale(1)",
                            }}
                          >
                            <img
                              src={neutralPortrait(c.id)}
                              alt=""
                              style={{
                                display: "block",
                                width: "100%",
                                height: "150%",
                                objectFit: "cover",
                                objectPosition: "50% 0%",
                              }}
                            />
                          </div>
                          <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
                            <div
                              style={{
                                fontWeight: theme.weight.semibold,
                                fontSize: theme.font.body1.fontSize,
                                lineHeight: 1.25,
                                color: unlocked ? ui.glassText : ui.lockedText,
                              }}
                            >
                              {a.title}
                            </div>
                            <div style={{ ...small, color: unlocked ? ui.glassMuted : ui.lockedText }}>{a.description}</div>
                          </div>
                          <div
                            aria-label={unlocked ? "Unlocked" : "Locked"}
                            style={{
                              flex: "0 0 auto",
                              width: 30,
                              height: 30,
                              borderRadius: "50%",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              background: unlocked ? cAccent : "transparent",
                              border: unlocked ? "none" : `1.5px solid ${ui.lockedBorder}`,
                            }}
                          >
                            {unlocked ? (
                              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                                <path
                                  d="M5 12.5l4.5 4.5L19 7.5"
                                  stroke={darkMode ? "#2A1A10" : "#FFF8EC"}
                                  strokeWidth="3"
                                  fill="none"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            ) : (
                              <LockIcon open={false} color={ui.lockedText} />
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setAchievementsOpen(false)}
              style={{
                ...primaryButton,
                flex: "0 0 auto",
                width: "100%",
                maxWidth: 240,
                marginTop: 4,
              }}
            >
              Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (galleryOpen) {
    // Unlocks come from what has been finished: older save codes carry the same achievements and records.
    const cafeOpen = (id: string): boolean => {
      const rc = records[id];
      return !!(unlockedAchievements[`${id}_ch1`] || chapter2Unlocked[id] || (rc && rc.c1 && !rc.c1.over));
    };
    const selfieOpen = (id: string): boolean => {
      const rc = records[id];
      return !!(unlockedAchievements[`${id}_ch2`] || (rc && rc.c2 && !rc.c2.over));
    };
    const dateOpen = (id: string): boolean => {
      const rc = records[id];
      return !!CH3_SCRIPTS[id] && !!(unlockedAchievements[`${id}_ch3`] || (rc && rc.c3 && !rc.c3.over));
    };
    const slotOpen = (id: string, kind: "cafe" | "selfie" | "date"): boolean => (kind === "cafe" ? cafeOpen(id) : kind === "selfie" ? selfieOpen(id) : dateOpen(id));
    const galleryTotal = CHARACTERS.length * 2 + CHARACTERS.filter((c) => !!CH3_SCRIPTS[c.id]).length;
    const galleryCount = CHARACTERS.reduce((n, c) => n + (cafeOpen(c.id) ? 1 : 0) + (selfieOpen(c.id) ? 1 : 0) + (dateOpen(c.id) ? 1 : 0), 0);
    const viewChar = galleryView ? CHARACTERS.find((c) => c.id === galleryView.id) ?? null : null;
    const slot = (c: Character, kind: "cafe" | "selfie" | "date") => {
      const open = slotOpen(c.id, kind);
      const cDark = darkMode ? DARK_ACCENTS[c.id] : undefined;
      const cAccent = cDark ? cDark.accent : c.palette.accent;
      const cTint = cDark ? cDark.tint : c.palette.tint;
      const what = kind === "cafe" ? "café picture" : kind === "selfie" ? "selfie" : "date picture";
      const need = kind === "cafe" ? "Finish First Impressions" : kind === "selfie" ? "Finish Chapter 2" : "Finish Chapter 3";
      return (
        <button
          key={kind}
          type="button"
          disabled={!open}
          aria-label={open ? `${c.name}'s ${what}. Tap to view full screen.` : `${c.name}'s ${what}, locked. ${need} to unlock.`}
          onClick={() => setGalleryView({ id: c.id, kind })}
          style={{
            position: "relative",
            flex: "1 1 0",
            minWidth: 0,
            aspectRatio: "3 / 4",
            padding: 0,
            overflow: "hidden",
            borderRadius: theme.radius.lg,
            border: `2px solid ${open ? cAccent : ui.lockedBorder}`,
            background: cTint,
            cursor: open ? "pointer" : "default",
            fontFamily: "inherit",
            boxSizing: "border-box",
          }}
        >
          {open ? (
            kind === "cafe" ? (
              <CafeScene character={c} dark={darkMode} full={false} />
            ) : kind === "date" ? (
              <DateScene charId={c.id} dark={darkMode} full={false} />
            ) : (
              <img src={SELFIES[c.id]} alt="" style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }} />
            )
          ) : (
            <>
              <div style={{ position: "absolute", left: "50%", transform: "translateX(-50%)", top: "10%", width: "118%" }}>
                <img
                  src={neutralPortrait(c.id)}
                  alt=""
                  style={{ display: "block", width: "100%", height: "auto", filter: "brightness(0)", opacity: darkMode ? 0.5 : 0.28 }}
                />
              </div>
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                  color: ui.lockedText,
                }}
              >
                <LockIcon open={false} color={ui.lockedText} />
                <span style={{ fontWeight: theme.weight.semibold, fontSize: theme.font.heading3.fontSize, letterSpacing: 2 }}>???</span>
                <span style={{ ...small, color: ui.lockedText, textAlign: "center", padding: "0 8px" }}>{need}</span>
              </div>
            </>
          )}
        </button>
      );
    };
    return (
      <div style={fullScreen}>
        {cafeBackdrop(ui.menuOverlay)}
        <div
          style={{
            position: "relative",
            zIndex: 1,
            width: "100%",
            maxWidth: 560,
            minHeight: "100dvh",
            boxSizing: "border-box",
            padding: "calc(16px + env(safe-area-inset-top)) calc(12px + env(safe-area-inset-right)) calc(28px + env(safe-area-inset-bottom)) calc(12px + env(safe-area-inset-left))",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 14,
          }}
        >
          <div
            style={{
              width: "100%",
              boxSizing: "border-box",
              padding: "22px 16px",
              borderRadius: theme.radius.xl,
              background: ui.glassBg,
              border: `1px solid ${ui.glassBorder}`,
              boxShadow: "0 6px 18px rgba(20, 10, 5, 0.25)",
              color: ui.glassText,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 14,
            }}
          >
            <h2
              style={{
                margin: 0,
                fontSize: theme.font.heading2.fontSize,
                lineHeight: theme.font.heading2.lineHeight,
                fontWeight: theme.weight.semibold,
              }}
            >
              Gallery
            </h2>
            <div style={{ ...small, color: ui.glassMuted, fontWeight: theme.weight.medium }}>
              {`${galleryCount} / ${galleryTotal} unlocked`}
            </div>
            <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 16 }}>
              {CHARACTERS.map((c) => {
                const cDark = darkMode ? DARK_ACCENTS[c.id] : undefined;
                const cAccent = cDark ? cDark.accent : c.palette.accent;
                return (
                  <div key={c.id} style={{ width: "100%", display: "flex", flexDirection: "column", gap: 8 }}>
                    <div style={{ ...label, color: cAccent, paddingLeft: 4 }}>{c.name}</div>
                    <div style={{ display: "flex", gap: 8 }}>
                      {slot(c, "cafe")}
                      {slot(c, "selfie")}
                      {CH3_SCRIPTS[c.id] ? (
                        slot(c, "date")
                      ) : (
                        <div
                          aria-label={`${c.name}'s Chapter 3 picture, coming soon`}
                          style={{
                            position: "relative",
                            flex: "1 1 0",
                            minWidth: 0,
                            aspectRatio: "3 / 4",
                            borderRadius: theme.radius.lg,
                            border: `2px dashed ${ui.lockedBorder}`,
                            background: ui.lockedBg,
                            boxSizing: "border-box",
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 6,
                            color: ui.lockedText,
                          }}
                        >
                          <LockIcon open={false} color={ui.lockedText} />
                          <span style={{ ...small, color: ui.lockedText, textAlign: "center", padding: "0 6px" }}>Coming soon</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setGalleryOpen(false)}
              style={{ ...primaryButton, flex: "0 0 auto", width: "100%", maxWidth: 240, marginTop: 4 }}
            >
              Back
            </button>
          </div>
        </div>
        {viewChar && galleryView && slotOpen(viewChar.id, galleryView.kind) ? (
          <div
            role="dialog"
            aria-label={`${viewChar.name}'s ${galleryView.kind === "cafe" ? "café picture" : galleryView.kind === "date" ? "date picture" : "selfie"}`}
            style={{ position: "fixed", inset: 0, zIndex: 30, background: "#1E130C", display: "flex", justifyContent: "center" }}
          >
            <div style={{ position: "relative", width: "100%", maxWidth: 560, height: "100%" }}>
              {galleryView.kind === "cafe" ? (
                <CafeScene character={viewChar} dark={darkMode} full={true} />
              ) : galleryView.kind === "date" ? (
                <DateScene charId={viewChar.id} dark={darkMode} full={true} />
              ) : (
                <img
                  src={SELFIES[viewChar.id]}
                  alt={`${viewChar.name}'s selfie`}
                  style={{ display: "block", width: "100%", height: "100%", objectFit: "contain" }}
                />
              )}
            </div>
            <button
              type="button"
              onClick={() => setGalleryView(null)}
              aria-label="Close picture"
              style={{
                position: "absolute",
                top: "calc(12px + env(safe-area-inset-top))",
                right: 12,
                minHeight: 44,
                padding: "0 18px",
                borderRadius: theme.radius.full,
                border: "1px solid rgba(255, 236, 210, 0.45)",
                background: "rgba(28, 17, 10, 0.72)",
                color: "#FFF4E2",
                fontFamily: "inherit",
                fontSize: theme.font.body1.fontSize,
                fontWeight: theme.weight.semibold,
                cursor: "pointer",
              }}
            >
              Close
            </button>
          </div>
        ) : null}
      </div>
    );
  }


  if (storyOpen) {
    return <StoryMode onExit={() => setStoryOpen(false)} />;
  }

  if (onTitle) {
    return (


      <div style={fullScreen}>
        {cafeBackdrop(
          darkMode
            ? "linear-gradient(to bottom, rgba(20, 10, 5, 0.28) 0%, rgba(20, 10, 5, 0.32) 45%, rgba(20, 10, 5, 0.66) 62%, rgba(20, 10, 5, 0.84) 100%)"
            : "linear-gradient(to bottom, rgba(36, 20, 12, 0.10) 0%, rgba(36, 20, 12, 0.12) 45%, rgba(36, 20, 12, 0.50) 62%, rgba(36, 20, 12, 0.72) 100%)",
        )}
        <div
          style={{
            position: "relative",
            zIndex: 1,
            width: "100%",
            maxWidth: 560,
            minHeight: "100dvh",
            boxSizing: "border-box",
            padding: "calc(24px + env(safe-area-inset-top)) calc(12px + env(safe-area-inset-right)) calc(40px + env(safe-area-inset-bottom)) calc(12px + env(safe-area-inset-left))",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "flex-end",
            gap: 0,
          }}
        >
          <div style={{ flex: "1.15 1 24px" }} />
          <div style={{ ...label, color: "#FFECCC", marginTop: 0, textShadow: "0 1px 3px rgba(20, 10, 5, 0.7)" }}>
            A cozy little dating story
          </div>
          <h1
            aria-label="Cozy Cup Café: Date Night"
            style={{
              margin: "6px 0 0",
              textAlign: "center",
              color: "#FFF9F2",
              textShadow: "0 2px 6px rgba(20, 10, 5, 0.7)",
              fontSize: theme.font.heading1.fontSize,
              lineHeight: theme.font.heading1.lineHeight,
              fontWeight: theme.weight.semibold,
            }}
          >
            Cozy Cup Café
            <span
              style={{
                display: "block",
                color: "#FFD6A0",
                fontSize: theme.font.heading2.fontSize,
                lineHeight: theme.font.heading2.lineHeight,
              }}
            >
              Date Night
            </span>
          </h1>
          <button
            type="button"
            onClick={() => setOnTitle(false)}
            style={{
              ...primaryButton,
              flex: "0 0 auto",
              width: "100%",
              maxWidth: 240,
              minHeight: 56,
              marginTop: 26,
              background: "#FFF4E2",
              color: "#3A2618",
              boxShadow: "0 6px 18px rgba(20, 10, 5, 0.35)",
              fontSize: theme.font.heading3.fontSize,
              fontWeight: theme.weight.semibold,
            }}
          >
            Play
          </button>
          <button
            type="button"
            onClick={() => setStoryOpen(true)}
            style={{
              ...primaryButton,
              flex: "0 0 auto",
              width: "100%",
              maxWidth: 240,
              minHeight: 48,
              marginTop: 12,
              background: "rgba(255, 244, 226, 0.16)",
              color: "#FFF4E2",
              border: "1.5px solid rgba(255, 244, 226, 0.75)",
              boxShadow: "0 4px 12px rgba(20, 10, 5, 0.25)",
              fontSize: theme.font.body1.fontSize,
              fontWeight: theme.weight.semibold,
            }}
          >
            Story Mode
          </button>
          <button
            type="button"
            onClick={() => setAchievementsOpen(true)}
            style={{
              ...primaryButton,
              flex: "0 0 auto",
              width: "100%",
              maxWidth: 200,
              minHeight: 48,
              marginTop: 12,
              background: "rgba(255, 244, 226, 0.16)",
              color: "#FFF4E2",
              border: "1.5px solid rgba(255, 244, 226, 0.75)",
              boxShadow: "0 4px 12px rgba(20, 10, 5, 0.25)",
              fontSize: theme.font.body1.fontSize,
              fontWeight: theme.weight.semibold,
            }}
          >
            Achievements
          </button>
          <button
            type="button"
            onClick={() => setGalleryOpen(true)}
            style={{
              ...primaryButton,
              flex: "0 0 auto",
              width: "100%",
              maxWidth: 200,
              minHeight: 48,
              marginTop: 12,
              background: "rgba(255, 244, 226, 0.16)",
              color: "#FFF4E2",
              border: "1.5px solid rgba(255, 244, 226, 0.75)",
              boxShadow: "0 4px 12px rgba(20, 10, 5, 0.25)",
              fontSize: theme.font.body1.fontSize,
              fontWeight: theme.weight.semibold,
            }}
          >
            Gallery
          </button>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            style={{
              ...primaryButton,
              flex: "0 0 auto",
              width: "100%",
              maxWidth: 200,
              minHeight: 48,
              marginTop: 12,
              background: "rgba(255, 244, 226, 0.16)",
              color: "#FFF4E2",
              border: "1.5px solid rgba(255, 244, 226, 0.75)",
              boxShadow: "0 4px 12px rgba(20, 10, 5, 0.25)",
              fontSize: theme.font.body1.fontSize,
              fontWeight: theme.weight.semibold,
            }}
          >
            Settings
          </button>
          <div style={{ flex: "0.85 1 24px" }} />
        </div>
      </div>
    );
  }

  // ---------- Chapter 3: Your First Date (full-screen visual novel, like First Impressions, on a 10-heart meter) ----------
  if (ch3For && ch3Run) {
    const c3c = CHARACTERS.find((x) => x.id === ch3For) ?? null;
    const sc3 = CH3_SCRIPTS[ch3For];
    if (c3c && sc3) {
      const run3 = ch3Run;
      const hudAccent = DARK_ACCENTS[c3c.id]?.accent ?? c3c.palette.accent;
      const c3Accent = darkMode && DARK_ACCENTS[c3c.id] ? DARK_ACCENTS[c3c.id].accent : c3c.palette.accent;
      const c3Tint = darkMode && DARK_ACCENTS[c3c.id] ? DARK_ACCENTS[c3c.id].tint : c3c.palette.tint;
      const beats3 = sc3.beats;
      const beat3 = beats3[Math.min(run3.beat, beats3.length - 1)];
      const upd3 = (fn: (r: Ch3Run) => Ch3Run) => setCh3Run((prev: Ch3Run | null) => (prev ? fn(prev) : prev));
      const exitCh3 = () => {
        setCh3For(null);
        setCh3Run(null);
        setChaptersFor(null);
      };
      const finishCh3 = (ending: Ch3EndingKey) => {
        upd3((r) => ({ ...r, stage: "end", ending }));
        setRecords((prev) => ({ ...prev, [c3c.id]: { ...prev[c3c.id], c3: { picks: run3.picks, half: run3.half, end: ending } } }));
        const checks: AchievementChapter[] = ["ch3"];
        if (ending === "makeout") checks.push("starstruck");
        if (ending === "hug") checks.push("orbit");
        unlockAchievements(c3c.id, checks);
      };
      const pick3 = (choice: Choice) => {
        if (run3.reply !== null) return;
        unlockFacts(c3c.id, 3, run3.beat);
        const step = halfHeartsFor(choice.delta);
        const breaks = step < 0 && run3.half <= 0;
        const idx = beat3.choices.indexOf(choice);
        upd3((r) => ({
          ...r,
          picks: withPick(r.picks, r.beat, idx),
          half: breaks ? r.half : clamp3(r.half + step),
          broken: r.broken + (breaks ? 1 : 0),
          lastBroken: breaks,
          reply: choice.reply,
          lastDelta: choice.delta,
          replyExpr: choice.expr ?? (choice.delta > 0 ? "happy" : choice.delta === 0 ? "neutral" : "awkward"),
        }));
      };
      const advance3 = () => {
        if (run3.broken >= MAX_BROKEN) {
          // Third broken heart: she leaves the date. No achievements or Gallery picture; the run is recorded as ended early.
          setRecords((prev) => ({ ...prev, [c3c.id]: { ...prev[c3c.id], c3: { picks: run3.picks, half: run3.half, end: "", over: true } } }));
          upd3((r) => ({ ...r, stage: "over", reply: null, lastDelta: null, replyExpr: null }));
          return;
        }
        if (run3.beat + 1 >= beats3.length) {
          upd3((r) => ({ ...r, stage: "goodnight", reply: null, lastDelta: null, replyExpr: null, narrDone: false }));
          return;
        }
        upd3((r) => ({ ...r, beat: r.beat + 1, reply: null, lastDelta: null, replyExpr: null, narrDone: false }));
      };

      const c3Root: CSSProperties = {
        position: "relative",
        width: "100%",
        height: "100dvh",
        minHeight: 560,
        boxSizing: "border-box",
        overflow: "hidden",
        fontFamily: theme.font.family,
        color: ui.text,
        backgroundColor: "#120E24",
      };
      const c3Column: CSSProperties = { position: "relative", width: "100%", maxWidth: 560, height: "100%", margin: "0 auto" };
      const c3Pill: CSSProperties = {
        display: "flex",
        alignItems: "center",
        gap: 8,
        minHeight: 36,
        padding: "5px 12px",
        borderRadius: theme.radius.full,
        background: "rgba(16, 12, 30, 0.62)",
        border: "1px solid rgba(230, 225, 255, 0.18)",
        boxShadow: "0 2px 10px rgba(8, 6, 20, 0.3)",
        boxSizing: "border-box",
      };
      const pText = darkMode ? "#F6EBD9" : "#3A2A22";
      const pMuted = darkMode ? "#D8C3AA" : "#6B5648";
      const cBorder = darkMode ? "rgba(224, 168, 104, 0.38)" : "rgba(255, 255, 255, 0.7)";
      const c3Choice: CSSProperties = {
        display: "block",
        width: "100%",
        textAlign: "center",
        minHeight: 46,
        padding: "11px 18px",
        borderRadius: 26,
        border: `1.5px solid ${cBorder}`,
        background: darkMode ? "rgba(30, 19, 13, 0.80)" : "rgba(255, 248, 236, 0.90)",
        color: pText,
        fontFamily: "inherit",
        fontSize: theme.font.body1.fontSize,
        lineHeight: theme.font.body1.lineHeight,
        cursor: "pointer",
        boxSizing: "border-box",
        boxShadow: "0 3px 12px rgba(8, 6, 20, 0.25)",
        backdropFilter: "blur(10px)",
        WebkitBackdropFilter: "blur(10px)",
      };
      const c3Primary: CSSProperties = {
        ...c3Choice,
        background: darkMode ? "#E0A868" : "#2E2823",
        color: darkMode ? "#2A1A10" : "#FFFFFF",
        border: "none",
        fontWeight: theme.weight.medium,
      };
      const c3Panel: CSSProperties = {
        width: "100%",
        boxSizing: "border-box",
        borderRadius: 20,
        border: `1px solid ${darkMode ? "rgba(224, 168, 104, 0.30)" : "rgba(255, 255, 255, 0.6)"}`,
        background: darkMode ? "rgba(34, 22, 15, 0.84)" : "rgba(255, 248, 236, 0.90)",
        padding: "10px 14px",
        display: "flex",
        flexDirection: "column",
        gap: 6,
        color: pText,
        boxShadow: "0 8px 24px rgba(8, 6, 20, 0.34)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
      };
      const c3Bubble: CSSProperties = {
        width: "100%",
        boxSizing: "border-box",
        padding: "8px 12px",
        borderRadius: 16,
        background: darkMode ? "rgba(255, 246, 232, 0.94)" : "rgba(255, 253, 248, 0.96)",
        color: "#3A2A22",
      };
      const c3Dock: CSSProperties = {
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 4,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "0 12px calc(12px + env(safe-area-inset-bottom))",
        boxSizing: "border-box",
        maxHeight: "66%",
        overflow: "hidden",
        pointerEvents: "none",
      };
      const c3Inner: CSSProperties = {
        width: "100%",
        maxWidth: 536,
        display: "flex",
        flexDirection: "column",
        gap: 8,
        minHeight: 0,
        maxHeight: "66dvh",
        overflowY: "auto",
        pointerEvents: "auto",
        WebkitOverflowScrolling: "touch",
      };
      const badgePill = (text: string, bad: boolean): ReactNode => (
        <div style={{ display: "flex", justifyContent: "center" }}>
          <div
            style={{
              padding: "4px 12px",
              borderRadius: theme.radius.full,
              background: bad ? (darkMode ? "rgba(240, 138, 120, 0.22)" : "rgba(178, 58, 44, 0.12)") : darkMode ? "rgba(224, 168, 104, 0.22)" : "rgba(168, 101, 58, 0.14)",
              color: bad ? (darkMode ? "#F6A596" : "#A8322A") : pMuted,
              fontSize: theme.font.label.fontSize,
              fontWeight: theme.weight.semibold,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
            }}
          >
            {text}
          </div>
        </div>
      );
      const c3Title = (text: string): ReactNode => (
        <h2
          style={{
            margin: 0,
            textAlign: "center",
            color: pText,
            fontSize: theme.font.heading2.fontSize,
            lineHeight: theme.font.heading2.lineHeight,
            fontWeight: theme.weight.semibold,
          }}
        >
          {text}
        </h2>
      );
      const c3Hud = (momentText: string) => (
        <div
          style={{
            position: "absolute",
            top: "calc(44px + env(safe-area-inset-top))",
            left: 12,
            right: 12,
            zIndex: 5,
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 8,
            pointerEvents: "none",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 4, minWidth: 0 }}>
            <div style={{ ...c3Pill, gap: 6, padding: "5px 10px" }}>
              <span
                style={{
                  fontWeight: theme.weight.semibold,
                  fontSize: theme.font.heading3.fontSize,
                  lineHeight: 1.2,
                  color: hudAccent,
                  textShadow: "0 1px 3px rgba(8, 6, 20, 0.6)",
                  whiteSpace: "nowrap",
                }}
              >
                {c3c.name}
              </span>
              <Hearts value={run3.half} color={hudAccent} empty="rgba(240, 236, 255, 0.36)" count={CH3_HEART_COUNT} size={16} />
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, paddingLeft: 12 }}>
              {run3.broken > 0 ? (
                <span style={{ ...c3Pill, minHeight: 26, padding: "2px 8px" }}>
                  <BrokenHearts count={run3.broken} color="#FF8A7A" size={18} />
                </span>
              ) : null}
              <span style={{ ...small, fontSize: 11, color: "#F4F0FF", textShadow: "0 1px 3px rgba(8, 6, 20, 0.9)" }}>{momentText}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={exitCh3}
            aria-label="Leave the date"
            style={{
              ...c3Pill,
              pointerEvents: "auto",
              cursor: "pointer",
              fontFamily: "inherit",
              fontSize: theme.font.subtext.fontSize,
              color: "#F4F0FF",
              padding: "5px 14px",
            }}
          >
            ‹ Leave
          </button>
        </div>
      );
      const c3Character = (e: Expr) => (
        <div
          style={{
            position: "absolute",
            left: "50%",
            transform: "translateX(-50%)",
            top: "calc(78px + env(safe-area-inset-top))",
            width: "125%",
            zIndex: 2,
            pointerEvents: "none",
          }}
        >
          <ClosePortrait character={c3c} expr={e} date />
        </div>
      );
      const c3Avatar = (e: Expr) => (
        <div
          style={{
            width: 52,
            height: 52,
            borderRadius: "50%",
            overflow: "hidden",
            flex: "0 0 auto",
            border: `2px solid ${c3Accent}`,
            background: c3Tint,
          }}
        >
          <img
            src={(PORTRAIT_C3[c3c.id] ?? PORTRAIT_WREN_C3)[e]}
            alt=""
            style={{ display: "block", width: "100%", height: "150%", objectFit: "cover", objectPosition: "50% 0%" }}
          />
        </div>
      );

      // ---- Chapter 3 game over: she leaves the date ----
      if (run3.stage === "over") {
        const go3 = sc3.gameOver;
        return (
          <div style={c3Root}>
            <PlanetBackdrop bg={beat3.bg} dark={darkMode} />
            {achievementToastNode}
            <div style={c3Column}>
              {c3Character("awkward")}
              {c3Hud("Game over")}
              <div
                style={{
                  ...c3Dock,
                  maxHeight: "86%",
                  paddingBottom:
                    achievementToast && achievementToast.length > 0
                      ? "calc(104px + env(safe-area-inset-bottom))"
                      : "calc(12px + env(safe-area-inset-bottom))",
                }}
              >
                <div style={{ ...c3Inner, maxHeight: "86dvh", overflowY: "hidden" }}>
                  <div style={{ ...c3Panel, gap: 10, flex: "1 1 auto", minHeight: 0, overflowY: "auto" }}>
                    {badgePill("Game over", true)}
                    {c3Title(go3.title)}
                    <p style={{ margin: 0, textAlign: "center", color: pText, lineHeight: theme.font.body1.lineHeight }}>{go3.text}</p>
                    <div style={c3Bubble}>
                      <div style={{ ...label, color: "#7A6452", marginBottom: 4 }}>{c3c.name}</div>
                      <div style={{ fontStyle: "italic" }}>{`\u201C${go3.line}\u201D`}</div>
                    </div>
                    <div style={{ display: "flex", justifyContent: "center" }}>
                      <BrokenHearts count={run3.broken} color={darkMode ? "#F08A78" : "#B23A2C"} size={24} />
                    </div>
                    <div style={{ ...small, color: pMuted, textAlign: "center" }}>
                      {`Final affection: ${formatHearts(run3.half)} / ${CH3_HEART_COUNT} hearts. No unlocks this time.`}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 10, flex: "0 0 auto" }}>
                    <button type="button" style={{ ...c3Primary, flex: "1 1 0", minWidth: 0 }} onClick={() => setCh3Run(newCh3Run())}>
                      Try Again
                    </button>
                    <button type="button" style={{ ...c3Choice, flex: "1 1 0", minWidth: 0 }} onClick={exitCh3}>
                      Back to Dates
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      }

      // ---- Chapter 3 ending ----
      if (run3.stage === "end" && run3.ending) {
        const end3 = sc3.endings[run3.ending];
        const endStage3 = `${run3.seed}|c3|end`;
        const endTyped3 = typedCount(endStage3) >= 2;
        const fadeOut = run3.ending === "makeout";
        const perfect3 = run3.half >= CH3_MAX_HALF;
        return (
          <div style={c3Root} onClick={() => skipNow(!endTyped3, endStage3)}>
            <PlanetBackdrop bg={sc3.endBg} dark={darkMode} />
            <div style={c3Column}>
              {c3Character(end3.expr)}
              {fadeOut ? (
                <div
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    inset: 0,
                    zIndex: 3,
                    pointerEvents: "none",
                    background: "radial-gradient(ellipse at 50% 30%, rgba(10, 6, 24, 0.55) 0%, rgba(6, 4, 14, 0.92) 70%)",
                    animation: "ccNightFade 3.2s ease-in both",
                  }}
                >
                  <style>{`@keyframes ccNightFade { 0% { opacity: 0; } 100% { opacity: 1; } }`}</style>
                </div>
              ) : null}
              {c3Hud("The end")}
              <div
                style={{
                  ...c3Dock,
                  maxHeight: "86%",
                  paddingBottom:
                    achievementToast && achievementToast.length > 0 && endTyped3
                      ? `calc(${104 + 22 * (achievementToast.length - 1)}px + env(safe-area-inset-bottom))`
                      : "calc(12px + env(safe-area-inset-bottom))",
                }}
              >
                <div style={{ ...c3Inner, maxHeight: "86dvh", overflowY: "hidden" }}>
                  <div style={{ ...c3Panel, gap: 10, flex: "1 1 auto", minHeight: 0, overflowY: "auto" }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
                      {c3Avatar(end3.expr)}
                      {badgePill(perfect3 ? `${end3.badge} \u00B7 Perfect date` : end3.badge, false)}
                    </div>
                    {c3Title(end3.title)}
                    <p style={{ margin: 0, textAlign: "center", color: pText, lineHeight: theme.font.body1.lineHeight }}>{typedSeg(endStage3, 0, end3.text)}</p>
                    {fadeOut && endTyped3 ? (
                      <p style={{ margin: 0, textAlign: "center", color: pMuted, fontStyle: "italic", ...small }}>A little later…</p>
                    ) : null}
                    <div style={c3Bubble}>
                      <div style={{ ...label, color: c3c.palette.accent, marginBottom: 4 }}>{c3c.name}</div>
                      <div style={{ fontStyle: "italic" }}>{typedSeg(endStage3, 1, `\u201C${end3.line}\u201D`)}</div>
                    </div>
                    {endTyped3 ? (
                      <div style={{ ...small, color: pMuted, textAlign: "center" }}>{`Final affection: ${formatHearts(run3.half)} / ${CH3_HEART_COUNT} hearts`}</div>
                    ) : null}
                  </div>
                  {endTyped3 ? (
                    <>
                      <div style={{ ...c3Panel, gap: 8, padding: "10px 12px", flex: "0 0 auto" }}>
                        {saveCodeBox(`Save code for ${c3c.name} \u00B7 Chapter 3`, {
                          text: pText,
                          muted: pMuted,
                          fieldBg: darkMode ? "rgba(20, 12, 8, 0.55)" : "rgba(255, 255, 255, 0.75)",
                          border: cBorder,
                          btnBg: darkMode ? "#E0A868" : "#2E2823",
                          btnText: darkMode ? "#2A1A10" : "#FFFFFF",
                        })}
                      </div>
                      <div style={{ display: "flex", gap: 10, alignItems: "flex-start", flex: "0 0 auto", ...lockStyle }}>
                        <div style={{ flex: "1 1 0", minWidth: 0, display: "flex", flexDirection: "column", gap: 4 }}>
                          <button type="button" disabled aria-disabled="true" style={{ ...c3Primary, opacity: 0.5, cursor: "not-allowed" }}>
                            Continue Story
                          </button>
                          <div
                            style={{
                              ...small,
                              textAlign: "center",
                              color: "#F4F0FF",
                              textShadow: "0 1px 3px rgba(8, 6, 20, 0.9)",
                              fontWeight: theme.weight.medium,
                            }}
                          >
                            Chapter 4 coming soon
                          </div>
                        </div>
                        <button type="button" style={{ ...c3Choice, flex: "1 1 0", minWidth: 0 }} onClick={exitCh3}>
                          Back to Dates
                        </button>
                      </div>
                    </>
                  ) : null}
                </div>
              </div>
            </div>
            {achievementToastNode}
          </div>
        );
      }

      // ---- The goodnight: a kiss (5+ hearts), "Not yet", or a polite goodnight ----
      if (run3.stage === "goodnight") {
        const canKiss = run3.half >= CH3_KISS_HALF;
        const gnNarr = !run3.narrDone;
        const gnStage = `${run3.seed}|c3|gn|${gnNarr ? "narr" : "line"}`;
        const gnSegs = gnNarr ? [sc3.goodnight.scene] : [`\u201C${canKiss ? sc3.goodnight.kissLine : sc3.goodnight.plainLine}\u201D`];
        const gnTyped = typedCount(gnStage) >= gnSegs.length;
        const gnChoices = seededShuffle(
          [
            { key: "kiss", label: "Lean in and kiss her" },
            { key: "hug", label: "Not yet. Hug her instead" },
          ],
          hashString(`${run3.seed}|c3|gn`),
        );
        return (
          <div style={c3Root} onClick={() => skipNow(!gnTyped, gnStage)}>
            <PlanetBackdrop bg={sc3.endBg} dark={darkMode} />
            <div style={c3Column}>
              {c3Character(canKiss ? "happy" : "neutral")}
              {c3Hud(`The goodnight \u00B7 ${ch3Mood(run3.half)}`)}
              <div style={c3Dock}>
                <div style={c3Inner}>
                  <div style={{ ...c3Panel, flex: "0 1 auto", minHeight: 0, overflowY: "auto" }}>
                    {gnNarr ? (
                      <p style={{ margin: 0, ...small, fontSize: 13, lineHeight: 1.45, color: pText, fontStyle: "italic" }}>{typedSeg(gnStage, 0, gnSegs[0])}</p>
                    ) : (
                      <div style={c3Bubble}>
                        <div style={{ ...label, color: "#7A6452", marginBottom: 3 }}>{c3c.name}</div>
                        <p style={{ margin: 0, fontSize: theme.font.body1.fontSize, lineHeight: theme.font.body1.lineHeight }}>{typedSeg(gnStage, 0, gnSegs[0])}</p>
                      </div>
                    )}
                  </div>
                  {gnNarr && gnTyped ? (
                    <button type="button" style={{ ...c3Primary, flex: "0 0 auto", ...lockStyle }} onClick={() => upd3((r) => ({ ...r, narrDone: true }))}>
                      Continue
                    </button>
                  ) : null}
                  {!gnNarr && gnTyped && canKiss ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: 8, flex: "0 0 auto", ...lockStyle }}>
                      {gnChoices.map((g) => (
                        <button
                          key={g.key}
                          type="button"
                          style={c3Choice}
                          onClick={() => finishCh3(g.key === "kiss" ? ch3KissEnding(run3.half) : "hug")}
                        >
                          {g.label}
                        </button>
                      ))}
                    </div>
                  ) : null}
                  {!gnNarr && gnTyped && !canKiss ? (
                    <button type="button" style={{ ...c3Primary, flex: "0 0 auto", ...lockStyle }} onClick={() => finishCh3("goodnight")}>
                      Say goodnight
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        );
      }

      // ---- A date moment: narration, then her line and the choices, then her reply ----
      const showingReply3 = run3.reply !== null;
      const narrStep3 = beat3.scene.trim().length > 0 && !run3.narrDone && !showingReply3;
      const moment3 = `${run3.seed}|c3|${run3.beat}`;
      const shown3 = seededShuffle(beat3.choices, hashString(`${moment3}|choices`));
      const stage3 = `${moment3}|${narrStep3 ? "narr" : showingReply3 ? "reply" : "line"}`;
      const segs3: string[] = narrStep3 ? [beat3.scene] : showingReply3 ? [run3.reply ?? ""] : beat3.line ? [`\u201C${beat3.line}\u201D`] : [];
      const typed3 = typedCount(stage3) >= segs3.length;
      const expr3: Expr = run3.replyExpr ?? beat3.expr ?? ch3MoodExpr(run3.half);
      return (
        <div style={c3Root} onClick={() => skipNow(!typed3, stage3)}>
          <PlanetBackdrop bg={beat3.bg} dark={darkMode} />
          <div style={c3Column}>
            {c3Character(expr3)}
            {c3Hud(`Moment ${run3.beat + 1} of ${beats3.length} \u00B7 ${ch3Mood(run3.half)}`)}
            <div style={c3Dock}>
              <div style={c3Inner}>
                <div style={{ ...c3Panel, flex: "0 1 auto", minHeight: 0, overflowY: "auto" }}>
                  {narrStep3 ? (
                    <p style={{ margin: 0, ...small, fontSize: 13, lineHeight: 1.45, color: pText, fontStyle: "italic" }}>{typedSeg(stage3, 0, segs3[0])}</p>
                  ) : showingReply3 ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      <div style={c3Bubble}>
                        <div style={{ ...label, color: "#7A6452", marginBottom: 4 }}>{c3c.name}</div>
                        <p style={{ margin: 0, fontSize: theme.font.body1.fontSize, lineHeight: theme.font.body1.lineHeight }}>{typedSeg(stage3, 0, segs3[0])}</p>
                      </div>
                      {run3.lastDelta !== null && typed3 ? (
                        <div
                          style={{
                            alignSelf: "flex-start",
                            padding: "3px 10px",
                            borderRadius: theme.radius.full,
                            background: run3.lastBroken
                              ? darkMode ? "rgba(240, 138, 120, 0.22)" : "rgba(178, 58, 44, 0.12)"
                              : run3.lastDelta > 0 ? c3Tint : darkMode ? "rgba(255, 236, 210, 0.10)" : "rgba(90, 60, 40, 0.08)",
                            ...small,
                            color: run3.lastBroken ? (darkMode ? "#F6A596" : "#A8322A") : pText,
                            fontWeight: run3.lastBroken ? theme.weight.semibold : undefined,
                          }}
                        >
                          {run3.lastBroken ? `Broken heart (${run3.broken} of ${MAX_BROKEN})` : `${deltaLabel(run3.lastDelta)} (${signedHearts(run3.lastDelta)})`}
                        </div>
                      ) : null}
                    </div>
                  ) : beat3.line ? (
                    <div style={c3Bubble}>
                      <div style={{ ...label, color: "#7A6452", marginBottom: 3 }}>{c3c.name}</div>
                      <p style={{ margin: 0, fontSize: theme.font.body1.fontSize, lineHeight: theme.font.body1.lineHeight }}>{typedSeg(stage3, 0, segs3[0])}</p>
                    </div>
                  ) : null}
                </div>
                {narrStep3 && typed3 ? (
                  <button type="button" style={{ ...c3Primary, flex: "0 0 auto", ...lockStyle }} onClick={() => upd3((r) => ({ ...r, narrDone: true }))}>
                    Continue
                  </button>
                ) : null}
                {!narrStep3 && !showingReply3 && typed3 ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: 8, flex: "0 0 auto", ...lockStyle }}>
                    {shown3.map((choice) => (
                      <button key={choice.label} type="button" style={c3Choice} onClick={() => pick3(choice)}>
                        {choice.label}
                      </button>
                    ))}
                  </div>
                ) : null}
                {showingReply3 && typed3 ? (
                  <button type="button" style={{ ...c3Primary, flex: "0 0 auto", ...lockStyle }} onClick={advance3}>
                    {run3.beat + 1 >= beats3.length && run3.broken < MAX_BROKEN ? "See how the night ends" : "Continue"}
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      );
    }
  }

  if (chapterView) {
    const cv = CHARACTERS.find((x) => x.id === chapterView) ?? null;
    const script = CH2_SCRIPTS[chapterView];
    if (cv && script) {
      const run = ch2Runs[chapterView] ?? newCh2Run();
      const ch2Palette = cv.palette;
      const ch2Dark = darkMode ? DARK_ACCENTS[cv.id] : undefined;
      const ch2Accent = ch2Dark ? ch2Dark.accent : ch2Palette.accent;
      const ex = script.exchanges[run.exIndex];
      const tier = ch2Tier(run.half);
      const locName = ch2LocationName(cv.id, ch2Locations[cv.id]);
      const selfieSrc = SELFIES[cv.id];

      const updateRun = (fn: (r: Ch2Run) => Ch2Run) =>
        setCh2Runs((prev) => ({ ...prev, [cv.id]: fn(prev[cv.id] ?? newCh2Run()) }));

      const pickChoice = (choice: Ch2Choice) => {
        if (run.phase !== "choice") return;
        const pickedIndex = ex && ex.choices ? ex.choices.indexOf(choice) : -1;
        unlockFacts(cv.id, 2, run.exIndex);
        updateRun((r) => ({
          ...r,
          picks: withPick(r.picks, r.exIndex, pickedIndex),
          log: [...r.log, ...ch2Bubbles(choice.label).map((t): Ch2Msg => ({ from: "you", text: t }))],
          half: halfHeartsFor(choice.delta) < 0 && r.half <= 0 ? r.half : clamp(r.half + halfHeartsFor(choice.delta)),
          broken: r.broken + (halfHeartsFor(choice.delta) < 0 && r.half <= 0 ? 1 : 0),
          queue: [...choice.reactions],
          phase: "after",
        }));
      };

      const pickLocation = (loc: Ch2Location) => {
        if (run.phase !== "choice") return;
        setCh2Locations((prev) => ({ ...prev, [cv.id]: loc.id }));
        updateRun((r) => ({
          ...r,
          log: [...r.log, { from: "you", text: loc.name }],
          queue: [...loc.reactions, ...script.closing[ch2Tier(r.half)]],
          phase: "after",
        }));
      };

      // Tapping one of her texts or her selfie toggles a heart reaction (cosmetic). The first one gets a reaction from her.
      const toggleHeart = (index: number) =>
        updateRun((r) => {
          const target = r.log[index];
          if (!target || target.from !== "her") return r;
          if (r.busy && index === r.log.length - 1 && !target.selfie) return r;
          const log = r.log.map((x, k) => (k === index ? { ...x, hearted: !x.hearted } : x));
          return { ...r, log, noticePending: r.noticePending || (!target.hearted && !r.noticed) };
        });

      const shownChoices =
        ex && ex.choices && run.phase === "choice"
          ? seededShuffle(ex.choices, hashString(`${run.seed}|${cv.id}|ch2|${run.exIndex}|choices`))
          : [];
      const shownLocations =
        ex && ex.locations && run.phase === "choice"
          ? seededShuffle(ex.locations, hashString(`${run.seed}|${cv.id}|ch2|${run.exIndex}|locations`))
          : [];
      const herTyping =
        !run.endingShown && run.queue.length > 0 && !run.busy && (run.phase === "reveal" || run.phase === "after");

      const bubbleBase: CSSProperties = {
        maxWidth: "78%",
        padding: "9px 13px",
        borderRadius: 18,
        fontSize: theme.font.body1.fontSize,
        lineHeight: theme.font.body1.lineHeight,
        whiteSpace: "pre-wrap",
        wordBreak: "break-word",
        boxSizing: "border-box",
      };

      // ---------- Chapter 2 game over: she blocked you ----------
      if (run.phase === "over" || run.phase === "ghost") {
        const ghosted = run.phase === "ghost";
        const go = ghosted ? GHOSTED[cv.id] : GAME_OVER[cv.id].c2;
        return (
          <div style={page}>
            {achievementToastNode}
            <div style={{ ...card, alignItems: "center", textAlign: "center" }}>
              <div
                style={{
                  width: 84,
                  height: 84,
                  borderRadius: "50%",
                  overflow: "hidden",
                  border: `3px solid ${ch2Accent}`,
                  background: ch2Dark ? ch2Dark.tint : ch2Palette.tint,
                }}
              >
                <img
                  src={neutralPortrait(cv.id)}
                  alt={`${cv.name}`}
                  style={{ display: "block", width: "100%", height: "150%", objectFit: "cover", objectPosition: "50% 0%" }}
                />
              </div>
              <div style={{ ...label, color: darkMode ? "#F6A596" : "#A8322A" }}>{`${ghosted ? "Ghosted" : "Game over"} \u00B7 ${cv.name} \u00B7 Chapter 2`}</div>
              <h2
                style={{
                  margin: 0,
                  fontSize: theme.font.heading2.fontSize,
                  lineHeight: theme.font.heading2.lineHeight,
                  fontWeight: theme.weight.semibold,
                }}
              >
                {go.title}
              </h2>
              <p style={{ margin: 0, lineHeight: theme.font.body1.lineHeight }}>{go.text}</p>
              <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 12 }}>
                <Hearts value={run.half} color={ch2Accent} empty={ui.track} />
              </div>
              {ghosted ? null : <BrokenHearts count={run.broken} color={darkMode ? "#F08A78" : "#B23A2C"} size={24} />}
              <div style={small}>{ghosted ? "No second date, unlocks or achievements this time." : "No unlocks this time."}</div>
            </div>
            {achievementToast && achievementToast.length > 0 ? <div aria-hidden="true" style={{ height: 70 }} /> : null}
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button
                type="button"
                style={primaryButton}
                onClick={() =>
                  setCh2Runs((prev) => ({
                    ...prev,
                    [cv.id]: { ...newCh2Run(), queue: ch2Incoming(script.exchanges[0]) },
                  }))
                }
              >
                Try Again
              </button>
              <button
                type="button"
                style={quietButton}
                onClick={() => {
                  setChaptersFor(null);
                  setChapterView(null);
                }}
              >
                Back to Dates
              </button>
            </div>
          </div>
        );
      }

      // ---------- Chapter 2 ending screen ----------
      if (run.endingShown) {
        const tierLabel = tier === "warm" ? "Warm" : tier === "lukewarm" ? "Lukewarm" : "Awkward";
        return (
          <div style={page}>
            {achievementToastNode}
            <div style={{ ...card, alignItems: "center", textAlign: "center" }}>
              <div
                style={{
                  width: 84,
                  height: 84,
                  borderRadius: "50%",
                  overflow: "hidden",
                  border: `3px solid ${ch2Accent}`,
                  background: ch2Dark ? ch2Dark.tint : ch2Palette.tint,
                }}
              >
                <img
                  src={neutralPortrait(cv.id)}
                  alt={`${cv.name}`}
                  style={{ display: "block", width: "100%", height: "150%", objectFit: "cover", objectPosition: "50% 0%" }}
                />
              </div>
              <div style={label}>{cv.name} · Chapter 2 · Texting</div>
              <h2
                style={{
                  margin: 0,
                  fontSize: theme.font.heading2.fontSize,
                  lineHeight: theme.font.heading2.lineHeight,
                  fontWeight: theme.weight.semibold,
                }}
              >
                {tier === "warm" ? "A Conversation to Keep" : tier === "lukewarm" ? "Getting to Know You" : "A Few Bumpy Texts"}
              </h2>
              <p style={{ margin: 0, lineHeight: theme.font.body1.lineHeight }}>{script.summary[tier]}</p>
              <div style={{ display: "flex", justifyContent: "center" }}>
                <Hearts value={run.half} color={ch2Accent} empty={ui.track} />
              </div>
              <div style={small}>{`Chapter 2 affection: ${formatHearts(run.half)} / ${HEART_COUNT} hearts · ${tierLabel} ending`}</div>
              <div
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "12px 14px",
                  borderRadius: theme.radius.lg,
                  background: ch2Dark ? ch2Dark.tint : ch2Palette.tint,
                  fontWeight: theme.weight.semibold,
                }}
              >
                {`Second date: ${locName ?? "Not chosen yet"}`}
              </div>
              {saveCodeBox(`Save code for ${cv.name} \u00B7 Chapter 2`, {
                text: ui.text,
                muted: ui.textMuted,
                fieldBg: ui.quietBg,
                border: ui.panelBorder,
                btnBg: ui.primaryBg,
                btnText: ui.primaryText,
              })}
            </div>
            <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
              <div style={{ flex: "1 1 0", minWidth: 0, display: "flex", flexDirection: "column", gap: 6 }}>
                <button
                  type="button"
                  disabled={!ch3Ready(cv.id, records, ch2Locations)}
                  aria-disabled={!ch3Ready(cv.id, records, ch2Locations)}
                  onClick={() => startCh3(cv.id)}
                  style={{
                    ...primaryButton,
                    flex: "0 0 auto",
                    width: "100%",
                    opacity: ch3Ready(cv.id, records, ch2Locations) ? 1 : 0.45,
                    cursor: ch3Ready(cv.id, records, ch2Locations) ? "pointer" : "not-allowed",
                  }}
                >
                  Continue Story
                </button>
                <div style={{ ...small, textAlign: "center" }}>
                  {ch3Ready(cv.id, records, ch2Locations)
                    ? "Chapter 3: Your First Date"
                    : CH3_SCRIPTS[cv.id] && locName
                      ? `Chapter 3 at ${lcPlace(locName)} is coming soon. Pick ${CH3_SCRIPTS[cv.id].place} to play it now.`
                      : "Chapter 3: Your First Date, coming soon"}
                </div>
              </div>
              <button
                type="button"
                style={{ ...quietButton, flex: "1 1 0", minWidth: 0 }}
                onClick={() => {
                  setChaptersFor(null);
                  setChapterView(null);
                }}
              >
                Back to Dates
              </button>
            </div>
          </div>
        );
      }

      // ---------- Chapter 2 texting thread (clean, bright messaging-app style in the café palette) ----------
      const msg = darkMode
        ? {
            bg: "#221812",
            headerBg: "rgba(40, 29, 22, 0.94)",
            hairline: "rgba(224, 196, 160, 0.14)",
            text: "#F6EBD9",
            muted: "#BFA98F",
            inBg: "#3B2C22",
            inText: "#F6EBD9",
            outBg: BUBBLE_COLORS[cv.id]?.dark.bg ?? "#B5653A",
            outText: BUBBLE_COLORS[cv.id]?.dark.text ?? "#FFFFFF",
            trayBg: "#2C211A",
            chipBg: "#3C2D23",
            chipBorder: "#5C4434",
            chipText: "#F6EBD9",
            dot: "#C9B096",
            avatarRing: "rgba(224, 196, 160, 0.28)",
          }
        : {
            bg: "#FFFFFF",
            headerBg: "rgba(255, 255, 255, 0.94)",
            hairline: "rgba(90, 60, 40, 0.10)",
            text: "#3A2A22",
            muted: "#8A7566",
            inBg: "#F1EBE4",
            inText: "#3A2A22",
            outBg: BUBBLE_COLORS[cv.id]?.light.bg ?? "#B5653A",
            outText: BUBBLE_COLORS[cv.id]?.light.text ?? "#FFFFFF",
            trayBg: "#F1EEEA",
            chipBg: "#FFFFFF",
            chipBorder: "#E2D9CF",
            chipText: "#3A2A22",
            dot: "#9C8878",
            avatarRing: "rgba(90, 60, 40, 0.10)",
          };
      let lastYouIndex = -1;
      run.log.forEach((m, i) => {
        if (m.from === "you") lastYouIndex = i;
      });
      const bubbleTail = (side: "left" | "right", color: string) => (
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          width="14"
          height="16"
          preserveAspectRatio="none"
          style={{
            position: "absolute",
            bottom: 0,
            [side]: -6,
            display: "block",
            transform: side === "right" ? "scaleX(-1)" : undefined,
            pointerEvents: "none",
          }}
        >
          <path d="M20 0 L20 20 L0 20 Q14 18 16 0 Z" fill={color} />
        </svg>
      );
      const heartBadge = (size: number, offset: number) => (
        <span
          aria-hidden="true"
          style={{
            position: "absolute",
            top: -offset,
            right: -offset + 1,
            width: size,
            height: size,
            borderRadius: "50%",
            boxSizing: "border-box",
            background: msg.outBg,
            border: `2px solid ${msg.bg}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 1px 3px rgba(40, 20, 10, 0.25)",
            pointerEvents: "none",
          }}
        >
          <svg viewBox="0 0 24 24" width={Math.round(size * 0.52)} height={Math.round(size * 0.52)} style={{ display: "block" }}>
            <path
              d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
              fill={msg.outText}
            />
          </svg>
        </span>
      );
      const optionChip: CSSProperties = {
        display: "block",
        width: "100%",
        textAlign: "left",
        minHeight: 46,
        padding: "11px 16px",
        borderRadius: 22,
        border: `1px solid ${msg.chipBorder}`,
        background: msg.chipBg,
        color: msg.chipText,
        fontFamily: "inherit",
        fontSize: theme.font.body1.fontSize,
        lineHeight: theme.font.body1.lineHeight,
        cursor: "pointer",
        boxSizing: "border-box",
        boxShadow: darkMode ? "none" : "0 1px 3px rgba(60, 40, 25, 0.08)",
      };
      return (
        <div
          style={{
            width: "100%",
            maxWidth: 560,
            margin: "0 auto",
            height: "100dvh",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            fontFamily: theme.font.family,
            color: msg.text,
            background: msg.bg,
            overflow: "hidden",
          }}
          onClick={() => skipNow(run.busy)}
        >
          <style>{`
            @keyframes ch2blink { 0%, 80%, 100% { opacity: 0.25; } 40% { opacity: 1; } }
          `}</style>
          <div
            style={{
              position: "relative",
              flex: "0 0 auto",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              padding: "calc(44px + env(safe-area-inset-top)) 56px 10px",
              background: msg.headerBg,
              borderBottom: `1px solid ${msg.hairline}`,
            }}
          >
            <button
              type="button"
              onClick={() => setChapterView(null)}
              aria-label="Back to dates"
              style={{
                position: "absolute",
                left: 6,
                top: "calc(44px + env(safe-area-inset-top))",
                minWidth: 44,
                minHeight: 44,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "none",
                border: "none",
                color: msg.outBg,
                cursor: "pointer",
                fontFamily: "inherit",
                padding: 0,
              }}
            >
              <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" style={{ display: "block" }}>
                <path d="M15 5 L8 12 L15 19" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <div
              style={{
                position: "relative",
                width: 60,
                height: 60,
                borderRadius: "50%",
                overflow: "hidden",
                flex: "0 0 auto",
                border: `2px solid ${msg.avatarRing}`,
                background: ch2Dark ? ch2Dark.tint : ch2Palette.tint,
                boxShadow: "0 2px 8px rgba(60, 40, 25, 0.12)",
              }}
            >
              <img
                src={neutralPortrait(cv.id)}
                alt={cv.name}
                style={{
                  position: "absolute",
                  display: "block",
                  width: "230%",
                  height: "auto",
                  left: "50%",
                  top: "-4%",
                  transform: "translateX(-50%)",
                }}
              />
            </div>
            <div style={{ marginTop: 6, fontWeight: theme.weight.semibold, fontSize: 15, lineHeight: 1.2, color: msg.text }}>{cv.name}</div>
            <div style={{ ...small, fontSize: 11, color: msg.muted, marginTop: 1 }}>{herTyping || run.busy ? "typing…" : "Chapter 2 · Texting"}</div>
          </div>

          <div
            ref={ch2ThreadRef}
            style={{
              flex: "1 1 auto",
              overflowY: "auto",
              padding: "16px 18px 14px",
              display: "flex",
              flexDirection: "column",
              gap: 8,
              background: msg.bg,
            }}
          >
            <div style={{ ...small, textAlign: "center", fontSize: 12, color: msg.muted, margin: "2px 0 8px" }}>
              {`You and ${cv.name} exchanged numbers at the café.`}
              <br />
              Tap a text or photo to heart it
            </div>
            {run.log.map((m, i) => {
              const mine = m.from === "you";
              if (m.from === "system") {
                return (
                  <div key={i} style={{ display: "flex", justifyContent: "center", margin: "8px 0 4px" }}>
                    <div
                      style={{
                        padding: "5px 14px",
                        borderRadius: theme.radius.full,
                        border: `1px solid ${msg.hairline}`,
                        background: msg.trayBg,
                        color: msg.muted,
                        fontSize: 12,
                        fontWeight: theme.weight.semibold,
                        letterSpacing: "0.02em",
                      }}
                    >
                      {m.text}
                    </div>
                  </div>
                );
              }
              if (m.selfie) {
                return (
                  <div key={i} style={{ display: "flex", justifyContent: "flex-start", marginTop: m.hearted ? 8 : 0 }}>
                    <div style={{ position: "relative", width: "62%", maxWidth: 240 }}>
                      <button
                        type="button"
                        onClick={() => toggleHeart(i)}
                        aria-pressed={!!m.hearted}
                        aria-label={`Heart ${cv.name}'s selfie`}
                        style={{
                          display: "block",
                          width: "100%",
                          boxSizing: "border-box",
                          padding: 3,
                          border: "none",
                          borderRadius: 20,
                          background: msg.inBg,
                          cursor: "pointer",
                        }}
                      >
                        <img
                          src={selfieSrc}
                          alt={`${cv.name}'s selfie`}
                          style={{ display: "block", width: "100%", height: "auto", borderRadius: 17 }}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => updateRun((r) => ({ ...r, zoom: true }))}
                        aria-label={`View ${cv.name}'s selfie larger`}
                        style={{
                          position: "absolute",
                          right: 10,
                          bottom: 10,
                          width: 34,
                          height: 34,
                          padding: 0,
                          borderRadius: "50%",
                          border: "none",
                          background: "rgba(20, 10, 5, 0.58)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          cursor: "pointer",
                        }}
                      >
                        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" style={{ display: "block" }}>
                          <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </button>
                      {m.hearted ? heartBadge(30, 10) : null}
                    </div>
                  </div>
                );
              }
              return (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: mine ? "flex-end" : "flex-start",
                    marginTop: m.hearted ? 6 : 0,
                  }}
                >
                  <div
                    role={mine ? undefined : "button"}
                    tabIndex={mine ? undefined : 0}
                    aria-label={mine ? undefined : `Heart this message: ${m.text ?? ""}`}
                    aria-pressed={mine ? undefined : !!m.hearted}
                    onClick={mine ? undefined : () => toggleHeart(i)}
                    onKeyDown={
                      mine
                        ? undefined
                        : (ev: { key: string; preventDefault: () => void }) => {
                            if (ev.key === "Enter" || ev.key === " ") {
                              ev.preventDefault();
                              toggleHeart(i);
                            }
                          }
                    }
                    style={{
                      ...bubbleBase,
                      position: "relative",
                      maxWidth: "76%",
                      padding: "9px 14px",
                      borderRadius: 20,
                      background: mine ? msg.outBg : msg.inBg,
                      color: mine ? msg.outText : msg.inText,
                      cursor: mine ? "default" : "pointer",
                    }}
                  >
                    {!mine && run.busy && i === run.log.length - 1 && m.text ? (
                      <span key={`${cv.id}|${run.seed}|${i}`}>
                        <Typewriter text={m.text} skip={skipTok} onDone={() => updateRun((r) => ({ ...r, busy: false }))} />
                      </span>
                    ) : (
                      m.text
                    )}
                    {bubbleTail(mine ? "right" : "left", mine ? msg.outBg : msg.inBg)}
                    {!mine && m.hearted ? heartBadge(24, 10) : null}
                  </div>
                  {mine && i === lastYouIndex && i === run.log.length - 1 ? (
                    <div style={{ fontSize: 11, color: msg.muted, marginTop: 3, paddingRight: 6, fontWeight: theme.weight.medium }}>Delivered</div>
                  ) : null}
                </div>
              );
            })}
            {herTyping ? (
              <div style={{ display: "flex", justifyContent: "flex-start" }}>
                <div
                  aria-label={`${cv.name} is typing`}
                  style={{
                    ...bubbleBase,
                    position: "relative",
                    display: "flex",
                    gap: 5,
                    alignItems: "center",
                    background: msg.inBg,
                    borderRadius: 20,
                    padding: "13px 16px",
                  }}
                >
                  {bubbleTail("left", msg.inBg)}
                  {[0, 1, 2].map((k) => (
                    <span
                      key={k}
                      style={{
                        width: 7,
                        height: 7,
                        borderRadius: "50%",
                        background: msg.dot,
                        display: "inline-block",
                        animation: `ch2blink 1.2s ${k * 0.2}s infinite`,
                      }}
                    />
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <div
            style={{
              flex: "0 0 auto",
              padding: "8px 14px calc(12px + env(safe-area-inset-bottom))",
              background: msg.trayBg,
              borderTop: `1px solid ${msg.hairline}`,
              borderTopLeftRadius: 22,
              borderTopRightRadius: 22,
              display: "flex",
              flexDirection: "column",
              gap: 8,
              maxHeight: "52%",
              overflowY: "auto",
              ...lockStyle,
            }}
          >
            <div
              style={{
                flex: "0 0 auto",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 10,
                padding: "2px 4px 8px",
                borderBottom: `1px solid ${msg.hairline}`,
              }}
            >
              <button
                type="button"
                onClick={() => setChapterView(null)}
                style={{
                  minHeight: 32,
                  padding: "2px 2px",
                  background: "none",
                  border: "none",
                  color: msg.muted,
                  fontFamily: "inherit",
                  fontSize: 13,
                  whiteSpace: "nowrap",
                  cursor: "pointer",
                }}
              >
                ‹ Back to dates
              </button>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Hearts value={run.half} color={ch2Accent} empty={darkMode ? "#5A4436" : "#DCCFC2"} />
                <BrokenHearts count={run.broken} color={darkMode ? "#F08A78" : "#B23A2C"} size={17} />
                {run.broken === 0 ? <span style={{ ...small, fontSize: 12, color: msg.muted }}>{moodFor(run.half)}</span> : null}
              </div>
            </div>
            {run.phase === "choice" && ex ? (
              <>
                <div style={{ ...label, color: msg.muted, textAlign: "center" }}>
                  {ex.locations ? "Plan your second date" : ex.selfie ? "Reply to her selfie" : "Your reply"}
                </div>
                {ex.prompt ? <div style={{ ...small, color: msg.muted, textAlign: "center" }}>{ex.prompt}</div> : null}
                {shownChoices.map((choice) => (
                  <button key={choice.label} type="button" style={optionChip} onClick={() => pickChoice(choice)}>
                    {choice.label}
                  </button>
                ))}
                {shownLocations.map((loc) => (
                  <button
                    key={loc.id}
                    type="button"
                    style={{ ...optionChip, textAlign: "center", fontWeight: theme.weight.medium }}
                    onClick={() => pickLocation(loc)}
                  >
                    {loc.name}
                  </button>
                ))}
              </>
            ) : run.phase === "blocked" || run.phase === "ghosting" ? (
              <button
                type="button"
                style={{
                  ...optionChip,
                  textAlign: "center",
                  background: msg.outBg,
                  border: "none",
                  color: msg.outText,
                  fontWeight: theme.weight.semibold,
                }}
                onClick={() => updateRun((r) => ({ ...r, phase: run.phase === "ghosting" ? "ghost" : "over" }))}
              >
                Continue
              </button>
            ) : run.phase === "done" ? (
              <button
                type="button"
                style={{
                  ...optionChip,
                  textAlign: "center",
                  background: msg.outBg,
                  border: "none",
                  color: msg.outText,
                  fontWeight: theme.weight.semibold,
                }}
                onClick={() => {
                  updateRun((r) => ({ ...r, endingShown: true }));
                  setRecords((prev) => ({ ...prev, [cv.id]: { ...prev[cv.id], c2: { picks: run.picks, half: run.half } } }));
                  unlockAchievements(cv.id, "ch2");
                }}
              >
                See how it went
              </button>
            ) : (
              <div style={{ ...small, color: msg.muted, textAlign: "center", padding: "12px 0" }}>{`${cv.name} is typing…`}</div>
            )}
          </div>

          {run.zoom && selfieSrc ? (
            <div
              role="button"
              tabIndex={0}
              aria-label="Close selfie"
              onClick={() => updateRun((r) => ({ ...r, zoom: false }))}
              style={{
                position: "fixed",
                inset: 0,
                zIndex: 20,
                background: "rgba(20, 10, 5, 0.86)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: 16,
                cursor: "pointer",
              }}
            >
              <img
                src={selfieSrc}
                alt={`${cv.name}'s selfie, enlarged`}
                style={{ display: "block", maxWidth: "100%", maxHeight: "100%", borderRadius: 16 }}
              />
            </div>
          ) : null}
        </div>
      );
    }
  }

  if (codexFor) {
    const cx = CHARACTERS.find((x) => x.id === codexFor) ?? null;
    if (cx) {
      const cxAccent = darkMode && DARK_ACCENTS[cx.id] ? DARK_ACCENTS[cx.id].accent : cx.palette.accent;
      const cxRec: CharRecords = records[cx.id] ?? {};
      const cxFacts = BIO_FACTS[cx.id] ?? [];
      const cxCh2Open = !!chapter2Unlocked[cx.id];
      const cxLoc = ch2LocationName(cx.id, ch2Locations[cx.id]);
      const sectionCard: CSSProperties = {
        width: "100%",
        boxSizing: "border-box",
        padding: "14px 16px",
        borderRadius: theme.radius.xl,
        border: `1px solid ${ui.glassBorder}`,
        background: ui.glassBg,
        color: ui.glassText,
        boxShadow: "0 6px 18px rgba(20, 10, 5, 0.22)",
        display: "flex",
        flexDirection: "column",
        gap: 10,
      };
      const tabBtn = (active: boolean): CSSProperties => ({
        flex: "1 1 0",
        minHeight: 44,
        borderRadius: theme.radius.full,
        border: "none",
        background: active ? ui.segActiveBg : "transparent",
        color: active ? ui.segActiveText : ui.segIdleText,
        fontFamily: "inherit",
        fontSize: theme.font.body1.fontSize,
        fontWeight: active ? theme.weight.semibold : theme.weight.medium,
        cursor: "pointer",
        boxShadow: active ? "0 2px 6px rgba(20, 10, 5, 0.25)" : "none",
      });
      const chapterHead = (n: string, sub: string): ReactNode => (
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 8 }}>
          <div style={{ fontWeight: theme.weight.semibold, fontSize: theme.font.heading3.fontSize, lineHeight: theme.font.heading3.lineHeight }}>{n}</div>
          <div style={{ ...small, color: ui.glassMuted, textAlign: "right" }}>{sub}</div>
        </div>
      );
      const stat = (name: string, value: ReactNode): ReactNode => (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, ...small, color: ui.glassMuted }}>
          <span>{name}</span>
          <span style={{ color: ui.glassText, fontWeight: theme.weight.semibold, textAlign: "right" }}>{value}</span>
        </div>
      );
      const factRow = (f: BioFact): ReactNode => {
        const known = !!facts[f.id];
        return (
          <div key={f.id} style={{ display: "flex", alignItems: "flex-start", gap: 10, lineHeight: 1.4 }}>
            <span
              aria-hidden="true"
              style={{
                flex: "0 0 auto",
                width: 8,
                height: 8,
                marginTop: 7,
                borderRadius: "50%",
                background: known ? cxAccent : "transparent",
                border: known ? "none" : `1.5px solid ${ui.glassMuted}`,
              }}
            />
            {known ? (
              <span>{f.text}</span>
            ) : (
              <span style={{ color: ui.glassMuted, letterSpacing: "0.2em", fontWeight: theme.weight.semibold }} aria-label="Not learned yet">
                ???
              </span>
            )}
          </div>
        );
      };
      const learned = (chapter: 1 | 2 | 3) => `${cxFacts.filter((f) => f.chapter === chapter && facts[f.id]).length} of ${cxFacts.filter((f) => f.chapter === chapter).length} learned`;
      const paragraphs = (items: string[]): ReactNode =>
        items.map((t, i) => (
          <p key={i} style={{ margin: 0, lineHeight: 1.5 }}>
            {t}
          </p>
        ));
      const c1 = cxRec.c1;
      const c2 = cxRec.c2;
      const c3 = cxRec.c3;
      const cxScript3 = CH3_SCRIPTS[cx.id];
      const cxCh3Open = ch3Ready(cx.id, records, ch2Locations);
      const c1Ending = c1 ? ch1Ending(cx, c1.half) : null;
      const tierName = c2 ? (c2.ghost ? "Ghosted" : c2.over ? "Ended early" : ch2Tier(c2.half) === "warm" ? "Warm" : ch2Tier(c2.half) === "lukewarm" ? "Lukewarm" : "Awkward") : "";
      return (
        <div style={fullScreen}>
          {cafeBackdrop(ui.menuOverlay)}
          <div
            style={{
              position: "relative",
              zIndex: 1,
              width: "100%",
              maxWidth: 560,
              boxSizing: "border-box",
              padding: "calc(16px + env(safe-area-inset-top)) calc(12px + env(safe-area-inset-right)) calc(28px + env(safe-area-inset-bottom)) calc(12px + env(safe-area-inset-left))",
              display: "flex",
              flexDirection: "column",
              gap: 14,
            }}
          >
            <button
              type="button"
              onClick={() => setCodexFor(null)}
              style={{
                alignSelf: "flex-start",
                background: "none",
                border: "none",
                padding: "8px 4px",
                minHeight: 44,
                ...small,
                color: "#FFF4E6",
                textShadow: "0 1px 3px rgba(20, 10, 5, 0.7)",
                cursor: "pointer",
                fontFamily: "inherit",
                textDecoration: "underline",
              }}
            >
              ‹ Back
            </button>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: "50%",
                  overflow: "hidden",
                  flex: "0 0 auto",
                  border: `2px solid ${cxAccent}`,
                  background: darkMode && DARK_ACCENTS[cx.id] ? DARK_ACCENTS[cx.id].tint : cx.palette.tint,
                }}
              >
                <img
                  src={neutralPortrait(cx.id)}
                  alt=""
                  style={{ display: "block", width: "100%", height: "150%", objectFit: "cover", objectPosition: "50% 0%" }}
                />
              </div>
              <h2
                style={{
                  margin: 0,
                  color: "#FFF9F2",
                  textShadow: "0 2px 6px rgba(20, 10, 5, 0.7)",
                  fontSize: theme.font.heading2.fontSize,
                  lineHeight: theme.font.heading2.lineHeight,
                  fontWeight: theme.weight.semibold,
                }}
              >
                {`${cx.name}'s Codex`}
              </h2>
            </div>
            <div
              role="group"
              aria-label="Codex sections"
              style={{
                display: "flex",
                width: "100%",
                boxSizing: "border-box",
                padding: 4,
                gap: 4,
                borderRadius: theme.radius.full,
                background: ui.segTrack,
                border: `1px solid ${ui.panelBorder}`,
              }}
            >
              <button type="button" aria-pressed={codexTab === "bio"} onClick={() => setCodexTab("bio")} style={tabBtn(codexTab === "bio")}>
                Bio
              </button>
              <button type="button" aria-pressed={codexTab === "brief"} onClick={() => setCodexTab("brief")} style={tabBtn(codexTab === "brief")}>
                Brief
              </button>
            </div>

            {codexTab === "bio" ? (
              <>
                <div style={sectionCard}>
                  {chapterHead("Chapter 1: First Impressions", learned(1))}
                  {cxFacts.filter((f) => f.chapter === 1).map(factRow)}
                </div>
                <div style={sectionCard}>
                  {chapterHead("Chapter 2", learned(2))}
                  {cxFacts.filter((f) => f.chapter === 2).map(factRow)}
                </div>
                {cxScript3 ? (
                  <div style={sectionCard}>
                    {chapterHead("Chapter 3: Your First Date", learned(3))}
                    {cxFacts.filter((f) => f.chapter === 3).map(factRow)}
                  </div>
                ) : (
                  <div style={{ ...sectionCard, opacity: 0.92 }}>
                    {chapterHead("Chapter 3: Your First Date", "Coming soon")}
                    <div style={{ color: ui.glassMuted, letterSpacing: "0.2em", fontWeight: theme.weight.semibold }}>???</div>
                  </div>
                )}
              </>
            ) : (
              <>
                <div style={sectionCard}>
                  {chapterHead("Chapter 1: First Impressions", "Your café date")}
                  {c1 && c1Ending ? (
                    <>
                      {paragraphs(ch1Brief(cx, c1))}
                      <div style={{ display: "flex", flexDirection: "column", gap: 6, paddingTop: 4 }}>
                        {stat("Ending", c1.over ? "Ended early" : c1Ending.title)}
                        {stat("Hearts", `${formatHearts(c1.half)} / ${HEART_COUNT}`)}
                        {c1.over ? null : stat("Her number", c1.half >= UNLOCK_HALF_HEARTS ? "Got it" : "Not this time")}
                      </div>
                    </>
                  ) : (
                    <div style={{ color: ui.glassMuted }}>Not played yet. Finish First Impressions to see how it went.</div>
                  )}
                </div>
                <div style={sectionCard}>
                  {chapterHead("Chapter 2", "Texting after the date")}
                  {c2 ? (
                    <>
                      {paragraphs(ch2Brief(cx.id, c2, cxLoc))}
                      <div style={{ display: "flex", flexDirection: "column", gap: 6, paddingTop: 4 }}>
                        {stat("Ending", tierName)}
                        {stat("Hearts", `${formatHearts(c2.half)} / ${HEART_COUNT}`)}
                        {c2.over ? null : stat("Second date", cxLoc ?? "Not chosen")}
                      </div>
                    </>
                  ) : (
                    <div style={{ color: ui.glassMuted }}>
                      {cxCh2Open ? "Not played yet. Finish Chapter 2 to see how it went." : "Locked. Get 5+ hearts in First Impressions to unlock it."}
                    </div>
                  )}
                </div>
                {cxScript3 ? (
                  <div style={sectionCard}>
                    {chapterHead("Chapter 3: Your First Date", cxScript3.placeTitle)}
                    {c3 ? (
                      <>
                        {paragraphs(ch3Brief(cx.id, c3))}
                        <div style={{ display: "flex", flexDirection: "column", gap: 6, paddingTop: 4 }}>
                          {stat("Ending", c3.over ? "Ended early" : c3.end ? cxScript3.endings[c3.end].title : "Unfinished")}
                          {stat("Hearts", `${formatHearts(c3.half)} / ${CH3_HEART_COUNT}`)}
                          {c3.over || !c3.end ? null : stat("Goodnight", cxScript3.endings[c3.end].badge)}
                        </div>
                      </>
                    ) : (
                      <div style={{ color: ui.glassMuted }}>
                        {cxCh3Open
                          ? "Not played yet. Finish Chapter 3 to see how it went."
                          : c2 && !c2.over && cxLoc
                            ? `Your date at ${lcPlace(cxLoc)} is coming soon. Pick ${cxScript3.place} in Chapter 2 to play Chapter 3 now.`
                            : `Locked. Finish Chapter 2 and pick ${cxScript3.place} to unlock it.`}
                      </div>
                    )}
                  </div>
                ) : (
                  <div style={{ ...sectionCard, opacity: 0.92 }}>
                    {chapterHead("Chapter 3: Your First Date", "Coming soon")}
                    <div style={{ color: ui.glassMuted }}>Nothing to recap yet.</div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      );
    }
  }

  if (chaptersFor) {
    const cc = CHARACTERS.find((x) => x.id === chaptersFor) ?? null;
    if (cc) {
      const ch2Open = !!chapter2Unlocked[cc.id];
      const ccAccent = darkMode && DARK_ACCENTS[cc.id] ? DARK_ACCENTS[cc.id].accent : cc.palette.accent;
      const secondDate = ch2LocationName(cc.id, ch2Locations[cc.id]);
      const openChapter2 = () => openChapter2For(cc.id);
      const ccRec: CharRecords = records[cc.id] ?? {};
      const rowBase: CSSProperties = {
        width: "100%",
        boxSizing: "border-box",
        display: "flex",
        alignItems: "center",
        gap: 12,
        minHeight: 76,
        padding: "12px 14px",
        borderRadius: theme.radius.xl,
        border: `1px solid ${ui.glassBorder}`,
        background: ui.glassBg,
        color: ui.glassText,
        boxShadow: "0 6px 18px rgba(20, 10, 5, 0.22)",
        textAlign: "left",
        fontFamily: "inherit",
      };
      const badge = (n: string, locked: boolean): ReactNode => (
        <div
          aria-hidden="true"
          style={{
            flex: "0 0 auto",
            width: 44,
            height: 44,
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: theme.weight.semibold,
            fontSize: theme.font.heading3.fontSize,
            background: locked ? ui.lockedBg : ccAccent,
            color: locked ? ui.lockedText : "#FFF8EC",
            border: locked ? `1px solid ${ui.lockedBorder}` : "none",
          }}
        >
          {n}
        </div>
      );
      const statusPill = (text: string, locked: boolean): ReactNode => (
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            padding: "3px 10px",
            borderRadius: theme.radius.full,
            border: `1px solid ${locked ? ui.lockedBorder : ccAccent}`,
            background: locked ? ui.lockedBg : "transparent",
            color: locked ? ui.lockedText : ccAccent,
            fontSize: theme.font.subtext.fontSize,
            fontWeight: theme.weight.medium,
            whiteSpace: "nowrap",
          }}
        >
          {locked ? <LockIcon open={false} color={ui.lockedText} /> : null}
          {text}
        </span>
      );
      return (
        <div style={fullScreen}>
          {cafeBackdrop(ui.menuOverlay)}
          <div
            style={{
              position: "relative",
              zIndex: 1,
              width: "100%",
              maxWidth: 560,
              boxSizing: "border-box",
              padding: "calc(16px + env(safe-area-inset-top)) calc(12px + env(safe-area-inset-right)) calc(28px + env(safe-area-inset-bottom)) calc(12px + env(safe-area-inset-left))",
              display: "flex",
              flexDirection: "column",
              gap: 14,
            }}
          >
            <button
              type="button"
              onClick={() => setChaptersFor(null)}
              style={{
                alignSelf: "flex-start",
                background: "none",
                border: "none",
                padding: "8px 4px",
                minHeight: 44,
                ...small,
                color: "#FFF4E6",
                textShadow: "0 1px 3px rgba(20, 10, 5, 0.7)",
                cursor: "pointer",
                fontFamily: "inherit",
                textDecoration: "underline",
              }}
            >
              ‹ Back
            </button>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: "50%",
                  overflow: "hidden",
                  flex: "0 0 auto",
                  border: `2px solid ${ccAccent}`,
                  background: darkMode && DARK_ACCENTS[cc.id] ? DARK_ACCENTS[cc.id].tint : cc.palette.tint,
                }}
              >
                <img
                  src={neutralPortrait(cc.id)}
                  alt=""
                  style={{ display: "block", width: "100%", height: "150%", objectFit: "cover", objectPosition: "50% 0%" }}
                />
              </div>
              <h2
                style={{
                  margin: 0,
                  color: "#FFF9F2",
                  textShadow: "0 2px 6px rgba(20, 10, 5, 0.7)",
                  fontSize: theme.font.heading2.fontSize,
                  lineHeight: theme.font.heading2.lineHeight,
                  fontWeight: theme.weight.semibold,
                }}
              >
                {`${cc.name}'s chapters`}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => startDate(cc.id)}
              style={{ ...rowBase, cursor: "pointer" }}
            >
              {badge("1", false)}
              <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 3 }}>
                <div style={{ fontWeight: theme.weight.semibold, fontSize: theme.font.heading3.fontSize }}>Chapter 1: First Impressions</div>
                <div style={{ ...small, color: ui.glassMuted }}>Your café date</div>
                <div>{statusPill(ccRec.c1 ? (ccRec.c1.over ? "Unlocked · Ended early" : "Unlocked · Played") : "Unlocked", false)}</div>
              </div>
              <span
                style={{
                  flex: "0 0 auto",
                  padding: "8px 16px",
                  borderRadius: theme.radius.full,
                  background: ui.caramelBg,
                  color: ui.caramelText,
                  fontWeight: theme.weight.semibold,
                  fontSize: theme.font.subtext.fontSize,
                }}
              >
                {ccRec.c1 ? "Replay ›" : "Play ›"}
              </span>
            </button>

            {ch2Open ? (
              <button type="button" onClick={openChapter2} style={{ ...rowBase, cursor: "pointer" }}>
                {badge("2", false)}
                <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 3 }}>
                  <div style={{ fontWeight: theme.weight.semibold, fontSize: theme.font.heading3.fontSize }}>Chapter 2</div>
                  <div style={{ ...small, color: ui.glassMuted }}>Texting after the date</div>
                  <div>{statusPill(ccRec.c2 ? (ccRec.c2.ghost ? "Unlocked · Ghosted" : ccRec.c2.over ? "Unlocked · Ended early" : "Unlocked · Played") : "Unlocked", false)}</div>
                </div>
                <span
                  style={{
                    flex: "0 0 auto",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                    padding: "8px 16px",
                    borderRadius: theme.radius.full,
                    background: ui.caramelBg,
                    color: ui.caramelText,
                    fontWeight: theme.weight.semibold,
                    fontSize: theme.font.subtext.fontSize,
                  }}
                >
                  <LockIcon open color={ui.caramelText} />
                  {ccRec.c2 ? "Replay ›" : "Play ›"}
                </span>
              </button>
            ) : (
              <div style={{ ...rowBase, opacity: 0.92 }} aria-disabled="true">
                {badge("2", true)}
                <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 5, alignItems: "flex-start" }}>
                  <div style={{ fontWeight: theme.weight.semibold, fontSize: theme.font.heading3.fontSize }}>Chapter 2</div>
                  <div style={{ ...small, color: ui.glassMuted }}>Texting after the date</div>
                  {statusPill("Locked · Get 5+ hearts in First Impressions", true)}
                </div>
              </div>
            )}

            {ch3Ready(cc.id, records, ch2Locations) ? (
              <button type="button" onClick={() => startCh3(cc.id)} style={{ ...rowBase, cursor: "pointer" }}>
                {badge("3", false)}
                <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 3 }}>
                  <div style={{ fontWeight: theme.weight.semibold, fontSize: theme.font.heading3.fontSize }}>Chapter 3: Your First Date</div>
                  <div style={{ ...small, color: ui.glassMuted }}>{secondDate ? `Second date: ${secondDate}` : "Your second date"}</div>
                  <div>{statusPill(ccRec.c3 ? (ccRec.c3.over ? "Unlocked · Ended early" : "Unlocked · Played") : "Unlocked", false)}</div>
                </div>
                <span
                  style={{
                    flex: "0 0 auto",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                    padding: "8px 16px",
                    borderRadius: theme.radius.full,
                    background: ui.caramelBg,
                    color: ui.caramelText,
                    fontWeight: theme.weight.semibold,
                    fontSize: theme.font.subtext.fontSize,
                  }}
                >
                  <LockIcon open color={ui.caramelText} />
                  {ccRec.c3 ? "Replay ›" : "Play ›"}
                </span>
              </button>
            ) : (
              <div style={{ ...rowBase, opacity: 0.92 }} aria-disabled="true">
                {badge("3", true)}
                <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 5, alignItems: "flex-start" }}>
                  <div style={{ fontWeight: theme.weight.semibold, fontSize: theme.font.heading3.fontSize }}>Chapter 3: Your First Date</div>
                  <div style={{ ...small, color: ui.glassMuted }}>
                    {secondDate ? `Second date: ${secondDate}` : "Your second date"}
                  </div>
                  {statusPill(
                    !CH3_SCRIPTS[cc.id]
                      ? "Coming soon"
                      : ccRec.c2 && !ccRec.c2.over && secondDate
                        ? "Coming soon for this date"
                        : "Locked · Finish Chapter 2",
                    true,
                  )}
                  {CH3_SCRIPTS[cc.id] && ccRec.c2 && !ccRec.c2.over && secondDate ? (
                    <div style={{ ...small, color: ui.glassMuted }}>{`The ${CH3_SCRIPTS[cc.id].place.replace(/^the /, "")} date is playable now. Replay Chapter 2 to pick it.`}</div>
                  ) : null}
                </div>
              </div>
            )}
          </div>
        </div>
      );
    }
  }

  if (!character) {
    const selectSolid: CSSProperties = {
      flex: "1 1 0",
      minWidth: 0,
      minHeight: 42,
      padding: "6px 4px",
      borderRadius: theme.radius.full,
      border: "none",
      background: ui.caramelBg,
      color: ui.caramelText,
      fontFamily: "inherit",
      fontSize: 15,
      fontWeight: theme.weight.semibold,
      cursor: "pointer",
      boxShadow: "0 2px 6px rgba(20, 10, 5, 0.22)",
    };
    const selectOutline: CSSProperties = {
      flex: "1 1 0",
      minWidth: 0,
      minHeight: 42,
      padding: "6px 4px",
      borderRadius: theme.radius.full,
      border: `1.5px solid ${ui.glassText}`,
      background: "transparent",
      color: ui.glassText,
      fontFamily: "inherit",
      fontSize: 15,
      fontWeight: theme.weight.medium,
      cursor: "pointer",
    };
    return (
      <div style={fullScreen}>
        {cafeBackdrop(ui.menuOverlay)}
        <div
          style={{
            position: "relative",
            zIndex: 1,
            width: "100%",
            maxWidth: 560,
            boxSizing: "border-box",
            maxHeight: "100dvh",
            overflowY: "auto",
            padding: "calc(16px + env(safe-area-inset-top)) calc(12px + env(safe-area-inset-right)) calc(28px + env(safe-area-inset-bottom)) calc(12px + env(safe-area-inset-left))",
            display: "flex",
            flexDirection: "column",
            gap: 14,
          }}
        >
        <button
          type="button"
          onClick={() => setOnTitle(true)}
          style={{
            alignSelf: "flex-start",
            background: "none",
            border: "none",
            padding: "8px 4px",
            minHeight: 44,
            ...small,
            color: "#FFF4E6",
            textShadow: "0 1px 3px rgba(20, 10, 5, 0.7)",
            cursor: "pointer",
            fontFamily: "inherit",
            textDecoration: "underline",
          }}
        >
          ‹ Title
        </button>
        <h2
          style={{
            margin: 0,
            color: "#FFF9F2",
            textShadow: "0 2px 6px rgba(20, 10, 5, 0.7)",
            fontSize: theme.font.heading2.fontSize,
            lineHeight: theme.font.heading2.lineHeight,
            fontWeight: theme.weight.semibold,
          }}
        >
          Who's joining you today?
        </h2>
        {CHARACTERS.map((c) => (
          <div
            key={c.id}
            style={{
              ...card,
              flexDirection: "column",
              alignItems: "stretch",
              gap: 10,
              textAlign: "left",
              fontFamily: "inherit",
              color: ui.glassText,
              width: "100%",
              boxSizing: "border-box",
              padding: 10,
              flexShrink: 0,
              overflow: "hidden",
              background: ui.glassBg,
              border: `1px solid ${ui.glassBorder}`,
              boxShadow: "0 6px 18px rgba(20, 10, 5, 0.25)",
            }}
          >
            <div style={{ display: "flex", flexDirection: "row", alignItems: "stretch", gap: 14 }}>
            <div
              style={{
                position: "relative",
                flex: "0 0 30%",
                minWidth: 88,
                borderRadius: theme.radius.lg,
                overflow: "hidden",
                background: darkMode && DARK_ACCENTS[c.id] ? DARK_ACCENTS[c.id].tint : c.palette.tint,
              }}
            >
              <div style={{ display: "flex", justifyContent: "center", alignItems: "flex-end", height: "100%" }}>
                <Portrait character={c} expr="neutral" width="96%" />
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 3, minWidth: 0, padding: "4px 4px 4px 0" }}>
              <div style={{ fontSize: theme.font.heading3.fontSize, lineHeight: theme.font.heading3.lineHeight, fontWeight: theme.weight.semibold }}>
                {c.name}
              </div>
              <div style={{ ...small, color: ui.glassText }}>{c.tagline}</div>
              <div style={{ ...small, color: ui.glassMuted }}>{c.blurb}</div>
            </div>
            </div>
            <div style={{ display: "flex", flexDirection: "row", gap: 6, marginTop: 2 }}>
              <button type="button" onClick={() => startDate(c.id)} style={selectSolid}>
                Start
              </button>
              <button type="button" onClick={() => setChaptersFor(c.id)} aria-label={`${c.name}'s chapters`} style={selectOutline}>
                Chapters
              </button>
              <button
                type="button"
                onClick={() => {
                  setCodexTab("bio");
                  setCodexFor(c.id);
                }}
                aria-label={`${c.name}'s codex`}
                style={selectOutline}
              >
                Codex
              </button>
            </div>
            {numberReceived[c.id] ? (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                  padding: "4px 10px",
                  color: ui.phone,
                  fontSize: theme.font.subtext.fontSize,
                  fontWeight: theme.weight.medium,
                }}
              >
                <PhoneIcon color={ui.phone} />
                Got her number
              </div>
            ) : null}
            {ch2LocationName(c.id, ch2Locations[c.id]) ? (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                  padding: "2px 10px 4px",
                  color: ui.phone,
                  fontSize: theme.font.subtext.fontSize,
                  fontWeight: theme.weight.medium,
                }}
              >
                {`Second date: ${ch2LocationName(c.id, ch2Locations[c.id])}`}
              </div>
            ) : null}
          </div>
        ))}

        </div>
      </div>
    );
  }

  const beats = character.beats;
  const beat = beats[Math.min(beatIndex, beats.length - 1)];
  const totalMoments = beats.length;

  const advance = () => {
    if (broken >= MAX_BROKEN) {
      // Third broken heart: she leaves. No achievements, unlocks or numbers; the run is recorded as ended early.
      setGameOver(true);
      setRecords((prev) => ({
        ...prev,
        [character.id]: { ...prev[character.id], c1: { picks: ch1Picks, drink: ch1Drink, half: affection, over: true } },
      }));
      setReply(null);
      setLastDelta(null);
      setReplyExpr(null);
      setDrinkBase(null);
      setDrinkExtra(null);
      setNarrationDone(false);
      return;
    }
    if (beatIndex + 1 >= beats.length) {
      setFinished(true);
      setRecords((prev) => ({ ...prev, [character.id]: { ...prev[character.id], c1: { picks: ch1Picks, drink: ch1Drink, half: affection } } }));
      // Any Chapter 1 ending counts as completing Chapter 1, whatever the score.
      unlockAchievements(character.id, affection >= MAX_HALF_HEARTS && PERFECT_ENDINGS[character.id] ? ["ch1", "perfect"] : "ch1");
      if (affection >= UNLOCK_HALF_HEARTS) {
        // Unlocks and phone numbers never go away after a worse later run.
        setChapter2Unlocked((prev) => (prev[character.id] ? prev : { ...prev, [character.id]: true }));
        setNumberReceived((prev) => (prev[character.id] ? prev : { ...prev, [character.id]: true }));
      }
    } else {
      setBeatIndex(beatIndex + 1);
    }
    setReply(null);
    setLastDelta(null);
    setReplyExpr(null);
    setDrinkBase(null);
    setDrinkExtra(null);
    setNarrationDone(false);
  };

  // A negative pick at 0 hearts adds a broken heart instead of subtracting.
  const applyDelta = (delta: number) => {
    const half = halfHeartsFor(delta);
    if (half < 0 && affection <= 0) {
      setBroken((b) => b + 1);
      setLastBroken(true);
    } else {
      setAffection(clamp(affection + half));
      setLastBroken(false);
    }
  };

  const pickChoice = (choice: Choice) => {
    if (reply !== null) return;
    setCh1Picks((prev) => withPick(prev, beatIndex, beat.choices.indexOf(choice)));
    unlockFacts(character.id, 1, beatIndex);
    applyDelta(choice.delta);
    setReply(choice.reply);
    setLastDelta(choice.delta);
    setReplyExpr(choice.expr ?? (choice.delta > 0 ? "happy" : choice.delta === 0 ? "neutral" : "awkward"));
  };

  const serveDrink = () => {
    if (drinkBase === null || drinkExtra === null || reply !== null) return;
    const d = character.drink;
    setCh1Drink(`${drinkBase}|${drinkExtra}`);
    const baseOk = drinkBase === d.favoriteBase;
    const extraOk = drinkExtra === d.favoriteExtra;
    const delta = baseOk && extraOk ? 3 : baseOk || extraOk ? 1 : -1;
    const text = baseOk && extraOk ? d.perfect : baseOk || extraOk ? d.close : d.miss;
    applyDelta(delta);
    setReply(text);
    setLastDelta(delta);
    setReplyExpr(delta > 0 ? "happy" : "awkward");
  };

  const stageBg: Bg = beat.bg ?? character.bg;
  const expr: Expr = replyExpr ?? beat.expr ?? moodExpr(affection);

  // ---- Full-screen Chapter 1 date / ending layout (scene fills the screen, UI is overlaid) ----
  const fsRoot: CSSProperties = {
    position: "relative",
    width: "100%",
    height: "100dvh",
    minHeight: 560,
    boxSizing: "border-box",
    overflow: "hidden",
    fontFamily: theme.font.family,
    color: ui.text,
    backgroundColor: "#3A2418",
  };
  const fsColumn: CSSProperties = {
    position: "relative",
    width: "100%",
    maxWidth: 560,
    height: "100%",
    margin: "0 auto",
  };
  const fsHudPill: CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: 8,
    minHeight: 36,
    padding: "5px 12px",
    borderRadius: theme.radius.full,
    background: "rgba(28, 17, 10, 0.58)",
    border: "1px solid rgba(255, 236, 210, 0.18)",
    boxShadow: "0 2px 10px rgba(20, 10, 5, 0.25)",
    boxSizing: "border-box",
  };
  const fsPanelBg = darkMode ? "rgba(34, 22, 15, 0.82)" : "rgba(255, 248, 236, 0.88)";
  const fsPanelBorder = darkMode ? "rgba(224, 168, 104, 0.30)" : "rgba(255, 255, 255, 0.6)";
  const fsPanelText = darkMode ? "#F6EBD9" : "#3A2A22";
  const fsPanelMuted = darkMode ? "#D8C3AA" : "#6B5648";
  const fsChoiceBg = darkMode ? "rgba(30, 19, 13, 0.80)" : "rgba(255, 248, 236, 0.90)";
  const fsChoiceBorder = darkMode ? "rgba(224, 168, 104, 0.38)" : "rgba(255, 255, 255, 0.7)";
  const fsBubbleBg = darkMode ? "rgba(255, 246, 232, 0.94)" : "rgba(255, 253, 248, 0.96)";
  const fsBubbleText = "#3A2A22";
  const fsBubbleLabel = "#7A6452";
  const fsChoice = (selected: boolean): CSSProperties => ({
    display: "block",
    width: "100%",
    textAlign: "center",
    minHeight: 46,
    padding: "11px 18px",
    borderRadius: 26,
    border: `${selected ? 2.5 : 1.5}px solid ${selected ? accent : fsChoiceBorder}`,
    background: selected ? (darkMode ? "#5A3D28" : "#FBE3C4") : fsChoiceBg,
    color: fsPanelText,
    fontFamily: "inherit",
    fontSize: theme.font.body1.fontSize,
    lineHeight: theme.font.body1.lineHeight,
    cursor: "pointer",
    boxSizing: "border-box",
    boxShadow: "0 3px 12px rgba(20, 10, 5, 0.22)",
    backdropFilter: "blur(10px)",
    WebkitBackdropFilter: "blur(10px)",
  });
  const fsPrimary: CSSProperties = {
    ...fsChoice(false),
    background: darkMode ? "#E0A868" : "#2E2823",
    color: darkMode ? "#2A1A10" : "#FFFFFF",
    border: "none",
    fontWeight: theme.weight.medium,
  };
  const fsPanel: CSSProperties = {
    width: "100%",
    boxSizing: "border-box",
    borderRadius: 20,
    border: `1px solid ${fsPanelBorder}`,
    background: fsPanelBg,
    padding: "10px 14px",
    display: "flex",
    flexDirection: "column",
    gap: 6,
    color: fsPanelText,
    boxShadow: "0 8px 24px rgba(20, 10, 5, 0.30)",
    backdropFilter: "blur(12px)",
    WebkitBackdropFilter: "blur(12px)",
  };
  const fsBubble: CSSProperties = {
    width: "100%",
    boxSizing: "border-box",
    padding: "8px 12px",
    borderRadius: 16,
    background: fsBubbleBg,
    color: fsBubbleText,
  };
  const fsTopHud = (momentText: string) => (
    <div
      style={{
        position: "absolute",
        top: "calc(44px + env(safe-area-inset-top))",
        left: 12,
        right: 12,
        zIndex: 5,
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: 8,
        pointerEvents: "none",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 4, minWidth: 0 }}>
        <div style={fsHudPill}>
          <span
            style={{
              fontWeight: theme.weight.semibold,
              fontSize: theme.font.heading3.fontSize,
              lineHeight: 1.2,
              color: DARK_ACCENTS[character.id]?.accent ?? accent,
              textShadow: "0 1px 3px rgba(20, 10, 5, 0.6)",
              whiteSpace: "nowrap",
            }}
          >
            {character.name}
          </span>
          <Hearts value={affection} color={DARK_ACCENTS[character.id]?.accent ?? accent} empty="rgba(255, 240, 220, 0.38)" />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, paddingLeft: 12 }}>
          {broken > 0 ? (
            <span style={{ ...fsHudPill, minHeight: 26, padding: "2px 8px" }}>
              <BrokenHearts count={broken} color="#FF8A7A" size={18} />
            </span>
          ) : null}
          <span
            style={{
              ...small,
              fontSize: 11,
              color: "#FFF4E6",
              textShadow: "0 1px 3px rgba(20, 10, 5, 0.8)",
            }}
          >
            {momentText}
          </span>
        </div>
      </div>
      <button
        type="button"
        onClick={backToMenu}
        aria-label="Leave the café"
        style={{
          ...fsHudPill,
          pointerEvents: "auto",
          cursor: "pointer",
          fontFamily: "inherit",
          fontSize: theme.font.subtext.fontSize,
          color: "#FFF4E6",
          padding: "5px 14px",
        }}
      >
        ‹ Leave
      </button>
    </div>
  );
  const fsCharacter = (e: Expr) => (
    <div
      aria-hidden="false"
      style={{
        position: "absolute",
        left: "50%",
        transform: "translateX(-50%)",
        top: "calc(78px + env(safe-area-inset-top))",
        width: "125%",
        zIndex: 2,
        pointerEvents: "none",
      }}
    >
      <ClosePortrait character={character} expr={e} />
    </div>
  );
  const fsBottomDock: CSSProperties = {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 4,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: "0 12px calc(12px + env(safe-area-inset-bottom))",
    boxSizing: "border-box",
    maxHeight: "66%",
    overflow: "hidden",
    pointerEvents: "none",
  };
  const fsBottomInner: CSSProperties = {
    width: "100%",
    maxWidth: 536,
    display: "flex",
    flexDirection: "column",
    gap: 8,
    minHeight: 0,
    maxHeight: "66dvh",
    overflowY: "auto",
    pointerEvents: "auto",
    WebkitOverflowScrolling: "touch",
  };

  if (gameOver) {
    const go = GAME_OVER[character.id];
    return (
      <div style={fsRoot}>
        <FullscreenBackdrop bg={character.bg} dark={darkMode} />
        {achievementToastNode}
        <div style={fsColumn}>
          {fsCharacter("awkward")}
          {fsTopHud("Game over")}
          <div
            style={{
              ...fsBottomDock,
              maxHeight: "86%",
              paddingBottom:
                achievementToast && achievementToast.length > 0
                  ? "calc(104px + env(safe-area-inset-bottom))"
                  : "calc(12px + env(safe-area-inset-bottom))",
            }}
          >
            <div style={{ ...fsBottomInner, maxHeight: "86dvh", overflowY: "hidden" }}>
              <div style={{ ...fsPanel, gap: 10, flex: "1 1 auto", minHeight: 0, overflowY: "auto" }}>
                <div style={{ display: "flex", justifyContent: "center" }}>
                  <div
                    style={{
                      padding: "4px 12px",
                      borderRadius: theme.radius.full,
                      background: darkMode ? "rgba(240, 138, 120, 0.22)" : "rgba(178, 58, 44, 0.12)",
                      color: darkMode ? "#F6A596" : "#A8322A",
                      fontSize: theme.font.label.fontSize,
                      fontWeight: theme.weight.semibold,
                      letterSpacing: "0.06em",
                      textTransform: "uppercase",
                    }}
                  >
                    Game over
                  </div>
                </div>
                <h2
                  style={{
                    margin: 0,
                    textAlign: "center",
                    color: fsPanelText,
                    fontSize: theme.font.heading2.fontSize,
                    lineHeight: theme.font.heading2.lineHeight,
                    fontWeight: theme.weight.semibold,
                  }}
                >
                  {go.c1.title}
                </h2>
                <p style={{ margin: 0, textAlign: "center", color: fsPanelText, lineHeight: theme.font.body1.lineHeight }}>{go.c1.text}</p>
                <div style={fsBubble}>
                  <div style={{ ...label, color: fsBubbleLabel, marginBottom: 4 }}>{character.name}</div>
                  <div style={{ fontStyle: "italic" }}>{`\u201C${go.c1.line}\u201D`}</div>
                </div>
                <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 10 }}>
                  <BrokenHearts count={broken} color={darkMode ? "#F08A78" : "#B23A2C"} size={24} />
                </div>
                <div style={{ ...small, color: fsPanelMuted, textAlign: "center" }}>
                  {`Final affection: ${formatHearts(affection)} / ${HEART_COUNT} hearts. No unlocks this time.`}
                </div>
              </div>
              <div style={{ display: "flex", gap: 10, flex: "0 0 auto" }}>
                <button type="button" style={{ ...fsPrimary, flex: "1 1 0", minWidth: 0 }} onClick={() => startDate(character.id)}>
                  Try Again
                </button>
                <button type="button" style={{ ...fsChoice(false), flex: "1 1 0", minWidth: 0 }} onClick={backToMenu}>
                  Back to Dates
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (finished) {
    const key = endingFor(affection);
    const perfect = affection >= MAX_HALF_HEARTS;
    const ending = perfect && PERFECT_ENDINGS[character.id] ? PERFECT_ENDINGS[character.id] : character.endings[key];
    const gotNumber = affection >= UNLOCK_HALF_HEARTS;
    const gift = NUMBER_GIFTS[character.id];
    const endingExpr: Expr = perfect || key === "great" ? "happy" : affection >= 6 ? "neutral" : "awkward";
    const endStage = `${runSeed}|${character.id}|end`;
    const endAllTyped = typedCount(endStage) >= 2;
    return (
      <div style={fsRoot} onClick={() => skipNow(!endAllTyped, endStage)}>
        <FullscreenBackdrop bg={character.bg} dark={darkMode} />
        <div style={fsColumn}>
          {fsCharacter(endingExpr)}
          {fsTopHud("The end")}
          <div
            style={{
              ...fsBottomDock,
              maxHeight: "86%",
              // Leave room for the achievement toast, which sits at the bottom of the ending screen.
              paddingBottom:
                achievementToast && achievementToast.length > 0 && endAllTyped
                  ? `calc(${104 + 22 * (achievementToast.length - 1)}px + env(safe-area-inset-bottom))`
                  : "calc(12px + env(safe-area-inset-bottom))",
            }}
          >
            <div style={{ ...fsBottomInner, maxHeight: "86dvh", overflowY: "hidden" }}>
              <div style={{ ...fsPanel, gap: 10, flex: "1 1 auto", minHeight: 0, overflowY: "auto" }}>
                <div style={{ display: "flex", justifyContent: "center" }}>
                  <div
                    style={{
                      padding: "4px 12px",
                      borderRadius: theme.radius.full,
                      background: darkMode ? "rgba(224, 168, 104, 0.22)" : "rgba(168, 101, 58, 0.14)",
                      color: fsPanelMuted,
                      fontSize: theme.font.label.fontSize,
                      fontWeight: theme.weight.semibold,
                      letterSpacing: "0.06em",
                      textTransform: "uppercase",
                    }}
                  >
                    {perfect ? "Perfect date" : key === "great" ? "Great date" : "Friendzoned ending"}
                  </div>
                </div>
                <h2
                  style={{
                    margin: 0,
                    textAlign: "center",
                    color: fsPanelText,
                    fontSize: theme.font.heading2.fontSize,
                    lineHeight: theme.font.heading2.lineHeight,
                    fontWeight: theme.weight.semibold,
                  }}
                >
                  {ending.title}
                </h2>
                <p style={{ margin: 0, textAlign: "center", color: fsPanelText, lineHeight: theme.font.body1.lineHeight }}>{typedSeg(endStage, 0, ending.text)}</p>
                <div style={fsBubble}>
                  <div style={{ ...label, color: darkMode ? DARK_ACCENTS[character.id]?.accent ?? accent : accent, marginBottom: 4 }}>{character.name}</div>
                  <div style={{ fontStyle: "italic" }}>{typedSeg(endStage, 1, `\u201C${ending.line}\u201D`)}</div>
                </div>
                {endAllTyped ? (
                  <div style={{ ...small, color: fsPanelMuted, textAlign: "center" }}>{`Final affection: ${formatHearts(affection)} / ${HEART_COUNT} hearts`}</div>
                ) : null}
                {endAllTyped && chapter2Unlocked[character.id] ? (
                  <div
                    style={{
                      width: "100%",
                      boxSizing: "border-box",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 8,
                      padding: "10px 14px",
                      borderRadius: theme.radius.lg,
                      background: ui.caramelBg,
                      color: ui.caramelText,
                      fontWeight: theme.weight.semibold,
                    }}
                  >
                    <LockIcon open color={ui.caramelText} />
                    {affection >= UNLOCK_HALF_HEARTS ? "Chapter 2 unlocked!" : "Chapter 2 is unlocked"}
                  </div>
                ) : null}
                {endAllTyped && gotNumber && gift ? (
                  <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 12, marginTop: 4 }}>
                    <p style={{ margin: 0, lineHeight: theme.font.body1.lineHeight, textAlign: "left", color: fsPanelText }}>
                      {perfect ? gift.perfectMoment : gift.moment}
                    </p>
                    <NapkinCard name={character.name} phone={gift.phone} heart={perfect} accent={accent} ui={ui} />
                    <div style={fsBubble}>
                      <div style={{ ...label, color: darkMode ? DARK_ACCENTS[character.id]?.accent ?? accent : accent, marginBottom: 4 }}>{character.name}</div>
                      <div style={{ fontStyle: "italic" }}>“{perfect ? gift.perfectLine : gift.line}”</div>
                    </div>
                  </div>
                ) : null}
              </div>
              {endAllTyped ? (
                <>
              <div style={{ ...fsPanel, gap: 8, padding: "10px 12px", flex: "0 0 auto" }}>
                {saveCodeBox(`Save code for ${character.name} \u00B7 First Impressions`, {
                  text: fsPanelText,
                  muted: fsPanelMuted,
                  fieldBg: darkMode ? "rgba(20, 12, 8, 0.55)" : "rgba(255, 255, 255, 0.75)",
                  border: fsChoiceBorder,
                  btnBg: darkMode ? "#E0A868" : "#2E2823",
                  btnText: darkMode ? "#2A1A10" : "#FFFFFF",
                })}
              </div>
              <div style={{ display: "flex", gap: 10, alignItems: "flex-start", flex: "0 0 auto", ...lockStyle }}>
                <div style={{ flex: "1 1 0", minWidth: 0, display: "flex", flexDirection: "column", gap: 4 }}>
                  <button
                    type="button"
                    disabled={!chapter2Unlocked[character.id]}
                    aria-disabled={!chapter2Unlocked[character.id]}
                    style={{
                      ...fsPrimary,
                      opacity: chapter2Unlocked[character.id] ? 1 : 0.5,
                      cursor: chapter2Unlocked[character.id] ? "pointer" : "not-allowed",
                    }}
                    onClick={() => {
                      const id = character.id;
                      backToMenu();
                      openChapter2For(id);
                    }}
                  >
                    Continue Story
                  </button>
                  {!chapter2Unlocked[character.id] ? (
                    <div
                      style={{
                        ...small,
                        textAlign: "center",
                        color: "#FFF4E6",
                        textShadow: "0 1px 3px rgba(20, 10, 5, 0.8)",
                        fontWeight: theme.weight.medium,
                      }}
                    >
                      Need 5+ hearts
                    </div>
                  ) : null}
                </div>
                <button type="button" style={{ ...fsChoice(false), flex: "1 1 0", minWidth: 0 }} onClick={backToMenu}>
                  Back to Dates
                </button>
              </div>
                </>
              ) : null}
            </div>
          </div>
        </div>
        {achievementToastNode}
      </div>
    );
  }

  const showingReply = reply !== null;
  const hasNarration = (beat.scene ?? "").trim().length > 0;
  const showNarrationStep = hasNarration && !narrationDone && !showingReply;
  const isDrink = beat.drink === true;
  const d = character.drink;
  const momentKey = `${runSeed}|${character.id}|${beatIndex}`;
  const shownChoices = seededShuffle(beat.choices, hashString(`${momentKey}|choices`));
  const shownBases = seededShuffle(d.bases, hashString(`${momentKey}|bases`));
  const shownExtras = seededShuffle(d.extras, hashString(`${momentKey}|extras`));

  // Typewriter: what is typed at this stage. Choices and buttons only pop in once every line is done.
  const typeStage = `${momentKey}|${showNarrationStep ? "narr" : showingReply ? "reply" : "line"}`;
  const warmText =
    showingReply && beatIndex === totalMoments - 1 && affection >= 14 && WARM_LAST_MOMENTS[character.id]
      ? WARM_LAST_MOMENTS[character.id]
      : null;
  const typeSegments: string[] = showNarrationStep
    ? [beat.scene]
    : showingReply
      ? [reply ?? "", ...(warmText ? [warmText] : [])]
      : [...(beat.line ? [`\u201C${beat.line}\u201D`] : []), ...(isDrink ? [d.question] : [])];
  const allTyped = typedCount(typeStage) >= typeSegments.length;

  return (
    <div style={fsRoot} onClick={() => skipNow(!allTyped, typeStage)}>
      <FullscreenBackdrop bg={stageBg} dark={darkMode} />
      <div style={fsColumn}>
        {fsCharacter(expr)}
        {fsTopHud(`Moment ${beatIndex + 1} of ${totalMoments} · ${moodFor(affection)}`)}
        <div style={fsBottomDock}>
          <div style={fsBottomInner}>
            <div style={{ ...fsPanel, flex: "0 1 auto", minHeight: 0, overflowY: "auto" }}>
              {showNarrationStep ? (
                <p style={{ margin: 0, ...small, fontSize: 13, lineHeight: 1.45, color: fsPanelText, fontStyle: "italic" }}>
                  {typedSeg(typeStage, 0, typeSegments[0])}
                </p>
              ) : showingReply ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <div style={fsBubble}>
                    <div style={{ ...label, color: fsBubbleLabel, marginBottom: 4 }}>{character.name}</div>
                    <p style={{ margin: 0, fontSize: theme.font.body1.fontSize, lineHeight: theme.font.body1.lineHeight }}>
                      {typedSeg(typeStage, 0, typeSegments[0])}
                    </p>
                  </div>
                  {warmText ? (
                    <p style={{ margin: 0, fontStyle: "italic", color: accent, lineHeight: theme.font.body1.lineHeight }}>
                      {typedSeg(typeStage, 1, warmText)}
                    </p>
                  ) : null}
                  {lastDelta !== null && allTyped ? (
                    <div
                      style={{
                        alignSelf: "flex-start",
                        padding: "3px 10px",
                        borderRadius: theme.radius.full,
                        background: lastBroken
                          ? darkMode ? "rgba(240, 138, 120, 0.22)" : "rgba(178, 58, 44, 0.12)"
                          : lastDelta > 0 ? tint : darkMode ? "rgba(255, 236, 210, 0.10)" : "rgba(90, 60, 40, 0.08)",
                        ...small,
                        color: lastBroken ? (darkMode ? "#F6A596" : "#A8322A") : fsPanelText,
                        fontWeight: lastBroken ? theme.weight.semibold : undefined,
                      }}
                    >
                      {lastBroken ? `Broken heart (${broken} of ${MAX_BROKEN})` : `${deltaLabel(lastDelta)} (${signedHearts(lastDelta)})`}
                    </div>
                  ) : null}
                </div>
              ) : (
                <>
                  {beat.line ? (
                    <div style={fsBubble}>
                      <div style={{ ...label, color: fsBubbleLabel, marginBottom: 3 }}>{character.name}</div>
                      <p style={{ margin: 0, fontSize: theme.font.body1.fontSize, lineHeight: theme.font.body1.lineHeight }}>
                        {typedSeg(typeStage, 0, typeSegments[0])}
                      </p>
                    </div>
                  ) : null}
                  {isDrink ? (
                    <p style={{ margin: 0, ...small, color: fsPanelMuted }}>{typedSeg(typeStage, typeSegments.length - 1, d.question)}</p>
                  ) : null}
                </>
              )}
            </div>

            {showNarrationStep && allTyped ? (
              <button
                type="button"
                style={{ ...fsPrimary, flex: "0 0 auto", ...lockStyle }}
                onClick={() => setNarrationDone(true)}
              >
                Continue
              </button>
            ) : null}

            {!showNarrationStep && !showingReply && !isDrink && allTyped ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 8, flex: "0 0 auto", ...lockStyle }}>
                {shownChoices.map((choice) => (
                  <button key={choice.label} type="button" style={fsChoice(false)} onClick={() => pickChoice(choice)}>
                    {choice.label}
                  </button>
                ))}
              </div>
            ) : null}

            {!showNarrationStep && !showingReply && isDrink && allTyped ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 6, flex: "0 0 auto", ...lockStyle }}>
                <div style={{ ...label, color: "#FFF4E6", textShadow: "0 1px 3px rgba(20, 10, 5, 0.8)", paddingLeft: 6 }}>Base</div>
                <div style={{ display: "flex", gap: 8 }}>
                  {shownBases.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setDrinkBase(b.id)}
                      style={{ ...fsChoice(drinkBase === b.id), flex: "1 1 0", minHeight: 40, padding: "6px 6px" }}
                    >
                      {b.name}
                    </button>
                  ))}
                </div>
                <div style={{ ...label, color: "#FFF4E6", textShadow: "0 1px 3px rgba(20, 10, 5, 0.8)", paddingLeft: 6 }}>Topping</div>
                <div style={{ display: "flex", gap: 8 }}>
                  {shownExtras.map((x) => (
                    <button
                      key={x.id}
                      type="button"
                      onClick={() => setDrinkExtra(x.id)}
                      style={{ ...fsChoice(drinkExtra === x.id), flex: "1 1 0", minHeight: 40, padding: "6px 6px" }}
                    >
                      {x.name}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={serveDrink}
                  disabled={drinkBase === null || drinkExtra === null}
                  style={{
                    ...fsPrimary,
                    background:
                      drinkBase === null || drinkExtra === null
                        ? darkMode
                          ? "rgba(224, 168, 104, 0.55)"
                          : "rgba(46, 40, 35, 0.72)"
                        : fsPrimary.background,
                    cursor: drinkBase === null || drinkExtra === null ? "default" : "pointer",
                  }}
                >
                  Serve the drink
                </button>
              </div>
            ) : null}

            {showingReply && allTyped ? (
              <button type="button" style={{ ...fsPrimary, flex: "0 0 auto", ...lockStyle }} onClick={advance}>
                {beatIndex + 1 >= beats.length && broken < MAX_BROKEN ? "See how the date ends" : "Continue"}
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
