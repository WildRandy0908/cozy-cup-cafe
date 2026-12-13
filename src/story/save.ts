import { LOCATIONS } from "./data/locations";
import { LEGACY_SHIFT_IDS, shiftById } from "./data/shifts";
import { THREADS } from "./data/threads";
import { MONTH_DAYS, migrateSlot } from "./time";
import type { InboxEntry, Player, StoryState, TimeSlot } from "./types";

/** Kept apart from the chapter save (`cozy-cup-cafe.v1`). */
export const STORY_STORAGE_KEY = "cozy-cup-cafe.story.v1";

export type StorySlotId = "slot1" | "slot2";

export type StoryFile = {
  v: 1;
  autosave?: StoryState;
  slots: Partial<Record<StorySlotId, StoryState>>;
};

const PRONOUNS = new Set(["she", "he", "they", "custom"]);
const SCREENS = new Set(["bedroom", "map", "scene", "shift", "ending"]);
const PLACES = new Set(LOCATIONS.map((l) => l.id));
const PEOPLE = new Set(["marlowe", "wren", "saoirse", "ellis", "dana"]);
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
    const known = THREAD_IDS.has(id) || /^(ellis|dana)-[a-z0-9-]+$/.test(id);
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
    screen: StoryState["screen"];
    placeId?: string;
    shift?: StoryState["shift"];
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
  for (const id of ["marlowe", "ellis", "dana"] as const) {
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
    const stageOk = shift && (shift.stage === "intro" || shift.stage === "orders" || shift.stage === "summary");
    const shiftId = shift ? migrateShiftId(shift.id) : "";
    if (!shift || !shiftById(shiftId) || !stageOk) {
      screen = "bedroom";
      shift = undefined;
    } else {
      if (shift.id !== shiftId && migratedSlot === "morning") migratedSlot = "earlyMorning";
      const index = Math.max(0, Math.min(3, Math.floor(shift.index) || 0));
      const correct = Math.max(0, Math.min(3, Math.floor(shift.correct) || 0));
      shift = {
        id: shiftId,
        stage: shift.stage,
        index,
        correct,
        showingResult: shift.showingResult === true,
        lastRight: shift.lastRight === true ? true : shift.lastRight === false ? false : undefined,
      };
    }
  } else {
    shift = undefined;
  }
  const months = (raw: unknown): number[] =>
    Array.isArray(raw) ? raw.filter((n): n is number => typeof n === "number" && MONTHS.has(n)) : [];
  const rentPaid = months(s.rentPaid);
  let rentLate = months(s.rentLate);
  if (s.day >= 2 && !rentPaid.includes(s.month) && !rentLate.includes(s.month)) rentLate = [...rentLate, s.month];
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
    screen,
    placeId: screen === "scene" || screen === "shift" ? placeId ?? "cafe" : undefined,
    shift: screen === "shift" ? shift : undefined,
  };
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
