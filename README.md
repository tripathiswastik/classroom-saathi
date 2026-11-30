# Classroom Saathi

Voice-first fractions tutor for middle-school students (Classes 6–8) who ask questions in **Hindi, English, or Hinglish**.

## Quick start (Docker)

Starts the main screen on port `3000` with **zero secret keys** and no `.env` file required:

```bash
docker compose up --build
```

Open `http://localhost:3000`.

## Hosted website

GitHub Pages publishes the app at <https://tripathiswastik.github.io/classroom-saathi/> after the deployment workflow succeeds.

- **Microphone privacy**: Classroom Saathi stores no login, student data, or history, and **Clear & exit** erases session memory. However, browsers implement the Web Speech API differently—many send spoken audio to an online speech-recognition service for transcription. A pre-recording notice is displayed before the microphone starts, and typing works completely offline with zero audio transmission.
- **Hinglish voice testing**: The `Hinglish / English` speech option uses the `en-IN` locale. Real-world code-switching between Hindi and English and regional accents varies across browsers and devices, so verify Hinglish speech capture on target classroom phones/laptops and rely on the mandatory **Check what I heard** confirmation editor when words are misheard.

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
4. Tutor speaks and captions a short explanation in the student's language mix (with a live **Explain in** toggle for English / Hinglish / हिंदी), worked example, and proportional fraction-bar visual.
5. Student answers one practice question aloud or by typing, receives immediate feedback, and can wipe the session cleanly via **Clear & exit**.

## Supported topics (Classes 6–8 Fractions)

- **Basics & mixed fractions**: numerator/denominator concepts, mixed ↔ improper conversion (`2 1/3`, `2 सही 1/3`), proper fraction guardrails
- **Simplifying & comparing**: lowest form (`न्यूनतम रूप`), equivalent fractions, comparing two fractions or `'of'`/`'का'` products
- **Addition & subtraction**: like/unlike denominators, mixed fractions, whole ± fraction (`2 + 1/3`, `1 - 2/5`), multi-term expressions, and `"subtract A from B"`
- **Multiplication & `'of'`/`'का'`**: proper, mixed, whole × fraction (`24 का 1/2`, `7 × 3/5`, `2 3/4 का 1/2`), plus area and unit-rate word problems
- **Division & reciprocals (`व्युत्क्रम`)**: fraction ÷ fraction, whole ÷ fraction, fraction ÷ whole, mixed division, divide-by-zero checks, and reciprocal classification
- **Out-of-scope guardrail**: decimals, percentages, algebra, and non-fraction questions are declined without guessing and paired with fraction examples

## Project structure

- `index.html`, `styles.css`, `src/app.js` — mobile-friendly single-screen UI, phase/voice state machine, and sliding/staggered motion layers
- `src/reactBits.js` — zero-dependency UI motion and stepper helpers (`prefers-reduced-motion` safe)
- `src/fractionTutor.js` — deterministic Classes 6–8 fractions pedagogy, Hindi/Devanagari/Hinglish/English parser, and practice evaluator
- `src/speechAdapter.js` — honest Web Speech API wrapper with capability detection, abort/cancellation guards, and failure handling
- `src/publicFiles.js` — allowlist controlling exposed static assets
- `server.js` — zero-dependency Node static server + `/health` endpoint
- `tests/fractionTutor.test.js`, `tests/publicFiles.test.js`, `tests/speechAdapter.test.js` — 30 unit tests (`npm test` / `node --test tests/*.test.js`)
- `Classroom-Saathi-Pitch-Deck.pdf` — text-readable pitch deck covering problem, users, dependencies, and launch plan
- `docs/demo-script.md` — < 3 minute YouTube demo recording guide
