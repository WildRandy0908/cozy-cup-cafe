import type { ShiftDef } from "../types";

export const SHIFT_BASE = 36;
export const SHIFT_TIP = 6;

export const SHIFT_ORDERS: { prompt: string; correct: string; options: string[] }[] = [
  {
    prompt: "A regular at the counter says, \"Honey matcha. Hot, please.\"",
    correct: "Honey matcha",
    options: ["Honey matcha", "Cinnamon chai", "Black coffee"],
  },
  {
    prompt: "Someone by the window asks for a cinnamon chai.",
    correct: "Cinnamon chai",
    options: ["Cinnamon chai", "Chili mocha", "Honey matcha"],
  },
  {
    prompt: "The last order is a black coffee. Nothing in it.",
    correct: "Black coffee",
    options: ["Black coffee", "Chili mocha", "Cinnamon chai"],
  },
];

/**
 * Part-time bar shifts. Marlowe bakes on most of them (`coworkerId`).
 * Friday evening she is out; the case is already stocked and you run the bar alone.
 * There is no separate bakery. Her work happens here.
 */
export const SHIFTS: ShiftDef[] = [
  {
    id: "tue-morning",
    locationId: "cafe",
    weekday: "tue",
    slot: "morning",
    intro: "The café smells like butter and sugar. Marlowe is already floured to the elbows. You start the espresso machine.",
    coworkerId: "marlowe",
    coworkerLine: "You're on bar. I'll stay on the ovens. If the line gets past the case, look over. I'll see you.",
    coverNote: null,
  },
  {
    id: "thu-morning",
    locationId: "cafe",
    weekday: "thu",
    slot: "morning",
    intro: "A tray is cooling on the rack. Marlowe checks the bottoms of the rolls with one finger, then nods you toward the bar.",
    coworkerId: "marlowe",
    coworkerLine: "I told a regular that {subject} {is} steady on the bar. Don't make me a liar. First tray is for the case. There's a broken roll on the side if you're hungry.",
    coverNote: null,
  },
  {
    id: "sat-morning",
    locationId: "cafe",
    weekday: "sat",
    slot: "morning",
    intro: "The bell starts early. Marlowe ties her apron and tips her chin at the machine. Saturday is already a line.",
    coworkerId: "marlowe",
    coworkerLine: "Busy one. I keep the case full. You keep them moving. We can complain about it after close.",
    coverNote: null,
  },
  {
    id: "wed-evening",
    locationId: "cafe",
    weekday: "wed",
    slot: "evening",
    intro: "The day crew is gone. The case is still half full. Marlowe is at the sink with a hotel pan.",
    coworkerId: "marlowe",
    coworkerLine: "Bake's done. I'll wash pans. You take the bar. People stay kinder when the cup is right.",
    coverNote: null,
  },
  {
    id: "fri-evening",
    locationId: "cafe",
    weekday: "fri",
    slot: "evening",
    intro: "The kitchen light is off. You turn the espresso machine on yourself and read the note taped to it.",
    coworkerId: null,
    coworkerLine: null,
    coverNote: "Family dinner. Case is stocked through the honey cookies. Don't let the decaf die. — M",
  },
];

/** Shift ids where Marlowe is in the kitchen. Later phases can build her route from this list. */
export function shiftsForCoworker(id: string): string[] {
  return SHIFTS.filter((s) => s.coworkerId === id).map((s) => s.id);
}
