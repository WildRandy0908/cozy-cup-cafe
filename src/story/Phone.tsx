import { useEffect, useState, type CSSProperties } from "react";
import { asset } from "../game/asset";
import { Typewriter, closeArt, sceneChoice, sceneColors, scenePrimary } from "../game/scene";
import { theme } from "../game/theme";
import { POINTS_PER_LEVEL, bondLabel, startBond } from "./data/bonds";
import { PEOPLE } from "./data/people";
import { RENT } from "./data/rent";
import { bondReady, bookPlan, calledToday, giveGiftDaily, listMail, payRent, readPerson, rentStatus, replyToThread, shiftNow, startText, textedToday, toggleFavorite, unreadCount, weekNumber } from "./logic";
import { chatScript, hangoutScript } from "./data/calls";
import { itemCategory, itemName } from "./data/items";
import { locationById } from "./data/locations";
import { newsOn, newsUpTo } from "./data/news";
import { scheduleForWeek } from "./data/shifts";
import { SMALL_TALK, topicsFor } from "./data/topics";
import { withTone } from "./marks";
import { fill } from "./pronouns";
import { MONTH_DAYS, MONTH_LABEL, SLOTS, SLOT_LABEL, WEEKDAYS, addDay, dayIndex, formatWhen, weekdayOf } from "./time";
import type { TimeSlot } from "./types";

const CLOCK: Record<string, string> = {
  earlyMorning: "6:40",
  morning: "9:15",
  noon: "12:05",
  afternoon: "3:20",
  evening: "7:10",
  night: "10:45",
};
import type { StoryState } from "./types";

type PhoneApp = "home" | "contacts" | "messages" | "thread" | "rent" | "contact" | "inventory" | "news" | "calendar";

export function PhoneShell({
  dark,
  state,
  app,
  threadId,
  contactId,
  onApp,
  onThread,
  onContact,
  onChange,
  onClose,
  onStartCall,
}: {
  dark: boolean;
  state: StoryState;
  app: PhoneApp;
  threadId: string | null;
  contactId: string | null;
  onApp: (app: PhoneApp) => void;
  onThread: (id: string) => void;
  onContact: (id: string) => void;
  onChange: (next: StoryState) => void;
  onClose: () => void;
  onStartCall: (who: string, kind: "chat" | "hangout") => void;
}) {
  const [photo, setPhoto] = useState<string | null>(null);
  const c = sceneColors(dark);
  const accent = c.accent;
  const page = dark ? "#1A120E" : "#F6F1EA";
  const ink = dark ? "#F6EBD9" : "#3A2A22";
  const muted = dark ? "#D8C3AA" : "#6B5648";
  const card: CSSProperties = {
    background: dark ? "#2A1C16" : "#FFF9F2",
    border: `1px solid ${dark ? "rgba(224,168,104,0.3)" : "rgba(168,101,58,0.22)"}`,
    borderRadius: 16,
    padding: "12px 14px",
    textAlign: "left",
    color: ink,
    font: "inherit",
    width: "100%",
    cursor: "pointer",
  };
  const unread = unreadCount(state);
  const apps: { id: PhoneApp; label: string; glyph: string; badge?: number; color: string }[] = [
    { id: "messages", label: "Messages", glyph: "mail", badge: unread, color: "#34C759" },
    { id: "contacts", label: "Contacts", glyph: "person", badge: 0, color: "#8E8E93" },
    { id: "rent", label: "Rent", glyph: "rent", badge: 0, color: "#34C759" },
    { id: "inventory", label: "Inventory", glyph: "bag", badge: 0, color: "#8E8E93" },
    { id: "news", label: "News", glyph: "news", badge: 0, color: "#0A84FF" },
    { id: "calendar", label: "Calendar", glyph: "calendar", badge: 0, color: "#FF3B30" },
  ];
  const dock = apps.slice(0, 4);
  return (
    <div
      role="dialog"
      aria-label="Phone"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 40,
        background: "rgba(12, 8, 6, 0.55)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          width: "min(390px, calc(100vw - 32px))",
          height: "min(740px, calc(100dvh - 32px))",
          maxHeight: "calc(100dvh - 32px)",
          flex: "0 0 auto",
          background: "#1C1C1E",
          borderRadius: 36,
          padding: 10,
          boxShadow: "0 24px 60px rgba(0,0,0,0.45)",
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            height: "100%",
            borderRadius: 28,
            background: app === "contact" ? "linear-gradient(180deg, #7A6BB5 0%, #3A2A55 42%, #1A1428 100%)" : page,
            color: app === "contact" ? "#FFFFFF" : ink,
            fontFamily: theme.font.family,
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            minHeight: 0,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 16px 4px", fontSize: 13 }}>
            <strong>{CLOCK[state.slot] ?? SLOT_LABEL[state.slot]}</strong>
            <span style={{ color: muted }}>{formatWhen(state.month, state.day, state.slot)}</span>
            <span>${state.money}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", padding: "0 12px" }}>
            <button type="button" onClick={onClose} style={{ ...textLink(accent), minHeight: 32 }}>
              Close
            </button>
          </div>
          <div style={{ flex: "1 1 auto", minHeight: 0, overflowY: "auto", padding: app === "contact" ? "0 0 12px" : "0 14px 12px", background: app === "home" ? (dark ? "radial-gradient(circle at 20% 8%, rgba(255,255,255,0.18), transparent 42%), linear-gradient(165deg, #1A3A4A, #3A261C 72%)" : "radial-gradient(circle at 18% 10%, rgba(255,255,255,0.75), transparent 36%), linear-gradient(165deg, #8ECAE6, #F4E4C4 50%, #E39B78)") : undefined }}>
      {app !== "home" && app !== "contact" ? (
        <button
          type="button"
          onClick={() => onApp(app === "thread" ? "messages" : "home")}
          style={{ ...textLink(accent), alignSelf: "flex-start" }}
        >
          ‹ {app === "thread" ? "Messages" : "Home"}
        </button>
      ) : null}
      {app === "home" ? (
        <div style={{ display: "flex", flexDirection: "column", minHeight: "100%" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginTop: 12 }}>
            {apps.map((item) => (
              <button key={item.id} type="button" onClick={() => onApp(item.id)} style={iconButton}>
                <span style={{ ...iconFace, background: item.color, color: "#fff" }}>
                  <AppGlyph name={item.glyph} />
                  {item.badge ? <span style={badgeStyle}>{item.badge}</span> : null}
                </span>
                <span style={iconLabel}>{item.label}</span>
              </button>
            ))}
            <div style={iconButton} aria-hidden="true">
              <span style={{ ...iconFace, background: "transparent", border: "1.5px dashed rgba(255,255,255,0.25)" }} />
              <span style={iconLabel}> </span>
            </div>
          </div>
          <div style={{ marginTop: "auto", display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, background: dark ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.7)", borderRadius: 24, padding: 10 }}>
            {dock.map((item) => (
              <button key={`dock-${item.id}`} type="button" onClick={() => onApp(item.id)} style={iconButton}>
                <span style={{ ...iconFace, background: item.color, color: "#fff" }}>
                  <AppGlyph name={item.glyph} />
                  {item.badge ? <span style={badgeStyle}>{item.badge}</span> : null}
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : null}
      {app === "contacts" ? <Contacts state={state} muted={muted} accent={accent} card={card} onContact={onContact} /> : null}
      {app === "contact" && contactId ? (
        <ContactDetail
          state={state}
          contactId={contactId}
          onThread={onThread}
          onBack={() => onApp("contacts")}
          onPhoto={() => setPhoto(contactId)}
          onStartCall={onStartCall}
          onChange={onChange}
        />
      ) : null}
      {app === "messages" ? (
        <Messages state={state} muted={muted} accent={accent} card={card} onThread={onThread} />
      ) : null}
      {app === "rent" ? <RentApp dark={dark} state={state} muted={muted} card={card} onChange={onChange} /> : null}
      {app === "inventory" ? <InventoryApp state={state} muted={muted} /> : null}
      {app === "news" ? <NewsApp state={state} muted={muted} card={card} /> : null}
      {app === "calendar" ? <CalendarApp dark={dark} state={state} muted={muted} card={card} /> : null}
      {app === "thread" && threadId ? (
        <ThreadView dark={dark} state={state} threadId={threadId} onChange={onChange} />
      ) : null}
      <span style={{ display: "none" }}>{c.text}</span>
          </div>
        </div>
      </div>
      {photo ? <PortraitViewer id={photo} onClose={() => setPhoto(null)} /> : null}
    </div>
  );
}

const iconButton: CSSProperties = {
  background: "none",
  border: "none",
  padding: 0,
  color: "inherit",
  font: "inherit",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: 4,
  cursor: "pointer",
};
const iconFace: CSSProperties = {
  width: 58,
  height: 58,
  borderRadius: 14,
  display: "grid",
  placeItems: "center",
  fontSize: 26,
  position: "relative",
};
const iconLabel: CSSProperties = { fontSize: 11, textAlign: "center" };
const badgeStyle: CSSProperties = {
  position: "absolute",
  top: -4,
  right: -4,
  minWidth: 18,
  height: 18,
  borderRadius: 9,
  background: "#FF3B30",
  color: "#fff",
  fontSize: 11,
  lineHeight: "18px",
  padding: "0 4px",
};

function Contacts({
  state,
  muted,
  accent,
  card,
  onContact,
}: {
  state: StoryState;
  muted: string;
  accent: string;
  card: CSSProperties;
  onContact: (id: string) => void;
}) {
  if (state.met.length === 0) {
    return <p style={{ color: muted }}>You haven't met anyone yet. People show up here after you do.</p>;
  }
  const favorites = new Set(state.favorites);
  const people = [...state.met].sort((a, b) => {
    const af = favorites.has(a) ? 0 : 1;
    const bf = favorites.has(b) ? 0 : 1;
    if (af !== bf) return af - bf;
    return (PEOPLE[a as keyof typeof PEOPLE]?.name ?? a).localeCompare(PEOPLE[b as keyof typeof PEOPLE]?.name ?? b);
  });
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
      {people.map((id) => {
        const person = PEOPLE[id as keyof typeof PEOPLE];
        if (!person) return null;
        const bond = state.bonds[id] ?? startBond();
        return (
          <button key={id} type="button" onClick={() => onContact(id)} style={card}>
            <span style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <Face id={id} />
              <span>
                <strong>{person.name}</strong>
                <span style={{ display: "block", color: accent, marginTop: 2 }}>{bondLabel(id, bond, state.flags)}</span>
                <span style={{ display: "block", color: muted }}>Level {bond.level}</span>
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

function ContactDetail({
  state,
  contactId,
  onThread,
  onBack,
  onPhoto,
  onStartCall,
  onChange,
}: {
  state: StoryState;
  contactId: string;
  onThread: (id: string) => void;
  onBack: () => void;
  onPhoto: () => void;
  onStartCall: (who: string, kind: "chat" | "hangout") => void;
  onChange: (next: StoryState) => void;
}) {
  const person = PEOPLE[contactId as keyof typeof PEOPLE];
  const [busy, setBusy] = useState<string | null>(null);
  const [calling, setCalling] = useState(false);
  if (!person) return null;
  const bond = state.bonds[contactId] ?? startBond();
  const tryCall = (kind: "chat" | "hangout") => {
    if (calledToday(state, contactId)) {
      setBusy("You already called today.");
      return;
    }
    const script = kind === "chat" ? chatScript(contactId) : hangoutScript(contactId);
    if (!script || !bondReady(state, contactId, kind === "chat" ? "chat" : "invite")) {
      setBusy(script?.decline ?? "They can't come over.");
      return;
    }
    onStartCall(contactId, kind);
  };
  const glass: CSSProperties = {
    background: "rgba(255,255,255,0.14)",
    border: "1px solid rgba(255,255,255,0.18)",
    borderRadius: 16,
    color: "#fff",
  };
  const actions: { id: string; label: string; live?: boolean }[] = [
    { id: "message", label: "message", live: true },
    { id: "call", label: "call" },
    { id: "video", label: "video" },
    { id: "mail", label: "mail" },
  ];
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, padding: "8px 16px 20px", color: "#fff" }}>
      <button
        type="button"
        onClick={onBack}
        aria-label="Back"
        style={{ alignSelf: "flex-start", width: 36, height: 36, borderRadius: 18, border: "none", background: "rgba(255,255,255,0.18)", color: "#fff", fontSize: 22, cursor: "pointer" }}
      >
        ‹
      </button>
      <button
        type="button"
        onClick={onPhoto}
        aria-label={`${person.name} photo`}
        style={{ padding: 5, borderRadius: "50%", border: "2px solid rgba(255,255,255,0.45)", boxShadow: "0 0 0 8px rgba(255,255,255,0.08)", background: "transparent", cursor: "pointer" }}
      >
        <Face id={contactId} size={128} />
      </button>
      <strong style={{ fontSize: 28, letterSpacing: -0.4 }}>{person.name}</strong>
      <div style={{ display: "flex", gap: 18 }}>
        {actions.map((action) => (
          <button
            key={action.id}
            type="button"
            aria-label={action.label}
            onClick={() => {
              if (action.id === "message") onThread(contactId);
              else if (action.id === "call") setCalling(true);
              else setBusy("They're busy.");
            }}
            style={{ width: 52, height: 52, borderRadius: 26, border: "none", background: "rgba(255,255,255,0.16)", color: "#fff", cursor: "pointer" }}
          >
            <ActionGlyph id={action.id} />
          </button>
        ))}
      </div>
      {busy ? <p style={{ margin: 0, opacity: 0.85 }}>{busy}</p> : null}
      {calling ? (
        <div style={{ ...glass, width: "100%", padding: 12, display: "flex", flexDirection: "column", gap: 8 }}>
          <button type="button" onClick={() => tryCall("chat")} style={{ ...glass, padding: 10, textAlign: "left", font: "inherit", cursor: "pointer" }}>
            Chat
          </button>
          <button type="button" onClick={() => tryCall("hangout")} style={{ ...glass, padding: 10, textAlign: "left", font: "inherit", cursor: "pointer" }}>
            Invite Over
          </button>
        </div>
      ) : null}
      <div style={{ ...glass, width: "100%", padding: "14px 16px" }}>
        <div style={{ opacity: 0.7, fontSize: 12, letterSpacing: "0.06em", textTransform: "uppercase" }}>Relationship</div>
        <strong style={{ display: "block", marginTop: 6 }}>{bondLabel(contactId, bond, state.flags)}</strong>
        <span style={{ display: "flex", gap: 6, marginTop: 10 }} aria-label={`Level ${bond.level} of 5`}>
          {[1, 2, 3, 4, 5].map((n) => (
            <span
              key={n}
              style={{
                width: 18,
                height: 18,
                borderRadius: 9,
                background: n < bond.level || (n === bond.level && bond.points >= POINTS_PER_LEVEL) ? "#fff" : n === bond.level && bond.points > 0 ? "rgba(255,255,255,0.55)" : "transparent",
                border: "2px solid rgba(255,255,255,0.85)",
              }}
            />
          ))}
        </span>
      </div>
      <div style={{ ...glass, width: "100%", padding: "14px 16px" }}>
        <div style={{ opacity: 0.7, fontSize: 12, letterSpacing: "0.06em", textTransform: "uppercase" }}>Notes</div>
        <p style={{ margin: "6px 0 0" }}>{person.phone}</p>
      </div>
      <button type="button" onClick={() => onChange(toggleFavorite(state, contactId))} style={{ ...glass, width: "100%", padding: "14px 16px", textAlign: "left", font: "inherit", cursor: "pointer" }}>
        {state.favorites.includes(contactId) ? "In Favorites" : "Add to Favorites"}
      </button>
      {bond.track === "romance" ? <GiftBox state={state} who={contactId} onChange={onChange} /> : null}
      {bond.track === "romance" || bond.status >= 1 ? <PlanBox state={state} who={contactId} onChange={onChange} /> : null}
    </div>
  );
}

function Messages({
  state,
  muted,
  accent,
  card,
  onThread,
}: {
  state: StoryState;
  muted: string;
  accent: string;
  card: CSSProperties;
  onThread: (id: string) => void;
}) {
  const mail = listMail(state);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
      {state.met.map((id) => {
        const person = PEOPLE[id as keyof typeof PEOPLE];
        if (!person) return null;
        const lines = state.chat[id] ?? [];
        const preview = lines.length ? lines[lines.length - 1].text : "No messages yet";
        const unread = mail.some((item) => item.who === id && !state.inbox[item.id]?.read);
        return (
          <button key={id} type="button" onClick={() => onThread(id)} style={card}>
            <span style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <Face id={id} />
              <span>
                <strong>{person.name}</strong>
                {unread ? <span style={{ color: accent }}> · new</span> : null}
                <span style={{ display: "block", color: muted, marginTop: 4 }}>{preview}</span>
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

function ThreadView({
  dark,
  state,
  threadId,
  onChange,
}: {
  dark: boolean;
  state: StoryState;
  threadId: string;
  onChange: (next: StoryState) => void;
}) {
  const person = PEOPLE[threadId as keyof typeof PEOPLE];
  const lines = state.chat[threadId] ?? [];
  const mail = listMail(state);
  const unread = mail.some((item) => item.who === threadId && !state.inbox[item.id]?.read);
  const animateFrom = unread ? lines.reduce((at, line, index) => (line.from === "you" ? index + 1 : at), 0) : lines.length;
  const [shown, setShown] = useState(lines.length);
  const [phase, setPhase] = useState<"type" | "text" | "done">("done");
  useEffect(() => {
    if (unread && animateFrom < lines.length) {
      setShown(animateFrom);
      setPhase("type");
    } else {
      setShown(lines.length);
      setPhase("done");
    }
  }, [threadId]);
  useEffect(() => {
    if (phase !== "type") return;
    const t = window.setTimeout(() => setPhase("text"), 450);
    return () => window.clearTimeout(t);
  }, [phase, shown]);
  useEffect(() => {
    if (phase !== "done") return;
    onChange(readPerson(state, threadId));
  }, [phase, threadId]);
  if (!person) return null;
  const open = [...mail].reverse().find((item) => item.who === threadId && item.replies?.length && !state.inbox[item.id]?.replyId);
  const replies = open?.replies?.filter((item) => !state.flags[`usedChoice:${open.id}:${item.id}`]) ?? [];
  const topics = textedToday(state, threadId) ? [] : topicsFor(threadId as keyof typeof PEOPLE, state.bonds[threadId] ?? startBond(), state.flags);
  const live = lines[shown];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
      {lines.length === 0 ? <p style={{ color: mutedFrom(dark) }}>No messages yet. You can start one.</p> : null}
      {lines.slice(0, shown).map((line) => (
        <Bubble key={line.id} dark={dark} mine={line.from === "you"} text={fill(line.text, state.player)} />
      ))}
      {phase === "type" && live?.from === "them" ? <Bubble dark={dark} mine={false} text="···" /> : null}
      {phase === "text" && live ? (
        <Bubble dark={dark} mine={live.from === "you"} text="">
          <Typewriter
            text={fill(live.text, state.player)}
            skip={0}
            onDone={() => {
              const next = shown + 1;
              setShown(next);
              setPhase(next < lines.length ? "type" : "done");
            }}
          />
        </Bubble>
      ) : null}
      {phase === "done" ? (
        <>
          {replies.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(replyToThread(readPerson(state, threadId), open!.id, item.id))}
              style={sceneChoice(dark)}
            >
              {withTone(item.label, item)}
            </button>
          ))}
          {topics.map((topic) => (
            <button key={topic.id} type="button" onClick={() => onChange(startText(state, threadId, topic.id))} style={sceneChoice(dark)}>
              {withTone(topic.label, topic)}
            </button>
          ))}
          {!textedToday(state, threadId) && topics.length === 0 ? (
            <>
              <p style={{ margin: 0, color: mutedFrom(dark) }}>Nothing new to say today.</p>
              <button type="button" onClick={() => onChange(startText(state, threadId, SMALL_TALK.id))} style={sceneChoice(dark)}>
                {SMALL_TALK.label}
              </button>
            </>
          ) : null}
        </>
      ) : null}
    </div>
  );
}

function mutedFrom(dark: boolean): string {
  return dark ? "#D8C3AA" : "#6B5648";
}

const PORTRAIT_BG: Record<string, string | undefined> = {
  marlowe: asset("art/backgrounds/bg_interior.webp"),
  vera: asset("art/backgrounds/bg_gym.webp"),
  lucia: asset("art/backgrounds/bg_park.webp"),
  wren: asset("art/backgrounds/bg_library.webp"),
  saoirse: asset("art/backgrounds/bg_lantern.webp"),
};

function Face({ id, size = 44 }: { id: string; size?: number }) {
  const art = id === "marlowe" || id === "wren" || id === "saoirse" || id === "vera" || id === "lucia" ? closeArt(id, "neutral") : null;
  const bg = PORTRAIT_BG[id];
  const wide = size >= 80 ? size * 1.15 : size * 1.65;
  if (!art) {
    return (
      <span aria-hidden="true" style={{ width: size, height: size, borderRadius: size / 2, background: "linear-gradient(160deg, #E7D3C0, #6B4226)", color: "#fff", display: "grid", placeItems: "center", flex: "0 0 auto" }}>
        <PersonGlyph />
      </span>
    );
  }
  return (
    <span style={{ width: size, height: size, borderRadius: size / 2, overflow: "hidden", position: "relative", flex: "0 0 auto", display: "inline-block", background: "#2A1C16" }}>
      {bg ? <img src={bg} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} /> : null}
      <img src={art} alt="" style={{ position: "absolute", width: wide, maxWidth: "none", height: "auto", left: "50%", top: 0, transform: "translateX(-50%)" }} />
    </span>
  );
}

function PortraitViewer({ id, onClose }: { id: string; onClose: () => void }) {
  const art = id === "marlowe" || id === "wren" || id === "saoirse" || id === "vera" || id === "lucia" ? closeArt(id, "neutral") : null;
  const bg = PORTRAIT_BG[id];
  return (
    <button type="button" onClick={onClose} aria-label="Close photo" style={{ position: "absolute", inset: 0, zIndex: 5, border: "none", padding: 0, cursor: "pointer", background: "#120C18" }}>
      {bg ? <img src={bg} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} /> : null}
      {art ? <img src={art} alt="" style={{ position: "relative", height: "100%", width: "auto", maxWidth: "100%", objectFit: "contain" }} /> : <PersonGlyph />}
    </button>
  );
}

function InventoryApp({ state, muted }: { state: StoryState; muted: string }) {
  const groups: { id: "gift" | "consumable" | "other"; label: string }[] = [
    { id: "gift", label: "Gifts" },
    { id: "consumable", label: "Consumables" },
    { id: "other", label: "Other" },
  ];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 8 }}>
      {groups.map((group) => {
        const rows = state.inventory.filter((row) => itemCategory(row.id) === group.id && row.qty > 0);
        return (
          <div key={group.id}>
            <strong>{group.label}</strong>
            {rows.length === 0 ? <p style={{ color: muted, margin: "4px 0 0" }}>Nothing here yet.</p> : rows.map((row) => (
              <p key={row.id} style={{ margin: "4px 0 0" }}>{itemName(row.id)} × {row.qty}</p>
            ))}
          </div>
        );
      })}
    </div>
  );
}

function AppGlyph({ name }: { name: string }) {
  if (name === "person") return <PersonGlyph />;
  if (name === "bag") {
    return (
      <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6 8h12l-1 12H7L6 8z" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <path d="M9 8a3 3 0 0 1 6 0" fill="none" stroke="currentColor" strokeWidth="1.8" />
      </svg>
    );
  }
  if (name === "rent") return <span style={{ fontSize: 22 }}>$</span>;
  if (name === "news") {
    return (
      <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 5h11v14H5z" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <path d="M16 8h3v11H8" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <path d="M7.5 9h6M7.5 12h6M7.5 15h4" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    );
  }
  if (name === "calendar") {
    return (
      <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
        <rect x="4" y="5" width="16" height="15" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <path d="M4 9h16M8 3v4M16 3v4" stroke="currentColor" strokeWidth="1.8" />
      </svg>
    );
  }
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 6h16v10H7l-3 3V6z" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

function ActionGlyph({ id }: { id: string }) {
  const common = { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8 };
  if (id === "message") {
    return (
      <svg {...common} aria-hidden="true">
        <path d="M5 6h14v9H8l-3 3V6z" />
      </svg>
    );
  }
  if (id === "call") {
    return (
      <svg {...common} aria-hidden="true">
        <path d="M7 4h3l1.5 4-2 1.5a12 12 0 0 0 5 5L16 13l4 1.5V18a2 2 0 0 1-2 2A14 14 0 0 1 4 8a2 2 0 0 1 2-2z" />
      </svg>
    );
  }
  if (id === "video") {
    return (
      <svg {...common} aria-hidden="true">
        <rect x="3" y="7" width="12" height="10" rx="2" />
        <path d="M15 11l6-3v8l-6-3z" />
      </svg>
    );
  }
  return (
    <svg {...common} aria-hidden="true">
      <rect x="4" y="6" width="16" height="12" rx="2" />
      <path d="M4 8l8 6 8-6" />
    </svg>
  );
}

function PersonGlyph() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="8" r="3.1" fill="currentColor" />
      <path d="M5.2 19.2c1.3-3.3 3.7-4.8 6.8-4.8s5.5 1.5 6.8 4.8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function GiftBox({ state, who, onChange }: { state: StoryState; who: string; onChange: (next: StoryState) => void }) {
  const gifted = state.flags[`gifted:${who}:${state.month}-${state.day}`] === true;
  const gifts = state.inventory.filter((row) => itemCategory(row.id) === "gift" && row.qty > 0);
  const glass: CSSProperties = { background: "rgba(255,255,255,0.14)", border: "1px solid rgba(255,255,255,0.18)", borderRadius: 16, color: "#fff", width: "100%", padding: "14px 16px", textAlign: "left", font: "inherit" };
  return (
    <div style={{ ...glass, display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ opacity: 0.7, fontSize: 12, letterSpacing: "0.06em", textTransform: "uppercase" }}>Give gift</div>
      {gifted ? <span>You already gave something today.</span> : null}
      {!gifted && gifts.length === 0 ? <span>Nothing in the bag to give.</span> : null}
      {!gifted
        ? gifts.map((row) => (
            <button key={row.id} type="button" onClick={() => onChange(giveGiftDaily(state, who, row.id))} style={{ ...glass, cursor: "pointer" }}>
              {itemName(row.id)}
            </button>
          ))
        : null}
    </div>
  );
}

const PLAN_PLACES = ["park", "library", "lantern", "cafe", "italian", "observatory", "shore", "orchard"];

function slotOpen(state: StoryState, month: number, day: number, slot: TimeSlot): boolean {
  const later = dayIndex(month, day) > dayIndex(state.month, state.day) || (month === state.month && day === state.day && SLOTS.indexOf(slot) > SLOTS.indexOf(state.slot));
  return later && !shiftNow({ month, day, slot });
}

function futureDays(state: StoryState): { month: number; day: number }[] {
  const out: { month: number; day: number }[] = [];
  let cursor: { month: number; day: number } | null = { month: state.month, day: state.day };
  while (cursor && out.length < 7) {
    const here = cursor;
    if ((["afternoon", "evening", "night"] as TimeSlot[]).some((slot) => slotOpen(state, here.month, here.day, slot))) out.push(here);
    cursor = addDay(here.month, here.day);
  }
  return out;
}

function PlanBox({ state, who, onChange }: { state: StoryState; who: string; onChange: (next: StoryState) => void }) {
  const days = futureDays(state);
  const [place, setPlace] = useState(PLAN_PLACES[0]);
  const [slot, setSlot] = useState<TimeSlot>("afternoon");
  const [when, setWhen] = useState(0);
  const day = days[Math.min(when, Math.max(0, days.length - 1))];
  const glass: CSSProperties = { background: "rgba(255,255,255,0.14)", border: "1px solid rgba(255,255,255,0.18)", borderRadius: 16, color: "#fff", width: "100%", padding: "14px 16px", textAlign: "left", font: "inherit" };
  if (!day) return null;
  const free = slotOpen(state, day.month, day.day, slot);
  return (
    <div style={{ ...glass, display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ opacity: 0.7, fontSize: 12, letterSpacing: "0.06em", textTransform: "uppercase" }}>Plan a day</div>
      <select value={place} onChange={(event) => setPlace(event.target.value)} style={{ font: "inherit", borderRadius: 8, padding: 6 }}>
        {PLAN_PLACES.map((id) => (
          <option key={id} value={id}>{locationById(id)?.name ?? id}</option>
        ))}
      </select>
      <select value={when} onChange={(event) => setWhen(Number(event.target.value))} style={{ font: "inherit", borderRadius: 8, padding: 6 }}>
        {days.map((item, index) => (
          <option key={`${item.month}-${item.day}`} value={index}>{MONTH_LABEL[item.month]} {item.day}</option>
        ))}
      </select>
      <select value={slot} onChange={(event) => setSlot(event.target.value as TimeSlot)} style={{ font: "inherit", borderRadius: 8, padding: 6 }}>
        {(["afternoon", "evening", "night"] as TimeSlot[]).map((item) => (
          <option key={item} value={item} disabled={!slotOpen(state, day.month, day.day, item)}>{SLOT_LABEL[item]}</option>
        ))}
      </select>
      <button
        type="button"
        disabled={!free}
        onClick={() => onChange(bookPlan(state, who, day.month, day.day, slot, place))}
        style={{ ...glass, cursor: free ? "pointer" : "default", opacity: free ? 1 : 0.5 }}
      >
        {free ? "Set it" : "That time is a shift"}
      </button>
    </div>
  );
}

function NewsApp({ state, muted, card }: { state: StoryState; muted: string; card: CSSProperties }) {
  const items = newsUpTo(state.month, state.day);
  if (items.length === 0) return <p style={{ color: muted }}>The paper hasn't landed yet.</p>;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
      {items.map((item) => (
        <div key={item.id} style={{ ...card, cursor: "default" }}>
          <strong>{item.title}</strong>
          <span style={{ display: "block", color: muted, marginTop: 4 }}>{MONTH_LABEL[item.month]} {item.day}</span>
          <p style={{ margin: "6px 0 0" }}>{item.body}</p>
        </div>
      ))}
    </div>
  );
}

function CalendarApp({ state, muted, card }: { dark: boolean; state: StoryState; muted: string; card: CSSProperties }) {
  const [month, setMonth] = useState(state.month);
  const [day, setDay] = useState(state.day);
  const dim = MONTH_DAYS[month] ?? 30;
  const lead = WEEKDAYS.indexOf(weekdayOf(month, 1));
  const cells = [...Array.from({ length: lead }, () => 0), ...Array.from({ length: dim }, (_, index) => index + 1)];
  const shifts = scheduleForWeek(weekNumber(month, day)).filter((item) => item.weekday === weekdayOf(month, day));
  const headlines = newsOn(month, day);
  const plans = state.plans.filter((item) => item.month === month && item.day === day);
  const rent = day === 1 && month >= 10;
  const empty = shifts.length === 0 && headlines.length === 0 && plans.length === 0 && !rent;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <button type="button" disabled={month <= 9} onClick={() => { setMonth(month - 1); setDay(1); }} style={textLink(muted)}>‹</button>
        <strong>{MONTH_LABEL[month]}</strong>
        <button type="button" disabled={month >= 12} onClick={() => { setMonth(month + 1); setDay(1); }} style={textLink(muted)}>›</button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4, textAlign: "center" }}>
        {["M", "T", "W", "T", "F", "S", "S"].map((label, index) => (
          <span key={`${label}-${index}`} style={{ color: muted, fontSize: 12 }}>{label}</span>
        ))}
        {cells.map((value, index) => (
          <button
            key={`${month}-${index}`}
            type="button"
            disabled={value === 0}
            onClick={() => value > 0 && setDay(value)}
            style={{
              border: "none",
              borderRadius: 8,
              minHeight: 32,
              background: value === day ? "#A8653A" : "transparent",
              color: value === day ? "#fff" : "inherit",
              font: "inherit",
              cursor: value ? "pointer" : "default",
            }}
          >
            {value || ""}
          </button>
        ))}
      </div>
      <div style={{ ...card, cursor: "default" }}>
        <strong>{MONTH_LABEL[month]} {day}</strong>
        {shifts.map((item) => (
          <span key={item.slot} style={{ display: "block", marginTop: 6 }}>Work · {SLOT_LABEL[item.slot]}</span>
        ))}
        {rent ? <span style={{ display: "block", marginTop: 6 }}>Rent due</span> : null}
        {headlines.map((item) => (
          <span key={item.id} style={{ display: "block", marginTop: 6 }}>{item.title}</span>
        ))}
        {plans.map((item) => (
          <span key={item.id} style={{ display: "block", marginTop: 6 }}>
            {PEOPLE[item.who as keyof typeof PEOPLE]?.name ?? item.who} · {locationById(item.place)?.name ?? item.place} · {SLOT_LABEL[item.slot]}
          </span>
        ))}
        {empty ? <span style={{ display: "block", color: muted, marginTop: 6 }}>Nothing on this day.</span> : null}
      </div>
    </div>
  );
}

function RentApp({
  dark,
  state,
  muted,
  card,
  onChange,
}: {
  dark: boolean;
  state: StoryState;
  muted: string;
  card: CSSProperties;
  onChange: (next: StoryState) => void;
}) {
  const status = rentStatus(state);
  const paid = status === "paid";
  const canPay = !paid && state.money >= RENT;
  const monthName = ["", "", "", "", "", "", "", "", "", "September", "October", "November", "December"][state.month];
  const nextName = ["", "", "", "", "", "", "", "", "", "September", "October", "November", "December"][state.month + 1];
  const label = status === "late" ? "Late" : status === "due" ? "Due" : state.month === 9 ? "September is already paid" : "Paid this month";
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 12 }}>
      <div style={{ ...card, cursor: "default" }}>
        <strong>Amount due</strong>
        <span style={{ display: "block", marginTop: 4 }}>${RENT}</span>
        <span style={{ display: "block", color: muted, marginTop: 8 }}>Due on the 1st</span>
        <span style={{ display: "block", color: muted, marginTop: 4 }}>You have ${state.money}</span>
        <span style={{ display: "block", marginTop: 8 }}>{label}</span>
        {paid && nextName ? <span style={{ display: "block", color: muted, marginTop: 4 }}>Next due {nextName} 1</span> : null}
        {!paid ? <span style={{ display: "block", color: muted, marginTop: 4 }}>{monthName}</span> : null}
      </div>
      <button type="button" disabled={!canPay} onClick={() => onChange(payRent(state))} style={scenePrimary(dark)}>
        {paid ? "Paid" : "Pay Rent"}
      </button>
      <div style={{ ...card, cursor: "default" }}>
        <strong>Payment history</strong>
        {state.rentHistory.length === 0 ? (
          <span style={{ display: "block", color: muted, marginTop: 4 }}>No payments yet</span>
        ) : (
          state.rentHistory.map((row) => (
            <span key={`${row.month}-${row.day}`} style={{ display: "block", color: muted, marginTop: 4 }}>
              {row.month}/{row.day} · ${row.amount}
            </span>
          ))
        )}
      </div>
    </div>
  );
}

function Bubble({ dark, mine, text, children }: { dark: boolean; mine: boolean; text?: string; children?: React.ReactNode }) {
  return (
    <div
      style={{
        alignSelf: mine ? "flex-end" : "flex-start",
        maxWidth: "85%",
        padding: "10px 14px",
        borderRadius: 18,
        background: mine ? (dark ? "#E0A868" : "#A8653A") : dark ? "#3B2C22" : "#FFF9F2",
        color: mine ? (dark ? "#2A1A10" : "#FFF8EC") : dark ? "#F6EBD9" : "#3A2A22",
        border: mine ? "none" : `1px solid ${dark ? "rgba(224,168,104,0.28)" : "rgba(168,101,58,0.2)"}`,
      }}
    >
      {children ?? text}
    </div>
  );
}

function textLink(color: string): CSSProperties {
  return {
    background: "none",
    border: "none",
    color,
    font: "inherit",
    fontSize: theme.font.body1.fontSize,
    minHeight: 44,
    padding: "8px 0",
    cursor: "pointer",
  };
}
