// src/app/admin/page.tsx
"use client";

import React from "react";
import * as P from "../../lib/progress";

const CRED_USER_KEY = "wold_admin_user";
const CRED_PASS_KEY = "wold_admin_pass";
const SESSION_KEY   = "wold_admin_session_v1";
const WORDS_KEY     = "wold_words_v1";

function useCreds() {
  const [user, setUser] = React.useState<string>(() => {
    if (typeof window === "undefined") return "Admin";
    return localStorage.getItem(CRED_USER_KEY) || "Admin";
  });
  const [pass, setPass] = React.useState<string>(() => {
    if (typeof window === "undefined") return "Admin";
    return localStorage.getItem(CRED_PASS_KEY) || "Admin";
  });

  const save = () => {
    localStorage.setItem(CRED_USER_KEY, user);
    localStorage.setItem(CRED_PASS_KEY, pass);
  };

  return { user, setUser, pass, setPass, save };
}

function useSession() {
  const [authed, setAuthed] = React.useState(false);

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    setAuthed(localStorage.getItem(SESSION_KEY) === "1");
  }, []);

  const login = (u: string, p: string) => {
    const savedU = localStorage.getItem(CRED_USER_KEY) || "Admin";
    const savedP = localStorage.getItem(CRED_PASS_KEY) || "Admin";
    if (u === savedU && p === savedP) {
      localStorage.setItem(SESSION_KEY, "1");
      setAuthed(true);
      return true;
    }
    return false;
  };

  const logout = () => {
    localStorage.removeItem(SESSION_KEY);
    setAuthed(false);
  };

  return { authed, login, logout };
}

function StatCard({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-xl border p-3">
      {label}
      <br />
      <span className="text-2xl font-bold">{value}</span>
    </div>
  );
}

function relTime(ts?: number) {
  if (!ts) return "";
  const diff = Date.now() - ts;
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  return new Date(ts).toLocaleDateString();
}
function absTime(ts?: number) {
  if (!ts) return "";
  return new Date(ts).toLocaleString();
}

export default function Page() {
  const creds = useCreds();
  const { authed, login, logout } = useSession();

  // ===== Login form state =====
  const [u, setU] = React.useState("");
  const [p, setP] = React.useState("");
  const [err, setErr] = React.useState<string | null>(null);

  const onLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = login(u, p);
    if (!ok) setErr("Wrong username or password.");
    else setErr(null);
  };

  // ===== Live summary & preview (only used when authed) =====
  const [sum, setSum] = React.useState(() => P.getProgressSummary());
  React.useEffect(() => {
    const onUpdate = () => setSum(P.getProgressSummary());
    window.addEventListener("wold-progress-updated", onUpdate as any);
    onUpdate();
    return () => window.removeEventListener("wold-progress-updated", onUpdate as any);
  }, []);

  const topLetters = React.useCallback(() => {
    const prog = P.loadProgress();
    return Object.values(prog.letters || {})
      .sort((a: any, b: any) => b.xp - a.xp)
      .slice(0, 10);
  }, []);
  const [preview, setPreview] = React.useState<any[]>(() => topLetters());
  const refresh = () => {
    setPreview(topLetters());
    setSum(P.getProgressSummary());
  };

  // ===== Guarded reset/seed handlers (confirm + update) =====
  const confirmAnd = (message: string, fn: () => void) => {
    if (typeof window !== "undefined" && window.confirm(message)) fn();
  };

  const resetLetters = () =>
    confirmAnd("Reset all LETTER progress on this device?", () => {
      P.resetProgress("letters");
      refresh();
    });

  const resetWords = () =>
    confirmAnd("Reset all WORD progress on this device?", () => {
      P.resetProgress("words");
      refresh();
    });

  const resetAll = () =>
    confirmAnd("Reset EVERYTHING (letters, words, points, streak)?", () => {
      P.resetProgress("all");
      refresh();
    });

  const seedDemo = () =>
    confirmAnd("Seed demo data (letters XP, points & a short streak)?", () => {
      (P as any).seedDemoData?.();
      refresh();
    });

  // ===== Simple local “add a word” demo =====
  const [newWord, setNewWord] = React.useState("");
  const addWord = () => {
    const w = newWord.trim();
    if (!w) return;
    const key = w.toLowerCase();
    const raw = (localStorage.getItem(WORDS_KEY) || "[]") as string;
    const list: { key: string; value: string }[] = JSON.parse(raw);
    if (!list.some((it) => it.key === key)) {
      list.push({ key, value: w });
      localStorage.setItem(WORDS_KEY, JSON.stringify(list));
    }
    setNewWord("");
  };

  // ====================== RENDER ======================
  if (!authed) {
    return (
      <div className="max-w-[480px] mx-auto">
        <div className="rounded-2xl border bg-white p-6 shadow-sm">
          <div className="text-xl font-semibold mb-1">Admin Login</div>
          <div className="text-xs text-gray-600 mb-4">
            Local-only. Defaults are <code>Admin</code> / <code>Admin</code>.
          </div>

          <form onSubmit={onLogin} className="space-y-3">
            <div>
              <div className="text-sm mb-1">Username</div>
              <input
                className="w-full rounded-xl border px-3 py-2"
                value={u}
                onChange={(e) => setU(e.target.value)}
                autoComplete="username"
              />
            </div>
            <div>
              <div className="text-sm mb-1">Password</div>
              <input
                className="w-full rounded-xl border px-3 py-2"
                type="password"
                value={p}
                onChange={(e) => setP(e.target.value)}
                autoComplete="current-password"
              />
            </div>
            {err && <div className="text-sm text-red-600">{err}</div>}
            <button
              type="submit"
              className="w-full rounded-xl border px-4 py-2 hover:bg-gray-50"
            >
              Log in
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ---------- AUTHeD DASHBOARD ----------
  return (
    <div className="max-w-[900px] mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-2xl font-bold">Admin</div>
          <div className="text-sm text-gray-600 -mt-1">
            Local-only admin. Manage words and progress on this device.
          </div>
        </div>
        <button onClick={logout} className="rounded-xl border px-3 py-1.5 hover:bg-gray-50">
          Log out
        </button>
      </div>

      {/* Account settings (Change credentials) */}
      <div className="rounded-2xl border bg-white p-5 shadow-sm">
        <div className="text-lg font-semibold mb-3">Account settings</div>
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <div className="text-sm mb-1">Username</div>
            <input
              className="w-full rounded-xl border px-3 py-2"
              value={creds.user}
              onChange={(e) => creds.setUser(e.target.value)}
            />
          </div>
          <div>
            <div className="text-sm mb-1">Password</div>
            <input
              className="w-full rounded-xl border px-3 py-2"
              type="password"
              value={creds.pass}
              onChange={(e) => creds.setPass(e.target.value)}
            />
          </div>
        </div>
        <button onClick={creds.save} className="mt-3 rounded-xl border px-4 py-2 hover:bg-gray-50">
          Save credentials
        </button>
      </div>

      {/* Summary */}
      <div className="rounded-2xl border bg-white p-5 shadow-sm">
        <div className="text-lg font-semibold mb-2">Progress Summary</div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <StatCard label="Points" value={sum.points} />
          <StatCard label="Streak" value={sum.streak} />
          <StatCard label="Letters seen" value={sum.lettersSeen} />
          <StatCard label="Words seen" value={sum.wordsSeen} />
        </div>
      </div>

      {/* Actions (with confirms) */}
      <div className="rounded-2xl border bg-white p-5 shadow-sm">
        <div className="text-lg font-semibold mb-3">Reset / Seed (this device)</div>
        <div className="flex flex-wrap gap-3">
          <button onClick={resetLetters} className="rounded-xl border px-4 py-2 hover:bg-gray-50">
            Reset Letters
          </button>
          <button onClick={resetWords} className="rounded-xl border px-4 py-2 hover:bg-gray-50">
            Reset Words
          </button>
          <button onClick={resetAll} className="rounded-xl border px-4 py-2 hover:bg-gray-50">
            Reset All
          </button>
          <button onClick={seedDemo} className="rounded-xl border px-4 py-2 hover:bg-gray-50">
            Seed Demo Data
          </button>
        </div>
        <div className="text-xs text-gray-500 mt-2">
          All actions affect only this device (local data).
        </div>
      </div>

      {/* Top letters (preview) */}
      <div className="rounded-2xl border bg-white p-5 shadow-sm">
        <div className="text-lg font-semibold mb-3">Top Letters (by XP)</div>
        {preview.length === 0 ? (
          <div className="text-sm text-gray-600">No letter practice recorded yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left border-b">
                  <th className="py-2 pr-4">Letter</th>
                  <th className="py-2 pr-4">XP</th>
                  <th className="py-2 pr-4">Level</th>
                  <th className="py-2 pr-4">Accuracy</th>
                  <th className="py-2 pr-4">Attempts</th>
                  <th className="py-2 pr-4">Last seen</th>
                </tr>
              </thead>
              <tbody>
                {preview.map((lp: any) => (
                  <tr key={lp.id} className="border-b last:border-0">
                    <td className="py-2 pr-4 font-bold">{lp.id}</td>
                    <td className="py-2 pr-4">{lp.xp}</td>
                    <td className="py-2 pr-4">
                      <span className="inline-flex items-center gap-2">
                        <span className="text-xs rounded-full border px-2 py-0.5">
                          {["Novice", "Apprentice", "Pro", "Master"][lp.level] ?? "Novice"}
                        </span>
                        <span className="text-gray-500">({lp.level})</span>
                      </span>
                    </td>
                    <td className="py-2 pr-4">{lp.accuracy}%</td>
                    <td className="py-2 pr-4">{lp.attempts}</td>
                    <td className="py-2 pr-4">
                      <span title={absTime(lp.lastSeen)}>{relTime(lp.lastSeen)}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add a word (local demo only) */}
      <div className="rounded-2xl border bg-white p-5 shadow-sm">
        <div className="text-lg font-semibold mb-3">Add a word</div>
        <div className="flex gap-2">
          <input
            className="flex-1 rounded-xl border px-3 py-2"
            placeholder="e.g., apple"
            value={newWord}
            onChange={(e) => setNewWord(e.target.value)}
          />
          <button onClick={addWord} className="rounded-xl border px-4 py-2 hover:bg-gray-50">
            Add
          </button>
        </div>
        <div className="text-xs text-gray-500 mt-2">
          Duplicates are merged by normalized key (case/space-insensitive).
        </div>
      </div>
    </div>
  );
}
