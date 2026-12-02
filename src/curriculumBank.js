/**
 * Grounded Classes 6–8 NCERT Fractions reference bank & retriever.
 * Answers stay strictly tied to retrieved rules; out-of-corpus queries return grounded=false.
 */

export const CURRICULUM_DOCS = [
  {
    id: 'ncert-c6-7.1',
    topic: 'basics',
    source: 'NCERT Class 6 · Ch. 7 Fractions',
    section: '7.1–7.2 A Fraction',
    keywords: ['fraction', 'numerator', 'denominator', 'parts', 'whole', 'ansh', 'har', 'zero', 'bhinn'],
    ruleSummary: {
      english: 'A fraction represents part(s) of a whole divided into equal parts; denominator (bottom) must be at least 1.',
      hinglish: 'Fraction kisi poori cheez ke barabar hisson ka bhag dikhata hai; neeche wala denominator kam se kam 1 hona chahiye.',
      hindi: 'भिन्न किसी पूर्ण के बराबर भागों को दर्शाती है; हर (denominator) शून्य नहीं हो सकता।'
    }
  },
  {
    id: 'ncert-c6-7.4',
    topic: 'convert_mixed',
    source: 'NCERT Class 6 · Ch. 7 Fractions',
    section: '7.4 Proper, Improper & Mixed Fractions',
    keywords: ['mixed', 'improper', 'proper', 'convert', 'remainder', 'sahi', 'मिश्र', 'विषम'],
    ruleSummary: {
      english: 'Divide numerator by denominator: quotient becomes the whole number and remainder stays over the denominator.',
      hinglish: 'Numerator ko denominator se divide karein: quotient whole number banta hai aur remainder upar rehta hai.',
      hindi: 'अंश को हर से भाग देने पर भागफल पूर्ण संख्या और शेषफल नया अंश बनता है।'
    }
  },
  {
    id: 'ncert-c6-7.7',
    topic: 'simplify',
    source: 'NCERT Class 6 · Ch. 7 Fractions',
    section: '7.7 Simplest Form of a Fraction',
    keywords: ['simplify', 'simplest', 'lowest', 'reduce', 'hcf', 'gcd', 'saral', 'सरल'],
    ruleSummary: {
      english: 'Divide both numerator and denominator by their HCF (highest common factor) until only 1 is shared.',
      hinglish: 'Numerator aur denominator dono ko unke HCF se divide karein jab tak 1 ke alawa koi common factor na bache.',
      hindi: 'अंश और हर दोनों को उनके म.स.प. (HCF) से भाग देकर सरलतम रूप प्राप्त करते हैं।'
    }
  },
  {
    id: 'ncert-c6-7.8',
    topic: 'compare',
    source: 'NCERT Class 6 · Ch. 7 Fractions',
    section: '7.6 & 7.8 Equivalent & Comparing Fractions',
    keywords: ['compare', 'equivalent', 'equal', 'greater', 'smaller', 'larger', 'barabar', 'bada', 'chhota', 'बराबर'],
    ruleSummary: {
      english: 'Convert unlike fractions to equivalent fractions with a common denominator (LCM) before comparing numerators.',
      hinglish: 'Tulna karne se pehle dono fractions ko LCM ke barabar denominator mein badlein.',
      hindi: 'तुलना करने से पहले असमान भिन्नों को ल.स.प. (LCM) से समान हर में बदलते हैं।'
    }
  },
  {
    id: 'ncert-c6-7.9',
    topic: 'add_sub',
    source: 'NCERT Class 6 · Ch. 7 Fractions',
    section: '7.9–7.10 Addition & Subtraction of Fractions',
    keywords: ['add', 'sum', 'subtract', 'left', 'remaining', 'lcm', 'jod', 'ghatao', 'बचा', 'जोड़', 'घटा'],
    ruleSummary: {
      english: 'Match denominators using the LCM of all denominators, then add or subtract the numerators.',
      hinglish: 'Sabhi denominators ka LCM nikaal kar denominator same banayein, phir numerators ko add ya subtract karein.',
      hindi: 'सभी हरों का ल.स.प. लेकर समान हर बनाएँ, फिर अंशों को जोड़ें या घटाएँ।'
    }
  },
  {
    id: 'ncert-c7-2.2',
    topic: 'multiply',
    source: 'NCERT Class 7 · Ch. 2 Fractions and Decimals',
    section: '2.2 Multiplication of Fractions',
    keywords: ['multiply', 'times', 'of', 'product', 'area', 'bottle', 'sweet', 'guna', 'x', 'गुणा', 'का'],
    ruleSummary: {
      english: 'Multiply numerators together and denominators together: (a/b) × (c/d) = (a × c) / (b × d), where "of" means ×.',
      hinglish: 'Numerator ko numerator se aur denominator ko denominator se guna karein; "of" ya "ka" ka matlab × hota hai.',
      hindi: 'अंश को अंश से तथा हर को हर से गुणा करते हैं; "का" (of) का अर्थ भी गुणा होता है।'
    }
  },
  {
    id: 'ncert-c7-2.4',
    topic: 'divide',
    source: 'NCERT Class 7 · Ch. 2 Fractions and Decimals',
    section: '2.4 Division of Fractions',
    keywords: ['divide', 'division', 'bhag', 'reciprocal', 'भाग'],
    ruleSummary: {
      english: 'To divide by a fraction, multiply by its reciprocal (flip numerator and denominator).',
      hinglish: 'Fraction se divide karne ke liye uske reciprocal (ulta fraction) se multiply karein.',
      hindi: 'किसी भिन्न से भाग देने के लिए उसके व्युत्क्रम (उल्टे भिन्न) से गुणा करते हैं।'
    }
  },
  {
    id: 'ncert-c7-2.4.1',
    topic: 'reciprocal',
    source: 'NCERT Class 7 · Ch. 2 Fractions and Decimals',
    section: '2.4.1 Reciprocal of a Fraction',
    keywords: ['reciprocal', 'vyutkram', 'pratilom', 'flip', 'व्युत्क्रम'],
    ruleSummary: {
      english: 'Swap the numerator and denominator of a non-zero fraction so their product equals 1.',
      hinglish: 'Non-zero fraction ka numerator aur denominator palat dein; dono ka product 1 hota hai.',
      hindi: 'शून्येतर भिन्न के अंश और हर को आपस में बदलने पर व्युत्क्रम मिलता है, जिनका गुणनफल 1 होता है।'
    }
  }
];

/**
 * Retrieves the matching curriculum chunk for a resolved topic + query, or signals
 * an explicit miss when the query falls outside the trusted Classes 6–8 bank.
 */
export function retrieveCurriculumReference(topic, queryText = '', lang = 'english') {
  if (!topic || topic === 'out_of_scope' || topic === 'ambiguous') {
    const missMsg = {
      english: 'No verified Classes 6–8 NCERT fraction rule matched this input—refusing instead of guessing.',
      hinglish: 'Verified Class 6–8 NCERT fraction bank mein iska match nahi mila—andaza lagane ke bajay roka gaya.',
      hindi: 'सत्यापित कक्षा 6–8 NCERT भिन्न सामग्री में इसका नियम नहीं मिला—अनुमान नहीं लगाया गया।'
    };
    return {
      grounded: false,
      id: null,
      source: 'Outside Classes 6–8 NCERT Fractions bank',
      section: null,
      snippet: missMsg[lang] || missMsg.english,
      score: 0
    };
  }

  const tokens = new Set(
    String(queryText || '')
      .toLowerCase()
      .split(/[^\p{L}\p{N}]+/u)
      .filter(Boolean)
  );

  let bestDoc = null;
  let bestScore = -1;

  for (const doc of CURRICULUM_DOCS) {
    let score = doc.topic === topic ? 10 : 0;
    for (const kw of doc.keywords) {
      if (tokens.has(kw)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      bestDoc = doc;
    }
  }

  if (!bestDoc || bestScore < 10) {
    return {
      grounded: false,
      id: null,
      source: 'Outside Classes 6–8 NCERT Fractions bank',
      section: null,
      snippet: 'No curriculum match found.',
      score: 0
    };
  }

  return {
    grounded: true,
    id: bestDoc.id,
    source: bestDoc.source,
    section: bestDoc.section,
    snippet: bestDoc.ruleSummary[lang] || bestDoc.ruleSummary.english,
    score: bestScore
  };
}
