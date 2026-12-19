import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { isImageScene, LOCATIONS, locationById, sceneLayers } from "./data/locations";
import { asset } from "../game/asset";
import { chatScript, hangoutScript } from "./data/calls";
import { ACTION_LABEL, activityLabel } from "./data/hangout";
import { TIME_BUDGET, activitiesFor } from "./data/activities";
import { itemCategory, itemName, shopItems } from "./data/items";
import { meetingBeats } from "./data/meetings";
import { marloweShiftVoice } from "./data/marlowe";
import { startBond } from "./data/bonds";
import { breakTalkFor } from "./data/breakTalk";
import { DATE_BG, DATE_ENDINGS, DATE_GOODNIGHT, dateBeats, dateSprite, kissEnding } from "./data/dates";
import { outingById } from "./data/outings";
import { BREAK_AFTER, SHIFT_ORDERS, shiftById } from "./data/shifts";
import { TALKS } from "./data/talks";
import { workEventById } from "./data/work";
import { withTone } from "./marks";
import { PhoneShell } from "./Phone";
import {
  advanceDate,
  advanceMeeting,
  alreadyWorked,
  answerOrder,
  chooseBreak,
  chooseDate,
  chooseGoodnight,
  chooseMeeting,
  chooseOuting,
  chooseShiftEvent,
  chooseTalk,
  clockOut,
  eventsNow,
  acceptPlan,
  beginCall,
  buyItem,
  buyPastry,
  closeShop,
  cookMeal,
  finishBreak,
  finishCall,
  finishDate,
  finishEvent,
  finishOuting,
  finishScene,
  activityBlock,
  activityEffectText,
  doActivity,
  visitUsed,
  giveGift,
  giftHangout,
  hangoutActions,
  hangoutClosing,
  hangoutOdds,
  playHangout,
  HANGOUT_ROUNDS,
  grant,
  leaveMall,
  openShop,
  freshState,
  goToMap,
  isOpen,
  nextOrder,
  openPlace,
  openTheBar,
  peopleVisible,
  readThread,
  shiftNow,
  SHIFT_BLOCK,
  shiftDue,
  queuePhotoTexts,
  syncChat,
  shiftPay,
  skipPlan,
  sleep,
  startShift,
  unreadCount,
} from "./logic";
import { CAFE_COUNTER, CITY_DAY, CITY_EVENING, CITY_NIGHT, SceneStage, Typewriter, sceneChoice, sceneColors, sceneHud, scenePanel, scenePill, scenePrimary } from "../game/scene";
import { fill } from "./pronouns";
import { loadStoryFile, writeAutosave, writeSlot, type StorySlotId } from "./save";
import { loadPersisted, systemPrefersDark } from "../game/persist";
import { theme } from "../game/theme";
import { SLOTS, SLOT_LABEL, dayIndex, formatWhen, nextMoment } from "./time";
import type { Player, PronounChoice, StoryState, TimeSlot } from "./types";

const DRINKS = ["Honey matcha", "Cinnamon chai", "Chili mocha", "Black coffee"];

type Colors = {
  page: string;
  text: string;
  muted: string;
  panel: string;
  solid: string;
  border: string;
  accent: string;
  accentText: string;
  quiet: string;
  map: string;
  water: string;
  grass: string;
  danger: string;
};

function palette(dark: boolean): Colors {
  if (dark) {
    return {
      page: "#221610",
      text: "#F6EBD9",
      muted: "#D8C3AA",
      panel: "rgba(52, 35, 26, 0.94)",
      solid: "#34231A",
      border: "rgba(224, 168, 104, 0.32)",
      accent: "#E0A868",
      accentText: "#2A1A10",
      quiet: "rgba(255, 236, 210, 0.08)",
      map: "#3A2C22",
      water: "#2A3E55",
      grass: "#2C4634",
      danger: "#F0A090",
    };
  }
  return {
    page: "#FBF7F1",
    text: "#3A2A22",
    muted: "#6B5648",
    panel: "rgba(255, 249, 240, 0.96)",
    solid: "#FFF9F0",
    border: "rgba(168, 101, 58, 0.28)",
    accent: "#A8653A",
    accentText: "#FFF8EC",
    quiet: "rgba(168, 101, 58, 0.1)",
    map: "#E7D3B0",
    water: "#8FB4C9",
    grass: "#8EAA7A",
    danger: "#A8322A",
  };
}

function savedDark(): boolean {
  const saved = loadPersisted();
  return saved ? !!saved.darkMode : systemPrefersDark();
}

function useColors(): Colors {
  return palette(savedDark());
}

export default function StoryMode({ onExit }: { onExit: () => void }) {
  const colors = useColors();
  const [fileTick, setFileTick] = useState(0);
  const file = loadStoryFile();
  const [mode, setMode] = useState<"gate" | "create" | "play">("gate");
  const [state, setState] = useState<StoryState | null>(null);
  const [confirmNew, setConfirmNew] = useState(false);

  useEffect(() => {
    if (mode === "play" && state) writeAutosave(state);
  }, [mode, state]);

  const shell = (children: ReactNode) => (
    <div
      style={{
        minHeight: "100dvh",
        overflowX: "hidden",
        overflowY: "auto",
        background: colors.page,
        color: colors.text,
        fontFamily: theme.font.family,
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 560,
          margin: "0 auto",
          boxSizing: "border-box",
          padding:
            "calc(16px + env(safe-area-inset-top)) calc(12px + env(safe-area-inset-right)) calc(28px + env(safe-area-inset-bottom)) calc(12px + env(safe-area-inset-left))",
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        {children}
      </div>
    </div>
  );

  const play = (next: StoryState) => {
    setState(syncChat(next));
    setMode("play");
    setFileTick((n) => n + 1);
  };

  if (mode === "create") {
    return shell(
      <CreateScreen
        colors={colors}
        onBack={() => setMode("gate")}
        onBegin={(player) => play(freshState(player))}
      />,
    );
  }

  if (mode === "play" && state) {
    const update = (fn: (current: StoryState) => StoryState) => {
      setState((prev) => (prev ? syncChat(fn(prev)) : prev));
    };
    return (
      <PlayScreen
        colors={colors}
        dark={savedDark()}
        state={state}
        update={update}
        onExit={onExit}
        onSaved={() => setFileTick((n) => n + 1)}
      />
    );
  }

  return shell(
    <GateScreen
      key={fileTick}
      colors={colors}
      file={file}
      confirmNew={confirmNew}
      onConfirmNew={setConfirmNew}
      onContinue={(saved) => play(saved)}
      onCreate={() => {
        setConfirmNew(false);
        setMode("create");
      }}
      onExit={onExit}
    />,
  );
}

function GateScreen({
  colors,
  file,
  confirmNew,
  onConfirmNew,
  onContinue,
  onCreate,
  onExit,
}: {
  colors: Colors;
  file: ReturnType<typeof loadStoryFile>;
  confirmNew: boolean;
  onConfirmNew: (v: boolean) => void;
  onContinue: (s: StoryState) => void;
  onCreate: () => void;
  onExit: () => void;
}) {
  const rows: { id: string; label: string; state?: StoryState }[] = [
    { id: "auto", label: "Continue", state: file.autosave },
    { id: "slot1", label: "Slot 1", state: file.slots.slot1 },
    { id: "slot2", label: "Slot 2", state: file.slots.slot2 },
  ];
  return (
    <>
      <button type="button" onClick={onExit} style={textButton(colors)}>
        ‹ Title
      </button>
      <h1 style={h1(colors)}>Story Mode</h1>
      <p style={body(colors)}>
        A season in the city, from the first of September to the last night of December. You work the bar at the Cozy Cup. Marlowe does the baking.
      </p>
      {rows.map((row) => (
        <button
          key={row.id}
          type="button"
          disabled={!row.state}
          onClick={() => row.state && onContinue(row.state)}
          style={choice(colors, !!row.state)}
        >
          <span style={{ fontWeight: theme.weight.semibold }}>{row.label}</span>
          <span style={{ display: "block", color: colors.muted, fontSize: theme.font.subtext.fontSize }}>
            {row.state ? formatWhen(row.state.month, row.state.day, row.state.slot) : "Empty"}
            {row.state ? ` · $${row.state.money}` : ""}
          </span>
        </button>
      ))}
      {confirmNew ? (
        <div style={card(colors)}>
          <p style={{ ...body(colors), margin: 0 }}>
            Starting a new season switches Continue to it. Slot 1 and Slot 2 stay until you save over them.
          </p>
          <div style={{ display: "flex", gap: 8 }}>
            <button type="button" onClick={onCreate} style={primary(colors)}>
              Start anyway
            </button>
            <button type="button" onClick={() => onConfirmNew(false)} style={quiet(colors)}>
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={() => (file.autosave ? onConfirmNew(true) : onCreate())} style={primary(colors)}>
          New story
        </button>
      )}
    </>
  );
}

function CreateScreen({
  colors,
  onBack,
  onBegin,
}: {
  colors: Colors;
  onBack: () => void;
  onBegin: (player: Player) => void;
}) {
  const [name, setName] = useState("");
  const [pronouns, setPronouns] = useState<PronounChoice>("they");
  const [subject, setSubject] = useState("");
  const [object, setObject] = useState("");
  const [possessive, setPossessive] = useState("");
  const [drink, setDrink] = useState(DRINKS[0]);
  const [error, setError] = useState<string | null>(null);

  const begin = () => {
    const cleaned = name.replace(/[{}]/g, "").trim();
    if (!/^[\p{L}][\p{L} '\-]{0,23}$/u.test(cleaned)) {
      setError("Use a short name. Letters, spaces, apostrophes, and hyphens are fine.");
      return;
    }
    let custom: Player["custom"];
    if (pronouns === "custom") {
      const sub = subject.replace(/[{}]/g, "").trim();
      const obj = object.replace(/[{}]/g, "").trim();
      const pos = possessive.replace(/[{}]/g, "").trim();
      if (![sub, obj, pos].every((part) => /^[\p{L}]{1,16}$/u.test(part))) {
        setError("Custom pronouns need a subject, an object, and a possessive, in letters.");
        return;
      }
      custom = { subject: sub, object: obj, possessive: pos };
    }
    onBegin({ name: cleaned, pronouns, custom, favoriteDrink: drink });
  };

  return (
    <>
      <button type="button" onClick={onBack} style={textButton(colors)}>
        ‹ Back
      </button>
      <h1 style={h1(colors)}>Who are you?</h1>
      <p style={body(colors)}>No portrait. A name, pronouns, and the drink you actually order.</p>
      <label style={labelStyle(colors)}>
        Name
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={24}
          autoComplete="off"
          style={field(colors)}
        />
      </label>
      <div>
        <div style={labelStyle(colors)}>Pronouns</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          {(
            [
              ["she", "she/her"],
              ["he", "he/him"],
              ["they", "they/them"],
              ["custom", "Custom"],
            ] as const
          ).map(([id, text]) => (
            <button key={id} type="button" aria-pressed={pronouns === id} onClick={() => setPronouns(id)} style={choice(colors, pronouns === id)}>
              {text}
            </button>
          ))}
        </div>
      </div>
      {pronouns === "custom" ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <label style={labelStyle(colors)}>
            Subject (she)
            <input value={subject} onChange={(e) => setSubject(e.target.value)} style={field(colors)} />
          </label>
          <label style={labelStyle(colors)}>
            Object (her)
            <input value={object} onChange={(e) => setObject(e.target.value)} style={field(colors)} />
          </label>
          <label style={labelStyle(colors)}>
            Possessive (her)
            <input value={possessive} onChange={(e) => setPossessive(e.target.value)} style={field(colors)} />
          </label>
        </div>
      ) : null}
      <div>
        <div style={labelStyle(colors)}>Usual drink</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {DRINKS.map((item) => (
            <button key={item} type="button" aria-pressed={drink === item} onClick={() => setDrink(item)} style={choice(colors, drink === item)}>
              {item}
            </button>
          ))}
        </div>
      </div>
      {error ? (
        <p role="alert" style={{ ...body(colors), color: colors.danger, margin: 0 }}>
          {error}
        </p>
      ) : null}
      <button type="button" onClick={begin} style={primary(colors)}>
        Begin the season
      </button>
    </>
  );
}

function PlayScreen({
  colors,
  dark,
  state,
  update,
  onExit,
  onSaved,
}: {
  colors: Colors;
  dark: boolean;
  state: StoryState;
  update: (fn: (current: StoryState) => StoryState) => void;
  onExit: () => void;
  onSaved: () => void;
}) {
  const [menu, setMenu] = useState(false);
  const [phone, setPhone] = useState(false);
  const [phoneApp, setPhoneApp] = useState<"home" | "contacts" | "messages" | "thread" | "rent" | "contact" | "inventory" | "news" | "calendar" | "photos" | "status" | "settings" | "social" | "socialProfile">("home");
  const [threadId, setThreadId] = useState<string | null>(null);
  const [contactId, setContactId] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [dawn, setDawn] = useState<string | null>(null);
  useEffect(() => {
    if (!dawn) return;
    const t = setTimeout(() => setDawn(null), 1700);
    return () => clearTimeout(t);
  }, [dawn]);
  const onShift = state.screen === "shift";
  const unread = unreadCount(state);

  const saveTo = (id: StorySlotId) => {
    writeSlot(id, state);
    onSaved();
    setNote(id === "slot1" ? "Saved to slot 1." : "Saved to slot 2.");
    setMenu(false);
  };

  const openPhone = () => {
    if (onShift) return;
    setPhone(true);
    setPhoneApp("home");
    update(queuePhotoTexts);
  };

  const openThread = (id: string) => {
    setThreadId(id);
    setPhoneApp("thread");
  };
  useEffect(() => {
    if (note !== SHIFT_BLOCK) return;
    const t = setTimeout(() => setNote(null), 3000);
    return () => clearTimeout(t);
  }, [note]);

  const view =
    state.screen === "map" ? (
      <CityMap colors={colors} dark={dark} state={state} unread={unread} update={update} onMenu={() => setMenu(true)} onPhone={openPhone} onBlocked={() => setNote(SHIFT_BLOCK)} />
    ) : state.screen === "home" ? (
      <HomeMap dark={dark} state={state} unread={unread} update={update} onPhone={openPhone} onMenu={() => setMenu(true)} />
    ) : state.screen === "room" ? (
      <RoomView dark={dark} state={state} unread={unread} update={update} onPhone={openPhone} onMenu={() => setMenu(true)} />
    ) : state.screen === "bedroom" ? (
      <Bedroom
        dark={dark}
        state={state}
        unread={unread}
        onSleep={() => {
          if (shiftDue(state)) {
            setNote(SHIFT_BLOCK);
            return;
          }
          if (state.slot === "night") {
            const next = nextMoment(state.month, state.day, state.slot);
            if (next !== "end") setDawn(formatWhen(next.month, next.day, next.slot));
          }
          update(sleep);
        }}
        onMap={() => update(goToMap)}
        onRooms={() => update((current) => ({ ...current, screen: "home", placeId: "home", room: undefined }))}
        onPhone={openPhone}
        onMenu={() => setMenu(true)}
      />
    ) : state.screen === "scene" ? (
      <PlaceScene dark={dark} state={state} unread={unread} update={update} onDone={() => update(finishScene)} onPhone={openPhone} onMenu={() => setMenu(true)} />
    ) : state.screen === "shift" ? (
      <ShiftView colors={colors} dark={dark} state={state} update={update} onMenu={() => setMenu(true)} />
    ) : state.screen === "meeting" ? (
      <MeetingView dark={dark} state={state} unread={unread} update={update} onPhone={openPhone} onMenu={() => setMenu(true)} />
    ) : state.screen === "outing" ? (
      <OutingView dark={dark} state={state} unread={unread} update={update} onPhone={openPhone} onMenu={() => setMenu(true)} />
    ) : state.screen === "mall" ? (
      <MallView dark={dark} state={state} unread={unread} update={update} onPhone={openPhone} onMenu={() => setMenu(true)} />
    ) : state.screen === "shop" ? (
      <ShopView dark={dark} state={state} unread={unread} update={update} onPhone={openPhone} onMenu={() => setMenu(true)} />
    ) : state.screen === "call" ? (
      <CallView dark={dark} state={state} update={update} onMenu={() => setMenu(true)} />
    ) : state.screen === "date" ? (
      <DateView dark={dark} state={state} unread={unread} update={update} onMenu={() => setMenu(true)} />
    ) : (
      <Ending dark={dark} state={state} onExit={onExit} />
    );

  const duePlan = state.plans.find((plan) => plan.month === state.month && plan.day === state.day && plan.slot === state.slot);
  const showPlan = !!duePlan && state.screen !== "shift" && state.screen !== "date" && state.screen !== "meeting" && state.screen !== "call" && state.screen !== "ending" && state.screen !== "outing";
  return (
    <>
      {view}
      {showPlan && duePlan ? (
        <div role="dialog" aria-label="Planned day" style={{ position: "fixed", inset: 0, zIndex: 40, background: "rgba(42,26,16,0.72)", display: "grid", placeItems: "center", padding: 24 }}>
          <div style={{ ...scenePanel(dark), maxWidth: 420 }}>
            <strong>{nameOf(duePlan.who)} is waiting</strong>
            <p style={{ margin: "8px 0 0" }}>
              You planned to meet at {locationById(duePlan.place)?.name ?? duePlan.place} this {SLOT_LABEL[duePlan.slot].toLowerCase()}.
            </p>
            <button type="button" onClick={() => { setPhone(false); update((current) => acceptPlan(current, duePlan.id)); }} style={{ ...scenePrimary(dark), marginTop: 12 }}>
              Go
            </button>
            <button type="button" onClick={() => update((current) => skipPlan(current, duePlan.id))} style={{ ...sceneChoice(dark), marginTop: 8 }}>
              Skip
            </button>
          </div>
        </div>
      ) : null}
      {note ? (
        <button type="button" onClick={() => setNote(null)} style={{ position: "fixed", left: 16, right: 16, bottom: 16, zIndex: 30, margin: 0, background: "rgba(42,26,16,0.92)", color: "#FFF6EA", borderRadius: 12, padding: "12px 14px", border: "none", font: "inherit", textAlign: "left", cursor: "pointer" }}>
          {note}
        </button>
      ) : null}
      {dawn ? (
        <div style={{ position: "fixed", inset: 0, zIndex: 60, background: "#000", color: "#F6EBD9", display: "grid", placeItems: "center", animation: "story-dawn 1.7s ease forwards" }}>
          <style>{"@keyframes story-dawn { 0% { opacity: 0 } 18% { opacity: 1 } 72% { opacity: 1 } 100% { opacity: 0 } }"}</style>
          <div style={{ textAlign: "center" }}>
            <div style={{ letterSpacing: "0.08em", fontSize: 13, opacity: 0.8 }}>A new day</div>
            <strong style={{ display: "block", marginTop: 8, fontSize: 22 }}>{dawn}</strong>
          </div>
        </div>
      ) : null}
      {menu ? (
        <Dialog colors={colors} title="Notebook" onClose={() => setMenu(false)}>
          <p style={{ ...body(colors), margin: 0 }}>
            The season autosaves in this browser. Chapter progress is a different save and stays where it is.
          </p>
          <button type="button" onClick={() => saveTo("slot1")} style={primary(colors)}>
            Save to slot 1
          </button>
          <button type="button" onClick={() => saveTo("slot2")} style={primary(colors)}>
            Save to slot 2
          </button>
          <button type="button" onClick={onExit} style={quiet(colors)}>
            Back to title
          </button>
        </Dialog>
      ) : null}
      {phone && !onShift ? (
        <PhoneShell
          dark={dark}
          state={state}
          app={phoneApp}
          threadId={threadId}
          contactId={contactId}
          onApp={setPhoneApp}
          onThread={openThread}
          onContact={(id) => {
            setContactId(id);
            setPhoneApp("contact");
          }}
          onChange={(next) => update(() => next)}
          onStartCall={(who, kind) => {
            setPhone(false);
            update((current) => beginCall(current, who, kind));
          }}
          onClose={() => setPhone(false)}
        />
      ) : null}
    </>
  );
}

function StoryHud({
  state,
  unread,
  onMenu,
  onPhone,
}: {
  state: StoryState;
  unread: number;
  onMenu: () => void;
  onPhone?: () => void;
}) {
  return (
    <>
      {sceneHud(
        <>
          <div style={scenePill()}>
            {formatWhen(state.month, state.day, state.slot)} · ${state.money}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {onPhone ? (
              <button type="button" onClick={onPhone} style={scenePill()} aria-label={unread ? `Phone, ${unread} new` : "Phone"}>
                Phone{unread ? ` ${unread}` : ""}
              </button>
            ) : null}
            <button type="button" onClick={onMenu} style={scenePill()}>
              Menu
            </button>
          </div>
        </>,
      )}
    </>
  );
}

function Bedroom({
  dark,
  state,
  unread,
  onSleep,
  onMap,
  onRooms,
  onPhone,
  onMenu,
}: {
  dark: boolean;
  state: StoryState;
  unread: number;
  onSleep: () => void;
  onMap: () => void;
  onRooms: () => void;
  onPhone: () => void;
  onMenu: () => void;
}) {
  const loc = locationById("home");
  const layers = sceneLayers(loc?.scene ?? { name: "Your apartment", from: "#E7C8A4", to: "#6B4226" });
  const lines = [
    ...eventsNow(state).map((event) => fill(event.text, state.player)),
    fill(roomLine(state.slot), state.player),
  ];
  const sleepLabel = state.slot === "night" ? "Sleep until early morning" : `Rest until ${SLOT_LABEL[nextSlot(state.slot)].toLowerCase()}`;
  return (
    <SceneStage
      dark={dark}
      image={layers.image}
      placeholder={layers.placeholder}
      hud={<StoryHud state={state} unread={unread} onMenu={onMenu} onPhone={onPhone} />}
    >
      <LineBox dark={dark} resetKey={`${state.slot}:${lines.join("|")}`} steps={lines.map((text) => ({ text, narration: true }))}>
        <button type="button" onClick={onSleep} style={scenePrimary(dark)}>
          {sleepLabel}
        </button>
        <button type="button" onClick={onRooms} style={sceneChoice(dark)}>
          Other rooms
        </button>
        <button type="button" onClick={onMap} style={sceneChoice(dark)}>
          Go out
        </button>
      </LineBox>
    </SceneStage>
  );
}

function CityMap({
  colors,
  dark,
  state,
  unread,
  update,
  onMenu,
  onPhone,
  onBlocked,
}: {
  colors: Colors;
  dark: boolean;
  state: StoryState;
  unread: number;
  update: (fn: (current: StoryState) => StoryState) => void;
  onMenu: () => void;
  onPhone: () => void;
  onBlocked: () => void;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const loc = locationById(selected ?? undefined);
  const open = loc ? isOpen(loc.id, state.month, state.day, state.slot) : false;
  const shift = shiftNow(state);
  const due = shiftDue(state);
  const shiftReady = !!shift && shift.locationId === "cafe" && loc?.id === "cafe" && open && !alreadyWorked(state, shift.id);
  return (
    <SceneStage
      dark={dark}
      sharp
      image={state.slot === "night" ? CITY_NIGHT : state.slot === "evening" ? CITY_EVENING : CITY_DAY}
      placeholder={{ name: "The city", from: "#D7C4A3", to: "#3A2A22" }}
      hud={<StoryHud state={state} unread={unread} onMenu={onMenu} onPhone={onPhone} />}
      overlay={
        <div style={{ position: "absolute", inset: 0, zIndex: 4, pointerEvents: "none" }}>
          <div
            style={{
              position: "absolute",
              left: "7%",
              right: "7%",
              top: "12%",
              height: "50%",
              borderRadius: 18,
              background: "rgba(244, 232, 210, 0.92)",
              border: "2px solid #6B4226",
              boxShadow: "0 10px 24px rgba(20,10,5,0.28)",
              pointerEvents: "auto",
              overflow: "hidden",
            }}
          >
            <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" style={{ position: "absolute", inset: 0 }}>
  {/* Background terrain / landmass */}
  <rect width="100" height="100" fill="#F4E8D2" rx="4" />

  {/* Water bodies (Blue) */}
  <path d="M 0 65 Q 15 55 30 68 T 60 62 T 100 70 L 100 100 L 0 100 Z" fill="#9BB8C9" opacity="0.85" />
  <path d="M 75 0 Q 82 25 88 45 T 95 100 L 100 100 L 100 0 Z" fill="#9BB8C9" opacity="0.7" />

  {/* Parks & Nature (Green) */}
  <path d="M 10 25 Q 25 15 35 32 T 22 52 T 8 45 Z" fill="#A4C3A2" opacity="0.8" />
  <path d="M 40 8 Q 55 2 62 18 T 48 24 Z" fill="#A4C3A2" opacity="0.75" />
  <path d="M 62 42 Q 78 40 76 58 T 60 60 Z" fill="#A4C3A2" opacity="0.7" />

  {/* Major Roads & Streets (Gray/Brown) */}
  <path d="M 0 38 Q 30 35 50 38 T 100 35" fill="none" stroke="#D4C2A5" strokeWidth="2.5" strokeDasharray="3 1.5" />
  <path d="M 0 60 Q 40 55 70 58 T 100 55" fill="none" stroke="#D4C2A5" strokeWidth="2.5" strokeDasharray="3 1.5" />
  <path d="M 30 0 Q 32 40 30 70 T 28 100" fill="none" stroke="#D4C2A5" strokeWidth="2.5" strokeDasharray="3 1.5" />
  <path d="M 72 0 Q 70 30 72 65 T 70 100" fill="none" stroke="#D4C2A5" strokeWidth="2.5" strokeDasharray="3 1.5" />
  <path d="M 50 0 Q 48 50 52 100" fill="none" stroke="#C8B394" strokeWidth="3" />

  {/* Dotted Future Expansion Slots */}
  <g opacity="0.45" stroke="#6B4226" strokeWidth="0.5" strokeDasharray="1 1" fill="none">
    <rect x="8" y="8" width="10" height="8" rx="1.5" />
    <rect x="82" y="8" width="10" height="8" rx="1.5" />
    <rect x="85" y="78" width="10" height="8" rx="1.5" />
    <rect x="38" y="82" width="10" height="8" rx="1.5" />
    <rect x="58" y="82" width="10" height="8" rx="1.5" />
  </g>
</svg>
            {LOCATIONS.map((place) => {
              const known = state.unlocked.includes(place.id);
              const on = selected === place.id;
              return (
                <button
                  key={place.id}
                  type="button"
                  aria-pressed={on}
                  aria-label={known ? place.name : "Unknown place"}
                  onClick={() => setSelected(place.id)}
                  style={{
                    position: "absolute",
                    left: `${place.x}%`,
                    top: `${place.y}%`,
                    transform: "translate(-50%, -50%)",
                    minWidth: 36,
                    minHeight: 36,
                    padding: "4px 8px",
                    borderRadius: 12,
                    border: `2px solid ${on ? "#A8653A" : known ? "#6B4226" : "#B7A48F"}`,
                    background: known ? "#FFF9F0" : "#E4D8C8",
                    color: known ? "#3A2A22" : "#8A7768",
                    font: "inherit",
                    fontSize: known ? 22 : 14,
                    lineHeight: 1.1,
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {known ? place.pin : "?"}
                </button>
              );
            })}
          </div>
        </div>
      }
    >
      {loc ? (
        <div style={scenePanel(dark)}>
          <div style={kicker(colors)}>{state.unlocked.includes(loc.id) ? "Known" : "Not visited yet"}</div>
          <strong>{loc.name}</strong>
          <p style={{ margin: 0 }}>{loc.hoursNote}</p>
          <p style={{ margin: 0 }}>{open ? "Open right now." : "Closed right now."}</p>
          {loc.id === "home" ? (
            <button type="button" onClick={() => (due ? onBlocked() : update((s) => openPlace(s, "home")))} style={scenePrimary(dark)}>
              Go home
            </button>
          ) : null}
          {shiftReady && shift ? (
            <button type="button" onClick={() => update(startShift)} style={scenePrimary(dark)}>
              {shift.slot === "earlyMorning" ? "Work the opening shift" : "Work the evening shift"}
            </button>
          ) : null}
          {loc.id !== "home" && !(due && loc.id === "cafe") ? (
            <button
              type="button"
              disabled={!open}
              onClick={() => (due ? onBlocked() : update((s) => openPlace(s, loc.id)))}
              style={sceneChoice(dark)}
            >
              {open ? `Stop in · uses this ${SLOT_LABEL[state.slot].toLowerCase()}` : "Closed"}
            </button>
          ) : null}
        </div>
      ) : (
        <div style={scenePanel(dark)}>Tap a place.</div>
      )}
    </SceneStage>
  );
}

function PlaceScene({
  dark,
  state,
  unread,
  update,
  onDone,
  onPhone,
  onMenu,
}: {
  dark: boolean;
  state: StoryState;
  unread: number;
  update: (fn: (current: StoryState) => StoryState) => void;
  onDone: () => void;
  onPhone: () => void;
  onMenu: () => void;
}) {
  const loc = locationById(state.placeId);
  const [didNote, setDidNote] = useState<string | null>(null);
  if (!loc) return null;
  const shift = loc.id === "cafe" ? shiftNow(state) : undefined;
  const people = peopleVisible(state, loc.id);
  const lines: ScriptLine[] = [{ text: fill(loc.blurb, state.player) }];
  if (loc.id === "cafe") lines.push({ text: fill("You stay on the customer side and order a {drink}.", state.player) });
  if (shift && shift.coworkerId !== "marlowe" && shift.coverNote) lines.push({ text: `A note from Marlowe. ${shift.coverNote}` });
  for (const person of people) lines.push({ text: person.line, who: person.id, expr: person.expr, name: person.name });
  const here = `${state.month}-${state.day}-${state.slot}`;
  const talker = people.find((person) => {
    if (!TALKS[person.id]) return false;
    if (state.flags[`metSlot:${person.id}`] === here) return false;
    return true;
  });
  const talkKey = talker ? `talked:${talker.id}:${here}` : "";
  const talkPick = talker && typeof state.flags[talkKey] === "string" ? TALKS[talker.id]?.find((choice) => choice.id === state.flags[talkKey]) : undefined;
  const visiting = loc.id === "cafe" && !shift && people.some((person) => person.id === "marlowe");
  const gifts = state.inventory.filter((row) => itemCategory(row.id) === "gift" && row.qty > 0);
  const layers = sceneLayers(loc.scene);
  return (
    <SceneStage
      dark={dark}
      image={layers.image}
      placeholder={layers.placeholder}
      speaker={people[0] ? { who: people[0].id, expr: people[0].expr } : undefined}
      hud={<StoryHud state={state} unread={unread} onMenu={onMenu} onPhone={onPhone} />}
    >
      <LineBox
        dark={dark}
        resetKey={`${loc.id}:${talkPick?.id ?? "visit"}:${didNote ?? ""}`}
        steps={didNote ? [{ text: didNote, narration: true }] : talkPick ? [{ text: talkPick.reply, name: talker?.name }] : asSteps(lines)}
      >
        {talker && !talkPick
          ? TALKS[talker.id]?.map((choice) => (
              <button key={choice.id} type="button" onClick={() => update((current) => chooseTalk(current, talker.id, choice.id))} style={sceneChoice(dark)}>
                {withTone(choice.label, choice)}
              </button>
            ))
          : (
            <>
              {loc.costsTime
                ? activitiesFor(loc.id).map((def) => {
                    const block = activityBlock(state, def);
                    return (
                      <button
                        key={def.id}
                        type="button"
                        disabled={block !== null}
                        onClick={() => {
                          const result = doActivity(state, def.id);
                          if (!result) return;
                          setDidNote(`${result.text} (${activityEffectText(def)})`);
                          update(() => result.state);
                        }}
                        style={sceneChoice(dark)}
                      >
                        {def.label}
                        {def.cost ? ` · ${def.cost} of ${TIME_BUDGET}` : ""}
                        {def.money && def.money < 0 ? ` · $${-def.money}` : ""}
                        {block ? ` · ${block}` : ""}
                      </button>
                    );
                  })
                : null}
              <button type="button" onClick={onDone} style={scenePrimary(dark)}>
                {loc.costsTime ? `Head back · ${Math.max(0, TIME_BUDGET - visitUsed(state))} of ${TIME_BUDGET} time left` : "Done"}
              </button>
            </>
          )}
        {visiting && !talkPick ? (
          <>
            <button type="button" disabled={state.money < 3 || state.flags[`pastry:${here}`] === true} onClick={() => update(buyPastry)} style={sceneChoice(dark)}>
              {state.flags[`pastry:${here}`] ? "Pastry packed" : "Buy a pastry · $3"}
            </button>
            {gifts.map((row) => (
              <button key={row.id} type="button" onClick={() => update((current) => giveGift(current, "marlowe", row.id))} style={sceneChoice(dark)}>
                Give {itemName(row.id)}
              </button>
            ))}
          </>
        ) : null}
      </LineBox>
    </SceneStage>
  );
}

function ShiftView({
  colors,
  dark,
  state,
  update,
  onMenu,
}: {
  colors: Colors;
  dark: boolean;
  state: StoryState;
  update: (fn: (current: StoryState) => StoryState) => void;
  onMenu: () => void;
}) {
  const progress = state.shift;
  const shift = progress ? shiftById(progress.id) : undefined;
  if (!progress || !shift) return null;
  const people = peopleVisible(state, "cafe").filter((person) => person.kind !== "coworker" || shift.coworkerLine);
  const customers = people.filter((person) => person.id !== "marlowe");
  const image = progress.stage === "orders" ? CAFE_COUNTER : locationById("cafe")?.scene;
  const plate = image && isImageScene(image) ? image : CAFE_COUNTER;
  if (progress.stage === "intro") {
    const lines: ScriptLine[] = [{ text: fill(shift.intro, state.player) }];
    if (shift.coworkerId === "marlowe") {
      const voice = marloweShiftVoice(state.bonds.marlowe ?? startBond(), dayIndex(state.month, state.day));
      lines.push({
        text: fill(voice.line, state.player),
        who: "marlowe",
        expr: voice.expr,
        name: "Marlowe",
      });
    } else if (shift.coverNote) {
      lines.push({ text: shift.coverNote });
    }
    for (const person of customers) lines.push({ text: person.line, who: person.id, expr: person.expr, name: person.name });
    const speaker = lines.find((line) => line.who);
    return (
      <SceneStage
        dark={dark}
        image={plate}
        speaker={speaker?.who ? { who: speaker.who, expr: speaker.expr ?? "neutral" } : undefined}
        hud={<StoryHud state={state} unread={0} onMenu={onMenu} />}
      >
        <LineBox dark={dark} resetKey={`${shift.id}:intro`} steps={asSteps(lines)}>
          <button type="button" onClick={() => update(openTheBar)} style={scenePrimary(dark)}>
            Open the bar
          </button>
        </LineBox>
      </SceneStage>
    );
  }
  if (progress.stage === "event") {
    const event = progress.eventId ? workEventById(progress.eventId) : undefined;
    const picked = event?.choices.find((choice) => choice.id === progress.eventChoice);
    return (
      <SceneStage
        dark={dark}
        image={CAFE_COUNTER}
        speaker={event?.speaker ? { who: event.speaker, expr: event.expr ?? "neutral" } : undefined}
        hud={<StoryHud state={state} unread={0} onMenu={onMenu} />}
      >
        <LineBox
          dark={dark}
          resetKey={`${event?.id ?? "event"}:${picked?.id ?? "ask"}`}
          steps={picked ? [{ text: picked.reply, name: event?.speaker ? nameOf(event.speaker) : undefined, narration: !event?.speaker }] : [{ text: event?.text ?? "The shift moves on.", narration: true }]}
        >
          {picked ? (
            <button type="button" onClick={() => update(finishEvent)} style={scenePrimary(dark)}>
              Back to the bar
            </button>
          ) : (
            event?.choices.map((choice) => (
              <button key={choice.id} type="button" onClick={() => update((current) => chooseShiftEvent(current, choice.id))} style={sceneChoice(dark)}>
                {withTone(choice.label, choice)}
              </button>
            ))
          )}
        </LineBox>
      </SceneStage>
    );
  }
  if (progress.stage === "break") {
    const salt = dayIndex(state.month, state.day);
    const talk = shift.coworkerId === "marlowe" ? breakTalkFor(state.bonds.marlowe ?? startBond(), salt) : null;
    const pickId = state.flags[`break:${state.month}-${state.day}-${state.slot}`];
    const picked = talk && typeof pickId === "string" ? talk.choices.find((choice) => choice.id === pickId) : undefined;
    const room = { src: asset("art/backgrounds/bg_breakroom.webp"), alt: "The café break room, with a table and a window onto the alley" };
    return (
      <SceneStage
        dark={dark}
        image={room}
        speaker={talk ? { who: "marlowe", expr: "happy" } : undefined}
        hud={<StoryHud state={state} unread={0} onMenu={onMenu} />}
      >
        <LineBox
          dark={dark}
          resetKey={`break:${picked?.id ?? "talk"}`}
          steps={
            picked
              ? [{ text: picked.reply, name: "Marlowe" }]
              : talk
                ? [
                    { text: talk.scene, narration: true },
                    { text: talk.line, name: "Marlowe" },
                  ]
                : [{ text: "The break room is quiet. You eat, stretch, and give your hands a minute.", narration: true }]
          }
        >
          {talk && !picked ? (
            <>
              {talk.choices.map((choice) => (
                <button key={choice.id} type="button" onClick={() => update((current) => chooseBreak(current, choice.id))} style={sceneChoice(dark)}>
                  {withTone(choice.label, choice)}
                </button>
              ))}
              {state.inventory
                .filter((row) => itemCategory(row.id) === "gift" && row.qty > 0)
                .map((row) => (
                  <button key={row.id} type="button" onClick={() => update((current) => giveGift(current, "marlowe", row.id))} style={sceneChoice(dark)}>
                    Give {itemName(row.id)}
                  </button>
                ))}
            </>
          ) : (
            <button type="button" onClick={() => update(finishBreak)} style={scenePrimary(dark)}>
              Back to the bar
            </button>
          )}
        </LineBox>
      </SceneStage>
    );
  }
  if (progress.stage === "summary") {
    const pay = shiftPay(progress.correct) + (progress.eventPay ?? 0);
    const lines: ScriptLine[] = [
      { text: `You got ${progress.correct} of ${SHIFT_ORDERS.length} orders right. Pay for the shift is $${pay}.` },
    ];
    if (shift.coworkerId === "marlowe") {
      const voice = marloweShiftVoice(state.bonds.marlowe ?? startBond(), dayIndex(state.month, state.day));
      lines.push({ text: voice.goodbye, who: "marlowe", expr: voice.expr, name: "Marlowe" });
    } else {
      lines.push({ text: "You lock the bar yourself. The kitchen was already dark." });
    }
    const cafeScene = locationById("cafe")!.scene;
    return (
      <SceneStage
        dark={dark}
        image={isImageScene(cafeScene) ? cafeScene : plate}
        speaker={shift.coworkerId ? { who: "marlowe", expr: "happy" } : undefined}
        hud={<StoryHud state={state} unread={0} onMenu={onMenu} />}
      >
        <LineBox dark={dark} resetKey={`${shift.id}:summary`} steps={asSteps(lines)}>
          <button type="button" onClick={() => update(clockOut)} style={scenePrimary(dark)}>
            Clock out
          </button>
        </LineBox>
      </SceneStage>
    );
  }
  const order = SHIFT_ORDERS[progress.index];
  if (!order) return null;
  return (
    <SceneStage dark={dark} image={CAFE_COUNTER} hud={<StoryHud state={state} unread={0} onMenu={onMenu} />}>
      <LineBox
        dark={dark}
        resetKey={`${progress.index}:${progress.showingResult ? "done" : "ask"}`}
        steps={[
          {
            text: progress.showingResult
              ? progress.lastRight
                ? "You slide it over. They nod."
                : "That's not what they asked for. You remake it, and the line waits."
              : `Order ${progress.index + 1} of ${SHIFT_ORDERS.length}. ${order.prompt}`,
            narration: true,
          },
        ]}
      >
        {progress.showingResult ? (
          <button type="button" onClick={() => update(nextOrder)} style={scenePrimary(dark)}>
            {progress.index + 1 >= SHIFT_ORDERS.length ? "Finish the orders" : progress.index + 1 === BREAK_AFTER ? "Take a break" : "Next order"}
          </button>
        ) : (
          order.options.map((option) => (
            <button key={option} type="button" onClick={() => update((s) => answerOrder(s, option))} style={sceneChoice(dark)}>
              {option}
            </button>
          ))
        )}
      </LineBox>
    </SceneStage>
  );
}

function MeetingView({
  dark,
  state,
  unread,
  update,
  onPhone,
  onMenu,
}: {
  dark: boolean;
  state: StoryState;
  unread: number;
  update: (fn: (current: StoryState) => StoryState) => void;
  onPhone: () => void;
  onMenu: () => void;
}) {
  const meeting = state.meeting;
  if (!meeting) return null;
  const beats = meetingBeats(meeting.who, state.placeId);
  const beat = beats[meeting.beat];
  if (!beat) return null;
  const loc = locationById(state.placeId ?? "cafe");
  const layers = loc ? sceneLayers(loc.scene) : undefined;
  const name = nameOf(meeting.who);
  return (
    <SceneStage
      dark={dark}
      image={layers?.image}
      placeholder={layers?.placeholder}
      speaker={{ who: meeting.who, expr: beat.expr ?? "neutral" }}
      hud={<StoryHud state={state} unread={unread} onMenu={onMenu} onPhone={onPhone} />}
    >
      <LineBox
        dark={dark}
        resetKey={`${meeting.who}:${meeting.beat}:${meeting.reply ?? ""}`}
        steps={
          meeting.reply
            ? [{ text: meeting.reply, name }]
            : [
                { text: beat.scene, narration: true },
                { text: beat.line, name },
              ]
        }
      >
        {meeting.reply ? (
          <button type="button" onClick={() => update(advanceMeeting)} style={scenePrimary(dark)}>
            {meeting.beat + 1 >= beats.length ? "That's enough for now" : "Continue"}
          </button>
        ) : (
          beat.choices.map((choice) => (
            <button key={choice.id} type="button" onClick={() => update((current) => chooseMeeting(current, choice.id))} style={sceneChoice(dark)}>
              {withTone(choice.label, choice)}
            </button>
          ))
        )}
      </LineBox>
    </SceneStage>
  );
}

function MallView({
  dark,
  state,
  unread,
  update,
  onPhone,
  onMenu,
}: {
  dark: boolean;
  state: StoryState;
  unread: number;
  update: (fn: (current: StoryState) => StoryState) => void;
  onPhone: () => void;
  onMenu: () => void;
}) {
  const loc = locationById("mall");
  const layers = loc ? sceneLayers(loc.scene) : undefined;
  const spots: { id: string; label: string; x: number; y: number; kind: "shop" | "event" }[] = [
    { id: "florist", label: "Florist", x: 24, y: 38, kind: "shop" },
    { id: "plush", label: "Plush", x: 72, y: 34, kind: "shop" },
    { id: "food", label: "Food court", x: 46, y: 58, kind: "shop" },
    { id: "mall-fountain", label: "Fountain", x: 28, y: 72, kind: "event" },
    { id: "mall-window", label: "Window", x: 74, y: 70, kind: "event" },
    { id: "mall-lost", label: "Bus door", x: 14, y: 48, kind: "event" },
  ];
  return (
    <SceneStage
      dark={dark}
      sharp
      image={layers?.image}
      placeholder={layers?.placeholder}
      hud={<StoryHud state={state} unread={unread} onMenu={onMenu} onPhone={onPhone} />}
      overlay={
        <div style={{ position: "absolute", left: "8%", right: "8%", top: "14%", height: "48%", borderRadius: 18, background: "rgba(244,232,210,0.9)", border: "2px solid #6B4226", pointerEvents: "auto" }}>
          <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" style={{ position: "absolute", inset: 0 }}>
            <path d="M10 50 H90 M30 20 V80 M70 20 V80" fill="none" stroke="#C4A574" strokeWidth="3" />
          </svg>
          {spots.map((spot) => (
            <button
              key={spot.id}
              type="button"
              onClick={() =>
                update((current) =>
                  spot.kind === "shop"
                    ? openShop(current, spot.id as "florist" | "plush" | "food")
                    : { ...current, screen: "outing", outing: { id: spot.id } },
                )
              }
              style={{ position: "absolute", left: `${spot.x}%`, top: `${spot.y}%`, transform: "translate(-50%, -50%)", borderRadius: 12, border: "2px solid #6B4226", background: "#FFF9F0", color: "#3A2A22", font: "inherit", fontWeight: 700, padding: "4px 8px", cursor: "pointer" }}
            >
              {spot.label}
            </button>
          ))}
        </div>
      }
    >
      <button type="button" onClick={() => update(leaveMall)} style={scenePrimary(dark)}>
        Leave the mall
      </button>
    </SceneStage>
  );
}

function ShopView({
  dark,
  state,
  unread,
  update,
  onPhone,
  onMenu,
}: {
  dark: boolean;
  state: StoryState;
  unread: number;
  update: (fn: (current: StoryState) => StoryState) => void;
  onPhone: () => void;
  onMenu: () => void;
}) {
  const [chat, setChat] = useState<string | null>(null);
  const shop = state.shop ?? "florist";
  const title = shop === "florist" ? "Floral Shop" : shop === "food" ? "Food Court" : "Build-A-Plush";
  const image = shop === "florist" ? asset("art/backgrounds/bg_florist.webp") : shop === "food" ? asset("art/backgrounds/bg_foodcourt.webp") : asset("art/backgrounds/bg_buildaplush.webp");
  const from = shop === "florist" ? "#F6D5DE" : shop === "food" ? "#F3D7A1" : "#E7D7C4";
  const to = shop === "florist" ? "#8A4E5B" : shop === "food" ? "#8A5A32" : "#6B4A32";
  return (
    <SceneStage
      dark={dark}
      image={{ src: image, alt: title }}
      placeholder={{ name: title, from, to }}
      hud={<StoryHud state={state} unread={unread} onMenu={onMenu} onPhone={onPhone} />}
    >
      <div style={scenePanel(dark)}>
        <strong>{title}</strong>
        {shop === "food" ? <p style={{ margin: 0 }}>{chat ?? "A tray, a free chair, and someone at the next table who nods and goes back to their book."}</p> : null}
        <p style={{ margin: 0 }}>You have ${state.money}.</p>
      </div>
      {shop === "food" && !chat ? (
        <>
          <button type="button" onClick={() => setChat("They say the pretzel is the honest order, then go back to their book.")} style={sceneChoice(dark)}>
            Ask what's good
          </button>
          <button type="button" onClick={() => setChat("You share the table for a minute. They leave you the quieter half.")} style={sceneChoice(dark)}>
            Sit for a minute
          </button>
        </>
      ) : null}
      {shopItems(shop).map((item) => (
        <button key={item.id} type="button" disabled={state.money < item.price} onClick={() => update((current) => buyItem(current, item.id))} style={sceneChoice(dark)}>
          {item.name} · ${item.price}
        </button>
      ))}
      <button type="button" onClick={() => update(closeShop)} style={scenePrimary(dark)}>
        Back to the mall
      </button>
    </SceneStage>
  );
}

function CallView({
  dark,
  state,
  update,
  onMenu,
}: {
  dark: boolean;
  state: StoryState;
  update: (fn: (current: StoryState) => StoryState) => void;
  onMenu: () => void;
}) {
  const call = state.call;
  const [reply, setReply] = useState<string | null>(null);
  if (!call) return null;
  const script = call.kind === "chat" ? chatScript(call.who) : hangoutScript(call.who);
  if (!script) return null;
  const gifts = call.kind === "hangout" ? state.inventory.filter((row) => itemCategory(row.id) === "gift" && row.qty > 0) : [];
  const hangout = call.kind === "hangout";
  const loc = locationById(hangout ? "home" : call.placeId ?? "home");
  const layers = loc ? sceneLayers(loc.scene) : undefined;
  const hangoutImage = { src: asset("art/backgrounds/bg_livingroom.webp"), alt: "The living room" };
  const speaker = call.who === "marlowe" || call.who === "wren" || call.who === "saoirse" || call.who === "vera" || call.who === "lucia" ? call.who : undefined;
  if (hangout) {
    const round = call.round ?? 0;
    const mood = call.mood ?? 0;
    const name = nameOf(call.who);
    const closing = hangoutClosing(state);
    const waiting =
      mood >= 3 ? `${name} looks completely at ease.` : mood >= 1 ? `${name} seems comfortable.` : mood >= 0 ? `${name} waits to see what you do.` : `${name} has gone a little quiet.`;
    const steps: BeatStep[] = reply
      ? [{ text: reply, name }]
      : call.ending
        ? [{ text: closing, narration: true }]
        : round === 0
          ? [{ text: script.narration, narration: true }, { text: script.line, name }]
          : [{ text: `${waiting} ${HANGOUT_ROUNDS - round} more to go tonight.`, narration: true }];
    const oddsWord = (p: number) => (p >= 0.8 ? "Likely" : p >= 0.55 ? "Good odds" : p >= 0.35 ? "Risky" : "Long shot");
    return (
      <SceneStage
        dark={dark}
        image={hangoutImage}
        placeholder={{ name: "Living room", from: "#E4D4EA", to: "#6A4A78" }}
        speaker={speaker ? { who: speaker, expr: call.ending === "early" ? "awkward" : mood >= 3 ? "happy" : "neutral" } : undefined}
        hud={<StoryHud state={state} unread={0} onMenu={onMenu} />}
      >
        <LineBox dark={dark} resetKey={`${call.who}:hangout:${round}:${call.ending ?? "open"}:${reply ?? "ask"}`} steps={steps}>
          {reply ? (
            <button type="button" onClick={() => setReply(null)} style={scenePrimary(dark)}>
              Continue
            </button>
          ) : call.ending ? (
            <button type="button" onClick={() => update(finishCall)} style={scenePrimary(dark)}>
              {call.ending === "stay" ? "Turn in for the night" : "Say goodbye"}
            </button>
          ) : (
            <>
              {hangoutActions(state, call.who).map((action) => {
                const label = action === "activity" ? activityLabel(call.who) : ACTION_LABEL[action];
                return (
                  <button
                    key={action}
                    type="button"
                    onClick={() => {
                      const result = playHangout(state, action);
                      if (!result) return;
                      setReply(result.text);
                      update(() => result.state);
                    }}
                    style={sceneChoice(dark)}
                  >
                    {withTone(label, { flirt: action === "flirt" || action === "move" })} · {oddsWord(hangoutOdds(state, call.who, action))}
                  </button>
                );
              })}
              {gifts.map((row) => (
                <button
                  key={row.id}
                  type="button"
                  onClick={() => {
                    setReply(`${name} takes the ${itemName(row.id)} and holds it like it matters.`);
                    update((current) => giftHangout(current, row.id));
                  }}
                  style={sceneChoice(dark)}
                >
                  Give {itemName(row.id)}
                </button>
              ))}
            </>
          )}
        </LineBox>
      </SceneStage>
    );
  }
  return (
    <SceneStage
      dark={dark}
      image={hangout ? hangoutImage : layers?.image}
      placeholder={hangout ? { name: "Living room", from: "#E4D4EA", to: "#6A4A78" } : layers?.placeholder}
      speaker={speaker ? { who: speaker, expr: "neutral" } : undefined}
      hud={<StoryHud state={state} unread={0} onMenu={onMenu} />}
    >
      <LineBox
        dark={dark}
        resetKey={`${call.who}:${call.kind}:${reply ?? "ask"}`}
        steps={reply ? [{ text: reply, name: nameOf(call.who) }] : [{ text: script.narration, narration: true }, { text: script.line, name: nameOf(call.who) }]}
      >
        {reply ? (
          <button type="button" onClick={() => update(finishCall)} style={scenePrimary(dark)}>
            {call.kind === "hangout" ? "Say goodbye" : "Hang up"}
          </button>
        ) : (
          <>
            {script.choices.map((choice) => (
              <button
                key={choice.id}
                type="button"
                onClick={() => {
                  setReply(choice.reply);
                  update((current) => grant(current, call.who, choice.delta, choice.flirt));
                }}
                style={sceneChoice(dark)}
              >
                {withTone(choice.label, choice)}
              </button>
            ))}
            {gifts.map((row) => (
              <button
                key={row.id}
                type="button"
                onClick={() => {
                  setReply(`They take the ${itemName(row.id)} and hold it like it matters.`);
                  update((current) => giveGift(current, call.who, row.id));
                }}
                style={sceneChoice(dark)}
              >
                Give {itemName(row.id)}
              </button>
            ))}
          </>
        )}
      </LineBox>
    </SceneStage>
  );
}

function OutingView({
  dark,
  state,
  unread,
  update,
  onPhone,
  onMenu,
}: {
  dark: boolean;
  state: StoryState;
  unread: number;
  update: (fn: (current: StoryState) => StoryState) => void;
  onPhone: () => void;
  onMenu: () => void;
}) {
  const event = state.outing ? outingById(state.outing.id) : undefined;
  const loc = locationById(state.placeId);
  if (!event || !loc) return null;
  const layers = sceneLayers(loc.scene);
  const picked = event.choices.find((choice) => choice.id === state.outing?.choice);
  return (
    <SceneStage
      dark={dark}
      image={layers.image}
      placeholder={layers.placeholder}
      speaker={event.speaker ? { who: event.speaker, expr: event.expr ?? "neutral" } : undefined}
      hud={<StoryHud state={state} unread={unread} onMenu={onMenu} onPhone={onPhone} />}
    >
      <LineBox
        dark={dark}
        resetKey={`${event.id}:${picked?.id ?? "ask"}`}
        steps={picked ? [{ text: picked.reply, name: event.speaker ? nameOf(event.speaker) : undefined, narration: !event.speaker }] : [{ text: event.text, narration: true }]}
      >
        {picked ? (
          <button type="button" onClick={() => update(finishOuting)} style={scenePrimary(dark)}>
            {loc.costsTime ? "Head back" : "Done"}
          </button>
        ) : (
          event.choices.map((choice) => (
            <button key={choice.id} type="button" onClick={() => update((current) => chooseOuting(current, choice.id))} style={sceneChoice(dark)}>
              {withTone(choice.label, choice)}
            </button>
          ))
        )}
      </LineBox>
    </SceneStage>
  );
}

function DateView({
  dark,
  state,
  unread,
  update,
  onMenu,
}: {
  dark: boolean;
  state: StoryState;
  unread: number;
  update: (fn: (current: StoryState) => StoryState) => void;
  onMenu: () => void;
}) {
  const date = state.date;
  if (!date) return null;
  const beats = dateBeats(date.who);
  const beat = beats[date.beat];
  const name = nameOf(date.who);
  const ending = date.ending ? DATE_ENDINGS[date.who][date.ending] : undefined;
  const night = date.stage === "play" && beat ? DATE_BG[beat.bg] : DATE_BG[date.who === "marlowe" ? "barn" : "shore"];
  const expr = ending?.expr ?? beat?.expr ?? "neutral";
  return (
    <SceneStage
      dark={dark}
      image={night}
      figure={{ src: dateSprite(date.who, expr), alt: name }}
      hud={<StoryHud state={state} unread={unread} onMenu={onMenu} />}
    >
      {date.stage === "play" && beat ? (
        <LineBox
          dark={dark}
          resetKey={`${date.who}:${date.beat}:${date.reply ?? ""}`}
          steps={
            date.reply
              ? [{ text: date.reply, name }]
              : [
                  { text: beat.scene, narration: true },
                  ...(beat.line ? [{ text: beat.line, name }] : []),
                ]
          }
        >
          {date.reply ? (
            <button type="button" onClick={() => update(advanceDate)} style={scenePrimary(dark)}>
              Continue
            </button>
          ) : (
            beat.choices.map((choice, index) => (
              <button key={choice.label} type="button" onClick={() => update((current) => chooseDate(current, index))} style={sceneChoice(dark)}>
                {choice.label}
              </button>
            ))
          )}
        </LineBox>
      ) : null}
      {date.stage === "goodnight" ? (
        <LineBox
          dark={dark}
          resetKey={`${date.who}:night`}
          steps={[
            { text: DATE_GOODNIGHT[date.who].scene, narration: true },
            { text: date.half >= 10 ? DATE_GOODNIGHT[date.who].kissLine : DATE_GOODNIGHT[date.who].plainLine, name },
          ]}
        >
          {date.half >= 10 ? (
            <>
              <button type="button" onClick={() => update((current) => chooseGoodnight(current, kissEnding(date.half)))} style={sceneChoice(dark)}>
                ♥ Kiss {name}
              </button>
              <button type="button" onClick={() => update((current) => chooseGoodnight(current, "hug"))} style={sceneChoice(dark)}>
                Not yet. Hold on a little longer.
              </button>
            </>
          ) : (
            <button type="button" onClick={() => update((current) => chooseGoodnight(current, "goodnight"))} style={scenePrimary(dark)}>
              Say goodnight
            </button>
          )}
        </LineBox>
      ) : null}
      {date.stage === "end" && ending ? (
        <LineBox
          dark={dark}
          resetKey={`${date.who}:${date.ending}`}
          steps={[
            { text: `${ending.title}. ${ending.text}`, narration: true },
            { text: ending.line, name },
          ]}
        >
          <button type="button" onClick={() => update(finishDate)} style={scenePrimary(dark)}>
            Head home
          </button>
        </LineBox>
      ) : null}
    </SceneStage>
  );
}

function Ending({ dark, state, onExit }: { dark: boolean; state: StoryState; onExit: () => void }) {
  return (
    <SceneStage
      dark={dark}
      image={isImageScene(locationById("cafe")!.scene) ? (locationById("cafe")!.scene as { src: string; alt: string }) : undefined}
      hud={<StoryHud state={state} unread={0} onMenu={() => undefined} />}
    >
      <div style={scenePanel(dark)}>
        <strong>December 31, night</strong>
        <p style={{ margin: 0 }}>
          {fill(
            "The season closes here. The café is dark. Marlowe locked the kitchen on her way out. {Subject} {is} off the schedule until a later version of this story picks the year up again.",
            state.player,
          )}
        </p>
      </div>
      <button type="button" onClick={onExit} style={scenePrimary(dark)}>
        Back to the title
      </button>
    </SceneStage>
  );
}

type ScriptLine = { text: string; who?: "marlowe" | "wren" | "saoirse" | "vera" | "lucia"; expr?: "neutral" | "happy" | "awkward"; name?: string };

type BeatStep = { text: string; name?: string; narration?: boolean };

/** One line at a time, the way chapter mode does it. Narration, then the spoken line. */
function LineBox({
  dark,
  steps,
  resetKey,
  children,
}: {
  dark: boolean;
  steps: BeatStep[];
  resetKey: string;
  children: ReactNode;
}) {
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState(false);
  const [skip, setSkip] = useState(0);
  const [lock, setLock] = useState(false);
  useEffect(() => {
    setIndex(0);
    setTyped(false);
    setSkip(0);
    setLock(false);
  }, [resetKey]);
  const step = steps[Math.min(index, Math.max(steps.length - 1, 0))];
  const last = index >= steps.length - 1;
  const c = sceneColors(dark);
  const advance = () => {
    if (!typed) {
      setSkip((n) => n + 1);
      setTyped(true);
      setLock(true);
      window.setTimeout(() => setLock(false), 350);
      return;
    }
    if (!last) {
      setIndex((n) => n + 1);
      setTyped(false);
    }
  };
  if (!step) return null;
  return (
    <>
      <button type="button" onClick={advance} style={{ ...scenePanel(dark), textAlign: "left", cursor: "pointer" }}>
        {step.name && !step.narration ? (
          <div style={{ color: c.accent, letterSpacing: "0.06em", textTransform: "uppercase", fontSize: 12, fontWeight: 600 }}>{step.name}</div>
        ) : null}
        <p style={{ margin: 0, fontStyle: step.narration ? "italic" : undefined }}>
          <Typewriter key={`${resetKey}:${index}`} text={step.text} skip={skip} onDone={() => setTyped(true)} />
        </p>
      </button>
      {typed && !last ? (
        <button type="button" onClick={() => { setIndex((n) => n + 1); setTyped(false); }} style={scenePrimary(dark)}>
          Continue
        </button>
      ) : null}
      {typed && last && !lock ? children : null}
    </>
  );
}

function asSteps(lines: ScriptLine[]): BeatStep[] {
  return lines.map((line) => ({ text: line.text, name: line.name, narration: !line.name }));
}

function HomeMap({
  dark,
  state,
  unread,
  update,
  onPhone,
  onMenu,
}: {
  dark: boolean;
  state: StoryState;
  unread: number;
  update: (fn: (current: StoryState) => StoryState) => void;
  onPhone: () => void;
  onMenu: () => void;
}) {
  const loc = locationById("home");
  const layers = loc ? sceneLayers(loc.scene) : undefined;
  const rooms: { id: string; label: string; x: number; y: number }[] = [
    { id: "bedroom", label: "Bedroom", x: 28, y: 30 },
    { id: "bath", label: "Bathroom", x: 72, y: 28 },
    { id: "living", label: "Living room", x: 50, y: 55 },
    { id: "kitchen", label: "Kitchen", x: 26, y: 76 },
    { id: "guest", label: "Guest room", x: 74, y: 74 },
  ];
  return (
    <SceneStage
      dark={dark}
      sharp
      image={layers?.image}
      placeholder={layers?.placeholder}
      hud={<StoryHud state={state} unread={unread} onMenu={onMenu} onPhone={onPhone} />}
      overlay={
        <div style={{ position: "absolute", left: "8%", right: "8%", top: "14%", height: "52%", borderRadius: 18, background: "rgba(244,232,210,0.9)", border: "2px solid #6B4226", pointerEvents: "auto" }}>
          <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" style={{ position: "absolute", inset: 0 }}>
            <path d="M50 8 V92 M8 48 H92" fill="none" stroke="#C4A574" strokeWidth="3" />
          </svg>
          {rooms.map((room) => (
            <button
              key={room.id}
              type="button"
              onClick={() =>
                update((current) =>
                  room.id === "bedroom"
                    ? { ...current, screen: "bedroom", placeId: "home", room: undefined }
                    : { ...current, screen: "room", room: room.id as "bath" | "living" | "kitchen" | "guest", placeId: "home" },
                )
              }
              style={{ position: "absolute", left: `${room.x}%`, top: `${room.y}%`, transform: "translate(-50%, -50%)", borderRadius: 12, border: "2px solid #6B4226", background: "#FFF9F0", color: "#3A2A22", font: "inherit", fontWeight: 700, padding: "4px 8px", cursor: "pointer" }}
            >
              {room.label}
            </button>
          ))}
        </div>
      }
    >
      <button type="button" onClick={() => update(goToMap)} style={scenePrimary(dark)}>
        Back to the street
      </button>
    </SceneStage>
  );
}

const ROOM_LOOK: Record<"bath" | "living" | "kitchen" | "guest", { name: string; from: string; to: string; src: string; line: string; action: string }> = {
  bath: { name: "Bathroom", from: "#D5E6EE", to: "#3E6274", src: "art/backgrounds/bg_bathroom.webp", line: "The mirror is a little fogged. The towel is yours.", action: "Wash up" },
  living: { name: "Living room", from: "#E4D4EA", to: "#6A4A78", src: "art/backgrounds/bg_livingroom.webp", line: "The couch faces a small screen. This is where people sit when they come over.", action: "Watch something" },
  kitchen: { name: "Kitchen", from: "#F3E0C4", to: "#8A5A32", src: "art/backgrounds/bg_kitchen.webp", line: "A pan, a plate, and the window over the sink.", action: "Cook a meal" },
  guest: { name: "Guest bedroom", from: "#E4D4EA", to: "#5C4568", src: "art/backgrounds/bg_guestroom.webp", line: "The extra bed is made. Nobody is using it.", action: "Straighten the quilt" },
};

function RoomView({
  dark,
  state,
  unread,
  update,
  onPhone,
  onMenu,
}: {
  dark: boolean;
  state: StoryState;
  unread: number;
  update: (fn: (current: StoryState) => StoryState) => void;
  onPhone: () => void;
  onMenu: () => void;
}) {
  const room = state.room ?? "living";
  const look = ROOM_LOOK[room];
  const [done, setDone] = useState<string | null>(null);
  const cooked = state.flags[`cooked:${state.month}-${state.day}-${state.slot}`] === true;
  return (
    <SceneStage
      dark={dark}
      image={{ src: asset(look.src), alt: look.name }}
      placeholder={{ name: look.name, from: look.from, to: look.to }}
      hud={<StoryHud state={state} unread={unread} onMenu={onMenu} onPhone={onPhone} />}
    >
      <div style={scenePanel(dark)}>
        <strong>{look.name}</strong>
        <p style={{ margin: 0 }}>{done ?? look.line}</p>
      </div>
      {room === "kitchen" ? (
        <button
          type="button"
          disabled={cooked}
          onClick={() => {
            setDone("You cook a simple plate and eat it at the counter. (Hunger +45, Energy +5, Fun +3, Cooking +1)");
            update(cookMeal);
          }}
          style={sceneChoice(dark)}
        >
          {cooked ? "Already cooked" : look.action}
        </button>
      ) : room === "bath" || room === "living" ? (
        activitiesFor(`home-${room}`).map((def) => {
          const block = activityBlock(state, def);
          return (
            <button
              key={def.id}
              type="button"
              disabled={block !== null}
              onClick={() => {
                const result = doActivity(state, def.id);
                if (!result) return;
                setDone(`${result.text} (${activityEffectText(def)})`);
                update(() => result.state);
              }}
              style={sceneChoice(dark)}
            >
              {def.label}
              {block ? ` · ${block}` : ""}
            </button>
          );
        })
      ) : (
        <button type="button" onClick={() => setDone("You straighten the quilt and leave the room ready.")} style={sceneChoice(dark)}>
          {look.action}
        </button>
      )}
      <button type="button" onClick={() => update((current) => ({ ...current, screen: "home", room: undefined, placeId: "home" }))} style={scenePrimary(dark)}>
        Back to the apartment
      </button>
    </SceneStage>
  );
}

function nameOf(who: string): string {
  if (who === "marlowe") return "Marlowe";
  if (who === "wren") return "Wren";
  if (who === "saoirse") return "Saoirse";
  if (who === "vera") return "Vera";
  if (who === "lucia") return "Lucia";
  return who;
}

function Dialog({
  colors,
  title,
  onClose,
  children,
}: {
  colors: Colors;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 30,
        background: "rgba(20, 10, 5, 0.55)",
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
        padding: 12,
      }}
    >
      <div style={{ ...card(colors), width: "100%", maxWidth: 520, marginBottom: "env(safe-area-inset-bottom)", background: colors.solid }}>
        <h2 style={h2(colors)}>{title}</h2>
        {children}
        <button type="button" onClick={onClose} style={quiet(colors)}>
          Close
        </button>
      </div>
    </div>
  );
}

function nextSlot(slot: TimeSlot): TimeSlot {
  const i = SLOTS.indexOf(slot);
  return SLOTS[(i + 1) % SLOTS.length];
}

function roomLine(slot: TimeSlot): string {
  if (slot === "earlyMorning") return "The apartment is barely light. The schedule is still on the fridge.";
  if (slot === "morning") return "Light comes in under the curtain. The apartment is quiet.";
  if (slot === "noon") return "Noon sits in the room. The street is busy and the apartment is not.";
  if (slot === "afternoon") return "The room is warm. Your bag is by the door if you want the city.";
  if (slot === "evening") return "The window is blue. The street below has started to thin out.";
  return "The lamp is the only light. The bed is the straightforward choice.";
}

const h1 = (colors: Colors): CSSProperties => ({
  margin: 0,
  fontSize: theme.font.heading1.fontSize,
  lineHeight: theme.font.heading1.lineHeight,
  fontWeight: theme.weight.semibold,
  color: colors.text,
});

const h2 = (colors: Colors): CSSProperties => ({
  margin: 0,
  fontSize: theme.font.heading2.fontSize,
  lineHeight: theme.font.heading2.lineHeight,
  fontWeight: theme.weight.semibold,
  color: colors.text,
});

const body = (colors: Colors): CSSProperties => ({
  fontSize: theme.font.body1.fontSize,
  lineHeight: theme.font.body1.lineHeight,
  color: colors.text,
});

const kicker = (colors: Colors): CSSProperties => ({
  fontSize: theme.font.label.fontSize,
  lineHeight: theme.font.label.lineHeight,
  letterSpacing: "0.06em",
  textTransform: "uppercase",
  color: colors.muted,
  fontWeight: theme.weight.medium,
});

const labelStyle = (colors: Colors): CSSProperties => ({
  display: "flex",
  flexDirection: "column",
  gap: 6,
  fontSize: theme.font.subtext.fontSize,
  color: colors.muted,
});

function field(colors: Colors): CSSProperties {
  return {
    width: "100%",
    boxSizing: "border-box",
    minHeight: 48,
    padding: "10px 12px",
    borderRadius: theme.radius.lg,
    border: `1px solid ${colors.border}`,
    background: colors.solid,
    color: colors.text,
    font: "inherit",
    fontSize: 16,
  };
}

function primary(colors: Colors): CSSProperties {
  return {
    minHeight: 48,
    padding: "12px 16px",
    borderRadius: theme.radius.full,
    border: "none",
    background: colors.accent,
    color: colors.accentText,
    font: "inherit",
    fontSize: theme.font.body1.fontSize,
    fontWeight: theme.weight.semibold,
    cursor: "pointer",
  };
}

function quiet(colors: Colors): CSSProperties {
  return {
    ...primary(colors),
    background: colors.quiet,
    color: colors.text,
    border: `1px solid ${colors.border}`,
  };
}

function choice(colors: Colors, on: boolean): CSSProperties {
  return {
    ...quiet(colors),
    textAlign: "left",
    background: on ? colors.quiet : colors.solid,
    border: `1.5px solid ${on ? colors.accent : colors.border}`,
  };
}

function textButton(colors: Colors): CSSProperties {
  return {
    alignSelf: "flex-start",
    background: "none",
    border: "none",
    padding: "8px 0",
    minHeight: 44,
    color: colors.accent,
    font: "inherit",
    fontSize: theme.font.body1.fontSize,
    cursor: "pointer",
    textDecoration: "underline",
  };
}

function card(colors: Colors): CSSProperties {
  return {
    display: "flex",
    flexDirection: "column",
    gap: 10,
    padding: 14,
    borderRadius: theme.radius.xl,
    border: `1px solid ${colors.border}`,
    background: colors.panel,
  };
}

function spot(colors: Colors, box: CSSProperties): CSSProperties {
  return {
    position: "absolute",
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    justifyContent: "flex-end",
    gap: 2,
    padding: 8,
    boxSizing: "border-box",
    borderRadius: theme.radius.lg,
    border: `1px solid ${colors.border}`,
    background: "#6B4226",
    color: "#FFF6EA",
    font: "inherit",
    fontSize: theme.font.subtext.fontSize,
    fontWeight: theme.weight.semibold,
    textAlign: "left",
    cursor: "pointer",
    ...box,
  };
}

function spotHint(colors: Colors): CSSProperties {
  return {
    fontSize: theme.font.label.fontSize,
    fontWeight: theme.weight.medium,
    color: colors.muted,
  };
}
