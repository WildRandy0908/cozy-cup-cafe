import type { NeedId, SkillId } from "../types";

/**
 * Things to do at a place. A visit has TIME_BUDGET units of time, so you can do
 * several things before heading back (heading back is what moves the clock).
 * Home rooms are not visits: their activities cost no time and use `limit` instead.
 * Item ids come from items.ts. Text must have no puns and no emoji.
 */
export const TIME_BUDGET = 3;

export type ActivityDef = {
  id: string;
  /** A location id, or `home-bath` / `home-living` for rooms in the apartment. */
  place: string;
  label: string;
  /** Units of the visit's time budget. 0 for home rooms. */
  cost: 0 | 1 | 2;
  text: string;
  needs?: Partial<Record<NeedId, number>>;
  skill?: SkillId;
  xp?: number;
  /** Negative spends money. */
  money?: number;
  item?: string;
  /** Can be done once per day or once per time slot. */
  limit?: "day" | "slot";
};

export const ACTIVITIES: ActivityDef[] = [
  { id: "park-jog", place: "park", label: "Jog the river path", cost: 2, text: "You run until your lungs argue, then slow to a walk along the water.", needs: { energy: -18, hunger: -8, hygiene: -8, fun: 8 }, skill: "fitness", xp: 2 },
  { id: "park-bench", place: "park", label: "Sit on a bench and watch people", cost: 1, text: "Dogs, strollers, a man rehearsing a speech to a tree. The bench holds you up.", needs: { energy: 6, fun: 12 }, skill: "charm", xp: 1 },
  { id: "park-flowers", place: "park", label: "Pick a few wildflowers", cost: 1, text: "You gather a small bunch of daisies from the long grass by the path.", needs: { fun: 6 }, item: "daisy", limit: "day" },

  { id: "library-study", place: "library", label: "Study at a quiet table", cost: 2, text: "Two hours disappear into a thick book. Your notes are better than you expected.", needs: { energy: -8, fun: -4 }, skill: "reading", xp: 2 },
  { id: "library-novel", place: "library", label: "Read a novel by the window", cost: 1, text: "You get a chapter in before the light moves off the page.", needs: { energy: 3, fun: 10 }, skill: "reading", xp: 1 },
  { id: "library-atlas", place: "library", label: "Browse the atlas shelves", cost: 1, text: "You trace a coastline with one finger and find a town you have never heard of.", needs: { fun: 6 }, skill: "reading", xp: 1 },

  { id: "gym-fullbody", place: "gym", label: "Work out: Full Body", cost: 2, text: "Squats, rows, presses, and a finisher you regret halfway through. You leave the floor shaking and a lot stronger.", needs: { energy: -28, hygiene: -16 }, skill: "fitness", xp: 3 },
  { id: "gym-normal", place: "gym", label: "Work out: Normal", cost: 2, text: "A steady session. You pick a few lifts, hit your numbers, and stop before it turns ugly.", needs: { energy: -18, hygiene: -10 }, skill: "fitness", xp: 2 },
  { id: "gym-cardio", place: "gym", label: "Work out: Cardio", cost: 1, text: "Twenty minutes on the bike with the radio too loud. You feel looser and barely sweat through your shirt.", needs: { energy: -8, hygiene: -5 }, skill: "fitness", xp: 1 },
  { id: "gym-shower", place: "gym", label: "Take a shower", cost: 1, text: "Hot water, a clean towel, and nobody rushing you.", needs: { hygiene: 45, energy: 3 }, limit: "slot" },

  { id: "laundromat-wash", place: "laundromat", label: "Do your laundry", cost: 2, text: "You load the washer, wait, fold. Everything you own smells like warm cotton.", needs: { hygiene: 35, fun: -3 } },
  { id: "laundromat-paperbacks", place: "laundromat", label: "Read the free paperbacks", cost: 1, text: "There is a shelf of swollen paperbacks. You pick one with a cracked spine and get through a few pages.", needs: { fun: 6 }, skill: "reading", xp: 1 },
  { id: "laundromat-chat", place: "laundromat", label: "Talk to whoever is folding sheets", cost: 1, text: "A stranger folds a fitted sheet in one move and refuses to explain it. You laugh together.", needs: { fun: 5 }, skill: "charm", xp: 1 },

  { id: "lantern-openmic", place: "lantern", label: "Take the open mic", cost: 2, text: "Your hands shake and the first line comes out thin. The second is better. The room is kind.", needs: { energy: -10, fun: 12 }, skill: "music", xp: 2 },
  { id: "lantern-listen", place: "lantern", label: "Listen to the set", cost: 1, text: "You stay for the whole set and learn something about how a song breathes.", needs: { fun: 12 }, skill: "music", xp: 1 },
  { id: "lantern-drink", place: "lantern", label: "Order a drink at the bar", cost: 1, text: "A small glass of something warm and spiced. You nurse it and listen.", needs: { hunger: 5, fun: 6 }, money: -5, skill: "charm", xp: 1 },

  { id: "theater-film", place: "theater", label: "Watch the film", cost: 2, text: "The seats are sticky and the film is better than it should be. You walk out into the night still thinking about it.", needs: { fun: 20, energy: -4 }, skill: "charm", xp: 1 },
  { id: "theater-popcorn", place: "theater", label: "Buy popcorn", cost: 1, text: "A paper bag, too much salt, and not a single regret.", needs: { hunger: 18, fun: 3 }, money: -4 },

  { id: "cafe-meal", place: "cafe", label: "Order a proper meal", cost: 1, text: "A plate of whatever the kitchen has, and a seat where you can see the door.", needs: { hunger: 40, fun: 3 }, money: -7 },
  { id: "cafe-latte", place: "cafe", label: "Practice latte art", cost: 2, text: "The first ten look like puddles. The eleventh is almost a leaf.", needs: { energy: -4, fun: 4 }, skill: "cooking", xp: 2 },

  { id: "home-bath-wash", place: "home-bath", label: "Take a shower", cost: 0, text: "The water gets hot fast. You stay under it longer than you meant to.", needs: { hygiene: 50, energy: 3 }, limit: "day" },
  { id: "home-living-couch", place: "home-living", label: "Watch something", cost: 0, text: "You watch until the light changes. Nothing urgent happens.", needs: { fun: 15, energy: 4 }, limit: "slot" },
];

export function activitiesFor(place: string): ActivityDef[] {
  return ACTIVITIES.filter((item) => item.place === place);
}

export function activityById(id: string): ActivityDef | undefined {
  return ACTIVITIES.find((item) => item.id === id);
}
