import type { NeedId, SkillId } from "../types";

export const NEED_IDS: NeedId[] = ["energy", "hunger", "hygiene", "fun"];
export const SKILL_IDS: SkillId[] = ["fitness", "intelligence", "music", "cooking", "charm"];

export const NEED_LABEL: Record<NeedId, string> = {
  energy: "Energy",
  hunger: "Hunger",
  hygiene: "Hygiene",
  fun: "Fun",
};

/** What a low need is called on the Status screen. */
export const NEED_LOW_WORD: Record<NeedId, string> = {
  energy: "Tired",
  hunger: "Hungry",
  hygiene: "Scruffy",
  fun: "Bored",
};

export const SKILL_LABEL: Record<SkillId, string> = {
  fitness: "Fitness",
  intelligence: "Intelligence",
  music: "Music",
  cooking: "Cooking",
  charm: "Charm",
};

export const SKILL_BLURB: Record<SkillId, string> = {
  fitness: "Gym, jogging, long walks. Helps with Vera.",
  intelligence: "Library, telescope, study. Helps with Wren.",
  music: "The Lantern Room. Helps with Saoirse.",
  cooking: "The kitchen and the café. Helps with Marlowe and Lucia.",
  charm: "Time around people. Helps with chat, flirting, and making a move.",
};

export const START_NEEDS: Record<NeedId, number> = { energy: 85, hunger: 80, hygiene: 90, fun: 70 };
export const START_SKILLS: Record<SkillId, number> = { fitness: 0, intelligence: 0, music: 0, cooking: 0, charm: 0 };

/** Lost every time the clock moves one slot. A day is six slots. Sleeping from night refills energy. */
export const DECAY: Record<NeedId, number> = { energy: 10, hunger: 10, hygiene: 4, fun: 6 };

/** Under this a need counts as low. Low needs halve what you learn and cost you odds when you invite someone over. */
export const LOW_NEED = 25;

export const XP_PER_LEVEL = 5;
export const MAX_SKILL_LEVEL = 10;

export function skillLevelOf(xp: number): number {
  return Math.min(MAX_SKILL_LEVEL, Math.floor(xp / XP_PER_LEVEL));
}
