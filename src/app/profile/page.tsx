"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

/* ================= Storage keys ================ */
const STORAGE_PROFILE = "profile.v1";
const STORAGE_LETTERS = "letters.stats.v1";
const STORAGE_WORDS = "words.stats.v1";

/* ================= Types ======================= */
type LevelTier = 0 | 1 | 2 | 3;
type LetterKey =
  | "A" | "B" | "C" | "D" | "E" | "F" | "G" | "H" | "I" | "J" | "K" | "L" | "M"
  | "N" | "O" | "P" | "Q" | "R" | "S" | "T" | "U" | "V" | "W" | "X" | "Y" | "Z";

interface LetterStats { letter: LetterKey; level: LevelTier; xp: number; attempts: number; correct: number; avgMs: number; lastSeen: number; }
interface WordStats   { key: string; display: string; level: LevelTier; xp: number; attempts: number; correct: number; avgMs: number; lastSeen: number; }

type AvatarKey = "cat" | "dino" | "robot" | "unicorn";
interface ProfileModel { name: string; avatar: AvatarKey; }

/* ================= Avatars (image paths) ======= */
const AVATAR_ORDER: AvatarKey[] = ["cat","dino","robot","unicorn"];
const AVATAR_SRC: Record<AvatarKey, string> = {
  cat: "/avatars/cat.png",
  dino: "/avatars/dino.png",
  robot: "/avatars/robot.png",
  unicorn: "/avatars/unicorn.png",
};

/* ================= Helpers ===================== */
const LETTERS: LetterKey[] = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("") as LetterKey[];
const pct = (n: number) => `${Math.max(0, Math.min(100, Math.round(n)))}%`;

function normalizeProfile(p: any): ProfileModel {
  const fallback: ProfileModel = { name: "Learner", avatar: "cat" };
  if (!p || typeof p !== "object") return fallback;
  const name = (p.name || "Learner") as string;
  // Accept old string emoji or our keys; default to cat
  const allowed: AvatarKey[] = AVATAR_ORDER;
  const avatar = allowed.includes(p.avatar) ? (p.avatar as AvatarKey) : "cat";
  return { name, avatar };
}

function loadProfile(): ProfileModel {
  if (typeof window === "undefined") return { name: "Learner", avatar: "cat" };
  try { const raw = localStorage.getItem(STORAGE_PROFILE); return raw ? normalizeProfile(JSON.parse(raw)) : { name: "Learner", avatar: "cat" }; }
  catch { return { name: "Learner", avatar: "cat" }; }
}
function saveProfile(p: ProfileModel, broadcast = true) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_PROFILE, JSON.stringify(p));
  if (broadcast) window.dispatchEvent(new CustomEvent("profile:update", { detail: p }));
}

function loadLetters(): Record<LetterKey, LetterStats> {
  if (typeof window === "undefined") {
    const base: Record<LetterKey, LetterStats> = {} as any;
    for (const L of LETTERS) base[L] = { letter: L, level: 0, xp: 0, attempts: 0, correct: 0, avgMs: 0, lastSeen: 0 };
    return base;
  }
  try {
    const raw = localStorage.getItem(STORAGE_LETTERS);
    const base: Record<LetterKey, LetterStats> = {} as any;
    for (const L of LETTERS) base[L] = { letter: L, level: 0, xp: 0, attempts: 0, correct: 0, avgMs: 0, lastSeen: 0 };
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Record<LetterKey, LetterStats>;
    for (const L of LETTERS) if (!parsed[L]) parsed[L] = base[L];
    return parsed;
  } catch { const base: Record<LetterKey, LetterStats> = {} as any; for (const L of LETTERS) base[L] = { letter: L, level: 0, xp: 0, attempts: 0, correct: 0, avgMs: 0, lastSeen: 0 }; return base; }
}

function loadWords(): Record<string, WordStats> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(STORAGE_WORDS);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, WordStats>;
    for (const k of Object.keys(parsed)) {
      const s = parsed[k];
      if (!s.display) s.display = k;
      if (s.level == null) s.level = 0;
      if (s.xp == null) s.xp = 0;
    }
    return parsed;
  } catch { return {}; }
}

/* ================= Page ======================== */
export default function ProfilePage() {
  const [profile, setProfile] = useState<ProfileModel>(() => loadProfile());
  const [nameInput, setNameInput] = useState(profile.name);

  const [letters, setLetters] = useState<Record<LetterKey, LetterStats>>(() => loadLetters());
  const [words, setWords] = useState<Record<string, WordStats>>(() => loadWords());

  // Say name (browser TTS)
  const speakName = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const txt = (nameInput || profile.name || "Learner").trim();
    if (!txt) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(txt);
    window.speechSynthesis.speak(u);
  };

  useEffect(() => {
    const load = () => {
      const p = loadProfile(); setProfile(p); setNameInput(p.name);
      setLetters(loadLetters()); setWords(loadWords());
    };
    load();
    window.addEventListener("focus", load);
    return () => window.removeEventListener("focus", load);
  }, []);

  const lettersAvg = useMemo(
    () => Math.round(Object.values(letters).reduce((a, s) => a + (s.xp ?? 0), 0) / (Object.values(letters).length || 26)),
    [letters]
  );
  const lettersMastered = useMemo(
    () => Object.values(letters).filter(s => s.level === 3).length,
    [letters]
  );
  const wordsAvg = useMemo(
    () => Math.round(Object.values(words).reduce((a, s) => a + (s.xp ?? 0), 0) / Math.max(1, Object.keys(words).length)),
    [words]
  );
  const wordsMastered = useMemo(
    () => Object.values(words).filter(s => s.level === 3).length,
    [words]
  );
  const overallXP = useMemo(
    () => Math.round((lettersAvg + (Object.keys(words).length ? wordsAvg : 0)) / (Object.keys(words).length ? 2 : 1)),
    [lettersAvg, wordsAvg, words]
  );

  // Actions
  const saveName = () => { const next = { ...profile, name: nameInput.trim() || "Learner" }; setProfile(next); saveProfile(next); };
  const setAvatar = (a: AvatarKey) => { const next = { ...profile, avatar: a }; setProfile(next); saveProfile(next); };

  return (
    <div className="mx-auto max-w-5xl p-4 md:p-8">
      <h1 className="text-2xl font-semibold">Profile</h1>

      {/* Profile card */}
      <div className="mt-4 rounded-3xl border p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border overflow-hidden">
            <img src={AVATAR_SRC[profile.avatar]} alt={profile.avatar} className="h-full w-full object-contain" />
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium">Name</label>
            <div className="mt-1 flex flex-wrap gap-2">
              <input
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Learner name"
                className="min-w-[220px] flex-1 rounded-xl border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-black/10"
              />
              <button onClick={saveName} className="rounded-xl border px-3 py-2 text-sm hover:bg-gray-50" title="Save name">
                Save
              </button>
              <button onClick={speakName} className="rounded-xl border px-3 py-2 text-sm hover:bg-gray-50" title="Say name">
                ▶ Say name
              </button>
              <button onClick={() => alert("Shop coming soon")} className="rounded-xl border px-3 py-2 text-sm hover:bg-gray-50">
                🛍 Shop
              </button>
            </div>
          </div>
        </div>

        {/* Avatar chooser (images – source of truth) */}
        <div className="mt-4">
          <label className="block text-sm font-medium">Choose your avatar</label>
          <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-8">
            {AVATAR_ORDER.map((k) => (
              <button
                key={k}
                onClick={() => setAvatar(k)}
                className={
                  "flex h-12 w-12 items-center justify-center rounded-xl border overflow-hidden " +
                  (profile.avatar === k ? "ring-2 ring-black" : "hover:bg-gray-50")
                }
                aria-pressed={profile.avatar === k}
                title={k}
              >
                <img src={AVATAR_SRC[k]} alt={k} className="h-full w-full object-contain" />
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-gray-500">
            This avatar controls the one shown elsewhere in the app. Other UI should be read-only and listen for the <code>profile:update</code> event.
          </p>
        </div>
      </div>

      {/* Progress summary with links */}
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-3xl border p-4 shadow-sm">
          <div className="flex items-baseline justify-between">
            <h2 className="text-sm font-semibold">Letters</h2>
            <a href="/letters" className="rounded-xl border px-2 py-1 text-xs hover:bg-gray-50">Open</a>
          </div>
          <div className="mt-2 text-sm text-gray-700">Mastered: <span className="font-semibold">{lettersMastered}</span> / {Object.values(letters).length || 26}</div>
          <div className="mt-2">
            <div className="w-full h-2 rounded-full bg-gray-200">
              <div className="h-2 rounded-full bg-black transition-all" style={{ width: pct(lettersAvg) }} />
            </div>
            <div className="mt-1 text-[11px] text-gray-500">Avg XP: {lettersAvg}%</div>
          </div>
        </div>

        <div className="rounded-3xl border p-4 shadow-sm">
          <div className="flex items-baseline justify-between">
            <h2 className="text-sm font-semibold">Words</h2>
            <a href="/words" className="rounded-xl border px-2 py-1 text-xs hover:bg-gray-50">Open</a>
          </div>
          <div className="mt-2 text-sm text-gray-700">Learned: <span className="font-semibold">{Object.keys(words).length}</span> • Mastered: <span className="font-semibold">{wordsMastered}</span></div>
          <div className="mt-2">
            <div className="w-full h-2 rounded-full bg-gray-200">
              <div className="h-2 rounded-full bg-black transition-all" style={{ width: pct(wordsAvg) }} />
            </div>
            <div className="mt-1 text-[11px] text-gray-500">Avg XP: {wordsAvg}%</div>
          </div>
        </div>

        <div className="rounded-3xl border p-4 shadow-sm">
          <h2 className="text-sm font-semibold">Overall</h2>
          <div className="mt-2 text-sm text-gray-700">Combined average of Letters{Object.keys(words).length > 0 ? " & Words" : ""}.</div>
          <div className="mt-2">
            <div className="w-full h-2 rounded-full bg-gray-200">
              <div className="h-2 rounded-full bg-black transition-all" style={{ width: pct(overallXP) }} />
            </div>
            <div className="mt-1 text-[11px] text-gray-500">Overall XP: {overallXP}%</div>
            <div className="mt-3 text-[11px] text-gray-400">Future (Admin): add ability to reset a user’s progress.</div>
          </div>
        </div>
      </div>
    </div>
  );
}
