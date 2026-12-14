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
  ellis: {
    id: "ellis",
    name: "Ellis Ward",
    phone: "Landlord",
  },
  dana: {
    id: "dana",
    name: "Dana Ruiz",
    phone: "Owner · Cozy Cup Café",
  },
  mom: {
    id: "mom",
    name: "Mom",
    phone: "Your mom",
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
    expr: "neutral",
    line: "Honey matcha. I'll take the corner.",
  },
  {
    id: "wren-cafe-sun",
    who: "wren",
    where: "cafe",
    slots: ["morning"],
    weekdays: ["sun"],
    role: "customer",
    expr: "neutral",
    line: "You can sit. I moved my notebook.",
  },
  {
    id: "wren-library",
    who: "wren",
    where: "library",
    slots: ["afternoon"],
    weekdays: ["mon", "tue", "wed", "thu", "fri"],
    role: "out",
    expr: "happy",
    line: "Hi. I was hoping the door was you.",
  },
  {
    id: "saoirse-cafe-fri",
    who: "saoirse",
    where: "cafe",
    slots: ["evening"],
    weekdays: ["fri"],
    role: "customer",
    expr: "happy",
    line: "Chili mocha, when you get a second. I'm not in a hurry.",
  },
  {
    id: "saoirse-lantern",
    who: "saoirse",
    where: "lantern",
    slots: ["evening"],
    weekdays: ["thu", "sat"],
    role: "out",
    expr: "happy",
    line: "You came. Good. Sit where I can find you after.",
  },
];
