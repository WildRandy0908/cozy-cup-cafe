import { LOCATIONS } from "./data/locations";
import { SHIFTS } from "./data/shifts";
import { MONTH_DAYS, SLOTS } from "./time";
import type { Player, StoryState, TimeSlot } from "./types";

/** Kept apart from the chapter save (`cozy-cup-cafe.v1`). */
export const STORY_STORAGE_KEY = "cozy-cup-cafe.story.v1";

export type StorySlotId = "slot1" | "slot2";

export type StoryFile = {
  v: 1;
  autosave?: StoryState;
  slots: Partial<Record<StorySlotId, StoryState>>;
};

const SLOTS_SET = new Set<string>(SLOTS);
const PRONOUNS = new Set(["she", "he", "they", "custom"]);
const SCREENS = new Set(["bedroom", "map", "scene", "shift", "ending"]);
const PLACES = new Set(LOCATIONS.map((l) => l.id));
const SHIFT_IDS = new Set(SHIFTS.map((s) => s.id));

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

export function sanitizeState(raw: unknown): StoryState | null {
  if (!raw || typeof raw !== "object") return null;
  const s = raw as StoryState;
  if (s.v !== 1) return null;
  const player = asPlayer(s.player);
  if (!player) return null;
  if (!MONTH_DAYS[s.month] || typeof s.day !== "number" || s.day < 1 || s.day > MONTH_DAYS[s.month]) return null;
  if (typeof s.slot !== "string" || !SLOTS_SET.has(s.slot)) return null;
  if (typeof s.money !== "number" || !Number.isFinite(s.money) || s.money < 0 || s.money > 100000) return null;
  if (!Array.isArray(s.unlocked) || !Array.isArray(s.met)) return null;
  const unlocked = s.unlocked.filter((id) => typeof id === "string" && PLACES.has(id));
  const met = s.met.filter((id) => id === "marlowe" || id === "wren" || id === "saoirse");
  if (!s.flags || typeof s.flags !== "object" || Array.isArray(s.flags)) return null;
  if (typeof s.screen !== "string" || !SCREENS.has(s.screen)) return null;
  const placeId = typeof s.placeId === "string" && PLACES.has(s.placeId) ? s.placeId : undefined;
  let screen = s.screen;
  let shift = s.shift;
  if (screen === "scene" && !placeId) screen = "map";
  if (screen === "shift") {
    const stageOk = shift && (shift.stage === "intro" || shift.stage === "orders" || shift.stage === "summary");
    if (!shift || !SHIFT_IDS.has(shift.id) || !stageOk) {
      screen = "bedroom";
      shift = undefined;
    } else {
      const index = Math.max(0, Math.min(3, Math.floor(shift.index) || 0));
      const correct = Math.max(0, Math.min(3, Math.floor(shift.correct) || 0));
      shift = {
        id: shift.id,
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
  const flags: StoryState["flags"] = {};
  for (const [k, v] of Object.entries(s.flags)) {
    if (typeof v === "string" || typeof v === "number" || typeof v === "boolean") flags[k] = v;
  }
  return {
    v: 1,
    player,
    month: s.month,
    day: s.day,
    slot: s.slot as TimeSlot,
    money: Math.floor(s.money),
    unlocked: unlocked.includes("home") ? unlocked : ["home", ...unlocked],
    met: met.includes("marlowe") ? met : ["marlowe", ...met],
    flags,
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
