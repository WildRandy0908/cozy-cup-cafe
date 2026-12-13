import { DATED_EVENTS } from "./data/events";
import { locationById } from "./data/locations";
import { DROP_INS } from "./data/people";
import { SHIFT_BASE, SHIFT_ORDERS, SHIFT_TIP, SHIFTS } from "./data/shifts";
import { THREADS } from "./data/threads";
import { fill } from "./pronouns";
import { nextMoment, weekdayOf } from "./time";
import type { DatedEvent, DropIn, Player, ShiftDef, StoryState, TimeSlot } from "./types";
import type { ThreadDef } from "./data/threads";

export function freshState(player: Player): StoryState {
  return {
    v: 2,
    player,
    month: 9,
    day: 1,
    slot: "earlyMorning",
    money: 18,
    unlocked: ["home", "cafe"],
    met: [],
    flags: {},
    inbox: {},
    screen: "bedroom",
  };
}

export function isOpen(id: string, month: number, day: number, slot: TimeSlot): boolean {
  const loc = locationById(id);
  if (!loc) return false;
  const { hours } = loc;
  if (hours.months && !hours.months.includes(month)) return false;
  if (hours.weekdays && !hours.weekdays.includes(weekdayOf(month, day))) return false;
  return hours.slots.includes(slot);
}

export function shiftNow(state: Pick<StoryState, "month" | "day" | "slot">): ShiftDef | undefined {
  const weekday = weekdayOf(state.month, state.day);
  return SHIFTS.find((s) => s.slot === state.slot && s.weekday === weekday);
}

export function workedKey(shiftId: string, month: number, day: number): string {
  return `worked:${shiftId}:${month}-${day}`;
}

export function alreadyWorked(state: StoryState, shiftId: string): boolean {
  return state.flags[workedKey(shiftId, state.month, state.day)] === true;
}

export function eventsNow(state: Pick<StoryState, "month" | "day" | "slot">): DatedEvent[] {
  return DATED_EVENTS.filter(
    (e) => e.month === state.month && e.day === state.day && (e.slot === undefined || e.slot === state.slot),
  );
}

export function dropInsNow(where: string, state: Pick<StoryState, "month" | "day" | "slot">): DropIn[] {
  const weekday = weekdayOf(state.month, state.day);
  return DROP_INS.filter(
    (d) => d.where === where && d.slots.includes(state.slot) && d.weekdays.includes(weekday),
  );
}

function addMet(met: string[], ids: string[]): string[] {
  const next = [...met];
  for (const id of ids) if (!next.includes(id)) next.push(id);
  return next;
}

function step(state: StoryState, screen: StoryState["screen"]): StoryState {
  const n = nextMoment(state.month, state.day, state.slot);
  if (n === "end") {
    return {
      ...state,
      month: 12,
      day: 31,
      slot: "night",
      screen: "ending",
      placeId: undefined,
      shift: undefined,
    };
  }
  return { ...state, ...n, screen, placeId: undefined, shift: undefined };
}

export function sleep(state: StoryState): StoryState {
  return step(state, "bedroom");
}

export function goToMap(state: StoryState): StoryState {
  return { ...state, screen: "map", shift: undefined };
}

export function openPlace(state: StoryState, id: string): StoryState {
  const loc = locationById(id);
  if (!loc || !isOpen(id, state.month, state.day, state.slot)) return state;
  if (loc.id === "home") return { ...state, screen: "bedroom", placeId: "home", shift: undefined };
  const unlocked = state.unlocked.includes(id) ? state.unlocked : [...state.unlocked, id];
  const met = addMet(state.met, peopleVisible(state, id).map((p) => p.id));
  return { ...state, unlocked, met, screen: "scene", placeId: id, shift: undefined };
}

export type VisiblePerson = {
  id: "marlowe" | "wren" | "saoirse";
  name: string;
  line: string;
  expr: "neutral" | "happy" | "awkward";
  kind: "coworker" | "customer" | "out";
};

/** Who you actually see at a place right now, besides a generic room. */
export function peopleVisible(state: StoryState, where: string): VisiblePerson[] {
  const out: VisiblePerson[] = [];
  if (where === "cafe") {
    const shift = shiftNow(state);
    if (shift?.coworkerId === "marlowe" && shift.coworkerLine) {
      out.push({
        id: "marlowe",
        name: "Marlowe",
        kind: "coworker",
        expr: shift.coworkerExpr ?? "neutral",
        line: fill(shift.coworkerLine, state.player),
      });
    }
  }
  for (const drop of dropInsNow(where, state)) {
    out.push({
      id: drop.who,
      name: drop.who === "wren" ? "Wren" : "Saoirse",
      kind: drop.role === "customer" ? "customer" : "out",
      expr: drop.expr,
      line: fill(drop.line, state.player),
    });
  }
  return out;
}

export function finishScene(state: StoryState): StoryState {
  const loc = locationById(state.placeId);
  if (!loc) return { ...state, screen: "map" };
  if (!loc.costsTime) return { ...state, screen: "map", placeId: undefined };
  return step(state, "map");
}

export function startShift(state: StoryState): StoryState {
  const shift = shiftNow(state);
  if (!shift || alreadyWorked(state, shift.id)) return state;
  if (!isOpen("cafe", state.month, state.day, state.slot)) return state;
  const met = addMet(
    state.met,
    peopleVisible(state, "cafe").map((p) => p.id),
  );
  return {
    ...state,
    met,
    screen: "shift",
    placeId: "cafe",
    unlocked: state.unlocked.includes("cafe") ? state.unlocked : [...state.unlocked, "cafe"],
    shift: { id: shift.id, stage: "intro", index: 0, correct: 0, showingResult: false },
  };
}

export function openTheBar(state: StoryState): StoryState {
  if (!state.shift || state.shift.stage !== "intro") return state;
  return { ...state, shift: { ...state.shift, stage: "orders" } };
}

export function answerOrder(state: StoryState, choice: string): StoryState {
  if (!state.shift || state.shift.stage !== "orders" || state.shift.showingResult) return state;
  const order = SHIFT_ORDERS[state.shift.index];
  if (!order) return state;
  const right = choice === order.correct;
  return {
    ...state,
    shift: {
      ...state.shift,
      correct: state.shift.correct + (right ? 1 : 0),
      lastRight: right,
      showingResult: true,
    },
  };
}

export function nextOrder(state: StoryState): StoryState {
  if (!state.shift?.showingResult) return state;
  const index = state.shift.index + 1;
  if (index >= SHIFT_ORDERS.length) {
    return { ...state, shift: { ...state.shift, index, stage: "summary", showingResult: false } };
  }
  return { ...state, shift: { ...state.shift, index, showingResult: false } };
}

export function clockOut(state: StoryState): StoryState {
  if (!state.shift || state.shift.stage !== "summary") return state;
  const shift = SHIFTS.find((s) => s.id === state.shift?.id);
  if (!shift) return step(state, "map");
  const key = workedKey(shift.id, state.month, state.day);
  const flags = { ...state.flags };
  let money = state.money;
  if (flags[key] !== true) {
    money += SHIFT_BASE + SHIFT_TIP * state.shift.correct;
    flags[key] = true;
  }
  return step({ ...state, money, flags }, "map");
}

export function shiftPay(correct: number): number {
  return SHIFT_BASE + SHIFT_TIP * correct;
}

export function unlockedThreads(state: StoryState): ThreadDef[] {
  return THREADS.filter((thread) => state.met.includes(thread.who));
}

export function unreadCount(state: StoryState): number {
  return unlockedThreads(state).filter((thread) => !state.inbox[thread.id]?.read).length;
}

export function readThread(state: StoryState, threadId: string): StoryState {
  const current = state.inbox[threadId];
  if (current?.read) return state;
  return { ...state, inbox: { ...state.inbox, [threadId]: { ...current, read: true } } };
}

export function replyToThread(state: StoryState, threadId: string, replyId: string): StoryState {
  const thread = THREADS.find((item) => item.id === threadId);
  const reply = thread?.replies.find((item) => item.id === replyId);
  if (!thread || !reply) return state;
  if (state.inbox[threadId]?.replyId) return state;
  const flags = reply.setFlag ? { ...state.flags, [reply.setFlag]: true } : state.flags;
  return {
    ...state,
    flags,
    inbox: { ...state.inbox, [threadId]: { replyId, read: true } },
  };
}
