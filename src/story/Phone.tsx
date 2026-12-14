import type { CSSProperties } from "react";
import { closeArt, sceneChoice, sceneColors, scenePrimary } from "../game/scene";
import { theme } from "../game/theme";
import { POINTS_PER_LEVEL, bondLabel, startBond } from "./data/bonds";
import { PEOPLE } from "./data/people";
import { RENT } from "./data/rent";
import { listMail, payRent, readPerson, rentStatus, replyToThread, startText, textedToday, unreadCount } from "./logic";
import { topicsFor } from "./data/topics";
import { withTone } from "./marks";
import { fill } from "./pronouns";
import { SLOT_LABEL, formatWhen } from "./time";

const CLOCK: Record<string, string> = {
  earlyMorning: "6:40",
  morning: "9:15",
  noon: "12:05",
  afternoon: "3:20",
  evening: "7:10",
  night: "10:45",
};
import type { StoryState } from "./types";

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
}: {
  dark: boolean;
  state: StoryState;
  app: "home" | "contacts" | "messages" | "thread" | "rent" | "contact";
  threadId: string | null;
  contactId: string | null;
  onApp: (app: "home" | "contacts" | "messages" | "rent" | "contact") => void;
  onThread: (id: string) => void;
  onContact: (id: string) => void;
  onChange: (next: StoryState) => void;
  onClose: () => void;
}) {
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
  const apps: { id: "messages" | "contacts" | "rent"; label: string; glyph: string; badge?: number }[] = [
    { id: "messages", label: "Messages", glyph: "✉", badge: unread },
    { id: "contacts", label: "Contacts", glyph: "person", badge: 0 },
    { id: "rent", label: "Rent", glyph: "$", badge: 0 },
  ];
  return (
    <div
      role="dialog"
      aria-label="Phone"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 40,
        background: "rgba(12, 8, 6, 0.55)",
        display: "grid",
        placeItems: "center",
        padding: 16,
      }}
    >
      <div
        style={{
          width: "min(390px, 100%)",
          height: "min(760px, 100%)",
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
            background: page,
            color: ink,
            fontFamily: theme.font.family,
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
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
          <div style={{ flex: 1, overflowY: "auto", padding: "0 14px 12px", background: app === "home" ? (dark ? "radial-gradient(circle at 20% 8%, rgba(255,255,255,0.18), transparent 42%), linear-gradient(165deg, #1A3A4A, #3A261C 72%)" : "radial-gradient(circle at 18% 10%, rgba(255,255,255,0.75), transparent 36%), linear-gradient(165deg, #8ECAE6, #F4E4C4 50%, #E39B78)") : undefined }}>
      {app !== "home" ? (
        <button
          type="button"
          onClick={() => onApp(app === "thread" ? "messages" : app === "contact" ? "contacts" : "home")}
          style={{ ...textLink(accent), alignSelf: "flex-start" }}
        >
          ‹ {app === "thread" ? "Messages" : app === "contact" ? "Contacts" : "Home"}
        </button>
      ) : null}
      {app === "home" ? (
        <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 420 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginTop: 12 }}>
            {apps.map((item) => (
              <button key={item.id} type="button" onClick={() => onApp(item.id)} style={iconButton}>
                <span style={{ ...iconFace, background: item.id === "rent" ? "#34C759" : item.id === "messages" ? "#34C759" : "#8E8E93", color: "#fff" }}>
                  {item.glyph === "person" ? <PersonGlyph /> : item.glyph}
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
            {apps.map((item) => (
              <button key={`dock-${item.id}`} type="button" onClick={() => onApp(item.id)} style={iconButton}>
                <span style={{ ...iconFace, background: item.id === "contacts" ? "#8E8E93" : "#34C759", color: "#fff" }}>
                  {item.glyph === "person" ? <PersonGlyph /> : item.glyph}
                  {item.badge ? <span style={badgeStyle}>{item.badge}</span> : null}
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : null}
      {app === "contacts" ? <Contacts state={state} muted={muted} accent={accent} card={card} onContact={onContact} /> : null}
      {app === "contact" && contactId ? (
        <ContactDetail dark={dark} state={state} muted={muted} accent={accent} card={card} contactId={contactId} onThread={onThread} />
      ) : null}
      {app === "messages" ? (
        <Messages state={state} muted={muted} accent={accent} card={card} onThread={onThread} />
      ) : null}
      {app === "rent" ? <RentApp dark={dark} state={state} muted={muted} card={card} onChange={onChange} /> : null}
      {app === "thread" && threadId ? (
        <ThreadView dark={dark} state={state} threadId={threadId} onChange={onChange} />
      ) : null}
      <span style={{ display: "none" }}>{c.text}</span>
          </div>
        </div>
      </div>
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
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
      {state.met.map((id) => {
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
  dark,
  state,
  muted,
  accent,
  card,
  contactId,
  onThread,
}: {
  dark: boolean;
  state: StoryState;
  muted: string;
  accent: string;
  card: CSSProperties;
  contactId: string;
  onThread: (id: string) => void;
}) {
  const person = PEOPLE[contactId as keyof typeof PEOPLE];
  if (!person) return null;
  const bond = state.bonds[contactId] ?? startBond();
  const sprite = contactId === "marlowe" || contactId === "wren" || contactId === "saoirse" || contactId === "vera" || contactId === "lucia" ? closeArt(contactId, "neutral") : null;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 12 }}>
      {sprite ? (
        <img src={sprite} alt="" style={{ width: 160, alignSelf: "center", borderRadius: 16 }} />
      ) : (
        <div
          aria-hidden="true"
          style={{
            width: 96,
            height: 96,
            alignSelf: "center",
            borderRadius: 48,
            display: "grid",
            placeItems: "center",
            background: dark ? "#3B2C22" : "#E7D3C0",
            color: accent,
            fontSize: 36,
            fontWeight: 600,
          }}
        >
          {person.name.slice(0, 1)}
        </div>
      )}
      <div style={{ ...card, cursor: "default" }}>
        <strong>{person.name}</strong>
        <span style={{ display: "block", color: muted, marginTop: 4 }}>{person.phone}</span>
        <span style={{ display: "block", marginTop: 8 }}>{bondLabel(contactId, bond, state.flags)}</span>
        <span style={{ display: "block", color: muted, marginTop: 4 }}>Level {bond.level} of 5</span>
        <span style={{ display: "flex", gap: 6, marginTop: 8 }} aria-label={`Level ${bond.level} of 5`}>
          {[1, 2, 3, 4, 5].map((n) => {
            const filled = n < bond.level;
            const current = n === bond.level;
            return (
              <span
                key={n}
                style={{
                  width: 16,
                  height: 16,
                  borderRadius: 99,
                  boxSizing: "border-box",
                  border: `2px solid ${accent}`,
                  background: filled ? accent : current && bond.points > 0 ? accent : "transparent",
                  opacity: current && bond.points > 0 && bond.points < POINTS_PER_LEVEL ? 0.45 : 1,
                }}
              />
            );
          })}
        </span>
      </div>
      <button type="button" onClick={() => onThread(contactId)} style={scenePrimary(dark)}>
        Messages
      </button>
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
  if (!person) return null;
  const lines = state.chat[threadId] ?? [];
  const open = [...listMail(state)].reverse().find((item) => item.who === threadId && item.replies?.length && !state.inbox[item.id]?.replyId);
  const topics = textedToday(state, threadId) ? [] : topicsFor(threadId as keyof typeof PEOPLE, state.bonds[threadId] ?? startBond());
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
      {lines.length === 0 ? <p style={{ color: mutedFrom(dark) }}>No messages yet. You can start one.</p> : null}
      {lines.map((line) => (
        <Bubble key={line.id} dark={dark} mine={line.from === "you"} text={fill(line.text, state.player)} />
      ))}
      {open?.replies?.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onChange(replyToThread(readPerson(state, threadId), open.id, item.id))}
          style={sceneChoice(dark)}
        >
          {withTone(item.label, item, "text")}
        </button>
      ))}
      {topics.map((topic) => (
        <button key={topic.id} type="button" onClick={() => onChange(startText(state, threadId, topic.id))} style={sceneChoice(dark)}>
          {withTone(topic.label, topic, "text")}
        </button>
      ))}
    </div>
  );
}

function mutedFrom(dark: boolean): string {
  return dark ? "#D8C3AA" : "#6B5648";
}

function Face({ id }: { id: string }) {
  const art = id === "marlowe" || id === "wren" || id === "saoirse" || id === "vera" || id === "lucia" ? closeArt(id, "neutral") : null;
  if (!art) {
    return (
      <span aria-hidden="true" style={{ width: 44, height: 44, borderRadius: 22, background: "#8E8E93", color: "#fff", display: "grid", placeItems: "center", flex: "0 0 auto" }}>
        <PersonGlyph />
      </span>
    );
  }
  return <img src={art} alt="" style={{ width: 44, height: 44, borderRadius: 22, objectFit: "cover", objectPosition: "center 18%", flex: "0 0 auto" }} />;
}

function PersonGlyph() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="8" r="3.1" fill="currentColor" />
      <path d="M5.2 19.2c1.3-3.3 3.7-4.8 6.8-4.8s5.5 1.5 6.8 4.8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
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

function Bubble({ dark, mine, text }: { dark: boolean; mine: boolean; text: string }) {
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
      {text}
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
