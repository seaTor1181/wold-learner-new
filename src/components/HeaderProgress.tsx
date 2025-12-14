// src/components/HeaderProgress.tsx
"use client";

import React from "react";
import { loadProgress, UserProgress } from "../lib/progress";

export default function HeaderProgress() {
  const [mounted, setMounted] = React.useState(false);
  const [summary, setSummary] = React.useState<Pick<UserProgress, "points" | "streak">>({
    points: 0,
    streak: 0,
  });

  React.useEffect(() => {
    setMounted(true);
    const update = () => {
      const p = loadProgress();
      setSummary({ points: p.points ?? 0, streak: p.streak ?? 0 });
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === "wold_user_progress_v1") update();
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener("wold-progress-updated", update as EventListener);
    update();
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("wold-progress-updated", update as EventListener);
    };
  }, []);

  if (!mounted) {
    return (
      <div className="flex items-center gap-6 text-sm">
        <div>Points: <strong>0</strong></div>
        <div>Streak: <strong>0</strong></div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-6 text-sm">
      <div>Points: <strong>{summary.points}</strong></div>
      <div>Streak: <strong>{summary.streak}</strong></div>
    </div>
  );
}
