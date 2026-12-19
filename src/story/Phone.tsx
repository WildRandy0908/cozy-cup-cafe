import { useEffect, useRef, useState, type CSSProperties } from "react";
import { asset } from "../game/asset";
import { Typewriter, closeArt, sceneChoice, sceneColors, scenePrimary } from "../game/scene";
import { theme } from "../game/theme";
import { POINTS_PER_LEVEL, bondLabel, startBond } from "./data/bonds";
import { PEOPLE } from "./data/people";
import { RENT } from "./data/rent";
import { LOW_NEED, MAX_SKILL_LEVEL, NEED_IDS, NEED_LABEL, NEED_LOW_WORD, SKILL_BLURB, SKILL_IDS, SKILL_LABEL, XP_PER_LEVEL, skillLevelOf } from "./data/needs";
import { DEFAULT_PHONE, bondReady, bookPlan, calledToday, deliverOutbox, giveGiftDaily, grant, listMail, payRent, pendingPhotoReplies, readPerson, rentStatus, replyPhotoText, replyToThread, saveMessagePhoto, setPhoneLook, shiftNow, startText, takePhoto, lowNeeds, useItem, discardItem, textedToday, toggleFavorite, togglePhotoFavorite, deletePhoto, unreadCount, weekNumber } from "./logic";
import { chatScript, hangoutScript } from "./data/calls";
import { ITEM_USE, itemCategory, itemName } from "./data/items";
import { locationById } from "./data/locations";
import { newsOn, newsUpTo } from "./data/news";
import { scheduleForWeek } from "./data/shifts";
import { SMALL_TALK, topicsFor } from "./data/topics";
import { withTone } from "./marks";
import { fill } from "./pronouns";
import { MONTH_DAYS, MONTH_LABEL, SLOTS, SLOT_LABEL, WEEKDAYS, addDay, dayIndex, formatWhen, weekdayOf } from "./time";
import type { Bond, ChatLine, PhoneLook, TimeSlot } from "./types";

const CLOCK: Record<string, string> = {
  earlyMorning: "6:40",
  morning: "9:15",
  noon: "12:05",
  afternoon: "3:20",
  evening: "7:10",
  night: "10:45",
};
import type { StoryState } from "./types";

type PhoneApp = "home" | "contacts" | "messages" | "thread" | "rent" | "contact" | "inventory" | "news" | "calendar" | "photos" | "status" | "settings" | "social" | "socialProfile";

const BUBBLE: Record<PhoneLook["bubble"], string> = {
  blue: "#0A84FF",
  green: "#34C759",
  amber: "#C47A3A",
  rose: "#E85D8C",
};

const CLOCK_FACE: Record<string, string> = {
  earlyMorning: "6:40 AM",
  morning: "9:15 AM",
  noon: "12:05 PM",
  afternoon: "3:20 PM",
  evening: "7:10 PM",
  night: "10:45 PM",
};

const WEEKDAY_NAME: Record<string, string> = {
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
  sun: "Sunday",
};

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
  const [socialProfileId, setSocialProfileId] = useState<string | null>(null);
  const look = state.phoneLook ?? DEFAULT_PHONE;
  const c = sceneColors(dark);
  const accent = BUBBLE[look.accent] ?? c.accent;
  useEffect(() => {
    if (!state.outbox.length) return;
    if (app !== "messages" && !(app === "thread" && threadId === state.outbox[0]?.who)) return;
    const delay = app === "thread" ? 40 : 900;
    const timer = window.setTimeout(() => onChange(deliverOutbox(state)), delay);
    return () => window.clearTimeout(timer);
  }, [state.outbox, app, threadId]);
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
  const unreadPeople = new Set(state.outbox.map((item) => item.who));
  for (const id of state.met) {
    const count = state.chat[id]?.length ?? 0;
    const seen = state.chatSeen[id];
    if (typeof seen === "number" && seen < count) unreadPeople.add(id);
  }
  const unread = unreadCount(state) + unreadPeople.size;
  const apps: { id: PhoneApp; label: string; glyph: string; badge?: number; color: string }[] = [
    { id: "messages", label: "Messages", glyph: "mail", badge: unread, color: "#34C759" },
    { id: "contacts", label: "Contacts", glyph: "person", badge: 0, color: "#8E8E93" },
    { id: "rent", label: "Rent", glyph: "rent", badge: 0, color: "#34C759" },
    { id: "inventory", label: "Inventory", glyph: "bag", badge: 0, color: "#8E8E93" },
    { id: "news", label: "News", glyph: "news", badge: 0, color: "#0A84FF" },
    { id: "calendar", label: "Calendar", glyph: "calendar", badge: 0, color: "#FF3B30" },
    { id: "photos", label: "Photos", glyph: "photos", badge: 0, color: "#FF9F0A" },
    { id: "status", label: "Skills", glyph: "heart", badge: 0, color: "#FF2D55" },
    { id: "settings", label: "Settings", glyph: "settings", badge: 0, color: "#8E8E93" },
    { id: "social", label: "Social", glyph: "person", badge: 0, color: "#E85D8C" },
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
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 12px" }}>
            {app !== "home" && app !== "contact" && app !== "thread" ? (
              <button
                type="button"
                onClick={() => onApp("home")}
                aria-label="Back to Home screen"
                style={{ ...textLink(accent), minHeight: 32, minWidth: 32, fontSize: 30, lineHeight: 1, padding: "0 4px" }}
              >
                ‹
              </button>
            ) : (
              <span />
            )}
            <button type="button" onClick={onClose} style={{ ...textLink(accent), minHeight: 32 }}>
              Close
            </button>
          </div>
          <div style={{ flex: "1 1 auto", minHeight: 0, overflowY: app === "thread" || app === "messages" ? "hidden" : "auto", display: "flex", flexDirection: "column", padding: app === "thread" ? 0 : app === "contact" ? "0 0 12px" : "0 14px 12px", background: app === "thread" ? "#000000" : app === "home" ? wallpaperFor(look, dark) : undefined }}>
      <style>{`@keyframes cozy-type { 0%, 80%, 100% { opacity: 0.25; transform: translateY(0); } 40% { opacity: 1; transform: translateY(-2px); } }`}</style>
      {app === "home" ? (
        <div style={{ display: "flex", flexDirection: "column", minHeight: "100%" }}>
          <NeedsWidget state={state} dark={dark} />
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
        <div style={{ display: "flex", flexDirection: "column", minHeight: 0, flex: 1 }}>
          <h1 style={{ margin: "4px 2px 8px", fontSize: 34, letterSpacing: -0.6 }}>Messages</h1>
          <div style={{ flex: "1 1 auto", minHeight: 0, overflowY: "auto" }}>
            <Messages state={state} muted={muted} onThread={onThread} />
          </div>
        </div>
      ) : null}
      {app === "rent" ? <RentApp dark={dark} state={state} muted={muted} card={card} onChange={onChange} /> : null}
      {app === "inventory" ? <InventoryApp state={state} muted={muted} onChange={onChange} /> : null}
      {app === "status" ? <StatusApp state={state} muted={muted} card={card} /> : null}
      {app === "news" ? <NewsApp state={state} muted={muted} card={card} /> : null}
          {app === "social" ? <SocialFeed state={state} muted={muted} card={card} onChange={onChange} onOpenProfile={(id) => { setSocialProfileId(id); onApp("socialProfile"); }} /> : null}
          {app === "socialProfile" && socialProfileId ? <SocialProfile state={state} muted={muted} card={card} profileId={socialProfileId} onBack={() => { setSocialProfileId(null); onApp("social"); }} onChange={onChange} /> : null}
      {app === "calendar" ? <CalendarApp dark={dark} state={state} muted={muted} card={card} /> : null}
      {app === "photos" ? <PhotosApp state={state} muted={muted} onChange={onChange} /> : null}
      {app === "settings" ? <SettingsApp state={state} look={look} muted={muted} onChange={onChange} /> : null}
      {app === "thread" && threadId ? (
        <ThreadView state={state} look={look} threadId={threadId} onChange={onChange} onBack={() => onApp("messages")} onContact={onContact} />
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
      {bond.track === "romance" || contactId === "mom" ? <GiftBox state={state} who={contactId} onChange={onChange} /> : null}
      {bond.track === "romance" || bond.status >= 1 ? <PlanBox state={state} who={contactId} onChange={onChange} /> : null}
    </div>
  );
}

function messageRank(state: StoryState, id: string): number {
  const last = (state.chat[id] ?? []).at(-1);
  const waiting = state.outbox.find((item) => item.who === id);
  const stamp = waiting ?? last;
  if (!stamp?.month || !stamp.day || !stamp.slot) return last ? 0 : -1;
  return dayIndex(stamp.month, stamp.day) * 10 + SLOTS.indexOf(stamp.slot);
}

function listWhen(state: StoryState, line: ChatLine | undefined): string {
  if (!line?.month || !line.day || !line.slot) return "";
  const today = dayIndex(state.month, state.day);
  const then = dayIndex(line.month, line.day);
  if (then === today) return CLOCK_FACE[line.slot] ?? "";
  if (then === today - 1) return "Yesterday";
  if (today - then > 1 && today - then < 7) return WEEKDAY_NAME[weekdayOf(line.month, line.day)] ?? "";
  return `${MONTH_LABEL[line.month] ?? ""} ${line.day}`;
}

function Messages({
  state,
  muted,
  onThread,
}: {
  state: StoryState;
  muted: string;
  onThread: (id: string) => void;
}) {
  const mail = listMail(state);
  const people = [...state.met].sort((a, b) => {
    const diff = messageRank(state, b) - messageRank(state, a);
    if (diff !== 0) return diff;
    return (PEOPLE[a as keyof typeof PEOPLE]?.name ?? a).localeCompare(PEOPLE[b as keyof typeof PEOPLE]?.name ?? b);
  });
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      {people.map((id) => {
        const person = PEOPLE[id as keyof typeof PEOPLE];
        if (!person) return null;
        const lines = state.chat[id] ?? [];
        const typing = state.outbox.some((item) => item.who === id);
        const last = lines.at(-1);
        const preview = typing ? "typing..." : last?.image && !last.text ? "Photo" : last?.text ? fill(last.text, state.player) : "No messages yet";
        const seen = state.chatSeen[id];
        const unread = typing || mail.some((item) => item.who === id && !state.inbox[item.id]?.read) || (typeof seen === "number" && seen < lines.length);
        return (
          <button
            key={id}
            type="button"
            onClick={() => onThread(id)}
            style={{ display: "flex", gap: 10, alignItems: "center", width: "100%", background: "none", border: "none", borderBottom: "1px solid rgba(128,128,128,0.28)", color: "inherit", font: "inherit", textAlign: "left", padding: "10px 2px", cursor: "pointer" }}
          >
            <span style={{ width: 10, height: 10, borderRadius: 5, background: unread ? "#0A84FF" : "transparent", flex: "0 0 auto" }} />
            <Face id={id} initial={person.name.slice(0, 1)} />
            <span style={{ flex: "1 1 auto", minWidth: 0 }}>
              <strong style={{ display: "block" }}>{person.name}</strong>
              <span style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", color: muted, marginTop: 2 }}>{preview}</span>
            </span>
            <span style={{ color: muted, fontSize: 13, flex: "0 0 auto" }}>{listWhen(state, last)} ›</span>
          </button>
        );
      })}
    </div>
  );
}

function stampLabel(prev: ChatLine | undefined, line: ChatLine): string | null {
  if (!line.month || !line.day || !line.slot) return null;
  const face = CLOCK_FACE[line.slot];
  if (!face) return null;
  if (!prev?.month || !prev.day || !prev.slot || prev.month !== line.month || prev.day !== line.day) {
    return `${MONTH_LABEL[line.month] ?? ""} ${line.day} at ${face}`;
  }
  if (prev.slot !== line.slot) return face;
  return null;
}

function ThreadView({
  state,
  look,
  threadId,
  onChange,
  onBack,
  onContact,
}: {
  state: StoryState;
  look: PhoneLook;
  threadId: string;
  onChange: (next: StoryState) => void;
  onBack: () => void;
  onContact: (id: string) => void;
}) {
  const person = PEOPLE[threadId as keyof typeof PEOPLE];
  const lines = state.chat[threadId] ?? [];
  const mail = listMail(state);
  const [shown, setShown] = useState(lines.length);
  const [typing, setTyping] = useState(false);
  const [picker, setPicker] = useState(false);
  const [held, setHeld] = useState<string | null>(null);
  const [viewing, setViewing] = useState<string | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const size = look.text === "small" ? 15 : look.text === "large" ? 20 : 17;
  useEffect(() => {
    const startAt = typeof state.chatSeen[threadId] === "number" ? state.chatSeen[threadId] : lines.length;
    setShown(Math.min(startAt, lines.length));
    setTyping(false);
    setPicker(false);
    setViewing(null);
  }, [threadId]);
  useEffect(() => {
    if (shown >= lines.length) {
      setTyping(false);
      return;
    }
    const next = lines[shown];
    if (!next || next.from === "you") {
      setShown((n) => n + 1);
      return;
    }
    setTyping(true);
    const timer = window.setTimeout(() => {
      setShown((n) => n + 1);
      setTyping(false);
    }, 680);
    return () => window.clearTimeout(timer);
  }, [shown, lines, threadId]);
  useEffect(() => {
    const node = scroller.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [shown, typing, picker]);
  useEffect(() => {
    if (typing || shown < lines.length) return;
    const seen = state.chatSeen[threadId];
    const unread = mail.some((item) => item.who === threadId && !state.inbox[item.id]?.read);
    if (seen === lines.length && !unread) return;
    onChange({ ...readPerson(state, threadId), chatSeen: { ...state.chatSeen, [threadId]: lines.length } });
  }, [shown, typing, lines.length, threadId]);
  if (!person) return null;
  const viewingLine = lines.find((line) => line.id === viewing && line.image);
  const open = [...mail].reverse().find((item) => item.who === threadId && item.replies?.length && !state.inbox[item.id]?.replyId);
  const replies = open?.replies?.filter((item) => !state.flags[`usedChoice:${open.id}:${item.id}`]) ?? [];
  const photoReplies = pendingPhotoReplies(state, threadId);
  const topics = textedToday(state, threadId) ? [] : topicsFor(threadId as keyof typeof PEOPLE, state.bonds[threadId] ?? startBond(), state.flags);
  const visible = lines.slice(0, shown);
  const send = (next: StoryState) => {
    setPicker(false);
    onChange(next);
  };
  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: 0, flex: 1, color: "#fff" }}>
      <div style={{ position: "relative", flex: "0 0 auto", padding: "4px 10px 8px" }}>
        <button type="button" aria-label="Back to messages" onClick={onBack} style={{ position: "absolute", left: 8, top: 4, width: 36, height: 36, borderRadius: 18, border: "none", background: "rgba(255,255,255,0.16)", color: "#fff", fontSize: 22, cursor: "pointer" }}>
          ‹
        </button>
        <button
          type="button"
          aria-label={`Open ${person.name}'s contact`}
          onClick={() => onContact(threadId)}
          style={{ display: "flex", flexDirection: "column", alignItems: "center", background: "none", border: "none", padding: 0, margin: "0 auto", color: "inherit", font: "inherit", cursor: "pointer" }}
        >
          <Face id={threadId} size={64} initial={person.name.slice(0, 1)} />
          <span style={{ marginTop: 6, background: "rgba(255,255,255,0.14)", borderRadius: 12, padding: "3px 10px", fontSize: 13 }}>{person.name}</span>
        </button>
      </div>
      <div ref={scroller} style={{ flex: "1 1 auto", minHeight: 0, overflowY: "auto", display: "flex", flexDirection: "column", gap: 6, padding: "8px 12px 12px" }}>
        {visible.length === 0 && !typing ? <p style={{ color: "#8E8E93", textAlign: "center" }}>No messages yet.</p> : null}
        {visible.map((line, index) => {
          const label = stampLabel(visible[index - 1], line);
          const mine = line.from === "you";
          return (
            <div key={line.id} style={{ display: "flex", flexDirection: "column", alignItems: mine ? "flex-end" : "flex-start" }}>
              {label ? <span style={{ alignSelf: "center", color: "#8E8E93", fontSize: 12, margin: "8px 0" }}>{label}</span> : null}
              <div
                onContextMenu={(event) => {
                  if (!line.image) return;
                  event.preventDefault();
                  onChange(saveMessagePhoto(state, threadId, line.id));
                  setHeld(line.id);
                }}
                style={{
                  maxWidth: "78%",
                  padding: "8px 12px",
                  borderRadius: 18,
                  fontSize: size,
                  lineHeight: 1.35,
                  background: mine ? BUBBLE[look.bubble] : "#3A3A3C",
                  color: "#fff",
                }}
              >
                {line.image ? (
                  <button type="button" aria-label="Open photo" onClick={() => setViewing(line.id)} style={{ display: "block", padding: 0, border: "none", background: "none", cursor: "pointer" }}>
                    <img src={line.image} alt="" style={{ display: "block", width: 180, maxWidth: "100%", borderRadius: 12, marginBottom: line.text ? 6 : 0 }} />
                  </button>
                ) : null}
                {line.text ? fill(line.text, state.player) : null}
                {line.image ? (
                  <button type="button" onClick={() => { onChange(saveMessagePhoto(state, threadId, line.id)); setHeld(line.id); }} style={{ display: "block", marginTop: 6, background: "none", border: "none", color: "#D0D0D0", font: "inherit", fontSize: 12, padding: 0, cursor: "pointer" }}>
                    {held === line.id || state.photos.some((photo) => photo.id === `msg:${line.id}`) ? "Saved" : "Save to Photos"}
                  </button>
                ) : null}
              </div>
            </div>
          );
        })}
        {typing ? (
          <div style={{ alignSelf: "flex-start", background: "#3A3A3C", borderRadius: 18, padding: "10px 14px" }}>
            <TypingDots />
          </div>
        ) : null}
      </div>
      {picker ? (
        <div style={{ flex: "0 0 auto", maxHeight: 180, overflowY: "auto", padding: "0 10px 8px", display: "flex", flexDirection: "column", gap: 6 }}>
          {photoReplies.map((photo) =>
            photo.replies.map((item) => (
              <button key={`${photo.id}:${item.id}`} type="button" onClick={() => send(replyPhotoText(state, photo.id, item.id))} style={sceneChoice(false)}>
                {item.label}
              </button>
            )),
          )}
          {replies.map((item) => (
            <button key={item.id} type="button" onClick={() => send(replyToThread(readPerson(state, threadId), open!.id, item.id))} style={sceneChoice(false)}>
              {withTone(item.label, item)}
            </button>
          ))}
          {topics.map((topic) => (
            <button key={topic.id} type="button" onClick={() => send(startText(state, threadId, topic.id))} style={sceneChoice(false)}>
              {withTone(topic.label, topic)}
            </button>
          ))}
          {!textedToday(state, threadId) && topics.length === 0 ? (
            <>
              <p style={{ margin: 0, color: "#8E8E93" }}>Nothing new to say today.</p>
              <button type="button" onClick={() => send(startText(state, threadId, SMALL_TALK.id))} style={sceneChoice(false)}>
                {SMALL_TALK.label}
              </button>
            </>
          ) : null}
        </div>
      ) : null}
      <div style={{ flex: "0 0 auto", display: "flex", gap: 8, alignItems: "center", padding: "8px 10px 12px" }}>
        <button type="button" aria-label="Reply choices" onClick={() => setPicker((openNow) => !openNow)} style={{ width: 34, height: 34, borderRadius: 17, border: "none", background: "#3A3A3C", color: "#fff", fontSize: 22, cursor: "pointer" }}>
          +
        </button>
        <button type="button" onClick={() => setPicker(true)} style={{ flex: 1, borderRadius: 18, border: "1px solid #3A3A3C", background: "#1C1C1E", color: "#8E8E93", textAlign: "left", padding: "8px 12px", font: "inherit", cursor: "pointer" }}>
          Text message
        </button>
      </div>
      {viewingLine ? (
        <div style={{ position: "fixed", inset: 0, zIndex: 60, background: "#000", display: "flex", flexDirection: "column", padding: 16 }}>
          <button type="button" onClick={() => setViewing(null)} style={{ alignSelf: "flex-end", background: "none", border: "none", color: "#fff", font: "inherit", cursor: "pointer", minHeight: 44 }}>
            Close
          </button>
          <img src={viewingLine.image} alt={viewingLine.text || "Photo"} style={{ flex: "1 1 auto", minHeight: 0, width: "100%", objectFit: "contain" }} />
          <button
            type="button"
            onClick={() => {
              onChange(saveMessagePhoto(state, threadId, viewingLine.id));
              setHeld(viewingLine.id);
            }}
            style={{ ...sceneChoice(false), marginTop: 12 }}
          >
            {held === viewingLine.id || state.photos.some((photo) => photo.id === `msg:${viewingLine.id}`) ? "Saved to Photos" : "Save to Photos"}
          </button>
        </div>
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

function Face({ id, size = 44, initial }: { id: string; size?: number; initial?: string }) {
  const art = id === "marlowe" || id === "wren" || id === "saoirse" || id === "vera" || id === "lucia" ? closeArt(id, "neutral") : null;
  const bg = PORTRAIT_BG[id];
  const wide = size >= 80 ? size * 1.15 : size * 1.65;
  if (!art) {
    return (
      <span aria-hidden="true" style={{ width: size, height: size, borderRadius: size / 2, background: "#8E8E93", color: "#fff", display: "grid", placeItems: "center", flex: "0 0 auto", fontWeight: 700, fontSize: size * 0.42 }}>
        {initial ?? <PersonGlyph />}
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

function InventoryApp({ state, muted, onChange }: { state: StoryState; muted: string; onChange: (next: StoryState) => void }) {
  const [confirm, setConfirm] = useState<string | null>(null);
  const small: CSSProperties = { borderRadius: 12, border: "1px solid rgba(128,128,128,0.4)", background: "transparent", color: "inherit", font: "inherit", padding: "2px 12px", cursor: "pointer" };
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
              <div key={row.id} style={{ margin: "4px 0 0", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                <span>{itemName(row.id)} × {row.qty}</span>
                <span style={{ display: "flex", gap: 6 }}>
                  {confirm === row.id ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          onChange(discardItem(state, row.id, false));
                          setConfirm(null);
                        }}
                        style={{ ...small, color: "#E5484D" }}
                      >
                        {row.qty > 1 ? "Delete one" : "Delete"}
                      </button>
                      {row.qty > 1 ? (
                        <button
                          type="button"
                          onClick={() => {
                            onChange(discardItem(state, row.id, true));
                            setConfirm(null);
                          }}
                          style={{ ...small, color: "#E5484D" }}
                        >
                          Delete all
                        </button>
                      ) : null}
                      <button type="button" onClick={() => setConfirm(null)} style={small}>
                        Keep
                      </button>
                    </>
                  ) : (
                    <>
                      {group.id === "consumable" && ITEM_USE[row.id] ? (
                        <button type="button" onClick={() => onChange(useItem(state, row.id))} style={small}>
                          Use
                        </button>
                      ) : null}
                      <button type="button" aria-label={`Delete ${itemName(row.id)}`} onClick={() => setConfirm(row.id)} style={small}>
                        Delete
                      </button>
                    </>
                  )}
                </span>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}

function NeedsWidget({ state, dark }: { state: StoryState; dark: boolean }) {
  const low = lowNeeds(state);
  return (
    <div
      role="group"
      aria-label="Needs"
      style={{ background: dark ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.7)", borderRadius: 20, padding: "10px 12px", marginTop: 12, color: "inherit" }}
    >
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px 14px" }}>
        {NEED_IDS.map((id) => {
          const value = state.needs[id];
          const isLow = value < LOW_NEED;
          return (
            <div key={id}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                <span>{isLow ? NEED_LOW_WORD[id] : NEED_LABEL[id]}</span>
                <span style={{ opacity: 0.7 }}>{value}</span>
              </div>
              <div style={{ height: 7, borderRadius: 4, background: "rgba(128,128,128,0.28)", overflow: "hidden", marginTop: 3 }}>
                <div style={{ width: `${value}%`, height: "100%", background: isLow ? "#E5484D" : "#34C759" }} />
              </div>
            </div>
          );
        })}
      </div>
      {low.length ? <p style={{ margin: "8px 0 0", fontSize: 11, opacity: 0.75 }}>Low needs halve what you learn and cost you odds when someone is over.</p> : null}
    </div>
  );
}

function StatusApp({ state, muted, card }: { state: StoryState; muted: string; card: CSSProperties }) {
  const bar = (value: number, color: string) => (
    <div style={{ height: 8, borderRadius: 4, background: "rgba(128,128,128,0.25)", overflow: "hidden" }}>
      <div style={{ width: `${value}%`, height: "100%", background: color }} />
    </div>
  );
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 8 }}>
      <div style={{ ...card, cursor: "default" }}>
        <strong>Skills</strong>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 8 }}>
          {SKILL_IDS.map((id) => {
            const xp = state.skills[id] ?? 0;
            const level = skillLevelOf(xp);
            return (
              <div key={id}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
                  <span>{SKILL_LABEL[id]}</span>
                  <span style={{ color: muted }}>{level >= MAX_SKILL_LEVEL ? "Level 10 (max)" : `Level ${level}`}</span>
                </div>
                {bar(level >= MAX_SKILL_LEVEL ? 100 : ((xp % XP_PER_LEVEL) / XP_PER_LEVEL) * 100, "#0A84FF")}
                <div style={{ color: muted, fontSize: 12, marginTop: 2 }}>{SKILL_BLURB[id]}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function AppGlyph({ name }: { name: string }) {
  if (name === "person") return <PersonGlyph />;
  if (name === "heart") {
    return (
      <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.4A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="none" stroke="currentColor" strokeWidth="1.8" />
      </svg>
    );
  }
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
  if (name === "photos") {
    return (
      <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
        <rect x="4" y="6" width="16" height="12" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="1.8" />
      </svg>
    );
  }
  if (name === "settings") {
    return (
      <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" stroke="currentColor" strokeWidth="1.6" />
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

function SocialFeed({ state, muted, card, onChange, onOpenProfile }: { state: StoryState; muted: string; card: CSSProperties; onChange: (next: StoryState) => void; onOpenProfile: (id: string) => void }) {
  const posts = generateSocialPosts(state);
  if (posts.length === 0) return <p style={{ color: muted }}>No posts yet. Meet more people to see their updates.</p>;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 12 }}>
      {posts.map((post) => (
        <div key={post.id} style={{ ...card, cursor: "default" }}>
          <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
            <button
              type="button"
              onClick={() => onOpenProfile(post.who)}
              style={{ padding: 0, border: "none", background: "none", cursor: "pointer" }}
            >
              <Face id={post.who} size={44} initial={post.name[0]} />
            </button>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <button
                  type="button"
                  onClick={() => onOpenProfile(post.who)}
                  style={{ background: "none", border: "none", color: "inherit", font: "inherit", fontWeight: 600, cursor: "pointer", padding: 0 }}
                >
                  {post.name}
                </button>
                <span style={{ color: muted, fontSize: 12 }}>{post.time}</span>
              </div>
              <p style={{ margin: "4px 0 8px" }}>{post.text}</p>
              {post.image ? (
                <img src={post.image} alt={post.name} style={{ width: "100%", maxHeight: 280, borderRadius: 12, objectFit: "cover" }} />
              ) : null}
              <div style={{ display: "flex", gap: 16, marginTop: 8, paddingTop: 8, borderTop: "1px solid rgba(128,128,128,0.2)" }}>
                <button
                  type="button"
                  onClick={() => onChange(likeSocialPost(state, post.id))}
                  style={{ background: "none", border: "none", color: state.flags[`social_liked:${post.id}`] === true ? "#E85D8C" : muted, font: "inherit", fontSize: 14, cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}
                >
                  <HeartGlyph filled={state.flags[`social_liked:${post.id}`] === true} />
                  <span>{getLikeCount(state, post.id)}</span>
                </button>
                <span style={{ color: muted, fontSize: 13 }}>{post.comments} comments</span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

type SocialPost = {
  id: string;
  who: string;
  name: string;
  time: string;
  text: string;
  image?: string;
  likes: number;
  liked: boolean;
  comments: number;
};

// Deterministic pseudo-random generator seeded by string
function seededRandom(seed: string): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) - hash) + seed.charCodeAt(i);
    hash |= 0;
  }
  // Return value between 0 and 1
  return (Math.abs(hash) % 1000000) / 1000000;
}

function generateSocialPosts(state: StoryState): SocialPost[] {
  const posts: SocialPost[] = [];
  const dayIdx = dayIndex(state.month, state.day);

  // Guaranteed posts from met people (excluding system contacts)
  for (const personId of state.met) {
    if (personId === "mom" || personId === "ellis" || personId === "dana") continue;
    const person = PEOPLE[personId as keyof typeof PEOPLE];
    if (!person) continue;
    const bond = state.bonds[personId] ?? startBond();

    // Always generate at least one post per person per day
    // Use deterministic seed for this person + day
    const seed = `${personId}:${dayIdx}:main`;
    const post = generatePersonPost(personId, person.name, bond, state, dayIdx, seededRandom(seed));
    if (post) posts.push(post);

    // Extra posts based on bond level (higher bond = more posts)
    const extraPosts = Math.min(2, bond.status + bond.level - 1);
    for (let i = 0; i < extraPosts; i++) {
      const extraSeed = `${personId}:${dayIdx}:extra:${i}`;
      if (seededRandom(extraSeed) < 0.4) {
        const extraPost = generatePersonPost(personId, person.name, bond, state, dayIdx, seededRandom(extraSeed + ":content"));
        if (extraPost) posts.push(extraPost);
      }
    }
  }

  // Sort by time (newest first)
  return posts.sort((a, b) => b.time.localeCompare(a.time));
}

function generatePersonPost(who: string, name: string, bond: Bond, state: StoryState, dayIdx: number, rand: number): SocialPost | null {
  const templates: { text: string; image?: string; weight: number }[] = [];

  // Common posts
  templates.push({ text: "Just taking it one day at a time ☕", weight: 2 });
  templates.push({ text: "The city looks different this time of year...", weight: 2 });

  // Character-specific posts
  if (who === "marlowe") {
    templates.push({ text: "Tested a new cinnamon swirl recipe today. The kitchen smells incredible 🍞", weight: 3 });
    templates.push({ text: "Early morning bake shift. There's something peaceful about the cafe at 5am.", weight: 2 });
    templates.push({ text: "Coffee and a good book. Perfect morning.", image: asset("art/backgrounds/bg_interior.webp"), weight: 2 });
  } else if (who === "wren") {
    templates.push({ text: "Found the most fascinating letter from 1911 in the atlas section today 📚", weight: 3 });
    templates.push({ text: "Rainy days are for reading. Currently three books deep.", weight: 2 });
    templates.push({ text: "The library's quiet room has the best light in the afternoon.", image: asset("art/backgrounds/bg_library.webp"), weight: 2 });
  } else if (who === "saoirse") {
    templates.push({ text: "Wrote a new song last night. Might play it at the Lantern this Thursday 🎸", weight: 3 });
    templates.push({ text: "Practice makes... progress. Slowly getting there.", weight: 2 });
    templates.push({ text: "The shore at night hits different. Just waves and stars.", image: asset("art/backgrounds/bg_lantern.webp"), weight: 2 });
  } else if (who === "vera") {
    templates.push({ text: "Hit a new PR on deadlifts today. The grind is worth it 💪", weight: 3 });
    templates.push({ text: "Monday gym crew showing up strong. Consistency > intensity.", weight: 2 });
    templates.push({ text: "Form check: if it doesn't challenge you, it doesn't change you.", image: asset("art/backgrounds/bg_gym.webp"), weight: 2 });
  } else if (who === "lucia") {
    templates.push({ text: "Made too much arrabbiata again. Who wants a bowl? 🍝", weight: 3 });
    templates.push({ text: "The kiddo fell asleep in the sauce pan. Parenting is wild.", weight: 2 });
    templates.push({ text: "Sauce simmering since noon. The apartment smells like home.", image: asset("art/backgrounds/bg_park.webp"), weight: 2 });
  }

  // Location-based posts
  const recentVisit = state.flags[`visited:${who}:${state.month}-${state.day}`];
  if (recentVisit) {
    const loc = locationById(recentVisit as string);
    if (loc) {
      templates.push({ text: `Great time at ${loc.name} today!`, image: loc.scene && "src" in loc.scene ? loc.scene.src : undefined, weight: 3 });
    }
  }

  // Pick a post based on weights (deterministic)
  const totalWeight = templates.reduce((sum, t) => sum + t.weight, 0);
  let roll = rand * totalWeight;
  let selected = templates[0];
  for (const t of templates) {
    roll -= t.weight;
    if (roll <= 0) { selected = t; break; }
  }

  // Generate time (earlier today or yesterday) - deterministic
  const hoursAgo = Math.floor(rand * 12) + 1;
  const timeStr = `${hoursAgo}h ago`;

  // Likes based on bond (deterministic)
  const baseLikes = Math.floor(rand * 8) + 3;
  const bondBonus = Math.floor(bond.status * 1.5) + (bond.level - 1);
  const likes = baseLikes + bondBonus;

  // Deterministic post ID
  const idSeed = `${who}:${dayIdx}:${rand.toFixed(6)}`;
  let idHash = 0;
  for (let i = 0; i < idSeed.length; i++) {
    idHash = ((idHash << 5) - idHash) + idSeed.charCodeAt(i);
    idHash |= 0;
  }
  const postId = `social:${who}:${dayIdx}:${Math.abs(idHash).toString(36).slice(0, 6)}`;

  // Check if already liked (using same key format as likeSocialPost)
  const likedKey = `social_liked:${postId}`;
  const liked = state.flags[likedKey] === true;

  // Deterministic comments count
  const comments = Math.floor(rand * 4);

  return {
    id: postId,
    who,
    name,
    time: timeStr,
    text: selected.text,
    image: selected.image,
    likes,
    liked,
    comments,
  };
}

function likeSocialPost(state: StoryState, postId: string): StoryState {
  // Use full postId for like tracking (per-post, not per-person-per-day)
  const likedKey = `social_liked:${postId}`;

  // Extract who from postId for bond grant
  const parts = postId.split(":");
  if (parts.length < 2) return state;
  const who = parts[1];

  if (state.flags[likedKey] === true) {
    // Unlike - remove like, reduce bond
    const granted = grant(state, who, -1);
    const { [likedKey]: _, ...remainingFlags } = granted.flags;
    return { ...granted, flags: remainingFlags };
  }

  // Like - add like, grant bond
  const granted = grant(state, who, 1);
  return { ...granted, flags: { ...granted.flags, [likedKey]: true } };
}

// Get current like count for a post (base likes + 1 if liked by player)
function getLikeCount(state: StoryState, postId: string): number {
  const likedKey = `social_liked:${postId}`;
  const baseLikes = getBaseLikeCount(postId);
  return baseLikes + (state.flags[likedKey] === true ? 1 : 0);
}

// Compute base like count deterministically from postId
function getBaseLikeCount(postId: string): number {
  // Same deterministic calculation as in generatePersonPost
  const parts = postId.split(":");
  if (parts.length < 4) return 0;
  const who = parts[1];
  const dayIdx = parseInt(parts[2], 10);
  // Recreate the same seed to get the same rand value
  const idSeed = `${who}:${dayIdx}:main`;
  let hash = 0;
  for (let i = 0; i < idSeed.length; i++) {
    hash = ((hash << 5) - hash) + idSeed.charCodeAt(i);
    hash |= 0;
  }
  const rand = (Math.abs(hash) % 1000000) / 1000000;
  // This matches the baseLikes calculation in generatePersonPost
  return Math.floor(rand * 8) + 3;
}

function HeartGlyph({ filled }: { filled: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" style={{ display: "block" }}>
      <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.4A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={filled ? 0 : 1.8} />
    </svg>
  );
}

function SocialProfile({ state, muted, card, profileId, onBack, onChange }: { state: StoryState; muted: string; card: CSSProperties; profileId: string; onBack: () => void; onChange: (next: StoryState) => void }) {
  const person = PEOPLE[profileId as keyof typeof PEOPLE];
  const bond = state.bonds[profileId] ?? startBond();
  const relationshipLabel = bondLabel(profileId, bond, state.flags);
  const posts = generateSocialPosts(state).filter((p) => p.who === profileId);
  const postCount = posts.length;
  const likesGiven = Object.keys(state.flags).filter((k) => k.startsWith(`social_liked:`) && k.includes(profileId)).length;

  // Image zoom state. Hooks stay above the early return.
  const [zoomedImage, setZoomedImage] = useState<{ src: string; alt: string; type: "cover" | "profile" } | null>(null);

  if (!person) return null;

  // Character-specific bio and details
  const bios: Record<string, { bio: string; location: string; joined: string; website?: string }> = {
    marlowe: { bio: "Baker @ Cozy Cup Café. Early riser, night owl, cinnamon enthusiast. 🍞☕", location: "Cozy Cup Café", joined: "Sep 2023", website: "cozycupcafe.local/marlowe" },
    wren: { bio: "Librarian. Letter enthusiast. Atlas section regular. 📚✉️", location: "City Library", joined: "Sep 2023", website: "citylibrary.local/wren" },
    saoirse: { bio: "Musician. Lantern Room regular. Shore walker. 🎸🌊", location: "Lantern Room / Shore", joined: "Oct 2023", website: "lanternroom.local/saoirse" },
    vera: { bio: "Gym rat. Form > weight. Harbor Gym mornings. 💪", location: "Harbor Gym", joined: "Sep 2023", website: "harborgym.local/vera" },
    lucia: { bio: "Chef. Mom. Sauce simmering since noon. 🍝👶", location: "Casa Viola / Home", joined: "Nov 2023", website: "casaviola.local/lucia" },
  };

  const info = bios[profileId] ?? { bio: "New in town.", location: "Unknown", joined: "Dec 2023" };

  // Character-specific cover photos based on their usual location
  const coverPhotos: Record<string, string> = {
    marlowe: asset("art/backgrounds/bg_interior.webp"),
    wren: asset("art/backgrounds/bg_library.webp"),
    saoirse: asset("art/backgrounds/bg_lantern.webp"),
    vera: asset("art/backgrounds/bg_gym.webp"),
    lucia: asset("art/backgrounds/bg_italian.webp"),
  };

  const coverSrc = coverPhotos[profileId] ?? asset("art/backgrounds/bg_lantern.webp");
  const profileArt = profileId === "marlowe" || profileId === "wren" || profileId === "saoirse" || profileId === "vera" || profileId === "lucia" ? closeArt(profileId, "neutral") : null;
  const profileSrc = profileArt ?? coverPhotos[profileId] ?? asset("art/backgrounds/bg_lantern.webp");

  const savedId = zoomedImage ? `social:${profileId}:${zoomedImage.type}` : "";
  const alreadySaved = state.photos.some((photo) => photo.id === savedId);
  const handleSavePhoto = () => {
    if (!zoomedImage || alreadySaved) return;
    onChange({ ...state, photos: [...state.photos, { id: savedId, src: zoomedImage.src, alt: zoomedImage.alt, month: state.month, day: state.day, slot: state.slot }] });
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 0, marginTop: 0 }}>
      {/* Header with cover photo */}
      <div style={{ position: "relative", height: 160 }}>
        <button
          type="button"
          onClick={() => setZoomedImage({ src: coverPhotos[profileId] ?? asset("art/backgrounds/bg_lantern.webp"), alt: `${person.name}'s cover photo`, type: "cover" })}
          style={{ width: "100%", height: "100%", background: "none", border: "none", padding: 0, cursor: "pointer" }}
        >
          <img
            src={coverPhotos[profileId] ?? asset("art/backgrounds/bg_lantern.webp")}
            alt=""
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </button>
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, background: "linear-gradient(180deg, transparent, rgba(0,0,0,0.7))", padding: "120px 16px 16px" }}>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 16 }}>
            <button
              type="button"
              onClick={() => setZoomedImage({ src: profileSrc, alt: `${person.name}'s profile photo`, type: "profile" })}
              style={{ padding: 0, border: "none", background: "none", cursor: "pointer" }}
            >
              <Face id={profileId} size={88} initial={person.name[0]} />
            </button>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "flex-end", gap: 12 }}>
                <strong style={{ fontSize: 28, color: "#fff" }}>{person.name}</strong>
                <span style={{ color: "rgba(255,255,255,0.8)", fontSize: 14 }}>{info.location}</span>
              </div>
              <div style={{ color: "rgba(255,255,255,0.9)", fontSize: 13, marginTop: 4 }}>
                {postCount} posts · {likesGiven} likes given · Joined {info.joined}
              </div>
            </div>
          </div>
        </div>
      </div>
      {zoomedImage ? (
        <div role="dialog" aria-label={zoomedImage.alt} style={{ position: "fixed", inset: 0, zIndex: 50, background: "#000", color: "#fff", display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 12px 8px" }}>
            <button type="button" aria-label="Close photo" onClick={() => setZoomedImage(null)} style={{ width: 44, height: 44, borderRadius: 22, border: "none", background: "rgba(60,60,64,0.9)", color: "#fff", fontSize: 28, lineHeight: 1, cursor: "pointer", padding: 0 }}>
              ‹
            </button>
            <span style={{ fontWeight: 600 }}>{zoomedImage.alt}</span>
            <span style={{ width: 44 }} />
          </div>
          <div style={{ flex: "1 1 auto", minHeight: 0, position: "relative" }}>
            <img src={zoomedImage.src} alt={zoomedImage.alt} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain" }} />
          </div>
          <div style={{ display: "flex", justifyContent: "center", padding: "12px 16px 20px" }}>
            <button
              type="button"
              disabled={alreadySaved}
              onClick={handleSavePhoto}
              style={{ borderRadius: 22, border: "none", padding: "12px 24px", background: alreadySaved ? "rgba(60,60,64,0.9)" : "#0A84FF", color: "#fff", font: "inherit", fontWeight: 600, cursor: alreadySaved ? "default" : "pointer" }}
            >
              {alreadySaved ? "Saved to Photos" : "Save to Photos"}
            </button>
          </div>
        </div>
      ) : null}

      {/* Bio section */}
      <div style={{ padding: "16px", borderBottom: "1px solid rgba(128,128,128,0.15)" }}>
        <p style={{ margin: 0, lineHeight: 1.5 }}>{info.bio}</p>
        {info.website && <span style={{ color: "#E85D8C", fontSize: 13 }}>{info.website}</span>}
      </div>

      {/* Stats row */}
      <div style={{ display: "flex", padding: "12px 16px", borderBottom: "1px solid rgba(128,128,128,0.15)" }}>
        <button type="button" onClick={onBack} style={{ flex: 1, background: "none", border: "none", color: "#E85D8C", font: "inherit", fontSize: 14, cursor: "pointer" }}>
          Back to Feed
        </button>
        <div style={{ flex: 1, textAlign: "center", color: muted, fontSize: 13 }}>
          <div style={{ fontWeight: 600, color: "inherit" }}>{relationshipLabel}</div>
          <div>Relationship</div>
        </div>
        <div style={{ flex: 1, textAlign: "right", color: muted, fontSize: 13 }}>
          <div style={{ fontWeight: 600, color: "inherit" }}>{bond.level}</div>
          <div>Bond Level</div>
        </div>
      </div>

      {/* Posts */}
      <div style={{ flex: 1, overflowY: "auto" }}>
        <div style={{ padding: "12px 16px", fontWeight: 600, color: "inherit" }}>Posts</div>
        {posts.length === 0 ? (
          <div style={{ padding: "24px", textAlign: "center", color: muted }}>
            No posts yet.
          </div>
        ) : (
          posts.map((post) => (
            <div key={post.id} style={{ ...card, margin: "12px 16px", cursor: "default" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                <Face id={profileId} size={32} initial={person.name[0]} />
                <strong>{person.name}</strong>
                <span style={{ color: muted, fontSize: 12, marginLeft: "auto" }}>{post.time}</span>
              </div>
              <p style={{ margin: "4px 0 8px" }}>{post.text}</p>
              {post.image ? (
                <img src={post.image} alt={person.name} style={{ width: "100%", maxHeight: 240, borderRadius: 8, objectFit: "cover" }} />
              ) : null}
              <div style={{ display: "flex", gap: 16, marginTop: 8, paddingTop: 8, borderTop: "1px solid rgba(128,128,128,0.15)" }}>
                <button
                  type="button"
                  onClick={() => onChange(likeSocialPost(state, post.id))}
                  style={{ background: "none", border: "none", color: post.liked ? "#E85D8C" : muted, font: "inherit", fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}
                >
                  <HeartGlyph filled={state.flags[`social_liked:${post.id}`] === true} />
                  <span>{getLikeCount(state, post.id)}</span>
                </button>
                <span style={{ color: muted, fontSize: 12 }}>{post.comments} comments</span>
              </div>
            </div>
          ))
        )}
      </div>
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

function wallpaperFor(look: PhoneLook, dark: boolean): string {
  if (look.wallpaper === "harbor") return "linear-gradient(165deg, #6FA8C9, #F4E4C4 55%, #E7B48A)";
  if (look.wallpaper === "dusk") return "linear-gradient(165deg, #241E40, #6A4A6A 48%, #C47A6A)";
  if (look.wallpaper === "linen") return "linear-gradient(180deg, #F7F1E8, #E4D0BC)";
  return dark
    ? "radial-gradient(circle at 20% 8%, rgba(255,255,255,0.18), transparent 42%), linear-gradient(165deg, #1A3A4A, #3A261C 72%)"
    : "radial-gradient(circle at 18% 10%, rgba(255,255,255,0.75), transparent 36%), linear-gradient(165deg, #8ECAE6, #F4E4C4 50%, #E39B78)";
}

function TypingDots() {
  return (
    <span aria-label="typing" style={{ display: "inline-flex", gap: 4 }}>
      {[0, 1, 2].map((dot) => (
        <span key={dot} style={{ width: 7, height: 7, borderRadius: 7, background: "#C7C7CC", animation: "cozy-type 1.1s infinite", animationDelay: `${dot * 0.15}s` }} />
      ))}
    </span>
  );
}

function photoDay(photo: { month: number; day: number }, now: { month: number; day: number }): string {
  const diff = dayIndex(now.month, now.day) - dayIndex(photo.month, photo.day);
  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  return `${MONTH_LABEL[photo.month] ?? "?"} ${photo.day}`;
}

function PhotosApp({ state, muted, onChange }: { state: StoryState; muted: string; onChange: (next: StoryState) => void }) {
  const [viewIds, setViewIds] = useState<string[] | null>(null);
  const [current, setCurrent] = useState<string | null>(null);
  const [album, setAlbum] = useState<"all" | "favorites">("all");
  const [note, setNote] = useState<string | null>(null);
  const shown = album === "favorites" ? state.photos.filter((item) => item.favorite) : state.photos;
  const tab = (id: "all" | "favorites", label: string) => (
    <button
      type="button"
      aria-pressed={album === id}
      onClick={() => setAlbum(id)}
      style={{ flex: 1, borderRadius: 14, border: album === id ? "2px solid currentColor" : "1px solid rgba(128,128,128,0.4)", background: album === id ? "rgba(196,122,58,0.18)" : "transparent", color: "inherit", font: "inherit", padding: "6px 10px", cursor: "pointer" }}
    >
      {label}
    </button>
  );
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 8 }}>
      <button
        type="button"
        onClick={() => {
          const next = takePhoto(state);
          if (next === state) setNote("Nothing to photograph here.");
          else {
            setNote(null);
            onChange(next);
          }
        }}
        style={sceneChoice(false)}
      >
        Take photo
      </button>
      {note ? <p style={{ margin: 0, color: muted }}>{note}</p> : null}
      <div style={{ display: "flex", gap: 6 }}>
        {tab("all", "All Photos")}
        {tab("favorites", "Favorites")}
      </div>
      {shown.length === 0 ? <p style={{ color: muted }}>{album === "favorites" ? "No favorites yet. Open a photo and tap the heart." : "No photos yet."}</p> : null}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 4 }}>
        {shown.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-label={item.alt}
            onClick={() => {
              setViewIds(shown.map((entry) => entry.id));
              setCurrent(item.id);
            }}
            style={{ padding: 0, border: "none", background: "#111", aspectRatio: "1", cursor: "pointer", position: "relative" }}
          >
            <img src={item.src} alt={item.alt} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            {item.favorite ? <span aria-hidden="true" style={{ position: "absolute", left: 4, bottom: 2, color: "#fff", fontSize: 14, textShadow: "0 1px 3px rgba(0,0,0,0.8)" }}>♥</span> : null}
          </button>
        ))}
      </div>
      {viewIds && current ? (
        <PhotoViewer
          state={state}
          ids={viewIds}
          current={current}
          onCurrent={setCurrent}
          onClose={() => {
            setViewIds(null);
            setCurrent(null);
          }}
          onChange={onChange}
        />
      ) : null}
    </div>
  );
}

function PhotoViewer({
  state,
  ids,
  current,
  onCurrent,
  onClose,
  onChange,
}: {
  state: StoryState;
  ids: string[];
  current: string;
  onCurrent: (id: string) => void;
  onClose: () => void;
  onChange: (next: StoryState) => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const startX = useRef<number | null>(null);
  const strip = useRef<HTMLDivElement | null>(null);
  const items = ids.map((id) => state.photos.find((item) => item.id === id)).filter((item): item is NonNullable<typeof item> => Boolean(item));
  const index = Math.max(0, items.findIndex((item) => item.id === current));
  const photo = items[index];
  const go = (step: number) => {
    const target = items[index + step];
    if (target) {
      setConfirming(false);
      onCurrent(target.id);
    }
  };
  useEffect(() => {
    if (!photo) onClose();
  }, [photo]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") go(-1);
      if (event.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  useEffect(() => {
    const node = strip.current?.querySelector<HTMLElement>('[aria-current="true"]');
    node?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [current]);
  if (!photo) return null;
  const round: CSSProperties = { width: 44, height: 44, borderRadius: 22, border: "none", background: "rgba(60,60,64,0.9)", color: "#fff", fontSize: 22, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", padding: 0 };
  const remove = () => {
    const after = items[index + 1] ?? items[index - 1];
    onChange(deletePhoto(state, photo.id));
    setConfirming(false);
    if (after) onCurrent(after.id);
    else onClose();
  };
  return (
    <div role="dialog" aria-label="Photo" style={{ position: "fixed", inset: 0, zIndex: 50, background: "#000", color: "#fff", display: "flex", flexDirection: "column", fontFamily: theme.font.family }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 12px 8px" }}>
        <button type="button" aria-label="Back to photos" onClick={onClose} style={round}>
          ‹
        </button>
        <div style={{ background: "rgba(60,60,64,0.9)", borderRadius: 22, padding: "6px 22px", textAlign: "center", lineHeight: 1.2 }}>
          <div style={{ fontWeight: 600, fontSize: 16 }}>{photoDay(photo, state)}</div>
          <div style={{ fontSize: 13, opacity: 0.85 }}>{CLOCK_FACE[photo.slot] ?? SLOT_LABEL[photo.slot]}</div>
        </div>
        <span style={{ width: 44 }} />
      </div>
      <div
        onPointerDown={(event) => {
          startX.current = event.clientX;
        }}
        onPointerUp={(event) => {
          if (startX.current === null) return;
          const dx = event.clientX - startX.current;
          startX.current = null;
          if (dx > 50) go(-1);
          else if (dx < -50) go(1);
        }}
        onPointerCancel={() => {
          startX.current = null;
        }}
        style={{ flex: "1 1 auto", minHeight: 0, position: "relative", touchAction: "pan-y", userSelect: "none" }}
      >
        <img src={photo.src} alt={photo.alt} draggable={false} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain" }} />
        {photo.sprite ? <img src={photo.sprite} alt="" draggable={false} style={{ position: "absolute", left: "50%", bottom: 0, transform: "translateX(-50%)", height: "46%", width: "auto" }} /> : null}
      </div>
      <div ref={strip} style={{ flex: "0 0 auto", display: "flex", gap: 4, overflowX: "auto", padding: "8px 12px" }}>
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-label={item.alt}
            aria-current={item.id === photo.id ? "true" : undefined}
            onClick={() => {
              setConfirming(false);
              onCurrent(item.id);
            }}
            style={{ flex: "0 0 auto", width: 40, height: 52, padding: 0, border: item.id === photo.id ? "2px solid #fff" : "2px solid transparent", borderRadius: 4, background: "#111", cursor: "pointer", overflow: "hidden", opacity: item.id === photo.id ? 1 : 0.65 }}
          >
            <img src={item.src} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </button>
        ))}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 16px 18px" }}>
        <span style={{ width: 52 }} />
        <button
          type="button"
          aria-label={photo.favorite ? "Remove from Favorites" : "Add to Favorites"}
          aria-pressed={Boolean(photo.favorite)}
          onClick={() => onChange(togglePhotoFavorite(state, photo.id))}
          style={{ ...round, width: 64, borderRadius: 26, color: photo.favorite ? "#FF4D6D" : "#fff", fontSize: 28 }}
        >
          {photo.favorite ? "♥" : "♡"}
        </button>
        <button type="button" aria-label="Delete photo" onClick={() => setConfirming(true)} style={{ ...round, width: 52, height: 52, borderRadius: 26, fontSize: 20 }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6" />
          </svg>
        </button>
      </div>
      {confirming ? (
        <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
          <div style={{ background: "#2C2C2E", borderRadius: 16, padding: 18, width: "min(300px, 100%)", display: "flex", flexDirection: "column", gap: 10, textAlign: "center" }}>
            <strong>Delete this photo?</strong>
            <span style={{ color: "#C7C7CC", fontSize: 14 }}>It will be removed from All Photos and Favorites.</span>
            <button type="button" onClick={remove} style={{ border: "none", borderRadius: 12, padding: "10px 12px", background: "#FF3B30", color: "#fff", font: "inherit", cursor: "pointer" }}>
              Delete
            </button>
            <button type="button" onClick={() => setConfirming(false)} style={{ border: "none", borderRadius: 12, padding: "10px 12px", background: "#3A3A3C", color: "#fff", font: "inherit", cursor: "pointer" }}>
              Cancel
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function SettingsApp({
  state,
  look,
  muted,
  onChange,
}: {
  state: StoryState;
  look: PhoneLook;
  muted: string;
  onChange: (next: StoryState) => void;
}) {
  const row = (label: string, key: keyof PhoneLook, options: { id: string; label: string }[]) => (
    <div key={key} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <strong>{label}</strong>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {options.map((option) => {
          const on = look[key] === option.id;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(setPhoneLook(state, { [key]: option.id } as Partial<PhoneLook>))}
              style={{ borderRadius: 14, border: on ? "2px solid currentColor" : "1px solid rgba(128,128,128,0.4)", background: on ? "rgba(196,122,58,0.18)" : "transparent", color: "inherit", font: "inherit", padding: "6px 10px", cursor: "pointer" }}
            >
              {option.label}
            </button>
          );
        })}
      </div>
      <span style={{ color: muted, fontSize: 12 }}>{key === "text" ? "Text size changes the message bubbles." : ""}</span>
    </div>
  );
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 8 }}>
      {row("Wallpaper", "wallpaper", [
        { id: "gradient", label: "Gradient" },
        { id: "harbor", label: "Harbor" },
        { id: "dusk", label: "Dusk" },
        { id: "linen", label: "Linen" },
      ])}
      {row("Bubble color", "bubble", [
        { id: "blue", label: "Blue" },
        { id: "green", label: "Green" },
        { id: "amber", label: "Amber" },
        { id: "rose", label: "Rose" },
      ])}
      {row("Accent", "accent", [
        { id: "amber", label: "Amber" },
        { id: "blue", label: "Blue" },
        { id: "green", label: "Green" },
        { id: "rose", label: "Rose" },
      ])}
      {row("Text size", "text", [
        { id: "small", label: "Small" },
        { id: "regular", label: "Regular" },
        { id: "large", label: "Large" },
      ])}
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
