// src/app/admin/words/page.tsx
"use client";

import React from "react";
import * as P from "../../../lib/progress"; // read-only: summary + preview

function useSummary() {
  const [sum, setSum] = React.useState(() => P.getProgressSummary());
  React.useEffect(() => {
    const update = () => setSum(P.getProgressSummary());
    window.addEventListener("wold-progress-updated", update as any);
    update(); // initial sync
    return () => window.removeEventListener("wold-progress-updated", update as any);
  }, []);
  return sum;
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
  const d = new Date(ts);
  return d.toLocaleString(); // exact timestamp for tooltip
}

function levelLabel(level: number) {
  return ["Novice", "Apprentice", "Pro", "Master"][level] ?? "Novice";
}

export default function Page() {
  const sum = useSummary();

  const readTopLetters = React.useCallback(() => {
    const prog = P.loadProgress();
    return Object.values(prog.letters || {})
      .sort((a: any, b: any) => b.xp - a.xp)
      .slice(0, 10);
  }, []);

  const [preview, setPreview] = React.useState<any[]>(() => readTopLetters());

  React.useEffect(() => {
    const update = () => setPreview(readTopLetters());
    window.addEventListener("wold-progress-updated", update as any);
    update();
    return () => window.removeEventListener("wold-progress-updated", update as any);
  }, [readTopLetters]);

  return (
    <div className="max-w-[900px] mx-auto space-y-6">
      {/* Summary (read-only) */}
      <div className="rounded-2xl border bg-white p-5 shadow-sm">
        <div className="text-lg font-semibold mb-2">Progress Summary</div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div className="rounded-xl border p-3">
            Points<br /><span className="text-2xl font-bold">{sum.points}</span>
          </div>
          <div className="rounded-xl border p-3">
            Streak<br /><span className="text-2xl font-bold">{sum.streak}</span>
          </div>
          <div className="rounded-xl border p-3">
            Letters seen<br /><span className="text-2xl font-bold">{sum.lettersSeen}</span>
          </div>
          <div className="rounded-xl border p-3">
            Words seen<br /><span className="text-2xl font-bold">{sum.wordsSeen}</span>
          </div>
        </div>
      </div>

      {/* Top letters (read-only) */}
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
                          {levelLabel(lp.level)}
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

      <div className="rounded-2xl border bg-white p-4 text-sm text-gray-600">
        Reset/Seed actions live on the main <strong>/admin</strong> page only.
      </div>
    </div>
  );
}
