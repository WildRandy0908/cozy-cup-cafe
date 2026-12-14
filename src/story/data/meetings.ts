import type { Expr } from "../../game/scene";

/**
 * First meetings, from chapter mode's First Impressions.
 * Spoken lines and choices are the chapter scene, with the drink moment turned into one choice
 * and the opening line eased when you meet them somewhere other than the café.
 * A choice with `flirt` is the deliberate step onto the romance track.
 */

export type MeetChoice = {
  id: string;
  label: string;
  delta: number;
  flirt?: boolean;
  reply: string;
};

export type MeetBeat = {
  scene: string;
  line: string;
  expr?: Expr;
  choices: MeetChoice[];
};

const WREN: MeetBeat[] = [
  {
    scene: "Rain taps on the café window. The espresso machine hisses, and the little bell over the door rings. Wren flutters in, shakes the raindrops from her cream and golden-tan feathers, smooths the lace collar of her black dress, and heads for the corner booth, notebook already tucked under one rust-feathered wing.",
    line: "Oh. Hi. I think I've taken your booth again. I can move, if you want.",
    expr: "neutral",
    choices: [
      { id: "w0a", label: "Keep it. You always sit facing the door, like you're keeping watch.", delta: 2, reply: "You noticed that? Wren blinks behind her round glasses. Most people don't notice things like that." },
      { id: "w0b", label: "No worries, it's anyone's booth.", delta: 1, reply: "That's kind of you. Wren nods and settles back in." },
      { id: "w0c", label: "Actually, I was saving it.", delta: -1, reply: "Oh. I'll move. Wren gathers her things a little too quickly." },
    ],
  },
  {
    scene: "You bring over a glass of water and linger by the table. Wren's notebook is open to a page of neat, tiny handwriting.",
    line: "I work in the library archives. Old letters, maps, things people forgot they saved. It's quiet work. I like it more than I probably should.",
    choices: [
      { id: "w1a", label: "What's the most interesting thing you've found?", delta: 2, reply: "A shopping list from 1911. It just said 'bread, candles, and something nice for her.' I've wondered about 'her' for months. Wren almost smiles." },
      { id: "w1b", label: "Quiet sounds nice.", delta: 1, reply: "It is. Most days." },
      { id: "w1c", label: "That sounds kind of dull.", delta: -1, reply: "People say that. Wren looks back down at her notebook." },
    ],
  },
  {
    scene: "Wren's phone buzzes on the table. She glances at it, and her expression softens.",
    line: "Sorry. That's my little brother, Pip. He's twelve and thinks I'm his personal weather service. I look after him most afternoons, so I get all the questions. He wants to know if it'll rain on Saturday for his game.",
    choices: [
      { id: "w2a", label: "Tell him I'll check the forecast too. Two opinions are better than one.", delta: 2, reply: "Wren laughs, a small surprised sound. He'd love that. He'd ask you a hundred follow-up questions." },
      { id: "w2b", label: "That's sweet that he checks in with you.", delta: 1, reply: "He does. A lot. Wren smiles down at the phone." },
      { id: "w2c", label: "Can't he just look it up himself?", delta: -1, reply: "He could. He likes asking me, though. Wren puts the phone face down." },
    ],
  },
  {
    scene: "The rain picks up outside. You lean on the counter.",
    line: "Um. Would you want to sit? If you're not busy. You seem busy. You're probably busy.",
    expr: "neutral",
    choices: [
      { id: "w3a", label: "I'm not too busy for you. Let me grab a chair.", delta: 2, reply: "Oh. Wren scoots her notebook over to make room, and the feathers by her ears fluff up." },
      { id: "w3b", label: "Sure, for a few minutes.", delta: 1, reply: "A few minutes is good. Wren smiles shyly." },
      { id: "w3c", label: "Maybe later.", delta: -1, reply: "Of course. Later. Wren goes back to her notebook." },
    ],
  },
  {
    scene: "You sit across from Wren. It's your turn to make the drinks.",
    line: "You remember everyone's order. I've been wondering what you'd guess for mine.",
    choices: [
      { id: "w4a", label: "Honey matcha.", delta: 2, reply: "Wren wraps both wings around the cup. Honey matcha. You remembered. She looks up at you, quietly delighted." },
      { id: "w4b", label: "A matcha latte, and honey on the side.", delta: 1, reply: "Oh, that's really close to my favorite. Wren takes a thoughtful sip and smiles." },
      { id: "w4c", label: "Double espresso.", delta: -1, reply: "Thank you, that's nice. Wren takes a polite sip and sets it down." },
    ],
  },
  {
    scene: "The rain has slowed to a drizzle. The café hums quietly around you.",
    line: "Can I ask you something? Do you ever feel like being quiet with someone is better than talking?",
    choices: [
      { id: "w5a", label: "With the right person, yes. This feels like that.", delta: 2, reply: "Wren's eyes soften behind her glasses. Yeah. It does." },
      { id: "w5b", label: "Sometimes. It's peaceful.", delta: 1, reply: "Peaceful. Yes, that's the word." },
      { id: "w5c", label: "Not really. Silence is awkward.", delta: -1, reply: "Oh. Wren looks down at the table. I suppose it can be." },
    ],
  },
  {
    scene: "Wren taps her pen against the notebook, then stops, as if deciding something.",
    line: "Okay, honest opinion. People always tell me I'm mysterious. I think they mean quiet. There's a difference, and it kind of bugs me.",
    choices: [
      { id: "w6a", label: "Quiet isn't mysterious. It just means you're paying attention. And you are.", delta: 2, reply: "Wren stares at you for a second, then laughs softly. Okay. You can stay." },
      { id: "w6b", label: "I get that. People label you without asking.", delta: 1, reply: "Exactly. Thank you." },
      { id: "w6c", label: "Well, you are a little mysterious.", delta: -1, reply: "Hm. Wren raises an eyebrow. Noted." },
    ],
  },
  {
    scene: "The sky outside has turned a soft gold. Wren closes her notebook and holds it to her chest.",
    line: "Today was really nice. I usually come here to be alone. I didn't want to be, today.",
    choices: [
      { id: "w7a", label: "Then let's not be alone next time either.", delta: 2, flirt: true, reply: "Wren's whole face lights up. I'd like that. A lot." },
      { id: "w7b", label: "I'm glad you stayed.", delta: 1, reply: "Me too. Very glad." },
      { id: "w7c", label: "Well, the rain kept us in.", delta: -1, reply: "Oh. Yes. The rain. Wren nods slowly." },
    ],
  },
];

const SAOIRSE: MeetBeat[] = [
  {
    scene: "Thursday evening. Fairy lights glow along the café shelves. Saoirse tunes a ukulele on the little open-mic stage, red blazer sleeves rolled up, big fluffy tail swishing lazily, then spots you.",
    line: "Well, if it isn't my favorite barista. You saved me the good stool, didn't you? Don't deny it.",
    expr: "neutral",
    choices: [
      { id: "s0a", label: "Maybe. You'll have to stick around to find out.", delta: 2, reply: "Oh, a challenge. Saoirse's ears perk up. I like people who push back." },
      { id: "s0b", label: "Good to see you, Saoirse.", delta: 1, reply: "Smooth. Very smooth. For a barista." },
      { id: "s0c", label: "I didn't save it for anyone.", delta: -1, reply: "Ouch. Okay. Saoirse shrugs, but her tail stops swishing." },
    ],
  },
  {
    scene: "After the set, Saoirse slides onto a stool, ukulele propped against the counter.",
    line: "Honest review. And don't say it was nice. Everyone says nice. I want to know what you actually thought.",
    choices: [
      { id: "s1a", label: "The slow one in the middle got me. You looked like you meant every word.", delta: 2, reply: "Saoirse blinks, caught off guard. That one's about leaving home. Nobody usually mentions it." },
      { id: "s1b", label: "You had the whole room listening.", delta: 1, reply: "I'll take it. Saoirse grins." },
      { id: "s1c", label: "It was nice.", delta: -1, reply: "Nice. Saoirse sighs. Okay, barista." },
    ],
  },
  {
    scene: "Saoirse spins a coffee stirrer between her paws, watching you.",
    line: "Can I be honest? Everyone here calls me the musician girl. Like that's all I am. Sometimes I want someone to ask me anything else.",
    choices: [
      { id: "s2a", label: "Okay. What do you do on a day when there's no show?", delta: 2, reply: "Saoirse smiles, surprised. I cook badly. I talk to my plants. I sleep until noon. Riveting, right? Thanks for asking." },
      { id: "s2b", label: "That sounds frustrating.", delta: 1, reply: "It is, a little. Thanks for getting it." },
      { id: "s2c", label: "Well, you are a musician.", delta: -1, reply: "Right. Saoirse looks away. I am." },
    ],
  },
  {
    scene: "The crowd has thinned out. Saoirse rests her chin on one paw.",
    line: "You know, I've been on the road a lot this year. Different town every week. This café is one of the few places that feels familiar.",
    expr: "neutral",
    choices: [
      { id: "s3a", label: "Then I'm glad you keep coming back. It's nicer when you're here.", delta: 2, reply: "Saoirse's smirk softens into something real. Well. Good." },
      { id: "s3b", label: "That sounds lonely.", delta: 0, reply: "It can be. Saoirse shrugs, but gently." },
      { id: "s3c", label: "Traveling sounds exciting.", delta: -1, reply: "Everyone says that. Saoirse taps the counter. It's mostly airports and beige walls." },
    ],
  },
  {
    scene: "You turn to the espresso machine. Saoirse watches your hands with interest.",
    line: "Go on, then. Surprise me. I like being surprised.",
    choices: [
      { id: "s4a", label: "Chili mocha.", delta: 2, reply: "Saoirse sips, eyes widening. A chili mocha. Sweet, bitter, and a kick. Okay, you definitely pay attention." },
      { id: "s4b", label: "Mocha, with the chili on the side.", delta: 1, reply: "Ooh, there's something here. Saoirse swirls the cup. Close to my usual." },
      { id: "s4c", label: "Herbal tea.", delta: -1, reply: "Saoirse sips and tilts her head. Bold choice. Not my bold choice, but bold." },
    ],
  },
  {
    scene: "Saoirse pulls a crumpled notebook from the pocket of her red blazer and smooths it on the counter.",
    line: "I've been writing something new. It's not finished, and it's more honest than my usual stuff. I haven't shown anyone.",
    choices: [
      { id: "s5a", label: "I'd like to hear it, but only if you want to share it.", delta: 2, reply: "I do. With you. Saoirse reads a few quiet lines, glancing up to see your face." },
      { id: "s5b", label: "What's it about?", delta: 1, reply: "Being far from home. And finding somewhere that isn't." },
      { id: "s5c", label: "Maybe when it's finished.", delta: -1, reply: "Sure. When it's finished. Saoirse tucks the notebook away." },
    ],
  },
  {
    scene: "Saoirse tells you about the plants in her apartment, counting them on her paws.",
    line: "Fourteen plants. I name all of them. The fern is Beyoncé. The cactus is Gerald. My neighbor thinks I'm odd. I think my neighbor is boring.",
    expr: "happy",
    choices: [
      { id: "s6a", label: "Why is the cactus named Gerald? I have to know.", delta: 2, reply: "Because he looks like a Gerald. Saoirse laughs so hard she snorts, then covers her muzzle with her paw." },
      { id: "s6b", label: "I'd love to meet Gerald.", delta: 1, reply: "He'd like you. He's a good judge of character." },
      { id: "s6c", label: "Naming plants is kind of weird.", delta: -1, reply: "Weird is fine by me. Saoirse raises an eyebrow." },
    ],
  },
  {
    scene: "The fairy lights flicker as the café starts to close. Saoirse slings the ukulele over one shoulder.",
    line: "So. We're closing up. Are you going to let me walk out of here without saying something good?",
    choices: [
      { id: "s7a", label: "Stay a few more minutes. I'm not ready for you to go.", delta: 2, flirt: true, reply: "Saoirse grins, then sits back down. Okay. A few more minutes." },
      { id: "s7b", label: "Same time next Thursday?", delta: 1, reply: "I'll be here." },
      { id: "s7c", label: "I should finish closing up.", delta: -1, reply: "Of course. Duty calls. Saoirse gives a little salute with one paw." },
    ],
  },
];

const VERA: MeetBeat[] = [
  {
    scene: "The gym smells like rubber and clean metal. A gray wolf finishes a set, sets the bar down without a clang, and looks you over like she's already decided whether you know what you're doing.",
    line: "New. Or new to this hour. I'm Vera. I train a few people after my own work. I don't do pep talks.",
    expr: "neutral",
    choices: [
      { id: "v0a", label: "I'm not here for a pep talk. I'll take a straight answer.", delta: 2, reply: "Good. She almost smiles. Then we might get along. The third rack sticks. Don't fight it." },
      { id: "v0b", label: "Nice to meet you. Mind if I take the bike by the window?", delta: 1, reply: "Take it. She nods at the bike. If it squeaks, it's the belt, not you." },
      { id: "v0c", label: "I don't need a trainer.", delta: -1, reply: "Didn't offer you one. Vera picks up her towel. The floor's yours." },
    ],
  },
  {
    scene: "She wipes her hands and stays, not crowding you. The radio is the same station the café plays. She doesn't mention it.",
    line: "People think strong means you don't get tired. I get tired. I just don't make it everybody's problem. You look like you already have a job that uses your hands.",
    choices: [
      { id: "v1a", label: "I work the bar at the Cozy Cup. The tired is real.", delta: 2, reply: "Then you already know the trick. She taps the bar. You stop before your form goes. Not after." },
      { id: "v1b", label: "Ask her to spot you sometime. Not as a client. As you.", delta: 1, flirt: true, reply: "Vera holds your look a second longer than she has to. Not as a client. All right. Ask me when you mean it, not when you're showing off." },
      { id: "v1c", label: "I can handle myself.", delta: -1, reply: "Most people can, until they can't. She steps back. I'll be here if the bar gets away from you." },
    ],
  },
];

const LUCIA: MeetBeat[] = [
  {
    scene: "The park path is bright. A rabbit in a blue sweater has claimed the bench by the river, a cloth bag beside her and flour still on one cuff. She waves like she's been expecting the next person who walks by.",
    line: "Ciao. Sit, the bench is big. I'm Lucia. My kid is with my sister this morning, so I get one quiet hour and I refuse to spend it indoors.",
    expr: "happy",
    choices: [
      { id: "l0a", label: "Quiet hours are worth keeping. I'm glad you came out.", delta: 2, reply: "She laughs, warm and immediate. You understand. Some days the sauce can wait. The river cannot." },
      { id: "l0b", label: "The blue suits you. I'm just walking.", delta: 1, reply: "Blue is the correct color. She says it like a fact. Walk, then. Or sit for a minute. Both are allowed." },
      { id: "l0c", label: "I was hoping the bench was empty.", delta: -1, reply: "Oh. She gathers the bag a little. I can move. The next bench is in the sun, which is worse, but I will." },
    ],
  },
  {
    scene: "She talks with her hands. A little heart on a chain catches the light. Somewhere up the path a child laughs, not hers, and she glances that way and then back, unbothered.",
    line: "I cook too much. It is a problem and also dinner. If you ever want a plate that is mostly tomato and too much garlic, you tell me. I will not be subtle about it.",
    choices: [
      { id: "l1a", label: "I'd like that. Too much garlic is the right amount.", delta: 2, reply: "Then you are invited in spirit. She beams. I will find you. This town is not that big." },
      { id: "l1b", label: "The blue, the cooking, the river. I want to see you here again.", delta: 1, flirt: true, reply: "Lucia's ears tip forward. She is smiling with her whole face. Then I will wear the blue one. Come on a Tuesday. I am usually here." },
      { id: "l1c", label: "I should keep walking.", delta: 0, reply: "Walk, then. She waves you off, still kind. The bench will be here. So will I, some days." },
    ],
  },
];

export function meetingBeats(who: "wren" | "saoirse" | "vera" | "lucia", placeId?: string): MeetBeat[] {
  if (who === "vera") return VERA;
  if (who === "lucia") return LUCIA;
  const beats = who === "wren" ? WREN : SAOIRSE;
  if (!placeId || placeId === "cafe") return beats;
  const copy = beats.map((beat) => ({ ...beat, choices: beat.choices }));
  if (who === "wren") {
    copy[0] = {
      ...copy[0],
      scene: "The library stacks are quiet. Wren looks up from the archive desk, notebook under one wing, the way she does when she takes the corner booth at the café.",
      line: "Oh. Hi. I can move my notes, if you need the table.",
    };
  } else {
    copy[0] = {
      ...copy[0],
      scene: "The Lantern Room is low and warm. Saoirse is on the small stage, sleeves rolled, tail swishing, the way she is on open-mic nights at the café. She spots you.",
      line: "Well, if it isn't my favorite barista. You came down here on purpose, didn't you? Don't deny it.",
    };
  }
  return copy;
}
