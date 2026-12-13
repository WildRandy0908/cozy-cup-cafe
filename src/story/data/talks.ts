import type { PersonId } from "../types";

/** One short choice the first time you see someone, already met, in a time slot. */
export type TalkChoice = {
  id: string;
  label: string;
  reply: string;
  delta: number;
  flirt?: boolean;
};

export const TALKS: Partial<Record<PersonId, TalkChoice[]>> = {
  marlowe: [
    { id: "day", label: "How's the bake, really?", reply: "She tells you. Not the short version.", delta: 2 },
    { id: "good", label: "It smells wonderful in here.", reply: "\"Stay on that side of the counter and I'll believe you.\"", delta: 1 },
    { id: "after", label: "Save me a minute after close. Just us.", reply: "\"Just us. I can do that.\"", delta: 1, flirt: true },
  ],
  wren: [
    { id: "found", label: "Find anything good in the archives?", reply: "She tells you about a map with a street that isn't there anymore. She watches to see if you care. You do.", delta: 2 },
    { id: "sit", label: "I'll leave you the quiet.", reply: "\"Thank you. Quiet with you nearby still counts.\"", delta: 1 },
    { id: "company", label: "I came this way because I hoped you'd be here.", reply: "Her ears fluff. \"Then I'm glad I was.\"", delta: 1, flirt: true },
  ],
  saoirse: [
    { id: "song", label: "Play me the one you haven't finished.", reply: "She does, under her breath, and watches your face the whole time.", delta: 2 },
    { id: "hello", label: "It's good to see you.", reply: "\"Smooth. I'll allow it.\"", delta: 1 },
    { id: "stay", label: "Don't leave the second the song's over.", reply: "\"Bossy. I like it. I'll stay.\"", delta: 1, flirt: true },
  ],
};
