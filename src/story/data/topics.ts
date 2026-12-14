import type { Bond, PersonId } from "../types";
import { voiceKey } from "./bonds";

export type TextTopic = {
  id: string;
  label: string;
  you: string;
  them: string[];
  delta: number;
  flirt?: boolean;
};

const TOPICS: Record<PersonId, TextTopic[]> = {
  marlowe: [
    { id: "bake", label: "How did the morning bake go?", you: "How did the morning bake go?", them: ["the salt behaved", "I saved you the corner piece", "don't tell the case"], delta: 1 },
    { id: "day", label: "Tell me one true thing about your day.", you: "Tell me one true thing about your day.", them: ["I counted the jar and didn't flinch", "that's the true thing"], delta: 2 },
    { id: "see", label: "I keep thinking about you after close.", you: "I keep thinking about you after close.", them: ["good", "I was hoping it wasn't only me"], delta: 1, flirt: true },
  ],
  wren: [
    { id: "letter", label: "Find anything in the archives?", you: "Find anything in the archives?", them: ["a map with a street that isn't there", "I wrote the name down for you"], delta: 1 },
    { id: "quiet", label: "The booth is yours if you want it.", you: "The booth is yours if you want it.", them: ["maybe tomorrow", "I like that you remember which one"], delta: 1 },
    { id: "you", label: "I like the quiet better when you're in it.", you: "I like the quiet better when you're in it.", them: ["oh", "then I'll stop pretending I came for the tea"], delta: 1, flirt: true },
  ],
  saoirse: [
    { id: "song", label: "Play me the unfinished one.", you: "Play me the unfinished one.", them: ["it's still messy", "I'll play it if you stay for the whole thing"], delta: 2 },
    { id: "stool", label: "The end stool is empty.", you: "The end stool is empty.", them: ["then I'm coming", "don't let someone earnest take it"], delta: 1 },
    { id: "stay", label: "Stay after the last song.", you: "Stay after the last song.", them: ["yeah", "I can do that", "no joke this time"], delta: 1, flirt: true },
  ],
  vera: [
    { id: "set", label: "How did the last set feel?", you: "How did the last set feel?", them: ["honest", "left shoulder is loud", "I'll still be there tomorrow"], delta: 1 },
    { id: "train", label: "Got room for one more person who listens?", you: "Got room for one more person who listens?", them: ["Monday", "you listen", "that's the requirement"], delta: 2 },
    { id: "close", label: "I like the hour when it's just us in there.", you: "I like the hour when it's just us in there.", them: ["don't get soft about the fluorescent lights", "I like it too"], delta: 1, flirt: true },
  ],
  lucia: [
    { id: "sauce", label: "What are you cooking?", you: "What are you cooking?", them: ["tomato", "too much garlic", "there is a blue bowl if you are hungry"], delta: 1 },
    { id: "kid", label: "How is your kid today?", you: "How is your kid today?", them: ["loud and correct", "he asked if the river is blue because I like blue", "I told him yes"], delta: 2 },
    { id: "blue", label: "Wear the blue one. I want to see you.", you: "Wear the blue one. I want to see you.", them: ["I will", "the bench is ours on Thursday", "come hungry"], delta: 1, flirt: true },
  ],
  ellis: [
    { id: "rent", label: "Checking the date on rent.", you: "Checking the date on rent.", them: ["the 1st", "the app is the whole process"], delta: 1 },
    { id: "building", label: "Anything I should know about the building?", you: "Anything I should know about the building?", them: ["laundry lock is fixed", "that's the news"], delta: 0 },
  ],
  dana: [
    { id: "week", label: "Anything change on the schedule?", you: "Anything change on the schedule?", them: ["not from what I sent", "text me if a shift falls through"], delta: 1 },
    { id: "floor", label: "The morning went clean.", you: "The morning went clean.", them: ["good", "that's what I like to hear"], delta: 1 },
  ],
  mom: [
    { id: "ate", label: "I ate. Reporting in.", you: "I ate. Reporting in.", them: ["good", "I can watch my show now"], delta: 1 },
    { id: "miss", label: "I miss you. That's the text.", you: "I miss you. That's the text.", them: ["I miss you more", "call me Sunday", "love you"], delta: 2 },
  ],
};

export function topicsFor(who: PersonId, bond: Bond): TextTopic[] {
  const all = TOPICS[who] ?? [];
  const key = voiceKey(bond);
  const close = key === "close" || key === "best" || bond.track === "romance";
  return all.filter((topic) => {
    if (topic.flirt && bond.track !== "romance" && !close && who !== "marlowe" && who !== "wren" && who !== "saoirse" && who !== "vera" && who !== "lucia") return false;
    if (topic.flirt && (who === "ellis" || who === "dana" || who === "mom")) return false;
    return true;
  });
}
