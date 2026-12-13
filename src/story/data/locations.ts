import type { LocationDef } from "../types";

/**
 * Places you can walk to. Home and the café start known.
 * Everything else is marked the first time you go.
 * There is no bakery: Marlowe bakes at the Cozy Cup.
 * The orchard on the north road is only trees and a bus.
 */
export const LOCATIONS: LocationDef[] = [
  {
    id: "home",
    name: "Your apartment",
    pin: "Home",
    blurb: "One room, a bed, a door, and your phone on the nightstand. The schedule on the fridge has your name on the bar and Marlowe's on the bake.",
    hoursNote: "Always open. Coming back does not spend the day.",
    hours: { slots: ["morning", "afternoon", "evening", "night"] },
    costsTime: false,
    startsUnlocked: true,
    x: 78,
    y: 74,
  },
  {
    id: "cafe",
    name: "Cozy Cup Café",
    pin: "Café",
    blurb: "You work the bar. Marlowe works the ovens. On most shifts you are both here. She is not across town at some other counter.",
    hoursNote: "Open morning, afternoon, and evening.",
    hours: { slots: ["morning", "afternoon", "evening"] },
    costsTime: true,
    startsUnlocked: true,
    x: 46,
    y: 60,
    playerJob: "barista",
    coworkerIds: ["marlowe"],
  },
  {
    id: "park",
    name: "Riverside Park",
    pin: "Park",
    blurb: "A path, a few benches, and the river moving slower than the street. People walk dogs and don't ask you for anything.",
    hoursNote: "Open morning through evening.",
    hours: { slots: ["morning", "afternoon", "evening"] },
    costsTime: true,
    startsUnlocked: false,
    x: 20,
    y: 38,
  },
  {
    id: "library",
    name: "City Library",
    pin: "Library",
    blurb: "Quiet rooms, tall windows, and tables nobody rushes you out of. The atlas shelves are in the back.",
    hoursNote: "Open afternoon and evening. Closed Sundays.",
    hours: {
      slots: ["afternoon", "evening"],
      weekdays: ["mon", "tue", "wed", "thu", "fri", "sat"],
    },
    costsTime: true,
    startsUnlocked: false,
    x: 72,
    y: 34,
  },
  {
    id: "lantern",
    name: "The Lantern Room",
    pin: "Lantern",
    blurb: "A small stage, low lights, and a door that sticks. Sets run late, then everyone goes home.",
    hoursNote: "Open Thursday and Saturday evenings.",
    hours: { slots: ["evening"], weekdays: ["thu", "sat"] },
    costsTime: true,
    startsUnlocked: false,
    x: 70,
    y: 52,
  },
  {
    id: "orchard",
    name: "North Orchard",
    pin: "Orchard",
    blurb: "Apple trees off the north road, past the last regular bus stop. Ladders, crates, and cold air. Nobody from the café works the rows.",
    hoursNote: "Weekend mornings and afternoons, September through November.",
    hours: {
      slots: ["morning", "afternoon"],
      weekdays: ["sat", "sun"],
      months: [9, 10, 11],
    },
    costsTime: true,
    startsUnlocked: false,
    x: 50,
    y: 14,
  },
  {
    id: "shore",
    name: "South Shore",
    pin: "Shore",
    blurb: "Wind, a long flat of wet sand, and the city behind you looking smaller than it did on the bus.",
    hoursNote: "Afternoons and evenings in September and October.",
    hours: { slots: ["afternoon", "evening"], months: [9, 10] },
    costsTime: true,
    startsUnlocked: false,
    x: 16,
    y: 70,
  },
];

export function locationById(id: string | undefined): LocationDef | undefined {
  return LOCATIONS.find((l) => l.id === id);
}
