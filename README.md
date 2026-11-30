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

The app has no npm runtime dependencies. To run the automated checks:

```bash
npm test
```

## How a lesson works

1. The student asks by voice, or types a question.
2. The app shows the recognized words so the student can correct them before continuing.
3. A rule-based tutor solves supported fraction questions and shows its steps.
4. The student can hear the explanation, switch its language, and try one practice question.

The tutor uses fixed math rules; it does not send questions to an LLM. When it cannot safely interpret a question, it asks the student to clarify or choose an example.

## Topics

- Fraction basics and numerator/denominator concepts
- Simplifying and comparing fractions, including comparing products
- Addition and subtraction with like or unlike denominators, mixed fractions, whole numbers, and multi-term expressions
- Multiplication, including finding a fraction of a whole number or another fraction
- Area and unit-rate word problems
- Division, reciprocals, and divide-by-zero checks
- Mixed and improper fraction conversion

The tutor declines topics such as decimals, percentages, and algebra instead of trying to answer them as fraction questions.

## Voice and privacy

Voice input and spoken answers use the browser’s Web Speech APIs. Browser and device support, available voices, and recognition accuracy vary. Hinglish recognition uses the browser’s English (India) setting, so check the transcript before asking for an explanation.

Some browsers send microphone audio to an online speech-recognition service. Classroom Saathi does not save recordings, profiles, or question history on its server. Browser speech services have their own data handling; review the browser provider’s terms before using voice. Use the typed option if voice input is unavailable or preferred.

## Project files

- `index.html`, `styles.css` — the responsive interface
- `src/app.js` — screen flow, voice controls, and practice interaction
- `src/fractionTutor.js` — fraction parsing, explanations, and answer checking
- `src/speechAdapter.js` — browser speech recognition and speech synthesis
- `src/reactBits.js` — small, dependency-free interface motion helpers
- `src/publicFiles.js`, `server.js` — static asset allowlist and local web server
- `Dockerfile`, `docker-compose.yml` — container setup
- `.github/workflows/` — Pages deployment and Docker verification
- `tests/` — tutor, speech, and static-file tests
- `docs/demo-script.md`, `Classroom-Saathi-Pitch-Deck.pdf` — demo and pitch materials

## Deployment

The Pages workflow deploys the app from `main` after the tutor test suite passes. When deployment is complete, open the [Classroom Saathi demo](https://tripathiswastik.github.io/classroom-saathi/). Allow microphone access for voice input; typed questions remain available as a fallback.

## License

This project is available under the [MIT License](LICENSE).
