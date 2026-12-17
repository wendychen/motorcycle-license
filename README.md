# 機車筆試練習 · Motorcycle license quiz

Practice app for Taiwan's motorcycle written test, built on the Highway Bureau's official
question bank (115.1, 808 text questions). TanStack Start + React 19 + Tailwind v4, deployed
on Vercel. Progress is stored in the browser (localStorage); there is no backend or account.

## Develop

```sh
npm install
npm run dev          # http://localhost:3000
npm run typecheck
npm run lint
npm test             # unit tests (Vitest)
npm run build && npm run preview
npm run smoke -- http://localhost:3000   # browser check, desktop + mobile (needs `npx playwright install chromium`)
```

## Question data

`src/data/questions.json` (Chinese) and `src/data/questions.en.json` (the Highway Bureau's
official English edition) are generated from the official PDFs. Don't edit them by hand.

```sh
npm run import-bank -- path/to/機車駕照筆試題庫.pdf          # needs `mutool` (MuPDF) on PATH
npm run import-bank -- --en path/to/Motorcycle_..._English.pdf
```

The English import refuses (prints warnings and exits non-zero) if any question is missing or
its answer differs from the Chinese bank.

The importer prints which questions were added, removed, reworded or had their answer
changed, so a new bank version can be reviewed before committing. Question images live in
`public/question-images/` and are mapped in `src/data/question-images.ts`.

### Answers always follow the official bank

The real exam is graded against the official answer key, so **never change an answer to
match a newer law**. When a law changes before the bank does, keep the official answer and
add a "rule updated" note to that question's explanation.

### Checking for a new bank version

- Highway Bureau bank downloads: https://www.thb.gov.tw/ (駕照考驗 → 筆試題庫)
- English edition: https://www.thb.gov.tw/en/ (Popular Downloads)
- Official mock exam: https://www.mvdis.gov.tw/
- Law changes: https://motclaw.motc.gov.tw/

## Scenes

`src/data/scenes.ts` defines 10 road scenes (intersection, open road, mountain road…) and the
labelled points ("hotspots") in each. `src/data/question-tags.json` tags every question with
its main hotspot, up to two others it also fits, a short note of what it tests, and
`penalty: true` when the answer depends on a legal number (fine, points, suspension, deadline)
and should be re-checked when laws change. `/scenes` lists them all and links each point to a
practice set. Tests fail if a question is untagged or a point is empty.

## 3D scenes

The landing page is a full-screen three.js scene (React Three Fiber), built entirely in code:
`src/components/three/` holds the shared kit (roads, signs, buildings, vehicles), the scooter,
the 10 scenes and `registry.ts` (camera, lighting, hotspot anchors per scene). It loads lazily
after the page; a still image from `public/scenes/` shows meanwhile and when WebGL is missing.
After changing a scene, re-render the stills and share image:

```sh
npm run render-scenes -- http://localhost:3000          # all scenes, or add scene ids
```

Hotspot label positions live in `src/components/three/anchors.ts` (plain data, so the landing
page can use them without loading three.js); tests check every anchor names a real hotspot.

## Admin account and sync

Only the owner signs in (`/admin`); guests never do and their progress stays in their browser.
The admin's progress syncs across devices through a Neon Postgres database (Vercel
Marketplace, free plan), merging rather than overwriting when two devices both changed
(`src/lib/progress-merge.ts`).

Environment variables (Vercel project → Settings → Environment Variables):

| Name | Purpose |
|---|---|
| `ADMIN_PASSWORD` | Admin password (set it yourself; mark it Sensitive) |
| `ADMIN_USERNAME` | Optional, defaults to `admin` |
| `SESSION_SECRET` | Signs the session cookie (random, already set) |
| `DATABASE_URL` | Added by the Neon integration |

Production syncs the `admin` row; preview deployments and local development use their own
rows (`admin-preview`, `admin-local`), so testing never touches real progress. For local
development, `vercel env pull .env.local` and add a local `ADMIN_PASSWORD`; then
`npm run test:sync` runs a two-device sync test.

## Learning tools

- **Explanations** (`src/data/explanations.ts` for built-in examples): shown after answering.
  The admin can write or edit them in the app; they're saved in the `explanations` table
  (per environment) and override the built-ins.
- **Review schedule** (`src/lib/review.ts`): correct answers return after 1, 3, 7, 14, 30 and
  60 days; wrong ones right away. "Due for review" on the Study hub.
- **Mistakes list** (`/mistakes`): every question whose last answer was wrong, with correct
  answer, explanation, photo tips and memo; print or save as PDF.
- **Ask AI** (admin only): any OpenAI-compatible API. Set `AI_MODEL` plus `AI_API_KEY`
  (and `AI_BASE_URL` if not Groq), e.g. Groq, OpenRouter, Google Gemini's OpenAI endpoint, or
  `AI_BASE_URL=http://localhost:11434/v1` for a local Ollama. "Insert into memo" adds the
  answer to the question's memo.
- **Rule notes**: questions tagged `penalty: true` show a note that the official answer is
  graded and link to current law.

## Progress files

Progress lives in the browser (`localStorage`). The Study hub can export it to a JSON file and
import it on another device (`src/lib/progress-file.ts` validates every field and rejects
malformed files). Account-based sync is planned.

## Reference photos

`src/data/question-photos.ts` maps question numbers to photos in `public/photos/`. Only
public-domain or CC0 images (Wikimedia Commons, Taiwanese where possible), each with author and
source. Captions must not reveal the answer; tips are shown after answering.

## Languages

繁體中文 and English, switched from the menu at the top right. The choice is stored in a `lang`
cookie so the server renders the right language; first visits default to English only when the
browser prefers English. UI strings live in `src/i18n/zh-TW.ts` (source of truth) and
`src/i18n/en.ts`, which must match its shape or the typecheck fails.

## Exam format (since 2026-01-30)

50 multiple-choice questions, 30 minutes, 85 to pass: 正確觀念與態度 24%, 主動停讓文化 24%,
安全駕駛能力 22%, 危險感知 30% (15 hazard-perception scenario/video questions). The bank PDF has
no hazard-perception questions, so the mock exam here covers the 35 text questions
(12 / 12 / 11).
