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
  { id: "park-walk", place: "park", label: "Go on a walk", cost: 1, text: "A steady pace through the greenery. You nod to a few regulars.", needs: { energy: -5, fun: 10 }, skill: "charm", xp: 1 },
  { id: "park-flowers", place: "park", label: "Pick a few wildflowers", cost: 1, text: "You gather a small bunch of daisies from the long grass by the path.", needs: { fun: 6 }, item: "daisy", limit: "day" },

  { id: "library-study", place: "library", label: "Study at a quiet table", cost: 2, text: "Two hours disappear into a thick book. Your notes are better than you expected.", needs: { energy: -8, fun: -4 }, skill: "intelligence", xp: 2 },
  { id: "library-read", place: "library", label: "Read books", cost: 1, text: "You find a comfortable chair and lose yourself in the pages.", needs: { energy: 3, fun: 10 }, skill: "intelligence", xp: 1 },

  { id: "gym-fullbody", place: "gym", label: "Full body workout", cost: 2, text: "Squats, rows, presses, and a finisher you regret halfway through. You leave the floor shaking and a lot stronger.", needs: { energy: -28, hygiene: -16 }, skill: "fitness", xp: 3 },
  { id: "gym-normal", place: "gym", label: "Normal workout", cost: 2, text: "A steady session. You pick a few lifts, hit your numbers, and stop before it turns ugly.", needs: { energy: -18, hygiene: -10 }, skill: "fitness", xp: 2 },
  { id: "gym-cardio", place: "gym", label: "Cardio", cost: 1, text: "Twenty minutes on the bike with the radio too loud. You feel looser and barely sweat through your shirt.", needs: { energy: -8, hygiene: -5 }, skill: "fitness", xp: 1 },
  { id: "gym-shower", place: "gym", label: "Shower", cost: 1, text: "Hot water, a clean towel, and nobody rushing you.", needs: { hygiene: 45, energy: 3 }, limit: "slot" },

  { id: "laundry-wash", place: "laundromat", label: "Do laundry", cost: 2, text: "You load the washer, wait, fold. Everything you own smells like warm cotton.", needs: { hygiene: 35, fun: -3 } },
  { id: "laundry-chat", place: "laundromat", label: "Talk to whoever is folding sheets", cost: 1, text: "A stranger folds a fitted sheet in one move and refuses to explain it. You laugh together.", needs: { fun: 5 }, skill: "charm", xp: 1 },

  { id: "lantern-live", place: "lantern", label: "Attend live music", cost: 2, text: "The room is warm and the music is loud enough to drown out everything else.", needs: { energy: -10, fun: 25 }, skill: "music", xp: 2 },
  { id: "lantern-drink", place: "lantern", label: "Order a drink at the bar", cost: 1, text: "A small glass of something warm and spiced. You nurse it and listen.", needs: { hunger: 5, fun: 6 }, money: -5, skill: "charm", xp: 1 },

  { id: "theater-action", place: "theater", label: "Watch action movie", cost: 2, text: "Explosions, chases, and a hero who never misses. Pure adrenaline.", needs: { fun: 25, energy: -8 } },
  { id: "theater-romance", place: "theater", label: "Watch romance movie", cost: 2, text: "A slow burn under the flickering lights. You walk out feeling a little softer.", needs: { fun: 20, energy: -4 } },
  { id: "theater-horror", place: "theater", label: "Watch horror movie", cost: 2, text: "Shadows, jumpscares, and the person in the next row holding their breath.", needs: { fun: 30, energy: -12 } },

  { id: "orchard-apples", place: "orchard", label: "Apple picking", cost: 2, text: "The ladder is steady enough. You fill a crate with the heavy, red ones.", needs: { energy: -15, fun: 15 }, item: "apple" },
  { id: "orchard-bakery", place: "orchard", label: "Orchard bakery", cost: 1, text: "Apple cider and warm donuts. The air smells like cinnamon and woodsmoke.", needs: { hunger: 35, fun: 12 }, money: -8 },
  { id: "orchard-maze", place: "orchard", label: "Corn maze", cost: 2, text: "Tall stalks and wrong turns. You find your way out eventually.", needs: { energy: -10, fun: 20 } },
  { id: "orchard-hayride", place: "orchard", label: "Hayride", cost: 1, text: "Sitting on straw while the tractor pulls you past the rows.", needs: { energy: 5, fun: 10 } },

  { id: "observatory-telescope", place: "observatory", label: "Telescope viewing", cost: 1, text: "You look through the lens and find a cluster of stars that look like spilled salt.", needs: { fun: 8 }, skill: "intelligence", xp: 2 },

  { id: "italian-order", place: "italian", label: "Order food", cost: 2, text: "A heavy plate of pasta and a breadbasket that doesn't seem to end.", needs: { hunger: 80, fun: 10 }, money: -18 },

  { id: "cafe-coffee", place: "cafe", label: "Order coffee", cost: 1, text: "A fresh brew, exactly how you like it. You feel the heat in your hands.", needs: { energy: 25, hunger: 5 }, money: -4 },
  { id: "cafe-bakery", place: "cafe", label: "Order from bakery", cost: 1, text: "Marlowe's latest batch. It is still warm from the oven.", needs: { hunger: 30, fun: 8 }, money: -5 },

  { id: "shore-bonfire", place: "shore", label: "Attend bonfire", cost: 2, text: "The fire is tall and the sparks move up into the dark. People stand in circles.", needs: { fun: 20, hygiene: -10 }, limit: "slot" },
  { id: "shore-view", place: "shore", label: "Enjoy view", cost: 1, text: "The water moves and the city stays still. You breathe the salt air.", needs: { energy: 10, fun: 10 } },

  { id: "home-bath-wash", place: "home-bath", label: "Take a shower", cost: 0, text: "The water gets hot fast. You stay under it longer than you meant to.", needs: { hygiene: 50, energy: 3 }, limit: "day" },
  { id: "home-living-couch", place: "home-living", label: "Watch something", cost: 0, text: "You watch until the light changes. Nothing urgent happens.", needs: { fun: 15, energy: 4 }, limit: "slot" },
];

export function activitiesFor(place: string): ActivityDef[] {
  return ACTIVITIES.filter((item) => item.place === place);
}

export function activityById(id: string): ActivityDef | undefined {
  return ACTIVITIES.find((item) => item.id === id);
}
