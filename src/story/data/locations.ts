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
    pin: "Home",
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
    name: "Cozy Cup Café",
    pin: "Café",
    blurb: "You work the bar. Marlowe works the ovens. On most shifts you are both here.",
    hoursNote: "Open from early morning through evening.",
    hours: { slots: ["earlyMorning", "morning", "noon", "afternoon", "evening"] },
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
    name: "Riverside Park",
    pin: "Park",
    blurb: "A path, a few benches, and the river moving slower than the street. People walk dogs and don't ask you for anything.",
    hoursNote: "Open morning through evening. Closed early morning and at night.",
    hours: { slots: ["morning", "noon", "afternoon", "evening"] },
    costsTime: true,
    startsUnlocked: false,
    x: 20,
    y: 38,
    scene: {
      name: "Riverside Park",
      from: "#9BB58A",
      to: "#2F4A38",
      src: asset("art/backgrounds/bg_park.webp"),
      alt: "A riverside path with benches, trees, and a slow river",
    },
  },
  {
    id: "library",
    name: "City Library",
    pin: "Library",
    blurb: "Quiet rooms, tall windows, and tables nobody rushes you out of. The atlas shelves are in the back.",
    hoursNote: "Open noon through evening. Closed Sundays.",
    hours: {
      slots: ["noon", "afternoon", "evening"],
      weekdays: ["mon", "tue", "wed", "thu", "fri", "sat"],
    },
    costsTime: true,
    startsUnlocked: false,
    x: 72,
    y: 34,
    scene: {
      name: "City Library",
      from: "#D7CBB4",
      to: "#4A3C32",
      src: asset("art/backgrounds/bg_library.webp"),
      alt: "A quiet library reading room with tall windows and atlas shelves",
    },
  },
  {
    id: "lantern",
    name: "The Lantern Room",
    pin: "Lantern",
    blurb: "A small stage, low lights, and a door that sticks. Sets run in the evening, then everyone goes home.",
    hoursNote: "Open Thursday and Saturday evenings.",
    hours: { slots: ["evening"], weekdays: ["thu", "sat"] },
    costsTime: true,
    startsUnlocked: false,
    x: 70,
    y: 52,
    scene: {
      name: "The Lantern Room",
      from: "#5C4A6A",
      to: "#1A1218",
      src: asset("art/backgrounds/bg_lantern.webp"),
      alt: "A small evening music room with a low stage and warm lamps",
    },
  },
  {
    id: "orchard",
    name: "North Orchard",
    pin: "Orchard",
    blurb: "Apple trees off the north road, past the last regular bus stop. Ladders, crates, and cold air. Nobody from the café works the rows.",
    hoursNote: "Weekend mornings through afternoons, September through November.",
    hours: {
      slots: ["morning", "noon", "afternoon"],
      weekdays: ["sat", "sun"],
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
    name: "South Shore",
    pin: "Shore",
    blurb: "Wind, a long flat of wet sand, and the city behind you looking smaller than it did on the bus.",
    hoursNote: "Noon through evening in September and October.",
    hours: { slots: ["noon", "afternoon", "evening"], months: [9, 10] },
    costsTime: true,
    startsUnlocked: false,
    x: 16,
    y: 70,
    scene: BEACH_SHORE,
  },
  {
    id: "gym",
    name: "Harbor Gym",
    pin: "Gym",
    blurb: "A bright room of weights, bikes, and people who nod and leave you alone. The radio is always a little too loud.",
    hoursNote: "Early morning, morning, and evening. Closed Sunday.",
    hours: {
      slots: ["earlyMorning", "morning", "evening"],
      weekdays: ["mon", "tue", "wed", "thu", "fri", "sat"],
    },
    costsTime: true,
    startsUnlocked: false,
    x: 30,
    y: 56,
    scene: {
      name: "Harbor Gym",
      from: "#C9D4C4",
      to: "#3E4A42",
      src: asset("art/backgrounds/bg_gym.webp"),
      alt: "A small gym with weights, bikes, and tall windows",
    },
  },
  {
    id: "mall",
    name: "The Midtown Mall",
    pin: "Mall",
    blurb: "Two floors, a food court that smells like pretzels, and a fountain nobody sits in. Easy to lose an hour.",
    hoursNote: "Noon through evening, Monday through Saturday.",
    hours: { slots: ["noon", "afternoon", "evening"], weekdays: ["mon", "tue", "wed", "thu", "fri", "sat"] },
    costsTime: true,
    startsUnlocked: false,
    x: 58,
    y: 28,
    scene: {
      name: "The Midtown Mall",
      from: "#E4D7C8",
      to: "#6A5348",
      src: asset("art/backgrounds/bg_mall.webp"),
      alt: "A mall corridor with shops and a fountain",
    },
  },
  {
    id: "theater",
    name: "The Rialto",
    pin: "Theater",
    blurb: "One screen, sticky floors, and a marquee that still uses plastic letters. The back row is the good one.",
    hoursNote: "Open every night.",
    hours: { slots: ["evening", "night"] },
    costsTime: true,
    startsUnlocked: false,
    x: 36,
    y: 22,
    scene: {
      name: "The Rialto",
      from: "#2A2438",
      to: "#121018",
      src: asset("art/backgrounds/bg_theater.webp"),
      alt: "A small movie theater with a lit marquee and rows of seats",
    },
  },
  {
    id: "laundromat",
    name: "The Spin Room",
    pin: "Laundry",
    blurb: "A row of washers, a TV with the sound off, and the smell of warm cotton. People come in with baskets and leave lighter.",
    hoursNote: "Morning through afternoon, every day.",
    hours: { slots: ["morning", "noon", "afternoon"] },
    costsTime: true,
    startsUnlocked: false,
    x: 82,
    y: 48,
    scene: {
      name: "The Spin Room",
      from: "#D5E4EA",
      to: "#6A8A96",
      src: asset("art/backgrounds/bg_laundromat.webp"),
      alt: "A small laundromat with a row of washers",
    },
  },
  {
    id: "italian",
    name: "Casa Viola",
    pin: "Italian",
    blurb: "A narrow dining room, red sauce on the specials board, and tables close enough to hear the kitchen.",
    hoursNote: "Evenings, for dinner.",
    hours: { slots: ["evening"] },
    costsTime: true,
    startsUnlocked: false,
    x: 22,
    y: 48,
    scene: {
      name: "Casa Viola",
      from: "#F0D2B0",
      to: "#7A3B32",
      src: asset("art/backgrounds/bg_italian.webp"),
      alt: "A narrow Italian dining room",
    },
  },
  {
    id: "observatory",
    name: "Hill Observatory",
    pin: "Observatory",
    blurb: "A dome on the hill above town. The show starts when the streetlights do.",
    hoursNote: "Open in the evening and at night.",
    hours: { slots: ["evening", "night"] },
    costsTime: true,
    startsUnlocked: false,
    x: 84,
    y: 16,
    scene: {
      name: "Hill Observatory",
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
