# Real-User Accuracy & Failure Log (Weekly Loop)

Track wrong answers collected from student/teacher tests and pilot sessions, record **why** each happened, fix the root cause, and keep the case permanently in `eval/real_questions.json`.

| Date / Week | Input Heard | What Went Wrong | Root Cause (Why) | Fix & Regression Case |
| --- | --- | --- | --- | --- |
| Baseline Pilot | `"3/2"` spoken as `"3 by 2"` misheard as `"32"` | Solved wrong fraction/number silently in voice mode | Web Speech `en-IN` merges `"3 by 2"` under classroom noise without human verification | Added mandatory Step 2 editable confirmation card (`showConfirmationStep`) + clarity check |
| Baseline Pilot | `"What is 32 by 4 by 6?"` | Dropped the `by 6` and answered `32/4 = 8` | Chained `a/b/c` regex matched only the first pair | Added `hasChainedOrAmbiguousMath` check (`q19`) |
| Baseline Pilot | `"what is 2 / 3 x 9 / 10"` | Did not recognize lowercase `x` as multiply; tried wrong route | Multiply regex only checked `×`, `*`, `multiply`, `times`, `guna` | Added `/\\d\\s*x\\s*\\d/i` multiplication detector (`q09`) |
| Baseline Pilot | `"A tank is 7/8 full and 1/3 water is used how much water is left?"` | Treated `"left"` / `"remaining"` as addition (`29/24`) | `wantsSubtractionCue` missed `"left"`, `"remaining"`, `"बचा"` | Added subtraction word-problem cues (`q04`, expected `13/24`) |
| Baseline Pilot | `"Panch Panch."` spoken during practice drill | Failed to grade spoken `5` cleanly | Mic echoed the Hindi digit word twice (`"Panch Panch."`) | Added repeated single-word echo collapsing in `evaluatePracticeAnswer` (`q10`) |
| Baseline Pilot | `"3/4"` read aloud by browser TTS as `"third April"` | `SpeechSynthesis` treated slash ratios as calendar dates | Raw `n/d` passed directly to TTS | Added `formatTextForSpeech` converting `n/d` to `"n over d"` / `"n बटा d"` (`q24`) |
| Baseline Pilot | `"what is the difference between dot and a line"` | Needed clean non-guessing boundary instead of fallback math | Non-fraction geometry topic outside Classes 6–8 fractions scope | Explicitly returns `out_of_scope` + `curriculumRef.grounded = false` (`q20`) |
