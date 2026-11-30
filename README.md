# 🎙️ Classroom Saathi

[![Live Demo](https://img.shields.io/badge/Demo-GitHub%20Pages-blue.svg)](https://tripathiswastik.github.io/classroom-saathi/)
[![Node.js 20+](https://img.shields.io/badge/node-%3E%3D20.0.0-brightgreen.svg)](https://nodejs.org/)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-success.svg)](package.json)
[![Tests: 32 Passing](https://img.shields.io/badge/Tests-32%20passing-brightgreen.svg)](tests/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Author: Swastik Tripathi](https://img.shields.io/badge/Author-Swastik%20Tripathi-blueviolet.svg)](https://github.com/tripathiswastik)

Voice-first fractions tutor built for middle-schoolers (Classes 6–8) who get stuck on math in class, hate typing on mobile keyboards, or think naturally in Hinglish.

A student taps the mic and asks, *“Sir, yeh fraction kaise simplify hoga?”* Classroom Saathi captures the audio, surfaces the transcript for mandatory review, and returns a step-by-step spoken explanation in Hindi, English, or mixed Hinglish alongside proportional fraction-bar visuals and a practice drill. Still confused? They just ask again.

---

## 💡 Solution Architecture & Pedagogy Loop

```mermaid
flowchart TD
    A["Spoken Question<br/>Hindi • English • Hinglish"] --> B["Web Speech API<br/>SpeechRecognition (en-IN / hi-IN)"]
    B --> C{"Check What I Heard<br/>Mandatory Confirmation Buffer"}
    C -->|Misheard / Edit| D["Student Taps & Edits Text<br/>Zero Audio Re-run Needed"]
    C -->|Confirmed| E["Deterministic Fractions Engine<br/>src/fractionTutor.js"]
    E -->|Out-of-Scope Math| F["Honest Refusal<br/>Declines Algebra/Decimals with Examples"]
    E -->|Valid Fraction Problem| G["Trilingual Explanation<br/>Worked Steps + Fraction-Bar Visualizer"]
    G --> H["Text-to-Speech Output<br/>SpeechSynthesis Engine"]
    G --> I["Interactive Practice Question<br/>Immediate Voice/Text Feedback"]
```

---

## 🎯 Key Defensible Invariants

1. **Zero LLM Hallucinations (Deterministic Engine)**:
   All fractions math—simplification, lowest form (`न्यूनतम रूप`), like/unlike denominators, mixed fractions (`2 सही 1/3`), and reciprocals (`व्युत्क्रम`)—runs through a deterministic rule-based tutor. No third-party LLM APIs, no prompt drifting, and zero API costs.
2. **Anti-Hallucination Transcript Guard**:
   Classrooms are noisy. Background chatter and regional accents can trip up speech-to-text models. To prevent explaining the wrong concept, the interface forces a **"Check what I heard"** confirmation step before the engine computes an answer. Students can tap to edit any misheard words in seconds.
3. **Trilingual Code-Switching**:
   Handles mixed Indian classroom phrasing out of the box (*"Ek bata teen plus do bata paanch"* or *"How to convert improper fraction into mixed fraction"*). Students can toggle explanation delivery between **English**, **Hinglish**, and **हिंदी** at any time.
4. **Strict Scope Boundaries**:
   Non-fraction queries (percentages, decimals, algebraic equations, or generic trivia) are gracefully declined with clear fraction examples rather than guessing.
5. **Session Privacy & Zero Tracking**:
   No logins, no tracking cookies, and zero student profiles saved to a database. Tapping **Clear & exit** wipes session memory instantly.

---

## 🚀 Quickstart

### 1. Run with Docker (Recommended)
Starts the application on port `3000` with **zero API keys** and no environment file required:

```bash
docker compose up --build
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 2. Run Locally with Node.js
Requires Node.js 20+ (tested on Node 26.x). Zero npm package installations needed:

```bash
# Start local development server
npm start

# Run the automated unit test suite (32 tests)
node --test tests/*.test.js
```

### 3. Hosted Preview
Classroom Saathi deploys automatically via GitHub Pages:  
👉 **[tripathiswastik.github.io/classroom-saathi](https://tripathiswastik.github.io/classroom-saathi/)**

---

## 📚 Curriculum Coverage (Classes 6–8 Fractions)

- **Basics & Visual Modeling**: Numerator/denominator concepts, proper fraction rules, mixed ↔ improper conversion (`2 1/3`, `2 सही 1/3`).
- **Simplifying & Lowest Form**: Finding greatest common divisors, reducing to lowest form (`न्यूनतम रूप`), and verifying equivalent fractions.
- **Addition & Subtraction**: Like and unlike denominators (LCM), mixed fractions, whole number $\pm$ fraction (`2 + 1/3`, `1 - 2/5`), multi-term expressions, and *"subtract A from B"* phrasing.
- **Multiplication & 'Of' / 'का'**: Proper, mixed, and whole $\times$ fraction calculations (`24 का 1/2`, `7 × 3/5`, `2 3/4 का 1/2`), plus proportional area modeling (`1/3 of 3/4`).
- **Division & Reciprocals**: Fraction $\div$ fraction, whole $\div$ fraction, divide-by-zero checks, and reciprocal classification (`व्युत्क्रम`).
- **Graceful Out-of-Scope Fallback**: Non-fraction math (decimals, algebra) is politely declined without guessing.

---

## 📁 Repository Structure

```
classroom-saathi/
├── index.html                   # Mobile-first single-screen accessible UI
├── styles.css                   # Custom responsive design & fraction visualizer
├── server.js                    # Zero-dependency Node.js HTTP server & /health check
├── Dockerfile                   # Hardened multi-stage container build
├── docker-compose.yml           # Single-command local container orchestration
├── package.json                 # Project configuration (0 external dependencies)
├── src/
│   ├── app.js                   # State machine orchestrator & speech coordination
│   ├── fractionTutor.js         # Deterministic fraction pedagogy & multilingual parser
│   ├── speechAdapter.js         # Web Speech API wrapper with abort guards
│   ├── publicFiles.js           # Static asset security allowlist
│   └── reactBits.js             # Zero-dependency staggered UI motion helpers
├── tests/
│   ├── fractionTutor.test.js    # Pedagogy, multilingual parsing & arithmetic tests
│   ├── speechAdapter.test.js    # Speech synthesis & recognition lifecycle tests
│   └── publicFiles.test.js      # Static file serving security tests
├── docs/
│   ├── demo-script.md           # 3-minute video demonstration guide
│   └── pitch-deck.html          # Lightweight pitch presentation
└── Classroom-Saathi-Pitch-Deck.pdf # Founder pitch presentation
```

---

## 👤 Author

- **Swastik Tripathi** — [GitHub (@tripathiswastik)](https://github.com/tripathiswastik) • [LinkedIn](https://www.linkedin.com/in/swastik-tripathi-52333511a/)

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).

---

## 🏷️ Repository Metadata & Topic Tags
- **About Description**: Voice-first fractions tutor for middle-school students (Classes 6–8) supporting spoken Hindi, English, and Hinglish.
- **Core Topics**: `edtech` `voice-first` `fractions-tutor` `web-speech-api` `hinglish` `k12-education` `zero-dependencies` `docker` `javascript`
