# Wold Learner — Sprint 1 Notes

## Scope
- Letters grid (/letters) with per-letter practice & progress.
- Header always shows Points + Streak and updates live.
- Local-only Admin:
  - /admin (login, change creds, reset/seed, preview)
  - /admin/words (read-only summary + Top Letters)
- Words hidden for this sprint (redirects when letters-only).

## How to run
1. `cp .env.local.example .env.local`
2. `npm i`
3. `npm run dev`
4. Open http://localhost:3000

## Routes
- `/` → home
- `/letters` → letters grid
- `/letters/[A]` → letter detail (practice)
- `/admin` → login → dashboard (change creds, reset/seed, preview)
- `/admin/words` → read-only summary & Top Letters
- `/words` → placeholder (or redirect when `LETTERS_ONLY=true`)

## Data
- Audio (public):
  - Letter names: `/audio/letters-name/{a..z}.mp3`
  - Letter sounds: `/audio/en/letters/{a..z}.wav`
- Letters list: `src/data/letters.json`

## Progress engine (local only)
- File: `src/lib/progress.ts`
- Per-letter: xp, level (0..3), accuracy, attempts, correct, lastSeen
- User: points, streak, lastActiveDay
- Events: emits `wold-progress-updated` for live header/preview

## Admin
- Default creds: `Admin` / `Admin`
- Session stored in localStorage (key `wold_admin_session_v1`)
- Resets guarded by confirm dialogs
- Seed demo data helper for quick previews

## QA checklist
- Letters
  - Name uses `/audio/letters-name/a.mp3` etc.
  - Sound uses `/audio/en/letters/a.wav` etc.
  - “I got it right” → header Points/Streak update instantly
  - No hydration warnings in console
- Admin
  - Login required; wrong creds show error
  - Reset Letters / Reset All / Seed update header + tables
  - “Last seen” shows relative text; hover shows exact timestamp
- Admin/words
  - No Reset/Seed buttons (read-only)
  - Top Letters table updates after actions on /admin
- Words
  - Header link hidden when `NEXT_PUBLIC_LETTERS_ONLY=true`
  - Visiting `/words` redirects/placeholder OK

## Dev rules (for future sprints)
- Always provide full files when patching (no partial diffs).
- Double-check paths & existing assets before suggesting changes.
- If unsure, run `review` script and/or ask for a VS Code screenshot.
- Keep resets/seed actions only on `/admin`.
# Wold Learner — Sprint 1 Notes

## Scope (delivered)
- Letters grid (`/letters`) with per-letter practice page (`/letters/[A]`).
- Header shows live **Points** and **Streak** across the app.
- Local-only Admin:
  - `/admin` (login gate, change creds after login, Reset/Seed with confirm, preview table)
  - `/admin/words` (read-only summary + “Top Letters” table)
- Words are hidden for this sprint; `/words` redirects/placeholder when letters-only flag is enabled.

## How to run
1. Copy the example env:
   ```bash
   cp .env.local.example .env.local
