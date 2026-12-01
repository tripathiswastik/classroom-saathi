/**
 * Honest Web Speech API wrapper.
 * Detects real browser support, never simulates speech recognition,
 * and isolates each STT/TTS run with generation/cancellation guards.
 */

let speechGeneration = 0;

export function getSpeechCapabilities(win = typeof window !== 'undefined' ? window : null) {
  if (!win) {
    return { sttAvailable: false, ttsAvailable: false };
  }
  const RecognitionCtor = win.SpeechRecognition || win.webkitSpeechRecognition || null;
  const ttsAvailable = Boolean(win.speechSynthesis && typeof win.SpeechSynthesisUtterance === 'function');
  return {
    sttAvailable: typeof RecognitionCtor === 'function',
    ttsAvailable
  };
}

export function startSpeechCapture({
  lang = 'en-IN',
  onResult,
  onError,
  onEnd
}, win = typeof window !== 'undefined' ? window : null) {
  const RecognitionCtor = win?.SpeechRecognition || win?.webkitSpeechRecognition;
  if (typeof RecognitionCtor !== 'function') {
    onError?.({
      code: 'unsupported',
      message: 'Voice input is not supported in this browser. Type your question below to run the full lesson.'
    });
    return null;
  }

  const recognition = new RecognitionCtor();
  recognition.lang = lang;
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  recognition.continuous = false;

  let delivered = false;
  let cancelled = false;
  let ended = false;

  const finish = () => {
    if (ended) return;
    ended = true;
    onEnd?.();
  };

  recognition.onresult = (event) => {
    if (cancelled) return;
    const first = event?.results?.[0]?.[0];
    const transcript = (first?.transcript || '').trim();
    const confidence = typeof first?.confidence === 'number' ? first.confidence : null;
    delivered = true;
    if (!transcript) {
      onError?.({
        code: 'no-speech',
        message: 'I couldn’t hear that clearly. Try again or type your question.'
      });
      return;
    }
    onResult?.({ transcript, confidence });
  };

  recognition.onerror = (event) => {
    if (cancelled) return;
    delivered = true;
    const errCode = event?.error || 'unknown';
    if (errCode === 'aborted') {
      return;
    }
    if (errCode === 'not-allowed' || errCode === 'service-not-allowed') {
      onError?.({
        code: errCode,
        message: 'Microphone permission was denied. Allow mic access or type your question below.'
      });
      return;
    }
    if (errCode === 'network') {
      onError?.({
        code: errCode,
        message: 'Speech recognition could not reach its service. Try again or type your question.'
      });
      return;
    }
    onError?.({
      code: errCode,
      message: 'I couldn’t hear that clearly. Try again or type your question.'
    });
  };

  recognition.onend = () => {
    if (!cancelled && !delivered) {
      onError?.({
        code: 'no-speech',
        message: 'I couldn’t hear that clearly. Try again or type your question.'
      });
    }
    finish();
  };

  try {
    recognition.start();
    return {
      cancel() {
        if (cancelled) return;
        cancelled = true;
        try {
          recognition.abort();
        } catch {
          // Ignore abort errors during teardown
        }
        finish();
      }
    };
  } catch {
    onError?.({
      code: 'start-failed',
      message: 'I couldn’t start the microphone. Try again or type your question.'
    });
    return null;
  }
}

const SPEECH_TOKENS = {
  english: {
    and: 'and',
    over: 'over',
    rangeTo: 'to',
    times: 'times',
    divide: 'divided by',
    plus: 'plus',
    minus: 'minus',
    equals: 'equals'
  },
  hinglish: {
    and: 'sahi',
    over: 'bata',
    rangeTo: 'se',
    times: 'guna',
    divide: 'bhag',
    plus: 'plus',
    minus: 'minus',
    equals: 'barabar'
  },
  hindi: {
    and: 'सही',
    over: 'बटा',
    rangeTo: 'से',
    times: 'गुणा',
    divide: 'भाग',
    plus: 'जोड़',
    minus: 'घटा',
    equals: 'बराबर'
  }
};

/**
 * Formats fractions and math symbols into unambiguous spoken phrasing
 * so browser TTS does not misread "3/4" as "third April" or "6–8" as "6 8".
 */
export function formatTextForSpeech(text, langMix = 'english') {
  const tokens = SPEECH_TOKENS[langMix] || SPEECH_TOKENS.english;
  let out = String(text || '');
  out = out.replace(/(\d+)\s+(\d+)\s*\/\s*(\d+)/g, `$1 ${tokens.and} $2 ${tokens.over} $3`);
  out = out.replace(/\)\s*\/\s*\(/g, `) ${tokens.over} (`);
  out = out.replace(/\)\s*\/\s*(\d+)/g, `) ${tokens.over} $1`);
  out = out.replace(/(\d+)\s*\/\s*(\d+)/g, `$1 ${tokens.over} $2`);
  out = out.replace(/(\d+)\s*–\s*(\d+)/g, `$1 ${tokens.rangeTo} $2`);
  out = out.replace(/(\d)\s+x\s+(\d)/gi, `$1 ${tokens.times} $2`);
  out = out.replace(/[×*]/g, ` ${tokens.times} `);
  out = out.replace(/÷/g, ` ${tokens.divide} `);
  out = out.replace(/\+/g, ` ${tokens.plus} `);
  out = out.replace(/\s-\s/g, ` ${tokens.minus} `);
  out = out.replace(/=/g, ` ${tokens.equals} `);
  return out.replace(/\s+/g, ' ').trim();
}

export function speakText(text, langMix = 'english', onStateChange, win = typeof window !== 'undefined' ? window : null) {
  if (!win || !win.speechSynthesis || typeof win.SpeechSynthesisUtterance !== 'function') {
    onStateChange?.(false);
    return false;
  }

  const runId = ++speechGeneration;
  try {
    win.speechSynthesis.cancel();
    const utterance = new win.SpeechSynthesisUtterance(formatTextForSpeech(text, langMix));
    const targetLang = langMix === 'hindi' ? 'hi-IN' : 'en-IN';
    utterance.lang = targetLang;
    utterance.rate = 0.95;

    const voices = win.speechSynthesis.getVoices?.() || [];
    const matched = voices.find((v) => v.lang?.toLowerCase() === targetLang.toLowerCase())
      || voices.find((v) => v.lang?.toLowerCase().startsWith(targetLang.slice(0, 2)));
    if (matched) utterance.voice = matched;

    utterance.onstart = () => {
      if (runId === speechGeneration) onStateChange?.(true);
    };
    utterance.onend = () => {
      if (runId === speechGeneration) onStateChange?.(false);
    };
    utterance.onerror = () => {
      if (runId === speechGeneration) onStateChange?.(false);
    };

    win.speechSynthesis.speak(utterance);
    return true;
  } catch {
    if (runId === speechGeneration) onStateChange?.(false);
    return false;
  }
}

export function stopSpeech(win = typeof window !== 'undefined' ? window : null) {
  speechGeneration += 1;
  if (win && win.speechSynthesis) {
    try {
      win.speechSynthesis.cancel();
    } catch {
      // Ignore synthesis cancel errors on teardown
    }
  }
}
