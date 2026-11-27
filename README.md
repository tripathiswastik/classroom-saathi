# Classroom Saathi

Voice-first fractions tutor for middle-school students (Classes 6–8) who ask questions in **Hindi, English, or Hinglish**.

## Quick start (Docker)

Starts the main screen on port `3000` with **zero secret keys** and no `.env` file required:

```bash
docker compose up --build
```

Open `http://localhost:3000`.

## Hosted website

GitHub Pages publishes the app at <https://tripathiswastik.github.io/classroom-saathi/> after the deployment workflow succeeds. The website uses browser speech recognition and synthesis, so allow microphone access. If voice recognition is unavailable, use the typed question option.

## Quick start (Node.js)

Requires Node.js 20+ (tested on Node 26.7.0) with zero npm dependencies:

```bash
npm start
```

Run unit tests:

```bash
npm test
```

## Environment variables

No API keys are required. See [`.env.example`](.env.example) for optional `HOST` and `PORT` overrides; the app boots cleanly without a `.env` file.

## End-to-end flow

1. Student taps **Ask a question** (or uses the text fallback if microphone/Web Speech API is unavailable).
2. Student speaks in Hindi, English, or Hinglish (for example: `"Yeh fraction 6/8 simplify kaise karun?"`).
3. App displays the transcript for **mandatory confirmation, editing, or re-recording** before answering.
4. Tutor speaks and captions a short explanation in the student's language mix with one worked example and a proportional fraction-bar visual.
5. Student answers one practice question aloud or by typing, receives immediate feedback, and can wipe the session cleanly via **Clear & exit**.

## Project structure

- `index.html`, `styles.css`, `src/app.js` — mobile-friendly single-screen UI and state machine
- `src/fractionTutor.js` — deterministic Classes 6–8 fractions pedagogy, Hinglish/Hindi/English parser, and practice evaluator
- `src/speechAdapter.js` — honest Web Speech API wrapper with explicit capability detection and failure handling
- `server.js` — zero-dependency Node static server + `/health` endpoint
- `tests/fractionTutor.test.js` — unit test suite (`node --test`)
- `Classroom-Saathi-Pitch-Deck.pdf` — text-readable pitch deck covering problem, users, dependencies, and launch plan
- `docs/demo-script.md` — < 3 minute YouTube demo recording guide
