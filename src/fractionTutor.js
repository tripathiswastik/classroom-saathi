/**
 * Classroom Saathi — Fractions Tutor Engine (Classes 6–8)
 * Pure, dependency-free ES module supporting English, Hinglish, and Hindi.
 */

import { retrieveCurriculumReference } from './curriculumBank.js';

export const MAX_TRANSCRIPT_CHARS = 500;
export const MAX_OPERANDS = 8;

const HINGLISH_WORDS = new Set([
  'kaise', 'kya', 'kyu', 'kyon', 'karun', 'karu', 'kare', 'karen', 'karein',
  'hoga', 'hogi', 'hain', 'hai', 'yeh', 'ye', 'woh', 'wo', 'batao', 'bataye',
  'samjhao', 'samajh', 'nahi', 'nhi', 'aur', 'mein', 'me', 'ko', 'ka', 'ki',
  'ke', 'se', 'par', 'barabar', 'bada', 'badi', 'chhota', 'chota', 'chhoti',
  'sir', 'madam', 'didi', 'bhai', 'batta', 'bata', 'bataa', 'likhe', 'likhein',
  'sir', 'madam', 'didi', 'bhai', 'batta', 'batte', 'bate', 'bante', 'butta', 'butte',
  'bade', 'badi', 'bata', 'bataa', 'bataao', 'baare', 'samjhaao', 'likhe', 'likhein', 'chaar', 'paanch', 'chhe', 'saat', 'aath', 'nau', 'dus',
  'badlo', 'badle', 'badlein', 'jod', 'jood', 'jodo', 'jodna', 'ghata', 'ghatao',
  'ghatana', 'guna', 'bhag', 'vyutkram', 'sahi', 'galat', 'jawab', 'bhinn', 'ansh', 'har', 'saral', 'kaat',
  'kaatein', 'karo', 'karna', 'aasan', 'haan', 'han', 'theek', 'thik'
]);

const NUMBER_WORDS = {
  zero: 0, shunya: 0, 'शून्य': 0,
  one: 1, ek: 1, 'एक': 1,
  two: 2, do: 2, 'दो': 2,
  three: 3, teen: 3, tin: 3, 'तीन': 3,
  four: 4, char: 4, chaar: 4, 'चार': 4,
  five: 5, panch: 5, paanch: 5, 'पाँच': 5, 'पांच': 5,
  six: 6, chhe: 6, chhah: 6, che: 6, 'छह': 6, 'छः': 6,
  seven: 7, saat: 7, sat: 7, 'सात': 7,
  eight: 8, aath: 8, aat: 8, 'आठ': 8,
  nine: 9, nau: 9, 'नौ': 9,
  ten: 10, das: 10, dus: 10, 'दस': 10,
  eleven: 11, gyarah: 11, 'ग्यारह': 11,
  twelve: 12, barah: 12, 'बारह': 12,
  thirteen: 13, terah: 13, 'तेरह': 13,
  fourteen: 14, chaudah: 14, 'चौदह': 14,
  fifteen: 15, pandrah: 15, 'पंद्रह': 15, 'पन्द्रह': 15,
  sixteen: 16, solah: 16, 'सोलह': 16,
  seventeen: 17, satrah: 17, 'सत्रह': 17,
  eighteen: 18, atharah: 18, 'अठारह': 18,
  nineteen: 19, unnis: 19, 'उन्नीस': 19,
  twenty: 20, bees: 20, 'बीस': 20,
  'twenty one': 21, 'twenty-one': 21,
  'twenty four': 24, 'twenty-four': 24, 'चौबीस': 24,
  'twenty five': 25, 'twenty-five': 25, pachis: 25, 'पच्चीस': 25,
  thirty: 30, tees: 30, 'तीस': 30,
  forty: 40, chalis: 40, 'चालीस': 40,
  fifty: 50, pachas: 50, 'पचास': 50,
  sixty: 60, saath: 60, 'साठ': 60,
  seventy: 70, sattar: 70, 'सत्तर': 70,
  eighty: 80, assi: 80, 'अस्सी': 80,
  ninety: 90, nabbe: 90, 'नब्बे': 90,
  hundred: 100, sau: 100, 'सौ': 100
};

const ORDINAL_DENOMINATORS = {
  half: 2, halves: 2, aadha: 2, adha: 2, 'आधा': 2,
  third: 3, thirds: 3, tihai: 3, 'तिहाई': 3,
  fourth: 4, fourths: 4, quarter: 4, quarters: 4, chauthai: 4, 'चौथाई': 4,
  fifth: 5, fifths: 5,
  sixth: 6, sixths: 6,
  seventh: 7, sevenths: 7,
  eighth: 8, eighths: 8,
  ninth: 9, ninths: 9,
  tenth: 10, tenths: 10,
  twelfth: 12, twelfths: 12
};

const NUM_TOKEN_PATTERN = '(?:\\d+|' + Object.keys(NUMBER_WORDS).sort((a, b) => b.length - a.length).join('|') + ')';
const ORD_TOKEN_PATTERN = Object.keys(ORDINAL_DENOMINATORS).join('|');

export function gcd(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function lcm(a, b) {
  return Math.abs(a * b) / gcd(a, b);
}

/**
 * Detects whether the student's text is English, Hinglish, or Hindi (Devanagari).
 */
export function detectLanguageMix(text) {
  const input = String(text || '').trim();
  if (!input) return 'english';
  if (/[\u0900-\u097F]/.test(input)) return 'hindi';

  const tokens = input.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/);
  let hits = 0;
  for (const token of tokens) {
    if (HINGLISH_WORDS.has(token)) hits += 1;
  }
  return hits >= 1 ? 'hinglish' : 'english';
}

function parseNumberToken(token) {
  const clean = String(token || '').trim().toLowerCase();
  if (/^\d+$/.test(clean)) return Number.parseInt(clean, 10);
  if (Object.prototype.hasOwnProperty.call(NUMBER_WORDS, clean)) {
    return NUMBER_WORDS[clean];
  }
  return null;
}

const DEVANAGARI_DIGITS = {
  '०': '0', '१': '1', '२': '2', '३': '3', '४': '4',
  '५': '5', '६': '6', '७': '7', '८': '8', '९': '9'
};

/**
 * Normalizes spoken forms ("6 by 8", "teen batta chaar", "Teen Bante Chaar.", "three fourths")
 * into slash notation ("6/8", "3/4") without mangling normal prose.
 */
export function normalizeSpokenMath(text) {
  let out = String(text || '')
    .replace(/[०-९]/g, (ch) => DEVANAGARI_DIGITS[ch] || ch)
    .trim();

  // Mixed spoken: "2 and 1/3", "2 sahi 1/3", "2 सही 1/3", or "two and one third"
  out = out.replace(
    new RegExp(`(^|[\\s.,?!("'\u0964])(${NUM_TOKEN_PATTERN})\\s+(?:and|sahi|सही)\\s+(${NUM_TOKEN_PATTERN})\\s+(${ORD_TOKEN_PATTERN})(?=$|[\\s.,?!)\\"'\u0964])`, 'gi'),
    (match, prefix, w, n, ord) => {
      const wn = parseNumberToken(w);
      const nn = parseNumberToken(n);
      const dn = ORDINAL_DENOMINATORS[ord.toLowerCase()];
      return wn !== null && nn !== null && dn ? `${prefix}${wn} ${nn}/${dn}` : match;
    }
  );

  // "6 by 8", "6 upon 8", "6 over 8", "6 out of 8", "teen batta chaar", "Teen Bante Chaar", "Ek bade chaar", "तीन बटे चार"
  out = out.replace(
    new RegExp(`(^|[\\s.,?!("'\u0964])(${NUM_TOKEN_PATTERN})\\s*(?:\\/|by|upon|over|out of|batte|bate|batee|bante|banti|batta|bataa|bata|butte|butta|patte|patta|bade|badi|बटा|बट्टा|बटे|बट्टे|बते|बंते|बन्ते)\\s*(${NUM_TOKEN_PATTERN})(?=$|[\\s.,?!)\\"'\u0964])`, 'gi'),
    (match, prefix, a, b) => {
      const na = parseNumberToken(a);
      const nb = parseNumberToken(b);
      return na !== null && nb !== null ? `${prefix}${na}/${nb}` : match;
    }
  );

  // "three fourths", "one half", "two thirds", "एक तिहाई"
  out = out.replace(
    new RegExp(`(^|[\\s.,?!("'\u0964])(${NUM_TOKEN_PATTERN})\\s+(${ORD_TOKEN_PATTERN})(?=$|[\\s.,?!)\\"'\u0964])`, 'gi'),
    (match, prefix, n, ord) => {
      const nn = parseNumberToken(n);
      const dn = ORDINAL_DENOMINATORS[ord.toLowerCase()];
      return nn !== null && dn ? `${prefix}${nn}/${dn}` : match;
    }
  );

  // Standalone "half" / "aadha" / "आधा" / "quarter" / "चौथाई"
  out = out.replace(/(^|[\s.,?!("'\u0964])(half|aadha|adha|आधा)(?=$|[\s.,?!)"'\u0964])/gi, (_, p) => `${p}1/2`);
  out = out.replace(/(^|[\s.,?!("'\u0964])(quarter|chauthai|चौथाई)(?=$|[\s.,?!)"'\u0964])/gi, (_, p) => `${p}1/4`);

  // Spoken operators between fractions or numbers
  out = out.replace(/(\d)\s+x\s+(\d)/gi, '$1 × $2');
  out = out.replace(/\b(plus|jod|jood|jodo|add)\b/gi, '+');
  out = out.replace(/\b(minus|ghata|ghatao|subtract)\b/gi, '-');

  return out;
}

/**
 * Extracts mixed fractions, simple fractions, and operators in order.
 */
export function extractFractions(text) {
  const normalized = normalizeSpokenMath(text);
  const items = [];
  const simpleMatches = [];
  const simpleRe = /(\d+)\s*\/\s*(\d+)/g;
  let m;
  while ((m = simpleRe.exec(normalized)) !== null) {
    simpleMatches.push({
      start: m.index,
      end: m.index + m[0].length,
      num: Number.parseInt(m[1], 10),
      den: Number.parseInt(m[2], 10),
      raw: `${m[1]}/${m[2]}`
    });
  }

  const mixedRe = /(\d+)\s+(?:(?:and|sahi|सही)\s+)?(\d+)\s*\/\s*(\d+)/g;
  const usedRanges = [];
  while ((m = mixedRe.exec(normalized)) !== null) {
    const wholeStart = m.index;
    const wholeInSimple = simpleMatches.some((s) => wholeStart >= s.start && wholeStart < s.end);
    if (wholeInSimple) continue;
    usedRanges.push([m.index, m.index + m[0].length]);
    items.push({
      type: 'mixed',
      whole: Number.parseInt(m[1], 10),
      num: Number.parseInt(m[2], 10),
      den: Number.parseInt(m[3], 10),
      raw: `${m[1]} ${m[2]}/${m[3]}`,
      index: m.index,
      end: m.index + m[0].length
    });
  }

  for (const s of simpleMatches) {
    const insideMixed = usedRanges.some(([start, end]) => s.start >= start && s.start < end);
    if (insideMixed) continue;
    items.push({
      type: 'simple',
      whole: 0,
      num: s.num,
      den: s.den,
      raw: s.raw,
      index: s.start,
      end: s.end
    });
  }

  items.sort((a, b) => a.index - b.index);
  return { normalized, items };
}

/**
 * Detects leftover chained fraction connectors like "32/4 by 6" or "3/4/6"
 * so we never silently drop part of what a student said.
 */
function hasChainedOrAmbiguousMath(normalized) {
  const isDividePhrase = /(÷|\bdivide|\bdivided|\bdivision|\bbhag|भाग)/i.test(normalized);
  if (/\d+\s*\/\s*\d+\s*\/\s*\d+/.test(normalized)) return true;
  if (isDividePhrase) return false;
  return /\d+\s*\/\s*\d+\s*\b(?:by|upon|over|batte|bate|batee|bante|banti|batta|bataa|bata|butte|butta|patte|patta)\b\s*\d+(?!\s*\/)/i.test(normalized)
    || /\d+\s*\/\s*\d+\s*(?:बटा|बट्टा|बटे|बट्टे|बते|बंते|बन्ते)\s*\d+(?!\s*\/)/i.test(normalized)
    || /\b(?:by|upon|over|batte|bate|batee|bante|banti|batta|bataa|bata|butte|butta|patte|patta)\s+\d+(?!\s*\/)\b/i.test(normalized);
}

function hasUnparsedNumberRun(normalized) {
  // ASR sometimes returns a spoken fraction as separate, repeated digits (e.g. "1 4 4 1").
  // Keep it in the transcript confirmation path instead of treating it as an unrelated question.
  const withoutFractions = normalized.replace(/\b\d+\s+\d+\s*\/\s*\d+\b/g, ' ')
    .replace(/\b\d+\s*\/\s*\d+\b/g, ' ');
  return /\b\d+(?:\s+\d+)+\b/.test(withoutFractions);
}

function extractStandaloneWholes(normalized, items) {
  const results = [];
  const tokenRe = new RegExp(`(?:^|[\\s.,?!("'\u0964×*÷+-])(${NUM_TOKEN_PATTERN})(?=$|[\\s.,?!)"'\u0964×*÷+-])`, 'gi');
  let m;
  while ((m = tokenRe.exec(normalized)) !== null) {
    const start = m.index + (m[0].length - m[1].length);
    const end = start + m[1].length;
    const insideFrac = items.some((it) => start >= it.index && start < it.end);
    if (insideFrac) continue;
    const before = normalized.slice(Math.max(0, start - 16), start).toLowerCase();
    const after = normalized.slice(end, end + 16).toLowerCase();
    const rawToken = m[1].toLowerCase();
    if (rawToken === 'do' && (/\b(?:how|what|why|when|where)\s+$/i.test(before) || /^\s+(?:you|we|they|i|not|it|this|that)\b/i.test(after))) continue;
    if ((rawToken === 'एक' || rawToken === 'ek') && !/^\s*(?:का|की|के|को|से|सही|÷|\*|×|\+|-|\d|$)/.test(after) && !/(?:का|की|के|को|से|÷|\*|×|\+|-)\s*$/.test(before)) continue;
    if (rawToken === 'one' && /^\s+(?:fraction|fractions|whole|part|parts|number|piece|pieces|roti|time|question|step|more|car|rectangle|book)(?=$|[\s.,?!])/i.test(after)) continue;
    if (/(?:class|कक्षा)\s*$/i.test(before) || /\.\d/.test(after) || /\d\.$/.test(before)) continue;
    if (/^\s*\//.test(after)) continue;
    const val = parseNumberToken(m[1]);
    if (val === null) continue;
    const isUnitOne = val === 1 && /^\s*(?:litre|liter|litres|liters|लीटर|kg|km|किमी|hour|hours|घंटे|घंटा)(?=$|[\s.,?!)"'\u0964])/i.test(after);
    results.push({ value: val, index: start, isUnitOne });
  }
  const nonUnit = results.filter((r) => !r.isUnitOne && r.value !== 1);
  if (nonUnit.length > 0) return nonUnit;
  const nonUnitExplicit = results.filter((r) => !r.isUnitOne);
  return nonUnitExplicit.length > 0 ? nonUnitExplicit : results;
}

function extractWholeQuantity(normalized, items = []) {
  const patterns = [
    new RegExp(`\\b(?:had|has|have|owns|owned|bought|got|there are|there were|total of)\\s+(${NUM_TOKEN_PATTERN})(?!\\s*\\/|\\s+(?:${ORD_TOKEN_PATTERN})\\b)(?=\\s|[,.?!\u0964]|$)`, 'i'),
    new RegExp(`\\bof\\s+(${NUM_TOKEN_PATTERN})(?!\\s*\\/|\\s+(?:${ORD_TOKEN_PATTERN})\\b)(?=\\s|[,.?!\u0964]|$)`, 'i'),
    new RegExp(`(?:^|[\\s.,?!("'\u0964])(${NUM_TOKEN_PATTERN})(?=\\s+(?:ka|ki|ke|का|की|के)\\s+\\d+(?:\\s+\\d+)?\\s*\\/\\s*\\d+)`, 'i')
  ];
  for (const pattern of patterns) {
    const match = normalized.match(pattern);
    if (match) {
      const value = parseNumberToken(match[1]);
      if (value !== null) return value;
    }
  }
  const wholes = extractStandaloneWholes(normalized, items);
  return wholes.length > 0 ? wholes[0].value : null;
}

/**
 * Checks whether a transcript looks uncertain and needs careful student verification.
 */
export function assessTranscriptClarity(transcript, confidence = null) {
  const text = String(transcript || '').trim();
  if (!text) {
    return { needsExtraCheck: true, reason: 'empty' };
  }
  if (text.length > MAX_TRANSCRIPT_CHARS) {
    return { needsExtraCheck: true, reason: 'too_long' };
  }
  if (typeof confidence === 'number' && confidence > 0 && confidence < 0.72) {
    return { needsExtraCheck: true, reason: 'low_confidence' };
  }
  const { normalized, items } = extractFractions(text);
  if (items.length > MAX_OPERANDS) {
    return { needsExtraCheck: true, reason: 'too_many_operands' };
  }
  if (hasChainedOrAmbiguousMath(normalized)) {
    return { needsExtraCheck: true, reason: 'chained_fraction' };
  }
  if (hasUnparsedNumberRun(normalized)) {
    return { needsExtraCheck: true, reason: 'unparsed_number_run' };
  }
  const lower = text.toLowerCase();
  const mentionsOp = /(simplify|reduce|lowest|compare|equal|barabar|add|plus|minus|subtract|mixed|improper|jod|ghata|divide|kaat)/i.test(lower);
  if (mentionsOp && items.length === 0) {
    return { needsExtraCheck: true, reason: 'missing_fraction_numbers' };
  }
  return { needsExtraCheck: false, reason: null };
}

function localized(lang, map) {
  return map[lang] || map.english;
}

function toImproper(frac) {
  if (frac.type === 'mixed') {
    return { num: frac.whole * frac.den + frac.num, den: frac.den };
  }
  return { num: frac.num, den: frac.den };
}

function formatFraction(num, den) {
  return `${num}/${den}`;
}

function buildVisual(kind, primary, secondary = null, label = '') {
  return { kind, primary, secondary, label };
}

function solveZeroDenominator(lang) {
  return {
    supported: true,
    topic: 'basics',
    language: lang,
    title: localized(lang, {
      english: 'Denominator cannot be zero',
      hinglish: 'Denominator zero nahi ho sakta',
      hindi: 'हर (denominator) शून्य नहीं हो सकता'
    }),
    explanation: localized(lang, {
      english: 'A fraction shows equal parts of a whole. You cannot split something into 0 equal parts, so the bottom number (denominator) must be 1 or more.',
      hinglish: 'Fraction kisi poori cheez ke barabar hisson ko dikhata hai. Kisi cheez ke 0 hisse nahi ho sakte, isliye neeche wala number (denominator) 0 nahi ho sakta.',
      hindi: 'भिन्न किसी पूरी वस्तु के बराबर भाग दिखाती है। किसी चीज़ के 0 बराबर भाग नहीं किए जा सकते, इसलिए नीचे की संख्या (हर) 0 नहीं हो सकती।'
    }),
    workedExample: localized(lang, {
      english: 'Worked example: 3/4 means 3 parts out of 4 equal parts.',
      hinglish: 'Example: 3/4 ka matlab hai 4 barabar hisson mein se 3 hisse.',
      hindi: 'उदाहरण: 3/4 का अर्थ है 4 बराबर भागों में से 3 भाग।'
    }),
    practice: {
      prompt: localized(lang, {
        english: 'Practice: In the fraction 2/5, how many equal parts is the whole split into?',
        hinglish: 'Practice: Fraction 2/5 mein poori cheez ko kitne barabar hisson mein baanta gaya hai?',
        hindi: 'अभ्यास: भिन्न 2/5 में पूरी वस्तु को कितने बराबर भागों में बाँटा गया है?'
      }),
      expectedType: 'number',
      expectedNumber: 5,
      hint: localized(lang, {
        english: 'Look at the bottom number (denominator) of 2/5.',
        hinglish: '2/5 ke neeche wale number (denominator) ko dekho.',
        hindi: '2/5 में नीचे की संख्या (हर) को देखें।'
      }),
      visualAfter: buildVisual('single', { num: 2, den: 5 }, null, '2/5')
    },
    visual: buildVisual('single', { num: 3, den: 4 }, null, '3/4')
  };
}
function solveSimplify(frac, lang) {
  const { num, den } = toImproper(frac);
  const divisor = gcd(num, den);
  const simpNum = num / divisor;
  const simpDen = den / divisor;

  if (divisor === 1) {
    return {
      supported: true,
      topic: 'simplify',
      language: lang,
      title: localized(lang, {
        english: `${num}/${den} is already in simplest form`,
        hinglish: `${num}/${den} pehle se simplest form mein hai`,
        hindi: `${num}/${den} पहले से ही सरलतम रूप में है`
      }),
      explanation: localized(lang, {
        english: `No number larger than 1 divides both ${num} and ${den} evenly, so ${num}/${den} cannot be simplified further.`,
        hinglish: `1 ke alawa koi bhi number ${num} aur ${den} dono ko poora divide nahi karta, isliye ${num}/${den} aur simplify nahi ho sakta.`,
        hindi: `1 के अलावा कोई भी संख्या ${num} और ${den} दोनों को पूरा विभाजित नहीं करती, इसलिए ${num}/${den} और सरल नहीं हो सकता।`
      }),
      workedExample: localized(lang, {
        english: 'Worked example: For 4/6, both 4 and 6 divide by 2 → 4 ÷ 2 = 2 and 6 ÷ 2 = 3, so 4/6 = 2/3.',
        hinglish: 'Example: 4/6 mein 4 aur 6 dono 2 se divide hote hain → 4 ÷ 2 = 2 aur 6 ÷ 2 = 3, toh 4/6 = 2/3.',
        hindi: 'उदाहरण: 4/6 में 4 और 6 दोनों 2 से भाग होते हैं → 4 ÷ 2 = 2 और 6 ÷ 2 = 3, इसलिए 4/6 = 2/3।'
      }),
      practice: {
        prompt: localized(lang, {
          english: 'Practice: Simplify 4/8 by dividing top and bottom by 4.',
          hinglish: 'Practice: 4/8 ko simplify karne ke liye upar aur neeche 4 se divide karo. Kya banega?',
          hindi: 'अभ्यास: 4/8 को सरल करने के लिए ऊपर और नीचे 4 से भाग दें। क्या बनेगा?'
        }),
        expectedType: 'fraction',
        expectedNum: 1,
        expectedDen: 2,
        unsimplifiedNum: 4,
        unsimplifiedDen: 8,
        hint: localized(lang, {
          english: 'Compute 4 ÷ 4 for the top and 8 ÷ 4 for the bottom.',
          hinglish: 'Upar 4 ÷ 4 aur neeche 8 ÷ 4 nikaalo.',
          hindi: 'ऊपर 4 ÷ 4 और नीचे 8 ÷ 4 निकालें।'
        }),
        visualAfter: buildVisual('compare', { num: 4, den: 8 }, { num: 1, den: 2 }, '4/8 = 1/2')
      },
      visual: buildVisual('single', { num, den }, null, `${num}/${den}`)
    };
  }

  // Pick a different worked example so we don't spoil the student's practice step
  const exNum = num === 4 && den === 6 ? 6 : 4;
  const exDen = num === 4 && den === 6 ? 8 : 6;
  const exGcd = gcd(exNum, exDen);

  return {
    supported: true,
    topic: 'simplify',
    language: lang,
    title: localized(lang, {
      english: `Simplifying ${num}/${den}`,
      hinglish: `${num}/${den} ko simplify karna`,
      hindi: `${num}/${den} को सरल करना`
    }),
    explanation: localized(lang, {
      english: `To simplify ${num}/${den}, find a common number that divides both ${num} and ${den}. Both ${num} and ${den} can be divided by ${divisor}.`,
      hinglish: `${num}/${den} ko simplify karne ke liye aisa number dhoondo jo ${num} aur ${den} dono ko divide kare. ${num} aur ${den} dono ${divisor} se divide ho sakte hain.`,
      hindi: `${num}/${den} को सरल करने के लिए ऐसी संख्या खोजें जो ${num} और ${den} दोनों को पूरा भाग दे। ${num} और ${den} दोनों ${divisor} से भाग होते हैं।`
    }),
    workedExample: localized(lang, {
      english: `Worked example: For ${exNum}/${exDen}, divide both by ${exGcd} → ${exNum} ÷ ${exGcd} = ${exNum / exGcd} and ${exDen} ÷ ${exGcd} = ${exDen / exGcd}, giving ${exNum / exGcd}/${exDen / exGcd}.`,
      hinglish: `Example: ${exNum}/${exDen} mein dono ko ${exGcd} se divide karo → ${exNum} ÷ ${exGcd} = ${exNum / exGcd} aur ${exDen} ÷ ${exGcd} = ${exDen / exGcd}, toh jawab ${exNum / exGcd}/${exDen / exGcd} hoga.`,
      hindi: `उदाहरण: ${exNum}/${exDen} में दोनों को ${exGcd} से भाग दें → ${exNum} ÷ ${exGcd} = ${exNum / exGcd} और ${exDen} ÷ ${exGcd} = ${exDen / exGcd}, उत्तर ${exNum / exGcd}/${exDen / exGcd} होगा।`
    }),
    practice: {
      prompt: localized(lang, {
        english: `Your turn: What does ${num}/${den} become after dividing both numbers by ${divisor}?`,
        hinglish: `Ab aap batao: ${num} aur ${den} dono ko ${divisor} se divide karne par ${num}/${den} kya banega?`,
        hindi: `अब आप बताएं: ${num} और ${den} दोनों को ${divisor} से भाग देने पर ${num}/${den} क्या बनेगा?`
      }),
      expectedType: 'fraction',
      expectedNum: simpNum,
      expectedDen: simpDen,
      unsimplifiedNum: num,
      unsimplifiedDen: den,
      hint: localized(lang, {
        english: `Divide top (${num} ÷ ${divisor}) and bottom (${den} ÷ ${divisor}).`,
        hinglish: `Upar (${num} ÷ ${divisor}) aur neeche (${den} ÷ ${divisor}) divide karo.`,
        hindi: `ऊपर (${num} ÷ ${divisor}) और नीचे (${den} ÷ ${divisor}) से भाग दें।`
      }),
      visualAfter: buildVisual('compare', { num, den }, { num: simpNum, den: simpDen }, `${num}/${den} = ${simpNum}/${simpDen}`)
    },
    visual: buildVisual('single', { num, den }, null, `${num}/${den}`)
  };
}

function solveCompare(f1, f2, lang) {
  const a = toImproper(f1);
  const b = toImproper(f2);
  const left = a.num * b.den;
  const right = b.num * a.den;
  const commonDen = lcm(a.den, b.den);
  const aScaled = a.num * (commonDen / a.den);
  const bScaled = b.num * (commonDen / b.den);

  let relationText;
  if (left === right) {
    relationText = localized(lang, {
      english: `Both equal ${aScaled}/${commonDen}, so ${f1.raw} and ${f2.raw} are equal (equivalent fractions).`,
      hinglish: `Dono ${aScaled}/${commonDen} ke barabar hain, isliye ${f1.raw} aur ${f2.raw} barabar (equivalent) hain.`,
      hindi: `दोनों ${aScaled}/${commonDen} के बराबर हैं, इसलिए ${f1.raw} और ${f2.raw} बराबर (समतुल्य) हैं।`
    });
  } else {
    const bigger = left > right ? f1.raw : f2.raw;
    relationText = localized(lang, {
      english: `Making the denominators ${commonDen}: ${f1.raw} = ${aScaled}/${commonDen} and ${f2.raw} = ${bScaled}/${commonDen}. So ${bigger} is bigger.`,
      hinglish: `Denominator ko ${commonDen} banao: ${f1.raw} = ${aScaled}/${commonDen} aur ${f2.raw} = ${bScaled}/${commonDen}. Isliye ${bigger} bada hai.`,
      hindi: `हर को ${commonDen} बनाने पर: ${f1.raw} = ${aScaled}/${commonDen} और ${f2.raw} = ${bScaled}/${commonDen}। इसलिए ${bigger} बड़ा है।`
    });
  }

  return {
    supported: true,
    topic: 'compare',
    language: lang,
    title: localized(lang, {
      english: `Comparing ${f1.raw} and ${f2.raw}`,
      hinglish: `${f1.raw} aur ${f2.raw} ki tulna`,
      hindi: `${f1.raw} और ${f2.raw} की तुलना`
    }),
    explanation: relationText,
    workedExample: localized(lang, {
      english: 'Worked example: Compare 1/2 and 2/3. Common denominator is 6: 1/2 = 3/6 and 2/3 = 4/6, so 2/3 is bigger.',
      hinglish: 'Example: 1/2 aur 2/3 ko compare karo. Common denominator 6 hai: 1/2 = 3/6 aur 2/3 = 4/6, toh 2/3 bada hai.',
      hindi: 'उदाहरण: 1/2 और 2/3 की तुलना करें। समान हर 6 है: 1/2 = 3/6 और 2/3 = 4/6, इसलिए 2/3 बड़ा है।'
    }),
    practice: {
      prompt: localized(lang, {
        english: 'Practice: Which fraction is bigger, 2/3 or 3/5?',
        hinglish: 'Practice: 2/3 aur 3/5 mein se kaunsa fraction bada hai?',
        hindi: 'अभ्यास: 2/3 और 3/5 में से कौन सा भिन्न बड़ा है?'
      }),
      expectedType: 'fraction',
      expectedNum: 2,
      expectedDen: 3,
      hint: localized(lang, {
        english: 'Change both to denominator 15: 2/3 = 10/15 and 3/5 = 9/15.',
        hinglish: 'Dono ka denominator 15 banao: 2/3 = 10/15 aur 3/5 = 9/15.',
        hindi: 'दोनों का हर 15 बनाएं: 2/3 = 10/15 और 3/5 = 9/15।'
      }),
      visualAfter: buildVisual('compare', { num: 2, den: 3 }, { num: 3, den: 5 }, '2/3 > 3/5')
    },
    visual: buildVisual('compare', { num: a.num, den: a.den }, { num: b.num, den: b.den }, `${f1.raw} vs ${f2.raw}`)
  };
}

function extractPerTermOps(normalized, items, defaultOp) {
  const ops = ['+'];
  for (let i = 1; i < items.length; i += 1) {
    const prevEnd = items[i - 1].index + items[i - 1].raw.length;
    const between = normalized.slice(prevEnd, items[i].index);
    if (/(-|\bsubtract\b|\bghata|घटा)/i.test(between)) {
      ops.push('-');
    } else if (/(\+|\badd\b|\bjod|\bjood|जोड़)/i.test(between)) {
      ops.push('+');
    } else {
      ops.push(defaultOp);
    }
  }
  return ops;
}

function solveAddSubMany(items, defaultOp, lang, normalized = '') {
  if (items.length === 2) {
    return solveAddSub(items[0], items[1], defaultOp, lang);
  }

  const ops = extractPerTermOps(normalized, items, defaultOp);
  const improperItems = items.map(toImproper);
  const commonDen = improperItems.reduce((acc, f) => lcm(acc, f.den), 1);
  const scaled = improperItems.map((f, idx) => ({
    raw: items[idx].raw,
    num: f.num * (commonDen / f.den),
    op: ops[idx]
  }));
  const rawNum = scaled.reduce((acc, item, idx) => (
    idx === 0 ? item.num : (item.op === '-' ? acc - item.num : acc + item.num)
  ), 0);
  const g = gcd(Math.abs(rawNum), commonDen);
  const simpNum = rawNum / g;
  const simpDen = commonDen / g;

  const expr = items.map((f, idx) => (idx === 0 ? f.raw : `${ops[idx]} ${f.raw}`)).join(' ');
  const convertedList = scaled.map((s) => `${s.raw} = ${s.num}/${commonDen}`).join(', ');
  const numSumExpr = scaled.map((s, idx) => (idx === 0 ? `${s.num}` : `${s.op} ${s.num}`)).join(' ');
  const finalStr = `${rawNum}/${commonDen}${g > 1 ? ` = ${simpNum}/${simpDen}` : ''}`;

  const explanation = localized(lang, {
    english: `Find the common denominator (LCM) of all ${items.length} fractions: ${commonDen}. Convert each: ${convertedList}. Now compute ${numSumExpr} = ${rawNum}, giving ${finalStr}.`,
    hinglish: `Sabhi ${items.length} fractions ka common denominator (LCM) ${commonDen} hoga. Har fraction ko badlo: ${convertedList}. Ab upar ${numSumExpr} = ${rawNum} karo, toh jawab ${finalStr} aayega.`,
    hindi: `सभी ${items.length} भिन्नों का समान हर (LCM) ${commonDen} होगा। हर भिन्न को बदलें: ${convertedList}। अब अंशों को हल करें: ${numSumExpr} = ${rawNum}, यानी उत्तर ${finalStr} होगा।`
  });

  const hasSub = ops.slice(1).includes('-');
  const hasAdd = ops.slice(1).includes('+');
  const opTitleEn = hasAdd && hasSub ? 'Solving' : (hasSub ? 'Subtracting' : 'Adding');

  return {
    supported: true,
    topic: 'add_sub',
    language: lang,
    title: localized(lang, {
      english: `${opTitleEn} ${expr}`,
      hinglish: `${expr} solve karna`,
      hindi: `${expr} हल करना`
    }),
    explanation,
    workedExample: localized(lang, {
      english: 'Worked example: 1/3 + 1/6 → 1/3 = 2/6, so 2/6 + 1/6 = 3/6 = 1/2.',
      hinglish: 'Example: 1/3 + 1/6 → 1/3 = 2/6 hota hai, toh 2/6 + 1/6 = 3/6 = 1/2.',
      hindi: 'उदाहरण: 1/3 + 1/6 → 1/3 = 2/6 होता है, इसलिए 2/6 + 1/6 = 3/6 = 1/2।'
    }),
    practice: {
      prompt: localized(lang, {
        english: 'Practice: What is 1/2 + 1/4 + 1/4? (Give your answer in simplest form.)',
        hinglish: 'Practice: 1/2 + 1/4 + 1/4 kitna hoga? (Simplest form mein batao.)',
        hindi: 'अभ्यास: 1/2 + 1/4 + 1/4 कितना होगा? (सरलतम रूप में बताएं।)'
      }),
      expectedType: 'fraction',
      expectedNum: 1,
      expectedDen: 1,
      hint: localized(lang, {
        english: '1/2 = 2/4, so 2/4 + 1/4 + 1/4 = 4/4 = 1.',
        hinglish: '1/2 = 2/4 hota hai, toh 2/4 + 1/4 + 1/4 = 4/4 = 1.',
        hindi: '1/2 = 2/4 होता है, इसलिए 2/4 + 1/4 + 1/4 = 4/4 = 1।'
      }),
      visualAfter: buildVisual('single', { num: 4, den: 4 }, null, '4/4 = 1')
    },
    visual: {
      kind: 'many',
      fractions: improperItems.map((f, idx) => ({ num: f.num, den: f.den, raw: items[idx].raw, op: ops[idx] })),
      result: { num: simpNum, den: simpDen },
      label: `${simpNum}/${simpDen}`
    }
  };
}

function solveAddSub(f1, f2, op, lang) {
  const a = toImproper(f1);
  const b = toImproper(f2);
  const commonDen = lcm(a.den, b.den);
  const aScaled = a.num * (commonDen / a.den);
  const bScaled = b.num * (commonDen / b.den);
  const rawNum = op === '-' ? aScaled - bScaled : aScaled + bScaled;
  const signLabel = op === '-' ? '-' : '+';

  const g = gcd(Math.abs(rawNum), commonDen);
  const simpNum = rawNum / g;
  const simpDen = commonDen / g;

  const sameDen = a.den === b.den;
  const stepText = sameDen
    ? localized(lang, {
      english: `Since both denominators are already ${commonDen}, keep ${commonDen} at the bottom and compute ${a.num} ${signLabel} ${b.num} = ${rawNum}. Answer: ${rawNum}/${commonDen}${g > 1 ? ` = ${simpNum}/${simpDen}` : ''}.`,
      hinglish: `Dono ka denominator pehle se ${commonDen} hai, toh neeche ${commonDen} hi rakho aur upar ${a.num} ${signLabel} ${b.num} = ${rawNum} karo. Jawab: ${rawNum}/${commonDen}${g > 1 ? ` = ${simpNum}/${simpDen}` : ''}.`,
      hindi: `दोनों का हर पहले से ${commonDen} है, इसलिए नीचे ${commonDen} रखें और ऊपर ${a.num} ${signLabel} ${b.num} = ${rawNum} करें। उत्तर: ${rawNum}/${commonDen}${g > 1 ? ` = ${simpNum}/${simpDen}` : ''}।`
    })
    : localized(lang, {
      english: `First make the denominators equal (${commonDen}): ${f1.raw} = ${aScaled}/${commonDen} and ${f2.raw} = ${bScaled}/${commonDen}. Now compute ${aScaled} ${signLabel} ${bScaled} = ${rawNum}, giving ${rawNum}/${commonDen}${g > 1 ? ` = ${simpNum}/${simpDen}` : ''}.`,
      hinglish: `Pehle denominator barabar (${commonDen}) banao: ${f1.raw} = ${aScaled}/${commonDen} aur ${f2.raw} = ${bScaled}/${commonDen}. Ab ${aScaled} ${signLabel} ${bScaled} = ${rawNum} karo, yani ${rawNum}/${commonDen}${g > 1 ? ` = ${simpNum}/${simpDen}` : ''}.`,
      hindi: `पहले दोनों का हर बराबर (${commonDen}) बनाएं: ${f1.raw} = ${aScaled}/${commonDen} और ${f2.raw} = ${bScaled}/${commonDen}। अब ${aScaled} ${signLabel} ${bScaled} = ${rawNum}, यानी ${rawNum}/${commonDen}${g > 1 ? ` = ${simpNum}/${simpDen}` : ''}।`
    });

  const practicePrompt = op === '-'
    ? localized(lang, {
      english: 'Practice: What is 3/4 - 1/4? (Give your answer in simplest form.)',
      hinglish: 'Practice: 3/4 - 1/4 kitna hoga? (Simplest form mein batao.)',
      hindi: 'अभ्यास: 3/4 - 1/4 कितना होगा? (सरलतम रूप में बताएं।)'
    })
    : localized(lang, {
      english: 'Practice: What is 1/4 + 1/4? (Give your answer in simplest form.)',
      hinglish: 'Practice: 1/4 + 1/4 kitna hoga? (Simplest form mein batao.)',
      hindi: 'अभ्यास: 1/4 + 1/4 कितना होगा? (सरलतम रूप में बताएं।)'
    });

  return {
    supported: true,
    topic: 'add_sub',
    language: lang,
    title: localized(lang, {
      english: `${op === '-' ? 'Subtracting' : 'Adding'} ${f1.raw} ${signLabel} ${f2.raw}`,
      hinglish: `${f1.raw} ${signLabel} ${f2.raw} solve karna`,
      hindi: `${f1.raw} ${signLabel} ${f2.raw} हल करना`
    }),
    explanation: stepText,
    workedExample: localized(lang, {
      english: `Worked example: 1/3 + 1/6 → 1/3 = 2/6, so 2/6 + 1/6 = 3/6 = 1/2.`,
      hinglish: `Example: 1/3 + 1/6 → 1/3 = 2/6 hota hai, toh 2/6 + 1/6 = 3/6 = 1/2.`,
      hindi: `उदाहरण: 1/3 + 1/6 → 1/3 = 2/6 होता है, इसलिए 2/6 + 1/6 = 3/6 = 1/2।`
    }),
    practice: {
      prompt: practicePrompt,
      expectedType: 'fraction',
      expectedNum: 1,
      expectedDen: 2,
      unsimplifiedNum: 2,
      unsimplifiedDen: 4,
      hint: localized(lang, {
        english: op === '-' ? '3 - 1 = 2, over 4 gives 2/4, which simplifies to 1/2.' : '1 + 1 = 2, over 4 gives 2/4, which simplifies to 1/2.',
        hinglish: op === '-' ? '3 - 1 = 2, yani 2/4, aur simplify karke 1/2.' : '1 + 1 = 2, yani 2/4, aur simplify karke 1/2.',
        hindi: op === '-' ? '3 - 1 = 2, यानी 2/4, सरल करने पर 1/2।' : '1 + 1 = 2, यानी 2/4, सरल करने पर 1/2।'
      }),
      visualAfter: buildVisual('compare', { num: 2, den: 4 }, { num: 1, den: 2 }, '2/4 = 1/2')
    },
    visual: buildVisual('compare', { num: a.num, den: a.den }, { num: b.num, den: b.den }, `${f1.raw} ${signLabel} ${f2.raw}`)
  };
}

function formatImproperAndMixed(num, den) {
  if (den === 1) return String(num);
  const absNum = Math.abs(num);
  if (absNum > den) {
    const w = Math.floor(absNum / den);
    const r = absNum % den;
    const sign = num < 0 ? '-' : '';
    return r === 0 ? `${sign}${w}` : `${num}/${den} = ${sign}${w} ${r}/${den}`;
  }
  return `${num}/${den}`;
}

function solveMultiply(f1, f2, lang, wholeQuantity = null) {
  const first = toImproper(f1);
  const second = wholeQuantity === null ? toImproper(f2) : { num: wholeQuantity, den: 1 };
  const rawNum = first.num * second.num;
  const rawDen = first.den * second.den;
  const divisor = gcd(Math.abs(rawNum), rawDen);
  const answerNum = rawNum / divisor;
  const answerDen = rawDen / divisor;
  const answer = answerDen === 1 ? String(answerNum) : `${answerNum}/${answerDen}`;
  const mixedExtra = answerDen > 1 && answerNum > answerDen
    ? ` (${Math.floor(answerNum / answerDen)} ${answerNum % answerDen}/${answerDen})`
    : '';
  const expression = wholeQuantity === null
    ? `${f1.raw} × ${f2.raw}`
    : `${f1.raw} of ${wholeQuantity}`;
  const calculationEn = wholeQuantity === null
    ? `(${first.num} × ${second.num}) / (${first.den} × ${second.den}) = ${rawNum}/${rawDen}`
    : `${wholeQuantity} × ${first.num}/${first.den} = ${rawNum}/${rawDen}`;
  const simplified = rawDen === answerDen ? mixedExtra : ` = ${answer}${mixedExtra}`;
  const explanation = localized(lang, {
    english: wholeQuantity === null
      ? `To multiply fractions, multiply the top numbers and the bottom numbers: ${calculationEn}${simplified}.`
      : `To find ${f1.raw} of ${wholeQuantity}, multiply: ${calculationEn}${simplified}. So the answer is ${answer}${mixedExtra}.`,
    hinglish: wholeQuantity === null
      ? `Fractions multiply karne ke liye upar wale numbers aur neeche wale numbers multiply karo: ${calculationEn}${simplified}.`
      : `${wholeQuantity} ka ${f1.raw} nikalne ke liye multiply karo: ${calculationEn}${simplified}. Jawab ${answer}${mixedExtra} hai.`,
    hindi: wholeQuantity === null
      ? `भिन्नों को गुणा करने के लिए अंशों का गुणनफल बटा हरों का गुणनफल करें: ${calculationEn}${simplified}।`
      : `${wholeQuantity} का ${f1.raw} निकालने के लिए गुणा करें: ${calculationEn}${simplified}। उत्तर ${answer}${mixedExtra} है।`
  });

  return {
    supported: true,
    topic: 'multiply',
    language: lang,
    title: localized(lang, {
      english: wholeQuantity === null ? `Multiplying ${expression}` : `Finding ${f1.raw} of ${wholeQuantity}`,
      hinglish: wholeQuantity === null ? `${expression} ko multiply karna` : `${wholeQuantity} ka ${f1.raw} nikalna`,
      hindi: wholeQuantity === null ? `${expression} का गुणा` : `${wholeQuantity} का ${f1.raw} निकालना`
    }),
    explanation,
    workedExample: localized(lang, wholeQuantity === null ? {
      english: 'Example: 1/2 of 3/4 means 1/2 × 3/4 = 3/8.',
      hinglish: 'Example: 3/4 ka 1/2 matlab 1/2 × 3/4 = 3/8.',
      hindi: 'उदाहरण: 3/4 का 1/2 मतलब 1/2 × 3/4 = 3/8।'
    } : {
      english: 'Example: 1/4 of 20 sweets means 20 × 1/4 = 5 sweets.',
      hinglish: 'Example: 20 sweets ka 1/4 matlab 20 × 1/4 = 5 sweets.',
      hindi: 'उदाहरण: 20 मिठाइयों का 1/4 यानी 20 × 1/4 = 5 मिठाइयाँ।'
    }),
    practice: wholeQuantity === null ? {
      prompt: localized(lang, {
        english: 'Your turn: What is 1/2 of 3/4? Give the answer in simplest form.',
        hinglish: 'Ab aap batao: 3/4 ka 1/2 kitna hai? Simplest form mein batao.',
        hindi: 'अब आप बताएं: 3/4 का 1/2 कितना है? सरलतम रूप में बताएं।'
      }),
      expectedType: 'fraction',
      expectedNum: 3,
      expectedDen: 8,
      hint: localized(lang, {
        english: 'Multiply 1 × 3 on top and 2 × 4 on the bottom.',
        hinglish: 'Upar 1 × 3 aur neeche 2 × 4 multiply karo.',
        hindi: 'ऊपर 1 × 3 और नीचे 2 × 4 का गुणा करें।'
      }),
      visualAfter: buildVisual('single', { num: 3, den: 8 }, null, '3/8')
    } : {
      prompt: localized(lang, {
        english: `Your turn: What is 1/2 of ${wholeQuantity}?`,
        hinglish: `Ab aap batao: ${wholeQuantity} ka 1/2 kitna hai?`,
        hindi: `अब बताएं: ${wholeQuantity} का 1/2 कितना है?`
      }),
      ...(wholeQuantity % 2 === 0
        ? { expectedType: 'number', expectedNumber: wholeQuantity / 2 }
        : { expectedType: 'fraction', expectedNum: wholeQuantity, expectedDen: 2 }),
      hint: localized(lang, {
        english: `Split ${wholeQuantity} into 2 equal groups.`,
        hinglish: `${wholeQuantity} ko 2 barabar groups mein baanto.`,
        hindi: `${wholeQuantity} को 2 बराबर समूहों में बाँटें।`
      })
    },
    visual: wholeQuantity === null && first.num <= first.den && second.num <= second.den && first.den * second.den <= 24
      ? {
        kind: 'fraction_of_area',
        outer: { num: second.num, den: second.den, raw: f2.raw },
        inner: { num: first.num, den: first.den, raw: f1.raw },
        result: { num: answerNum, den: answerDen },
        label: answer
      }
      : {
        kind: 'many',
        fractions: wholeQuantity === null
          ? [
            { num: first.num, den: first.den, raw: f1.raw },
            { num: second.num, den: second.den, raw: f2.raw, op: '×' }
          ]
          : [{ num: first.num, den: first.den, raw: `${f1.raw} of ${wholeQuantity}` }],
        result: { num: answerNum, den: answerDen },
        label: answer
      }
  };
}

function solveMultiplyConcept(lang) {
  return {
    supported: true,
    topic: 'multiply',
    language: lang,
    title: localized(lang, {
      english: 'How to multiply fractions',
      hinglish: 'Fractions ko multiply kaise karte hain',
      hindi: 'भिन्नों को गुणा कैसे करते हैं'
    }),
    explanation: localized(lang, {
      english: 'To multiply two fractions, multiply the top numbers (numerators) together and multiply the bottom numbers (denominators) together. If a fraction is mixed, convert it to an improper fraction first.',
      hinglish: 'Do fractions multiply karne ke liye upar ke numbers (numerators) ko aapas mein aur neeche ke numbers (denominators) ko aapas mein multiply karo. Mixed fraction ho toh pehle improper banao.',
      hindi: 'दो भिन्नों को गुणा करने के लिए (अंशों का गुणनफल) / (हरों का गुणनफल) करते हैं। यदि मिश्रित भिन्न हो, तो पहले उसे विषम भिन्न में बदलें।'
    }),
    workedExample: localized(lang, {
      english: 'Worked example: 2/3 × 4/5 = (2 × 4)/(3 × 5) = 8/15.',
      hinglish: 'Example: 2/3 × 4/5 = (2 × 4)/(3 × 5) = 8/15.',
      hindi: 'उदाहरण: 2/3 × 4/5 = (2 × 4)/(3 × 5) = 8/15।'
    }),
    practice: {
      prompt: localized(lang, {
        english: 'Practice: What is 1/2 × 3/4?',
        hinglish: 'Practice: 1/2 × 3/4 kitna hoga?',
        hindi: 'अभ्यास: 1/2 × 3/4 कितना होगा?'
      }),
      expectedType: 'fraction',
      expectedNum: 3,
      expectedDen: 8,
      hint: localized(lang, {
        english: 'Multiply 1 × 3 on top and 2 × 4 on the bottom.',
        hinglish: 'Upar 1 × 3 aur neeche 2 × 4 multiply karo.',
        hindi: 'ऊपर 1 × 3 और नीचे 2 × 4 का गुणा करें।'
      }),
      visualAfter: buildVisual('single', { num: 3, den: 8 }, null, '3/8')
    },
    visual: buildVisual('compare', { num: 2, den: 3 }, { num: 4, den: 5 }, '2/3 × 4/5')
  };
}

function solveDivide(f1, f2, lang) {
  const a = f1.type === 'whole' ? { num: f1.num, den: 1 } : toImproper(f1);
  const b = f2.type === 'whole' ? { num: f2.num, den: 1 } : toImproper(f2);
  if (b.num === 0) {
    return solveZeroDenominator(lang);
  }
  const rawNum = a.num * b.den;
  const rawDen = a.den * b.num;
  const g = gcd(Math.abs(rawNum), rawDen);
  const ansNum = rawNum / g;
  const ansDen = rawDen / g;
  const ansStr = formatImproperAndMixed(ansNum, ansDen);
  const flipStr = `${b.den}/${b.num}`;

  return {
    supported: true,
    topic: 'divide',
    language: lang,
    title: localized(lang, {
      english: `Dividing ${f1.raw} ÷ ${f2.raw}`,
      hinglish: `${f1.raw} ÷ ${f2.raw} divide karna`,
      hindi: `${f1.raw} ÷ ${f2.raw} भाग करना`
    }),
    explanation: localized(lang, {
      english: `To divide by ${f2.raw}, multiply ${f1.raw} by the reciprocal of ${f2.raw} (${flipStr}): ${a.num}/${a.den} × ${flipStr} = ${rawNum}/${rawDen}${g > 1 || ansDen === 1 || ansNum > ansDen ? ` = ${ansStr}` : ''}.`,
      hinglish: `${f2.raw} se divide karne ke liye ${f1.raw} ko ${f2.raw} ke reciprocal (${flipStr}) se multiply karo: ${a.num}/${a.den} × ${flipStr} = ${rawNum}/${rawDen}${g > 1 || ansDen === 1 || ansNum > ansDen ? ` = ${ansStr}` : ''}.`,
      hindi: `${f2.raw} से भाग देने के लिए ${f1.raw} को ${f2.raw} के व्युत्क्रम (${flipStr}) से गुणा करें: ${a.num}/${a.den} × ${flipStr} = ${rawNum}/${rawDen}${g > 1 || ansDen === 1 || ansNum > ansDen ? ` = ${ansStr}` : ''}।`
    }),
    workedExample: localized(lang, {
      english: 'Worked example: 1/3 ÷ 6/5 = 1/3 × 5/6 = 5/18.',
      hinglish: 'Example: 1/3 ÷ 6/5 = 1/3 × 5/6 = 5/18.',
      hindi: 'उदाहरण: 1/3 ÷ 6/5 = 1/3 × (6/5 का व्युत्क्रम 5/6) = 5/18।'
    }),
    practice: {
      prompt: localized(lang, {
        english: 'Practice: What is 2/5 ÷ 1/2? (Give the fraction in simplest form.)',
        hinglish: 'Practice: 2/5 ÷ 1/2 kitna hoga? (Simplest fraction mein batao.)',
        hindi: 'अभ्यास: 2/5 ÷ 1/2 कितना होगा? (सरलतम भिन्न में बताएं।)'
      }),
      expectedType: 'fraction',
      expectedNum: 4,
      expectedDen: 5,
      hint: localized(lang, {
        english: 'Flip 1/2 to 2/1, then multiply: 2/5 × 2/1.',
        hinglish: '1/2 ko ulat kar 2/1 banao, phir multiply karo: 2/5 × 2/1.',
        hindi: '1/2 का व्युत्क्रम 2/1 लें और गुणा करें: 2/5 × 2/1।'
      }),
      visualAfter: buildVisual('single', { num: 4, den: 5 }, null, '4/5')
    },
    visual: buildVisual('compare', { num: a.num, den: a.den }, { num: b.den, den: b.num }, `${f1.raw} × ${flipStr}`)
  };
}

function solveDivideConcept(lang) {
  return {
    supported: true,
    topic: 'divide',
    language: lang,
    title: localized(lang, {
      english: 'How to divide fractions',
      hinglish: 'Fractions ko divide kaise karte hain',
      hindi: 'भिन्नों को भाग कैसे करते हैं'
    }),
    explanation: localized(lang, {
      english: 'To divide one fraction by another, keep the first fraction, flip the second fraction to its reciprocal (swap top and bottom), and multiply. Convert mixed fractions first.',
      hinglish: 'Ek fraction ko doosre fraction se divide karne ke liye pehla fraction waisa hi rakho, doosre fraction ko ulat kar (reciprocal) multiply karo. Mixed fraction ho toh pehle improper banao.',
      hindi: 'एक भिन्न को दूसरी भिन्न से भाग देने के लिए पहली भिन्न को दूसरी भिन्न के व्युत्क्रम (अंश और हर पलटकर) से गुणा करते हैं।'
    }),
    workedExample: localized(lang, {
      english: 'Worked example: 2/3 ÷ 5/7 = 2/3 × 7/5 = 14/15.',
      hinglish: 'Example: 2/3 ÷ 5/7 = 2/3 × 7/5 = 14/15.',
      hindi: 'उदाहरण: 2/3 ÷ 5/7 = 2/3 × 7/5 = 14/15।'
    }),
    practice: {
      prompt: localized(lang, {
        english: 'Practice: What is 2/5 ÷ 1/2?',
        hinglish: 'Practice: 2/5 ÷ 1/2 kitna hoga?',
        hindi: 'अभ्यास: 2/5 ÷ 1/2 कितना होगा?'
      }),
      expectedType: 'fraction',
      expectedNum: 4,
      expectedDen: 5,
      hint: localized(lang, {
        english: 'Multiply 2/5 by the reciprocal of 1/2 (which is 2/1).',
        hinglish: '2/5 ko 1/2 ke reciprocal 2/1 se multiply karo.',
        hindi: '2/5 को 1/2 के व्युत्क्रम 2/1 से गुणा करें।'
      }),
      visualAfter: buildVisual('single', { num: 4, den: 5 }, null, '4/5')
    },
    visual: buildVisual('compare', { num: 2, den: 3 }, { num: 7, den: 5 }, '2/3 × 7/5')
  };
}

function solveReciprocal(frac, lang) {
  const imp = frac.type === 'whole' ? { num: frac.num, den: 1 } : toImproper(frac);
  if (imp.num === 0) {
    return solveZeroDenominator(lang);
  }
  const recNum = imp.den;
  const recDen = imp.num;
  const kindEn = recDen === 1 ? 'a whole number' : (recNum < recDen ? 'a proper fraction' : 'an improper fraction');
  const kindHi = recDen === 1 ? 'एक पूर्ण संख्या' : (recNum < recDen ? 'एक उचित भिन्न' : 'एक विषम भिन्न');
  const recDisplay = recDen === 1 ? String(recNum) : `${recNum}/${recDen}`;

  return {
    supported: true,
    topic: 'reciprocal',
    language: lang,
    title: localized(lang, {
      english: `Reciprocal of ${frac.raw}`,
      hinglish: `${frac.raw} ka reciprocal (vyutkram)`,
      hindi: `${frac.raw} का व्युत्क्रम`
    }),
    explanation: localized(lang, {
      english: `Swap the top and bottom numbers of ${imp.num}/${imp.den} to get its reciprocal: ${recDisplay} (which is ${kindEn}). Multiplying them gives 1.`,
      hinglish: `${imp.num}/${imp.den} ke upar aur neeche ke numbers palat do, toh reciprocal ${recDisplay} milta hai. Dono ko multiply karne par 1 aata hai.`,
      hindi: `${imp.num}/${imp.den} के अंश और हर को परस्पर बदलने पर व्युत्क्रम ${recDisplay} प्राप्त होता है (यह ${kindHi} है)। इनका गुणनफल 1 होता है।`
    }),
    workedExample: localized(lang, {
      english: 'Worked example: The reciprocal of 3/7 is 7/3 (improper fraction). The reciprocal of 1/8 is 8/1 = 8 (whole number).',
      hinglish: 'Example: 3/7 ka reciprocal 7/3 hai, aur 1/8 ka reciprocal 8/1 = 8 hai.',
      hindi: 'उदाहरण: 3/7 का व्युत्क्रम 7/3 (विषम भिन्न) और 1/8 का व्युत्क्रम 8/1 = 8 (पूर्ण संख्या) है।'
    }),
    practice: {
      prompt: localized(lang, {
        english: 'Practice: What is the reciprocal of 5/8?',
        hinglish: 'Practice: 5/8 ka reciprocal kya hoga?',
        hindi: 'अभ्यास: 5/8 का व्युत्क्रम क्या होगा?'
      }),
      expectedType: 'fraction',
      expectedNum: 8,
      expectedDen: 5,
      hint: localized(lang, {
        english: 'Swap the numerator (5) and denominator (8).',
        hinglish: '5 aur 8 ki jagah badal do.',
        hindi: 'अंश (5) और हर (8) को पलट दें।'
      }),
      visualAfter: buildVisual('compare', { num: 5, den: 8 }, { num: 8, den: 5 }, '5/8 ↔ 8/5')
    },
    visual: buildVisual('compare', { num: imp.num, den: imp.den }, { num: recNum, den: recDen }, `${imp.num}/${imp.den} ↔ ${recDisplay}`)
  };
}

function solveCompareProducts(f1, f2, f3, f4, lang) {
  const a1 = toImproper(f1);
  const a2 = toImproper(f2);
  const b1 = toImproper(f3);
  const b2 = toImproper(f4);
  const left = { num: a1.num * a2.num, den: a1.den * a2.den };
  const right = { num: b1.num * b2.num, den: b1.den * b2.den };
  const lg = gcd(left.num, left.den);
  const rg = gcd(right.num, right.den);
  const ls = { num: left.num / lg, den: left.den / lg };
  const rs = { num: right.num / rg, den: right.den / rg };
  const commonDen = lcm(ls.den, rs.den);
  const lScaled = ls.num * (commonDen / ls.den);
  const rScaled = rs.num * (commonDen / rs.den);
  const leftExpr = `${f1.raw} of ${f2.raw}`;
  const rightExpr = `${f3.raw} of ${f4.raw}`;
  const winner = lScaled === rScaled
    ? localized(lang, { english: 'both are equal', hinglish: 'dono barabar hain', hindi: 'दोनों बराबर हैं' })
    : (lScaled > rScaled ? `${f1.raw} × ${f2.raw}` : `${f3.raw} × ${f4.raw}`);

  return {
    supported: true,
    topic: 'compare',
    language: lang,
    title: localized(lang, {
      english: `Comparing ${leftExpr} and ${rightExpr}`,
      hinglish: `${f1.raw} ka ${f2.raw} aur ${f3.raw} ka ${f4.raw} ki tulna`,
      hindi: `${f1.raw} का ${f2.raw} और ${f3.raw} का ${f4.raw} की तुलना`
    }),
    explanation: localized(lang, {
      english: `First multiply each pair: ${f1.raw} × ${f2.raw} = ${ls.num}/${ls.den} (= ${lScaled}/${commonDen}) and ${f3.raw} × ${f4.raw} = ${rs.num}/${rs.den} (= ${rScaled}/${commonDen}). So ${winner} is greater.`,
      hinglish: `Pehle dono ka multiply nikaalo: ${f1.raw} × ${f2.raw} = ${ls.num}/${ls.den} (${lScaled}/${commonDen}) aur ${f3.raw} × ${f4.raw} = ${rs.num}/${rs.den} (${rScaled}/${commonDen}). Isliye ${winner} bada hai.`,
      hindi: `पहले दोनों का गुणनफल निकालें: ${f1.raw} × ${f2.raw} = ${ls.num}/${ls.den} (${lScaled}/${commonDen}) और ${f3.raw} × ${f4.raw} = ${rs.num}/${rs.den} (${rScaled}/${commonDen})। इसलिए ${winner} बड़ा है।`
    }),
    workedExample: localized(lang, {
      english: 'Worked example: 1/2 of 6/7 = 3/7 and 2/3 of 3/7 = 2/7. Clearly 3/7 > 2/7.',
      hinglish: 'Example: 6/7 ka 1/2 = 3/7 aur 3/7 ka 2/3 = 2/7. Saaf hai 3/7 > 2/7.',
      hindi: 'उदाहरण: 6/7 का 1/2 = 3/7 और 3/7 का 2/3 = 2/7। स्पष्ट है 3/7 > 2/7।'
    }),
    practice: {
      prompt: localized(lang, {
        english: 'Practice: Which fraction is bigger, 2/3 or 3/5?',
        hinglish: 'Practice: 2/3 aur 3/5 mein se kaunsa fraction bada hai?',
        hindi: 'अभ्यास: 2/3 और 3/5 में से कौन सा भिन्न बड़ा है?'
      }),
      expectedType: 'fraction',
      expectedNum: 2,
      expectedDen: 3,
      hint: localized(lang, {
        english: 'Change both to denominator 15: 2/3 = 10/15 and 3/5 = 9/15.',
        hinglish: 'Dono ka denominator 15 banao: 2/3 = 10/15 aur 3/5 = 9/15.',
        hindi: 'दोनों का हर 15 बनाएं: 2/3 = 10/15 और 3/5 = 9/15।'
      }),
      visualAfter: buildVisual('compare', { num: 2, den: 3 }, { num: 3, den: 5 }, '2/3 > 3/5')
    },
    visual: buildVisual('compare', ls, rs, `${ls.num}/${ls.den} vs ${rs.num}/${rs.den}`)
  };
}

function solveMixedConversion(frac, lang) {
  if (frac.type === 'mixed') {
    const impNum = frac.whole * frac.den + frac.num;
    return {
      supported: true,
      topic: 'convert_mixed',
      language: lang,
      title: localized(lang, {
        english: `Converting ${frac.raw} to an improper fraction`,
        hinglish: `${frac.raw} ko improper fraction mein badalna`,
        hindi: `${frac.raw} को विषम भिन्न में बदलना`
      }),
      explanation: localized(lang, {
        english: `Multiply the whole number (${frac.whole}) by the denominator (${frac.den}): ${frac.whole} × ${frac.den} = ${frac.whole * frac.den}. Then add the numerator (${frac.num}): ${frac.whole * frac.den} + ${frac.num} = ${impNum}. Keep ${frac.den} at the bottom: ${impNum}/${frac.den}.`,
        hinglish: `Whole number (${frac.whole}) ko denominator (${frac.den}) se multiply karo: ${frac.whole} × ${frac.den} = ${frac.whole * frac.den}. Phir numerator (${frac.num}) jodo: ${frac.whole * frac.den} + ${frac.num} = ${impNum}. Neeche ${frac.den} hi rahega: ${impNum}/${frac.den}.`,
        hindi: `पूर्ण संख्या (${frac.whole}) को हर (${frac.den}) से गुणा करें: ${frac.whole} × ${frac.den} = ${frac.whole * frac.den}। फिर अंश (${frac.num}) जोड़ें: ${frac.whole * frac.den} + ${frac.num} = ${impNum}। हर ${frac.den} ही रहेगा: ${impNum}/${frac.den}।`
      }),
      workedExample: localized(lang, {
        english: 'Worked example: 1 3/4 → (1 × 4) + 3 = 7, so 1 3/4 = 7/4.',
        hinglish: 'Example: 1 3/4 → (1 × 4) + 3 = 7, isliye 1 3/4 = 7/4.',
        hindi: 'उदाहरण: 1 3/4 → (1 × 4) + 3 = 7, इसलिए 1 3/4 = 7/4।'
      }),
      practice: {
        prompt: localized(lang, {
          english: 'Practice: Convert 2 1/3 into an improper fraction.',
          hinglish: 'Practice: 2 1/3 ko improper fraction mein badlo.',
          hindi: 'अभ्यास: 2 1/3 को विषम भिन्न में बदलें।'
        }),
        expectedType: 'fraction',
        expectedNum: 7,
        expectedDen: 3,
        hint: localized(lang, {
          english: 'Compute (2 × 3) + 1 over 3.',
          hinglish: '(2 × 3) + 1 upar aur neeche 3 rakho.',
          hindi: 'ऊपर (2 × 3) + 1 और नीचे 3 रखें।'
        }),
        visualAfter: buildVisual('single', { num: 7, den: 3 }, null, '2 1/3 = 7/3')
      },
      visual: buildVisual('single', { num: impNum, den: frac.den }, null, `${frac.raw} = ${impNum}/${frac.den}`)
    };
  }

  const whole = Math.floor(frac.num / frac.den);
  const rem = frac.num % frac.den;
  return {
    supported: true,
    topic: 'convert_mixed',
    language: lang,
    title: localized(lang, {
      english: `Converting ${frac.raw} to a mixed fraction`,
      hinglish: `${frac.raw} ko mixed fraction mein badalna`,
      hindi: `${frac.raw} को मिश्र भिन्न में बदलना`
    }),
    explanation: localized(lang, {
      english: `Divide ${frac.num} by ${frac.den}. ${frac.den} goes into ${frac.num} a total of ${whole} whole time(s) with ${rem} left over. So ${frac.raw} = ${whole} ${rem}/${frac.den}.`,
      hinglish: `${frac.num} ko ${frac.den} se divide karo. ${frac.den}, ${frac.num} mein ${whole} baar poora jaata hai aur ${rem} bachta (remainder) hai. Isliye ${frac.raw} = ${whole} ${rem}/${frac.den}.`,
      hindi: `${frac.num} को ${frac.den} से भाग दें। ${frac.den}, ${frac.num} में ${whole} बार पूरा जाता है और ${rem} शेष बचता है। इसलिए ${frac.raw} = ${whole} ${rem}/${frac.den}।`
    }),
    workedExample: localized(lang, {
      english: 'Worked example: 5/2 → 5 ÷ 2 gives 2 with remainder 1, so 5/2 = 2 1/2.',
      hinglish: 'Example: 5/2 → 5 ÷ 2 karne par 2 poora aur 1 remainder aata hai, toh 5/2 = 2 1/2.',
      hindi: 'उदाहरण: 5/2 → 5 ÷ 2 करने पर भागफल 2 और शेषफल 1 आता है, तो 5/2 = 2 1/2।'
    }),
    practice: {
      prompt: localized(lang, {
        english: 'Practice: Convert 7/4 to an improper-to-mixed fraction (format: 1 3/4).',
        hinglish: 'Practice: 7/4 ko mixed fraction mein kya likhenge? (Jaise: 1 3/4)',
        hindi: 'अभ्यास: 7/4 को मिश्र भिन्न में क्या लिखेंगे? (जैसे: 1 3/4)'
      }),
      expectedType: 'mixed',
      expectedWhole: 1,
      expectedNum: 3,
      expectedDen: 4,
      hint: localized(lang, {
        english: 'Divide 7 by 4: whole = 1, remainder = 3, denominator = 4.',
        hinglish: '7 ko 4 se divide karo: whole = 1, remainder = 3, denominator = 4.',
        hindi: '7 को 4 से भाग दें: पूर्ण भाग = 1, शेष = 3, हर = 4।'
      }),
      visualAfter: buildVisual('single', { num: 7, den: 4 }, null, '7/4 = 1 3/4')
    },
    visual: buildVisual('single', { num: frac.num, den: frac.den }, null, `${frac.raw} = ${whole} ${rem}/${frac.den}`)
  };
}

function solveBasics(frac, lang) {
  const num = frac ? frac.num : 3;
  const den = frac ? frac.den : 4;
  return {
    supported: true,
    topic: 'basics',
    language: lang,
    title: localized(lang, {
      english: 'Understanding numerator and denominator',
      hinglish: 'Numerator aur denominator samajhna',
      hindi: 'अंश (Numerator) और हर (Denominator) समझना'
    }),
    explanation: localized(lang, {
      english: `A fraction shows equal parts of one whole. In ${num}/${den}, the bottom number (${den}) is the denominator (total equal parts), and the top number (${num}) is the numerator (parts taken).`,
      hinglish: `Fraction kisi poori cheez ke barabar hisson ko dikhata hai. ${num}/${den} mein neeche wala number (${den}) denominator hai (kul barabar hisse), aur upar wala number (${num}) numerator hai (chune hue hisse).`,
      hindi: `भिन्न किसी पूरी वस्तु के बराबर भागों को दिखाती है। ${num}/${den} में नीचे की संख्या (${den}) हर है (कुल बराबर भाग) और ऊपर की संख्या (${num}) अंश है (लिए गए भाग)।`
    }),
    workedExample: localized(lang, {
      english: 'Worked example: If a roti is cut into 4 equal pieces and you eat 1 piece, you ate 1/4.',
      hinglish: 'Example: Agar ek roti ke 4 barabar tukde hain aur aapne 1 khaya, toh aapne 1/4 roti khayi.',
      hindi: 'उदाहरण: यदि एक रोटी के 4 बराबर टुकड़े हैं और आपने 1 खाया, तो आपने 1/4 रोटी खाई।'
    }),
    practice: {
      prompt: localized(lang, {
        english: 'Practice: A bar has 5 equal parts and 2 parts are shaded. What fraction is shaded?',
        hinglish: 'Practice: Ek patti mein 5 barabar hisse hain aur 2 hisse shaded hain. Kitna fraction shaded hai?',
        hindi: 'अभ्यास: एक पट्टी में 5 बराबर भाग हैं और 2 भाग रंगे हैं। कितना भिन्न रंगा हुआ है?'
      }),
      expectedType: 'fraction',
      expectedNum: 2,
      expectedDen: 5,
      hint: localized(lang, {
        english: 'Shaded parts on top (2), total equal parts on the bottom (5).',
        hinglish: 'Shaded hisse upar (2), aur kul hisse neeche (5) likho.',
        hindi: 'रंगे भाग ऊपर (2) और कुल भाग नीचे (5) लिखें।'
      }),
      visualAfter: buildVisual('single', { num: 2, den: 5 }, null, '2/5')
    },
    visual: buildVisual('single', { num, den }, null, `${num}/${den}`)
  };
}

function solveMixedConcept(lang) {
  return {
    supported: true,
    topic: 'convert_mixed',
    language: lang,
    title: localized(lang, {
      english: 'Understanding mixed and improper fractions',
      hinglish: 'Mixed aur improper fraction samajhna',
      hindi: 'मिश्र (Mixed) और विषम (Improper) भिन्न समझना'
    }),
    explanation: localized(lang, {
      english: 'A mixed fraction has a whole number and a proper fraction together, like 2 1/3 (2 wholes + 1/3). You can rewrite it as an improper fraction (7/3), where the top number is bigger than the bottom number.',
      hinglish: 'Mixed fraction mein ek poora number (whole number) aur ek fraction saath hote hain, jaise 2 1/3 (2 poora + 1/3). Ise improper fraction (7/3) mein bhi likh sakte hain, jahan upar wala number neeche wale se bada hota hai.',
      hindi: 'मिश्र भिन्न में एक पूर्ण संख्या और एक भिन्न साथ होते हैं, जैसे 2 1/3 (2 पूरा + 1/3)। इसे विषम भिन्न (7/3) में भी लिख सकते हैं, जहाँ ऊपर की संख्या नीचे की संख्या से बड़ी होती है।'
    }),
    workedExample: localized(lang, {
      english: 'Worked example: 1 3/4 = (1 × 4 + 3)/4 = 7/4. Going back: 7 ÷ 4 gives 1 whole and remainder 3, so 7/4 = 1 3/4.',
      hinglish: 'Example: 1 3/4 = (1 × 4 + 3)/4 = 7/4. Wapas badalne ke liye 7 ÷ 4 karo: 1 poora aur 3 remainder, yani 7/4 = 1 3/4.',
      hindi: 'उदाहरण: 1 3/4 = (1 × 4 + 3)/4 = 7/4। वापस बदलने के लिए 7 ÷ 4 करें: 1 पूर्ण और 3 शेष, यानी 7/4 = 1 3/4।'
    }),
    practice: {
      prompt: localized(lang, {
        english: 'Practice: Convert the mixed fraction 2 1/3 into an improper fraction.',
        hinglish: 'Practice: Mixed fraction 2 1/3 ko improper fraction mein badlo.',
        hindi: 'अभ्यास: मिश्र भिन्न 2 1/3 को विषम भिन्न में बदलें।'
      }),
      expectedType: 'fraction',
      expectedNum: 7,
      expectedDen: 3,
      hint: localized(lang, {
        english: 'Multiply whole × bottom + top: (2 × 3) + 1 over 3.',
        hinglish: 'Whole × neeche + upar karo: (2 × 3) + 1, aur neeche 3 rakho.',
        hindi: 'पूर्ण × हर + अंश करें: (2 × 3) + 1, और नीचे 3 रखें।'
      }),
      visualAfter: buildVisual('single', { num: 7, den: 3 }, null, '2 1/3 = 7/3')
    },
    visual: buildVisual('single', { num: 7, den: 4 }, null, '1 3/4 = 7/4')
  };
}

function solveSimplifyConcept(lang) {
  return {
    supported: true,
    topic: 'simplify',
    language: lang,
    title: localized(lang, {
      english: 'How to simplify a fraction',
      hinglish: 'Fraction ko simplify kaise karte hain',
      hindi: 'भिन्न को सरल (Simplify) कैसे करते हैं'
    }),
    explanation: localized(lang, {
      english: 'To simplify a fraction, divide both the top number (numerator) and bottom number (denominator) by the same common factor until no number larger than 1 divides both.',
      hinglish: 'Fraction simplify karne ke liye upar (numerator) aur neeche (denominator) dono ko ek hi common number se divide karte hain, jab tak dono aage aur na katein.',
      hindi: 'भिन्न को सरल करने के लिए अंश और हर दोनों को एक ही साझा संख्या से भाग देते हैं, जब तक वे आगे और न कटें।'
    }),
    workedExample: localized(lang, {
      english: 'Worked example: For 6/8, both 6 and 8 divide by 2 → 6 ÷ 2 = 3 and 8 ÷ 2 = 4, so 6/8 = 3/4.',
      hinglish: 'Example: 6/8 mein 6 aur 8 dono 2 se divide hote hain → 6 ÷ 2 = 3 aur 8 ÷ 2 = 4, toh 6/8 = 3/4.',
      hindi: 'उदाहरण: 6/8 में 6 और 8 दोनों 2 से भाग होते हैं → 6 ÷ 2 = 3 और 8 ÷ 2 = 4, इसलिए 6/8 = 3/4।'
    }),
    practice: {
      prompt: localized(lang, {
        english: 'Practice: What does 4/6 become in simplest form?',
        hinglish: 'Practice: 4/6 ko simplify karne par kya banega?',
        hindi: 'अभ्यास: 4/6 को सरल करने पर क्या बनेगा?'
      }),
      expectedType: 'fraction',
      expectedNum: 2,
      expectedDen: 3,
      unsimplifiedNum: 4,
      unsimplifiedDen: 6,
      hint: localized(lang, {
        english: 'Divide both 4 and 6 by 2.',
        hinglish: '4 aur 6 dono ko 2 se divide karo.',
        hindi: '4 और 6 दोनों को 2 से भाग दें।'
      }),
      visualAfter: buildVisual('compare', { num: 4, den: 6 }, { num: 2, den: 3 }, '4/6 = 2/3')
    },
    visual: buildVisual('compare', { num: 6, den: 8 }, { num: 3, den: 4 }, '6/8 = 3/4')
  };
}

function solveEquivalentConcept(lang) {
  return {
    supported: true,
    topic: 'compare',
    language: lang,
    title: localized(lang, {
      english: 'Comparing and equivalent fractions',
      hinglish: 'Equivalent aur comparison fractions samajhna',
      hindi: 'समतुल्य (Equivalent) और तुलना भिन्न समझना'
    }),
    explanation: localized(lang, {
      english: 'Equivalent fractions look different but show the same amount—like 1/2 and 2/4. To compare two fractions with different bottoms, first make their denominators equal.',
      hinglish: 'Equivalent fractions dikhne mein alag hote hain par value barabar hoti hai—jaise 1/2 aur 2/4. Do fractions compare karne ke liye pehle unke denominators barabar banate hain.',
      hindi: 'समतुल्य भिन्न दिखने में अलग होते हैं पर मान बराबर होता है—जैसे 1/2 और 2/4। दो भिन्नों की तुलना करने के लिए पहले उनके हर बराबर बनाते हैं।'
    }),
    workedExample: localized(lang, {
      english: 'Worked example: 1/2 = 2/4 = 3/6 because multiplying top and bottom by the same number keeps the value equal.',
      hinglish: 'Example: 1/2 = 2/4 = 3/6 kyunki upar aur neeche ek hi number se multiply karne par value barabar rehti hai.',
      hindi: 'उदाहरण: 1/2 = 2/4 = 3/6 क्योंकि ऊपर और नीचे एक ही संख्या से गुणा करने पर मान समान रहता है।'
    }),
    practice: {
      prompt: localized(lang, {
        english: 'Practice: Which is bigger, 2/3 or 3/5?',
        hinglish: 'Practice: 2/3 aur 3/5 mein se kaunsa bada hai?',
        hindi: 'अभ्यास: 2/3 और 3/5 में से कौन बड़ा है?'
      }),
      expectedType: 'fraction',
      expectedNum: 2,
      expectedDen: 3,
      hint: localized(lang, {
        english: 'Use common denominator 15: 2/3 = 10/15 and 3/5 = 9/15.',
        hinglish: 'Denominator 15 banao: 2/3 = 10/15 aur 3/5 = 9/15.',
        hindi: 'हर 15 बनाएं: 2/3 = 10/15 और 3/5 = 9/15।'
      }),
      visualAfter: buildVisual('compare', { num: 2, den: 3 }, { num: 3, den: 5 }, '2/3 > 3/5')
    },
    visual: buildVisual('compare', { num: 1, den: 2 }, { num: 2, den: 4 }, '1/2 = 2/4')
  };
}

function solveAddSubConcept(isSub, lang) {
  const opWord = isSub ? '-' : '+';
  return {
    supported: true,
    topic: 'add_sub',
    language: lang,
    title: localized(lang, {
      english: isSub ? 'How to subtract fractions' : 'How to add fractions',
      hinglish: isSub ? 'Fractions kaise ghatate hain' : 'Fractions kaise jodte hain',
      hindi: isSub ? 'भिन्न कैसे घटाते हैं' : 'भिन्न कैसे जोड़ते हैं'
    }),
    explanation: localized(lang, {
      english: isSub
        ? 'To subtract fractions, first make the bottom numbers (denominators) equal using a common multiple. Keep that common denominator at the bottom and subtract the top numbers.'
        : 'To add fractions, first make the bottom numbers (denominators) equal using a common multiple. Keep that common denominator at the bottom and add the top numbers.',
      hinglish: isSub
        ? 'Fractions ghatane ke liye pehle neeche wale numbers (denominators) ko LCM se barabar banao. Phir neeche wahi denominator rakho aur upar wale numbers ghata do.'
        : 'Fractions jodne ke liye pehle neeche wale numbers (denominators) ko LCM se barabar banao. Phir neeche wahi denominator rakho aur upar wale numbers jod do.',
      hindi: isSub
        ? 'भिन्नों को घटाने के लिए पहले नीचे की संख्याओं (हर) को समान बनाएं। फिर हर वही रखें और ऊपर की संख्याओं (अंश) को घटा दें।'
        : 'भिन्नों को जोड़ने के लिए पहले नीचे की संख्याओं (हर) को समान बनाएं। फिर हर वही रखें और ऊपर की संख्याओं (अंश) को जोड़ दें।'
    }),
    workedExample: localized(lang, {
      english: isSub
        ? 'Worked example: 3/4 - 1/2 → 1/2 = 2/4, so 3/4 - 2/4 = 1/4.'
        : 'Worked example: 1/3 + 1/6 → 1/3 = 2/6, so 2/6 + 1/6 = 3/6 = 1/2.',
      hinglish: isSub
        ? 'Example: 3/4 - 1/2 → 1/2 = 2/4 hota hai, toh 3/4 - 2/4 = 1/4.'
        : 'Example: 1/3 + 1/6 → 1/3 = 2/6 hota hai, toh 2/6 + 1/6 = 3/6 = 1/2.',
      hindi: isSub
        ? 'उदाहरण: 3/4 - 1/2 → 1/2 = 2/4 होता है, इसलिए 3/4 - 2/4 = 1/4।'
        : 'उदाहरण: 1/3 + 1/6 → 1/3 = 2/6 होता है, इसलिए 2/6 + 1/6 = 3/6 = 1/2।'
    }),
    practice: {
      prompt: localized(lang, {
        english: `Practice: What is ${isSub ? '3/4 - 1/4' : '1/4 + 1/4'}? (Give your answer in simplest form.)`,
        hinglish: `Practice: ${isSub ? '3/4 - 1/4' : '1/4 + 1/4'} kitna hoga? (Simplest form mein batao.)`,
        hindi: `अभ्यास: ${isSub ? '3/4 - 1/4' : '1/4 + 1/4'} कितना होगा? (सरलतम रूप में बताएं।)`
      }),
      expectedType: 'fraction',
      expectedNum: 1,
      expectedDen: 2,
      unsimplifiedNum: 2,
      unsimplifiedDen: 4,
      hint: localized(lang, {
        english: `${isSub ? '3 - 1' : '1 + 1'} = 2, over 4 gives 2/4 = 1/2.`,
        hinglish: `${isSub ? '3 - 1' : '1 + 1'} = 2, yani 2/4, simplify karke 1/2.`,
        hindi: `${isSub ? '3 - 1' : '1 + 1'} = 2, यानी 2/4 = 1/2।`
      }),
      visualAfter: buildVisual('compare', { num: 2, den: 4 }, { num: 1, den: 2 }, '2/4 = 1/2')
    },
    visual: isSub
      ? buildVisual('compare', { num: 3, den: 4 }, { num: 1, den: 2 }, `3/4 ${opWord} 1/2`)
      : buildVisual('compare', { num: 1, den: 3 }, { num: 1, den: 6 }, `1/3 ${opWord} 1/6`)
  };
}

function solveProperNotMixed(frac, lang) {
  return {
    supported: true,
    topic: 'convert_mixed',
    language: lang,
    title: localized(lang, {
      english: `${frac.raw} is already a proper fraction`,
      hinglish: `${frac.raw} pehle se proper fraction hai`,
      hindi: `${frac.raw} पहले से एक उचित भिन्न (Proper Fraction) है`
    }),
    explanation: localized(lang, {
      english: `${frac.raw} is less than 1 whole because the top number (${frac.num}) is not bigger than the bottom number (${frac.den}). Only improper fractions larger than 1 (like 7/4) can be converted into a mixed fraction.`,
      hinglish: `${frac.raw}, 1 whole se chhota ya barabar hai kyunki upar wala number (${frac.num}) neeche wale (${frac.den}) se bada nahi hai. Sirf 1 se bade improper fractions (jaise 7/4) ko mixed fraction mein badal sakte hain.`,
      hindi: `${frac.raw}, 1 पूर्ण से बड़ा नहीं है क्योंकि अंश (${frac.num}) हर (${frac.den}) से बड़ा नहीं है। केवल 1 से बड़ी विषम भिन्नों (जैसे 7/4) को मिश्र भिन्न में बदला जा सकता है।`
    }),
    workedExample: localized(lang, {
      english: 'Worked example: 7/4 is improper (7 > 4), so 7/4 = 1 3/4. Meanwhile 3/4 stays 3/4.',
      hinglish: 'Example: 7/4 improper hai (7 > 4), toh 7/4 = 1 3/4 banta hai. Par 3/4 ko mixed nahi likhte.',
      hindi: 'उदाहरण: 7/4 विषम है (7 > 4), इसलिए 7/4 = 1 3/4 होता है। लेकिन 3/4 उचित भिन्न ही रहती है।'
    }),
    practice: {
      prompt: localized(lang, {
        english: 'Practice: Convert the improper fraction 7/4 to a mixed fraction (format: 1 3/4).',
        hinglish: 'Practice: Improper fraction 7/4 ko mixed fraction mein badlo (jaise: 1 3/4).',
        hindi: 'अभ्यास: विषम भिन्न 7/4 को मिश्र भिन्न में बदलें (जैसे: 1 3/4)।'
      }),
      expectedType: 'mixed',
      expectedWhole: 1,
      expectedNum: 3,
      expectedDen: 4,
      hint: localized(lang, {
        english: 'Divide 7 by 4: whole = 1, remainder = 3, denominator = 4.',
        hinglish: '7 ko 4 se divide karo: whole = 1, remainder = 3, denominator = 4.',
        hindi: '7 को 4 से भाग दें: पूर्ण भाग = 1, शेष = 3, हर = 4।'
      }),
      visualAfter: buildVisual('single', { num: 7, den: 4 }, null, '7/4 = 1 3/4')
    },
    visual: buildVisual('single', { num: frac.num, den: frac.den }, null, frac.raw)
  };
}

function outOfScopeResponse(lang) {
  return {
    supported: false,
    topic: 'out_of_scope',
    language: lang,
    title: localized(lang, {
      english: 'I can only help with Classes 6–8 fractions right now',
      hinglish: 'Abhi main sirf Class 6–8 ke fractions mein madad kar sakta hoon',
      hindi: 'अभी मैं केवल कक्षा 6–8 के भिन्न (Fractions) में मदद कर सकता हूँ'
    }),
    explanation: localized(lang, {
      english: 'This prototype focuses on Classes 6–8 fractions (not decimals, percentages, or algebra). Try simplifying, comparing, adding, subtracting, multiplying, dividing, reciprocals, or converting mixed fractions.',
      hinglish: 'Yeh prototype abhi sirf Class 6–8 ke fractions ke liye hai (decimals ya algebra nahi). Aap simplify, compare, add, subtract, multiply, divide, reciprocal, ya mixed fraction ke baare mein pooch sakte hain.',
      hindi: 'यह प्रोटोटाइप केवल कक्षा 6–8 के भिन्नों (Fractions) के लिए है (दशमलव या बीजगणित नहीं)। आप सरल करने, तुलना, जोड़, घटाव, गुणा, भाग, व्युत्क्रम या मिश्रित भिन्न के बारे में पूछ सकते हैं।'
    }),
    suggestions: [
      'What is 1/4 of 20?',
      'What is 1/3 of 3/4?',
      'What is 1/2 + 1/4?'
    ]
  };
}

function ambiguousFractionResponse(normalized, lang) {
  const heard = String(normalized || '').replace(/\s+/g, ' ').trim();
  const hasRegexArtifact = /\(\?:|\\[dDsSwW][+*?]?|(?:[\w-]+\|){2,}/.test(heard);
  const safeHeard = !hasRegexArtifact && heard.length <= 180 ? heard : null;
  return {
    supported: false,
    topic: 'ambiguous',
    language: lang,
    title: localized(lang, {
      english: 'That fraction phrase looked unclear',
      hinglish: 'Yeh fraction sawaal thoda unclear laga',
      hindi: 'यह भिन्न प्रश्न थोड़ा अस्पष्ट लगा'
    }),
    explanation: localized(lang, {
      english: safeHeard
        ? `I heard "${safeHeard}", but the numbers are hard to separate. I do not want to guess. Please edit your question or choose a clear example below.`
        : 'I could not read the recognized words clearly enough to check the fractions. Please edit your question or choose a clear example below.',
      hinglish: safeHeard
        ? `Mujhe "${safeHeard}" sunai diya, par numbers ko alag samajhna mushkil hai. Main guess nahi karunga. Sawaal edit karein ya neeche ek example chunein.`
        : 'Mujhe bole gaye words theek se samajh nahi aaye. Sawaal edit karein ya neeche ek example chunein.',
      hindi: safeHeard
        ? `मुझे "${safeHeard}" सुनाई दिया, लेकिन संख्याओं को अलग करना मुश्किल है। मैं अनुमान नहीं लगाऊँगा। कृपया सवाल सुधारें या नीचे से एक उदाहरण चुनें।`
        : 'पहचाने गए शब्द स्पष्ट नहीं हैं। कृपया सवाल सुधारें या नीचे से एक उदाहरण चुनें।'
    }),
    suggestions: [
      'What is 1/4 of 20?',
      'What is 1/3 of 3/4?',
      'Simplify 6/8'
    ]
  };
}

/**
 * Generates a structured fraction lesson and practice question from a confirmed transcript.
 */
export function buildFractionLesson(transcript, preferredLang = null) {
  const validLang = preferredLang === 'english' || preferredLang === 'hinglish' || preferredLang === 'hindi'
    ? preferredLang
    : null;
  const rawText = String(transcript || '');
  const lang = validLang || detectLanguageMix(rawText.slice(0, MAX_TRANSCRIPT_CHARS));
  const lesson = resolveFractionLesson(transcript, rawText, lang);
  return {
    ...lesson,
    curriculumRef: retrieveCurriculumReference(lesson.topic, rawText, lesson.language || lang)
  };
}

function resolveFractionLesson(transcript, rawText, lang) {
  if (rawText.trim().length > MAX_TRANSCRIPT_CHARS) {
    return ambiguousFractionResponse('', lang);
  }
  const { normalized, items } = extractFractions(rawText);
  const lower = normalized.toLowerCase();

  if (items.length > MAX_OPERANDS) {
    return ambiguousFractionResponse(rawText, lang);
  }

  if (items.some((item) => item.den === 0)) {
    return solveZeroDenominator(lang);
  }

  const hasUnsupportedTopic = /(\bdecimal\b|\bpercent|\bpercentage\b|\bpratishat\b|\bnumber line\b|\bratio\b|\balgebra\b|दशमलव|प्रतिशत)/i.test(lower)
    || (/\d+\.\d+/.test(normalized) && items.length === 0);
  if (hasUnsupportedTopic) {
    return outOfScopeResponse(lang);
  }

  if (hasChainedOrAmbiguousMath(normalized) || (items.length === 0 && hasUnparsedNumberRun(normalized))) {
    return ambiguousFractionResponse(transcript, lang);
  }

  const wholes = extractStandaloneWholes(normalized, items);
  const wantsReciprocal = /(reciprocal|vyutkram|pratilom|व्युत्क्रम|प्रतिलोम)/i.test(lower);
  const wantsDivide = /(÷|\bdivide\b|\bdivided\b|\bdivision\b|\bbhag\b|भाग)/i.test(lower);
  const wantsMultiply = /(\*|×|\bmultiply\b|\bmultiplication\b|\bproduct\b|\btimes\b|\bguna\b|\barea\b|गुणा|गुणनफल|क्षेत्रफल)/i.test(lower)
    || /\d\s*x\s*\d/i.test(lower)
    || (!wantsDivide && /\d\s+into\s+\d/i.test(lower));
  const wantsFractionOf = /\b(?:of|ka|ki|ke)\b|(?:^|[\s\d])(?:का|की|के)(?=$|[\s\d])/i.test(lower);
  const wantsMixedExplicit = /(\bmix\b|mixed|improper|मिश्र|विषम)/i.test(lower);
  const wantsMixed = wantsMixedExplicit || /(\bsahi\b|सही)/i.test(lower);
  const wantsSubtractionCue = /(-|\bsubtract\b|\bghata|\bleft\b|\bremaining\b|\bbach(?:a|i|e)\b|घटा|बचा|बची|बचे|शेष)/i.test(lower);
  const wantsAddSub = /(\+|\badd\b|\bsum\b|\bjod|\bjood|जोड़)/i.test(lower) || wantsSubtractionCue;
  const wantsCompare = /(compare|equal|equivalent|same|bigger|larger|greater|smaller|less|barabar|bada|chhota|chota|tulna|बराबर|बड़ा|छोटा|अथवा)/i.test(lower);
  const wantsSimplify = /(simplify|simple|lowest|reduce|shortest|saral|kaat|kat|सरल|न्यूनतम)/i.test(lower);
  const hasFractionTerm = /(fraction|fractions|numerator|denominator|bhinn|ansh|har|भिन्न|अंश|हर)/i.test(lower);
  const hasBasicsCue = /(numerator|denominator|ansh|har|अंश|हर|what is|meaning|define|explain|basics|kya hota|kya hai|ke baare|samjha|bata|क्या होता|क्या है|समझा)/i.test(lower);
  const wantsBasics = hasFractionTerm && hasBasicsCue;

  if (wantsReciprocal) {
    if (items.length === 1 && wholes.length === 0) return solveReciprocal(items[0], lang);
    if (items.length === 0 && wholes.length === 1) return solveReciprocal({ type: 'whole', num: wholes[0].value, den: 1, raw: String(wholes[0].value) }, lang);
    if (items.length === 0 && wholes.length === 0) return solveReciprocal({ type: 'simple', num: 3, den: 7, raw: '3/7' }, lang);
    return ambiguousFractionResponse(transcript, lang);
  }

  if (wantsDivide) {
    if (items.length === 2 && wholes.length === 0) {
      return solveDivide(items[0], items[1], lang);
    }
    if (items.length === 1 && wholes.length === 1) {
      const w = wholes[0];
      const wholeItem = { type: 'whole', num: w.value, den: 1, raw: String(w.value) };
      return w.index < items[0].index
        ? solveDivide(wholeItem, items[0], lang)
        : solveDivide(items[0], wholeItem, lang);
    }
    if (items.length === 0 && wholes.length === 0) {
      return solveDivideConcept(lang);
    }
    return ambiguousFractionResponse(transcript, lang);
  }

  if (items.length === 4 && wholes.length === 0 && wantsCompare && wantsFractionOf) {
    return solveCompareProducts(items[0], items[1], items[2], items[3], lang);
  }

  if (items.length >= 2 && wantsAddSub) {
    if (wholes.length > 0) {
      return ambiguousFractionResponse(transcript, lang);
    }
    const isSub = wantsSubtractionCue;
    if (isSub && items.length === 2 && /\bsubtract\b[\s\S]*\bfrom\b/i.test(transcript)) {
      return solveAddSub(items[1], items[0], '-', lang);
    }
    return solveAddSubMany(items, isSub ? '-' : '+', lang, normalized);
  }

  if (items.length === 1 && wantsAddSub) {
    if (wholes.length === 1) {
      const isSub = wantsSubtractionCue;
      const w = wholes[0];
      const wholeItem = { type: 'whole', num: w.value, den: 1, raw: String(w.value) };
      if (isSub && /\bsubtract\b[\s\S]*\bfrom\b/i.test(transcript)) {
        return w.index > items[0].index
          ? solveAddSub(wholeItem, items[0], '-', lang)
          : solveAddSub(items[0], wholeItem, '-', lang);
      }
      return w.index < items[0].index
        ? solveAddSub(wholeItem, items[0], isSub ? '-' : '+', lang)
        : solveAddSub(items[0], wholeItem, isSub ? '-' : '+', lang);
    }
    return ambiguousFractionResponse(transcript, lang);
  }

  if (wantsCompare && !wantsMultiply && items.length > 0) {
    if (items.length === 2 && wholes.length === 0) {
      return solveCompare(items[0], items[1], lang);
    }
    return ambiguousFractionResponse(transcript, lang);
  }

  const wantsUnitRateMultiply = wholes.length === 1 && items.length === 1
    && /(total|altogether|distance|cover|reads?|lit(?:re|er)s?|hours?|kul|kitni|kitne|कुल|कितनी|कितने|दूरी|लीटर|घंट[ाे])/i.test(lower);
  const shouldMultiply = wantsMultiply
    || wantsUnitRateMultiply
    || (wantsFractionOf && !wantsAddSub && !wantsCompare && !wantsMixedExplicit && !wantsSimplify && !wantsBasics);

  if (shouldMultiply) {
    if (items.length === 2 && wholes.length === 0) {
      return solveMultiply(items[0], items[1], lang);
    }
    if (items.length === 1) {
      const quantity = wholes.length <= 1 ? extractWholeQuantity(lower, items) : null;
      if (quantity !== null) {
        return solveMultiply(items[0], null, lang, quantity);
      }
    }
    if (items.length > 2 || (items.length >= 1 && wholes.length > 1) || (items.length === 2 && wholes.length > 0)) {
      return ambiguousFractionResponse(transcript, lang);
    }
  }

  if (wantsMultiply && items.length === 0 && wholes.length === 0) {
    return solveMultiplyConcept(lang);
  }

  if (items.length >= 1 && wantsMixed) {
    if (items.length > 1) {
      return ambiguousFractionResponse(transcript, lang);
    }
    if (items[0].type === 'mixed' || items[0].num > items[0].den) {
      return solveMixedConversion(items[0], lang);
    }
    return solveProperNotMixed(items[0], lang);
  }

  if (items.length >= 1 && (wantsSimplify || (!wantsBasics && items[0].type === 'simple'))) {
    if (items.length > 1) {
      return ambiguousFractionResponse(transcript, lang);
    }
    return solveSimplify(items[0], lang);
  }

  if (wantsMixed) {
    return solveMixedConcept(lang);
  }

  if (wantsSimplify) {
    return solveSimplifyConcept(lang);
  }

  if (wantsAddSub) {
    const isSub = /(-|\bsubtract\b|\bghata|घटा)/i.test(lower);
    return solveAddSubConcept(isSub, lang);
  }

  if (wantsCompare) {
    return solveEquivalentConcept(lang);
  }

  if (wantsBasics && items.length <= 1) {
    return solveBasics(items[0] || null, lang);
  }

  return outOfScopeResponse(lang);
}

/**
 * Parses a student's spoken or typed practice answer and checks it against the practice target.
 */
export function evaluatePracticeAnswer(rawAnswer, practice, lang = 'english') {
  const cleaned = normalizeSpokenMath(rawAnswer).trim();
  const bareCleaned = cleaned.replace(/[.,?!\u0964]+$/g, '').trim();
  const echoTokens = bareCleaned.split(/\s+/).filter(Boolean);
  const collapsedWhole = echoTokens.length >= 2
    && echoTokens.every((tok) => tok.toLowerCase() === echoTokens[0].toLowerCase())
    ? echoTokens[0]
    : bareCleaned;
  const { items } = extractFractions(cleaned);

  if (practice.expectedType === 'number') {
    if (items.length > 0 && items[0].den !== 1) {
      return {
        parsed: true,
        correct: false,
        feedback: localized(lang, {
          english: `You answered ${items[0].raw}, which is a fraction. Please enter a single whole number. Hint: ${practice.hint}`,
          hinglish: `Aapne fraction ${items[0].raw} likha hai, par yahan ek whole number chahiye. Hint: ${practice.hint}`,
          hindi: `आपने भिन्न ${items[0].raw} दिया है, लेकिन यहाँ एक पूर्ण संख्या चाहिए। संकेत: ${practice.hint}`
        })
      };
    }
    const wholeMatch = collapsedWhole.match(/^\d+$/);
    const wordVal = wholeMatch ? Number.parseInt(wholeMatch[0], 10) : parseNumberToken(collapsedWhole);
    const anyMatch = wordVal !== null ? null : collapsedWhole.match(/\d+/);
    const val = wordVal !== null ? wordVal : (anyMatch ? Number.parseInt(anyMatch[0], 10) : null);
    if (val === null) {
      return {
        parsed: false,
        correct: false,
        feedback: localized(lang, {
          english: 'I did not catch a number. Try saying or typing a single number like 5.',
          hinglish: 'Mujhe number samajh nahi aaya. Ek number boliye ya type kijiye, jaise 5.',
          hindi: 'संख्या स्पष्ट नहीं मिली। कृपया एक संख्या बोलें या लिखें, जैसे 5।'
        })
      };
    }
    const correct = val === practice.expectedNumber;
    return {
      parsed: true,
      correct,
      feedback: correct
        ? localized(lang, {
          english: `Correct. The answer is ${practice.expectedNumber}.`,
          hinglish: `Bilkul sahi. Jawab ${practice.expectedNumber} hai.`,
          hindi: `बिल्कुल सही। उत्तर ${practice.expectedNumber} है।`
        })
        : localized(lang, {
          english: `Not quite — you answered ${val}. Hint: ${practice.hint}`,
          hinglish: `Thoda sa chook gaye — aapne ${val} kaha. Hint: ${practice.hint}`,
          hindi: `थोड़ा चूक गए — आपने ${val} कहा। संकेत: ${practice.hint}`
        })
    };
  }

  if (items.length === 0) {
    if (practice.expectedType === 'fraction' && practice.expectedDen === 1) {
      const wholeMatch = collapsedWhole.match(/^\d+$/);
      const wholeVal = wholeMatch ? Number.parseInt(wholeMatch[0], 10) : parseNumberToken(collapsedWhole);
      if (wholeVal !== null) {
        const correct = wholeVal === practice.expectedNum;
        return {
          parsed: true,
          correct,
          feedback: correct
            ? localized(lang, {
                english: `Great job. ${practice.expectedNum} (or ${practice.expectedNum}/1) is completely right.`,
                hinglish: `Bahut badhiya. ${practice.expectedNum} (ya ${practice.expectedNum}/1) bilkul sahi hai.`,
                hindi: `बहुत बढ़िया। ${practice.expectedNum} (या ${practice.expectedNum}/1) बिल्कुल सही है।`
              })
            : localized(lang, {
                english: `You answered ${wholeVal}, which is not quite right. Hint: ${practice.hint}`,
                hinglish: `Aapne ${wholeVal} kaha, yeh thoda galat hai. Hint: ${practice.hint}`,
                hindi: `आपने ${wholeVal} कहा, यह सही नहीं है। संकेत: ${practice.hint}`
              })
        };
      }
    }
    return {
      parsed: false,
      correct: false,
      feedback: localized(lang, {
        english: 'I could not find a fraction in your answer. Try typing or saying it like 3/4 or "3 by 4".',
        hinglish: 'Aapke jawab mein fraction samajh nahi aaya. Jaise 3/4 ya "3 by 4" boliye ya likhiye.',
        hindi: 'आपके उत्तर में भिन्न स्पष्ट नहीं हुआ। जैसे 3/4 या "3 बटा 4" बोलें या लिखें।'
      })
    };
  }

  const ans = items[0];
  if (ans.den === 0) {
    return {
      parsed: true,
      correct: false,
      feedback: localized(lang, {
        english: 'A fraction cannot have 0 at the bottom. Try again.',
        hinglish: 'Fraction mein neeche 0 nahi ho sakta. Ek baar phir try karo.',
        hindi: 'भिन्न में नीचे 0 नहीं हो सकता। फिर से प्रयास करें।'
      })
    };
  }

  if (practice.expectedType === 'mixed') {
    const expectedImp = practice.expectedWhole * practice.expectedDen + practice.expectedNum;
    const ansImp = ans.type === 'mixed' ? ans.whole * ans.den + ans.num : ans.num;
    const exactMixed = ans.type === 'mixed' && ans.whole === practice.expectedWhole && ans.num === practice.expectedNum && ans.den === practice.expectedDen;
    const equivImproper = ans.type === 'simple' && ansImp * practice.expectedDen === expectedImp * ans.den;

    if (exactMixed) {
      return {
        parsed: true,
        correct: true,
        feedback: localized(lang, {
          english: `Well done. ${practice.expectedWhole} ${practice.expectedNum}/${practice.expectedDen} is right.`,
          hinglish: `Shabash. ${practice.expectedWhole} ${practice.expectedNum}/${practice.expectedDen} bilkul sahi jawab hai.`,
          hindi: `शाबाश। ${practice.expectedWhole} ${practice.expectedNum}/${practice.expectedDen} बिल्कुल सही उत्तर है।`
        })
      };
    }

    if (equivImproper) {
      return {
        parsed: true,
        correct: false,
        feedback: localized(lang, {
          english: `${ans.raw} is the same value, but write it as a mixed fraction (whole number + fraction). Hint: ${practice.hint}`,
          hinglish: `${ans.raw} value sahi hai, par ise mixed fraction mein likhna hai. Hint: ${practice.hint}`,
          hindi: `${ans.raw} का मान सही है, लेकिन इसे मिश्र भिन्न में लिखें। संकेत: ${practice.hint}`
        })
      };
    }

    return {
      parsed: true,
      correct: false,
      feedback: localized(lang, {
        english: `You answered ${ans.raw}. Try again — ${practice.hint}`,
        hinglish: `Aapne ${ans.raw} kaha. Phir se try karo — ${practice.hint}`,
        hindi: `आपने ${ans.raw} कहा। फिर प्रयास करें — ${practice.hint}`
      })
    };
  }

  // expectedType === 'fraction'
  const imp = toImproper(ans);
  const exact = imp.num === practice.expectedNum && imp.den === practice.expectedDen;
  const equivalent = imp.num * practice.expectedDen === practice.expectedNum * imp.den;

  if (exact) {
    return {
      parsed: true,
      correct: true,
      feedback: localized(lang, {
        english: `Great job. ${formatFraction(practice.expectedNum, practice.expectedDen)} is completely right.`,
        hinglish: `Bahut badhiya. ${formatFraction(practice.expectedNum, practice.expectedDen)} bilkul sahi hai.`,
        hindi: `बहुत बढ़िया। ${formatFraction(practice.expectedNum, practice.expectedDen)} बिल्कुल सही है।`
      })
    };
  }

  if (equivalent) {
    return {
      parsed: true,
      correct: false,
      feedback: localized(lang, {
        english: `${ans.raw} is equal to the answer, so you are very close. Simplify it one step more to reach ${practice.expectedNum}/${practice.expectedDen}.`,
        hinglish: `${ans.raw} value mein barabar hai, aap bahut kareeb hain. Ise aur simplify karke ${practice.expectedNum}/${practice.expectedDen} banao.`,
        hindi: `${ans.raw} मान में बराबर है, आप बहुत करीब हैं। इसे और सरल करके ${practice.expectedNum}/${practice.expectedDen} बनाएं।`
      })
    };
  }

  return {
    parsed: true,
    correct: false,
    feedback: localized(lang, {
      english: `You answered ${ans.raw}, which is not quite right. Hint: ${practice.hint}`,
      hinglish: `Aapne ${ans.raw} kaha, yeh thoda galat hai. Hint: ${practice.hint}`,
      hindi: `आपने ${ans.raw} कहा, यह सही नहीं है। संकेत: ${practice.hint}`
    })
  };
}

