import type { StoryState } from "../types";
import type { MailItem } from "./mail";
import { dayIndex } from "../time";

const NOTES: { lines: string[]; replies: MailItem["replies"]; reactions: Record<string, string[]> }[] = [
  {
    lines: ["hi it's mom", "did you eat something that isn't coffee", "I'm not nagging", "I'm a little nagging"],
    replies: [
      { id: "ate", label: "I ate. A real meal. You can stand down.", text: "I ate. A real meal. You can stand down.", delta: 2 },
      { id: "cafe", label: "The café fed me. Marlowe keeps leaving rolls where I can find them.", text: "The café fed me. Marlowe keeps leaving rolls where I can find them.", delta: 1 },
      { id: "later", label: "I'll eat after this. I promise.", text: "I'll eat after this. I promise.", delta: 0 },
    ],
    reactions: {
      ate: ["good", "I can go back to my show", "text me if you get hungry anyway"],
      cafe: ["I like this Marlowe already", "tell her thank you from me", "and eat a vegetable sometime"],
      later: ["I'm setting a timer", "if you don't text back I'm calling", "love you"],
    },
  },
  {
    lines: ["how are the shifts", "are they working you like a borrowed mule", "you can say if it's too much", "I will worry either way so you might as well tell me"],
    replies: [
      { id: "good", label: "They're good. I like the people.", text: "They're good. I like the people.", delta: 2 },
      { id: "long", label: "Long, but I'm keeping up.", text: "Long, but I'm keeping up.", delta: 1 },
      { id: "fine", label: "It's a job. I'm fine.", text: "It's a job. I'm fine.", delta: 0 },
    ],
    reactions: {
      good: ["that's what I wanted", "a job you like is a whole life", "I'm proud of you and I'm going to say it twice"],
      long: ["keeping up is not the same as being okay", "sleep", "I mean it"],
      fine: ["fine is a word people use when they don't want me to ask", "I'm asking anyway", "call me Sunday"],
    },
  },
  {
    lines: ["rent", "I know the first is October", "do you have it or do I need to pretend I don't know", "I can help a little. don't get proud at me"],
    replies: [
      { id: "have", label: "I've got it. The Rent app is handling the date.", text: "I've got it. The Rent app is handling the date.", delta: 2 },
      { id: "close", label: "I'm close. The shifts are getting me there.", text: "I'm close. The shifts are getting me there.", delta: 1 },
      { id: "help", label: "If I'm short I'll tell you. I won't disappear on it.", text: "If I'm short I'll tell you. I won't disappear on it.", delta: 1 },
    ],
    reactions: {
      have: ["good", "I slept better just now", "send me a picture of your kitchen so I know it exists"],
      close: ["close is allowed", "just don't be surprised", "I love you"],
      help: ["that's the deal", "tell me before the night before", "I'm not mad. I'm your mother"],
    },
  },
  {
    lines: ["so", "have you met anyone", "you can say no", "you can also say yes and then refuse to elaborate, which is what I expect"],
    replies: [
      { id: "someone", label: "There's someone. I'm not ready to do the full report.", text: "There's someone. I'm not ready to do the full report.", delta: 2 },
      { id: "people", label: "I've met good people. It's a nice town.", text: "I've met good people. It's a nice town.", delta: 1 },
      { id: "no", label: "Nobody you need to plan a holiday around.", text: "Nobody you need to plan a holiday around.", delta: 0 },
    ],
    reactions: {
      someone: ["I knew it", "I'm smiling at the phone like a fool", "tell them your mother says hello and also eat"],
      people: ["good people count", "bring one home when you want", "no pressure. a little pressure"],
      no: ["that's an answer", "I'm still going to ask next month", "be safe. be fed. call me"],
    },
  },
  {
    lines: ["I made the soup", "the one with too much garlic", "I can't mail soup", "this is me telling you to make soup"],
    replies: [
      { id: "make", label: "I'll make soup this week. Garlic included.", text: "I'll make soup this week. Garlic included.", delta: 2 },
      { id: "miss", label: "I miss that soup. And you. In that order, barely.", text: "I miss that soup. And you. In that order, barely.", delta: 2 },
      { id: "cafe", label: "The café has been feeding me. I'll cook on my day off.", text: "The café has been feeding me. I'll cook on my day off.", delta: 1 },
    ],
    reactions: {
      make: ["text me a picture or it didn't happen"],
      miss: ["barely", "I'll allow it", "I miss you more, for the record"],
      cafe: ["day off is a real day", "use it", "love you"],
    },
  },
];

/** A check-in every few days. The text stays until she sends the next one. */
export function momMail(state: StoryState): MailItem[] {
  if (!state.met.includes("mom")) return [];
  const index = Math.floor(dayIndex(state.month, state.day) / 3);
  const note = NOTES[index % NOTES.length];
  const current: MailItem = { id: `mom-${index}`, who: "mom", lines: note.lines, replies: note.replies, reactions: note.reactions };
  const older: MailItem[] = [];
  for (const id of Object.keys(state.inbox)) {
    if (!id.startsWith("mom-") || id === current.id) continue;
    const n = Number(id.slice(4));
    if (!Number.isFinite(n) || !NOTES[n % NOTES.length]) continue;
    const past = NOTES[n % NOTES.length];
    older.push({ id, who: "mom", lines: past.lines, replies: past.replies, reactions: past.reactions });
  }
  return [current, ...older];
}
