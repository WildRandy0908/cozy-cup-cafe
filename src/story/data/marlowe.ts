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

export function marloweShiftVoice(bond: Bond): Voice {
  return SHIFT[voiceKey(bond)] ?? SHIFT.acquaintance;
}

/** Current tier, plus any older tier the player already opened. */
export function marloweMail(bond: Bond, worked: boolean, inbox: Record<string, { replyId?: string; read: boolean } | undefined>): MailItem[] {
  const key = voiceKey(bond);
  const out: MailItem[] = [];
  for (const [tier, pack] of Object.entries(TEXTS)) {
    const id = `marlowe-${tier}`;
    if (tier !== key && !inbox[id]) continue;
    if (tier === key && !worked && !inbox[id]) continue;
    out.push({ id, who: "marlowe", lines: pack.incoming, replies: pack.replies, reactions: pack.reactions });
  }
  return out;
}
