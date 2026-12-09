export const STORAGE_KEY = "cozy-cup-cafe.v1";

export type StoredProgress = {
  unlocked?: Record<string, boolean>;
  numbers?: Record<string, boolean>;
  achievements?: Record<string, boolean>;
  facts?: Record<string, boolean>;
  locations?: Record<string, string>;
  records?: Record<string, unknown>;
};

export type StoredGame = {
  v: 1;
  darkMode?: boolean;
  musicOn?: boolean;
  progress?: StoredProgress;
};

export function systemPrefersDark(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function loadPersisted(): StoredGame | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as StoredGame;
    if (!data || data.v !== 1 || typeof data !== "object") return null;
    return data;
  } catch {
    return null;
  }
}

export function savePersisted(data: StoredGame): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Private mode or a full disk: save codes still work.
  }
}
