# Sprint 1 — Backlog

## Admin
- [ ] **/admin/words**: add/edit/delete words, bulk import (CSV), dedupe/normalize tools
- [ ] **Reset user progress**: one-click clear of letters/words stats (confirm modal)

## Practice
- [ ] Practice flow (letters vs. words lanes), with progress write-back to:
      - `letters.stats.v1` per letter
      - `words.stats.v1` per word
- [ ] Streaks/points, simple session summary

## Polish
- [ ] Audio robustness: graceful error for missing/blocked audio, optional mute toggle
- [ ] Success toasts (Profile save, etc.)
- [ ] (Optional) Audio normalization script (EBU R128) under `/scripts`

## Nice-to-Have
- [ ] Centralize thresholds/config for levels/XP
- [ ] Basic analytics hooks

**Notes**  
- Keep kid-first UI: large tap targets, minimal choices.
- No duplicate avatar editors; Profile is source of truth.
