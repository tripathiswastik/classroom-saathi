import test from 'node:test';
import assert from 'node:assert/strict';
import { retrieveCurriculumReference } from '../src/curriculumBank.js';
import { buildFractionLesson } from '../src/fractionTutor.js';
import {
  buildPilotIssueRecord,
  buildSheetCsvRow,
  buildTeacherShareSummary,
  buildWhatsAppDraftUrl
} from '../src/workflowHelpers.js';

test('retrieves verified NCERT curriculum citations and refuses missing scope', () => {
  const mul = retrieveCurriculumReference('multiply', '1/3 of 3/4 cutting cloth', 'english');
  assert.equal(mul.grounded, true);
  assert.match(mul.source, /NCERT Class 7/);

  const miss = retrieveCurriculumReference('out_of_scope', 'difference between dot and a line', 'english');
  assert.equal(miss.grounded, false);
  assert.match(miss.snippet, /refusing instead of guessing/i);

  const lesson = buildFractionLesson('What is 1/3 of 3/4?');
  assert.equal(lesson.curriculumRef.grounded, true);
  assert.match(lesson.curriculumRef.section, /Multiplication/);
});

test('formats human-approved WhatsApp summary and safe Sheet CSV row', () => {
  const lesson = buildFractionLesson('=1/2 + 1/4');
  const summary = buildTeacherShareSummary({
    question: 'What is 1/2 + 1/4?',
    lesson,
    practiceOutcome: 'correct'
  });
  assert.match(summary, /NCERT Class 6/);
  assert.match(summary, /Practice: correct/);
  assert.ok(buildWhatsAppDraftUrl(summary).startsWith('https://wa.me/?text='));

  const csv = buildSheetCsvRow({
    question: '=CMD("calc")',
    lesson,
    practiceOutcome: 'correct',
    dateIso: '2026-12-02'
  });
  assert.ok(csv.includes('"\'=CMD(""calc"")"'), 'leading = must be formula-escaped');
  assert.ok(csv.includes('"2026-12-02"'));
});

test('builds structured pilot issue record matching weekly eval schema', () => {
  const lesson = buildFractionLesson('What is 32 by 4 by 6?');
  const issue = buildPilotIssueRecord({
    question: 'What is 32 by 4 by 6?',
    lesson,
    issueType: 'scope_boundary',
    note: 'Chained operands flagged clearly',
    timestamp: '2026-12-02T17:30:00.000Z'
  });
  assert.equal(issue.expectedSupported, false);
  assert.equal(issue.topicObserved, 'ambiguous');
  assert.equal(issue.issueType, 'scope_boundary');
});
