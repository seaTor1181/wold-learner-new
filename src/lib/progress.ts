// src/lib/progress.ts
export type MasteryLevel = 0 | 1 | 2 | 3;

export interface ItemProgress {
  id: string;           // letter or word key (A..Z)
  xp: number;
  level: MasteryLevel;
  accuracy: number;     // 0..100
  attempts: number;
  correct: number;
  lastSeen?: number;    // epoch ms
}

export interface UserProgress {
  letters: Record<string, ItemProgress>;
  words:   Record<string, ItemProgress>;
  points: number;
  streak: number;
  lastActiveDay?: string; // YYYY-MM-DD
}

const KEY = "wold_user_progress_v1";

const DEFAULT: UserProgress = {
  letters: {},
  words: {},
  points: 0,
  streak: 0,
  lastActiveDay: undefined,
};

export function loadProgress(): UserProgress {
  if (typeof window === "undefined") return structuredClone(DEFAULT);
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(DEFAULT);
    const parsed = JSON.parse(raw) as UserProgress;
    return { ...structuredClone(DEFAULT), ...parsed };
  } catch {
    return structuredClone(DEFAULT);
  }
}

export function saveProgress(p: UserProgress) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(p));
  try {
    window.dispatchEvent(new CustomEvent("wold-progress-updated"));
  } catch {}
}

export function ensureLetter(p: UserProgress, id: string): ItemProgress {
  if (!p.letters[id]) {
    p.letters[id] = {
      id,
      xp: 0,
      level: 0,
      accuracy: 0,
      attempts: 0,
      correct: 0,
      lastSeen: undefined,
    };
  }
  return p.letters[id];
}

function levelFromXP(xp: number): MasteryLevel {
  if (xp >= 350) return 3; // Master
  if (xp >= 150) return 2; // Pro
  if (xp >= 50)  return 1; // Apprentice
  return 0;                // Novice
}

function yyyymmdd(date = new Date()): string {
  const y = date.getFullYear();
  const m = `${date.getMonth() + 1}`.padStart(2, "0");
  const d = `${date.getDate()}`.padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function daysBetween(a: string, b: string) {
  const da = new Date(a + "T00:00:00");
  const db = new Date(b + "T00:00:00");
  return Math.round((+db - +da) / 86400000);
}

/** Touch timestamp for a letter immediately (not used on the Letters grid). */
export function bumpLetterLastSeen(letter: string) {
  const p = loadProgress();
  const lp = ensureLetter(p, letter);
  lp.lastSeen = Date.now();
  saveProgress(p);
  return p;
}

/** Canonical update after a practice result. Keeps header in sync. */
export function applyLetterResult(letter: string, correct: boolean, ms?: number) {
  const p = loadProgress();
  const lp = ensureLetter(p, letter);

  // accuracy
  lp.attempts += 1;
  if (correct) lp.correct += 1;
  lp.accuracy = Math.round((lp.correct / Math.max(lp.attempts, 1)) * 100);

  // xp & points
  const baseXP = correct ? 8 : 2;
  const speedBonus = correct && typeof ms === "number"
    ? (ms < 1500 ? 2 : ms < 3000 ? 1 : 0)
    : 0;
  lp.xp += baseXP + speedBonus;
  lp.level = levelFromXP(lp.xp);

  let points = correct ? 10 + speedBonus : 0;

  // daily streak bonus on first correct of the day
  if (correct) {
    const today = yyyymmdd();
    if (!p.lastActiveDay) {
      p.streak = 1;
      p.lastActiveDay = today;
      points += 5;
    } else {
      const diff = daysBetween(p.lastActiveDay, today);
      if (diff === 1) {
        p.streak += 1;
        p.lastActiveDay = today;
        points += Math.min(5 + Math.floor(p.streak / 3), 20);
      } else if (diff > 1) {
        p.streak = 1;
        p.lastActiveDay = today;
        points += 5;
      }
    }
  }

  p.points += points;
  saveProgress(p);
  return p;
}

/** Admin helpers */
export function resetProgress(scope: "all" | "letters" | "words" = "all") {
  const p = loadProgress();
  if (scope === "all") {
    saveProgress(structuredClone(DEFAULT));
    return structuredClone(DEFAULT);
  }
  if (scope === "letters") p.letters = {};
  else if (scope === "words") p.words = {};
  saveProgress(p);
  return p;
}

export function getProgressSummary() {
  const p = loadProgress();
  const lettersSeen = Object.keys(p.letters).length;
  const wordsSeen = Object.keys(p.words).length;
  return { points: p.points, streak: p.streak, lettersSeen, wordsSeen };
}

/** Optional demo helper */
export function seedDemoData() {
  const p = loadProgress();
  const now = Date.now();
  const seed = (id: string, xp: number, acc: number, days: number) => {
    const lp = ensureLetter(p, id);
    lp.xp = xp;
    lp.level = levelFromXP(xp);
    lp.attempts = 20;
    lp.correct = Math.round((acc / 100) * lp.attempts);
    lp.accuracy = acc;
    lp.lastSeen = now - days * 86400000;
  };
  seed("A", 20, 70, 0);
  seed("B", 65, 80, 1);
  seed("C", 160, 85, 2);
  seed("D", 380, 92, 0);
  seed("E", 110, 75, 3);
  seed("F", 45, 68, 5);
  p.points = 250;
  p.streak = 3;
  p.lastActiveDay = yyyymmdd();
  saveProgress(p);
  return getProgressSummary();
}
