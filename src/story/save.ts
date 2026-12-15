import { startBond } from "./data/bonds";
import { NEED_IDS, SKILL_IDS, START_NEEDS, START_SKILLS } from "./data/needs";
import { LOCATIONS } from "./data/locations";
import { meetingBeats } from "./data/meetings";
import { LEGACY_SHIFT_IDS, shiftById } from "./data/shifts";
import { THREADS } from "./data/threads";
import { workEventById } from "./data/work";
import { MONTH_DAYS, migrateSlot } from "./time";
import { outingById } from "./data/outings";
import { DEFAULT_PHONE } from "./logic";
import type { Bond, ChatLine, DateProgress, InboxEntry, Meeting, OutboxItem, OutingProgress, PhoneLook, Plan, Player, SavedPhoto, StoryState, TimeSlot } from "./types";

/** Kept apart from the chapter save (`cozy-cup-cafe.v1`). */
export const STORY_STORAGE_KEY = "cozy-cup-cafe.story.v1";

export type StorySlotId = "slot1" | "slot2";

export type StoryFile = {
  v: 1;
  autosave?: StoryState;
  slots: Partial<Record<StorySlotId, StoryState>>;
};

const PRONOUNS = new Set(["she", "he", "they", "custom"]);
const SCREENS = new Set(["bedroom", "home", "room", "map", "scene", "shift", "meeting", "outing", "date", "mall", "shop", "call", "ending"]);
const ROOMS = new Set(["bath", "living", "kitchen", "guest"]);
const PLAN_SLOTS = new Set(["earlyMorning", "morning", "noon", "afternoon", "evening", "night"]);
const STARTERS = ["marlowe", "ellis", "dana", "mom"] as const;
const PLACES = new Set(LOCATIONS.map((l) => l.id));
const PEOPLE = new Set(["marlowe", "wren", "saoirse", "ellis", "dana", "mom", "vera", "lucia"]);
const MONTHS = new Set([9, 10, 11, 12]);

function asPlayer(v: unknown): Player | null {
  if (!v || typeof v !== "object") return null;
  const p = v as Player;
  if (typeof p.name !== "string" || p.name.trim().length === 0 || p.name.length > 24) return null;
  if (!PRONOUNS.has(p.pronouns)) return null;
  if (typeof p.favoriteDrink !== "string" || p.favoriteDrink.length === 0 || p.favoriteDrink.length > 40) return null;
  if (p.pronouns === "custom") {
    const c = p.custom;
    if (!c || typeof c.subject !== "string" || typeof c.object !== "string" || typeof c.possessive !== "string") return null;
  }
  return {
    name: p.name.trim(),
    pronouns: p.pronouns,
    custom: p.pronouns === "custom" ? p.custom : undefined,
    favoriteDrink: p.favoriteDrink,
  };
}

const THREAD_IDS = new Set(THREADS.map((t) => t.id));

function migrateShiftId(id: string): string {
  return LEGACY_SHIFT_IDS[id] ?? id;
}

function migrateFlags(raw: Record<string, unknown>): StoryState["flags"] {
  const flags: StoryState["flags"] = {};
  for (const [k, v] of Object.entries(raw)) {
    if (typeof v !== "string" && typeof v !== "number" && typeof v !== "boolean") continue;
    let key = k;
    for (const [oldId, newId] of Object.entries(LEGACY_SHIFT_IDS)) {
      key = key.replaceAll(`worked:${oldId}:`, `worked:${newId}:`);
    }
    flags[key] = v;
  }
  return flags;
}

function migrateInbox(raw: unknown): Record<string, InboxEntry> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const inbox: Record<string, InboxEntry> = {};
  for (const [id, entry] of Object.entries(raw as Record<string, InboxEntry>)) {
    const known = THREAD_IDS.has(id) || /^(ellis|dana|marlowe|mom|saoirse|wren)-[a-z0-9-]+$/.test(id);
    if (!known || !entry || typeof entry !== "object") continue;
    inbox[id] = {
      read: entry.read === true,
      replyId: typeof entry.replyId === "string" ? entry.replyId : undefined,
    };
  }
  return inbox;
}

export function sanitizeState(raw: unknown): StoryState | null {
  if (!raw || typeof raw !== "object") return null;
  const s = raw as {
    v: number;
    player: Player;
    month: number;
    day: number;
    slot: string;
    money: number;
    unlocked: string[];
    met: string[];
    flags: Record<string, unknown>;
    inbox?: StoryState["inbox"];
    rentPaid?: number[];
    rentLate?: number[];
    rentHistory?: { month: number; day: number; amount: number }[];
    bonds?: Record<string, Bond>;
    screen: StoryState["screen"];
    placeId?: string;
    shift?: StoryState["shift"];
    meeting?: Meeting;
    outing?: OutingProgress;
    date?: DateProgress;
    inventory?: unknown;
    chat?: Record<string, ChatLine[]>;
    shop?: string;
    call?: { who?: string; kind?: string; from?: string; placeId?: string; round?: number; mood?: number; ending?: string };
    favorites?: string[];
    plans?: Plan[];
    room?: string;
    chatSeen?: Record<string, number>;
    outbox?: OutboxItem[];
    photos?: SavedPhoto[];
    needs?: Record<string, unknown>;
    skills?: Record<string, unknown>;
    visit?: { key?: unknown; used?: unknown };
    phoneLook?: PhoneLook;
  };
  if (s.v !== 1 && s.v !== 2) return null;
  const player = asPlayer(s.player);
  if (!player) return null;
  if (!MONTH_DAYS[s.month] || typeof s.day !== "number" || s.day < 1 || s.day > MONTH_DAYS[s.month]) return null;
  const slot = typeof s.slot === "string" ? migrateSlot(s.slot) : null;
  if (!slot) return null;
  if (typeof s.money !== "number" || !Number.isFinite(s.money) || s.money < 0 || s.money > 100000) return null;
  if (!Array.isArray(s.unlocked) || !Array.isArray(s.met)) return null;
  const unlocked = s.unlocked.filter((id) => typeof id === "string" && PLACES.has(id));
  let met = s.met.filter((id): id is StoryState["met"][number] => typeof id === "string" && PEOPLE.has(id));
  for (const id of ["marlowe", "ellis", "dana", "mom"] as const) {
    if (!met.includes(id)) met = [id, ...met];
  }
  if (!s.flags || typeof s.flags !== "object" || Array.isArray(s.flags)) return null;
  if (typeof s.screen !== "string" || !SCREENS.has(s.screen)) return null;
  const placeId = typeof s.placeId === "string" && PLACES.has(s.placeId) ? s.placeId : undefined;
  let screen = s.screen;
  let shift = s.shift;
  let migratedSlot: TimeSlot = slot;
  if (screen === "scene" && !placeId) screen = "map";
  if (screen === "shift") {
    const stageOk = shift && (shift.stage === "intro" || shift.stage === "event" || shift.stage === "orders" || shift.stage === "break" || shift.stage === "summary");
    const shiftId = shift ? migrateShiftId(shift.id) : "";
    if (!shift || !shiftById(shiftId) || !stageOk) {
      screen = "bedroom";
      shift = undefined;
    } else {
      if (shift.id !== shiftId && migratedSlot === "morning") migratedSlot = "earlyMorning";
      const index = Math.max(0, Math.min(6, Math.floor(shift.index) || 0));
      const correct = Math.max(0, Math.min(6, Math.floor(shift.correct) || 0));
      const event = typeof shift.eventId === "string" && workEventById(shift.eventId) ? shift.eventId : undefined;
      let stage = shift.stage;
      if (stage === "event" && !event) stage = "orders";
      shift = {
        id: shiftId,
        stage,
        index,
        correct,
        showingResult: shift.showingResult === true,
        lastRight: shift.lastRight === true ? true : shift.lastRight === false ? false : undefined,
        eventId: event,
        eventChoice: typeof shift.eventChoice === "string" ? shift.eventChoice : undefined,
        eventPay: typeof shift.eventPay === "number" && Number.isFinite(shift.eventPay) ? Math.floor(shift.eventPay) : undefined,
      };
    }
  } else {
    shift = undefined;
  }
  let meeting: Meeting | undefined;
  if (screen === "meeting") {
    const rawMeeting = s.meeting;
    const who = rawMeeting?.who === "wren" || rawMeeting?.who === "saoirse" || rawMeeting?.who === "vera" || rawMeeting?.who === "lucia" ? rawMeeting.who : undefined;
    const beats = who ? meetingBeats(who, placeId).length : 0;
    const beat = rawMeeting && typeof rawMeeting.beat === "number" ? Math.floor(rawMeeting.beat) : -1;
    if (!who || !placeId || beat < 0 || beat >= beats) {
      screen = "map";
    } else {
      meeting = {
        who,
        beat,
        reply: typeof rawMeeting?.reply === "string" ? rawMeeting.reply : undefined,
        then: rawMeeting?.then === "shift" ? "shift" : "place",
      };
    }
  }
  const months = (raw: unknown): number[] =>
    Array.isArray(raw) ? raw.filter((n): n is number => typeof n === "number" && MONTHS.has(n)) : [];
  let rentPaid = months(s.rentPaid);
  if (!rentPaid.includes(9)) rentPaid = [...rentPaid, 9];
  let rentLate = months(s.rentLate).filter((month) => month !== 9);
  if (s.month !== 9 && s.day >= 2 && !rentPaid.includes(s.month) && !rentLate.includes(s.month)) rentLate = [...rentLate, s.month];
  const rentHistory = Array.isArray(s.rentHistory)
    ? s.rentHistory.filter(
        (row) =>
          row &&
          typeof row.month === "number" &&
          MONTHS.has(row.month) &&
          typeof row.day === "number" &&
          row.day >= 1 &&
          row.day <= 31 &&
          row.amount === 500,
      )
    : [];
  let outing: OutingProgress | undefined;
  if (screen === "outing") {
    const id = s.outing && typeof s.outing.id === "string" ? s.outing.id : "";
    if (!outingById(id) || !placeId) screen = "map";
    else outing = { id, choice: typeof s.outing?.choice === "string" ? s.outing.choice : undefined };
  }
  let date: DateProgress | undefined;
  if (screen === "date") {
    const rawDate = s.date;
    const who = rawDate?.who === "marlowe" || rawDate?.who === "saoirse" || rawDate?.who === "wren" ? rawDate.who : undefined;
    const beats = who ? 10 : 0;
    const beat = rawDate && typeof rawDate.beat === "number" ? Math.floor(rawDate.beat) : -1;
    const stage = rawDate?.stage === "play" || rawDate?.stage === "goodnight" || rawDate?.stage === "end" ? rawDate.stage : undefined;
    if (!who || beat < 0 || beat >= beats || !stage) screen = "map";
    else {
      date = {
        who,
        beat,
        half: Math.max(0, Math.min(20, Math.floor(rawDate?.half ?? 0))),
        reply: typeof rawDate?.reply === "string" ? rawDate.reply : undefined,
        stage,
        ending: rawDate?.ending === "peck" || rawDate?.ending === "kiss" || rawDate?.ending === "makeout" || rawDate?.ending === "hug" || rawDate?.ending === "goodnight" ? rawDate.ending : undefined,
      };
    }
  }
  if (screen === "room" && !(s.room && ROOMS.has(s.room))) screen = "home";
  const bonds = migrateBonds(s.bonds, met);
  const inventory = cleanInventory(s.inventory);
  return {
    v: 2,
    player,
    month: s.month,
    day: s.day,
    slot: migratedSlot,
    money: Math.floor(s.money),
    unlocked: unlocked.includes("home") ? unlocked : ["home", ...unlocked],
    met,
    flags: migrateFlags(s.flags as Record<string, unknown>),
    inbox: migrateInbox(s.inbox),
    rentPaid,
    rentLate,
    rentHistory,
    bonds,
    inventory,
    chat: cleanChat(s.chat),
    chatSeen: cleanSeen(s.chatSeen),
    outbox: cleanOutbox(s.outbox),
    photos: cleanPhotos(s.photos),
    needs: cleanNeeds(s.needs),
    skills: cleanSkills(s.skills),
    visit: cleanVisit(s.visit),
    phoneLook: cleanPhone(s.phoneLook),
    screen,
    placeId: screen === "home" || screen === "room" || screen === "bedroom" ? "home" : screen === "scene" || screen === "shift" || screen === "meeting" || screen === "outing" || screen === "date" || screen === "mall" || screen === "shop" || screen === "call" ? placeId ?? (screen === "mall" || screen === "shop" ? "mall" : screen === "date" ? "orchard" : "cafe") : undefined,
    shop: screen === "shop" && (s.shop === "florist" || s.shop === "plush" || s.shop === "food") ? s.shop : undefined,
    favorites: cleanFavorites(s.favorites),
    plans: cleanPlans(s.plans),
    room: screen === "room" && s.room && ROOMS.has(s.room) ? (s.room as StoryState["room"]) : undefined,
    call:
      screen === "call" && s.call && typeof s.call.who === "string" && PEOPLE.has(s.call.who) && (s.call.kind === "chat" || s.call.kind === "hangout")
        ? {
            who: s.call.who,
            kind: s.call.kind,
            from: s.call.from === "bedroom" || s.call.from === "home" || s.call.from === "room" || s.call.from === "map" || s.call.from === "scene" ? s.call.from : "map",
            placeId: typeof s.call.placeId === "string" ? s.call.placeId : undefined,
            round: s.call.kind === "hangout" && typeof s.call.round === "number" ? Math.max(0, Math.min(8, Math.floor(s.call.round))) : undefined,
            mood: s.call.kind === "hangout" && typeof s.call.mood === "number" ? Math.max(-20, Math.min(20, Math.floor(s.call.mood))) : undefined,
            ending: s.call.kind === "hangout" && (s.call.ending === "stay" || s.call.ending === "leave" || s.call.ending === "early") ? s.call.ending : undefined,
          }
        : undefined,
    shift: screen === "shift" ? shift : undefined,
    meeting: screen === "meeting" ? meeting : undefined,
    outing: screen === "outing" ? outing : undefined,
    date: screen === "date" ? date : undefined,
  };
}

function cleanFavorites(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return [...new Set(raw.filter((id): id is string => typeof id === "string" && PEOPLE.has(id)))];
}

function cleanPlans(raw: unknown): Plan[] {
  if (!Array.isArray(raw)) return [];
  const plans: Plan[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const plan = entry as Plan;
    if (typeof plan.who !== "string" || !PEOPLE.has(plan.who)) continue;
    if (!MONTHS.has(plan.month) || typeof plan.day !== "number") continue;
    if (!PLAN_SLOTS.has(plan.slot) || typeof plan.place !== "string") continue;
    plans.push({
      id: typeof plan.id === "string" ? plan.id.slice(0, 80) : `${plan.who}-${plan.month}-${plan.day}-${plan.slot}`,
      who: plan.who,
      month: plan.month,
      day: plan.day,
      slot: plan.slot,
      place: plan.place.slice(0, 40),
    });
  }
  return plans.slice(0, 24);
}

function cleanInventory(raw: unknown): StoryState["inventory"] {
  if (!Array.isArray(raw)) return [];
  const totals = new Map<string, number>();
  for (const entry of raw) {
    if (typeof entry === "string" && entry.length > 0 && entry.length < 40) {
      totals.set(entry, (totals.get(entry) ?? 0) + 1);
    } else if (entry && typeof entry === "object" && typeof (entry as { id?: string }).id === "string") {
      const id = (entry as { id: string }).id.slice(0, 40);
      const qty = Math.max(0, Math.min(99, Math.floor((entry as { qty?: number }).qty ?? 1)));
      if (id) totals.set(id, (totals.get(id) ?? 0) + qty);
    }
  }
  return [...totals.entries()].filter(([, qty]) => qty > 0).map(([id, qty]) => ({ id, qty }));
}

const LOOK_WALLS = new Set(["gradient", "harbor", "dusk", "linen"]);
const LOOK_COLORS = new Set(["blue", "green", "amber", "rose"]);
const LOOK_TEXT = new Set(["small", "regular", "large"]);
const PLAN_SLOT_SET = PLAN_SLOTS;

function cleanLine(line: ChatLine): ChatLine {
  const month = line.month;
  const day = line.day;
  const slot = line.slot;
  const image = typeof line.image === "string" && line.image.length > 0 && line.image.length < 180 && !line.image.startsWith("data:") ? line.image : undefined;
  return {
    id: line.id.slice(0, 80),
    from: line.from,
    text: line.text.slice(0, 400),
    month: typeof month === "number" && MONTHS.has(month) ? month : undefined,
    day: typeof day === "number" ? day : undefined,
    slot: typeof slot === "string" && PLAN_SLOT_SET.has(slot) ? slot : undefined,
    image,
  };
}

function cleanSeen(raw: unknown): Record<string, number> {
  const seen: Record<string, number> = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return seen;
  for (const [who, count] of Object.entries(raw as Record<string, number>)) {
    if (!PEOPLE.has(who) || typeof count !== "number" || !Number.isFinite(count)) continue;
    seen[who] = Math.max(0, Math.min(400, Math.floor(count)));
  }
  return seen;
}

function cleanOutbox(raw: unknown): StoryState["outbox"] {
  if (!Array.isArray(raw)) return [];
  const items: StoryState["outbox"] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const item = entry as OutboxItem;
    if (typeof item.who !== "string" || !PEOPLE.has(item.who)) continue;
    if (typeof item.id !== "string" || typeof item.text !== "string") continue;
    if (!MONTHS.has(item.month) || typeof item.slot !== "string" || !PLAN_SLOT_SET.has(item.slot)) continue;
    items.push({
      id: item.id.slice(0, 80),
      who: item.who,
      text: item.text.slice(0, 400),
      month: item.month,
      day: item.day,
      slot: item.slot,
      image: typeof item.image === "string" && !item.image.startsWith("data:") ? item.image.slice(0, 180) : undefined,
    });
  }
  return items.slice(0, 40);
}

function cleanPhotos(raw: unknown): StoryState["photos"] {
  if (!Array.isArray(raw)) return [];
  const photos: StoryState["photos"] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const photo = entry as SavedPhoto;
    if (typeof photo.id !== "string" || typeof photo.src !== "string" || photo.src.startsWith("data:")) continue;
    if (!MONTHS.has(photo.month) || typeof photo.slot !== "string" || !PLAN_SLOT_SET.has(photo.slot)) continue;
    photos.push({
      id: photo.id.slice(0, 80),
      src: photo.src.slice(0, 180),
      alt: typeof photo.alt === "string" ? photo.alt.slice(0, 160) : "Photo",
      sprite: typeof photo.sprite === "string" && !photo.sprite.startsWith("data:") ? photo.sprite.slice(0, 180) : undefined,
      favorite: photo.favorite === true ? true : undefined,
      month: photo.month,
      day: photo.day,
      slot: photo.slot,
    });
  }
  return photos.slice(0, 60);
}

function cleanNeeds(raw: unknown): StoryState["needs"] {
  const out = { ...START_NEEDS };
  if (!raw || typeof raw !== "object") return out;
  for (const id of NEED_IDS) {
    const value = (raw as Record<string, unknown>)[id];
    if (typeof value === "number" && Number.isFinite(value)) out[id] = Math.max(0, Math.min(100, Math.round(value)));
  }
  return out;
}

function cleanSkills(raw: unknown): StoryState["skills"] {
  const out = { ...START_SKILLS };
  if (!raw || typeof raw !== "object") return out;
  for (const id of SKILL_IDS) {
    const value = (raw as Record<string, unknown>)[id];
    if (typeof value === "number" && Number.isFinite(value)) out[id] = Math.max(0, Math.min(500, Math.floor(value)));
  }
  return out;
}

function cleanVisit(raw: unknown): StoryState["visit"] {
  if (!raw || typeof raw !== "object") return undefined;
  const visit = raw as { key?: unknown; used?: unknown };
  if (typeof visit.key !== "string" || typeof visit.used !== "number" || !Number.isFinite(visit.used)) return undefined;
  return { key: visit.key.slice(0, 60), used: Math.max(0, Math.min(9, Math.floor(visit.used))) };
}

function cleanPhone(raw: unknown): PhoneLook {
  const look = raw && typeof raw === "object" ? (raw as PhoneLook) : DEFAULT_PHONE;
  return {
    wallpaper: LOOK_WALLS.has(look.wallpaper) ? look.wallpaper : "gradient",
    bubble: LOOK_COLORS.has(look.bubble) ? look.bubble : "blue",
    accent: LOOK_COLORS.has(look.accent) ? look.accent : "amber",
    text: LOOK_TEXT.has(look.text) ? look.text : "regular",
  };
}

function cleanChat(raw: unknown): StoryState["chat"] {
  const chat: StoryState["chat"] = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return chat;
  for (const [who, lines] of Object.entries(raw as Record<string, ChatLine[]>)) {
    if (!PEOPLE.has(who) || !Array.isArray(lines)) continue;
    chat[who] = lines
      .filter((line) => line && (line.from === "them" || line.from === "you") && typeof line.text === "string" && typeof line.id === "string")
      .slice(0, 200)
      .map((line) => cleanLine(line));
  }
  return chat;
}

function migrateBonds(raw: unknown, met: string[]): StoryState["bonds"] {
  const source = raw && typeof raw === "object" && !Array.isArray(raw) ? (raw as Record<string, Bond>) : {};
  const bonds: StoryState["bonds"] = {};
  const ids = new Set([...STARTERS, ...met]);
  for (const id of ids) {
    if (!PEOPLE.has(id)) continue;
    bonds[id] = cleanBond(source[id], id === "ellis" || id === "dana" || id === "mom");
  }
  return bonds;
}

function cleanBond(raw: Bond | undefined, friendOnly: boolean): Bond {
  const fallback = startBond();
  if (!raw || (raw.track !== "friend" && raw.track !== "romance")) return fallback;
  const track = friendOnly ? "friend" : raw.track;
  const max = track === "romance" ? 4 : 3;
  const status = Math.max(0, Math.min(max, Math.floor(raw.status) || 0));
  const level = Math.max(1, Math.min(5, Math.floor(raw.level) || 1));
  const points = Math.max(0, Math.min(4, Math.floor(raw.points) || 0));
  return { track, status, level, points };
}

function emptyFile(): StoryFile {
  return { v: 1, slots: {} };
}

export function loadStoryFile(): StoryFile {
  try {
    const raw = localStorage.getItem(STORY_STORAGE_KEY);
    if (!raw) return emptyFile();
    const data = JSON.parse(raw) as StoryFile;
    if (!data || data.v !== 1) return emptyFile();
    const slots: StoryFile["slots"] = {};
    const slot1 = sanitizeState(data.slots?.slot1);
    const slot2 = sanitizeState(data.slots?.slot2);
    if (slot1) slots.slot1 = slot1;
    if (slot2) slots.slot2 = slot2;
    const autosave = sanitizeState(data.autosave) ?? undefined;
    return { v: 1, autosave, slots };
  } catch {
    return emptyFile();
  }
}

function writeFile(file: StoryFile): void {
  try {
    localStorage.setItem(STORY_STORAGE_KEY, JSON.stringify(file));
  } catch {
    // Private mode: the season stays in memory until the tab closes.
  }
}

export function writeAutosave(state: StoryState): void {
  const file = loadStoryFile();
  file.autosave = state;
  writeFile(file);
}

export function writeSlot(id: StorySlotId, state: StoryState): void {
  const file = loadStoryFile();
  file.slots[id] = state;
  file.autosave = state;
  writeFile(file);
}

/** Settings > Reset progress clears the season as well as the chapter save. */
export function clearStoryFile(): void {
  try {
    localStorage.removeItem(STORY_STORAGE_KEY);
  } catch {
    // Private mode: nothing was stored.
  }
}
