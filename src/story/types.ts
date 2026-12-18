/** Story mode types. Chapter saves stay in `cozy-cup-cafe.v1` and are not used here. */

import type { ItemStack } from "./data/items";

export type TimeSlot = "earlyMorning" | "morning" | "noon" | "afternoon" | "evening" | "night";

export type Weekday = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

export type PronounChoice = "she" | "he" | "they" | "custom";

export type Player = {
  name: string;
  pronouns: PronounChoice;
  /** Used only when pronouns is "custom". */
  custom?: { subject: string; object: string; possessive: string };
  favoriteDrink: string;
};

export type StoryScreen = "bedroom" | "home" | "room" | "map" | "scene" | "shift" | "meeting" | "outing" | "date" | "mall" | "shop" | "call" | "ending";

export type Plan = {
  id: string;
  who: string;
  month: number;
  day: number;
  slot: TimeSlot;
  place: string;
};

export type ShiftProgress = {
  id: string;
  stage: "intro" | "event" | "orders" | "break" | "summary";
  index: number;
  correct: number;
  lastRight?: boolean;
  showingResult: boolean;
  /** One work event rolled for this shift. */
  eventId?: string;
  eventChoice?: string;
  eventPay?: number;
};

/** Friendship or romance. Rules live in `data/bonds.ts`. */
export type Bond = {
  track: "friend" | "romance";
  /** Index into that track's status list. */
  status: number;
  /** 1–5. Filling level 5 moves to the next status. */
  level: number;
  /** Points inside the current level. */
  points: number;
};

export type Meeting = {
  who: "wren" | "saoirse" | "vera" | "lucia";
  beat: number;
  reply?: string;
  /** After the meeting, start the shift or spend the visit. */
  then: "shift" | "place";
};

export type OutingProgress = {
  id: string;
  choice?: string;
};

export type DateProgress = {
  who: "marlowe" | "saoirse" | "wren";
  beat: number;
  half: number;
  reply?: string;
  stage: "play" | "goodnight" | "end";
  ending?: "peck" | "kiss" | "makeout" | "hug" | "goodnight";
};

/**
 * One season, Sep 1 morning through Dec 31 night.
 * Phase 2 can add hearts, inventory, and a real phone thread without a new save key:
 * hearts would be `Record<characterId, number>`, inventory a `string[]`.
 * Contacts already start in `met`.
 */
export type InboxEntry = {
  /** Set once the player sends a reply. */
  replyId?: string;
  read: boolean;
};

export type PhoneLook = {
  wallpaper: "gradient" | "harbor" | "dusk" | "linen";
  bubble: "blue" | "green" | "amber" | "rose";
  accent: "blue" | "green" | "amber" | "rose";
  text: "small" | "regular" | "large";
};

/** A saved picture. `src` and `sprite` are public asset paths, not image bytes. */
export type NeedId = "energy" | "hunger" | "hygiene" | "fun";
export type SkillId = "fitness" | "intelligence" | "music" | "cooking" | "charm";

export type SavedPhoto = {
  id: string;
  src: string;
  alt: string;
  sprite?: string;
  favorite?: boolean;
  month: number;
  day: number;
  slot: TimeSlot;
};

/** A character text that has not landed in the thread yet. */
export type OutboxItem = {
  id: string;
  who: string;
  text: string;
  month: number;
  day: number;
  slot: TimeSlot;
  image?: string;
};

export type StoryState = {
  v: 2;
  player: Player;
  month: number;
  day: number;
  slot: TimeSlot;
  money: number;
  /** Location ids the player has learned. Home and the café start here. */
  unlocked: string[];
  /** People in Contacts. Marlowe, Ellis, and Dana are there from day one. */
  met: string[];
  flags: Record<string, string | number | boolean>;
  /** Text threads. Missing id means they haven't been opened. */
  inbox: Record<string, InboxEntry>;
  /** Months (9–12) whose $500 rent has been paid. */
  rentPaid: number[];
  /** Months that stayed unpaid after the 1st. Kept after a late payment. */
  rentLate: number[];
  rentHistory: { month: number; day: number; amount: number }[];
  /** Relationship meters. Missing id means Acquaintance, level 1. */
  bonds: Partial<Record<string, Bond>>;
  /** Stacks of items from shops and around town. */
  inventory: ItemStack[];
  shop?: "florist" | "plush" | "food";
  /** Contact ids pinned to the top of the list. */
  favorites: string[];
  plans: Plan[];
  /** Which apartment room is open when screen is room. */
  room?: "bath" | "living" | "kitchen" | "guest";
  call?: {
    who: string;
    kind: "chat" | "hangout";
    from: StoryScreen;
    placeId?: string;
    /** Invite Over only: actions taken so far, running mood, and how the night ended. */
    round?: number;
    mood?: number;
    ending?: "stay" | "leave" | "early";
  };
  /** One continuous text thread per person. */
  chat: Record<string, ChatLine[]>;
  /** How many lines of each thread the player has already seen. */
  chatSeen: Record<string, number>;
  /** Thank-you texts and new incoming lines waiting to appear. */
  outbox: OutboxItem[];
  photos: SavedPhoto[];
  /** 0 to 100. They fall as the clock moves and are refilled by eating, washing, resting, and sleeping. */
  needs: Record<NeedId, number>;
  /** Experience points per skill. Level is derived in data/needs.ts. */
  skills: Record<SkillId, number>;
  /** Time spent so far on the current visit. The key resets it when the place or slot changes. */
  visit?: { key: string; used: number };
  phoneLook: PhoneLook;
  screen: StoryScreen;
  placeId?: string;
  shift?: ShiftProgress;
  meeting?: Meeting;
  outing?: OutingProgress;
  date?: DateProgress;
};

export type LocationHours = {
  slots: TimeSlot[];
  weekdays?: Weekday[];
  /** 9 = September … 12 = December. Omit for the whole season. */
  months?: number[];
};

export type LocationDef = {
  id: string;
  name: string;
  /** Short label on the map pin. */
  pin: string;
  blurb: string;
  /** Shown on the map card. */
  hoursNote: string;
  hours: LocationHours;
  /** Travel spends the current time slot. Going home does not. */
  costsTime: boolean;
  startsUnlocked: boolean;
  /** Map position, percentages of the map box. */
  x: number;
  y: number;
  /**
   * Full-screen plate. An image `src` is tried first.
   * If the file is not in the repo yet, `name`/`from`/`to` is the gradient stand-in.
   * Dropping a WebP at `src` replaces the gradient with no other code change.
   */
  scene:
    | { src: string; alt: string }
    | { name: string; from: string; to: string; src?: string; alt?: string };
  /**
   * Set on the café only. The player is the barista.
   * Coworker ids match `PEOPLE` and the shifts they work.
   */
  playerJob?: string;
  coworkerIds?: string[];
};

export type ShiftDef = {
  id: string;
  locationId: string;
  weekday: Weekday;
  slot: "earlyMorning" | "evening";
  /** You on the bar, before any order. */
  intro: string;
  /**
   * Marlowe, when she is in the kitchen this shift.
   * Null means she is off and `coverNote` is shown instead.
   */
  coworkerId: "marlowe" | null;
  coworkerExpr?: "neutral" | "happy" | "awkward";
  coworkerLine: string | null;
  coverNote: string | null;
  goodbye: string | null;
};

export type DropIn = {
  id: string;
  who: "wren" | "saoirse" | "vera" | "lucia";
  where: string;
  slots: TimeSlot[];
  weekdays: Weekday[];
  /** Customer at the café, or out somewhere else in the city. */
  role: "customer" | "out";
  expr: "neutral" | "happy" | "awkward";
  line: string;
};

export type DatedEvent = {
  id: string;
  month: number;
  day: number;
  slot?: TimeSlot;
  title: string;
  text: string;
};

export type PersonId = "marlowe" | "wren" | "saoirse" | "ellis" | "dana" | "mom" | "vera" | "lucia";

export type ChatLine = {
  id: string;
  from: "them" | "you";
  text: string;
  month?: number;
  day?: number;
  slot?: TimeSlot;
  /** Public asset path for a picture in the thread. */
  image?: string;
};

export type PersonDef = {
  id: PersonId;
  name: string;
  /** One line for the phone list. */
  phone: string;
};
