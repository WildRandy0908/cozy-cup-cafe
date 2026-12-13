import { ROMANCEABLE, applyBond, startBond } from "./data/bonds";
import { DATED_EVENTS } from "./data/events";
import { locationById } from "./data/locations";
import { calendarMail, type MailItem } from "./data/mail";
import { marloweMail, marloweShiftVoice } from "./data/marlowe";
import { meetingBeats } from "./data/meetings";
import { DROP_INS } from "./data/people";
import { RENT } from "./data/rent";
import { SHIFT_BASE, SHIFT_ORDERS, SHIFT_TIP, START_MONEY, scheduleForWeek, shiftById, shiftTemplate } from "./data/shifts";
import { TALKS } from "./data/talks";
import { THREADS } from "./data/threads";
import { WORK_EVENTS, workEventById } from "./data/work";
import { fill } from "./pronouns";
import { dayIndex, nextMoment, weekdayOf } from "./time";
import type { DatedEvent, DropIn, PersonId, Player, ShiftDef, StoryState, TimeSlot } from "./types";
import type { ThreadDef } from "./data/threads";

export function freshState(player: Player): StoryState {
  return {
    v: 2,
    player,
    month: 9,
    day: 1,
    slot: "earlyMorning",
    money: START_MONEY,
    unlocked: ["home", "cafe"],
    met: ["marlowe", "ellis", "dana"],
    flags: {},
    inbox: {},
    rentPaid: [9],
    rentLate: [],
    rentHistory: [],
    bonds: { marlowe: startBond(), ellis: startBond(), dana: startBond() },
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

export function weekNumber(month: number, day: number): number {
  return Math.floor(dayIndex(month, day) / 7);
}

export function shiftNow(state: Pick<StoryState, "month" | "day" | "slot">): ShiftDef | undefined {
  const weekday = weekdayOf(state.month, state.day);
  const row = scheduleForWeek(weekNumber(state.month, state.day)).find(
    (item) => item.weekday === weekday && item.slot === state.slot,
  );
  if (!row) return undefined;
  return shiftTemplate(row.weekday, row.slot);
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

function noteMissedShift(state: StoryState): StoryState {
  const shift = shiftNow(state);
  if (!shift || alreadyWorked(state, shift.id)) return state;
  const id = `dana-missed-${state.month}-${state.day}-${state.slot}`;
  if (state.inbox[id]) return state;
  return { ...state, inbox: { ...state.inbox, [id]: { read: false } } };
}

function noteLateRent(state: StoryState): StoryState {
  if (state.month === 9 || state.day < 2 || state.rentPaid.includes(state.month) || state.rentLate.includes(state.month)) return state;
  return { ...state, rentLate: [...state.rentLate, state.month] };
}

function slotKey(state: Pick<StoryState, "month" | "day" | "slot">): string {
  return `${state.month}-${state.day}-${state.slot}`;
}

function unmetVisitor(state: StoryState, where: string): "wren" | "saoirse" | undefined {
  return dropInsNow(where, state).find((drop) => !state.met.includes(drop.who))?.who;
}

export function grant(state: StoryState, who: string, delta: number, flirt?: boolean): StoryState {
  const current = state.bonds[who] ?? startBond();
  const bond = applyBond(current, delta, flirt === true, (ROMANCEABLE as string[]).includes(who));
  return { ...state, bonds: { ...state.bonds, [who]: bond } };
}

function step(state: StoryState, screen: StoryState["screen"]): StoryState {
  const marked = noteLateRent(noteMissedShift(state));
  const n = nextMoment(marked.month, marked.day, marked.slot);
  if (n === "end") {
    return {
      ...marked,
      month: 12,
      day: 31,
      slot: "night",
      screen: "ending",
      placeId: undefined,
      shift: undefined,
    };
  }
  return noteLateRent({ ...marked, ...n, screen, placeId: undefined, shift: undefined });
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
  if (loc.id === "home") return { ...state, screen: "bedroom", placeId: "home", shift: undefined, meeting: undefined };
  const unlocked = state.unlocked.includes(id) ? state.unlocked : [...state.unlocked, id];
  const visitor = unmetVisitor(state, id);
  if (visitor) {
    return {
      ...state,
      unlocked,
      screen: "meeting",
      placeId: id,
      shift: undefined,
      meeting: { who: visitor, beat: 0, then: "place" },
    };
  }
  return { ...state, unlocked, screen: "scene", placeId: id, shift: undefined, meeting: undefined };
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
    if (shift?.coworkerId === "marlowe") {
      const voice = marloweShiftVoice(state.bonds.marlowe ?? startBond());
      out.push({
        id: "marlowe",
        name: "Marlowe",
        kind: "coworker",
        expr: voice.expr,
        line: fill(voice.line, state.player),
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

function rollWorkEvent(state: StoryState, shift: ShiftDef) {
  const pool = WORK_EVENTS.filter((event) => {
    if (!event.requires) return true;
    if (event.requires === "marlowe") return shift.coworkerId === "marlowe";
    if (!state.met.includes(event.requires)) return false;
    if (state.flags[`metSlot:${event.requires}`] === slotKey(state)) return false;
    return dropInsNow("cafe", state).some((drop) => drop.who === event.requires);
  });
  const list = pool.length > 0 ? pool : WORK_EVENTS.filter((event) => !event.requires);
  const n = dayIndex(state.month, state.day) * 13 + (state.slot === "evening" ? 5 : 1);
  return list[n % list.length];
}

export function startShift(state: StoryState): StoryState {
  const shift = shiftNow(state);
  if (!shift || alreadyWorked(state, shift.id)) return state;
  if (!isOpen("cafe", state.month, state.day, state.slot)) return state;
  const unlocked = state.unlocked.includes("cafe") ? state.unlocked : [...state.unlocked, "cafe"];
  const visitor = unmetVisitor(state, "cafe");
  if (visitor) {
    return { ...state, unlocked, screen: "meeting", placeId: "cafe", meeting: { who: visitor, beat: 0, then: "shift" } };
  }
  const event = rollWorkEvent(state, shift);
  return {
    ...state,
    unlocked,
    screen: "shift",
    placeId: "cafe",
    meeting: undefined,
    shift: { id: shift.id, stage: "intro", index: 0, correct: 0, showingResult: false, eventId: event.id },
  };
}

export function chooseMeeting(state: StoryState, choiceId: string): StoryState {
  const meeting = state.meeting;
  if (!meeting || meeting.reply) return state;
  const choice = meetingBeats(meeting.who, state.placeId)[meeting.beat]?.choices.find((item) => item.id === choiceId);
  if (!choice) return state;
  const granted = grant(state, meeting.who, choice.delta, choice.flirt);
  return { ...granted, meeting: { ...meeting, reply: choice.reply } };
}

export function advanceMeeting(state: StoryState): StoryState {
  const meeting = state.meeting;
  if (!meeting?.reply) return state;
  const beats = meetingBeats(meeting.who, state.placeId);
  if (meeting.beat + 1 < beats.length) {
    return { ...state, meeting: { ...meeting, beat: meeting.beat + 1, reply: undefined } };
  }
  const flags = { ...state.flags, [`metSlot:${meeting.who}`]: slotKey(state) };
  const bonds = state.bonds[meeting.who] ? state.bonds : { ...state.bonds, [meeting.who]: startBond() };
  const cleared: StoryState = { ...state, met: addMet(state.met, [meeting.who]), flags, bonds, meeting: undefined };
  if (meeting.then === "shift") return startShift(cleared);
  const loc = locationById(state.placeId);
  if (loc && !loc.costsTime) return { ...cleared, screen: "map", placeId: undefined };
  return step(cleared, "map");
}

export function chooseTalk(state: StoryState, who: PersonId, choiceId: string): StoryState {
  const choice = TALKS[who]?.find((item) => item.id === choiceId);
  const key = `talked:${who}:${slotKey(state)}`;
  if (!choice || state.flags[key]) return state;
  const granted = grant(state, who, choice.delta, choice.flirt);
  return { ...granted, flags: { ...granted.flags, [key]: choiceId } };
}

export function openTheBar(state: StoryState): StoryState {
  if (!state.shift || state.shift.stage !== "intro") return state;
  return { ...state, shift: { ...state.shift, stage: state.shift.eventId ? "event" : "orders" } };
}

export function chooseShiftEvent(state: StoryState, choiceId: string): StoryState {
  const progress = state.shift;
  if (!progress || progress.stage !== "event" || progress.eventChoice) return state;
  const event = progress.eventId ? workEventById(progress.eventId) : undefined;
  const choice = event?.choices.find((item) => item.id === choiceId);
  if (!event || !choice) return { ...state, shift: { ...progress, stage: "orders" } };
  const who = choice.who ?? event.speaker ?? "marlowe";
  const granted = choice.delta ? grant(state, who, choice.delta, choice.flirt) : state;
  return {
    ...granted,
    shift: { ...granted.shift!, eventChoice: choice.id, eventPay: choice.pay ?? 0 },
  };
}

export function finishEvent(state: StoryState): StoryState {
  if (!state.shift || state.shift.stage !== "event") return state;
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
  const shift = shiftById(state.shift.id);
  if (!shift) return step(state, "map");
  const key = workedKey(shift.id, state.month, state.day);
  const flags = { ...state.flags };
  let money = state.money;
  if (flags[key] !== true) {
    money += SHIFT_BASE + SHIFT_TIP * state.shift.correct + (state.shift.eventPay ?? 0);
    if (money < 0) money = 0;
    flags[key] = true;
    flags.workedOnce = true;
  }
  return step({ ...state, money, flags }, "map");
}

export function shiftPay(correct: number): number {
  return SHIFT_BASE + SHIFT_TIP * correct;
}

export function unlockedThreads(state: StoryState): ThreadDef[] {
  return THREADS.filter(
    (thread) => state.met.includes(thread.who) && (!thread.afterFlag || state.flags[thread.afterFlag] === true),
  );
}

export const RENT_AMOUNT = RENT;

export function rentStatus(state: StoryState): "paid" | "due" | "late" {
  if (state.month === 9 || state.rentPaid.includes(state.month)) return "paid";
  if (state.day >= 2 || state.rentLate.includes(state.month)) return "late";
  return "due";
}

export function payRent(state: StoryState): StoryState {
  if (state.money < RENT || state.rentPaid.includes(state.month)) return state;
  const late = state.day >= 2 || state.rentLate.includes(state.month);
  return {
    ...state,
    money: state.money - RENT,
    rentPaid: [...state.rentPaid, state.month],
    rentLate: late && !state.rentLate.includes(state.month) ? [...state.rentLate, state.month] : state.rentLate,
    rentHistory: [...state.rentHistory, { month: state.month, day: state.day, amount: RENT }],
  };
}

export function listMail(state: StoryState): MailItem[] {
  const scripted: MailItem[] = unlockedThreads(state).map((thread) => ({
    id: thread.id,
    who: thread.who,
    lines: thread.incoming,
    replies: thread.replies,
    reactions: thread.reactions,
  }));
  const fromMarlowe = state.met.includes("marlowe")
    ? marloweMail(state.bonds.marlowe ?? startBond(), state.flags.workedOnce === true, state.inbox)
    : [];
  const extra = calendarMail(state).filter((item) => !scripted.some((row) => row.id === item.id));
  return [...fromMarlowe, ...scripted, ...extra];
}

export function unreadCount(state: StoryState): number {
  return listMail(state).filter((item) => !state.inbox[item.id]?.read).length;
}

export function readThread(state: StoryState, threadId: string): StoryState {
  const current = state.inbox[threadId];
  if (current?.read) return state;
  return { ...state, inbox: { ...state.inbox, [threadId]: { ...current, read: true } } };
}

export function replyToThread(state: StoryState, threadId: string, replyId: string): StoryState {
  const mail = listMail(state).find((item) => item.id === threadId);
  const reply = mail?.replies?.find((item) => item.id === replyId);
  if (!mail || !reply) return state;
  if (state.inbox[threadId]?.replyId) return state;
  const granted = reply.delta || reply.flirt ? grant(state, mail.who, reply.delta ?? 0, reply.flirt) : state;
  const flags = reply.setFlag ? { ...granted.flags, [reply.setFlag]: true } : granted.flags;
  return {
    ...granted,
    flags,
    inbox: { ...granted.inbox, [threadId]: { replyId, read: true } },
  };
}
