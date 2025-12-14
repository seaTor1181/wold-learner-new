// src/lib/audio.ts
// Uses your existing assets:
//  - Name:   /audio/letters-name/<letter>.mp3            (lowercase)
//  - Sound:  /audio/en/letters/<letter>_v1.wav           (lowercase)
// Fallbacks: try a few common variants, then TTS cue so it still differs from "Name".

type Candidate = string;

const PHONEME_CUES: Record<string, { cue: string; rate?: number }> = {
  A: { cue: "ah"  },
  B: { cue: "buh" },
  C: { cue: "kuh" },
  D: { cue: "duh" },
  E: { cue: "eh"  },
  F: { cue: "fff" },
  G: { cue: "guh" },
  H: { cue: "huh" },
  I: { cue: "ih"  },
  J: { cue: "juh" },
  K: { cue: "kuh" },
  L: { cue: "luh" },
  M: { cue: "muh" },
  N: { cue: "nuh" },
  O: { cue: "aw"  },
  P: { cue: "puh" },
  Q: { cue: "kwuh"},
  R: { cue: "ruh" },
  S: { cue: "sss" },
  T: { cue: "tuh" },
  U: { cue: "uh"  },
  V: { cue: "vuh" },
  W: { cue: "wuh" },
  X: { cue: "ks"  },
  Y: { cue: "yuh" },
  Z: { cue: "zuh" },
};

function speak(text: string, rate?: number) {
  if (typeof window === "undefined" || typeof speechSynthesis === "undefined") return;
  const u = new SpeechSynthesisUtterance(text);
  if (rate) u.rate = rate;
  speechSynthesis.speak(u);
}

// Try candidates in order; resolve on first successful .play()
async function tryPlay(candidates: Candidate[]): Promise<boolean> {
  if (typeof window === "undefined") return false;
  for (const src of candidates) {
    try {
      const a = new Audio(src);
      await a.play();
      return true;
    } catch {
      // try next
    }
  }
  return false;
}

/** Speak the letter name using your recorded clip if present, else TTS of the name. */
export async function playLetterName(letter: string) {
  const l = letter.toLowerCase();
  const candidates: Candidate[] = [
    `/audio/letters-name/${l}.mp3`,
    // fallbacks just in case someone drops different encodings
    `/audio/letters-name/${l}.wav`,
    `/audio/letters-name/${l}.m4a`,
    `/audio/letters-name/${l}.ogg`,
  ];
  const ok = await tryPlay(candidates);
  if (!ok) {
    // fallback: speak the letter name
    speak(letter.toUpperCase(), 1);
  }
}

/** Play the letter's phoneme using your recorded clip if present, else a short TTS cue. */
export async function playLetterPhoneme(letter: string) {
  const l = letter.toLowerCase();
  const candidates: Candidate[] = [
    `/audio/letters-sound/${l}.mp3`,
    // fallbacks just in case someone drops different encodings
    `/audio/letters-sound/${l}.wav`,
    `/audio/letters-sound/${l}.m4a`,
    `/audio/letters-sound/${l}.ogg`,
  ];
  const ok = await tryPlay(candidates);
  if (!ok) {
    const cfg = PHONEME_CUES[letter.toUpperCase()] || { cue: l, rate: 0.9 };
    speak(cfg.cue, cfg.rate ?? 1);
  }
}
