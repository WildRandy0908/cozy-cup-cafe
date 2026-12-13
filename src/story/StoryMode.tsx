import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { isImageScene, LOCATIONS, locationById, sceneLayers } from "./data/locations";
import { meetingBeats } from "./data/meetings";
import { marloweShiftVoice } from "./data/marlowe";
import { startBond } from "./data/bonds";
import { SHIFT_ORDERS, shiftById } from "./data/shifts";
import { TALKS } from "./data/talks";
import { workEventById } from "./data/work";
import { PhoneShell } from "./Phone";
import {
  advanceMeeting,
  alreadyWorked,
  answerOrder,
  chooseMeeting,
  chooseShiftEvent,
  chooseTalk,
  clockOut,
  eventsNow,
  finishEvent,
  finishScene,
  freshState,
  goToMap,
  isOpen,
  nextOrder,
  openPlace,
  openTheBar,
  peopleVisible,
  readThread,
  shiftNow,
  shiftPay,
  sleep,
  startShift,
  unreadCount,
} from "./logic";
import { CAFE_COUNTER, CITY_DAY, CITY_EVENING, CITY_NIGHT, SceneStage, Typewriter, sceneChoice, sceneColors, sceneHud, scenePanel, scenePill, scenePrimary } from "../game/scene";
import { fill } from "./pronouns";
import { loadStoryFile, writeAutosave, writeSlot, type StorySlotId } from "./save";
import { loadPersisted, systemPrefersDark } from "../game/persist";
import { theme } from "../game/theme";
import { SLOTS, SLOT_LABEL, formatWhen } from "./time";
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
    setState(next);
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
      setState((prev) => (prev ? fn(prev) : prev));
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
  const [phoneApp, setPhoneApp] = useState<"home" | "contacts" | "messages" | "thread" | "rent" | "contact">("home");
  const [threadId, setThreadId] = useState<string | null>(null);
  const [contactId, setContactId] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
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
  };

  const openThread = (id: string) => {
    update((current) => readThread(current, id));
    setThreadId(id);
    setPhoneApp("thread");
  };

  const view =
    state.screen === "map" ? (
      <CityMap colors={colors} dark={dark} state={state} unread={unread} update={update} onMenu={() => setMenu(true)} onPhone={openPhone} />
    ) : state.screen === "bedroom" ? (
      <Bedroom dark={dark} state={state} unread={unread} onSleep={() => update(sleep)} onMap={() => update(goToMap)} onPhone={openPhone} onMenu={() => setMenu(true)} />
    ) : state.screen === "scene" ? (
      <PlaceScene dark={dark} state={state} unread={unread} update={update} onDone={() => update(finishScene)} onPhone={openPhone} onMenu={() => setMenu(true)} />
    ) : state.screen === "shift" ? (
      <ShiftView colors={colors} dark={dark} state={state} update={update} onMenu={() => setMenu(true)} />
    ) : state.screen === "meeting" ? (
      <MeetingView dark={dark} state={state} unread={unread} update={update} onPhone={openPhone} onMenu={() => setMenu(true)} />
    ) : (
      <Ending dark={dark} state={state} onExit={onExit} />
    );

  return (
    <>
      {view}
      {note && state.screen === "map" ? (
        <p role="status" style={{ position: "fixed", left: 16, right: 16, bottom: 16, zIndex: 20, margin: 0 }}>
          {note}
        </p>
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
  onPhone,
  onMenu,
}: {
  dark: boolean;
  state: StoryState;
  unread: number;
  onSleep: () => void;
  onMap: () => void;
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
      <Script dark={dark} lines={lines.map((text) => ({ text }))} />
      <button type="button" onClick={onSleep} style={scenePrimary(dark)}>
        {sleepLabel}
      </button>
      <button type="button" onClick={onMap} style={sceneChoice(dark)}>
        Go out
      </button>
      <button type="button" onClick={onPhone} style={sceneChoice(dark)}>
        Phone{unread ? ` · ${unread} new` : ""}
      </button>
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
}: {
  colors: Colors;
  dark: boolean;
  state: StoryState;
  unread: number;
  update: (fn: (current: StoryState) => StoryState) => void;
  onMenu: () => void;
  onPhone: () => void;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const loc = locationById(selected ?? undefined);
  const open = loc ? isOpen(loc.id, state.month, state.day, state.slot) : false;
  const shift = shiftNow(state);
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
            aria-hidden="true"
            style={{
              position: "absolute",
              left: "4%",
              right: "4%",
              top: "16%",
              height: "46%",
              borderRadius: 18,
              background: "rgba(20, 10, 5, 0.42)",
            }}
          />
          {LOCATIONS.map((place) => {
            const known = state.unlocked.includes(place.id);
            const placeOpen = isOpen(place.id, state.month, state.day, state.slot);
            const on = selected === place.id;
            return (
              <button
                key={place.id}
                type="button"
                aria-pressed={on}
                aria-label={`${place.name}. ${known ? "Known." : "Not visited yet."} ${placeOpen ? "Open." : "Closed."}`}
                onClick={() => setSelected(place.id)}
                style={{
                  position: "absolute",
                  left: `${place.x}%`,
                  top: `${18 + place.y * 0.4}%`,
                  transform: "translate(-50%, -50%)",
                  pointerEvents: "auto",
                  minHeight: 36,
                  padding: "4px 8px",
                  borderRadius: 999,
                  border: `2px solid ${on ? "#E0A868" : "rgba(255,246,234,0.85)"}`,
                  background: known ? "rgba(42, 26, 16, 0.88)" : "rgba(20, 10, 5, 0.55)",
                  color: "#FFF6EA",
                  font: "inherit",
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: "pointer",
                  textShadow: "0 1px 2px rgba(0,0,0,0.6)",
                }}
              >
                {known ? "●" : "○"} {place.pin}
              </button>
            );
          })}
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
            <button type="button" onClick={() => update((s) => openPlace(s, "home"))} style={scenePrimary(dark)}>
              Go home
            </button>
          ) : null}
          {shiftReady && shift ? (
            <button type="button" onClick={() => update(startShift)} style={scenePrimary(dark)}>
              {shift.slot === "earlyMorning" ? "Work the opening shift" : "Work the evening shift"}
            </button>
          ) : null}
          {loc.id !== "home" ? (
            <button type="button" disabled={!open} onClick={() => update((s) => openPlace(s, loc.id))} style={sceneChoice(dark)}>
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
  const layers = sceneLayers(loc.scene);
  return (
    <SceneStage
      dark={dark}
      image={layers.image}
      placeholder={layers.placeholder}
      speaker={people[0] ? { who: people[0].id, expr: people[0].expr } : undefined}
      hud={<StoryHud state={state} unread={unread} onMenu={onMenu} onPhone={onPhone} />}
    >
      <Script dark={dark} lines={lines} />
      {talker && !talkPick
        ? TALKS[talker.id]?.map((choice) => (
            <button key={choice.id} type="button" onClick={() => update((current) => chooseTalk(current, talker.id, choice.id))} style={sceneChoice(dark)}>
              {choice.label}
            </button>
          ))
        : null}
      {talkPick ? <div style={scenePanel(dark)}>{talkPick.reply}</div> : null}
      {!talker || talkPick ? (
        <button type="button" onClick={onDone} style={scenePrimary(dark)}>
          {loc.costsTime ? "Head back" : "Done"}
        </button>
      ) : null}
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
      const voice = marloweShiftVoice(state.bonds.marlowe ?? startBond());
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
        <Script dark={dark} lines={lines} />
        <button type="button" onClick={() => update(openTheBar)} style={scenePrimary(dark)}>
          Open the bar
        </button>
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
        <div style={scenePanel(dark)}>{event?.text ?? "The shift moves on."}</div>
        {picked ? (
          <>
            <div style={scenePanel(dark)}>{picked.reply}</div>
            <button type="button" onClick={() => update(finishEvent)} style={scenePrimary(dark)}>
              Back to the bar
            </button>
          </>
        ) : (
          event?.choices.map((choice) => (
            <button key={choice.id} type="button" onClick={() => update((current) => chooseShiftEvent(current, choice.id))} style={sceneChoice(dark)}>
              {choice.label}
            </button>
          ))
        )}
      </SceneStage>
    );
  }
  if (progress.stage === "summary") {
    const pay = shiftPay(progress.correct) + (progress.eventPay ?? 0);
    const lines: ScriptLine[] = [
      { text: `You got ${progress.correct} of 3 orders right. Pay for the shift is $${pay}.` },
    ];
    if (shift.coworkerId === "marlowe") {
      const voice = marloweShiftVoice(state.bonds.marlowe ?? startBond());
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
        <Script dark={dark} lines={lines} />
        <button type="button" onClick={() => update(clockOut)} style={scenePrimary(dark)}>
          Clock out
        </button>
      </SceneStage>
    );
  }
  const order = SHIFT_ORDERS[progress.index];
  if (!order) return null;
  return (
    <SceneStage dark={dark} image={CAFE_COUNTER} hud={<StoryHud state={state} unread={0} onMenu={onMenu} />}>
      <div style={scenePanel(dark)}>
        <div style={{ letterSpacing: "0.06em", textTransform: "uppercase", fontSize: 12, opacity: 0.8 }}>
          Order {progress.index + 1} of 3
        </div>
        <p style={{ margin: 0 }}>{order.prompt}</p>
      </div>
      {progress.showingResult ? (
        <>
          <div style={scenePanel(dark)}>
            {progress.lastRight ? "You slide it over. They nod." : "That's not what they asked for. You remake it, and the line waits."}
          </div>
          <button type="button" onClick={() => update(nextOrder)} style={scenePrimary(dark)}>
            {progress.index + 1 >= 3 ? "Finish the orders" : "Next order"}
          </button>
        </>
      ) : (
        order.options.map((option) => (
          <button key={option} type="button" onClick={() => update((s) => answerOrder(s, option))} style={sceneChoice(dark)}>
            {option}
          </button>
        ))
      )}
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
  const name = meeting.who === "wren" ? "Wren" : "Saoirse";
  const c = sceneColors(dark);
  return (
    <SceneStage
      dark={dark}
      image={layers?.image}
      placeholder={layers?.placeholder}
      speaker={{ who: meeting.who, expr: beat.expr ?? "neutral" }}
      hud={<StoryHud state={state} unread={unread} onMenu={onMenu} onPhone={onPhone} />}
    >
      <div style={scenePanel(dark)}>{beat.scene}</div>
      <div style={scenePanel(dark)}>
        <div style={{ color: c.accent, letterSpacing: "0.06em", textTransform: "uppercase", fontSize: 12, fontWeight: 600 }}>{name}</div>
        <p style={{ margin: 0 }}>{beat.line}</p>
      </div>
      {meeting.reply ? (
        <>
          <div style={scenePanel(dark)}>{meeting.reply}</div>
          <button type="button" onClick={() => update(advanceMeeting)} style={scenePrimary(dark)}>
            {meeting.beat + 1 >= beats.length ? "That's enough for now" : "Continue"}
          </button>
        </>
      ) : (
        beat.choices.map((choice) => (
          <button key={choice.id} type="button" onClick={() => update((current) => chooseMeeting(current, choice.id))} style={sceneChoice(dark)}>
            {choice.label}
          </button>
        ))
      )}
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

type ScriptLine = { text: string; who?: "marlowe" | "wren" | "saoirse"; expr?: "neutral" | "happy" | "awkward"; name?: string };

function Script({ dark, lines }: { dark: boolean; lines: ScriptLine[] }) {
  const [done, setDone] = useState(0);
  const [skip, setSkip] = useState(0);
  const c = sceneColors(dark);
  return (
    <>
      {lines.slice(0, done + 1).map((line, index) => (
        <div key={`${line.text}-${index}`} style={scenePanel(dark)}>
          {line.name ? (
            <div style={{ color: c.accent, letterSpacing: "0.06em", textTransform: "uppercase", fontSize: 12, fontWeight: 600 }}>{line.name}</div>
          ) : null}
          <p style={{ margin: 0 }}>
            {index < done ? (
              line.text
            ) : (
              <Typewriter
                text={line.text}
                skip={skip}
                onDone={() => {
                  if (index === done) setDone((n) => n + 1);
                }}
              />
            )}
          </p>
        </div>
      ))}
      {done < lines.length ? (
        <button type="button" onClick={() => setSkip((n) => n + 1)} style={sceneChoice(dark)}>
          Continue
        </button>
      ) : null}
    </>
  );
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
