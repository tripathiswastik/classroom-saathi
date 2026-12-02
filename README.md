# Classroom Saathi

[![Live app](https://img.shields.io/badge/Demo-GitHub%20Pages-blue.svg)](https://tripathiswastik.github.io/classroom-saathi/)
[![Node.js 22+](https://img.shields.io/badge/node-22%2B-brightgreen.svg)](https://nodejs.org/)
[![Zero dependencies](https://img.shields.io/badge/dependencies-0-success.svg)](package.json)
[![MIT license](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Classroom Saathi is a voice-first fractions tutor for students in Classes 6–8. Ask a question in English, Hindi, or Hinglish. Check the transcript, then get a worked explanation, a visual, and one practice question.

Try questions like:

- “Yeh fraction 6/8 simplify kaise karun?”
- “What is 1/4 of 20 sweets?”
- “What is 1/3 of 3/4?”

## Run the app

Docker starts the app on port `3000`. No API keys or `.env` file are needed.

```bash
docker compose up --build
```

Open <http://localhost:3000>.

To run with Node.js instead, use Node.js 22 or newer:

```bash
npm start
```

The app has no npm runtime dependencies. To run the automated checks and real-question accuracy eval:

```bash
npm test
npm run eval
```

## Architecture

```mermaid
flowchart LR
    Student --> Browser[Browser interface<br/>index.html · styles.css]
    Browser --> App[src/app.js<br/>lesson flow and screen updates]
    App --> Speech[src/speechAdapter.js]
    Speech --> WebSpeech[Browser Web Speech APIs<br/>speech recognition and playback]
    WebSpeech --> App
    App --> Tutor[src/fractionTutor.js<br/>fraction rules and practice checks]
    Tutor --> App
    App --> Motion[src/reactBits.js<br/>stepper and interface motion]
    App --> Browser
    Node[Local Node server] --> Server[server.js]
    Server --> Assets[src/publicFiles.js<br/>public asset allowlist]
    Assets --> Browser
    Pages[GitHub Pages] --> Browser
```

## Topics

- Fraction basics and numerator/denominator concepts
- Simplifying and comparing fractions, including comparing products
- Addition and subtraction with like or unlike denominators, mixed fractions, whole numbers, remaining/left word problems, and multi-term expressions
- Multiplication, including `×` / `x` / `into`, and finding a fraction of a whole number or another fraction
- Area and unit-rate word problems
- Division, reciprocals, and divide-by-zero checks
- Mixed and improper fraction conversion

The tutor declines topics such as decimals, percentages, and algebra instead of trying to answer them as fraction questions.

## Voice and privacy

Voice input and spoken answers use the browser’s Web Speech APIs. The microphone flow has been tried on one device; browser and device support, available voices, and recognition accuracy still vary. Hinglish recognition uses the browser’s English (India) setting, so check the transcript before asking for an explanation.

Some browsers send microphone audio to an online speech-recognition service. Classroom Saathi does not save recordings, profiles, or question history on its server. Browser speech services have their own data handling; review the browser provider’s terms before using voice. Use the typed option if voice input is unavailable or preferred.

## Project files

- `index.html`, `styles.css` — the responsive interface
- `src/app.js` — screen flow, voice controls, human-approved share/issue drawers, and practice interaction
- `src/curriculumBank.js` — grounded NCERT Classes 6–8 Fractions source bank and citation lookup
- `src/fractionTutor.js` — fraction parsing, explanations, and answer checking
- `src/speechAdapter.js` — browser speech recognition, fraction-aware speech formatting, and speech synthesis
- `src/workflowHelpers.js` — human-approved WhatsApp summary, Sheet CSV export, and pilot issue report builders
- `src/reactBits.js` — small, dependency-free interface motion helpers
- `src/publicFiles.js`, `server.js` — static asset allowlist and local web server
- `eval/` — 24-question real-user evaluation harness (`eval/real_questions.json`, `eval/run_eval.mjs`) and weekly error log (`eval/failure_log.md`)
- `Dockerfile`, `docker-compose.yml` — container setup
- `.github/workflows/` — Pages deployment and Docker verification
- `tests/` — tutor, speech, curriculum, workflow, and static-file tests
- `docs/demo-script.md`, `Classroom-Saathi-Pitch-Deck.pdf` — demo and pitch materials

## Accuracy & weekly pilot workflow

1. **Grounded answers & citations**: Each lesson retrieves a matching NCERT Classes 6–8 Fractions reference from `src/curriculumBank.js` and displays the chapter/section on the lesson card. Out-of-scope questions return an ungrounded boundary notice instead of guessing.
2. **Human-approved daily sharing**: After a lesson, teachers or students can review and edit a plain summary in `Teacher log / WhatsApp` before copying it, opening a WhatsApp draft, or downloading a single Sheet `.csv` row.
3. **24-question accuracy gate & weekly error log**: `Flag wrong answer` exports a structured JSON case matching `eval/real_questions.json`. New bug traces are logged in `eval/failure_log.md`, fixed in `src/fractionTutor.js`, and gated by `npm run eval` in CI before deploying.

## Deployment

The Pages workflow deploys the app from `main` after the tutor test suite passes. When deployment is complete, open the [Classroom Saathi demo](https://tripathiswastik.github.io/classroom-saathi/). Allow microphone access for voice input; typed questions remain available as a fallback.

## License

This project is available under the [MIT License](LICENSE).
