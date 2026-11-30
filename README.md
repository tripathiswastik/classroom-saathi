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

The student can speak or type. Spoken input is shown for correction before the tutor works on it.

```mermaid
flowchart TD
    A[Ask aloud] --> B[Browser speech recognition]
    B --> D[Review and correct transcript]
    D --> E[Confirm question]
    C[Type a question] --> F[Fraction tutor]
    E --> F
    F --> G{Supported fraction question?}
    G -- No --> H[Show a clear limit and example questions]
    H --> I[Choose an example or ask again]
    I --> A
    G -- Yes --> J[Show worked steps and fraction visual]
    J --> K[Read or hear the explanation]
    K --> L[Try one practice question by voice or text]
    L --> M[Check the answer]
    M --> A
```

For example, the tutor breaks “What is 1/3 of 3/4?” into the same kind of steps shown in the lesson:

```text
Start with 3/4  →  take 1/3 of those 3 shaded parts  →  3/12 = 1/4
```

The tutor uses fixed math rules; it does not send questions to an LLM. When it cannot safely interpret a question, it asks the student to clarify or choose an example.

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
- Addition and subtraction with like or unlike denominators, mixed fractions, whole numbers, and multi-term expressions
- Multiplication, including finding a fraction of a whole number or another fraction
- Area and unit-rate word problems
- Division, reciprocals, and divide-by-zero checks
- Mixed and improper fraction conversion

The tutor declines topics such as decimals, percentages, and algebra instead of trying to answer them as fraction questions.

## Voice and privacy

Voice input and spoken answers use the browser’s Web Speech APIs. The microphone flow has been tried on one device; browser and device support, available voices, and recognition accuracy still vary. Hinglish recognition uses the browser’s English (India) setting, so check the transcript before asking for an explanation.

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
