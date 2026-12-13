import type { DropIn, PersonDef, PersonId } from "../types";

/**
 * Marlowe is on staff at the Cozy Cup. She bakes. The player runs the bar.
 * Her shifts are every café shift in `shifts.ts` whose `coworkerId` is "marlowe".
 * Later phases can hang a route off those shift ids.
 * Wren and Saoirse are not staff. They come in as customers, or you find them in the city.
 */
export const PEOPLE: Record<PersonId, PersonDef> = {
  marlowe: {
    id: "marlowe",
    name: "Marlowe",
    phone: "Coworker · baker at the Cozy Cup",
  },
  wren: {
    id: "wren",
    name: "Wren",
    phone: "Met in the city · often at the library, sometimes the café",
  },
  saoirse: {
    id: "saoirse",
    name: "Saoirse",
    phone: "Met in the city · plays at the Lantern Room",
  },
};

export const DROP_INS: DropIn[] = [
  {
    id: "wren-cafe-sat",
    who: "wren",
    where: "cafe",
    slots: ["morning"],
    weekdays: ["sat"],
    role: "customer",
    line: "Wren shakes the rain off her feathers at the door and comes to the bar. Honey matcha. She takes the corner booth and opens her notebook. That's the whole order.",
  },
  {
    id: "wren-cafe-sun",
    who: "wren",
    where: "cafe",
    slots: ["morning"],
    weekdays: ["sun"],
    role: "customer",
    line: "Wren is in the corner booth with a book and a cup she let go cold. She moves her notebook an inch when she sees you. The seat across from her is empty.",
  },
  {
    id: "wren-library",
    who: "wren",
    where: "library",
    slots: ["afternoon"],
    weekdays: ["mon", "tue", "wed", "thu", "fri"],
    role: "out",
    line: "Wren is at a table by the atlas shelves, a pencil behind one ear. She looks up, then down, then up again. Hi. I was hoping the door was you.",
  },
  {
    id: "saoirse-cafe-fri",
    who: "saoirse",
    where: "cafe",
    slots: ["evening"],
    weekdays: ["fri"],
    role: "customer",
    line: "Saoirse takes the last stool and sets a guitar case against the bar. Chili mocha, when you get a second. She says it quietly, like she means to stay.",
  },
  {
    id: "saoirse-lantern",
    who: "saoirse",
    where: "lantern",
    slots: ["evening"],
    weekdays: ["thu", "sat"],
    role: "out",
    line: "Saoirse is tuning a small guitar at the side of the stage. She sees you and her shoulders drop. You came. Good. Sit where I can find you after.",
  },
];
