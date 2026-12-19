import { asset } from "../../game/asset";
import { BEACH_SHORE, CAFE_INTERIOR, ORCHARD_ROWS } from "../../game/scene";
import type { LocationDef } from "../types";

/**
 * Places you can walk to. Home and the café start known.
 * Everything else is marked the first time you go.
 * There is no bakery: Marlowe bakes at the Cozy Cup.
 * `scene` is an existing chapter background when one honestly fits.
 * Otherwise it is a labeled gradient until art is added.
 */
export const LOCATIONS: LocationDef[] = [
  {
    id: "home",
    name: "Your apartment",
    pin: "🏠",
    blurb: "One room, a bed by the window, and the door to the street. The schedule on the fridge has your name on the bar and Marlowe's on the bake.",
    hoursNote: "Always open. Coming back does not spend the day.",
    hours: { slots: ["earlyMorning", "morning", "noon", "afternoon", "evening", "night"] },
    costsTime: false,
    startsUnlocked: true,
    x: 78,
    y: 74,
    scene: {
      name: "Your apartment",
      from: "#E7C8A4",
      to: "#6B4226",
      src: asset("art/backgrounds/bg_apartment.webp"),
      alt: "A small apartment: a bed by the window, a door, and a phone on the nightstand",
    },
  },
  {
    id: "cafe",
    name: "Cafe",
    pin: "☕️",
    blurb: "You work the bar. Marlowe works the ovens. Order coffee or bakery treats.",
    hoursNote: "Open 6am–10pm.",
    hours: {
      slots: ["earlyMorning", "morning", "noon", "afternoon", "evening"],
      weekdays: ["mon", "tue", "wed", "thu", "fri", "sat", "sun"],
    },
    costsTime: true,
    startsUnlocked: true,
    x: 46,
    y: 60,
    playerJob: "barista",
    coworkerIds: ["marlowe"],
    scene: CAFE_INTERIOR,
  },
  {
    id: "park",
    name: "Park",
    pin: "🏞️",
    blurb: "A path, a few benches, and the river moving slower than the street. Walk the trail or sit awhile.",
    hoursNote: "Open 24 hours.",
    hours: {
      slots: ["earlyMorning", "morning", "noon", "afternoon", "evening", "night"],
      weekdays: ["mon", "tue", "wed", "thu", "fri", "sat", "sun"],
    },
    costsTime: true,
    startsUnlocked: false,
    x: 20,
    y: 38,
    scene: {
      name: "Park",
      from: "#9BB58A",
      to: "#2F4A38",
      src: asset("art/backgrounds/bg_park.webp"),
      alt: "A riverside path with benches, trees, and a slow river",
    },
  },
  {
    id: "library",
    name: "Library",
    pin: "📚",
    blurb: "Quiet rooms, tall windows, and tables nobody rushes you out of. Read books to learn.",
    hoursNote: "Open 9am–9pm. Closed Sundays.",
    hours: {
      slots: ["morning", "noon", "afternoon", "evening"],
      weekdays: ["mon", "tue", "wed", "thu", "fri", "sat"],
    },
    costsTime: true,
    startsUnlocked: false,
    x: 72,
    y: 34,
    scene: {
      name: "Library",
      from: "#D7CBB4",
      to: "#4A3C32",
      src: asset("art/backgrounds/bg_library.webp"),
      alt: "A quiet library reading room with tall windows and atlas shelves",
    },
  },
  {
    id: "lantern",
    name: "Lantern",
    pin: "🎸",
    blurb: "A small stage, low lights, and a door that sticks. Live music in the evening.",
    hoursNote: "Open 7pm–12am, Thursday and Saturday.",
    hours: { slots: ["evening", "night"], weekdays: ["thu", "sat"] },
    costsTime: true,
    startsUnlocked: false,
    x: 70,
    y: 52,
    scene: {
      name: "Lantern",
      from: "#5C4A6A",
      to: "#1A1218",
      src: asset("art/backgrounds/bg_lantern.webp"),
      alt: "A small evening music room with a low stage and warm lamps",
    },
  },
  {
    id: "orchard",
    name: "Orchard",
    pin: "🍎",
    blurb: "Apple trees off the north road, past the last regular bus stop. Ladders, crates, and cold air. Apple picking, cider donuts, corn mazes, and hayrides.",
    hoursNote: "Open 9am–4pm, daily September through November.",
    hours: {
      slots: ["morning", "noon", "afternoon"],
      weekdays: ["mon", "tue", "wed", "thu", "fri", "sat", "sun"],
      months: [9, 10, 11],
    },
    costsTime: true,
    startsUnlocked: false,
    x: 50,
    y: 14,
    scene: ORCHARD_ROWS,
  },
  {
    id: "shore",
    name: "Shore",
    pin: "🌊",
    blurb: "Wind, a long flat of wet sand, and the city behind you. Attend bonfires at night or enjoy the view.",
    hoursNote: "Open 24 hours.",
    hours: {
      slots: ["earlyMorning", "morning", "noon", "afternoon", "evening", "night"],
      weekdays: ["mon", "tue", "wed", "thu", "fri", "sat", "sun"],
    },
    costsTime: true,
    startsUnlocked: false,
    x: 16,
    y: 70,
    scene: BEACH_SHORE,
  },
  {
    id: "gym",
    name: "Gym",
    pin: "💪",
    blurb: "A bright room of weights, bikes, and people who nod and leave you alone. Full body, normal, cardio, or just shower.",
    hoursNote: "Open 5am–10pm. Closed Sunday.",
    hours: {
      slots: ["earlyMorning", "morning", "noon", "afternoon", "evening"],
      weekdays: ["mon", "tue", "wed", "thu", "fri", "sat"],
    },
    costsTime: true,
    startsUnlocked: false,
    x: 30,
    y: 56,
    scene: {
      name: "Gym",
      from: "#C9D4C4",
      to: "#3E4A42",
      src: asset("art/backgrounds/bg_gym.webp"),
      alt: "A small gym with weights, bikes, and tall windows",
    },
  },
  {
    id: "mall",
    name: "Mall",
    pin: "🛍️",
    blurb: "Two floors, a food court, florist, Build-A-Plush, candle shop, and a fountain nobody sits in.",
    hoursNote: "Open 10am–9pm, Monday through Saturday.",
    hours: {
      slots: ["morning", "noon", "afternoon", "evening"],
      weekdays: ["mon", "tue", "wed", "thu", "fri", "sat"],
    },
    costsTime: true,
    startsUnlocked: false,
    x: 58,
    y: 28,
    scene: {
      name: "Mall",
      from: "#E4D7C8",
      to: "#6A5348",
      src: asset("art/backgrounds/bg_mall.webp"),
      alt: "A mall corridor with shops and a fountain",
    },
  },
  {
    id: "theater",
    name: "Theater",
    pin: "🎥",
    blurb: "One screen, sticky floors, and a marquee that still uses plastic letters. Action, Romance, or Horror — pick your movie.",
    hoursNote: "Open 11am–11pm.",
    hours: {
      slots: ["morning", "noon", "afternoon", "evening"],
      weekdays: ["mon", "tue", "wed", "thu", "fri", "sat", "sun"],
    },
    costsTime: true,
    startsUnlocked: false,
    x: 36,
    y: 22,
    scene: {
      name: "Theater",
      from: "#2A2438",
      to: "#121018",
      src: asset("art/backgrounds/bg_theater.webp"),
      alt: "A small movie theater with a lit marquee and rows of seats",
    },
  },
  {
    id: "laundromat",
    name: "Laundry",
    pin: "🧺",
    blurb: "A row of washers, a TV with the sound off, and the smell of warm cotton. Do your laundry here.",
    hoursNote: "Open 6am–10pm.",
    hours: {
      slots: ["earlyMorning", "morning", "noon", "afternoon", "evening"],
      weekdays: ["mon", "tue", "wed", "thu", "fri", "sat", "sun"],
    },
    costsTime: true,
    startsUnlocked: false,
    x: 82,
    y: 48,
    scene: {
      name: "Laundry",
      from: "#D5E4EA",
      to: "#6A8A96",
      src: asset("art/backgrounds/bg_laundromat.webp"),
      alt: "A small laundromat with a row of washers",
    },
  },
  {
    id: "italian",
    name: "Italian",
    pin: "🇮🇹",
    blurb: "A narrow dining room, red sauce on the specials board, and tables close enough to hear the kitchen. Order from the full menu.",
    hoursNote: "Open 5pm–10pm.",
    hours: {
      slots: ["afternoon", "evening"],
      weekdays: ["mon", "tue", "wed", "thu", "fri", "sat", "sun"],
    },
    costsTime: true,
    startsUnlocked: false,
    x: 22,
    y: 48,
    scene: {
      name: "Italian",
      from: "#F0D2B0",
      to: "#7A3B32",
      src: asset("art/backgrounds/bg_italian.webp"),
      alt: "A narrow Italian dining room",
    },
  },
  {
    id: "observatory",
    name: "Observatory",
    pin: "🔭",
    blurb: "A dome on the hill above town. Telescope viewing under the stars.",
    hoursNote: "Open 10am–10pm.",
    hours: {
      slots: ["morning", "noon", "afternoon", "evening"],
      weekdays: ["mon", "tue", "wed", "thu", "fri", "sat", "sun"],
    },
    costsTime: true,
    startsUnlocked: false,
    x: 84,
    y: 16,
    scene: {
      name: "Observatory",
      from: "#1C2438",
      to: "#0C1020",
      src: asset("art/backgrounds/bg_observatory.webp"),
      alt: "An observatory dome against the night sky",
    },
  },
];

export function locationById(id: string | undefined): LocationDef | undefined {
  return LOCATIONS.find((l) => l.id === id);
}

export function isImageScene(scene: LocationDef["scene"]): scene is { src: string; alt: string } {
  return "src" in scene && !("name" in scene);
}

export function sceneLayers(scene: LocationDef["scene"]): {
  image?: { src: string; alt: string };
  placeholder?: { name: string; from: string; to: string };
} {
  if ("name" in scene) {
    return {
      placeholder: { name: scene.name, from: scene.from, to: scene.to },
      image: scene.src ? { src: scene.src, alt: scene.alt ?? scene.name } : undefined,
    };
  }
  return { image: scene };
}
