"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

/* Letters progress (unchanged helpers) */
type LetterKey =
  | "A" | "B" | "C" | "D" | "E" | "F" | "G" | "H" | "I" | "J" | "K" | "L" | "M"
  | "N" | "O" | "P" | "Q" | "R" | "S" | "T" | "U" | "V" | "W" | "X" | "Y" | "Z";
type LevelTier = 0 | 1 | 2 | 3;
interface LetterStats { letter: LetterKey; level: LevelTier; xp: number; attempts: number; correct: number; avgMs: number; lastSeen: number; }
const LETTERS: LetterKey[] = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("") as LetterKey[];
const STORAGE_KEY_LETTERS = "letters.stats.v1";

function loadLetterStatsSafe(): Record<LetterKey, LetterStats> {
  if (typeof window === "undefined") {
    const base: Record<LetterKey, LetterStats> = {} as any;
    for (const L of LETTERS) base[L] = { letter: L, level: 0, xp: 0, attempts: 0, correct: 0, avgMs: 0, lastSeen: 0 };
    return base;
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY_LETTERS);
    const base: Record<LetterKey, LetterStats> = {} as any;
    for (const L of LETTERS) base[L] = { letter: L, level: 0, xp: 0, attempts: 0, correct: 0, avgMs: 0, lastSeen: 0 };
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Record<LetterKey, LetterStats>;
    for (const L of LETTERS) if (!parsed[L]) parsed[L] = base[L];
    return parsed;
  } catch {
    const base: Record<LetterKey, LetterStats> = {} as any;
    for (const L of LETTERS) base[L] = { letter: L, level: 0, xp: 0, attempts: 0, correct: 0, avgMs: 0, lastSeen: 0 };
    return base;
  }
}
function aggregateLettersProgress(map: Record<LetterKey, LetterStats>) {
  const total = LETTERS.length;
  let mastered = 0;
  let avgXP = 0;
  for (const L of LETTERS) {
    const s = map[L];
    avgXP += (s?.xp ?? 0);
    if (s?.level === 3) mastered += 1;
  }
  avgXP = Math.round(avgXP / total);
  return { total, mastered, avgXP };
}

/* Card component */
function Card({
  title, subtitle, children, onClick, disabled = false,
}: {
  title: string; subtitle?: string; children?: React.ReactNode; onClick?: () => void; disabled?: boolean;
}) {
  return (
    <button
      onClick={disabled ? undefined : onClick}
      className={
        "w-full rounded-3xl border p-6 text-left shadow-sm transition " +
        (disabled ? "cursor-not-allowed opacity-60" : "hover:-translate-y-0.5 hover:shadow")
      }
    >
      <div className="flex items-baseline justify-between">
        <h2 className="text-lg font-semibold">{title}</h2>
        {disabled && <span className="rounded-full border px-2 py-0.5 text-xs">Coming soon</span>}
      </div>
      {subtitle && <p className="mt-1 text-sm text-gray-600">{subtitle}</p>}
      {children && <div className="mt-4">{children}</div>}
    </button>
  );
}

export default function HomePage() {
  const router = useRouter();
  const [letters, setLetters] = useState<Record<LetterKey, LetterStats>>(() => loadLetterStatsSafe());
  useEffect(() => {
    const load = () => setLetters(loadLetterStatsSafe());
    load();
    window.addEventListener("focus", load);
    return () => window.removeEventListener("focus", load);
  }, []);
  const { total, mastered, avgXP } = useMemo(() => aggregateLettersProgress(letters), [letters]);

  return (
    <div className="mx-auto max-w-5xl p-4 md:p-8">
      {/* <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Wold Learner</h1>
        <div className="text-sm text-gray-500">Sprint 1</div>
      </header> */}

      <p className="mt-2 text-sm text-gray-600">Choose a section below.</p>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Card
          title="Practice"
          subtitle="Start a guided session (letters/words)."
          onClick={() => alert("Practice flow coming in Sprint 1.")}
        >
          <ul className="list-disc pl-4 text-sm text-gray-600">
            <li>Letters & Words mixed or separate</li>
            <li>Streaks • points • confetti</li>
          </ul>
        </Card>

        <Card
          title="Letters"
          subtitle="All 26 letters with level & XP"
          onClick={() => router.push("/letters")}
        >
          <div className="text-sm text-gray-700">
            <div className="flex gap-4">
              <div>Mastered: <span className="font-semibold">{mastered}</span> / {total}</div>
              <div>Avg XP: <span className="font-semibold">{avgXP}%</span></div>
            </div>
            <div className="mt-2 h-2 w-full rounded-full bg-gray-200">
              <div className="h-2 rounded-full bg-black transition-all" style={{ width: `${avgXP}%` }} />
            </div>
          </div>
        </Card>

        <Card
          title="Words"
          subtitle="Vocabulary list with progress"
          onClick={() => router.push("/words")}
        >
          <p className="text-sm text-gray-600">
            Read-only list with kid-friendly controls (level buttons + sort).
          </p>
        </Card>

        <Card
          title="Profile"
          subtitle="Name, progress, avatar & shop"
          onClick={() => router.push("/profile")}
        >
          <p className="text-sm text-gray-600">
            Update your name and avatar; view overall progress.
          </p>
        </Card>
      </div>
    </div>
  );
}
