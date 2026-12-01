import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectLanguageMix,
  normalizeSpokenMath,
  extractFractions,
  assessTranscriptClarity,
  buildFractionLesson,
  evaluatePracticeAnswer
} from '../src/fractionTutor.js';

test('detects English, Hinglish, and Hindi scripts accurately', () => {
  assert.equal(detectLanguageMix('How do I simplify 6/8?'), 'english');
  assert.equal(detectLanguageMix('Sir, yeh fraction 6/8 simplify kaise karun?'), 'hinglish');
  assert.equal(detectLanguageMix('यह भिन्न 6/8 कैसे सरल करूँ?'), 'hindi');
});

test('normalizes spoken English and Hindi fraction phrasing', () => {
  assert.equal(normalizeSpokenMath('6 by 8'), '6/8');
  assert.equal(normalizeSpokenMath('teen batta chaar'), '3/4');
  assert.equal(normalizeSpokenMath('three fourths'), '3/4');
  assert.equal(normalizeSpokenMath('two and one third'), '2 1/3');

  const extracted = extractFractions('1 by 2 plus 1 by 4');
  assert.equal(extracted.items.length, 2);
  assert.equal(extracted.items[0].raw, '1/2');
  assert.equal(extracted.items[1].raw, '1/4');
});

test('handles prompt example: Yeh fraction 6/8 simplify kaise karun?', () => {
  const lesson = buildFractionLesson('Yeh fraction 6/8 simplify kaise karun?');
  assert.equal(lesson.supported, true);
  assert.equal(lesson.topic, 'simplify');
  assert.equal(lesson.language, 'hinglish');
  assert.match(lesson.explanation, /2/);
  assert.match(lesson.practice.prompt, /6\/8/);
  assert.equal(lesson.practice.expectedNum, 3);
  assert.equal(lesson.practice.expectedDen, 4);

  const check = evaluatePracticeAnswer('teen batta char', lesson.practice, lesson.language);
  assert.equal(check.parsed, true);
  assert.equal(check.correct, true);
});

test('supports addition, comparison, and mixed-fraction conversion', () => {
  const addLesson = buildFractionLesson('What is 1/2 + 1/4?');
  assert.equal(addLesson.topic, 'add_sub');
  assert.match(addLesson.explanation, /3\/4/);

  const cmpLesson = buildFractionLesson('3/4 aur 6/8 barabar hain kya?');
  assert.equal(cmpLesson.topic, 'compare');
  assert.match(cmpLesson.explanation, /barabar/);

  const mixLesson = buildFractionLesson('Convert 7/3 to mixed fraction');
  assert.equal(mixLesson.topic, 'convert_mixed');
  assert.match(mixLesson.explanation, /2 1\/3/);

  const ans = evaluatePracticeAnswer('1 3/4', mixLesson.practice, 'english');
  assert.equal(ans.correct, true);
});

test('rejects out-of-scope questions honestly without inventing answers', () => {
  const out = buildFractionLesson('Explain photosynthesis in plants');
  assert.equal(out.supported, false);
  assert.equal(out.topic, 'out_of_scope');
  assert.ok(Array.isArray(out.suggestions) && out.suggestions.length >= 2);
});

test('flags low-confidence or numberless transcripts for verification', () => {
  assert.equal(assessTranscriptClarity('simplify this fraction', 0.9).needsExtraCheck, true);
  assert.equal(assessTranscriptClarity('simplify 6/8', 0.6).needsExtraCheck, true);
  assert.equal(assessTranscriptClarity('simplify 6/8', 0.92).needsExtraCheck, false);
});

test('handles unsimplified equivalent practice answers with a gentle hint', () => {
  const lesson = buildFractionLesson('Simplify 6/8');
  const res = evaluatePracticeAnswer('6/8', lesson.practice, 'english');
  assert.equal(res.parsed, true);
  assert.equal(res.correct, false);
  assert.match(res.feedback, /3\/4/);
});

test('rejects generic "What is ..." non-fraction questions as out of scope', () => {
  const res = buildFractionLesson('What is the data structure?');
  assert.equal(res.supported, false);
  assert.equal(res.topic, 'out_of_scope');
});

test('parses Hindi/Hinglish spoken STT variants like "Teen Bante Chaar." and Devanagari', () => {
  assert.equal(normalizeSpokenMath('Teen Bante Chaar.'), '3/4.');
  assert.equal(normalizeSpokenMath('Teen Batte Chaar'), '3/4');
  assert.equal(normalizeSpokenMath('Teen Butta Char'), '3/4');
  assert.equal(normalizeSpokenMath('तीन बटे चार।'), '3/4।');
  assert.equal(detectLanguageMix('Teen Bante Chaar'), 'hinglish');

  const lesson = buildFractionLesson('Simplify 6/8', 'hinglish');
  const check = evaluatePracticeAnswer('Teen Bante Chaar.', lesson.practice, lesson.language);
  assert.equal(check.parsed, true);
  assert.equal(check.correct, true);
});

test('allows overriding explanation language to hinglish or hindi for English questions', () => {
  const hinglishLesson = buildFractionLesson('Simplify 6/8', 'hinglish');
  assert.equal(hinglishLesson.language, 'hinglish');
  assert.match(hinglishLesson.explanation, /divide/);
  assert.match(hinglishLesson.practice.prompt, /Ab aap batao/);

  const hindiLesson = buildFractionLesson('Simplify 6/8', 'hindi');
  assert.equal(hindiLesson.language, 'hindi');
  assert.match(hindiLesson.explanation, /[\u0900-\u097F]/);
  assert.match(hindiLesson.practice.prompt, /[\u0900-\u097F]/);
});

test('flags chained "What is 32 by 4 by 6?" instead of silently simplifying 32/4', () => {
  assert.equal(assessTranscriptClarity('What is 32 by 4 by 6?', 0.95).needsExtraCheck, true);
  const res = buildFractionLesson('What is 32 by 4 by 6?');
  assert.equal(res.supported, false);
  assert.equal(res.topic, 'ambiguous');
  assert.match(res.explanation, /What is 32 by 4 by 6\?/);
  assert.doesNotMatch(res.explanation, /twenty four/);
  assert.ok(Array.isArray(res.suggestions) && res.suggestions.length >= 2);
});

test('keeps regex-like recognition artifacts out of the unclear-question response', () => {
  const corrupted = 'What is (?:\\d+|twenty four|twenty-five) by 6?';
  const res = buildFractionLesson(corrupted);
  assert.equal(res.topic, 'ambiguous');
  assert.doesNotMatch(res.explanation, /\(\?:|\\d\+|twenty four\|/);
  assert.match(res.explanation, /recognized words clearly enough/i);
});

test('accepts whole-number practice answer when fraction simplifies to denominator 1', () => {
  const lesson = buildFractionLesson('Simplify 32/4');
  assert.equal(lesson.supported, true);
  const res = evaluatePracticeAnswer('8', lesson.practice, 'english');
  assert.equal(res.parsed, true);
  assert.equal(res.correct, true);
});

test('parses multi-fraction Hinglish STT sums like "Ek badi teen plus Ek bade chaar..."', () => {
  const q = 'Ek badi teen plus Ek bade chaar plus Ek bade dus Ek bade barah Ek bade solah khud jood bataao.';
  const lesson = buildFractionLesson(q);
  assert.equal(lesson.supported, true);
  assert.equal(lesson.topic, 'add_sub');
  assert.equal(lesson.language, 'hinglish');
  assert.match(lesson.explanation, /240/);
  assert.match(lesson.explanation, /199\/240/);

  const ans = evaluatePracticeAnswer('1', lesson.practice, 'hinglish');
  assert.equal(ans.parsed, true);
  assert.equal(ans.correct, true);
});

test('solves all 4 terms in "Give me some of one by 32 + 1 by 6 + 1 by 40 + 1 by 9."', () => {
  const q = 'Give me some of one by 32 + 1 by 6 + 1 by 40 + 1 by 9.';
  const lesson = buildFractionLesson(q);
  assert.equal(lesson.supported, true);
  assert.equal(lesson.topic, 'add_sub');
  assert.match(lesson.title, /1\/32 \+ 1\/6 \+ 1\/40 \+ 1\/9/);
  assert.match(lesson.explanation, /1440/);
  assert.match(lesson.explanation, /481\/1440/);
  // visual must carry all 4 fraction bars
  assert.equal(lesson.visual.kind, 'many');
  assert.equal(lesson.visual.fractions.length, 4);
  assert.equal(lesson.visual.fractions[0].raw, '1/32');
  assert.equal(lesson.visual.result.num, 481);
  assert.equal(lesson.visual.result.den, 1440);
});

test('explains mixed fractions conceptually for "Mix fraction ke baare Mein bataao."', () => {
  const lesson = buildFractionLesson('Mix fraction ke baare Mein bataao.');
  assert.equal(lesson.supported, true);
  assert.equal(lesson.topic, 'convert_mixed');
  assert.equal(lesson.language, 'hinglish');
  assert.match(lesson.title, /Mixed aur improper/i);
  assert.match(lesson.explanation, /2 1\/3/);

  const ans = evaluatePracticeAnswer('7/3', lesson.practice, lesson.language);
  assert.equal(ans.correct, true);
});

test('explains simplify and equivalent concepts when no numbers are given', () => {
  const simp = buildFractionLesson('How do you simplify fractions?');
  assert.equal(simp.supported, true);
  assert.equal(simp.topic, 'simplify');
  assert.match(simp.title, /How to simplify/i);

  const equiv = buildFractionLesson('What are equivalent fractions?');
  assert.equal(equiv.supported, true);
  assert.equal(equiv.topic, 'compare');
  assert.match(equiv.title, /equivalent/i);
});

test('does not answer unsupported non-fraction topics with unrelated basics fallback', () => {
  for (const query of [
    'Fraction ko decimal mein kaise badlein?',
    'What is 0.2 × 0.3?',
    'Convert 3/4 into percentage',
    'Solve algebra equation 2x + 3 = 7'
  ]) {
    const res = buildFractionLesson(query);
    assert.equal(res.supported, false, `${query} should be marked unsupported`);
    assert.equal(res.topic, 'out_of_scope', `${query} should route to out_of_scope`);
    assert.equal(res.practice, undefined, `${query} should not emit a practice question`);
  }
});

test('solves BYJU’S and NCERT Hindi PDF fraction multiplication, division, and reciprocals', () => {
  // BYJU'S / NCERT fraction × fraction and mixed × whole
  const mulFrac = buildFractionLesson('Multiply fractions 3/4 and 2/5');
  assert.equal(mulFrac.supported, true);
  assert.equal(mulFrac.topic, 'multiply');
  assert.match(mulFrac.explanation, /3\/10/);

  const mulMixed = buildFractionLesson('3 4/15 × 24');
  assert.equal(mulMixed.supported, true);
  assert.equal(mulMixed.topic, 'multiply');
  assert.match(mulMixed.explanation, /78 2\/5|392\/5/);

  const mulConcept = buildFractionLesson('How do you multiply fractions?');
  assert.equal(mulConcept.supported, true);
  assert.equal(mulConcept.topic, 'multiply');

  // Hindi NCERT PDF Ex 2.1: 24 का 1/2, 2 3/4 का 1/2, 2 सही 3/4 का 1/2, कार पैट्रोल, आयत क्षेत्रफल
  const hiKa = buildFractionLesson('24 का 1/2 ज्ञात कीजिए');
  assert.equal(hiKa.language, 'hindi');
  assert.equal(hiKa.topic, 'multiply');
  assert.match(hiKa.explanation, /12/);

  const hiMixedKa = buildFractionLesson('2 3/4 का 1/2 क्या होगा?');
  assert.equal(hiMixedKa.topic, 'multiply');
  assert.match(hiMixedKa.explanation, /11\/8/);
  assert.match(hiMixedKa.explanation, /1 3\/8/);

  const hiSahiKa = buildFractionLesson('2 सही 3/4 का 1/2 ज्ञात कीजिए');
  assert.equal(hiSahiKa.topic, 'multiply');
  assert.match(hiSahiKa.explanation, /11\/8/);

  const hiArea = buildFractionLesson('एक आयत की लंबाई 7 1/2 cm एवं चौड़ाई 3 1/2 cm है तो इसका क्षेत्रफल क्या होगा?');
  assert.equal(hiArea.topic, 'multiply');
  assert.match(hiArea.explanation, /105\/4/);
  assert.match(hiArea.explanation, /26 1\/4/);

  const hiCar = buildFractionLesson('एक कार 1 लीटर पैट्रोल में 16 किमी दौड़ती है। 2 3/4 लीटर पैट्रोल में कुल कितनी दूरी तय करेगी?');
  assert.equal(hiCar.topic, 'multiply');
  assert.match(hiCar.explanation, /44/);

  // Hindi NCERT PDF Ex 2.2 Q4: कौन बड़ा है: 3/4 का 2/7 अथवा 5/8 का 3/5
  const hiCmpProd = buildFractionLesson('कौन बड़ा है: 3/4 का 2/7 अथवा 5/8 का 3/5');
  assert.equal(hiCmpProd.topic, 'compare');
  assert.match(hiCmpProd.explanation, /5\/8 × 3\/5/);

  // BYJU'S / NCERT division: 3/4 ÷ 1/2, 4 ÷ 2 2/5, 3 1/5 ÷ 1 2/3, 4 1/3 ÷ 3
  const divFrac = buildFractionLesson('Divide 3/4 by 1/2');
  assert.equal(divFrac.supported, true);
  assert.equal(divFrac.topic, 'divide');
  assert.match(divFrac.explanation, /3\/2|1 1\/2/);

  const divWholeByMixed = buildFractionLesson('4 ÷ 2 2/5');
  assert.equal(divWholeByMixed.topic, 'divide');
  assert.match(divWholeByMixed.explanation, /5\/3|1 2\/3/);

  const divMixedByWhole = buildFractionLesson('4 1/3 ÷ 3');
  assert.equal(divMixedByWhole.topic, 'divide');
  assert.match(divMixedByWhole.explanation, /13\/9|1 4\/9/);

  const divMixedByMixed = buildFractionLesson('3 1/5 ÷ 1 2/3');
  assert.equal(divMixedByMixed.topic, 'divide');
  assert.match(divMixedByMixed.explanation, /48\/25|1 23\/25/);

  // Hindi NCERT PDF Ex 2.3 Q2: व्युत्क्रम (Reciprocal)
  const hiRec = buildFractionLesson('3/7 का व्युत्क्रम ज्ञात कीजिए');
  assert.equal(hiRec.topic, 'reciprocal');
  assert.equal(hiRec.language, 'hindi');
  assert.match(hiRec.explanation, /7\/3/);

  const hiRecWhole = buildFractionLesson('1/8 का व्युत्क्रम क्या है?');
  assert.equal(hiRecWhole.topic, 'reciprocal');
  assert.match(hiRecWhole.explanation, /8/);

  // Devanagari spoken ordinals: एक तिहाई, पंद्रह
  assert.equal(normalizeSpokenMath('एक तिहाई'), '1/3');
  assert.equal(normalizeSpokenMath('पंद्रह बटा बीस'), '15/20');
});

test('keeps compare, basics, fraction-of, subtract-from, and proper-mixed routing distinct', () => {
  const cmp = buildFractionLesson('Which of 2/3 and 3/5 is bigger?');
  assert.equal(cmp.topic, 'compare');
  assert.match(cmp.explanation, /2\/3 is bigger/);

  const basics = buildFractionLesson('What is the denominator of 3/4?');
  assert.equal(basics.topic, 'basics');
  assert.match(basics.explanation, /bottom number \(4\)/);

  const fracOfWord = buildFractionLesson('What is 1/4 of twenty?');
  assert.equal(fracOfWord.topic, 'multiply');
  assert.match(fracOfWord.explanation, /answer is 5/);

  const fracOfHinglish = buildFractionLesson('20 ka 1/4 kitna hoga?');
  assert.equal(fracOfHinglish.topic, 'multiply');
  assert.match(fracOfHinglish.explanation, /Jawab 5/);

  const subFrom = buildFractionLesson('Subtract 1/4 from 3/4');
  assert.equal(subFrom.topic, 'add_sub');
  assert.match(subFrom.title, /3\/4 - 1\/4/);
  assert.match(subFrom.explanation, /1\/2/);

  const properMix = buildFractionLesson('Convert 3/4 to mixed fraction');
  assert.equal(properMix.topic, 'convert_mixed');
  assert.match(properMix.explanation, /less than 1 whole/);

  const addConcept = buildFractionLesson('How do you add fractions?');
  assert.equal(addConcept.supported, true);
  assert.equal(addConcept.topic, 'add_sub');
});

test('accepts spoken whole numbers with trailing punctuation in practice answers', () => {
  const sumLesson = buildFractionLesson('1/2 + 1/4 + 1/4');
  const voiceOne = evaluatePracticeAnswer('One.', sumLesson.practice, 'english');
  assert.equal(voiceOne.parsed, true);
  assert.equal(voiceOne.correct, true);

  const fracOfLesson = buildFractionLesson('What is 1/4 of 20?');
  const voiceTen = evaluatePracticeAnswer('ten.', fracOfLesson.practice, 'english');
  assert.equal(voiceTen.parsed, true);
  assert.equal(voiceTen.correct, true);

  const badFraction = evaluatePracticeAnswer('2/5', fracOfLesson.practice, 'english');
  assert.equal(badFraction.parsed, true);
  assert.equal(badFraction.correct, false);
  assert.match(badFraction.feedback, /2\/5/);
});

test('handles fraction addition across same/unlike denominators, mixed, whole+fraction, and Hindi', () => {
  const same = buildFractionLesson('1/4 + 2/4');
  assert.equal(same.topic, 'add_sub');
  assert.match(same.explanation, /3\/4/);
  assert.equal(evaluatePracticeAnswer('1/2', same.practice, 'english').correct, true);

  const unlike = buildFractionLesson('2/3 + 3/5');
  assert.equal(unlike.topic, 'add_sub');
  assert.match(unlike.explanation, /19\/15/);

  const mixedAdd = buildFractionLesson('1 1/2 + 2 3/4');
  assert.equal(mixedAdd.topic, 'add_sub');
  assert.match(mixedAdd.explanation, /17\/4/);

  const wholePlusFrac = buildFractionLesson('2 + 1/3');
  assert.equal(wholePlusFrac.topic, 'add_sub');
  assert.match(wholePlusFrac.explanation, /7\/3/);

  const hindiAdd = buildFractionLesson('3/4 और 1/8 जोड़ो');
  assert.equal(hindiAdd.language, 'hindi');
  assert.equal(hindiAdd.topic, 'add_sub');
  assert.match(hindiAdd.explanation, /7\/8/);

  const threeTerm = buildFractionLesson('1/2 + 1/3 + 1/6');
  assert.equal(threeTerm.topic, 'add_sub');
  assert.match(threeTerm.explanation, /6\/6 = 1\/1/);
});

test('handles fraction subtraction across same/unlike denominators, mixed, whole-fraction, and order', () => {
  const same = buildFractionLesson('3/4 - 1/4');
  assert.equal(same.topic, 'add_sub');
  assert.match(same.explanation, /2\/4 = 1\/2/);
  assert.equal(evaluatePracticeAnswer('1/2', same.practice, 'english').correct, true);

  const unlike = buildFractionLesson('5/6 - 1/4');
  assert.equal(unlike.topic, 'add_sub');
  assert.match(unlike.explanation, /7\/12/);

  const mixedSub = buildFractionLesson('2 1/2 - 1 3/4');
  assert.equal(mixedSub.topic, 'add_sub');
  assert.match(mixedSub.explanation, /3\/4/);

  const zeroSub = buildFractionLesson('3/4 - 3/4');
  assert.equal(zeroSub.topic, 'add_sub');
  assert.match(zeroSub.explanation, /0\/4 = 0\/1/);

  const wholeMinusFrac = buildFractionLesson('1 - 2/5');
  assert.equal(wholeMinusFrac.topic, 'add_sub');
  assert.match(wholeMinusFrac.explanation, /3\/5/);

  const hindiSub = buildFractionLesson('3/4 में से 1/2 घटाओ');
  assert.equal(hindiSub.language, 'hindi');
  assert.equal(hindiSub.topic, 'add_sub');
  assert.match(hindiSub.explanation, /1\/4/);

  const mixedOps = buildFractionLesson('1/2 + 1/3 - 1/6');
  assert.equal(mixedOps.topic, 'add_sub');
  assert.match(mixedOps.explanation, /4\/6 = 2\/3/);
});

test('handles fraction multiplication across proper, mixed, whole, and Hindi problems', () => {
  const byMul = buildFractionLesson('Multiply 2/3 by 3/4');
  assert.equal(byMul.topic, 'multiply');
  assert.match(byMul.explanation, /6\/12 = 1\/2/);
  assert.equal(evaluatePracticeAnswer('3/8', byMul.practice, 'english').correct, true);

  const starMul = buildFractionLesson('2/3 * 4/5');
  assert.equal(starMul.topic, 'multiply');
  assert.match(starMul.explanation, /8\/15/);

  const mixedMul = buildFractionLesson('2 1/2 × 1 1/3');
  assert.equal(mixedMul.topic, 'multiply');
  assert.match(mixedMul.explanation, /10\/3/);

  const wholeMulLeft = buildFractionLesson('7 × 3/5');
  assert.equal(wholeMulLeft.topic, 'multiply');
  assert.match(wholeMulLeft.explanation, /21\/5/);

  const wholeMulRight = buildFractionLesson('2/5 × 15');
  assert.equal(wholeMulRight.topic, 'multiply');
  assert.match(wholeMulRight.explanation, /6/);

  const hindiMul = buildFractionLesson('3/4 और 2/5 का गुणा करें');
  assert.equal(hindiMul.language, 'hindi');
  assert.equal(hindiMul.topic, 'multiply');
  assert.match(hindiMul.explanation, /3\/10/);
});

test('handles fraction division across whole/mixed/proper, Hindi order, zero guard, and concepts', () => {
  const fracDiv = buildFractionLesson('3/4 ÷ 1/2');
  assert.equal(fracDiv.topic, 'divide');
  assert.match(fracDiv.explanation, /3\/2 = 1 1\/2/);
  assert.equal(evaluatePracticeAnswer('4/5', fracDiv.practice, 'english').correct, true);

  const wholeDiv = buildFractionLesson('Divide 12 by 3/4');
  assert.equal(wholeDiv.topic, 'divide');
  assert.match(wholeDiv.explanation, /16/);

  const hindiWholeDiv = buildFractionLesson('12 को 3/4 से भाग दें');
  assert.equal(hindiWholeDiv.language, 'hindi');
  assert.equal(hindiWholeDiv.topic, 'divide');
  assert.match(hindiWholeDiv.explanation, /16/);

  const hindiFracDivWhole = buildFractionLesson('3/4 को 2 से भाग दें');
  assert.equal(hindiFracDivWhole.topic, 'divide');
  assert.match(hindiFracDivWhole.explanation, /3\/8/);

  const divByZero = buildFractionLesson('3/4 ÷ 0');
  assert.equal(divByZero.supported, true);
  assert.equal(divByZero.topic, 'basics');
  assert.match(divByZero.title, /zero/i);

  const wholeByMixed = buildFractionLesson('5 ÷ 3 4/7');
  assert.equal(wholeByMixed.topic, 'divide');
  assert.match(wholeByMixed.explanation, /7\/5 = 1 2\/5/);

  const divConcept = buildFractionLesson('How do you divide fractions?');
  assert.equal(divConcept.supported, true);
  assert.equal(divConcept.topic, 'divide');
});

test('never silently ignores extra operands and enforces input length/operand limits', () => {
  for (const multiExtra of [
    'Divide 1/2 by 3/4 by 5/6',
    'Multiply 1/2 by 3/4 by 5/6',
    'Compare 1/2, 2/3, and 3/4',
    'Simplify 6/8 and 4/6',
    'Convert 7/3 and 5/2 to mixed fraction',
    'Reciprocal of 3/7 and 5/8'
  ]) {
    const res = buildFractionLesson(multiExtra);
    assert.equal(res.supported, false, `${multiExtra} must ask for clarification`);
    assert.equal(res.topic, 'ambiguous', `${multiExtra} should route to ambiguous`);
  }

  const huge = 'Add ' + '1/2 + '.repeat(120) + '1/4';
  assert.equal(assessTranscriptClarity(huge).reason, 'too_long');
  assert.equal(buildFractionLesson(huge).topic, 'ambiguous');

  const tooMany = '1/2 + 1/3 + 1/4 + 1/5 + 1/6 + 1/7 + 1/8 + 1/9 + 1/10';
  assert.equal(assessTranscriptClarity(tooMany).reason, 'too_many_operands');
  assert.equal(buildFractionLesson(tooMany).topic, 'ambiguous');
});

test('emits stepped fraction_of_area visual for proper fraction-of problems like 1/3 of 3/4', () => {
  const res = buildFractionLesson('What is 1/3 of 3/4?');
  assert.equal(res.supported, true);
  assert.equal(res.topic, 'multiply');
  assert.equal(res.visual.kind, 'fraction_of_area');
  assert.deepEqual(res.visual.outer, { num: 3, den: 4, raw: '3/4' });
  assert.deepEqual(res.visual.inner, { num: 1, den: 3, raw: '1/3' });
  assert.deepEqual(res.visual.result, { num: 1, den: 4 });
});

test('handles ASR lowercase x multiplication, tank subtraction word problems, and echoed practice words', () => {
  const mulX = buildFractionLesson('2 / 3 x 9 / 10');
  assert.equal(mulX.supported, true);
  assert.equal(mulX.topic, 'multiply');
  assert.match(mulX.explanation, /3\/5/);

  const tankLeft = buildFractionLesson('a tank is 7/8 full and after 1/3 of a full tank how much of the tank is left');
  assert.equal(tankLeft.supported, true);
  assert.equal(tankLeft.topic, 'add_sub');
  assert.match(tankLeft.explanation, /13\/24/);

  const bottleLesson = buildFractionLesson('Ek botal mein 2/5 litre juice aata hai to aisi 10 botalon mein kul kitna litre juice hoga');
  assert.equal(bottleLesson.supported, true);
  assert.equal(bottleLesson.topic, 'multiply');
  assert.equal(evaluatePracticeAnswer('Panch Panch', bottleLesson.practice, 'hindi').correct, true);
});
