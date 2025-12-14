// src/app/letters/[id]/page.tsx
"use client";

import React from "react";
import { useParams } from "next/navigation";
import { applyLetterResult } from "../../../lib/progress";
import { playLetterName, playLetterPhoneme } from "../../../lib/audio";

export default function LetterDetailPage() {
  const params = useParams<{ id: string }>();
  const id = (params?.id || "").toString().toUpperCase();

  if (!id || id.length !== 1 || !/[A-Z]/.test(id)) {
    return (
      <div className="max-w-[700px] mx-auto">
        <div className="rounded-2xl border p-6 bg-white shadow-sm">
          <div className="text-lg">Invalid letter.</div>
        </div>
      </div>
    );
  }

  const [playing, setPlaying] = React.useState<"name" | "sound" | null>(null);

  const playName = async () => {
    setPlaying("name");
    try {
      await playLetterName(id);   // uses /audio/letters-name/<letter>.mp3 (with fallbacks)
    } finally {
      setPlaying(null);
    }
  };

  const playSound = async () => {
    setPlaying("sound");
    try {
      await playLetterPhoneme(id); // uses /audio/en/letters/<letter>.wav (with fallbacks)
    } finally {
      setPlaying(null);
    }
  };

  const onQuickCorrect = () => {
    applyLetterResult(id, true);   // updates header Points/Streak immediately
  };

  return (
    <div className="max-w-[700px] mx-auto">
      <div className="rounded-2xl border p-6 bg-white shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div className="text-6xl font-extrabold tracking-wide">{id}</div>
          <div className="flex gap-2">
            <button
              onClick={playName}
              disabled={playing === "name"}
              className="rounded-xl border px-3 py-2 hover:bg-gray-50 disabled:opacity-50"
            >
              ▶️ Name
            </button>
            <button
              onClick={playSound}
              disabled={playing === "sound"}
              className="rounded-xl border px-3 py-2 hover:bg-gray-50 disabled:opacity-50"
            >
              ▶️ Sound
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <div className="text-sm text-gray-600">
            Practice this letter with a quick check:
          </div>
          <div className="flex gap-3">
            <button
              onClick={onQuickCorrect}
              className="rounded-xl border px-4 py-2 hover:bg-gray-50"
            >
              I got it right ✅
            </button>
            {/*
            If you want to track wrong answers too later:
            <button
              onClick={() => applyLetterResult(id, false)}
              className="rounded-xl border px-4 py-2 hover:bg-gray-50"
            >
              I got it wrong ❌
            </button>
            */}
          </div>
        </div>
      </div>
    </div>
  );
}
