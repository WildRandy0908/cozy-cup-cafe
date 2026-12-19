import type { Bond, PersonId } from "../types";

export type TextTopic = {
  id: string;
  label: string;
  you: string;
  them: string[];
  delta: number;
  flirt?: boolean;
  /** friend = Friend or any romance. close = Close Friend or Exclusive. flirty = on the romance track. dating = Dating or later. */
  gate?: "friend" | "close" | "flirty" | "dating";
};

export const SMALL_TALK: TextTopic = {
  id: "small",
  label: "Nothing new. How are you, really?",
  you: "Nothing new. How are you, really?",
  them: ["I'm here", "that's enough for today"],
  delta: 0,
};

const TOPICS: Record<PersonId, TextTopic[]> = {
  marlowe: [
    { id: "bake", label: "How did the morning bake go?", you: "How did the morning bake go? 🍞", them: ["the cinnamon swirls actually behaved today ✨", "I saved you the corner piece — the one with extra glaze 🍯", "don't tell the case, but I tasted the batter... twice 🤫"], delta: 1 },
    { id: "day", label: "Tell me one true thing about your day.", you: "Tell me one true thing about your day ✨", them: ["I counted the jar and didn't flinch once 💪", "the morning light hit the flour just right... looked like snow falling indoors ❄️"], delta: 2 },
    { id: "see", label: "I keep thinking about you after close.", you: "I keep thinking about you after close 💭", them: ["good... 😊", "I was hoping it wasn't only me"], delta: 1, flirt: true },
    { id: "jar", label: "How is the savings jar this week?", you: "How is the savings jar this week? 🫙", them: ["heavier than last month 💰", "the bell on the door is still the plan 🔔"], delta: 1, gate: "friend" },
    { id: "family", label: "Did your mom call?", you: "Did your mom call? 📞", them: ["she asked if I was eating... I said yes 🍞", "I did not mention you. not yet 🤐"], delta: 1, gate: "close" },
    { id: "walk", label: "Walk me out after the next close.", you: "Walk me out after the next close? 🚶", them: ["yes 🥣", "I'll bring the soup — the tomato basil one you like 🍅"], delta: 2, flirt: true, gate: "flirty" },
    { id: "ours", label: "I want the long version of the day with you.", you: "I want the long version of the day with you... all of it ✨", them: ["then stay on the phone 📞", "or come by 🚪", "I'm not busy where it counts 💕"], delta: 2, flirt: true, gate: "dating" },
  ],
  wren: [
    { id: "letter", label: "Find anything in the archives?", you: "Find anything in the archives? 📚", them: ["a map with a street that isn't there anymore 🗺️", "I wrote the name down for you... it's on a sticky note on my desk 📝"], delta: 1 },
    { id: "quiet", label: "The booth is yours if you want it.", you: "The booth is yours if you want it... 📖", them: ["maybe tomorrow... 😊", "I like that you remember which one"], delta: 1 },
    { id: "you", label: "I like the quiet better when you're in it.", you: "I like the quiet better when you're in it... 😳", them: ["oh... 😳", "then I'll stop pretending I came for the tea 🍵"], delta: 1, flirt: true },
    { id: "pip", label: "How is Pip this week?", you: "How is Pip this week? 🐦", them: ["loud about the weather as always 🌤️", "he asked if you were real... I said yes 😊"], delta: 1, gate: "friend" },
    { id: "page", label: "Read me one line from whatever is open.", you: "Read me one line from whatever is open... 📖", them: ["still here...", "that's the whole note", "I think about it on the bus 🚌"], delta: 2, gate: "close" },
    { id: "stair", label: "I like the stairwell version of your voice.", you: "I like the stairwell version of your voice... 😳", them: ["then I'll keep stepping out to answer 📱"], delta: 2, flirt: true, gate: "flirty" },
    { id: "deck", label: "Save me the seat under the lights.", you: "Save me the seat under the lights... ✨", them: ["I already do 💡", "come when it's dark 🌙"], delta: 2, flirt: true, gate: "dating" },
  ],
  saoirse: [
    { id: "song", label: "Play me the unfinished one.", you: "Play me the unfinished one 🎸", them: ["it's still a mess 🤷‍♀️", "I'll play it if you stay for the whole thing... no skipping 🎸"], delta: 2 },
    { id: "stool", label: "The end stool is empty.", you: "The end stool is empty 🪑", them: ["then I'm coming 🤷‍♀️", "don't let someone earnest take it"], delta: 1 },
    { id: "stay", label: "Stay after the last song.", you: "Stay after the last song 🎵", them: ["yeah... 😏", "I can do that", "no joke this time"], delta: 1, flirt: true },
    { id: "road", label: "Where were you last week, really?", you: "Where were you last week, really? 🤔", them: ["a room with beige walls 🏠", "I wrote instead of sleeping 📝", "this town is the part I keep 🏙️"], delta: 1, gate: "friend" },
    { id: "plants", label: "How is Gerald the cactus?", you: "How is Gerald the cactus? 🌵", them: ["judging me as always 🌵", "he approves of you... that's rare 😏"], delta: 1, gate: "close" },
    { id: "after", label: "Skip the encore. Leave with me.", you: "Skip the encore. Leave with me 🎸", them: ["yeah 😏", "the stool can wait"], delta: 2, flirt: true, gate: "flirty" },
    { id: "home", label: "I want the night after the song, not the song.", you: "I want the night after the song, not the song 🌙", them: ["then that's the set list 🎵", "I'm in"], delta: 2, flirt: true, gate: "dating" },
  ],
  vera: [
    { id: "set", label: "How did the last set feel?", you: "How did the last set feel? 💪", them: ["honest.", "left shoulder is loud.", "I'll still be there tomorrow."], delta: 1 },
    { id: "train", label: "Got room for one more person who listens?", you: "Got room for one more person who listens? 💪", them: ["Monday.", "you listen.", "that's the requirement."], delta: 2 },
    { id: "close", label: "I like the hour when it's just us in there.", you: "I like the hour when it's just us in there. 💪", them: ["don't get soft about the fluorescent lights.", "I like it too."], delta: 1, flirt: true },
    { id: "clients", label: "How were the people you train?", you: "How were the people you train? 💪", them: ["one listened.", "one didn't.", "I kept the honest notes for the one who did."], delta: 1, gate: "friend" },
    { id: "tired", label: "You can admit you're tired.", you: "You can admit you're tired. 💪", them: ["fine.", "I'm tired.", "I still want you in the room."], delta: 2, gate: "close" },
    { id: "corner", label: "Walk me to the corner after you close the gym.", you: "Walk me to the corner after you close the gym. 💪", them: ["I can do one block.", "maybe two."], delta: 2, flirt: true, gate: "flirty" },
    { id: "loyal", label: "I'm not going anywhere. You can count it.", you: "I'm not going anywhere. You can count it. 💪", them: ["I don't say this often.", "I believe you."], delta: 2, flirt: true, gate: "dating" },
  ],
  lucia: [
    { id: "sauce", label: "What are you cooking?", you: "What are you cooking? 🍝", them: ["tomato, too much garlic... there is a blue bowl if you are hungry 🍝", "mamma mia, I made too much again 😋"], delta: 1 },
    { id: "kid", label: "How is your kid today?", you: "How is your kid today? 👶", them: ["loud and correct, as always 😌", "he asked if the river is blue because I like blue... bambini 😊", "I told him yes, of course"], delta: 2 },
    { id: "blue", label: "Wear the blue one. I want to see you.", you: "Wear the blue one. I want to see you 💙", them: ["I will, amore 💙", "the bench is ours on Thursday 🪑", "come hungry, mangia mangia! 🍝"], delta: 1, flirt: true },
    { id: "sister", label: "Is your sister watching him tonight?", you: "Is your sister watching him tonight? 👶", them: ["until eight 🕗", "he asked for the blue cup... sempre il bicchiere blu 💙", "I said yes, of course"], delta: 1, gate: "friend" },
    { id: "recipe", label: "Tell me the sauce the way you tell it to him.", you: "Tell me the sauce the way you tell it to him 🍝", them: ["tomato, a little sugar, and you stir like you mean it... with amore ❤️"], delta: 2, gate: "close" },
    { id: "bench", label: "Save the blue bench. I'm coming to you.", you: "Save the blue bench. I'm coming to you 🪑", them: ["it is already saved, tesoro 💙", "wear something you can sit in 😉"], delta: 2, flirt: true, gate: "flirty" },
    { id: "kitchen", label: "I want the hour after eight, at your table.", you: "I want the hour after eight, at your table 🍝", them: ["then come, amore 🏠", "I will cook too much... that is how I love 💕"], delta: 2, flirt: true, gate: "dating" },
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
    { id: "rentmom", label: "Rent is on the app. You can stop picturing me in a ditch.", you: "Rent is on the app. You can stop picturing me in a ditch.", them: ["I will picture you fed instead", "send a photo of a vegetable"], delta: 1, gate: "friend" },
    { id: "someone", label: "There might be someone. I'm not doing the full report.", you: "There might be someone. I'm not doing the full report.", them: ["I knew it", "I will not pry", "I am prying a little"], delta: 1, gate: "close" },
    { id: "sunday", label: "I'll call Sunday. Put the show on pause.", you: "I'll call Sunday. Put the show on pause.", them: ["it's already paused", "I love you", "eat first"], delta: 2 },
  ],
};

function gateOpen(bond: Bond, gate: TextTopic["gate"]): boolean {
  if (!gate) return true;
  if (gate === "friend") return bond.track === "romance" || bond.status >= 1;
  if (gate === "close") return (bond.track === "friend" && bond.status >= 2) || (bond.track === "romance" && bond.status >= 1);
  if (gate === "flirty") return bond.track === "romance";
  if (gate === "dating") return bond.track === "romance" && bond.status >= 2;
  return true;
}

export function topicsFor(who: PersonId, bond: Bond, flags: Record<string, string | number | boolean> = {}): TextTopic[] {
  const all = TOPICS[who] ?? [];
  return all.filter((topic) => {
    if (flags[`usedText:${who}:${topic.id}`]) return false;
    if (topic.flirt && (who === "ellis" || who === "dana" || who === "mom")) return false;
    return gateOpen(bond, topic.gate);
  });
}
