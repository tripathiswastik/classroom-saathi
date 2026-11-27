/**
 * Honest Web Speech API wrapper.
 * Detects real browser support and never simulates speech recognition.
 */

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
}) {
  const RecognitionCtor = window.SpeechRecognition || window.webkitSpeechRecognition;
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

  recognition.onresult = (event) => {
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
    delivered = true;
    const errCode = event?.error || 'unknown';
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
    if (!delivered) {
      onError?.({
        code: 'no-speech',
        message: 'I couldn’t hear that clearly. Try again or type your question.'
      });
    }
    onEnd?.();
  };

  try {
    recognition.start();
    return recognition;
  } catch {
    onError?.({
      code: 'start-failed',
      message: 'I couldn’t start the microphone. Try again or type your question.'
    });
    return null;
  }
}

export function speakText(text, langMix = 'english', onStateChange) {
  if (typeof window === 'undefined' || !window.speechSynthesis || typeof window.SpeechSynthesisUtterance !== 'function') {
    onStateChange?.(false);
    return false;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new window.SpeechSynthesisUtterance(text);
    const targetLang = langMix === 'hindi' ? 'hi-IN' : 'en-IN';
    utterance.lang = targetLang;
    utterance.rate = 0.95;

    const voices = window.speechSynthesis.getVoices?.() || [];
    const matched = voices.find((v) => v.lang?.toLowerCase() === targetLang.toLowerCase())
      || voices.find((v) => v.lang?.toLowerCase().startsWith(targetLang.slice(0, 2)));
    if (matched) utterance.voice = matched;

    utterance.onstart = () => onStateChange?.(true);
    utterance.onend = () => onStateChange?.(false);
    utterance.onerror = () => onStateChange?.(false);

    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    onStateChange?.(false);
    return false;
  }
}

export function stopSpeech() {
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore synthesis cancel errors on teardown
    }
  }
}
