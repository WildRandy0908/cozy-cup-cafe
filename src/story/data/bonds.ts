import type { Bond, PersonId } from "../types";

/**
 * Relationship rules.
 * Friendship: Acquaintance, Friend, Close Friend, Best Friend.
 * Romance, only after a choice with `flirt: true`: Flirty, Exclusive, Dating, Lover, Soulmate.
 * Dana, Ellis, and Mom stay on the friendship track. A flirt choice does nothing to their track.
 * Each status has levels 1–5. `POINTS_PER_LEVEL` points fill the current level.
 * Filling level 5 moves to the next status at level 1.
 * A later story moment can set `flags["official:<id>"]` and the label becomes Girlfriend.
 */

export const POINTS_PER_LEVEL = 4;

export const FRIEND_TRACK = [
  { id: "acquaintance", label: "Acquaintance" },
  { id: "friend", label: "Friend" },
  { id: "close", label: "Close Friend" },
  { id: "best", label: "Best Friend" },
] as const;

export const ROMANCE_TRACK = [
  { id: "flirty", label: "Flirty" },
  { id: "exclusive", label: "Exclusive" },
  { id: "dating", label: "Dating" },
  { id: "lover", label: "Lover" },
  { id: "soulmate", label: "Soulmate" },
] as const;

export const OFFICIAL_LABEL = "Girlfriend";

export const ROMANCEABLE: PersonId[] = ["marlowe", "wren", "saoirse", "vera", "lucia"];

export function officialFlag(id: string): string {
  return `official:${id}`;
}

export function startBond(): Bond {
  return { track: "friend", status: 0, level: 1, points: 0 };
}

export function voiceKey(bond: Bond): string {
  if (bond.track === "romance") {
    return ROMANCE_TRACK[Math.min(bond.status, ROMANCE_TRACK.length - 1)].id;
  }
  return FRIEND_TRACK[Math.min(bond.status, FRIEND_TRACK.length - 1)].id;
}

export function bondLabel(id: string, bond: Bond, flags: Record<string, string | number | boolean>): string {
  if (bond.track === "romance" && flags[officialFlag(id)] === true) return OFFICIAL_LABEL;
  const list = bond.track === "romance" ? ROMANCE_TRACK : FRIEND_TRACK;
  return list[Math.min(Math.max(0, bond.status), list.length - 1)].label;
}

export function applyBond(bond: Bond, delta: number, flirt: boolean, romanceable: boolean): Bond {
  let next: Bond = { ...bond };
  if (!romanceable && next.track === "romance") {
    next = { ...next, track: "friend", status: Math.min(next.status, FRIEND_TRACK.length - 1) };
  }
  if (flirt && romanceable && next.track === "friend") {
    next = { track: "romance", status: 0, level: 1, points: 0 };
  }
  return move(next, delta, next.track === "romance" ? ROMANCE_TRACK.length - 1 : FRIEND_TRACK.length - 1);
}

function move(bond: Bond, delta: number, maxStatus: number): Bond {
  let status = bond.status;
  let level = bond.level;
  let points = bond.points + delta;
  const cap = POINTS_PER_LEVEL;
  while (points >= cap) {
    points -= cap;
    if (level < 5) {
      level += 1;
    } else if (status < maxStatus) {
      status += 1;
      level = 1;
    } else {
      points = cap;
      break;
    }
  }
  while (points < 0) {
    if (level > 1) {
      level -= 1;
      points += cap;
    } else if (status > 0) {
      status -= 1;
      level = 5;
      points += cap;
    } else {
      points = 0;
      break;
    }
  }
  return { ...bond, status, level, points };
}
