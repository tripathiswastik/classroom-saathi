/**
 * Pure formatting helpers for human-approved daily classroom workflows (WhatsApp / Sheet CSV)
 * and pilot issue reporting. Never transmits data automatically or stores PII.
 */

function sanitizeCsvCell(value) {
  const str = String(value ?? '').replace(/\r?\n/g, ' ').trim();
  // Guard spreadsheet formula injection (=, +, -, @, tab, cr)
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function buildTeacherShareSummary({ question, lesson, practiceOutcome = 'Not attempted' }) {
  const ref = lesson?.curriculumRef;
  const sourceLine = ref?.grounded
    ? `${ref.source} (${ref.section})`
    : 'Outside Classes 6–8 NCERT Fractions scope';

  const lines = [
    '*Classroom Saathi · Lesson Summary*',
    `Question: ${String(question || '').trim()}`,
    `Result: ${lesson?.title || ''}`
  ];
  if (lesson?.workedExample) {
    lines.push(lesson.workedExample);
  }
  lines.push(`Practice: ${practiceOutcome}`);
  lines.push(`Reference: ${sourceLine}`);
  return lines.join('\n');
}

export function buildSheetCsvRow({
  question,
  lesson,
  practiceOutcome = 'not_attempted',
  dateIso = new Date().toISOString().slice(0, 10)
}) {
  const header = ['date', 'question', 'language', 'topic', 'ncert_source', 'supported', 'practice_result'];
  const ref = lesson?.curriculumRef;
  const row = [
    dateIso,
    question || '',
    lesson?.language || 'english',
    lesson?.topic || 'unknown',
    ref?.grounded ? `${ref.source} (${ref.section})` : 'out_of_corpus',
    lesson?.supported ? 'true' : 'false',
    practiceOutcome
  ];
  return `${header.join(',')}\n${row.map(sanitizeCsvCell).join(',')}\n`;
}

export function buildWhatsAppDraftUrl(approvedText) {
  return `https://wa.me/?text=${encodeURIComponent(String(approvedText || '').trim())}`;
}

export function buildPilotIssueRecord({
  question,
  lesson,
  issueType = 'wrong_answer',
  note = '',
  timestamp = new Date().toISOString()
}) {
  return {
    id: `pilot-${timestamp.replace(/[:.]/g, '-')}`,
    source: 'Classroom pilot report',
    input: String(question || '').trim(),
    preferredLang: lesson?.language || 'english',
    topicObserved: lesson?.topic || 'unknown',
    expectedSupported: lesson?.supported !== false,
    titleObserved: lesson?.title || '',
    issueType,
    note: String(note || '').trim(),
    timestamp
  };
}
