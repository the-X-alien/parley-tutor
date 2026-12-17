# Parley

**Say it out loud. Work it out.**

Parley is a free voice AI tutor for middle and high school students. It talks with you, asks the next question instead of handing over the answer, draws beside you on a shared whiteboard, reads your textbook pages, and keeps a recap at the end. It runs entirely in the browser and uses your own free Google Gemini key (with Groq as an optional backup).

- Live app: [https://parley-6pja80.freebuff.site](https://parley-6pja80.freebuff.site)
- Source: [github.com/the-X-alien/parley-tutor](https://github.com/the-X-alien/parley-tutor)
- License: MIT

## What it does

- **Socratic voice tutor.** Web Speech recognition and speech synthesis, push-to-talk, hands-free barge-in, and a typed fallback when a browser has no speech support. Replies are short and always end with one guiding question.
- **Shared whiteboard.** The tutor sketches steps with a safe, structured drawing schema. Students can draw with pen, erase, undo, clear, and export a PNG snapshot. The board is saved with each session.
- **Bring your own key.** Gemini is the primary provider and Groq is optional. Keys are tested against the provider's model list, stored only in this browser's `localStorage`, and sent only to that provider from the browser. There is no Parley backend, billing, or subscription.
- **Uploads.** PDFs are extracted, chunked, and searched in the browser with a lightweight TF-IDF-style ranker, so only relevant passages go to the model. Images are downscaled and sent as vision input.
- **Practice.** Generates four fresh problems from the session, gives hints on wrong answers without revealing the result, confirms the correct answer with a short explanation, and records accuracy.
- **Recaps, history, and progress.** Each session ends with an AI-written or honest fallback recap, board snapshot, practice results, and uploads. History supports filters and search. Progress shows stats, skills, subjects, recaps, and safety check-ins.
- **Local profiles and guardian view.** Multiple local profiles on one browser, optional PIN, student and guardian roles. A guardian can view recaps and progress but cannot start sessions or read API keys.
- **Safety.** A fixed local guard pauses the lesson and shares real crisis resources if a student mentions self-harm. A safety check-in is recorded in the guardian view. The tutor prompt forbids diagnosing, pretending to be a person, or asking for personal details.
- **177 subjects and courses** across math, science, English, history, world languages, test prep, arts, computer science, business, and IB. Search on `/subjects` or in the subject picker.

## Quick start

Requirements: Node.js 20 or newer and npm.

```bash
npm install
npm run dev
```

Open the printed URL (default `http://localhost:5173`). Click **Open Parley**, create a local profile, and paste a free Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey). A Groq key from [Groq Console](https://console.groq.com/keys) is optional.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server on `0.0.0.0`. |
| `npm run build` | Typecheck and build the static site to `dist/`. |
| `npm run preview` | Serve the production build locally. |
| `npm run typecheck` | Run `tsc --noEmit`. |
| `npm run lint` | Run ESLint over the project. |
| `npm test` | Run unit tests with Vitest. |
| `npm run test:e2e` | Run Playwright browser tests against the production preview. |
| `npm run fixtures` | Regenerate the small PDF, PNG, and TXT test fixtures. |

## How it is built

- **Stack:** Vite 7, React 19, TypeScript, React Router, plain CSS design tokens, `pdfjs-dist`, `marked` + `dompurify` + KaTeX for rich replies, `lucide-react` icons. Fonts are Fraunces (display serif) and Mulish (body) via `@fontsource-variable`.
- **Design:** a warm editorial system — cream and umber paper tones, Fraunces headings, Mulish UI text, pill and pastel accents, soft borders, and paper-collage illustrations. The marketing pages and app screens share the same tokens (`src/styles/base.css`, `src/styles/aristo.css`, `src/styles/aristo-app.css`). All illustrations in `public/images/` are original images made for Parley; no third-party brand assets or copy are used.
- **Hosting:** static files. Any static host (or the included Freebuff Sites manifest flow) works, with a SPA fallback to `index.html`.
- **Data:** IndexedDB database `parley-db` with `sessions` and `documents` stores; `localStorage` keys `parley.profiles.v1`, `parley.activeProfile.v1`, `parley.keys.v1`, and `parley.settings.v1`.

```text
src/
  components/        Shared UI, marketing layout, whiteboard, practice, subject picker
  context/           App context: profiles, keys, settings, provider status
  data/subjects.ts   177 subjects with category, level, and focus
  hooks/             useVoiceTutor (speech recognition, synthesis, barge-in)
  lib/               ai.ts (providers, prompts, parsing), guards.ts, pdf.ts,
                     storage.ts, whiteboard.ts, richText.ts, utils.ts, types.ts
  pages/             Marketing pages, LocalSignIn, and app pages
  styles/            base.css tokens, marketing.css, app.css, tutor.css
tests/
  unit/              Vitest tests for guards, AI parsing, retrieval, subjects, whiteboard, utils
  e2e/               Playwright spec using mocked speech and AI
  browser-mocks.js   Browser-side speech and provider doubles for the e2e spec
  make-fixtures.mjs  Generates the PDF, PNG, and TXT fixtures
public/              favicon, robots.txt, llms.txt
```

## Privacy and limits

- API keys, sessions, uploads, and profiles stay in this browser. Parley has no server that sees them. Clearing site data removes everything.
- Messages, selected textbook excerpts, and uploaded images are sent directly from the browser to Google or Groq under that provider's free-tier terms.
- Parley is a study aid, not a teacher, therapist, or emergency service. AI models can make mistakes. A guardian view is a prompt for conversation, not a grade.
- Voice input needs a browser with the Web Speech API (recent Chrome, Edge, or Safari). Firefox uses the typed chat.
- Free-tier keys have rate limits set by the provider. Parley does not include or ship any API key, demo mode, or scripted tutor.

## Testing notes

- `npm test` runs 52 unit tests covering the crisis guard, echo filter, model selection, prompt building, reply parsing, practice parsing, recap parsing, fallback recap, PDF tokenizing/chunking/retrieval, subject catalogue integrity, whiteboard hit-testing and text helpers, and formatting utilities.
- `npm run test:e2e` drives the built app in Chromium with `tests/browser-mocks.js`, which replaces speech recognition, speech synthesis, and both AI providers. It covers public page overflow at 1440px and 390px, first-run setup, key validation, a typed and a hands-free turn, whiteboard drawing, PDF and image uploads, practice, recap, history, progress, settings, local profiles, PIN unlock, and guardian restrictions. **It does not use a real microphone, speaker, or API key.**
- If Playwright's Chromium cannot launch on a minimal Linux machine, install its system dependencies (`npx playwright install --with-deps chromium`) or point `E2E_BASE_URL` at a deployed instance (`E2E_BASE_URL=https://… npm run test:e2e`).

## License

MIT © 2026 Dhiaan Dave. See [LICENSE](LICENSE).
