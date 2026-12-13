import type { CSSProperties } from "react";
import { sceneChoice, sceneColors, scenePrimary } from "../game/scene";
import { theme } from "../game/theme";
import { PEOPLE } from "./data/people";
import { THREADS } from "./data/threads";
import { readThread, replyToThread, unlockedThreads } from "./logic";
import { fill } from "./pronouns";
import { formatWhen } from "./time";
import type { StoryState } from "./types";

export function PhoneShell({
  dark,
  state,
  app,
  threadId,
  onApp,
  onThread,
  onChange,
  onClose,
}: {
  dark: boolean;
  state: StoryState;
  app: "home" | "contacts" | "messages" | "thread";
  threadId: string | null;
  onApp: (app: "home" | "contacts" | "messages") => void;
  onThread: (id: string) => void;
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
  return (
    <div
      role="dialog"
      aria-label="Phone"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 40,
        background: page,
        color: ink,
        fontFamily: theme.font.family,
        display: "flex",
        flexDirection: "column",
        padding:
          "calc(10px + env(safe-area-inset-top)) 12px calc(12px + env(safe-area-inset-bottom))",
        boxSizing: "border-box",
        overflowY: "auto",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
        <div>
          <div style={{ fontWeight: theme.weight.semibold }}>{formatWhen(state.month, state.day, state.slot)}</div>
          <div style={{ color: muted }}>${state.money}</div>
        </div>
        <button type="button" onClick={onClose} style={{ ...scenePrimary(dark), width: "auto" }}>
          Close
        </button>
      </div>
      {app !== "home" ? (
        <button type="button" onClick={() => onApp(app === "thread" ? "messages" : "home")} style={{ ...textLink(accent), alignSelf: "flex-start" }}>
          ‹ {app === "thread" ? "Messages" : "Phone"}
        </button>
      ) : null}
      {app === "home" ? (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 24 }}>
          <button type="button" onClick={() => onApp("contacts")} style={card}>
            <strong>Contacts</strong>
            <span style={{ display: "block", color: muted, marginTop: 4 }}>{state.met.length} saved</span>
          </button>
          <button type="button" onClick={() => onApp("messages")} style={card}>
            <strong>Messages</strong>
            <span style={{ display: "block", color: muted, marginTop: 4 }}>
              {unlockedThreads(state).filter((t) => !state.inbox[t.id]?.read).length} new
            </span>
          </button>
        </div>
      ) : null}
      {app === "contacts" ? <Contacts state={state} muted={muted} card={card} /> : null}
      {app === "messages" ? (
        <Messages state={state} muted={muted} accent={accent} card={card} onThread={onThread} />
      ) : null}
      {app === "thread" && threadId ? (
        <ThreadView dark={dark} state={state} threadId={threadId} onChange={onChange} />
      ) : null}
      <span style={{ display: "none" }}>{c.text}</span>
    </div>
  );
}

function Contacts({ state, muted, card }: { state: StoryState; muted: string; card: CSSProperties }) {
  if (state.met.length === 0) {
    return <p style={{ color: muted }}>You haven't met anyone yet. People show up here after you do.</p>;
  }
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
      {state.met.map((id) => {
        const person = PEOPLE[id as keyof typeof PEOPLE];
        if (!person) return null;
        return (
          <div key={id} style={{ ...card, cursor: "default" }}>
            <strong>{person.name}</strong>
            <span style={{ display: "block", color: muted, marginTop: 4 }}>{person.phone}</span>
          </div>
        );
      })}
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
  const threads = unlockedThreads(state);
  if (threads.length === 0) {
    return <p style={{ color: muted }}>No messages yet. Someone has to meet you first.</p>;
  }
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
      {threads.map((thread) => {
        const person = PEOPLE[thread.who];
        const entry = state.inbox[thread.id];
        const unread = !entry?.read;
        return (
          <button key={thread.id} type="button" onClick={() => onThread(thread.id)} style={card}>
            <strong>{person.name}</strong>
            {unread ? <span style={{ color: accent }}> · new</span> : null}
            <span style={{ display: "block", color: muted, marginTop: 4 }}>{entry?.replyId ? "You replied" : thread.incoming[0]}</span>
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
  const thread = THREADS.find((item) => item.id === threadId);
  if (!thread) return null;
  const entry = state.inbox[thread.id];
  const reply = thread.replies.find((item) => item.id === entry?.replyId);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
      {thread.incoming.map((text) => (
        <Bubble key={text} dark={dark} mine={false} text={fill(text, state.player)} />
      ))}
      {reply ? (
        <>
          <Bubble dark={dark} mine text={fill(reply.text, state.player)} />
          {(thread.reactions[reply.id] ?? []).map((text) => (
            <Bubble key={text} dark={dark} mine={false} text={fill(text, state.player)} />
          ))}
        </>
      ) : (
        thread.replies.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(replyToThread(readThread(state, thread.id), thread.id, item.id))}
            style={sceneChoice(dark)}
          >
            {item.label}
          </button>
        ))
      )}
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
