import type { PersonId, StoryState } from "../types";
import { describeSchedule } from "./shifts";
import { RENT, RENT_REMIND_DAY } from "./rent";
import { dayIndex, weekdayOf } from "../time";

function weekNumber(month: number, day: number): number {
  return Math.floor(dayIndex(month, day) / 7);
}

export type MailItem = {
  id: string;
  who: PersonId;
  lines: string[];
  replies?: { id: string; label: string; text: string; setFlag: string }[];
  reactions?: Record<string, string[]>;
};

const MONTH: Record<number, string> = { 9: "September", 10: "October", 11: "November", 12: "December" };

function weekReady(state: StoryState, week: number): boolean {
  if (week <= 0) return true;
  const sunday = week * 7 - 1;
  const idx = dayIndex(state.month, state.day);
  if (idx > sunday) return true;
  return idx === sunday && (state.slot === "evening" || state.slot === "night");
}

/** Texts that come from the calendar: rent, the weekly schedule, a missed shift. */
export function calendarMail(state: StoryState): MailItem[] {
  const out: MailItem[] = [];
  if (state.met.includes("ellis")) {
    out.push({
      id: "ellis-intro",
      who: "ellis",
      lines: [
        "Ellis Ward",
        `Rent is $${RENT}`,
        "Due on the 1st of every month, including today",
        "Pay it in the Rent app",
      ],
    });
    if (state.day >= RENT_REMIND_DAY && state.month < 12) {
      const next = state.month + 1;
      out.push({
        id: `ellis-remind-${next}`,
        who: "ellis",
        lines: ["Reminder", `${MONTH[next]} rent is due on the 1st`, `$${RENT}`, "The Rent app is where you pay"],
      });
    }
    for (const month of state.rentLate) {
      if (state.rentPaid.includes(month)) continue;
      out.push({
        id: `ellis-late-${month}`,
        who: "ellis",
        lines: [
          `${MONTH[month] ?? "This month"} rent is still open`,
          "It was due on the 1st",
          "Pay it in the Rent app when you can",
        ],
      });
    }
    for (const payment of state.rentHistory) {
      out.push({
        id: `ellis-paid-${payment.month}`,
        who: "ellis",
        lines: [`Received the $${payment.amount}`, "Thank you"],
      });
    }
  }
  if (state.met.includes("dana")) {
    const current = weekNumber(state.month, state.day);
    let latest = 0;
    for (let week = 0; week <= current + 1; week++) {
      if (weekReady(state, week)) latest = week;
    }
    out.push({ id: `dana-week-${latest}`, who: "dana", lines: describeSchedule(latest) });
    for (const [id, entry] of Object.entries(state.inbox)) {
      if (!entry) continue;
      const missed = /^dana-missed-(\d+)-(\d+)-(earlyMorning|evening)$/.exec(id);
      if (!missed) continue;
      const month = Number(missed[1]);
      const day = Number(missed[2]);
      const slot = missed[3] === "earlyMorning" ? "early morning" : "evening";
      const weekday = weekdayOf(month, day);
      out.push({
        id,
        who: "dana",
        lines: [`I didn't see you for ${weekday} ${slot}`, "Let me know if something came up"],
      });
    }
  }
  return out;
}
