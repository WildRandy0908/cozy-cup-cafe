import { ROMANCEABLE, applyBond, startBond } from "./data/bonds";
import { breakTalkFor } from "./data/breakTalk";
import { DATE_POINTS, dateBeats, halfFor, kissEnding, type DateEndingId, type DateWho } from "./data/dates";
import { DATED_EVENTS } from "./data/events";
import { locationById, sceneLayers } from "./data/locations";
import { calendarMail, type MailItem } from "./data/mail";
import { marloweMail, marloweShiftVoice } from "./data/marlowe";
import { meetingBeats } from "./data/meetings";
import { momMail } from "./data/mom";
import { SMALL_TALK, topicsFor } from "./data/topics";
import { chatScript, hangoutScript } from "./data/calls";
import { TIME_BUDGET, activityById, type ActivityDef } from "./data/activities";
import { DECAY, LOW_NEED, NEED_IDS, NEED_LABEL, SKILL_LABEL, START_NEEDS, START_SKILLS, skillLevelOf } from "./data/needs";
import { hangoutEnding, hangoutLine, isHangoutWho, type HangoutAction, type HangoutEnding } from "./data/hangout";
import { GIFT_LIKES, ITEM_USE, addStack, itemById, itemCategory, takeStack } from "./data/items";
import { giftThanks } from "./data/thanks";
import { PHOTO_TEXTS, photoTextById } from "./data/photoTexts";
import { asset } from "../game/asset";
import { CITY_DAY, CITY_EVENING, CITY_NIGHT, closeArt } from "../game/scene";
import { outingById, outingsFor } from "./data/outings";
import { DROP_INS } from "./data/people";
import { RENT } from "./data/rent";
import { BREAK_AFTER, SHIFT_BASE, SHIFT_ORDERS, SHIFT_TIP, START_MONEY, scheduleForWeek, shiftById, shiftTemplate } from "./data/shifts";
import { TALKS } from "./data/talks";
import { THREADS } from "./data/threads";
import { WORK_EVENTS, workEventById } from "./data/work";
import { fill } from "./pronouns";
import { SLOTS, dayIndex, nextMoment, weekdayOf } from "./time";
import type { Bond, ChatLine, DatedEvent, DropIn, NeedId, PersonId, SkillId, PhoneLook, Plan, Player, ShiftDef, StoryScreen, StoryState, TimeSlot } from "./types";

export const DEFAULT_PHONE: PhoneLook = {
  wallpaper: "gradient",
  bubble: "blue",
  accent: "amber",
  text: "regular",
};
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
    met: ["marlowe", "ellis", "dana", "mom"],
    flags: {},
    inbox: {},
    rentPaid: [9],
    rentLate: [],
    rentHistory: [],
    bonds: { marlowe: startBond(), ellis: startBond(), dana: startBond(), mom: startBond() },
    inventory: [],
    favorites: [],
    plans: [],
    chat: {},
    chatSeen: {},
    outbox: [],
    photos: [],
    needs: { ...START_NEEDS },
    skills: { ...START_SKILLS },
    phoneLook: { ...DEFAULT_PHONE },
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

function unmetVisitor(state: StoryState, where: string): "wren" | "saoirse" | "vera" | "lucia" | undefined {
  return dropInsNow(where, state).find((drop) => !state.met.includes(drop.who))?.who;
}

function onRomance(state: StoryState, who: string | undefined): boolean {
  return !!who && state.bonds[who]?.track === "romance";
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
  return decayNeeds(noteLateRent({ ...marked, ...n, screen, placeId: undefined, shift: undefined }));
}

function clampNeed(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function decayNeeds(state: StoryState): StoryState {
  const needs = { ...state.needs };
  for (const id of NEED_IDS) needs[id] = clampNeed(needs[id] - DECAY[id]);
  return { ...state, needs };
}

export function shiftDue(state: StoryState): boolean {
  const shift = shiftNow(state);
  return !!shift && !alreadyWorked(state, shift.id);
}

export const SHIFT_BLOCK = "You're on the schedule. Go to the café and work the shift before you go anywhere else.";

export function sleep(state: StoryState): StoryState {
  if (shiftDue(state)) return state;
  const rest = state.slot === "night" ? 80 : 25;
  const next = step(state, "bedroom");
  return { ...next, needs: { ...next.needs, energy: clampNeed(next.needs.energy + rest) } };
}

export function goToMap(state: StoryState): StoryState {
  return { ...state, screen: "map", shift: undefined };
}

function dating(state: StoryState, who: string): boolean {
  const bond = state.bonds[who];
  return !!bond && bond.track === "romance" && bond.status >= 2;
}

export function dateReady(state: StoryState, place: string): DateWho | null {
  if (place === "orchard" && dating(state, "marlowe") && state.flags["dated:marlowe"] !== true) return "marlowe";
  if (place === "shore" && dating(state, "saoirse") && state.flags["dated:saoirse"] !== true) return "saoirse";
  if (place === "observatory" && dating(state, "wren") && state.flags["dated:wren"] !== true) return "wren";
  return null;
}

export function bondReady(state: StoryState, who: string, need: "chat" | "invite"): boolean {
  const bond = state.bonds[who] ?? startBond();
  if (need === "invite" && !(ROMANCEABLE as string[]).includes(who)) return false;
  if (bond.track === "romance") return need === "chat" || bond.status >= 2;
  return need === "chat" ? bond.status >= 1 : bond.status >= 2;
}

export function calledToday(state: StoryState, who: string): boolean {
  return state.flags[`called:${who}:${state.month}-${state.day}`] === true;
}

export function beginCall(state: StoryState, who: string, kind: "chat" | "hangout"): StoryState {
  if (!state.met.includes(who) || calledToday(state, who)) return state;
  if (kind === "chat" && !chatScript(who)) return state;
  if (kind === "hangout" && !hangoutScript(who)) return state;
  if (!bondReady(state, who, kind === "chat" ? "chat" : "invite")) return state;
  return {
    ...state,
    screen: "call",
    call: { who, kind, from: state.screen, placeId: state.placeId },
    shift: undefined,
  };
}

export function finishCall(state: StoryState): StoryState {
  const call = state.call;
  if (!call) return state;
  const flags = { ...state.flags, [`called:${call.who}:${state.month}-${state.day}`]: true };
  const cleared = { ...state, flags, call: undefined };
  if (call.kind === "hangout") {
    let stepped = step(cleared, "home");
    if (stepped.screen === "ending") return stepped;
    if (call.ending === "stay") {
      const stayed = { ...stepped, flags: { ...stepped.flags, [`stayed:${call.who}:${state.month}-${state.day}`]: true } };
      stepped = stayed;
      for (let i = 0; i < 4 && stepped.slot !== "earlyMorning" && stepped.screen !== "ending"; i += 1) stepped = step(stepped, "home");
      if (stepped.screen === "ending") return stepped;
      return { ...stepped, screen: "bedroom", placeId: "home", needs: { ...stepped.needs, energy: clampNeed(stepped.needs.energy + 70) } };
    }
    return { ...stepped, screen: "home", placeId: "home" };
  }
  const screen: StoryScreen = call.from === "call" || call.from === "shop" || call.from === "mall" ? "map" : call.from;
  return { ...cleared, screen, placeId: call.placeId };
}

/** Invite Over. Four things to do in an evening. Odds come from the relationship, the roll is fixed per round so a reload cannot reroll it. */
export const HANGOUT_ROUNDS = 4;
export const HANGOUT_STAY_MOOD = 5;
export const HANGOUT_EARLY_MOOD = -3;
export const HANGOUT_EARLY_PENALTY = -3;

const HANGOUT_RULES: Record<HangoutAction, { base: number; per: number; win: number; lose: number; bond: number }> = {
  chat: { base: 0.55, per: 0.03, win: 1, lose: -1, bond: 1 },
  activity: { base: 0.5, per: 0.03, win: 2, lose: -1, bond: 1 },
  flirt: { base: 0.25, per: 0.035, win: 2, lose: -1, bond: 2 },
  move: { base: 0.1, per: 0.04, win: 3, lose: -2, bond: 2 },
};

const HANGOUT_SKILL: Record<string, SkillId> = { marlowe: "cooking", wren: "intelligence", saoirse: "music", vera: "fitness", lucia: "cooking" };
const HANGOUT_SKILL_STEP = 0.02;
const HANGOUT_LOW_NEED = 0.06;

/** Each level in the right skill adds two points of odds. Activity uses their favorite skill. Everything else uses Charm. */
export function hangoutSkillFor(who: string, action: HangoutAction): SkillId {
  return action === "activity" ? HANGOUT_SKILL[who] ?? "charm" : "charm";
}

function hangoutSkillBonus(state: StoryState, who: string, action: HangoutAction): number {
  return HANGOUT_SKILL_STEP * skillLevel(state, hangoutSkillFor(who, action));
}

function affinity(bond: Bond): number {
  return bond.track === "romance" ? bond.status * 5 + (bond.level - 1) : bond.status * 3 + (bond.level - 1);
}

export function hangoutActions(state: StoryState, who: string): HangoutAction[] {
  const bond = state.bonds[who] ?? startBond();
  return bond.track === "romance" ? ["chat", "activity", "flirt", "move"] : ["chat", "activity"];
}

export function hangoutOdds(state: StoryState, who: string, action: HangoutAction): number {
  const rule = HANGOUT_RULES[action];
  const raw = rule.base + rule.per * affinity(state.bonds[who] ?? startBond()) + hangoutSkillBonus(state, who, action) - HANGOUT_LOW_NEED * lowNeeds(state).length;
  return Math.min(0.95, Math.max(0.08, raw));
}

export function hangoutCanStay(state: StoryState, who: string): boolean {
  const bond = state.bonds[who] ?? startBond();
  return bond.track === "romance" && bond.status >= 2 && (state.slot === "evening" || state.slot === "night");
}

function seededRoll(key: string): number {
  let h = 2166136261;
  for (let i = 0; i < key.length; i += 1) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10000) / 10000;
}

function settleHangout(state: StoryState, who: string, round: number, mood: number): StoryState {
  const call = state.call;
  if (!call) return state;
  let ending: HangoutEnding | undefined;
  if (mood <= HANGOUT_EARLY_MOOD) ending = "early";
  else if (round >= HANGOUT_ROUNDS) ending = hangoutCanStay(state, who) && mood >= HANGOUT_STAY_MOOD ? "stay" : "leave";
  let next: StoryState = state;
  if (ending === "early") next = grant(next, who, HANGOUT_EARLY_PENALTY);
  else if (ending === "stay") next = grant(next, who, 2);
  else if (ending === "leave" && mood >= 2) next = grant(next, who, 1);
  return { ...next, call: { ...call, round, mood, ending } };
}

export type HangoutResult = { state: StoryState; ok: boolean; text: string };

export function playHangout(state: StoryState, action: HangoutAction): HangoutResult | null {
  const call = state.call;
  if (!call || call.kind !== "hangout" || call.ending || !isHangoutWho(call.who)) return null;
  if (!hangoutActions(state, call.who).includes(action)) return null;
  const round = call.round ?? 0;
  const rule = HANGOUT_RULES[action];
  const ok = seededRoll(`${call.who}|${state.month}|${state.day}|${state.slot}|${round}|${action}`) < hangoutOdds(state, call.who, action);
  const moved = ok ? grant(state, call.who, rule.bond, action === "flirt" || action === "move") : state;
  return {
    state: settleHangout(moved, call.who, round + 1, (call.mood ?? 0) + (ok ? rule.win : rule.lose)),
    ok,
    text: hangoutLine(call.who, action, ok, round),
  };
}

/** A gift counts as one of the four things to do. Liked gifts lift the mood more. */
export function giftHangout(state: StoryState, itemId: string): StoryState {
  const call = state.call;
  if (!call || call.kind !== "hangout" || call.ending) return state;
  const given = giveGift(state, call.who, itemId);
  if (given === state) return state;
  const liked = (GIFT_LIKES[call.who] ?? []).includes(itemId);
  return settleHangout(given, call.who, (call.round ?? 0) + 1, (call.mood ?? 0) + (liked ? 2 : 1));
}

export function hangoutClosing(state: StoryState): string {
  const call = state.call;
  return call?.ending ? hangoutEnding(call.who, call.ending) : "";
}

export function buyItem(state: StoryState, id: string): StoryState {
  const item = itemById(id);
  if (!item || state.money < item.price) return state;
  return { ...state, money: state.money - item.price, inventory: addStack(state.inventory, id) };
}

function queueThanks(state: StoryState, who: string, itemId: string): StoryState {
  const lines = giftThanks(who, itemId, state.bonds[who] ?? startBond());
  let outbox = state.outbox;
  lines.forEach((text, index) => {
    const id = `thanks:${who}:${itemId}:${state.month}-${state.day}-${state.slot}:${outbox.length}:${index}`;
    outbox = [...outbox, { id, who, text, month: state.month, day: state.day, slot: state.slot }];
  });
  return { ...state, outbox };
}

function spendGift(state: StoryState, who: string, id: string, delta: number): StoryState | null {
  if (itemCategory(id) !== "gift") return null;
  if (!state.inventory.some((row) => row.id === id && row.qty > 0)) return null;
  return queueThanks(grant({ ...state, inventory: takeStack(state.inventory, id) }, who, delta), who, id);
}

export function giveGift(state: StoryState, who: string, id: string): StoryState {
  return spendGift(state, who, id, who === "mom" ? 1 : 2) ?? state;
}

/** Phone gift. Romance track, or Mom as a thank-you. Liked gifts are worth more. Once a day. */
export function giveGiftDaily(state: StoryState, who: string, id: string): StoryState {
  const bond = state.bonds[who];
  const mom = who === "mom";
  if (!bond || (!mom && bond.track !== "romance")) return state;
  const key = `gifted:${who}:${state.month}-${state.day}`;
  if (state.flags[key]) return state;
  const liked = !mom && (GIFT_LIKES[who] ?? []).includes(id);
  const given = spendGift(state, who, id, mom ? 1 : liked ? 3 : 2);
  if (!given) return state;
  return { ...given, flags: { ...given.flags, [key]: true } };
}

export function deliverOutbox(state: StoryState): StoryState {
  const next = state.outbox[0];
  if (!next) return state;
  const rows = [...(state.chat[next.who] ?? [])];
  if (!rows.some((row) => row.id === next.id)) {
    rows.push({ id: next.id, from: "them", text: next.text, month: next.month, day: next.day, slot: next.slot, image: next.image });
  }
  return { ...state, outbox: state.outbox.slice(1), chat: { ...state.chat, [next.who]: rows } };
}

export function setPhoneLook(state: StoryState, patch: Partial<PhoneLook>): StoryState {
  return { ...state, phoneLook: { ...state.phoneLook, ...patch } };
}

export function saveMessagePhoto(state: StoryState, who: string, lineId: string): StoryState {
  const line = (state.chat[who] ?? []).find((item) => item.id === lineId);
  if (!line?.image) return state;
  const id = `msg:${line.id}`;
  if (state.photos.some((photo) => photo.id === id)) return state;
  return {
    ...state,
    photos: [...state.photos, { id, src: line.image, alt: line.text || "A picture from a text", month: line.month ?? state.month, day: line.day ?? state.day, slot: line.slot ?? state.slot }],
  };
}

const ROOM_ART: Record<string, { src: string; alt: string }> = {
  bath: { src: asset("art/backgrounds/bg_bathroom.webp"), alt: "The bathroom" },
  living: { src: asset("art/backgrounds/bg_livingroom.webp"), alt: "The living room" },
  kitchen: { src: asset("art/backgrounds/bg_kitchen.webp"), alt: "The kitchen" },
  guest: { src: asset("art/backgrounds/bg_guestroom.webp"), alt: "The guest bedroom" },
};

function currentShot(state: StoryState): { src: string; alt: string; sprite?: string } | null {
  let src: string | undefined;
  let alt = "A photo";
  let where = state.placeId;
  if (state.screen === "room" && state.room && ROOM_ART[state.room]) {
    src = ROOM_ART[state.room].src;
    alt = ROOM_ART[state.room].alt;
    where = "home";
  } else if (state.screen === "bedroom" || state.screen === "home") {
    src = asset("art/backgrounds/bg_apartment.webp");
    alt = "The bedroom";
    where = "home";
  } else if (state.screen === "shop") {
    const shop = state.shop ?? "florist";
    const file = shop === "florist" ? "bg_florist.webp" : shop === "food" ? "bg_foodcourt.webp" : "bg_buildaplush.webp";
    src = asset(`art/backgrounds/${file}`);
    alt = shop === "food" ? "The food court" : shop === "florist" ? "The floral shop" : "Build-A-Plush";
    where = "mall";
  } else if (state.screen === "map") {
    const plate = state.slot === "night" ? CITY_NIGHT : state.slot === "evening" ? CITY_EVENING : CITY_DAY;
    src = plate.src;
    alt = plate.alt;
    where = undefined;
  } else if (where) {
    const loc = locationById(where);
    const layers = loc ? sceneLayers(loc.scene) : undefined;
    src = layers?.image?.src;
    alt = layers?.image?.alt ?? loc?.name ?? alt;
  }
  if (!src) return null;
  const person = where ? peopleVisible(state, where)[0] : undefined;
  const sprite =
    person && (person.id === "marlowe" || person.id === "wren" || person.id === "saoirse" || person.id === "vera" || person.id === "lucia")
      ? closeArt(person.id, person.expr === "happy" ? "happy" : person.expr === "awkward" ? "awkward" : "neutral")
      : undefined;
  return { src, alt, sprite };
}

export function takePhoto(state: StoryState): StoryState {
  const shot = currentShot(state);
  if (!shot) return state;
  const id = `shot:${state.month}-${state.day}-${state.slot}:${state.screen}:${state.placeId ?? state.room ?? "here"}`;
  if (state.photos.some((photo) => photo.id === id)) return state;
  return { ...state, photos: [...state.photos, { id, src: shot.src, alt: shot.alt, sprite: shot.sprite, month: state.month, day: state.day, slot: state.slot }] };
}

export function togglePhotoFavorite(state: StoryState, id: string): StoryState {
  if (!state.photos.some((photo) => photo.id === id)) return state;
  return { ...state, photos: state.photos.map((photo) => (photo.id === id ? { ...photo, favorite: photo.favorite ? undefined : true } : photo)) };
}

export function deletePhoto(state: StoryState, id: string): StoryState {
  if (!state.photos.some((photo) => photo.id === id)) return state;
  return { ...state, photos: state.photos.filter((photo) => photo.id !== id) };
}

export function buyPastry(state: StoryState): StoryState {
  const key = `pastry:${state.month}-${state.day}-${state.slot}`;
  if (state.flags[key] || state.money < 3) return state;
  return { ...state, money: state.money - 3, inventory: addStack(state.inventory, "cafe-pastry"), flags: { ...state.flags, [key]: true } };
}

export function cookMeal(state: StoryState): StoryState {
  const key = `cooked:${state.month}-${state.day}-${state.slot}`;
  if (state.flags[key]) return state;
  // Cook it and eat it right away. Nothing goes into the inventory.
  return applyEffects({ ...state, flags: { ...state.flags, [key]: true } }, { needs: ITEM_USE["home-meal"], skill: "cooking", xp: 1 });
}

const PLAN_PLACES = new Set(["park", "library", "lantern", "cafe", "italian", "observatory", "shore", "orchard"]);

export function bookPlan(state: StoryState, who: string, month: number, day: number, slot: TimeSlot, place: string): StoryState {
  if (!state.met.includes(who) || !PLAN_PLACES.has(place)) return state;
  if (shiftNow({ month, day, slot })) return state;
  const later = dayIndex(month, day) > dayIndex(state.month, state.day) || (month === state.month && day === state.day && SLOTS.indexOf(slot) > SLOTS.indexOf(state.slot));
  if (!later) return state;
  const plan: Plan = { id: `${who}-${month}-${day}-${slot}`, who, month, day, slot, place };
  const plans = state.plans.filter((item) => !(item.month === month && item.day === day && item.slot === slot));
  return { ...state, plans: [...plans, plan] };
}

export function skipPlan(state: StoryState, id: string): StoryState {
  const plan = state.plans.find((item) => item.id === id);
  if (!plan) return state;
  const granted = grant(state, plan.who, -3);
  const rows = [...(granted.chat[plan.who] ?? [])];
  rows.push({ id: `missed-${plan.id}`, from: "them", text: "I waited. You didn't come. That one hurt.", month: state.month, day: state.day, slot: state.slot });
  return { ...granted, plans: state.plans.filter((item) => item.id !== id), chat: { ...granted.chat, [plan.who]: rows } };
}

export function acceptPlan(state: StoryState, id: string): StoryState {
  const plan = state.plans.find((item) => item.id === id);
  if (!plan) return state;
  return openPlace({ ...state, plans: state.plans.filter((item) => item.id !== id) }, plan.place);
}

export function toggleFavorite(state: StoryState, id: string): StoryState {
  if (!state.met.includes(id)) return state;
  const favorites = state.favorites.includes(id) ? state.favorites.filter((item) => item !== id) : [...state.favorites, id];
  return { ...state, favorites };
}

export function openShop(state: StoryState, shop: "florist" | "plush" | "food"): StoryState {
  if (state.screen !== "mall") return state;
  return { ...state, screen: "shop", shop };
}

export function closeShop(state: StoryState): StoryState {
  return { ...state, screen: "mall", shop: undefined };
}

export function leaveMall(state: StoryState): StoryState {
  return step({ ...state, shop: undefined, outing: undefined }, "map");
}

function rollOuting(state: StoryState, place: string) {
  const pool = outingsFor(place).filter((event) => {
    if (event.romance && !onRomance(state, event.requires)) return false;
    if (!event.requires) return true;
    if (!state.met.includes(event.requires)) return false;
    if (state.flags[`metSlot:${event.requires}`] === slotKey(state)) return false;
    return dropInsNow(place, state).some((drop) => drop.who === event.requires);
  });
  const list = pool.length > 0 ? pool : outingsFor(place).filter((event) => !event.requires && !event.romance);
  if (list.length === 0) return undefined;
  const n = dayIndex(state.month, state.day) * 5 + ["earlyMorning", "morning", "noon", "afternoon", "evening", "night"].indexOf(state.slot);
  return list[Math.abs(n) % list.length];
}

export function openPlace(state: StoryState, id: string): StoryState {
  if (shiftDue(state)) return state;
  const loc = locationById(id);
  if (!loc || !isOpen(id, state.month, state.day, state.slot)) return state;
  if (loc.id === "home") return { ...state, screen: "home", placeId: "home", shift: undefined, meeting: undefined, outing: undefined, room: undefined };
  const unlocked = state.unlocked.includes(id) ? state.unlocked : [...state.unlocked, id];
  if (id === "mall") {
    return { ...state, unlocked, screen: "mall", placeId: "mall", shift: undefined, meeting: undefined, outing: undefined, shop: undefined };
  }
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
  const who = dateReady(state, id);
  if (who) {
    return { ...state, unlocked, screen: "date", placeId: id, date: { who, beat: 0, half: 0, stage: "play" }, meeting: undefined, outing: undefined };
  }
  const event = rollOuting(state, id);
  if (event) {
    return { ...state, unlocked, screen: "outing", placeId: id, outing: { id: event.id }, meeting: undefined, date: undefined };
  }
  return { ...state, unlocked, screen: "scene", placeId: id, shift: undefined, meeting: undefined };
}

export function chooseOuting(state: StoryState, choiceId: string): StoryState {
  const outing = state.outing;
  if (!outing || outing.choice) return state;
  const event = outingById(outing.id);
  const choice = event?.choices.find((item) => item.id === choiceId);
  if (!event || !choice) return state;
  let next = state;
  if (choice.delta) next = grant(next, choice.who ?? event.speaker ?? "marlowe", choice.delta, choice.flirt);
  let money = next.money + (choice.pay ?? 0);
  if (money < 0) money = 0;
  const inventory = choice.item ? addStack(next.inventory, choice.item) : next.inventory;
  return { ...next, money, inventory, outing: { ...outing, choice: choice.id } };
}

export function finishOuting(state: StoryState): StoryState {
  if (!state.outing?.choice) return state;
  const loc = locationById(state.placeId);
  const cleared = { ...state, outing: undefined };
  if (state.placeId === "mall") return { ...cleared, screen: "mall" };
  if (loc && !loc.costsTime) return { ...cleared, screen: loc.id === "home" ? "home" : "map", placeId: loc.id === "home" ? "home" : undefined };
  // The event is part of the visit. Carry on to the place so its activities are reachable. Heading back moves the clock.
  return { ...cleared, screen: "scene" };
}

export function chooseDate(state: StoryState, index: number): StoryState {
  const date = state.date;
  if (!date || date.stage !== "play" || date.reply) return state;
  const choice = dateBeats(date.who)[date.beat]?.choices[index];
  if (!choice) return state;
  const half = Math.max(0, Math.min(20, date.half + halfFor(choice.delta)));
  return { ...state, date: { ...date, half, reply: choice.reply } };
}

export function advanceDate(state: StoryState): StoryState {
  const date = state.date;
  if (!date?.reply || date.stage !== "play") return state;
  const beats = dateBeats(date.who);
  if (date.beat + 1 < beats.length) return { ...state, date: { ...date, beat: date.beat + 1, reply: undefined } };
  return { ...state, date: { ...date, stage: "goodnight", reply: undefined } };
}

export function chooseGoodnight(state: StoryState, ending: DateEndingId): StoryState {
  const date = state.date;
  if (!date || date.stage !== "goodnight") return state;
  const allowed = date.half >= 10 ? ending === "hug" || ending === kissEnding(date.half) : ending === "goodnight";
  if (!allowed) return state;
  return { ...state, date: { ...date, stage: "end", ending } };
}

export function finishDate(state: StoryState): StoryState {
  const date = state.date;
  if (!date?.ending) return state;
  const granted = grant(state, date.who, DATE_POINTS[date.ending]);
  const flags = { ...granted.flags, [`dated:${date.who}`]: true };
  return step({ ...granted, flags, date: undefined }, "map");
}

export type VisiblePerson = {
  id: "marlowe" | "wren" | "saoirse" | "vera" | "lucia";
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
      const voice = marloweShiftVoice(state.bonds.marlowe ?? startBond(), dayIndex(state.month, state.day));
      out.push({
        id: "marlowe",
        name: "Marlowe",
        kind: "coworker",
        expr: voice.expr,
        line: fill(voice.line, state.player),
      });
    } else if (!shift && isOpen("cafe", state.month, state.day, state.slot) && !(weekdayOf(state.month, state.day) === "fri" && state.slot === "evening")) {
      out.push({
        id: "marlowe",
        name: "Marlowe",
        kind: "coworker",
        expr: "happy",
        line: "You're off the schedule. I'm not. The case is open if you want something.",
      });
    }
  }
  for (const drop of dropInsNow(where, state)) {
    out.push({
      id: drop.who,
      name: drop.who === "wren" ? "Wren" : drop.who === "saoirse" ? "Saoirse" : drop.who === "vera" ? "Vera" : "Lucia",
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
    if (event.romance && !onRomance(state, event.requires)) return false;
    if (!event.requires) return true;
    if (event.requires === "marlowe") return shift.coworkerId === "marlowe";
    if (!state.met.includes(event.requires)) return false;
    if (state.flags[`metSlot:${event.requires}`] === slotKey(state)) return false;
    return dropInsNow("cafe", state).some((drop) => drop.who === event.requires);
  });
  const list = pool.length > 0 ? pool : WORK_EVENTS.filter((event) => !event.requires && !event.romance);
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
  return { ...cleared, screen: "scene" };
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
  if (index === BREAK_AFTER) {
    return { ...state, shift: { ...state.shift, index, stage: "break", showingResult: false } };
  }
  if (index >= SHIFT_ORDERS.length) {
    return { ...state, shift: { ...state.shift, index, stage: "summary", showingResult: false } };
  }
  return { ...state, shift: { ...state.shift, index, showingResult: false } };
}

export function chooseBreak(state: StoryState, choiceId: string): StoryState {
  const progress = state.shift;
  const key = `break:${slotKey(state)}`;
  if (!progress || progress.stage !== "break" || state.flags[key]) return state;
  const shift = shiftById(progress.id);
  if (!shift || shift.coworkerId !== "marlowe") return state;
  const talk = breakTalkFor(state.bonds.marlowe ?? startBond(), dayIndex(state.month, state.day));
  const choice = talk.choices.find((item) => item.id === choiceId);
  if (!choice) return state;
  const granted = grant(state, "marlowe", choice.delta, choice.flirt);
  return { ...granted, flags: { ...granted.flags, [key]: choiceId } };
}

export function finishBreak(state: StoryState): StoryState {
  if (!state.shift || state.shift.stage !== "break") return state;
  return { ...state, shift: { ...state.shift, stage: "orders" } };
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
    ? marloweMail(state.bonds.marlowe ?? startBond(), state.flags.workedOnce === true, state.inbox, weekNumber(state.month, state.day))
    : [];
  const fromMom = momMail(state);
  const shoreInvite: MailItem[] =
    dating(state, "saoirse") && state.flags["dated:saoirse"] !== true
      ? [{
          id: "saoirse-shore-date",
          who: "saoirse",
          lines: ["the shore, evening", "I brought the thermos", "come if you want the long version of the night"],
          replies: [
            { id: "yes", label: "I'll meet you there.", text: "I'll meet you there.", delta: 2, setFlag: "dateYes:saoirse" },
            { id: "soon", label: "Next evening the shore is open.", text: "Next evening the shore is open.", delta: 1, setFlag: "dateYes:saoirse" },
          ],
          reactions: { yes: ["good", "don't be late. I'll be early"], soon: ["I'll save the dune path"] },
        }]
      : [];
  const observatoryInvite: MailItem[] =
    dating(state, "wren") && state.flags["dated:wren"] !== true
      ? [{
          id: "wren-observatory-date",
          who: "wren",
          lines: ["the observatory is open after dark", "I already have two tickets", "come if you want the quiet kind of night"],
          replies: [
            { id: "yes", label: "I'll meet you there.", text: "I'll meet you there.", delta: 2, setFlag: "dateYes:wren" },
            { id: "soon", label: "The next clear evening.", text: "The next clear evening.", delta: 1, setFlag: "dateYes:wren" },
          ],
          reactions: { yes: ["I'll be early", "that's just how I am"], soon: ["I'll hold the tickets"] },
        }]
      : [];
  const extra = calendarMail(state).filter((item) => !scripted.some((row) => row.id === item.id));
  return [...fromMarlowe, ...fromMom, ...shoreInvite, ...observatoryInvite, ...scripted, ...extra];
}

export function unreadCount(state: StoryState): number {
  const people = new Set(listMail(state).filter((item) => !state.inbox[item.id]?.read).map((item) => item.who));
  return people.size;
}

function stamped(state: StoryState, id: string, from: "them" | "you", text: string): ChatLine {
  return { id, from, text, month: state.month, day: state.day, slot: state.slot };
}

export function syncChat(state: StoryState): StoryState {
  const chat: StoryState["chat"] = { ...(state.chat ?? {}) };
  let outbox = [...(state.outbox ?? [])];
  let changed = false;
  for (const mail of listMail(state)) {
    const rows = chat[mail.who] ? [...chat[mail.who]] : [];
    const hadHistory = rows.length > 0;
    const have = new Set([...rows.map((row) => row.id), ...outbox.filter((item) => item.who === mail.who).map((item) => item.id)]);
    const keep = (line: ChatLine) => {
      if (have.has(line.id)) return;
      if (line.from === "them" && hadHistory) {
        outbox.push({ id: line.id, who: mail.who, text: line.text, month: state.month, day: state.day, slot: state.slot, image: line.image });
      } else {
        rows.push(line);
      }
      have.add(line.id);
      changed = true;
    };
    mail.lines.forEach((text, index) => keep(stamped(state, `${mail.id}:t${index}`, "them", text)));
    const replyId = state.inbox[mail.id]?.replyId;
    const reply = replyId ? mail.replies?.find((item) => item.id === replyId) : undefined;
    if (reply && !have.has(`${mail.id}:you`)) {
      keep(stamped(state, `${mail.id}:you`, "you", reply.text));
      (mail.reactions?.[reply.id] ?? []).forEach((text, index) => keep(stamped(state, `${mail.id}:r${index}`, "them", text)));
    }
    if (rows.length) chat[mail.who] = rows;
  }
  return queuePhotoTexts(changed ? { ...state, chat, outbox } : state);
}

/** Queue a one-time picture text once romance has reached Exclusive. Safe to call again. */
export function queuePhotoTexts(state: StoryState): StoryState {
  let outbox = state.outbox ?? [];
  const flags = { ...state.flags };
  let changed = false;
  for (const photo of PHOTO_TEXTS) {
    const bond = state.bonds[photo.who];
    if (!state.met.includes(photo.who) || !bond || bond.track !== "romance" || bond.status < photo.minStatus) continue;
    const imageId = `${photo.id}:image`;
    const already =
      flags[`photoText:${photo.id}`] === true ||
      (state.chat[photo.who] ?? []).some((line) => line.id === imageId) ||
      outbox.some((item) => item.id === imageId);
    if (already) {
      if (flags[`photoText:${photo.id}`] !== true) {
        flags[`photoText:${photo.id}`] = true;
        changed = true;
      }
      continue;
    }
    outbox = [
      ...outbox,
      { id: `${photo.id}:text`, who: photo.who, text: photo.text, month: state.month, day: state.day, slot: state.slot },
      { id: imageId, who: photo.who, text: "", month: state.month, day: state.day, slot: state.slot, image: photo.image },
    ];
    flags[`photoText:${photo.id}`] = true;
    changed = true;
  }
  if (!changed) return state;
  return { ...state, outbox, flags };
}

export function pendingPhotoReplies(state: StoryState, who: string) {
  return PHOTO_TEXTS.filter(
    (photo) =>
      photo.who === who &&
      state.flags[`photoReply:${photo.id}`] == null &&
      (state.chat[who] ?? []).some((line) => line.id === `${photo.id}:image`),
  );
}

export function replyPhotoText(state: StoryState, photoId: string, choiceId: string): StoryState {
  const photo = photoTextById(photoId);
  const choice = photo?.replies.find((item) => item.id === choiceId);
  if (!photo || !choice || state.flags[`photoReply:${photo.id}`]) return state;
  if (!(state.chat[photo.who] ?? []).some((line) => line.id === `${photo.id}:image`)) return state;
  const granted = choice.delta ? grant(state, photo.who, choice.delta) : state;
  const rows = [...(granted.chat[photo.who] ?? [])];
  rows.push(stamped(granted, `${photo.id}:you:${choice.id}`, "you", choice.label));
  let outbox = granted.outbox ?? [];
  choice.follow.forEach((text, index) => {
    outbox = [...outbox, { id: `${photo.id}:follow:${choice.id}:${index}`, who: photo.who, text, month: granted.month, day: granted.day, slot: granted.slot }];
  });
  return {
    ...granted,
    chat: { ...granted.chat, [photo.who]: rows },
    outbox,
    flags: { ...granted.flags, [`photoReply:${photo.id}`]: choice.id },
  };
}

export function textedToday(state: StoryState, who: string): boolean {
  return state.flags[`texted:${who}:${state.month}-${state.day}`] === true;
}

export function startText(state: StoryState, who: string, topicId: string): StoryState {
  if (textedToday(state, who) || !state.met.includes(who)) return state;
  const bond = state.bonds[who] ?? startBond();
  const topic = topicId === "small" ? SMALL_TALK : topicsFor(who as PersonId, bond, state.flags).find((item) => item.id === topicId);
  if (!topic) return state;
  const granted = topic.delta || topic.flirt ? grant(state, who, topic.delta, topic.flirt) : state;
  const rows = [...(granted.chat[who] ?? [])];
  const base = `you:${who}:${state.month}-${state.day}:${topic.id}`;
  rows.push(stamped(state, `${base}:you`, "you", topic.you));
  topic.them.forEach((text, index) => rows.push(stamped(state, `${base}:t${index}`, "them", text)));
  const flags = { ...granted.flags, [`texted:${who}:${state.month}-${state.day}`]: true };
  if (topic.id !== "small") flags[`usedText:${who}:${topic.id}`] = true;
  return { ...granted, chat: { ...granted.chat, [who]: rows }, flags };
}

export function readPerson(state: StoryState, who: string): StoryState {
  const inbox = { ...state.inbox };
  let changed = false;
  for (const mail of listMail(state)) {
    if (mail.who !== who || inbox[mail.id]?.read) continue;
    inbox[mail.id] = { ...inbox[mail.id], read: true };
    changed = true;
  }
  return changed ? { ...state, inbox } : state;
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
  const flags = { ...(reply.setFlag ? { ...granted.flags, [reply.setFlag]: true } : granted.flags), [`usedChoice:${mail.id}:${reply.id}`]: true };
  return {
    ...granted,
    flags,
    inbox: { ...granted.inbox, [threadId]: { replyId, read: true } },
  };
}


/* Needs, skills, and things to do at a place. */

export function skillLevel(state: StoryState, id: SkillId): number {
  return skillLevelOf(state.skills[id] ?? 0);
}

export function lowNeeds(state: StoryState): NeedId[] {
  return NEED_IDS.filter((id) => state.needs[id] < LOW_NEED);
}

function applyEffects(state: StoryState, eff: { needs?: Partial<Record<NeedId, number>>; skill?: SkillId; xp?: number }): StoryState {
  const needs = { ...state.needs };
  for (const id of NEED_IDS) {
    const delta = eff.needs?.[id];
    if (delta) needs[id] = clampNeed(needs[id] + delta);
  }
  const skills = { ...state.skills };
  if (eff.skill && eff.xp) {
    const tired = state.needs.energy < LOW_NEED;
    skills[eff.skill] = (skills[eff.skill] ?? 0) + (tired ? Math.floor(eff.xp / 2) : eff.xp);
  }
  return { ...state, needs, skills };
}

export function visitKey(state: StoryState): string {
  return `${state.placeId ?? "-"}:${state.month}-${state.day}-${state.slot}`;
}

export function visitUsed(state: StoryState): number {
  return state.visit && state.visit.key === visitKey(state) ? state.visit.used : 0;
}

function limitFlag(state: StoryState, def: ActivityDef): string | null {
  if (def.limit === "day") return `act:${def.id}:${state.month}-${state.day}`;
  if (def.limit === "slot") return `act:${def.id}:${state.month}-${state.day}-${state.slot}`;
  return null;
}

/** Why an activity cannot be done right now, or null when it can. */
export function activityBlock(state: StoryState, def: ActivityDef): string | null {
  const flag = limitFlag(state, def);
  if (flag && state.flags[flag]) return def.limit === "day" ? "done today" : "done for now";
  if (def.money && def.money < 0 && state.money < -def.money) return "can't afford";
  if (def.cost > 0 && visitUsed(state) + def.cost > TIME_BUDGET) return "no time left";
  return null;
}

export function activityEffectText(def: ActivityDef): string {
  const parts: string[] = [];
  for (const id of NEED_IDS) {
    const delta = def.needs?.[id];
    if (delta) parts.push(`${NEED_LABEL[id]} ${delta > 0 ? "+" : ""}${delta}`);
  }
  if (def.skill && def.xp) parts.push(`${SKILL_LABEL[def.skill]} +${def.xp}`);
  if (def.money) parts.push(`${def.money < 0 ? "-" : "+"}$${Math.abs(def.money)}`);
  if (def.item) parts.push(itemById(def.item)?.name ?? def.item);
  return parts.join(", ");
}

export function doActivity(state: StoryState, id: string): { state: StoryState; text: string } | null {
  const def = activityById(id);
  if (!def) return null;
  const here = state.screen === "room" ? `home-${state.room}` : state.screen === "scene" ? state.placeId : undefined;
  if (def.place !== here || activityBlock(state, def)) return null;
  let next = applyEffects(state, def);
  if (def.money) next = { ...next, money: Math.max(0, next.money + def.money) };
  if (def.item) next = { ...next, inventory: addStack(next.inventory, def.item) };
  const flag = limitFlag(next, def);
  if (flag) next = { ...next, flags: { ...next.flags, [flag]: true } };
  if (def.cost > 0) next = { ...next, visit: { key: visitKey(next), used: visitUsed(next) + def.cost } };
  const tired = state.needs.energy < LOW_NEED && def.skill && def.xp ? " You are too tired to take much in." : "";
  return { state: next, text: `${def.text}${tired}` };
}

/** Throw away one of an item, or the whole stack. */
export function discardItem(state: StoryState, id: string, all: boolean): StoryState {
  const row = state.inventory.find((entry) => entry.id === id);
  if (!row) return state;
  return { ...state, inventory: all ? state.inventory.filter((entry) => entry.id !== id) : takeStack(state.inventory, id) };
}

export function useItem(state: StoryState, id: string): StoryState {
  const eff = ITEM_USE[id];
  if (!eff || !state.inventory.some((row) => row.id === id && row.qty > 0)) return state;
  return applyEffects({ ...state, inventory: takeStack(state.inventory, id) }, { needs: eff });
}
