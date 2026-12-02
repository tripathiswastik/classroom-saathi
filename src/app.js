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
  choreographChildren,
  setStepperPhase,
  syncSegmentedGlider
} from './reactBits.js';
import {
  buildPilotIssueRecord,
  buildSheetCsvRow,
  buildTeacherShareSummary,
  buildWhatsAppDraftUrl
} from './workflowHelpers.js';

const caps = getSpeechCapabilities();

const state = {
  phase: 'ask', // 'ask' | 'confirm' | 'lesson'
  recognitionLang: 'en-IN',
  activeCapture: null,
  captureId: 0,
  listeningTarget: null, // null | 'question' | 'practice'
  confirmedQuestion: '',
  currentLesson: null,
  practiceScoredForLesson: false,
  lastPracticeOutcome: 'not_attempted',
  solvedCount: 0,
  lastSpokenAudioText: '',
  lastLanguageMix: 'english'
};

const els = {
  flowStepper: document.getElementById('flowStepper'),
  sessionBadge: document.getElementById('sessionBadge'),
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
  lessonSource: document.getElementById('lessonSource'),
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
  askDifferentBtn: document.getElementById('askDifferentBtn'),
  toggleShareBtn: document.getElementById('toggleShareBtn'),
  toggleIssueBtn: document.getElementById('toggleIssueBtn'),
  workflowDrawer: document.getElementById('workflowDrawer'),
  workflowPreview: document.getElementById('workflowPreview'),
  copySummaryBtn: document.getElementById('copySummaryBtn'),
  openWhatsAppBtn: document.getElementById('openWhatsAppBtn'),
  downloadCsvBtn: document.getElementById('downloadCsvBtn'),
  workflowStatus: document.getElementById('workflowStatus'),
  issueDrawer: document.getElementById('issueDrawer'),
  issueReasonSelect: document.getElementById('issueReasonSelect'),
  issueNoteInput: document.getElementById('issueNoteInput'),
  downloadIssueBtn: document.getElementById('downloadIssueBtn'),
  copyIssueBtn: document.getElementById('copyIssueBtn'),
  issueStatus: document.getElementById('issueStatus')
};

const PHASE_STEPS = { ask: 1, confirm: 2, lesson: 3 };

function setPhase(nextPhase) {
  state.phase = nextPhase;
  els.askCard.classList.toggle('hidden', nextPhase !== 'ask');
  els.confirmCard.classList.toggle('hidden', nextPhase !== 'confirm');
  els.lessonCard.classList.toggle('hidden', nextPhase !== 'lesson');
  setStepperPhase(els.flowStepper, PHASE_STEPS[nextPhase] || 1);

  if (nextPhase !== 'lesson') {
    els.stopAudioBtn.classList.add('hidden');
  }

  const activeCard = nextPhase === 'ask'
    ? els.askCard
    : (nextPhase === 'confirm' ? els.confirmCard : els.lessonCard);
  animateContentEnter(activeCard);
  choreographChildren(activeCard);
  activeCard.querySelectorAll('.lang-toggle').forEach(syncSegmentedGlider);
}

function stopListening() {
  state.captureId += 1;
  state.listeningTarget = null;
  if (state.activeCapture) {
    const capture = state.activeCapture;
    state.activeCapture = null;
    capture.cancel();
  }
  els.askVoiceBtn.classList.remove('listening');
  els.askVoiceLabel.textContent = 'Ask a question';
  els.answerVoiceLabel.textContent = 'Answer aloud';
}

function stopAllAudio() {
  stopSpeech();
  els.stopAudioBtn.classList.add('hidden');
}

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

function buildBarRow(label, shadedNum, den, altColor = false, displayRatio = null) {
  const safeDen = Math.max(1, den);
  const safeNum = Math.max(0, Math.min(safeDen, shadedNum));

  const row = document.createElement('div');
  row.className = 'visual-row';

  const cap = document.createElement('div');
  cap.className = 'visual-caption';
  const leftSpan = document.createElement('span');
  leftSpan.textContent = label;
  const rightSpan = document.createElement('span');
  rightSpan.textContent = displayRatio || `${shadedNum}/${den}`;
  cap.append(leftSpan, rightSpan);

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
    bar.append(filled, rest);
  }

  row.append(cap, bar);
  return row;
}

function appendFractionVisualRow(label, num, den, altColor = false) {
  if (num < 0) {
    els.fractionVisual.appendChild(buildBarRow(`${label} (negative)`, 0, den, altColor, `${num}/${den}`));
    return;
  }
  if (num <= den) {
    els.fractionVisual.appendChild(buildBarRow(label, num, den, altColor));
    return;
  }
  const whole = Math.floor(num / den);
  const rem = num % den;
  if (rem === 0) {
    els.fractionVisual.appendChild(buildBarRow(`${label} (${whole} whole)`, den, den, altColor, `${num}/${den} = ${whole}`));
  } else {
    els.fractionVisual.appendChild(buildBarRow(`${label} (${whole} whole + ${rem}/${den})`, rem, den, altColor, `${num}/${den}`));
  }
}

function renderVisual(visual) {
  els.fractionVisual.innerHTML = '';
  if (!visual) {
    els.fractionVisual.classList.add('hidden');
    return;
  }
  els.fractionVisual.classList.remove('hidden');

  if (visual.kind === 'fraction_of_area' && visual.outer && visual.inner) {
    const { outer, inner, result, label } = visual;
    appendFractionVisualRow(`Step 1: Start with ${outer.raw} (${outer.num} of ${outer.den} shaded)`, outer.num, outer.den, false);

    const totalParts = outer.den * inner.den;
    const row = document.createElement('div');
    row.className = 'visual-row';
    const cap = document.createElement('div');
    cap.className = 'visual-caption';
    const leftSpan = document.createElement('span');
    leftSpan.textContent = `Step 2: Take ${inner.raw} of the shaded part`;
    const rightSpan = document.createElement('span');
    rightSpan.textContent = `${outer.num * inner.num}/${totalParts}${label && label !== `${outer.num * inner.num}/${totalParts}` ? ` = ${label}` : ''}`;
    cap.append(leftSpan, rightSpan);

    const bar = document.createElement('div');
    bar.className = 'fraction-bar';
    bar.style.gridTemplateColumns = `repeat(${totalParts}, 1fr)`;
    for (let i = 0; i < totalParts; i += 1) {
      const outerIdx = Math.floor(i / inner.den);
      const innerIdx = i % inner.den;
      const cell = document.createElement('div');
      cell.className = 'fraction-cell';
      cell.style.setProperty('--cell-i', String(i));
      if (outerIdx < outer.num) {
        cell.classList.add(innerIdx < inner.num ? 'shaded-focus' : 'shaded-dim');
      }
      if (innerIdx === inner.den - 1 && outerIdx < outer.num) {
        cell.classList.add('group-end');
      }
      bar.appendChild(cell);
    }
    row.append(cap, bar);
    els.fractionVisual.appendChild(row);
    return;
  }

  if (visual.kind === 'many' && Array.isArray(visual.fractions)) {
    visual.fractions.forEach((f, idx) => {
      const opLabel = idx === 0 ? '' : ` ${f.op || '+'} `;
      const label = `${opLabel}${f.raw}`.trim();
      appendFractionVisualRow(label, f.num, f.den, idx % 2 === 1);
    });
    if (visual.result) {
      const r = visual.result;
      const resultLabel = `= ${visual.label || `${r.num}/${r.den}`}`;
      appendFractionVisualRow(resultLabel, r.num, r.den, false);
    }
    return;
  }

  const p = visual.primary;
  appendFractionVisualRow(visual.secondary ? 'First fraction' : 'Fraction parts', p.num, p.den, false);

  if (visual.secondary) {
    const s = visual.secondary;
    appendFractionVisualRow('Compared / simplified', s.num, s.den, true);
  }
}

function speakLessonAudio(text, langMix) {
  state.lastSpokenAudioText = text;
  state.lastLanguageMix = langMix;
  if (!caps.ttsAvailable) {
    els.audioNotice.textContent = 'Audio output is unavailable in this browser; captions are displayed above.';
    els.audioNotice.classList.remove('hidden');
    els.stopAudioBtn.classList.add('hidden');
    return;
  }
  els.audioNotice.classList.add('hidden');
  speakText(text, langMix, (speaking) => {
    els.stopAudioBtn.classList.toggle('hidden', !speaking || state.phase !== 'lesson');
  });
}

function showConfirmationStep(transcript, confidence = null) {
  stopListening();
  stopAllAudio();
  const clarity = assessTranscriptClarity(transcript, confidence);

  setPhase('confirm');
  els.transcriptEdit.value = transcript;
  els.confidenceTag.textContent = typeof confidence === 'number' && confidence > 0
    ? `Speech match ${Math.round(confidence * 100)}%`
    : (state.recognitionLang === 'en-IN' ? 'Hinglish / English — check words' : 'Voice transcript');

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
  const toggleGroup = els.lessonLangPills[0]?.closest('.lang-toggle');
  if (toggleGroup) syncSegmentedGlider(toggleGroup);
}

function renderLesson(questionText, preferredLang = null, { focusLesson = true } = {}) {
  const clean = questionText.trim();
  if (!clean) return;

  stopListening();
  stopAllAudio();
  els.voiceStatus.textContent = '';
  els.voiceStatus.classList.remove('error');

  const effectivePreferred = preferredLang || (state.recognitionLang === 'hi-IN' ? 'hindi' : null);
  const lesson = buildFractionLesson(clean, effectivePreferred);
  state.confirmedQuestion = clean;
  state.currentLesson = lesson;
  state.practiceScoredForLesson = false;
  state.lastPracticeOutcome = 'not_attempted';
  syncLessonLangPills(lesson.language);

  setPhase('lesson');

  els.confirmedQuestionText.textContent = clean;
  els.lessonTitle.textContent = lesson.title;
  animateContentEnter(els.lessonTitle);
  els.lessonExplanation.textContent = lesson.explanation;

  if (lesson.workedExample) {
    els.lessonExample.textContent = lesson.workedExample;
    els.lessonExample.classList.remove('hidden');
  } else {
    els.lessonExample.classList.add('hidden');
  }

  const ref = lesson.curriculumRef;
  if (ref) {
    els.lessonSource.textContent = ref.grounded
      ? `Source: ${ref.source} · ${ref.section}`
      : ref.snippet;
    els.lessonSource.classList.toggle('is-ungrounded', !ref.grounded);
    els.lessonSource.classList.remove('hidden');
  } else {
    els.lessonSource.classList.add('hidden');
  }

  els.workflowDrawer.classList.add('hidden');
  els.issueDrawer.classList.add('hidden');
  els.toggleShareBtn.setAttribute('aria-expanded', 'false');
  els.toggleIssueBtn.setAttribute('aria-expanded', 'false');
  els.workflowStatus.textContent = '';
  els.issueStatus.textContent = '';
  els.issueNoteInput.value = '';

  renderVisual(lesson.visual || null);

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

  els.feedbackBox.classList.add('hidden');
  els.practiceVoiceConfirm.classList.add('hidden');
  els.practiceInput.value = '';
  els.practiceSpokenEdit.value = '';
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

  if (focusLesson) {
    els.lessonTitle.focus();
  }
}

function updateSessionBadge() {
  if (!els.sessionBadge) return;
  if (state.solvedCount > 0) {
    els.sessionBadge.textContent = `${state.solvedCount} solved`;
    els.sessionBadge.classList.remove('hidden');
  } else {
    els.sessionBadge.classList.add('hidden');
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

  if (result.correct) {
    state.lastPracticeOutcome = 'correct';
    if (!state.practiceScoredForLesson) {
      state.practiceScoredForLesson = true;
      state.solvedCount += 1;
      updateSessionBadge();
    }
    els.feedbackText.textContent = `You got it! ${result.feedback}`;
  } else {
    state.lastPracticeOutcome = 'needs_retry';
    els.feedbackText.textContent = result.feedback;
  }

  if (result.correct && state.currentLesson.practice.visualAfter) {
    renderVisual(state.currentLesson.practice.visualAfter);
  }

  speakLessonAudio(result.feedback, state.currentLesson.language);
}

function resetSession({ clearScore = false } = {}) {
  stopListening();
  stopAllAudio();

  state.confirmedQuestion = '';
  state.currentLesson = null;
  state.practiceScoredForLesson = false;
  state.lastPracticeOutcome = 'not_attempted';
  if (clearScore) {
    state.solvedCount = 0;
    updateSessionBadge();
  }
  state.lastSpokenAudioText = '';
  els.questionInput.value = '';
  els.transcriptEdit.value = '';
  els.practiceInput.value = '';
  els.practiceSpokenEdit.value = '';
  els.voiceStatus.textContent = '';
  els.voiceStatus.classList.remove('error');
  els.practiceVoiceStatus.textContent = '';
  els.practiceVoiceStatus.classList.remove('error');
  els.confirmAlert.classList.add('hidden');
  els.practiceVoiceConfirm.classList.add('hidden');
  els.workflowDrawer.classList.add('hidden');
  els.issueDrawer.classList.add('hidden');
  els.workflowPreview.value = '';
  els.workflowStatus.textContent = '';
  els.issueNoteInput.value = '';
  els.issueStatus.textContent = '';

  setPhase('ask');
  if (!els.askVoiceBtn.disabled) {
    els.askVoiceBtn.focus();
  } else {
    els.questionInput.focus();
  }
}

function startListening(target, { onResult, onError }) {
  if (!caps.sttAvailable) return;
  if (state.listeningTarget === target && state.activeCapture) {
    stopListening();
    return;
  }

  stopListening();
  stopAllAudio();

  const myCaptureId = ++state.captureId;
  state.listeningTarget = target;

  if (target === 'question') {
    els.voiceStatus.textContent = 'Listening — ask your fraction question now';
    els.voiceStatus.classList.remove('error');
    els.askVoiceBtn.classList.add('listening');
    els.askVoiceLabel.textContent = 'Listening...';
  } else {
    els.practiceVoiceStatus.textContent = 'Listening for your answer...';
    els.practiceVoiceStatus.classList.remove('error');
    els.answerVoiceLabel.textContent = 'Listening...';
  }

  state.activeCapture = startSpeechCapture({
    lang: state.recognitionLang,
    onResult: (payload) => {
      if (myCaptureId !== state.captureId) return;
      onResult(payload);
    },
    onError: (err) => {
      if (myCaptureId !== state.captureId) return;
      onError(err);
    },
    onEnd: () => {
      if (myCaptureId !== state.captureId) return;
      state.activeCapture = null;
      state.listeningTarget = null;
      els.askVoiceBtn.classList.remove('listening');
      els.askVoiceLabel.textContent = 'Ask a question';
      els.answerVoiceLabel.textContent = 'Answer aloud';
    }
  });
}

function beginQuestionListening() {
  startListening('question', {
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
    }
  });
}

function beginPracticeListening() {
  startListening('practice', {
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
    }
  });
}

// Event wiring
els.langPills.forEach((pill) => {
  pill.addEventListener('click', () => {
    els.langPills.forEach((p) => p.classList.remove('active'));
    pill.classList.add('active');
    state.recognitionLang = pill.dataset.lang || 'en-IN';
    syncSegmentedGlider(pill.closest('.lang-toggle'));
  });
});

els.toggleTypeBtn.addEventListener('click', () => {
  const isHidden = els.typeQuestionForm.classList.toggle('hidden');
  els.toggleTypeBtn.setAttribute('aria-expanded', String(!isHidden));
  if (!isHidden) {
    animateContentEnter(els.typeQuestionForm);
    els.questionInput.focus();
  }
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

els.askVoiceBtn.addEventListener('click', beginQuestionListening);

els.confirmTranscriptBtn.addEventListener('click', () => {
  const edited = els.transcriptEdit.value.trim();
  if (!edited) {
    els.confirmAlert.textContent = 'Please type or record a question first.';
    els.confirmAlert.classList.remove('hidden');
    return;
  }
  renderLesson(edited);
});

els.rerecordBtn.addEventListener('click', () => {
  stopListening();
  setPhase('ask');
  if (caps.sttAvailable) beginQuestionListening();
});

els.lessonLangPills.forEach((pill) => {
  pill.addEventListener('click', () => {
    const chosen = pill.dataset.explainLang;
    if (state.confirmedQuestion && chosen) {
      renderLesson(state.confirmedQuestion, chosen, { focusLesson: false });
    }
  });
});

els.replayAudioBtn.addEventListener('click', () => {
  if (state.lastSpokenAudioText) {
    speakLessonAudio(state.lastSpokenAudioText, state.lastLanguageMix);
  }
});

els.stopAudioBtn.addEventListener('click', stopAllAudio);

els.answerVoiceBtn.addEventListener('click', beginPracticeListening);
els.rerecordPracticeBtn.addEventListener('click', beginPracticeListening);

els.confirmPracticeVoiceBtn.addEventListener('click', () => {
  const val = els.practiceSpokenEdit.value.trim();
  if (!val) return;
  els.practiceVoiceConfirm.classList.add('hidden');
  checkPracticeAnswer(val);
  els.feedbackBox.focus();
});

els.practiceForm.addEventListener('submit', (e) => {
  e.preventDefault();
  stopListening();
  const val = els.practiceInput.value.trim();
  if (!val) return;
  checkPracticeAnswer(val);
});

async function copyTextSafe(text, statusEl, okMessage) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      statusEl.textContent = okMessage;
      return;
    }
  } catch {
    // Fallback below if clipboard API is restricted
  }
  statusEl.textContent = 'Copy unavailable here — select the text above or use download.';
}

function downloadTextFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

els.toggleShareBtn.addEventListener('click', () => {
  const isHidden = els.workflowDrawer.classList.toggle('hidden');
  els.toggleShareBtn.setAttribute('aria-expanded', String(!isHidden));
  if (!isHidden && state.currentLesson) {
    els.issueDrawer.classList.add('hidden');
    els.toggleIssueBtn.setAttribute('aria-expanded', 'false');
    els.workflowPreview.value = buildTeacherShareSummary({
      question: state.confirmedQuestion,
      lesson: state.currentLesson,
      practiceOutcome: state.lastPracticeOutcome
    });
    els.workflowStatus.textContent = '';
    els.workflowPreview.focus();
  }
});

els.copySummaryBtn.addEventListener('click', () => {
  copyTextSafe(els.workflowPreview.value, els.workflowStatus, 'Summary copied — ready to paste into WhatsApp or notes.');
});

els.openWhatsAppBtn.addEventListener('click', () => {
  const text = els.workflowPreview.value.trim();
  if (!text) return;
  window.open(buildWhatsAppDraftUrl(text), '_blank', 'noopener,noreferrer');
  els.workflowStatus.textContent = 'Opened WhatsApp draft — review before pressing send.';
});

els.downloadCsvBtn.addEventListener('click', () => {
  if (!state.currentLesson) return;
  const csv = buildSheetCsvRow({
    question: state.confirmedQuestion,
    lesson: state.currentLesson,
    practiceOutcome: state.lastPracticeOutcome
  });
  downloadTextFile('classroom-saathi-log.csv', `\uFEFF${csv}`, 'text/csv;charset=utf-8');
  els.workflowStatus.textContent = 'Downloaded CSV row for Excel or Google Sheets.';
});

els.toggleIssueBtn.addEventListener('click', () => {
  const isHidden = els.issueDrawer.classList.toggle('hidden');
  els.toggleIssueBtn.setAttribute('aria-expanded', String(!isHidden));
  if (!isHidden) {
    els.workflowDrawer.classList.add('hidden');
    els.toggleShareBtn.setAttribute('aria-expanded', 'false');
    els.issueStatus.textContent = '';
    els.issueReasonSelect.focus();
  }
});

function currentIssuePayload() {
  return JSON.stringify(
    buildPilotIssueRecord({
      question: state.confirmedQuestion,
      lesson: state.currentLesson,
      issueType: els.issueReasonSelect.value,
      note: els.issueNoteInput.value
    }),
    null,
    2
  );
}

els.downloadIssueBtn.addEventListener('click', () => {
  if (!state.currentLesson) return;
  downloadTextFile('classroom-saathi-issue.json', `${currentIssuePayload()}\n`, 'application/json;charset=utf-8');
  els.issueStatus.textContent = 'Saved issue report JSON for the weekly accuracy review.';
});

els.copyIssueBtn.addEventListener('click', () => {
  if (!state.currentLesson) return;
  copyTextSafe(currentIssuePayload(), els.issueStatus, 'Issue report JSON copied.');
});

els.newQuestionBtn.addEventListener('click', () => resetSession({ clearScore: false }));
els.askDifferentBtn.addEventListener('click', () => resetSession({ clearScore: false }));
els.exitBtn.addEventListener('click', () => resetSession({ clearScore: true }));

initCapabilities();
choreographChildren(els.askCard);
document.querySelectorAll('.lang-toggle').forEach(syncSegmentedGlider);
window.addEventListener('resize', () => {
  document.querySelectorAll('.lang-toggle').forEach(syncSegmentedGlider);
});
