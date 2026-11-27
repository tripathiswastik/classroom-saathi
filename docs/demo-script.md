# Classroom Saathi — YouTube Demo Script (2m 40s)

**Setup before recording**
- Start the app with `docker compose up --build` (or `node server.js`).
- Open `http://localhost:3000` in Chrome or Edge at a mobile-width viewport (~412×915) beside a terminal window.
- Allow microphone access for `localhost`.

## Shot-by-shot script

### 0:00 – 0:25 | Problem & Zero-Key Boot
- **Screen**: Terminal running `docker compose up` -> switch to mobile browser at `http://localhost:3000`.
- **Voiceover**: "In Indian middle-school classrooms, students often get stuck on one math step—like simplifying a fraction—but stay quiet because the class moves on or typing in English feels slow. This is Classroom Saathi: a single-screen voice tutor for Classes 6–8 that runs in Docker with zero API keys."

### 0:25 – 1:10 | Ask Aloud + Mandatory Transcript Confirmation
- **Action**: Tap **Ask a question** and say: *"Yeh fraction 6/8 simplify kaise karun?"*
- **Screen**: Pause on the **Check what I heard** confirmation screen. Briefly edit or highlight that numbers can be corrected before answering. Tap **Confirm & explain**.
- **Voiceover**: "The biggest risk in classroom voice tools is misheard numbers. Classroom Saathi always shows what it heard first so the student can confirm, edit, or re-record before getting an answer."

### 1:10 – 1:55 | Bilingual Explanation, Visual Bar & Practice Question
- **Action**: Let audio play (with captions and the `6/8` fraction bar visible). Then tap **Answer aloud** (or type) `teen batta char` / `3/4` and submit.
- **Screen**: Feedback banner turns green (`Bilkul sahi`), and the visual diagram compares `6/8` directly against `3/4`.
- **Voiceover**: "It answers in the same Hinglish mix with one worked example, a visual fraction bar, and one immediate practice question. Spoken answers like 'teen batta char' are checked right away."

### 1:55 – 2:35 | Failure Modes & Privacy Reset
- **Action**:
  1. Tap **Ask another question** and ask an out-of-scope question (`"What is photosynthesis?"`) to show the honest scope boundary and clickable fraction suggestions.
  2. Mention what happens when mic input fails or is unsupported (honest `"I couldn’t hear that clearly"` prompt + open text fallback—never simulated speech).
  3. Tap **Clear & exit** to show all session state wiped with zero login or stored student data.
- **Voiceover**: "Outside fractions, it says so honestly instead of guessing. When mic audio fails or isn't supported, the full lesson still works via text. One tap on Clear & exit erases the session—no login, no personal data kept. Thanks for watching."
