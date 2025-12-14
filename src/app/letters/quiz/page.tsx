"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import lettersAll from "@/data/letters.json";
import { playAudio } from "@/lib/audio";
import { useAppStore } from "@/store/useAppStore";
// import confetti from "canvas-confetti";

type Letter = {
  id: string;
  script: "en" | "he";
  grapheme: string;
  phoneme_ipa: string;
  audio: string;
  example_word: { text: string; audio: string };
};

const EN_LETTERS: Letter[] = (lettersAll as Letter[]).filter((l) => l.script === "en");

const QUESTION_COUNT = 10;
const POINTS_FIRST_TRY = 10;
const POINTS_SECOND_TRY = 5;
const POINTS_THIRD_TRY = 2;

function sample3(pool: Letter[]) {
  const answer = pool[Math.floor(Math.random() * pool.length)];
  const rest = pool.filter((c) => c.id !== answer.id);
  const d1 = rest[Math.floor(Math.random() * rest.length)];
  const rest2 = rest.filter((c) => c.id !== d1.id);
  const d2 = rest2[Math.floor(Math.random() * rest2.length)];
  return { answer, options: [answer, d1, d2].sort(() => Math.random() - 0.5) };
}

export default function LettersQuiz() {
  const addPoints = useAppStore((s) => s.addPoints);
  const recordItemSuccess = useAppStore((s) => s.recordItemSuccess);

  const [qIndex, setQIndex] = useState(0);
  const [answer, setAnswer] = useState<Letter | null>(null);
  const [options, setOptions] = useState<Letter[]>([]);
  const [tries, setTries] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [locked, setLocked] = useState(false);
  const [score, setScore] = useState(0);
  const [startMs, setStartMs] = useState<number>(Date.now());
  const [shakeId, setShakeId] = useState<string | null>(null);

  // initial question
  useEffect(() => {
    if (EN_LETTERS.length < 3) return;
    const { answer, options } = sample3(EN_LETTERS);
    setAnswer(answer);
    setOptions(options);
    setTries(0);
    setWrongCount(0);
    setLocked(false);
    setStartMs(Date.now());
  }, []);

  function nextQuestion() {
    const { answer, options } = sample3(EN_LETTERS);
    setAnswer(answer);
    setOptions(options);
    setTries(0);
    setLocked(false);
    setQIndex((i) => i + 1);
    setStartMs(Date.now());
  }

  function hear() {
    if (answer) playAudio(answer.audio);
  }

  function choose(id: string) {
    if (locked || !answer) return;
    const attemptNum = (tries + 1) as 1 | 2 | 3;
    setTries(tries + 1);

    if (id === answer.id) {
      // shop points
      const award = attemptNum === 1 ? POINTS_FIRST_TRY : attemptNum === 2 ? POINTS_SECOND_TRY : POINTS_THIRD_TRY;
      addPoints(award);
      setScore((s) => s + award);

      // level XP (speed + accuracy)
      const elapsed = Date.now() - startMs;
      recordItemSuccess("letter", answer.id, elapsed, attemptNum);

      // lock & advance / finish
      setLocked(true);
      setTimeout(() => {
        if (qIndex + 1 >= QUESTION_COUNT) {
          const perfect = wrongCount === 0 && attemptNum === 1;
          if (perfect) {
            fireConfetti();
            setTimeout(() => fireConfetti(), 350);
          }
          setLocked(true);
        } else {
          nextQuestion();
        }
      }, 600);
    } else {
      // wrong → shake + count mistake
      setWrongCount((c) => c + 1);
      setShakeId(id);
      setTimeout(() => setShakeId(null), 320);
    }
  }

  function fireConfetti() {
  // lazy-load only in the browser to avoid SSR/type issues
  import("canvas-confetti") 
    .then((m) =>
      m.default({
        particleCount: 120,
        spread: 70,
        startVelocity: 45,
        scalar: 0.9,
        origin: { y: 0.4 },
      })
    )
    .catch(() => {});
}

  const finished = qIndex >= QUESTION_COUNT - 1 && locked;

  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Letters Quiz</h2>
        <Link href="/letters" className="rounded-xl border bg-white px-3 py-1.5 text-sm shadow hover:shadow-md">
          ← Back to Letters
        </Link>
      </div>

      {!finished ? (
        <>
          <div className="rounded-2xl bg-white p-4 shadow">
            <p className="mb-2 text-slate-700">Listen and pick the letter.</p>
            <button
              onClick={hear}
              className="rounded-xl border bg-white px-4 py-2 shadow hover:shadow-md disabled:opacity-50"
              disabled={locked}
            >
              ▶️ Hear sound
            </button>
          </div>

          <div className="grid grid-cols-3 gap-3 md:max-w-lg">
            {options.map((opt) => (
              <button
                key={opt.id}
                onClick={() => choose(opt.id)}
                disabled={locked}
                className={`rounded-2xl border bg-white py-6 text-3xl font-bold shadow hover:shadow-md disabled:opacity-60 ${
                  shakeId === opt.id ? "wg-shake" : ""
                }`}
              >
                {opt.grapheme}
              </button>
            ))}
          </div>
        </>
      ) : (
        <div className="rounded-2xl bg-white p-6 text-center shadow">
          <div className="mb-2 text-2xl font-bold">Great job!</div>
          <div className="mb-4 text-slate-700">Final score: <b>{score}</b></div>
          <Link href="/letters" className="rounded-xl border bg-white px-4 py-2 shadow hover:shadow-md inline-block">
            ← Back to Letters
          </Link>
        </div>
      )}
    </div>
  );
}
