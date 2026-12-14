import type { ShiftDef, Weekday } from "../types";

export const SHIFT_BASE = 36;
export const SHIFT_TIP = 3;
/** Lunch is after this many orders. The shift is twice that. */
export const BREAK_AFTER = 3;
export const START_MONEY = 40;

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
    prompt: "The next order is a black coffee. Nothing in it.",
    correct: "Black coffee",
    options: ["Black coffee", "Chili mocha", "Cinnamon chai"],
  },
  {
    prompt: "After the break, a student asks for a honey matcha to go.",
    correct: "Honey matcha",
    options: ["Honey matcha", "Black coffee", "Cinnamon chai"],
  },
  {
    prompt: "Someone at the window wants a chili mocha.",
    correct: "Chili mocha",
    options: ["Chili mocha", "Honey matcha", "Black coffee"],
  },
  {
    prompt: "The last ticket is a cinnamon chai, extra cinnamon.",
    correct: "Cinnamon chai",
    options: ["Cinnamon chai", "Chili mocha", "Honey matcha"],
  },
];

/**
 * Part-time bar shifts. Marlowe bakes on most of them (`coworkerId`).
 * Friday evening she is out; the case is already stocked and you run the bar alone.
 * There is no separate bakery. Her work happens here.
 */
export const SHIFTS: ShiftDef[] = [
  {
    id: "tue-early",
    locationId: "cafe",
    weekday: "tue",
    slot: "earlyMorning",
    intro: "The street is still blue. Inside, the café smells like butter and sugar. Marlowe is already floured to the elbows. You start the espresso machine.",
    coworkerId: "marlowe",
    coworkerExpr: "happy",
    coworkerLine: "You're on bar. I'll stay on the ovens. If the line gets past the case, look over. I'll see you.",
    coverNote: null,
    goodbye: "Go on. I'll lock the kitchen.",
  },
  {
    id: "thu-early",
    locationId: "cafe",
    weekday: "thu",
    slot: "earlyMorning",
    intro: "A tray is cooling on the rack before the door is unlocked. Marlowe checks the bottoms of the rolls with one finger, then nods you toward the bar.",
    coworkerId: "marlowe",
    coworkerExpr: "neutral",
    coworkerLine: "I told a regular that {subject} {is} steady on the bar. Don't make me a liar. First tray is for the case. There's a broken roll on the side if you're hungry.",
    coverNote: null,
    goodbye: "That was a clean open. See you when I see you.",
  },
  {
    id: "sat-early",
    locationId: "cafe",
    weekday: "sat",
    slot: "earlyMorning",
    intro: "Saturday starts before the street does. Marlowe ties her apron and tips her chin at the machine.",
    coworkerId: "marlowe",
    coworkerExpr: "happy",
    coworkerLine: "Busy one. I keep the case full. You keep them moving. We can complain about it after close.",
    coverNote: null,
    goodbye: "We lived. Go be a person for a while.",
  },
  {
    id: "wed-evening",
    locationId: "cafe",
    weekday: "wed",
    slot: "evening",
    intro: "The day crew is gone. The case is still half full. Marlowe is at the sink with a hotel pan.",
    coworkerId: "marlowe",
    coworkerExpr: "neutral",
    coworkerLine: "Bake's done. I'll wash pans. You take the bar. People stay kinder when the cup is right.",
    coverNote: null,
    goodbye: "Pans are done. Bar's yours to close.",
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
    goodbye: null,
  },
];

/** Old phase-1 shift ids, kept so a save from that version still finishes. */
export const LEGACY_SHIFT_IDS: Record<string, string> = {
  "tue-morning": "tue-early",
  "thu-morning": "thu-early",
  "sat-morning": "sat-early",
};

/** Shift ids where Marlowe is in the kitchen. Later phases can build her route from this list. */
export function shiftsForCoworker(id: string): string[] {
  return SHIFTS.filter((s) => s.coworkerId === id).map((s) => s.id);
}

export type ScheduledShift = { weekday: Weekday; slot: "earlyMorning" | "evening" };

/**
 * Week patterns for the bar. `scheduleForWeek` rotates them.
 * Dana's texts and `shiftNow` both read this list.
 */
export const WEEK_SCHEDULES: ScheduledShift[][] = [
  [
    { weekday: "tue", slot: "earlyMorning" },
    { weekday: "thu", slot: "earlyMorning" },
    { weekday: "sat", slot: "earlyMorning" },
    { weekday: "wed", slot: "evening" },
    { weekday: "fri", slot: "evening" },
  ],
  [
    { weekday: "tue", slot: "earlyMorning" },
    { weekday: "wed", slot: "earlyMorning" },
    { weekday: "sat", slot: "earlyMorning" },
    { weekday: "thu", slot: "evening" },
    { weekday: "fri", slot: "evening" },
  ],
  [
    { weekday: "mon", slot: "earlyMorning" },
    { weekday: "thu", slot: "earlyMorning" },
    { weekday: "sat", slot: "earlyMorning" },
    { weekday: "wed", slot: "evening" },
    { weekday: "sat", slot: "evening" },
  ],
];

const DAY_NAME: Record<Weekday, string> = {
  mon: "Mon",
  tue: "Tue",
  wed: "Wed",
  thu: "Thu",
  fri: "Fri",
  sat: "Sat",
  sun: "Sun",
};

export function scheduleForWeek(week: number): ScheduledShift[] {
  const i = ((week % WEEK_SCHEDULES.length) + WEEK_SCHEDULES.length) % WEEK_SCHEDULES.length;
  return WEEK_SCHEDULES[i];
}

export function shiftIdFor(weekday: Weekday, slot: "earlyMorning" | "evening"): string {
  return `${weekday}-${slot === "earlyMorning" ? "early" : "evening"}`;
}

export function shiftTemplate(weekday: Weekday, slot: "earlyMorning" | "evening"): ShiftDef {
  const id = shiftIdFor(weekday, slot);
  const found = SHIFTS.find((s) => s.id === id);
  if (found) return found;
  const marloweOff = weekday === "fri" && slot === "evening";
  return {
    id,
    locationId: "cafe",
    weekday,
    slot,
    intro:
      slot === "earlyMorning"
        ? "You unlock the café while the street is still quiet. The espresso machine needs a minute."
        : "The day crowd has gone. You take the bar for the evening.",
    coworkerId: marloweOff ? null : "marlowe",
    coworkerExpr: "neutral",
    coworkerLine: marloweOff ? null : "I'm on the ovens. The bar is yours.",
    coverNote: marloweOff ? "Family dinner. Case is stocked. Don't let the decaf die. — M" : null,
    goodbye: marloweOff ? null : "That's the shift. I'll close the kitchen.",
  };
}

export function shiftById(id: string): ShiftDef | undefined {
  const found = SHIFTS.find((s) => s.id === id);
  if (found) return found;
  const match = /^(mon|tue|wed|thu|fri|sat|sun)-(early|evening)$/.exec(id);
  if (!match) return undefined;
  return shiftTemplate(match[1] as Weekday, match[2] === "early" ? "earlyMorning" : "evening");
}

export function describeSchedule(week: number): string[] {
  const rows = scheduleForWeek(week);
  const lines = ["Dana here", "Bar shifts this week:"];
  for (const row of rows) {
    lines.push(`${DAY_NAME[row.weekday]} ${row.slot === "earlyMorning" ? "early morning" : "evening"}`);
  }
  const fridayOff = rows.some((row) => row.weekday === "fri" && row.slot === "evening");
  lines.push(fridayOff ? "Marlowe bakes each of those except Friday evening" : "Marlowe is on the bake for all of them");
  return lines;
}
