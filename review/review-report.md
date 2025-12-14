# Wold Learner – Code Review

## File tree (src)
```
├─ app
│   ├─ admin
│   │   ├─ page.tsx
│   │   └─ words
│   │       └─ page.tsx
│   ├─ favicon.ico
│   ├─ globals.css
│   ├─ layout.tsx
│   ├─ letters
│   │   ├─ [id]
│   │   │   └─ page.tsx
│   │   ├─ page.tsx
│   │   └─ quiz
│   │       └─ page.tsx
│   ├─ page.tsx
│   ├─ profile
│   │   └─ page.tsx
│   └─ words
│       └─ page.tsx
├─ components
│   ├─ AppHeaderShell.tsx
│   ├─ HeaderProgress.tsx
│   └─ LettersScreen.tsx
├─ data
│   ├─ letters.json
│   └─ words.json
├─ lib
│   ├─ audio.ts
│   └─ progress.ts
└─ store
    └─ useAppStore.ts
```
## Routes
- src/app/admin/page.tsx
- src/app/admin/words/page.tsx
- src/app/letters/page.tsx
- src/app/letters/quiz/page.tsx
- src/app/letters/[id]/page.tsx
- src/app/page.tsx
- src/app/profile/page.tsx
- src/app/words/page.tsx

## Header / Letters Checks
- Header Home link: ✅
- Header Admin link: ✅
- Points/Streak shown in header: ✅
- LettersScreen bumps lastSeen: ✅ off
- LettersScreen hides empty/unstable 'Last seen': ✅

## Hydration / server misuse (browser APIs in Server Components)
- src/app/admin/page.tsx
- src/app/admin/words/page.tsx

## Possibly unused files (not reachable from app/layout + pages)
- src/app/globals.css
- src/components/AppHeaderShell.tsx
- src/data/words.json

## Largest source files (top 20)
- src/app/admin/page.tsx — 12.1 KB
- src/app/profile/page.tsx — 11.1 KB
- src/app/letters/quiz/page.tsx — 5.5 KB
- src/app/page.tsx — 5.3 KB
- src/lib/progress.ts — 5 KB
- src/app/admin/words/page.tsx — 4.9 KB
- src/components/LettersScreen.tsx — 4.6 KB
- src/store/useAppStore.ts — 4.2 KB
- src/app/letters/[id]/page.tsx — 2.9 KB
- src/lib/audio.ts — 2.7 KB
- src/data/letters.json — 2.5 KB
- src/app/layout.tsx — 2.1 KB
- src/components/HeaderProgress.tsx — 1.4 KB
- src/components/AppHeaderShell.tsx — 1.1 KB
- src/app/globals.css — 0.8 KB
- src/data/words.json — 0.6 KB
- src/app/letters/page.tsx — 0.2 KB
- src/app/words/page.tsx — 0.2 KB