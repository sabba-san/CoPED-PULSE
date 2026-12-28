import { useCallback, useEffect, useRef, useState } from 'react';

const LOCALES = { ms: 'ms-MY', en: 'en-US' };

/**
 * Reads text aloud. The Android app uses the phone's own voice through CopedNative, because its
 * WebView has no speechSynthesis; a normal browser uses speechSynthesis.
 */
const nativeVoice = () => (typeof window !== 'undefined' && typeof window.CopedNative?.speak === 'function' ? window.CopedNative : null);
const browserVoice = () => (typeof window !== 'undefined' && window.speechSynthesis) || null;

/** False when there is no voice for the language, so Malay is never read in an English voice. */
function hasVoice(lang) {
  const native = nativeVoice();
  if (native) return Boolean(native.canSpeak(LOCALES[lang]));
  const voices = browserVoice()?.getVoices();
  // Browsers load their voices late, so an empty list means "not known yet".
  return Boolean(voices) && (voices.length === 0 || voices.some((voice) => voice.lang.toLowerCase().startsWith(lang)));
}

let onFinished = null;
const finish = () => {
  const done = onFinished;
  onFinished = null;
  done?.();
};

function stopSpeech() {
  try {
    if (nativeVoice()) nativeVoice().stopSpeaking();
    else browserVoice()?.cancel();
  } catch {
    // Nothing was playing.
  }
  finish();
}

function startSpeech(text, lang, done) {
  stopSpeech();
  onFinished = done;
  try {
    const native = nativeVoice();
    if (native) {
      window.__onSpeechDone = finish;
      if (!native.speak(text, LOCALES[lang])) finish();
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = LOCALES[lang];
    utterance.rate = 0.98;
    // A cancelled utterance ends late; it must not end the one that replaced it.
    utterance.onend = utterance.onerror = () => {
      if (onFinished === done) finish();
    };
    browserVoice().speak(utterance);
  } catch {
    finish();
  }
}

export function useSpeechHelper(lang) {
  const [speaking, setSpeaking] = useState(false);
  const speakingRef = useRef(false);
  const canSpeak = hasVoice(lang);

  const stop = useCallback(() => {
    if (speakingRef.current) stopSpeech();
  }, []);

  useEffect(() => stop, [stop]);

  /** Starts reading, or stops when this text's button is tapped again. */
  const speak = (text) => {
    if (!canSpeak || !text) return;
    if (speakingRef.current) {
      stop();
      return;
    }
    speakingRef.current = true;
    setSpeaking(true);
    startSpeech(text, lang, () => {
      speakingRef.current = false;
      setSpeaking(false);
    });
  };

  return { canSpeak, speaking, speak, stop };
}
