import type { TimeSlot, Weekday } from "./types";

/** This season starts on a Monday, whether or not a real September does. */
export const WEEKDAYS: Weekday[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

export const WEEKDAY_LABEL: Record<Weekday, string> = {
  mon: "Mon",
  tue: "Tue",
  wed: "Wed",
  thu: "Thu",
  fri: "Fri",
  sat: "Sat",
  sun: "Sun",
};

export const MONTH_DAYS: Record<number, number> = { 9: 30, 10: 31, 11: 30, 12: 31 };

export const MONTH_LABEL: Record<number, string> = { 9: "Sep", 10: "Oct", 11: "Nov", 12: "Dec" };

export const SLOTS: TimeSlot[] = ["earlyMorning", "morning", "noon", "afternoon", "evening", "night"];

export const SLOT_LABEL: Record<TimeSlot, string> = {
  earlyMorning: "Early Morning",
  morning: "Morning",
  noon: "Noon",
  afternoon: "Afternoon",
  evening: "Evening",
  night: "Night",
};

/** Phase 1 saves used four names. Those still load. New parts are early morning and noon. */
export function migrateSlot(slot: string): TimeSlot | null {
  if (
    slot === "earlyMorning" ||
    slot === "morning" ||
    slot === "noon" ||
    slot === "afternoon" ||
    slot === "evening" ||
    slot === "night"
  ) {
    return slot;
  }
  return null;
}

/** Days since September 1, which is Monday. */
export function dayIndex(month: number, day: number): number {
  let n = day - 1;
  if (month >= 10) n += 30;
  if (month >= 11) n += 31;
  if (month >= 12) n += 30;
  return n;
}

export function weekdayOf(month: number, day: number): Weekday {
  return WEEKDAYS[((dayIndex(month, day) % 7) + 7) % 7];
}

export function addDay(month: number, day: number): { month: number; day: number } | null {
  const dim = MONTH_DAYS[month];
  if (!dim) return null;
  if (day < dim) return { month, day: day + 1 };
  if (month >= 12) return null;
  return { month: month + 1, day: 1 };
}

/**
 * The next slot, or the next morning.
 * Entering the night of December 31 ends the season. So does sleeping through that night.
 */
export function nextMoment(
  month: number,
  day: number,
  slot: TimeSlot,
): { month: number; day: number; slot: TimeSlot } | "end" {
  const i = SLOTS.indexOf(slot);
  if (i >= 0 && i < SLOTS.length - 1) {
    const next = SLOTS[i + 1];
    if (month === 12 && day === 31 && next === "night") return "end";
    return { month, day, slot: next };
  }
  const rolled = addDay(month, day);
  if (!rolled) return "end";
  return { month: rolled.month, day: rolled.day, slot: "earlyMorning" };
}

export function formatWhen(month: number, day: number, slot: TimeSlot): string {
  return `${WEEKDAY_LABEL[weekdayOf(month, day)]} · ${MONTH_LABEL[month] ?? "?"} ${day} · ${SLOT_LABEL[slot]}`;
}
