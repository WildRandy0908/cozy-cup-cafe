import type { Player } from "./types";

export type PronounSet = {
  subject: string;
  object: string;
  possessive: string;
  reflexive: string;
  /** "is" or "are" */
  be: string;
  /** "was" or "were" */
  bePast: string;
};

const SETS: Record<"she" | "he" | "they", PronounSet> = {
  she: { subject: "she", object: "her", possessive: "her", reflexive: "herself", be: "is", bePast: "was" },
  he: { subject: "he", object: "him", possessive: "his", reflexive: "himself", be: "is", bePast: "was" },
  they: { subject: "they", object: "them", possessive: "their", reflexive: "themselves", be: "are", bePast: "were" },
};

function cap(s: string): string {
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Subject, object, and possessive for a player, including custom sets. */
export function pronounSet(player: Player): PronounSet {
  if (player.pronouns !== "custom") return SETS[player.pronouns];
  const subject = player.custom?.subject.trim() || "they";
  const object = player.custom?.object.trim() || "them";
  const possessive = player.custom?.possessive.trim() || "their";
  const plural = subject.toLowerCase() === "they";
  return {
    subject,
    object,
    possessive,
    reflexive: plural ? "themselves" : `${object}self`,
    be: plural ? "are" : "is",
    bePast: plural ? "were" : "was",
  };
}

/**
 * Replace tokens in story text.
 * `{name}` `{drink}` `{subject}` `{Subject}` `{object}` `{possessive}` `{Possessive}`
 * `{reflexive}` `{is}` (is/are) `{was}` (was/were).
 */
export function fill(text: string, player: Player): string {
  const p = pronounSet(player);
  const map: Record<string, string> = {
    name: player.name,
    drink: player.favoriteDrink,
    subject: p.subject,
    Subject: cap(p.subject),
    object: p.object,
    Object: cap(p.object),
    possessive: p.possessive,
    Possessive: cap(p.possessive),
    reflexive: p.reflexive,
    is: p.be,
    was: p.bePast,
  };
  return text.replace(
    /\{(name|drink|subject|Subject|object|Object|possessive|Possessive|reflexive|is|was)\}/g,
    (_, key: string) => map[key] ?? "",
  );
}
