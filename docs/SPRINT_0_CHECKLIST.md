# Sprint 0 — Definition of Done (APPROVED ✅)

**Approved:** Oct 4, 2025

## Home
- [x] Landing with 4 cards: Practice (placeholder), Letters, Words, Profile
- [x] Cards link to `/letters`, `/words`, `/profile`

## Letters (/letters)
- [x] Adaptive auto-fit grid for all 26 letters
- [x] Each tile: big glyph, Level pill, XP bar
- [x] Buttons: ▶ Name (letter name), ▶ Sound (phoneme)
- [x] No Home/Back buttons
- [x] Local progress storage (`letters.stats.v1`)

## Words (/words)
- [x] Read-only learner list from `words.stats.v1`
- [x] Kid-friendly controls: big Level buttons (All/0/1/2/3) + Sort chips (A→Z/Level/XP/Recent)
- [x] Each word shows Level, XP, Attempts/Correct, Last seen
- [x] No Home/Back buttons

## Profile (/profile)
- [x] Edit name + ▶ Say name (browser TTS)
- [x] Avatar picker with same images as global widget (`/avatars/{cat|dino|robot|unicorn}.png`)
- [x] Emits `profile:update` on changes
- [x] Links to Letters & Words sections
- [x] No duplicate avatar editor elsewhere

## Global Avatar
- [x] Bottom-right `AvatarWidget` is read-only, synced with `profile.v1`, updates on `profile:update`

## Out of Scope (Deferred)
- [ ] Admin adds/edits words
- [ ] Practice flow (letters/words sessions)
- [ ] Admin: reset user progress
- [ ] Audio normalization & error toasts
