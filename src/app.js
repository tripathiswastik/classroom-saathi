import {
  assessTranscriptClarity,
  buildFractionLesson,
  evaluatePracticeAnswer
} from './fractionTutor.js';
import {
  getSpeechCapabilities,
  startSpeechCapture,
  speakText,
  stopSpeech
} from './speechAdapter.js';
import {
  animateContentEnter,
  attachMagnet,
  attachSpotlightCards,
  setStepperPhase,
  triggerClickSpark
} from './reactBits.js';

const caps = getSpeechCapabilities();

const state = {
  recognitionLang: 'en-IN',
  activeRecognizer: null,
  confirmedQuestion: '',
  currentLesson: null,
  lastSpokenAudioText: '',
  lastLanguageMix: 'english'
};

const els = {
  flowStepper: document.getElementById('flowStepper'),
  exitBtn: document.getElementById('exitBtn'),
  capabilityBanner: document.getElementById('capabilityBanner'),
  askCard: document.getElementById('askCard'),
  langPills: document.querySelectorAll('.lang-pill'),
  askVoiceBtn: document.getElementById('askVoiceBtn'),
  askVoiceLabel: document.getElementById('askVoiceLabel'),
  voiceStatus: document.getElementById('voiceStatus'),
  sampleChips: document.querySelectorAll('.sample-chip'),
  toggleTypeBtn: document.getElementById('toggleTypeBtn'),
  typeQuestionForm: document.getElementById('typeQuestionForm'),
  questionInput: document.getElementById('questionInput'),
  confirmCard: document.getElementById('confirmCard'),
  confidenceTag: document.getElementById('confidenceTag'),
  confirmAlert: document.getElementById('confirmAlert'),
  transcriptEdit: document.getElementById('transcriptEdit'),
  confirmTranscriptBtn: document.getElementById('confirmTranscriptBtn'),
  rerecordBtn: document.getElementById('rerecordBtn'),
  lessonCard: document.getElementById('lessonCard'),
  confirmedQuestionText: document.getElementById('confirmedQuestionText'),
  lessonTitle: document.getElementById('lessonTitle'),
  lessonLangPills: document.querySelectorAll('.lesson-lang-pill'),
  replayAudioBtn: document.getElementById('replayAudioBtn'),
  stopAudioBtn: document.getElementById('stopAudioBtn'),
  audioNotice: document.getElementById('audioNotice'),
  lessonExplanation: document.getElementById('lessonExplanation'),
  lessonExample: document.getElementById('lessonExample'),
  fractionVisual: document.getElementById('fractionVisual'),
  suggestionsBlock: document.getElementById('suggestionsBlock'),
  suggestionChips: document.getElementById('suggestionChips'),
  practiceBlock: document.getElementById('practiceBlock'),
  practicePrompt: document.getElementById('practicePrompt'),
  practiceVoiceConfirm: document.getElementById('practiceVoiceConfirm'),
  practiceSpokenEdit: document.getElementById('practiceSpokenEdit'),
  confirmPracticeVoiceBtn: document.getElementById('confirmPracticeVoiceBtn'),
  rerecordPracticeBtn: document.getElementById('rerecordPracticeBtn'),
  practiceForm: document.getElementById('practiceForm'),
  answerVoiceBtn: document.getElementById('answerVoiceBtn'),
  answerVoiceLabel: document.getElementById('answerVoiceLabel'),
  practiceInput: document.getElementById('practiceInput'),
  practiceVoiceStatus: document.getElementById('practiceVoiceStatus'),
  feedbackBox: document.getElementById('feedbackBox'),
  feedbackText: document.getElementById('feedbackText'),
  newQuestionBtn: document.getElementById('newQuestionBtn'),
  askDifferentBtn: document.getElementById('askDifferentBtn')
};

function initCapabilities() {
  const notes = [];
  if (!caps.sttAvailable) {
    notes.push('Voice input is unavailable in this browser. Type your question below to run the full lesson.');
    els.askVoiceBtn.disabled = true;
    els.answerVoiceBtn.disabled = true;
    els.typeQuestionForm.classList.remove('hidden');
    els.toggleTypeBtn.setAttribute('aria-expanded', 'true');
  }
  if (!caps.ttsAvailable) {
    notes.push('Audio playback is unavailable here; full text captions are shown below.');
    els.replayAudioBtn.disabled = true;
  }
  if (notes.length > 0) {
    els.capabilityBanner.textContent = notes.join(' ');
    els.capabilityBanner.classList.remove('hidden');
  }
}

function buildBarRow(label, num, den, altColor = false) {
  const safeDen = Math.max(1, den);
  const safeNum = Math.max(0, Math.min(safeDen, num));

  const row = document.createElement('div');
  row.className = 'visual-row';

  const cap = document.createElement('div');
  cap.className = 'visual-caption';
  cap.innerHTML = `<span>${label}</span><span>${num}/${den}</span>`;

  const bar = document.createElement('div');
  bar.className = 'fraction-bar';

  if (safeDen <= 16) {
    bar.style.gridTemplateColumns = `repeat(${safeDen}, 1fr)`;
    for (let i = 0; i < safeDen; i += 1) {
      const cell = document.createElement('div');
      cell.className = 'fraction-cell';
      cell.style.setProperty('--cell-i', String(i));
      if (i < safeNum) {
        cell.classList.add(altColor ? 'shaded-alt' : 'shaded');
      }
      bar.appendChild(cell);
    }
  } else {
    const pct = Math.round((safeNum / safeDen) * 100);
    bar.style.gridTemplateColumns = `${pct}% ${100 - pct}%`;
    const filled = document.createElement('div');
    filled.className = `fraction-cell ${altColor ? 'shaded-alt' : 'shaded'}`;
    const rest = document.createElement('div');
    rest.className = 'fraction-cell';
    bar.appendChild(filled);
    bar.appendChild(rest);
  }

  row.appendChild(cap);
  row.appendChild(bar);
  return row;
}

function renderVisual(visual) {
  els.fractionVisual.innerHTML = '';
  if (!visual) {
    els.fractionVisual.classList.add('hidden');
    return;
  }
  els.fractionVisual.classList.remove('hidden');

  // Multi-fraction addition visual: one bar per term + result bar
  if (visual.kind === 'many' && Array.isArray(visual.fractions)) {
    const altColors = [false, true, false, true, false];
    visual.fractions.forEach((f, idx) => {
      const opLabel = idx === 0 ? '' : ` ${f.op} `;
      const label = `${opLabel}${f.raw}`;
      els.fractionVisual.appendChild(buildBarRow(label.trim(), f.num, f.den, altColors[idx % altColors.length]));
    });
    if (visual.result) {
      const r = visual.result;
      const resultLabel = `= ${visual.label || `${r.num}/${r.den}`}`;
      els.fractionVisual.appendChild(buildBarRow(resultLabel, Math.min(r.num, r.den), r.den, false));
    }
    return;
  }

  const p = visual.primary;
  if (p.num <= p.den) {
    els.fractionVisual.appendChild(buildBarRow(visual.secondary ? 'First fraction' : 'Fraction parts', p.num, p.den, false));
  } else {
    const whole = Math.floor(p.num / p.den);
    const rem = p.num % p.den;
    if (rem === 0) {
      els.fractionVisual.appendChild(buildBarRow(`${whole} whole(s) (${p.num}/${p.den} = ${whole})`, p.den, p.den, false));
    } else {
      els.fractionVisual.appendChild(buildBarRow(`Improper (${whole} whole + ${rem}/${p.den})`, rem, p.den, false));
    }
  }

  if (visual.secondary) {
    const s = visual.secondary;
    els.fractionVisual.appendChild(buildBarRow('Compared / simplified', s.num, s.den, true));
  }
}

function speakLessonAudio(text, langMix) {
  state.lastSpokenAudioText = text;
  state.lastLanguageMix = langMix;
  if (!caps.ttsAvailable) {
    els.audioNotice.textContent = 'Audio output is unavailable in this browser; captions are displayed above.';
    els.audioNotice.classList.remove('hidden');
    return;
  }
  els.audioNotice.classList.add('hidden');
  speakText(text, langMix, (speaking) => {
    els.stopAudioBtn.classList.toggle('hidden', !speaking);
  });
}

function showConfirmationStep(transcript, confidence = null) {
  stopSpeech();
  const clarity = assessTranscriptClarity(transcript, confidence);

  els.askCard.classList.add('hidden');
  els.lessonCard.classList.add('hidden');
  els.confirmCard.classList.remove('hidden');
  setStepperPhase(els.flowStepper, 2);
  animateContentEnter(els.confirmCard);

  els.transcriptEdit.value = transcript;
  els.confidenceTag.textContent = typeof confidence === 'number' && confidence > 0
    ? `Speech match ${Math.round(confidence * 100)}%`
    : 'Voice transcript';

  if (clarity.needsExtraCheck) {
    els.confirmAlert.textContent = 'Check the numbers and words carefully before I answer.';
    els.confirmAlert.classList.remove('hidden');
  } else {
    els.confirmAlert.classList.add('hidden');
  }
  els.transcriptEdit.focus();
}

function syncLessonLangPills(langMix) {
  els.lessonLangPills.forEach((pill) => {
    pill.classList.toggle('active', pill.dataset.explainLang === langMix);
  });
}

function renderLesson(questionText, preferredLang = null) {
  const clean = questionText.trim();
  if (!clean) return;

  stopSpeech();
  const effectivePreferred = preferredLang || (state.recognitionLang === 'hi-IN' ? 'hindi' : null);
  const lesson = buildFractionLesson(clean, effectivePreferred);
  state.confirmedQuestion = clean;
  state.currentLesson = lesson;
  syncLessonLangPills(lesson.language);

  els.askCard.classList.add('hidden');
  els.confirmCard.classList.add('hidden');
  els.lessonCard.classList.remove('hidden');
  setStepperPhase(els.flowStepper, 3);
  animateContentEnter(els.lessonCard);

  els.confirmedQuestionText.textContent = clean;
  els.lessonTitle.textContent = lesson.title;
  animateContentEnter(els.lessonTitle, 'rb-blur-enter');
  els.lessonExplanation.textContent = lesson.explanation;

  if (lesson.workedExample) {
    els.lessonExample.textContent = lesson.workedExample;
    els.lessonExample.classList.remove('hidden');
  } else {
    els.lessonExample.classList.add('hidden');
  }

  renderVisual(lesson.visual || null);

  // Out-of-scope fallback suggestions
  els.suggestionChips.innerHTML = '';
  if (!lesson.supported && Array.isArray(lesson.suggestions)) {
    els.suggestionsBlock.classList.remove('hidden');
    for (const item of lesson.suggestions) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sample-chip';
      btn.textContent = item;
      btn.addEventListener('click', () => renderLesson(item));
      els.suggestionChips.appendChild(btn);
    }
  } else {
    els.suggestionsBlock.classList.add('hidden');
  }

  // Practice block
  els.feedbackBox.classList.add('hidden');
  els.practiceVoiceConfirm.classList.add('hidden');
  els.practiceInput.value = '';
  els.practiceVoiceStatus.textContent = '';
  els.practiceVoiceStatus.classList.remove('error');

  if (lesson.supported && lesson.practice) {
    els.practiceBlock.classList.remove('hidden');
    els.practicePrompt.textContent = lesson.practice.prompt;
    const audioScript = `${lesson.explanation} ${lesson.workedExample || ''} ${lesson.practice.prompt}`;
    speakLessonAudio(audioScript, lesson.language);
  } else {
    els.practiceBlock.classList.add('hidden');
    speakLessonAudio(lesson.explanation, lesson.language);
  }
}

function checkPracticeAnswer(rawAnswer) {
  if (!state.currentLesson?.practice) return;
  const result = evaluatePracticeAnswer(
    rawAnswer,
    state.currentLesson.practice,
    state.currentLesson.language
  );

  els.feedbackBox.classList.remove('hidden', 'ok', 'retry');
  els.feedbackBox.classList.add(result.correct ? 'ok' : 'retry');
  els.feedbackText.textContent = result.feedback;

  if (result.correct && state.currentLesson.practice.visualAfter) {
    renderVisual(state.currentLesson.practice.visualAfter);
  }
  if (result.correct) {
    triggerClickSpark(els.feedbackBox);
  }

  speakLessonAudio(result.feedback, state.currentLesson.language);
}

function resetSession() {
  stopSpeech();
  if (state.activeRecognizer) {
    try {
      state.activeRecognizer.abort();
    } catch {
      // Ignore abort errors
    }
    state.activeRecognizer = null;
  }

  state.confirmedQuestion = '';
  state.currentLesson = null;
  state.lastSpokenAudioText = '';
  els.questionInput.value = '';
  els.transcriptEdit.value = '';
  els.practiceInput.value = '';
  els.practiceSpokenEdit.value = '';
  els.voiceStatus.textContent = '';
  els.voiceStatus.classList.remove('error');
  els.practiceVoiceStatus.textContent = '';
  els.practiceVoiceStatus.classList.remove('error');
  els.askVoiceLabel.textContent = 'Ask a question';
  els.askVoiceBtn.classList.remove('listening');
  els.answerVoiceLabel.textContent = 'Answer aloud';

  els.confirmCard.classList.add('hidden');
  els.lessonCard.classList.add('hidden');
  els.askCard.classList.remove('hidden');
  setStepperPhase(els.flowStepper, 1);
  animateContentEnter(els.askCard);
}

// Event wiring
els.langPills.forEach((pill) => {
  pill.addEventListener('click', () => {
    els.langPills.forEach((p) => p.classList.remove('active'));
    pill.classList.add('active');
    state.recognitionLang = pill.dataset.lang || 'en-IN';
  });
});

els.toggleTypeBtn.addEventListener('click', () => {
  const isHidden = els.typeQuestionForm.classList.toggle('hidden');
  els.toggleTypeBtn.setAttribute('aria-expanded', String(!isHidden));
  if (!isHidden) els.questionInput.focus();
});

els.typeQuestionForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const val = els.questionInput.value.trim();
  if (!val) {
    els.voiceStatus.textContent = 'Type a fraction question first, or tap Ask a question.';
    els.voiceStatus.classList.add('error');
    return;
  }
  renderLesson(val);
});

els.sampleChips.forEach((chip) => {
  chip.addEventListener('click', () => {
    const q = chip.dataset.question || chip.textContent;
    showConfirmationStep(q, 1);
  });
});

function beginQuestionListening() {
  if (!caps.sttAvailable) return;
  stopSpeech();
  els.voiceStatus.textContent = 'Listening — ask your fraction question now';
  els.voiceStatus.classList.remove('error');
  els.askVoiceBtn.classList.add('listening');
  els.askVoiceLabel.textContent = 'Listening...';

  state.activeRecognizer = startSpeechCapture({
    lang: state.recognitionLang,
    onResult: ({ transcript, confidence }) => {
      els.voiceStatus.textContent = '';
      els.voiceStatus.classList.remove('error');
      showConfirmationStep(transcript, confidence);
    },
    onError: ({ message }) => {
      els.voiceStatus.textContent = message;
      els.voiceStatus.classList.add('error');
      els.typeQuestionForm.classList.remove('hidden');
      els.toggleTypeBtn.setAttribute('aria-expanded', 'true');
    },
    onEnd: () => {
      els.askVoiceBtn.classList.remove('listening');
      els.askVoiceLabel.textContent = 'Ask a question';
      state.activeRecognizer = null;
    }
  });
}

els.askVoiceBtn.addEventListener('click', beginQuestionListening);

els.confirmTranscriptBtn.addEventListener('click', () => {
  const edited = els.transcriptEdit.value.trim();
  if (!edited) {
    els.confirmAlert.textContent = 'Please type or record a question first.';
    els.confirmAlert.classList.remove('hidden');
    return;
  }
  triggerClickSpark(els.confirmTranscriptBtn, { sparkCount: 6, sparkRadius: 20 });
  renderLesson(edited);
});

els.rerecordBtn.addEventListener('click', () => {
  els.confirmCard.classList.add('hidden');
  els.askCard.classList.remove('hidden');
  setStepperPhase(els.flowStepper, 1);
  animateContentEnter(els.askCard);
  if (caps.sttAvailable) beginQuestionListening();
});

els.lessonLangPills.forEach((pill) => {
  pill.addEventListener('click', () => {
    const chosen = pill.dataset.explainLang;
    if (state.confirmedQuestion && chosen) {
      renderLesson(state.confirmedQuestion, chosen);
    }
  });
});

els.replayAudioBtn.addEventListener('click', () => {
  if (state.lastSpokenAudioText) {
    speakLessonAudio(state.lastSpokenAudioText, state.lastLanguageMix);
  }
});

els.stopAudioBtn.addEventListener('click', () => {
  stopSpeech();
  els.stopAudioBtn.classList.add('hidden');
});

function beginPracticeListening() {
  if (!caps.sttAvailable) return;
  stopSpeech();
  els.practiceVoiceStatus.textContent = 'Listening for your answer...';
  els.practiceVoiceStatus.classList.remove('error');
  els.answerVoiceLabel.textContent = 'Listening...';

  state.activeRecognizer = startSpeechCapture({
    lang: state.recognitionLang,
    onResult: ({ transcript }) => {
      els.practiceVoiceStatus.textContent = '';
      els.practiceVoiceStatus.classList.remove('error');
      els.practiceVoiceConfirm.classList.remove('hidden');
      els.practiceSpokenEdit.value = transcript;
      els.practiceSpokenEdit.focus();
    },
    onError: ({ message }) => {
      els.practiceVoiceStatus.textContent = message;
      els.practiceVoiceStatus.classList.add('error');
      els.practiceInput.focus();
    },
    onEnd: () => {
      els.answerVoiceLabel.textContent = 'Answer aloud';
      state.activeRecognizer = null;
    }
  });
}

els.answerVoiceBtn.addEventListener('click', beginPracticeListening);
els.rerecordPracticeBtn.addEventListener('click', beginPracticeListening);

els.confirmPracticeVoiceBtn.addEventListener('click', () => {
  const val = els.practiceSpokenEdit.value.trim();
  if (!val) return;
  els.practiceVoiceConfirm.classList.add('hidden');
  checkPracticeAnswer(val);
});

els.practiceForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const val = els.practiceInput.value.trim();
  if (!val) return;
  checkPracticeAnswer(val);
});

els.newQuestionBtn.addEventListener('click', resetSession);
els.askDifferentBtn.addEventListener('click', resetSession);
els.exitBtn.addEventListener('click', resetSession);

initCapabilities();
attachSpotlightCards('.spotlight-card');
attachMagnet([els.askVoiceBtn, els.confirmTranscriptBtn]);
attachMagnet(els.sampleChips, { strength: 0.08, maxOffset: 3 });
