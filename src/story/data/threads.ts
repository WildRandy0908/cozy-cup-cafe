import type { PersonId } from "../types";

/**
 * Scripted texts. One thread per person for now.
 * They send first, once that person is in `met`.
 * A reply sets a flag later phases can read (an invite, a heart, a shop).
 * Add a thread here. Do not write puns. Texts are short, and they do not use periods.
 */
export type ThreadReply = {
  id: string;
  label: string;
  text: string;
  setFlag: string;
};

export type ThreadDef = {
  id: string;
  who: PersonId;
  /** If set, the thread waits until this flag is true. */
  afterFlag?: string;
  incoming: string[];
  replies: ThreadReply[];
  reactions: Record<string, string[]>;
};

export const THREADS: ThreadDef[] = [
  {
    id: "marlowe-after-shift",
    who: "marlowe",
    afterFlag: "workedOnce",
    incoming: [
      "hey",
      "you did fine on the bar",
      "there's a broken roll on the rack if you didn't eat",
      "go home if you're still standing there",
    ],
    replies: [
      {
        id: "ate",
        label: "I ate it. Thank you.",
        text: "I ate it. Thank you.",
        setFlag: "marlowe_ate",
      },
      {
        id: "next",
        label: "I'll be there for the next opening.",
        text: "I'll be there for the next opening.",
        setFlag: "marlowe_reliable",
      },
      {
        id: "easier",
        label: "You made the shift easier.",
        text: "You made the shift easier.",
        setFlag: "marlowe_thanks",
      },
    ],
    reactions: {
      ate: ["good", "that one was never going in the case"],
      next: ["I know", "dough goes in before you're awake"],
      easier: ["that's the job", "you kept them moving. I noticed"],
    },
  },
  {
    id: "wren-first",
    who: "wren",
    incoming: ["hi", "it's wren", "I typed this three times", "you can ignore it if you're in the middle of something"],
    replies: [
      {
        id: "wont",
        label: "I won't ignore it.",
        text: "I won't ignore it.",
        setFlag: "wren_answered",
      },
      {
        id: "booth",
        label: "The booth is empty if you want it.",
        text: "The booth is empty if you want it.",
        setFlag: "wren_booth",
      },
      {
        id: "reading",
        label: "What are you reading?",
        text: "What are you reading?",
        setFlag: "wren_reading",
      },
    ],
    reactions: {
      wont: ["okay", "that's a relief", "I'm smiling at my phone and pretending I'm not"],
      booth: ["maybe tomorrow", "I like that you remembered which seat"],
      reading: ["a letter from 1911", "someone wrote 'something nice for her' on a shopping list", "I've been thinking about it all day"],
    },
  },
  {
    id: "saoirse-first",
    who: "saoirse",
    incoming: ["hey", "it's saoirse", "made it through the night", "the quiet song went over better than I thought"],
    replies: [
      {
        id: "bar",
        label: "I would have come if I wasn't on the bar.",
        text: "I would have come if I wasn't on the bar.",
        setFlag: "saoirse_bar",
      },
      {
        id: "quiet",
        label: "Play the quiet one for me next time.",
        text: "Play the quiet one for me next time.",
        setFlag: "saoirse_quiet",
      },
      {
        id: "sleep",
        label: "Get some sleep. I'll hear it soon.",
        text: "Get some sleep. I'll hear it soon.",
        setFlag: "saoirse_rest",
      },
    ],
    reactions: {
      bar: ["I figured", "the stool at the end is still yours when you're off"],
      quiet: ["yeah?", "okay", "I'll save it. don't let me chicken out"],
      sleep: ["bossy", "I like it", "I'm going"],
    },
  },
];

export function threadById(id: string): ThreadDef | undefined {
  return THREADS.find((t) => t.id === id);
}
