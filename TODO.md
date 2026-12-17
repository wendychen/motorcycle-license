# To do

Everything planned in phases 1–8 is merged and live. What's left is mostly content, plus a
few improvements. Estimates assume one focused person (or one AI-assisted session).

## Content

| Item | Estimate | Notes |
|---|---|---|
| Explanations for the remaining ~805 questions | 6–10 h total (≈30–45 min per 50 questions, scene by scene) | Write/edit in the app as admin (question card → Explanation → Edit). Draft with AI, then review. Start with "Tricky" questions and the 126 legal-number questions. |
| Photos for more keywords | 1–2 h for ~10 more keywords | Add to `KEYWORD_PHOTOS` in `src/data/question-photos.ts`. Still missing (no CC0 Taiwan photo found yet): 平交道, 隧道, 安全帽, 騎樓/人行道, 加油站, 國道, 酒測, 校園/學童. Only CC0 / public-domain (Wikimedia Commons); captions must not reveal answers. Coverage today: 172 questions. |
| Hand-picked photos + tips for specific questions | 5–10 min per question | `QUESTION_PHOTOS` (as done for Q572, Q604, Q715). |
| Diagram for "overtaking" (no CC0 photo of a scooter mid-overtake) | 30 min | Simple SVG drawn in code. |
| Verify legal numbers against current law | 2–4 h | Phase 3 flagged 126 questions (`penalty: true`). For each, add a "rule updated" note to its explanation where the law changed after bank 115.1 (e.g. phone/smoking fines, unlicensed riding). Never change the official answer. |

## Setup (owner)

| Item | Estimate | Notes |
|---|---|---|
| Turn on Ask AI | 10 min | Vercel env: `AI_MODEL` + `AI_API_KEY` (+ `AI_BASE_URL` if not Groq). Free tiers: Groq, OpenRouter free models, Google Gemini (check current terms). Local: Ollama with `AI_BASE_URL=http://localhost:11434/v1`. |
| Rotate the local test password | 2 min | `.env.local` → `ADMIN_PASSWORD` (local only). |

## Improvements

| Item | Estimate | Notes |
|---|---|---|
| Load the English question text only when English is selected | 1 h | Main bundle ~250 KB gzip carries both languages. |
| Show explanations in the results review after a practice round | 30 min | Currently on the question card and mistakes list. |
| Lazy-load the per-scene 3D code | 1–2 h | three.js chunk ~450 KB gzip loads after the page; could split per scene. |
| Tidy React Fast Refresh warnings in `src/components/three/kit.tsx` | 20 min | Move constants (`COLORS`, `signFaces`, hooks) to a separate module. |
| Admin: edit question photos and captions in the app | 3–4 h | Today they're code (`question-photos.ts`). |
| Check for a new official bank version | 15 min each time | `npm run import-bank -- <pdf>` and `-- --en <pdf>`; review the changed/answer-changed lists. |
