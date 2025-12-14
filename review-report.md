# Wold Learner – Quick Review Report

## File Tree (src)
```
├─ app
│   ├─ admin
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
│   ├─ AvatarWidget.tsx
│   ├─ Hydrator.tsx
│   ├─ LettersScreen.tsx
│   └─ PointsBar.tsx
├─ data
│   ├─ letters.json
│   └─ words.json
├─ lib
│   ├─ audio.ts
│   └─ progress.ts
└─ store
    └─ useAppStore.ts

```
## Routes (pages detected)
- src\app\admin\words\page.tsx
- src\app\letters\page.tsx
- src\app\letters\quiz\page.tsx
- src\app\letters\[id]\page.tsx
- src\app\profile\page.tsx
- src\app\words\page.tsx

## Header status
- Header file(s) found: (none matched *Header*.tsx)
- Home link in header: ❌
- Admin link in header: ❌
- Points/Streak in header: ❌

## Letters page checks
- LettersScreen path: `src\components\LettersScreen.tsx`
- Exports default component: ✅
- Duplicate Home/Admin inside LettersScreen: ❌ (remove local header)
- bumpLetterLastSeen calls total: 2
  - Called in onPlayName start: ✅
  - Called in onPlaySound start: ✅
- “Last seen” hidden when empty: ✅

## Progress library
- Exists: ✅ (src\lib\progress.ts)
- Dispatch/update hook present: ✅

## Imports / tsconfig
- Uses @/ alias in files: ⚠️ yes
- tsconfig paths for @/*: ✅ present

## TODOs
- Remove local header buttons from `LettersScreen.tsx`.
- Add a small Points/Streak widget to the **global header**.
- Ensure header shows **Home** and **Admin** links globally.