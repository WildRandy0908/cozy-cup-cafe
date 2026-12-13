import type { DatedEvent } from "../types";

/**
 * Short notes for a calendar day. The story shell shows any that match the current slot.
 * Add holidays and dated scenes here. An event with no `slot` is visible all day.
 * Keep the writing plain. No puns, and no new art.
 */
export const DATED_EVENTS: DatedEvent[] = [
  {
    id: "sep-1",
    month: 9,
    day: 1,
    slot: "earlyMorning",
    title: "September 1",
    text: "{Subject} {is} on the bar at the Cozy Cup. Marlowe is on the bake. She is in tomorrow morning. The season runs through the last night of December.",
  },
  {
    id: "nov-1",
    month: 11,
    day: 1,
    slot: "morning",
    title: "November",
    text: "The walk needs a coat. The bus to the orchard still runs on weekends, for a little while longer.",
  },
  {
    id: "dec-24",
    month: 12,
    day: 24,
    slot: "evening",
    title: "A quiet evening",
    text: "Most of the street closed early. The café left its evening shift on the board anyway.",
  },
];
