import test from 'node:test';
import assert from 'node:assert/strict';
import { startSpeechCapture, speakText, stopSpeech } from '../src/speechAdapter.js';

test('startSpeechCapture ignores aborted error and late callbacks after cancel()', () => {
  const instances = [];
  class FakeRecognition {
    constructor() {
      instances.push(this);
    }
    start() {}
    abort() {
      this.onerror?.({ error: 'aborted' });
      this.onend?.();
    }
  }

  let errorCount = 0;
  let resultCount = 0;
  let endCount = 0;

  const capture = startSpeechCapture(
    {
      lang: 'en-IN',
      onResult: () => { resultCount += 1; },
      onError: () => { errorCount += 1; },
      onEnd: () => { endCount += 1; }
    },
    { SpeechRecognition: FakeRecognition }
  );

  assert.ok(capture);
  capture.cancel();
  // Late async events after cancel must be ignored
  instances[0].onresult?.({ results: [[{ transcript: '3/4', confidence: 0.9 }]] });
  instances[0].onerror?.({ error: 'network' });
  instances[0].onend?.();

  assert.equal(errorCount, 0);
  assert.equal(resultCount, 0);
  assert.equal(endCount, 1);
});

test('speakText isolates cancelled previous utterance errors from active utterance state', () => {
  const utterances = [];
  let activeUtterance = null;
  class FakeUtterance {
    constructor(text) {
      this.text = text;
    }
  }
  const fakeWin = {
    SpeechSynthesisUtterance: FakeUtterance,
    speechSynthesis: {
      getVoices: () => [],
      cancel: () => {
        const prev = activeUtterance;
        activeUtterance = null;
        if (prev) {
          // Simulate browser firing async onerror/onend for interrupted utterance
          queueMicrotask(() => prev.onerror?.({ error: 'interrupted' }));
        }
      },
      speak: (utt) => {
        activeUtterance = utt;
        utterances.push(utt);
        utt.onstart?.();
      }
    }
  };

  const firstStates = [];
  const secondStates = [];
  speakText('First', 'english', (s) => firstStates.push(s), fakeWin);
  speakText('Second', 'english', (s) => secondStates.push(s), fakeWin);

  return new Promise((resolve) => {
    setTimeout(() => {
      assert.deepEqual(firstStates, [true]);
      assert.deepEqual(secondStates, [true]);
      stopSpeech(fakeWin);
      utterances[1].onend?.();
      assert.deepEqual(secondStates, [true]);
      resolve();
    }, 10);
  });
});
