import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildFractionLesson, evaluatePracticeAnswer } from '../src/fractionTutor.js';
import { formatTextForSpeech } from '../src/speechAdapter.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DATASET_PATH = path.join(HERE, 'real_questions.json');

function evaluateCase(item) {
  const lesson = buildFractionLesson(item.input, item.preferredLang ?? null);
  const fullText = `${lesson.title}\n${lesson.explanation}\n${lesson.workedExample || ''}`;
  const reasons = [];

  if (lesson.supported !== item.expectedSupported) {
    reasons.push(`supported mismatch: expected ${item.expectedSupported}, got ${lesson.supported} (topic=${lesson.topic})`);
  }
  if (Boolean(lesson.curriculumRef?.grounded) !== Boolean(item.expectedGrounded)) {
    reasons.push(`curriculumRef.grounded mismatch: expected ${item.expectedGrounded}, got ${lesson.curriculumRef?.grounded}`);
  }
  if (item.expectedTopic && lesson.topic !== item.expectedTopic) {
    reasons.push(`topic mismatch: expected ${item.expectedTopic}, got ${lesson.topic}`);
  }
  if (item.expectedPattern && !new RegExp(item.expectedPattern, 'i').test(fullText)) {
    reasons.push(`missing expected pattern /${item.expectedPattern}/i in "${lesson.title}"`);
  }
  if (item.mustNotContain && new RegExp(item.mustNotContain, 'i').test(fullText)) {
    reasons.push(`forbidden content matched /${item.mustNotContain}/i`);
  }
  if (item.practiceCheck) {
    if (!lesson.practice) {
      reasons.push('missing practice question for practiceCheck');
    } else {
      const check = evaluatePracticeAnswer(item.practiceCheck.answer, lesson.practice, lesson.language);
      if (check.correct !== item.practiceCheck.expectedCorrect) {
        reasons.push(`practice "${item.practiceCheck.answer}" mismatch: expected ${item.practiceCheck.expectedCorrect}, got ${check.correct}`);
      }
    }
  }
  if (item.ttsMustContain) {
    const spoken = formatTextForSpeech(fullText, lesson.language);
    if (!spoken.includes(item.ttsMustContain)) {
      reasons.push(`TTS formatting missing "${item.ttsMustContain}" in "${spoken.slice(0, 80)}"`);
    }
  }

  return {
    id: item.id,
    category: item.category,
    source: item.source,
    pass: reasons.length === 0,
    observedTopic: lesson.topic,
    observedTitle: lesson.title,
    groundedSource: lesson.curriculumRef?.source || null,
    reasons
  };
}

const dataset = JSON.parse(fs.readFileSync(DATASET_PATH, 'utf8'));
const results = dataset.map(evaluateCase);
const passed = results.filter((r) => r.pass).length;
const failures = results.filter((r) => !r.pass);
const accuracyPct = ((passed / results.length) * 100).toFixed(1);

console.log(`Classroom Saathi Eval: ${passed}/${results.length} passed (${accuracyPct}%)`);
for (const row of results) {
  const badge = row.pass ? 'PASS' : 'FAIL';
  const note = row.pass ? `${row.observedTopic} | ${row.groundedSource}` : row.reasons.join('; ');
  console.log(`  [${badge}] ${row.id} (${row.category}): ${note}`);
}

const outIdx = process.argv.indexOf('--out');
if (outIdx !== -1 && process.argv[outIdx + 1]) {
  const outPath = path.resolve(process.argv[outIdx + 1]);
  fs.writeFileSync(outPath, JSON.stringify({
    total: results.length,
    passed,
    failed: failures.length,
    accuracyPct: Number(accuracyPct),
    failures
  }, null, 2));
}

if (failures.length > 0) {
  process.exitCode = 1;
}
