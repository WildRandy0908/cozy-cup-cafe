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
  setFlag?: string;
  delta?: number;
  flirt?: boolean;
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
    id: "wren-first",
    who: "wren",
    incoming: ["hi...", "it's wren 😊", "I typed this three times... deleted it twice", "you can ignore it if you're busy", "sorry, that was too much wasn't it 😅"],
    replies: [
      {
        id: "wont",
        label: "I won't ignore it.",
        text: "I won't ignore it.",
        setFlag: "wren_answered",
        delta: 2,
      },
      {
        id: "booth",
        label: "The booth is empty if you want it.",
        text: "The booth is empty if you want it.",
        setFlag: "wren_booth",
        delta: 1,
      },
      {
        id: "reading",
        label: "What are you reading?",
        text: "What are you reading?",
        setFlag: "wren_reading",
        delta: 1,
      },
      {
        id: "like",
        label: "I like hearing from you.",
        text: "I like hearing from you.",
        setFlag: "wren_flirt",
        delta: 1,
        flirt: true,
      },
    ],
    reactions: {
      wont: ["oh... okay 😊", "that's a relief", "I'm smiling at my phone and pretending I'm not"],
      booth: ["maybe tomorrow...", "I like that you remembered which seat 📖"],
      reading: ["a letter from 1911", "someone wrote 'something nice for her' on a shopping list", "I've been thinking about it all day 💭"],
      like: ["oh 😳", "I read that twice", "I'm glad I sent it"],
    },
  },
  {
    id: "saoirse-first",
    who: "saoirse",
    incoming: ["hey", "it's saoirse", "survived the night shift 🎸", "the quiet song went over better than I thought... shocking, I know"],
    replies: [
      {
        id: "bar",
        label: "I would have come if I wasn't on the bar.",
        text: "I would have come if I wasn't on the bar.",
        setFlag: "saoirse_bar",
        delta: 1,
      },
      {
        id: "quiet",
        label: "Play the quiet one for me next time.",
        text: "Play the quiet one for me next time.",
        setFlag: "saoirse_quiet",
        delta: 2,
      },
      {
        id: "sleep",
        label: "Get some sleep. I'll hear it soon.",
        text: "Get some sleep. I'll hear it soon.",
        setFlag: "saoirse_rest",
        delta: 1,
      },
      {
        id: "voice",
        label: "I wanted to hear your voice, not just the song.",
        text: "I wanted to hear your voice, not just the song.",
        setFlag: "saoirse_flirt",
        delta: 1,
        flirt: true,
      },
    ],
    reactions: {
      bar: ["figured 🤷‍♀️", "the stool at the end is still yours when you're off"],
      quiet: ["yeah?", "okay 😏", "I'll save it. don't let me chicken out"],
      sleep: ["bossy 😴", "I like it", "I'm going"],
      voice: ["careful 😏", "I might actually be flattered", "next time I'll talk, not just play"],
    },
  },
  {
    id: "vera-first",
    who: "vera",
    incoming: ["Vera.", "you didn't fight the third rack.", "that's the whole compliment.", "I train two people Monday and Friday evenings. If you want something that isn't a class."],
    replies: [
      { id: "straight", label: "I'll take the straight version. Monday.", text: "I'll take the straight version. Monday.", delta: 2, setFlag: "vera_train" },
      { id: "form", label: "Tell me when my form goes. I want to hear it from you.", text: "Tell me when my form goes. I want to hear it from you.", delta: 1, flirt: true, setFlag: "vera_form" },
      { id: "own", label: "I'll keep to my own sets for now.", text: "I'll keep to my own sets for now.", delta: 0 },
    ],
    reactions: {
      straight: ["Monday. 💪", "don't be late.", "I won't clap for you."],
      form: ["I'll tell you.", "you might not like the first note.", "I'll still say it."],
      own: ["fine.", "the rack is there either way."],
    },
  },
  {
    id: "lucia-first",
    who: "lucia",
    incoming: ["ciao! 🍝", "I made too much sauce... again.", "this is not a metaphor, there is literally too much", "there's a blue bowl with your name on a piece of tape if you want it 💙", "mangia, mangia!"],
    replies: [
      { id: "bowl", label: "I want the bowl. And the story of the sauce.", text: "I want the bowl. And the story of the sauce.", delta: 2, setFlag: "lucia_sauce" },
      { id: "blue", label: "I'll come if you're wearing blue.", text: "I'll come if you're wearing blue.", delta: 1, flirt: true, setFlag: "lucia_blue" },
      { id: "kid", label: "Save some for your kid first. I'll take what's left.", text: "Save some for your kid first. I'll take what's left.", delta: 1 },
    ],
    reactions: {
      bowl: ["good! 😋", "it is tomato and patience, amore", "I will talk the whole time 😌"],
      blue: ["I am always wearing blue, tesoro", "you will have to be more specific 😉", "I like that you noticed 💙"],
      kid: ["he eats first, sempre", "there is still a bowl", "you are sweet and also correct 😊"],
    },
  },
];

export function threadById(id: string): ThreadDef | undefined {
  return THREADS.find((t) => t.id === id);
}
