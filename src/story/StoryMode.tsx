import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { LOCATIONS, locationById } from "./data/locations";
import { PEOPLE } from "./data/people";
import { SHIFT_ORDERS, SHIFTS } from "./data/shifts";
import {
  alreadyWorked,
  answerOrder,
  clockOut,
  dropInsNow,
  eventsNow,
  finishScene,
  freshState,
  goToMap,
  isOpen,
  nextOrder,
  openPlace,
  openTheBar,
  peopleVisible,
  shiftNow,
  shiftPay,
  sleep,
  startShift,
} from "./logic";
import { fill } from "./pronouns";
import { loadStoryFile, writeAutosave, writeSlot, type StorySlotId } from "./save";
import { loadPersisted, systemPrefersDark } from "../game/persist";
import { theme } from "../game/theme";
import { SLOT_LABEL, formatWhen } from "./time";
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

function useColors(): Colors {
  const saved = loadPersisted();
  const dark = saved ? !!saved.darkMode : systemPrefersDark();
  return palette(dark);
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
    return shell(
      <PlayScreen
        colors={colors}
        state={state}
        update={update}
        onExit={onExit}
        onSaved={() => setFileTick((n) => n + 1)}
      />,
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
  state,
  update,
  onExit,
  onSaved,
}: {
  colors: Colors;
  state: StoryState;
  update: (fn: (current: StoryState) => StoryState) => void;
  onExit: () => void;
  onSaved: () => void;
}) {
  const [menu, setMenu] = useState(false);
  const [phone, setPhone] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const events = eventsNow(state);

  const saveTo = (id: StorySlotId) => {
    writeSlot(id, state);
    onSaved();
    setNote(id === "slot1" ? "Saved to slot 1." : "Saved to slot 2.");
    setMenu(false);
  };

  return (
    <>
      <Hud colors={colors} state={state} onMenu={() => setMenu(true)} />
      {events.map((event) => (
        <div key={event.id} style={card(colors)}>
          <div style={kicker(colors)}>{event.title}</div>
          <p style={{ ...body(colors), margin: 0 }}>{fill(event.text, state.player)}</p>
        </div>
      ))}
      {note ? (
        <p role="status" style={{ ...body(colors), margin: 0 }}>
          {note}
        </p>
      ) : null}
      {state.screen === "bedroom" ? (
        <Bedroom colors={colors} state={state} onSleep={() => update(sleep)} onMap={() => update(goToMap)} onPhone={() => setPhone(true)} />
      ) : null}
      {state.screen === "map" ? <CityMap colors={colors} state={state} update={update} /> : null}
      {state.screen === "scene" ? <PlaceScene colors={colors} state={state} onDone={() => update(finishScene)} /> : null}
      {state.screen === "shift" ? <ShiftScreen colors={colors} state={state} update={update} /> : null}
      {state.screen === "ending" ? <Ending colors={colors} state={state} onExit={onExit} /> : null}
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
      {phone ? (
        <Dialog colors={colors} title="Phone" onClose={() => setPhone(false)}>
          <p style={{ ...body(colors), margin: 0 }}>Coming soon. Texting is not in this version. The people you know are kept for later.</p>
          <ul style={{ margin: 0, paddingLeft: 18, display: "flex", flexDirection: "column", gap: 8 }}>
            {state.met.map((id) => {
              const person = PEOPLE[id as keyof typeof PEOPLE];
              if (!person) return null;
              return (
                <li key={id}>
                  <span style={{ fontWeight: theme.weight.semibold }}>{person.name}</span>
                  <span style={{ display: "block", color: colors.muted }}>{person.phone}</span>
                </li>
              );
            })}
          </ul>
        </Dialog>
      ) : null}
    </>
  );
}

function Hud({ colors, state, onMenu }: { colors: Colors; state: StoryState; onMenu: () => void }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
      <div>
        <div style={{ fontWeight: theme.weight.semibold }}>{formatWhen(state.month, state.day, state.slot)}</div>
        <div style={{ color: colors.muted }}>${state.money}</div>
      </div>
      {state.screen === "ending" ? null : (
        <button type="button" onClick={onMenu} style={quiet(colors)}>
          Menu
        </button>
      )}
    </div>
  );
}

function Bedroom({
  colors,
  state,
  onSleep,
  onMap,
  onPhone,
}: {
  colors: Colors;
  state: StoryState;
  onSleep: () => void;
  onMap: () => void;
  onPhone: () => void;
}) {
  const slot = state.slot;
  const sky = skyFor(slot);
  const sleepLabel = slot === "night" ? "Sleep until morning" : `Rest until ${SLOT_LABEL[nextSlot(slot)].toLowerCase()}`;
  return (
    <>
      <div
        style={{
          position: "relative",
          height: 280,
          borderRadius: theme.radius.xl,
          overflow: "hidden",
          border: `1px solid ${colors.border}`,
          background: slot === "night" ? "#2A241C" : "#F3E6D4",
        }}
      >
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            left: "14%",
            top: 28,
            width: "46%",
            height: 110,
            borderRadius: 8,
            background: sky,
            boxShadow: "inset 0 0 0 8px #6B4226",
          }}
        />
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            left: "18%",
            top: 48,
            width: 36,
            height: 36,
            borderRadius: "50%",
            background: slot === "night" ? "#F6E7CF" : slot === "evening" ? "#F3C98A" : "#FFF6D8",
            opacity: 0.9,
          }}
        />
        <button type="button" onClick={onMap} style={spot(colors, { left: "68%", top: 36, width: "24%", height: 150 })}>
          Door
          <span style={{ ...spotHint(colors), color: "#F6E7CF" }}>Go out</span>
        </button>
        <button type="button" onClick={onSleep} style={spot(colors, { left: "8%", top: 168, width: "58%", height: 92, background: "#8C4A3A", color: "#FFF6EA" })}>
          Bed
          <span style={{ ...spotHint(colors), color: "#F6E7CF" }}>{sleepLabel}</span>
        </button>
        <button type="button" onClick={onPhone} style={spot(colors, { left: "70%", top: 200, width: "22%", height: 60, background: "#2E2823", color: "#F6E7CF" })}>
          Phone
          <span style={{ ...spotHint(colors), color: "#E7D3B0" }}>Coming soon</span>
        </button>
      </div>
      <p style={{ ...body(colors), margin: 0 }}>{fill(roomLine(slot), state.player)}</p>
    </>
  );
}

function CityMap({
  colors,
  state,
  update,
}: {
  colors: Colors;
  state: StoryState;
  update: (fn: (current: StoryState) => StoryState) => void;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const loc = locationById(selected ?? undefined);
  const open = loc ? isOpen(loc.id, state.month, state.day, state.slot) : false;
  const shift = shiftNow(state);
  const shiftReady = !!shift && shift.locationId === "cafe" && loc?.id === "cafe" && open && !alreadyWorked(state, shift.id);
  return (
    <>
      <h2 style={h2(colors)}>City</h2>
      <p style={{ ...body(colors), margin: 0 }}>
        Places you have not been to yet are still on the map. The first visit marks them. Most of the city is closed at night.
      </p>
      <div
        style={{
          position: "relative",
          height: 300,
          borderRadius: theme.radius.xl,
          overflow: "hidden",
          border: `1px solid ${colors.border}`,
          background: colors.map,
        }}
      >
        <div aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: "18%", background: colors.water }} />
        <div aria-hidden="true" style={{ position: "absolute", left: "28%", top: 0, width: "44%", height: "26%", background: colors.grass, borderRadius: "0 0 40px 40px" }} />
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
                top: `${place.y}%`,
                transform: "translate(-50%, -50%)",
                minHeight: 44,
                padding: "6px 10px",
                borderRadius: theme.radius.full,
                border: `2px solid ${on ? colors.accent : colors.border}`,
                background: known ? colors.solid : "transparent",
                color: colors.text,
                font: "inherit",
                fontSize: theme.font.subtext.fontSize,
                fontWeight: theme.weight.semibold,
                cursor: "pointer",
              }}
            >
              {known ? "●" : "○"} {place.pin}
            </button>
          );
        })}
      </div>
      {loc ? (
        <div style={card(colors)}>
          <div style={kicker(colors)}>{state.unlocked.includes(loc.id) ? "Known" : "Not visited yet"}</div>
          <h3 style={{ ...h2(colors), fontSize: theme.font.heading3.fontSize }}>{loc.name}</h3>
          <p style={{ ...body(colors), margin: 0 }}>{loc.hoursNote}</p>
          <p style={{ ...body(colors), margin: 0 }}>{open ? "Open right now." : "Closed right now."}</p>
          {loc.id === "home" ? (
            <button type="button" onClick={() => update((s) => openPlace(s, "home"))} style={primary(colors)}>
              Go home
            </button>
          ) : null}
          {loc.id === "cafe" && shiftReady && shift ? (
            <button type="button" onClick={() => update(startShift)} style={primary(colors)}>
              Work the {shift.slot} shift
            </button>
          ) : null}
          {loc.id !== "home" ? (
            <button
              type="button"
              disabled={!open}
              onClick={() => update((s) => openPlace(s, loc.id))}
              style={open ? quiet(colors) : choice(colors, false)}
            >
              {open ? `Stop in · uses this ${SLOT_LABEL[state.slot].toLowerCase()}` : "Closed"}
            </button>
          ) : null}
          {shiftReady && loc.id === "cafe" ? (
            <p style={{ ...body(colors), margin: 0, color: colors.muted }}>
              Stopping in spends the {SLOT_LABEL[state.slot].toLowerCase()}. Working the shift does that when you clock out.
            </p>
          ) : null}
        </div>
      ) : (
        <p style={{ ...body(colors), margin: 0 }}>Tap a place.</p>
      )}
    </>
  );
}

function PlaceScene({ colors, state, onDone }: { colors: Colors; state: StoryState; onDone: () => void }) {
  const loc = locationById(state.placeId);
  if (!loc) return null;
  const shift = loc.id === "cafe" ? shiftNow(state) : undefined;
  const people = peopleVisible(state, loc.id);
  return (
    <>
      <h2 style={h2(colors)}>{loc.name}</h2>
      <p style={{ ...body(colors), margin: 0 }}>{fill(loc.blurb, state.player)}</p>
      {loc.id === "cafe" ? (
        <p style={{ ...body(colors), margin: 0 }}>{fill("You stay on the customer side and order a {drink}.", state.player)}</p>
      ) : null}
      {shift && !shift.coworkerLine && shift.coverNote ? <Note colors={colors} text={shift.coverNote} /> : null}
      {people.map((person) => (
        <Quote key={person.id} colors={colors} name={person.name} text={person.line} />
      ))}
      <button type="button" onClick={onDone} style={primary(colors)}>
        {loc.costsTime ? "Head back" : "Done"}
      </button>
    </>
  );
}

function ShiftScreen({
  colors,
  state,
  update,
}: {
  colors: Colors;
  state: StoryState;
  update: (fn: (current: StoryState) => StoryState) => void;
}) {
  const progress = state.shift;
  const shift = SHIFTS.find((item) => item.id === progress?.id);
  if (!progress || !shift) return null;
  const customers = dropInsNow("cafe", state).filter((d) => d.role === "customer");
  if (progress.stage === "intro") {
    return (
      <>
        <div style={kicker(colors)}>Cozy Cup · {shift.slot} shift</div>
        <h2 style={h2(colors)}>You on the bar{shift.coworkerId ? ", Marlowe on the bake" : ""}</h2>
        <p style={{ ...body(colors), margin: 0 }}>{fill(shift.intro, state.player)}</p>
        {shift.coworkerLine ? <Quote colors={colors} name="Marlowe" text={fill(shift.coworkerLine, state.player)} /> : null}
        {shift.coverNote ? <Note colors={colors} text={shift.coverNote} /> : null}
        {customers.map((drop) => (
          <Quote key={drop.id} colors={colors} name={drop.who === "wren" ? "Wren" : "Saoirse"} text={fill(drop.line, state.player)} />
        ))}
        <button type="button" onClick={() => update(openTheBar)} style={primary(colors)}>
          Open the bar
        </button>
      </>
    );
  }
  if (progress.stage === "summary") {
    const pay = shiftPay(progress.correct);
    return (
      <>
        <h2 style={h2(colors)}>Clocking out</h2>
        <p style={{ ...body(colors), margin: 0 }}>
          You got {progress.correct} of {SHIFT_ORDERS.length} orders right. Pay for the shift is ${pay}.
        </p>
        <p style={{ ...body(colors), margin: 0 }}>
          {shift.coworkerId
            ? "Marlowe hangs her apron up when you do. The ovens are off."
            : "You lock the bar yourself. The kitchen was already dark."}
        </p>
        <button type="button" onClick={() => update(clockOut)} style={primary(colors)}>
          Clock out
        </button>
      </>
    );
  }
  const order = SHIFT_ORDERS[progress.index];
  if (!order) return null;
  return (
    <>
      <div style={kicker(colors)}>
        Order {progress.index + 1} of {SHIFT_ORDERS.length}
      </div>
      <p style={{ ...body(colors), margin: 0 }}>{order.prompt}</p>
      {progress.showingResult ? (
        <>
          <p style={{ ...body(colors), margin: 0 }}>
            {progress.lastRight ? "You slide it over. They nod." : "That is not what they asked for. You remake it, and the line waits."}
          </p>
          <button type="button" onClick={() => update(nextOrder)} style={primary(colors)}>
            {progress.index + 1 >= SHIFT_ORDERS.length ? "Finish the orders" : "Next order"}
          </button>
        </>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {order.options.map((option) => (
            <button key={option} type="button" onClick={() => update((s) => answerOrder(s, option))} style={choice(colors, true)}>
              {option}
            </button>
          ))}
        </div>
      )}
    </>
  );
}

function Ending({ colors, state, onExit }: { colors: Colors; state: StoryState; onExit: () => void }) {
  return (
    <>
      <h2 style={h2(colors)}>December 31, night</h2>
      <p style={{ ...body(colors), margin: 0 }}>
        {fill(
          "The season closes here. The café is dark. Marlowe locked the kitchen on her way out. {Subject} {is} off the schedule until a later version of this story picks the year up again.",
          state.player,
        )}
      </p>
      <p style={{ ...body(colors), margin: 0 }}>What you did with the days is still in this save.</p>
      <button type="button" onClick={onExit} style={primary(colors)}>
        Back to the title
      </button>
    </>
  );
}

function Quote({ colors, name, text }: { colors: Colors; name: string; text: string }) {
  return (
    <div style={card(colors)}>
      <div style={kicker(colors)}>{name}</div>
      <p style={{ ...body(colors), margin: 0 }}>{text}</p>
    </div>
  );
}

function Note({ colors, text }: { colors: Colors; text: string }) {
  return (
    <div style={card(colors)}>
      <div style={kicker(colors)}>Note from Marlowe</div>
      <p style={{ ...body(colors), margin: 0 }}>{text}</p>
    </div>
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
      <div
        style={{
          ...card(colors),
          width: "100%",
          maxWidth: 520,
          marginBottom: "env(safe-area-inset-bottom)",
          background: colors.solid,
        }}
      >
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
  if (slot === "morning") return "afternoon";
  if (slot === "afternoon") return "evening";
  if (slot === "evening") return "night";
  return "morning";
}

function skyFor(slot: TimeSlot): string {
  if (slot === "morning") return "linear-gradient(#F3C98A, #9EC4D6)";
  if (slot === "afternoon") return "linear-gradient(#8ECAE6, #D7E7C8)";
  if (slot === "evening") return "linear-gradient(#E39A6A, #3E4C7A)";
  return "linear-gradient(#1B2438, #3A2A44)";
}

function roomLine(slot: TimeSlot): string {
  if (slot === "morning") return "Light comes in under the curtain. The apartment is quiet, and the fridge schedule is still where you left it.";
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
