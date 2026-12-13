import type { PersonId, StoryState } from "../types";
import { describeSchedule } from "./shifts";
import { RENT, RENT_REMIND_DAY } from "./rent";
import { dayIndex, weekdayOf } from "../time";

function weekNumber(month: number, day: number): number {
  return Math.floor(dayIndex(month, day) / 7);
}

export type MailReply = {
  id: string;
  label: string;
  text: string;
  setFlag?: string;
  /** Friendship or romance points. A `flirt` reply is what leaves the friendship track. */
  delta?: number;
  flirt?: boolean;
};

export type MailItem = {
  id: string;
  who: PersonId;
  lines: string[];
  replies?: MailReply[];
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
        "September rent is already covered",
        `Next due is October 1`,
        `$${RENT}`,
        "Pay it in the Rent app",
      ],
      replies: [
        { id: "ok", label: "October 1. I'll use the Rent app.", text: "October 1. I'll use the Rent app.", setFlag: "ellis_ok", delta: 1 },
        { id: "tight", label: "October might be tight. I'll still aim for the 1st.", text: "October might be tight. I'll still aim for the 1st.", setFlag: "ellis_tight", delta: 0 },
      ],
      reactions: {
        ok: ["Good", "The app is the whole process"],
        tight: ["The 1st is the date", "If it slips, pay it in the app when you can", "I'd rather know than guess"],
      },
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
        replies: [
          { id: "now", label: "Paying it in the app now.", text: "Paying it in the app now.", delta: 1 },
          { id: "late", label: "I know. I'm late.", text: "I know. I'm late.", delta: 0 },
        ],
        reactions: {
          now: ["Thank you", "I'll see it when it lands"],
          late: ["All right", "The flag stays until it's paid", "Then we move on"],
        },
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
    out.push({
      id: `dana-week-${latest}`,
      who: "dana",
      lines: describeSchedule(latest),
      replies: [
        { id: "got", label: "Got it. I'll be there.", text: "Got it. I'll be there.", delta: 1 },
        { id: "thanks", label: "Thanks for writing it out.", text: "Thanks for writing it out.", delta: 1 },
      ],
      reactions: {
        got: ["Good", "Text me if a shift falls through"],
        thanks: ["Easier than a note on the machine", "See you on the floor"],
      },
    });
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
