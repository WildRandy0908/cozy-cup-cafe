import type { Expr } from "../../game/scene";
import type { Bond } from "../types";
import { voiceKey } from "./bonds";
import type { MailItem } from "./mail";

/**
 * Marlowe starts warm. She gets more open as the friendship track climbs,
 * and more personal once a flirt choice moves her onto the romance track.
 * Texts stay short and without periods, like the rest of the phone.
 */

type Voice = { expr: Expr; line: string; goodbye: string };

const SHIFT: Record<string, Voice> = {
  acquaintance: {
    expr: "happy",
    line: "Hey. Glad it's you. I'll stay on the ovens. You take the bar, and if you want a roll before we open, take one.",
    goodbye: "That was a good shift. Text me if the rush is still in your head when you get home.",
  },
  friend: {
    expr: "happy",
    line: "I saved you the corner piece. You don't have to sit, but I'm going to talk to you while you set up anyway.",
    goodbye: "I'm glad it was you on the bar. I mean that, not just the end-of-shift version.",
  },
  close: {
    expr: "happy",
    line: "I was up too early thinking about the bakery window. Then I saw your name on the schedule and the morning got easier. That's more than I usually say before coffee.",
    goodbye: "Go home and eat something that isn't from the case. Tell me how the rest of your day goes.",
  },
  best: {
    expr: "happy",
    line: "I don't quite start the morning until you're here. That's a lot to put on a person, and I'm putting it on you anyway.",
    goodbye: "Text me when you're home. I like knowing the day let you go.",
  },
  flirty: {
    expr: "happy",
    line: "You look good behind that machine. I'm going to keep saying things like that until you tell me to stop, and I hope you don't.",
    goodbye: "The shift is over and I'm still thinking about you. That's inconvenient. I like it.",
  },
  exclusive: {
    expr: "happy",
    line: "I told my mom there's someone. I didn't say your name. I wanted to tell you first that I want to.",
    goodbye: "Walk safe. If you want the long version of today, I'm yours to text.",
  },
  dating: {
    expr: "happy",
    line: "I packed you soup. Not a pastry. I like taking care of you when you'll let me.",
    goodbye: "Today was better because you were in it. Come back tomorrow and I'll say that again.",
  },
  lover: {
    expr: "happy",
    line: "I love the way you move through a rush. I love a lot of things about you, and I'm done pretending the list is short.",
    goodbye: "I love you. There. Now go home before I say it again and make closing late.",
  },
  soulmate: {
    expr: "happy",
    line: "Whatever this morning is, I want it with you. The ovens, the line, the quiet after. All of it.",
    goodbye: "I'll be here. Not just the café. You already know that.",
  },
};

type TextPack = {
  incoming: string[];
  replies: MailItem["replies"];
  reactions: Record<string, string[]>;
};

const TEXTS: Record<string, TextPack> = {
  acquaintance: {
    incoming: ["hey", "you were good on the bar today", "I mean that, not the polite version", "there's a roll on the rack if you didn't eat"],
    replies: [
      { id: "ate", label: "I ate it. Thank you.", text: "I ate it. Thank you.", setFlag: "marlowe_ate", delta: 1 },
      { id: "easier", label: "You made the morning easier.", text: "You made the morning easier.", setFlag: "marlowe_easier", delta: 2 },
      { id: "drink", label: "We should get a drink when we're not working.", text: "We should get a drink when we're not working.", setFlag: "marlowe_flirt", delta: 1, flirt: true },
    ],
    reactions: {
      ate: ["good", "that one had your name on it, in my head"],
      easier: ["you too", "I like opening with you"],
      drink: ["yeah?", "okay", "somewhere that doesn't smell like butter"],
    },
  },
  friend: {
    incoming: ["I kept a roll back for you", "not for the case", "how was the rest of your day", "I actually want to know"],
    replies: [
      { id: "good", label: "Quieter once I left. I thought about the bakery window.", text: "Quieter once I left. I thought about the bakery window.", setFlag: "marlowe_window", delta: 2 },
      { id: "fine", label: "It was fine. Better because you asked.", text: "It was fine. Better because you asked.", setFlag: "marlowe_asked", delta: 1 },
      { id: "see", label: "Come tell me in person. I like your voice better than this.", text: "Come tell me in person. I like your voice better than this.", setFlag: "marlowe_voice", delta: 1, flirt: true },
    ],
    reactions: {
      good: ["I'll tell you the whole plan next shift", "the bell on the door is nonnegotiable"],
      fine: ["then I'll keep asking"],
      see: ["don't tempt me", "I'm already floury", "tomorrow"],
    },
  },
  close: {
    incoming: ["can I say something a little much", "some days the savings jar scares me", "talking to you makes it a room I can stand in", "that's all"],
    replies: [
      { id: "here", label: "I'm here. Tell me the scary part.", text: "I'm here. Tell me the scary part.", setFlag: "marlowe_scary", delta: 2 },
      { id: "proud", label: "Two years of saving is real. I'm proud of you.", text: "Two years of saving is real. I'm proud of you.", setFlag: "marlowe_proud", delta: 2 },
      { id: "yours", label: "You don't have to be brave alone with me.", text: "You don't have to be brave alone with me.", setFlag: "marlowe_alone", delta: 1, flirt: true },
    ],
    reactions: {
      here: ["the scary part is wanting it this much", "thank you for not rushing me"],
      proud: ["I read that twice", "come by and I'll show you the numbers if you want"],
      yours: ["okay", "I want that", "I really want that"],
    },
  },
  best: {
    incoming: ["I don't start right until I know you're around", "that's a lot to hand someone", "I'm handing it to you", "tell me if it's too much"],
    replies: [
      { id: "not", label: "It's not too much. I want to be that person.", text: "It's not too much. I want to be that person.", setFlag: "marlowe_person", delta: 2 },
      { id: "same", label: "My days go better when you're in them too.", text: "My days go better when you're in them too.", setFlag: "marlowe_days", delta: 2 },
      { id: "close", label: "Come closer than coworkers. I'm asking.", text: "Come closer than coworkers. I'm asking.", setFlag: "marlowe_closer", delta: 1, flirt: true },
    ],
    reactions: {
      not: ["then I will stop apologizing for it", "you're my person too"],
      same: ["good", "that's the whole thing I was hoping"],
      close: ["yes", "I was hoping you'd ask", "I'm already yours in the ways that count"],
    },
  },
  flirty: {
    incoming: ["I'm still smiling", "that is your fault", "the roll is an excuse to text you", "hi"],
    replies: [
      { id: "hi", label: "Hi. I was hoping you would.", text: "Hi. I was hoping you would.", setFlag: "marlowe_hi", delta: 2 },
      { id: "fault", label: "I'll take the blame. Do it again tomorrow.", text: "I'll take the blame. Do it again tomorrow.", setFlag: "marlowe_blame", delta: 2 },
      { id: "walk", label: "Walk me home after the next close.", text: "Walk me home after the next close.", setFlag: "marlowe_walk", delta: 1, flirt: true },
    ],
    reactions: {
      hi: ["then I'll keep doing it"],
      fault: ["gladly"],
      walk: ["yes", "I'll bring the soup, you bring the company"],
    },
  },
  exclusive: {
    incoming: ["I want to be clear", "I'm not doing this with anyone else", "if you are, tell me", "if you're not, I want to hear that too"],
    replies: [
      { id: "only", label: "I'm not. It's you.", text: "I'm not. It's you.", setFlag: "marlowe_only", delta: 2 },
      { id: "clear", label: "Be as clear as you want. I like knowing where I stand.", text: "Be as clear as you want. I like knowing where I stand.", setFlag: "marlowe_clear", delta: 1 },
      { id: "name", label: "You can tell your mom my name.", text: "You can tell your mom my name.", setFlag: "marlowe_name", delta: 2, flirt: true },
    ],
    reactions: {
      only: ["okay", "good", "I can breathe"],
      clear: ["you stand next to me", "that's the place"],
      name: ["I will", "she's going to be loud about it", "I want her to be"],
    },
  },
  dating: {
    incoming: ["soup is in the fridge with your name on the lid", "I wrote the name too carefully", "come over when you're done being a person in the world", "or I'll come to you"],
    replies: [
      { id: "yours", label: "I'll come to you.", text: "I'll come to you.", setFlag: "marlowe_come", delta: 2 },
      { id: "careful", label: "I like that you wrote it carefully.", text: "I like that you wrote it carefully.", setFlag: "marlowe_careful", delta: 1 },
      { id: "stay", label: "Leave the lid. I want the evening with you.", text: "Leave the lid. I want the evening with you.", setFlag: "marlowe_evening", delta: 2, flirt: true },
    ],
    reactions: {
      yours: ["door's unlocked after seven", "I'll be the one covered in flour"],
      careful: ["I do that when it matters"],
      stay: ["then stay", "I'll make too much food and pretend it was an accident"],
    },
  },
  lover: {
    incoming: ["I love you", "I'm texting it so I don't ambush you at the espresso machine", "you can say it back whenever", "or not yet", "I'm still here"],
    replies: [
      { id: "love", label: "I love you too.", text: "I love you too.", setFlag: "marlowe_love", delta: 2 },
      { id: "machine", label: "Say it at the machine anyway. I want both.", text: "Say it at the machine anyway. I want both.", setFlag: "marlowe_both", delta: 2 },
      { id: "here", label: "I'm here. That's not instead of the words. It's with them.", text: "I'm here. That's not instead of the words. It's with them.", setFlag: "marlowe_with", delta: 1, flirt: true },
    ],
    reactions: {
      love: ["oh", "good", "I'm going to be useless for an hour"],
      both: ["then tomorrow, out loud, with the steam wand hissing"],
      here: ["I know", "I feel it", "I still like the words"],
    },
  },
  soulmate: {
    incoming: ["the morning, the work, the quiet after", "I want the long version of all of it with you", "not a grand plan", "just you, and me staying"],
    replies: [
      { id: "stay", label: "Then I'll stay. The long version.", text: "Then I'll stay. The long version.", setFlag: "marlowe_long", delta: 2 },
      { id: "us", label: "It's already us. I'm not going anywhere.", text: "It's already us. I'm not going anywhere.", setFlag: "marlowe_us", delta: 2 },
      { id: "home", label: "Come home with me after close.", text: "Come home with me after close.", setFlag: "marlowe_home", delta: 1, flirt: true },
    ],
    reactions: {
      stay: ["then that's the plan", "I love you"],
      us: ["say it again tomorrow", "I'll believe you every time"],
      home: ["yes", "I'll bring the soup", "you bring you"],
    },
  },
};

const EXTRA: Record<string, Voice[]> = {
  acquaintance: [
    { expr: "happy", line: "The street's still asleep and the butter isn't. I saved you the end piece. You can sit, or you can set up while I talk. I'm going to talk.", goodbye: "You were easy to have on the bar. Text me if the bus is strange." },
    { expr: "happy", line: "The radio's on the station the whole town uses. I know every word. You take the machine. I'll take the ovens and the humming.", goodbye: "Go home and eat something that isn't sugar. I mean that in a friendly way." },
  ],
  friend: [
    { expr: "happy", line: "I told my sister about the person I work with. She asked if you were nice. I said you laugh at the right time. That's the review.", goodbye: "Today was better because you were in it. Don't make me say it twice. I'll say it twice." },
    { expr: "happy", line: "The orchard road already smells like apples. If we ever get a day that isn't this, I want to show you the van songs. All of them. Even the bad harmony.", goodbye: "Lock up when you're done being wonderful. I'll see you on the next one." },
  ],
  close: [
    { expr: "happy", line: "I counted the jar last night and didn't panic. I think that's because I knew I'd see you before the doubt got loud. That's a lot to put on a person. I'm putting it on you.", goodbye: "Text me when you're home. I like the proof that the day let you go." },
    { expr: "happy", line: "My mom called before I left. She asked if I was eating and if I was happy. I said yes and yes. The second one is newer.", goodbye: "I'm glad it was you. That's the whole goodbye. Go be off the clock." },
  ],
  best: [
    { expr: "happy", line: "I don't start until I know you're in the building. I used to think that was a silly thing to need. I don't think it's silly anymore.", goodbye: "Come tell me about the rest of your day later. I want the unedited version." },
    { expr: "happy", line: "If the line gets rude, look at me. I'll make a face only you can see. That's our whole defense system and I'm proud of it.", goodbye: "We did the day. I'm proud of us. Text me from the bus so I know you sat down." },
  ],
  flirty: [
    { expr: "happy", line: "You walked in and I forgot the timer. That's your fault and I'm not mad. The rolls survived. My dignity didn't.", goodbye: "I'm going to think about you while I sweep. That's the plan. It's a good plan." },
    { expr: "happy", line: "If you keep looking at me like that I'm going to burn a tray and blame you in the group chat. My brothers would never recover.", goodbye: "Text me something that isn't about coffee. I want the other parts of your day." },
  ],
  exclusive: [
    { expr: "happy", line: "I told the morning that I'm spoken for. The morning didn't clap. I clapped for it. Quietly. In the walk-in.", goodbye: "Go home to your life and then tell me about it. I like being the person who hears it." },
  ],
  dating: [
    { expr: "happy", line: "Soup is in the fridge. I wrote your name too carefully again. The break is going to be me pretending I didn't.", goodbye: "I had a good day because you were the person next to me. Walk safe. Text me the boring parts." },
  ],
  lover: [
    { expr: "happy", line: "I love you in this room specifically. The flour, the radio, the way you talk to regulars. I love you in the other rooms too. This is just where I can see it.", goodbye: "I love you. Clock out before I say it to the espresso machine. It doesn't need to know." },
  ],
  soulmate: [
    { expr: "happy", line: "This is the life I want. Not later. This shift, this town, you on that side of the pass. I'm not making a speech. I'm just telling the truth before the door opens.", goodbye: "I'll be here tomorrow. And after the café. You already know which one I mean." },
  ],
};

export function marloweShiftVoice(bond: Bond, salt = 0): Voice {
  const key = voiceKey(bond);
  const base = SHIFT[key] ?? SHIFT.acquaintance;
  const all = [base, ...(EXTRA[key] ?? [])];
  return all[Math.abs(salt) % all.length];
}

const ASIDE: Record<string, { lines: string[]; replies: MailItem["replies"]; reactions: Record<string, string[]> }> = {
  acquaintance: {
    lines: ["random question", "what do you listen to when you're not here", "I need a recommendation that isn't the café radio"],
    replies: [
      { id: "song", label: "I'll send you one song. No context. You'll get it.", text: "I'll send you one song. No context. You'll get it.", delta: 2 },
      { id: "quiet", label: "Mostly quiet. The town is loud enough.", text: "Mostly quiet. The town is loud enough.", delta: 1 },
    ],
    reactions: { song: ["I'm putting it on while the dough rises"], quiet: ["that's fair", "the river's good for that"] },
  },
  friend: {
    lines: ["my sister asked what you're like", "I said you notice things", "was that a weird review"],
    replies: [
      { id: "like", label: "I'll take it. Tell her I notice you too.", text: "I'll take it. Tell her I notice you too.", delta: 1, flirt: true },
      { id: "nice", label: "That's a good review. I try.", text: "That's a good review. I try.", delta: 2 },
    ],
    reactions: { like: ["oh", "I'll tell her a shorter version"], nice: ["you don't have to try that hard", "you're already easy to be around"] },
  },
  close: {
    lines: ["the jar had a good week", "I want to tell you in person", "also I made too many cookies and that's your problem now"],
    replies: [
      { id: "person", label: "Tell me in person. I'll bring an appetite.", text: "Tell me in person. I'll bring an appetite.", delta: 2 },
      { id: "proud", label: "I'm glad the week was good. You earned it.", text: "I'm glad the week was good. You earned it.", delta: 2 },
    ],
    reactions: { person: ["tomorrow", "don't let me chicken out of the numbers"], proud: ["I did", "it helps that you say it"] },
  },
  best: {
    lines: ["I had a dream the bakery had your handwriting on the menu", "I'm telling you because you'd want the unedited version", "it was a good dream"],
    replies: [
      { id: "menu", label: "Then I'll help you write it. For real, when you want.", text: "Then I'll help you write it. For real, when you want.", delta: 2 },
      { id: "dream", label: "I like being in your good dreams.", text: "I like being in your good dreams.", delta: 1, flirt: true },
    ],
    reactions: { menu: ["okay", "I'm holding you to that"], dream: ["you are", "come by and I'll pretend I'm normal about it"] },
  },
  flirty: {
    lines: ["you looked good this morning and I'm texting it so I don't say it over the pass", "too late I also said it over the pass", "hi"],
    replies: [
      { id: "hi", label: "Hi. Say it again tomorrow.", text: "Hi. Say it again tomorrow.", delta: 2 },
      { id: "walk", label: "Walk me home and say the rest.", text: "Walk me home and say the rest.", delta: 1, flirt: true },
    ],
    reactions: { hi: ["gladly"], walk: ["yes", "I'll bring the soup"] },
  },
  exclusive: {
    lines: ["I don't want anybody else", "I wanted that in writing", "this is the writing"],
    replies: [
      { id: "same", label: "Same. It's you.", text: "Same. It's you.", delta: 2 },
      { id: "clear", label: "I like it in writing. Keep doing that.", text: "I like it in writing. Keep doing that.", delta: 1 },
    ],
    reactions: { same: ["good", "I can breathe"], clear: ["I will", "you're stuck with the updates"] },
  },
  dating: {
    lines: ["orchard this weekend if the gate's open", "I'll bring cider and too many cookies", "say yes in a full sentence"],
    replies: [
      { id: "yes", label: "Yes. I'll meet you at the stand.", text: "Yes. I'll meet you at the stand.", delta: 2, setFlag: "dateYes:marlowe" },
      { id: "soon", label: "Yes. The first weekend we're both off.", text: "Yes. The first weekend we're both off.", delta: 1, setFlag: "dateYes:marlowe" },
    ],
    reactions: { yes: ["I'll be the one waving with my whole arm"], soon: ["I'll check the schedule and steal us a day"] },
  },
  lover: {
    lines: ["I love you", "that's the text", "the rest is just me smiling at the ceiling"],
    replies: [
      { id: "love", label: "I love you too.", text: "I love you too.", delta: 2 },
      { id: "ceiling", label: "Smile at me tomorrow instead. I'll be there.", text: "Smile at me tomorrow instead. I'll be there.", delta: 2 },
    ],
    reactions: { love: ["good", "I'm useless now"], ceiling: ["deal"] },
  },
  soulmate: {
    lines: ["the long version", "the work and the quiet and you", "I'm in if you are"],
    replies: [
      { id: "in", label: "I'm in. The long version.", text: "I'm in. The long version.", delta: 2 },
      { id: "home", label: "Come home with me after the next close.", text: "Come home with me after the next close.", delta: 1, flirt: true },
    ],
    reactions: { in: ["then that's the plan"], home: ["yes", "I'll bring soup and stay"] },
  },
};

/** Current tier, plus any older tier the player already opened, plus one aside for the week. */
export function marloweMail(
  bond: Bond,
  worked: boolean,
  inbox: Record<string, { replyId?: string; read: boolean } | undefined>,
  week = 0,
): MailItem[] {
  const key = voiceKey(bond);
  const out: MailItem[] = [];
  for (const [tier, pack] of Object.entries(TEXTS)) {
    const id = `marlowe-${tier}`;
    if (tier !== key && !inbox[id]) continue;
    if (tier === key && !worked && !inbox[id]) continue;
    out.push({ id, who: "marlowe", lines: pack.incoming, replies: pack.replies, reactions: pack.reactions });
  }
  const aside = ASIDE[key];
  if (aside && worked) {
    out.push({ id: `marlowe-aside-${week}-${key}`, who: "marlowe", lines: aside.lines, replies: aside.replies, reactions: aside.reactions });
  }
  for (const id of Object.keys(inbox)) {
    if (!id.startsWith("marlowe-aside-") || out.some((item) => item.id === id)) continue;
    const tier = id.split("-").pop() ?? "";
    const past = ASIDE[tier];
    if (past) out.push({ id, who: "marlowe", lines: past.lines, replies: past.replies, reactions: past.reactions });
  }
  return out;
}
