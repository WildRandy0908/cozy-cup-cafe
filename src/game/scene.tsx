import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { asset } from "./asset";
import { theme } from "./theme";

/**
 * The full-screen date layout from chapter mode: a blurred background, a
 * close-up sprite, and a dialogue dock. Story mode imports this so it does
 * not invent a second look. Chapter mode keeps its own copy of these pieces.
 */
export type Expr = "neutral" | "happy" | "awkward";
export type SpeakerId = "marlowe" | "wren" | "saoirse" | "vera" | "lucia";

const CLOSE: Record<SpeakerId, Record<Expr, string>> = {
  marlowe: {
    neutral: asset("art/marlowe/close_neutral.webp"),
    happy: asset("art/marlowe/close_happy.webp"),
    awkward: asset("art/marlowe/close_awkward.webp"),
  },
  wren: {
    neutral: asset("art/wren/close_neutral.webp"),
    happy: asset("art/wren/close_happy.webp"),
    awkward: asset("art/wren/close_awkward.webp"),
  },
  saoirse: {
    neutral: asset("art/saoirse/close_neutral.webp"),
    happy: asset("art/saoirse/close_happy.webp"),
    awkward: asset("art/saoirse/close_awkward.webp"),
  },
  vera: {
    neutral: asset("art/vera/close.webp"),
    happy: asset("art/vera/close.webp"),
    awkward: asset("art/vera/close.webp"),
  },
  lucia: {
    neutral: asset("art/lucia/close.webp"),
    happy: asset("art/lucia/close.webp"),
    awkward: asset("art/lucia/close.webp"),
  },
};

const SPECIES: Record<SpeakerId, string> = { marlowe: "bear", wren: "owl", saoirse: "fox", vera: "wolf", lucia: "rabbit" };
const NAMES: Record<SpeakerId, string> = { marlowe: "Marlowe", wren: "Wren", saoirse: "Saoirse", vera: "Vera", lucia: "Lucia" };

export const CAFE_INTERIOR = {
  src: asset("art/backgrounds/bg_interior.webp"),
  alt: "Inside the cozy café, with wooden shelves, plants and warm pendant lamps",
};
export const CAFE_COUNTER = {
  src: asset("art/backgrounds/bg_counter.webp"),
  alt: "The café counter with a copper espresso machine and a case of pastries",
};
export const ORCHARD_ROWS = {
  src: asset("art/backgrounds/bg_orchard_rows.webp"),
  alt: "Rows of apple trees heavy with red fruit, a wooden ladder and baskets in the golden afternoon light",
};
export const CITY_DAY = {
  src: asset("art/backgrounds/bg_city_day.webp"),
  alt: "The city street in daylight, with shops and trees",
};
export const CITY_EVENING = {
  src: asset("art/backgrounds/bg_city_evening.webp"),
  alt: "The same city street at sunset",
};
export const CITY_NIGHT = {
  src: asset("art/backgrounds/bg_city_night.webp"),
  alt: "The same city street at night",
};
export const BEACH_SHORE = {
  src: asset("art/backgrounds/bg_beach_shore.webp"),
  alt: "The shoreline under a full moon, with silver waves, a lantern on the sand and a glowing path across the water",
};

export function Typewriter({ text, skip, onDone }: { text: string; skip: number; onDone: () => void }) {
  const reduce = typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const chars = Array.from(text);
  const total = chars.length;
  const [n, setN] = useState(reduce ? total : 0);
  const firstSkip = useRef(skip);
  const doneRef = useRef(false);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;
  useEffect(() => {
    if (total === 0) return;
    const start = Date.now();
    const id = setInterval(() => {
      const k = Math.min(total, Math.floor(((Date.now() - start) * 35) / 1000));
      setN((prev: number) => Math.max(prev, k));
      if (k >= total) clearInterval(id);
    }, 33);
    return () => clearInterval(id);
  }, [text]);
  useEffect(() => {
    if (skip !== firstSkip.current) setN(total);
  }, [skip, text]);
  useEffect(() => {
    if (n >= total && !doneRef.current) {
      doneRef.current = true;
      onDoneRef.current();
    }
  }, [n, text]);
  return (
    <>
      <span>{chars.slice(0, n).join("")}</span>
      <span aria-hidden="true" style={{ visibility: "hidden" }}>
        {chars.slice(n).join("")}
      </span>
    </>
  );
}

export function closeArt(who: SpeakerId, expr: Expr = "neutral"): string {
  return CLOSE[who][expr];
}

export function SceneSprite({ who, expr }: { who: SpeakerId; expr: Expr }) {
  const mood = expr === "happy" ? "happy and blushing" : expr === "awkward" ? "looking a little awkward" : "smiling gently";
  const name = NAMES[who];
  return (
    <img
      src={CLOSE[who][expr]}
      alt={`${name} the ${SPECIES[who]}, ${mood}`}
      style={{
        display: "block",
        width: "100%",
        height: "auto",
        aspectRatio: "3 / 5",
        objectFit: "contain",
        filter: "drop-shadow(0 10px 18px rgba(20, 10, 5, 0.35))",
      }}
    />
  );
}

export function SceneStage({
  dark,
  image,
  placeholder,
  speaker,
  figure,
  hud,
  overlay,
  sharp,
  onSkip,
  children,
}: {
  dark: boolean;
  image?: { src: string; alt: string };
  placeholder?: { name: string; from: string; to: string };
  speaker?: { who: SpeakerId; expr: Expr };
  /** A full sprite that isn't one of the three default close-ups. */
  figure?: { src: string; alt: string };
  hud?: ReactNode;
  overlay?: ReactNode;
  /** Map screens keep the photo sharp. Story scenes keep the chapter blur. */
  sharp?: boolean;
  onSkip?: () => void;
  children: ReactNode;
}) {
  const [broken, setBroken] = useState(false);
  useEffect(() => setBroken(false), [image?.src]);
  const showImage = !!image && !broken;
  return (
    <div
      onClick={onSkip}
      style={{
        position: "relative",
        width: "100%",
        height: "100dvh",
        minHeight: 560,
        boxSizing: "border-box",
        overflow: "hidden",
        fontFamily: theme.font.family,
        color: dark ? "#F6EBD9" : "#3A2A22",
        backgroundColor: "#3A2418",
      }}
    >
      <div aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
        {showImage && image ? (
          <div
            style={{
              position: "absolute",
              top: "-3%",
              bottom: "-3%",
              left: "50%",
              transform: "translateX(-50%)",
              height: "106%",
              aspectRatio: "16 / 9",
              filter: sharp ? "none" : "blur(3px)",
            }}
          >
            <img
              src={image.src}
              alt={image.alt}
              onError={() => setBroken(true)}
              style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>
        ) : (
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `linear-gradient(160deg, ${placeholder?.from ?? "#C4A484"}, ${placeholder?.to ?? "#3A2418"})`,
            }}
          />
        )}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: sharp
              ? "linear-gradient(to bottom, rgba(20, 10, 5, 0.12), rgba(20, 10, 5, 0.28))"
              : dark
              ? "linear-gradient(to bottom, rgba(20, 10, 5, 0.34) 0%, rgba(20, 10, 5, 0.22) 35%, rgba(20, 10, 5, 0.40) 70%, rgba(20, 10, 5, 0.62) 100%)"
              : "linear-gradient(to bottom, rgba(36, 20, 12, 0.10) 0%, rgba(36, 20, 12, 0.04) 35%, rgba(36, 20, 12, 0.16) 70%, rgba(36, 20, 12, 0.34) 100%)",
          }}
        />
      </div>
      {!showImage && placeholder ? (
        <div
          style={{
            position: "absolute",
            top: "18%",
            left: 0,
            right: 0,
            textAlign: "center",
            color: "#FFF6EA",
            textShadow: "0 2px 8px rgba(20, 10, 5, 0.45)",
            fontSize: theme.font.heading2.fontSize,
            fontWeight: theme.weight.semibold,
            pointerEvents: "none",
          }}
        >
          {placeholder.name}
        </div>
      ) : null}
      {figure ? (
        <div style={{ position: "absolute", left: "50%", transform: "translateX(-50%)", top: "78px", width: "125%", zIndex: 2, pointerEvents: "none" }}>
          <img src={figure.src} alt={figure.alt} style={{ display: "block", width: "100%", height: "auto", aspectRatio: "3 / 5", objectFit: "contain", filter: "drop-shadow(0 10px 18px rgba(20, 10, 5, 0.35))" }} />
        </div>
      ) : speaker ? (
        <div
          style={{
            position: "absolute",
            left: "50%",
            transform: "translateX(-50%)",
            top: "78px",
            width: "125%",
            zIndex: 2,
            pointerEvents: "none",
          }}
        >
          <SceneSprite who={speaker.who} expr={speaker.expr} />
        </div>
      ) : null}
      {overlay}
      {hud}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 5,
          display: "flex",
          justifyContent: "center",
          padding: "0 12px calc(12px + env(safe-area-inset-bottom))",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: 560,
            maxHeight: "52dvh",
            overflowY: "auto",
            display: "flex",
            flexDirection: "column",
            gap: 8,
            pointerEvents: "auto",
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

export function sceneColors(dark: boolean) {
  return {
    panelBg: dark ? "rgba(34, 22, 15, 0.82)" : "rgba(255, 248, 236, 0.88)",
    panelBorder: dark ? "rgba(224, 168, 104, 0.30)" : "rgba(255, 255, 255, 0.6)",
    text: dark ? "#F6EBD9" : "#3A2A22",
    muted: dark ? "#D8C3AA" : "#6B5648",
    choiceBg: dark ? "rgba(30, 19, 13, 0.80)" : "rgba(255, 248, 236, 0.90)",
    choiceBorder: dark ? "rgba(224, 168, 104, 0.38)" : "rgba(255, 255, 255, 0.7)",
    bubbleBg: dark ? "rgba(255, 246, 232, 0.94)" : "rgba(255, 253, 248, 0.96)",
    primaryBg: dark ? "#E0A868" : "#2E2823",
    primaryText: dark ? "#2A1A10" : "#FFFFFF",
    accent: dark ? "#E0A868" : "#A8653A",
  };
}

export function scenePanel(dark: boolean): CSSProperties {
  const c = sceneColors(dark);
  return {
    width: "100%",
    boxSizing: "border-box",
    borderRadius: 20,
    border: `1px solid ${c.panelBorder}`,
    background: c.panelBg,
    padding: "10px 14px",
    display: "flex",
    flexDirection: "column",
    gap: 6,
    color: c.text,
    boxShadow: "0 8px 24px rgba(20, 10, 5, 0.30)",
    backdropFilter: "blur(12px)",
    WebkitBackdropFilter: "blur(12px)",
  };
}

export function sceneChoice(dark: boolean): CSSProperties {
  const c = sceneColors(dark);
  return {
    display: "block",
    width: "100%",
    textAlign: "center",
    minHeight: 46,
    padding: "11px 18px",
    borderRadius: 26,
    border: `1.5px solid ${c.choiceBorder}`,
    background: c.choiceBg,
    color: c.text,
    fontFamily: "inherit",
    fontSize: theme.font.body1.fontSize,
    lineHeight: theme.font.body1.lineHeight,
    cursor: "pointer",
    boxSizing: "border-box",
    boxShadow: "0 3px 12px rgba(20, 10, 5, 0.22)",
    backdropFilter: "blur(10px)",
    WebkitBackdropFilter: "blur(10px)",
  };
}

export function scenePrimary(dark: boolean): CSSProperties {
  const c = sceneColors(dark);
  return {
    ...sceneChoice(dark),
    background: c.primaryBg,
    color: c.primaryText,
    border: "none",
    fontWeight: theme.weight.medium,
  };
}

export function sceneHud(children: ReactNode): ReactNode {
  return (
    <div
      style={{
        position: "absolute",
        top: "calc(12px + env(safe-area-inset-top))",
        left: 12,
        right: 12,
        zIndex: 5,
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: 8,
      }}
    >
      {children}
    </div>
  );
}

export function scenePill(): CSSProperties {
  return {
    display: "flex",
    alignItems: "center",
    gap: 8,
    minHeight: 36,
    padding: "5px 12px",
    borderRadius: theme.radius.full,
    background: "rgba(28, 17, 10, 0.58)",
    border: "1px solid rgba(255, 236, 210, 0.18)",
    boxShadow: "0 2px 10px rgba(20, 10, 5, 0.25)",
    boxSizing: "border-box",
    color: "#FFF6EA",
    fontWeight: theme.weight.semibold,
    fontSize: theme.font.subtext.fontSize,
  };
}
