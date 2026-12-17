import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { looksLikeEcho } from '../lib/guards';
import type { VoiceSettings } from '../lib/types';

export interface VoiceSubmitMeta {
  viaVoice: boolean;
  bargeIn: boolean;
}

interface UseVoiceTutorOptions {
  settings: VoiceSettings;
  thinkingRef: { current: boolean };
  onSubmit: (text: string, meta: VoiceSubmitMeta) => void;
  onAbortThinking?: () => void;
}

export interface UseVoiceTutorResult {
  recognitionSupported: boolean;
  ttsSupported: boolean;
  voices: SpeechSynthesisVoice[];
  handsFreeActive: boolean;
  isListening: boolean;
  isSpeaking: boolean;
  interim: string;
  error: string | null;
  clearError: () => void;
  startPushToTalk: () => void;
  stopPushToTalk: () => void;
  setHandsFree: (active: boolean) => void;
  resumeHandsFree: () => void;
  stopSpeaking: () => void;
  speak: (text: string) => void;
}

const MAX_SPEECH_CHUNK = 210;

export function splitForSpeech(text: string): string[] {
  const clean = text
    .replace(/\*\*|__|`|#/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean) return [];
  const sentences = clean.match(/[^.!?]+[.!?]+(?:\s+|$)|[^.!?]+$/g) ?? [clean];
  const chunks: string[] = [];
  let current = '';
  for (const sentence of sentences) {
    const piece = sentence.trim();
    if (!piece) continue;
    if ((current + ' ' + piece).trim().length <= MAX_SPEECH_CHUNK) {
      current = `${current} ${piece}`.trim();
    } else {
      if (current) chunks.push(current);
      if (piece.length <= MAX_SPEECH_CHUNK) {
        current = piece;
      } else {
        // Split a long sentence at commas or spaces.
        let rest = piece;
        while (rest.length > MAX_SPEECH_CHUNK) {
          let cut = rest.lastIndexOf(',', MAX_SPEECH_CHUNK);
          if (cut < 80) cut = rest.lastIndexOf(' ', MAX_SPEECH_CHUNK);
          if (cut < 40) cut = MAX_SPEECH_CHUNK;
          chunks.push(rest.slice(0, cut + 1).trim());
          rest = rest.slice(cut + 1).trim();
        }
        current = rest;
      }
    }
  }
  if (current) chunks.push(current);
  return chunks.length ? chunks : [clean];
}

function getRecognitionConstructor(): SpeechRecognitionConstructorLike | null {
  if (typeof window === 'undefined') return null;
  return window.SpeechRecognition ?? window.webkitSpeechRecognition ?? null;
}

export function useVoiceTutor(options: UseVoiceTutorOptions): UseVoiceTutorResult {
  const { settings, thinkingRef, onSubmit, onAbortThinking } = options;
  const recognitionSupported = useMemo(() => Boolean(getRecognitionConstructor()), []);
  const ttsSupported = useMemo(() => typeof window !== 'undefined' && 'speechSynthesis' in window, []);

  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [handsFreeActive, setHandsFreeActive] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [interim, setInterim] = useState('');
  const [error, setError] = useState<string | null>(null);

  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const thinkingRefInternal = thinkingRef;
  const onSubmitRef = useRef(onSubmit);
  onSubmitRef.current = onSubmit;
  const onAbortRef = useRef(onAbortThinking);
  onAbortRef.current = onAbortThinking;

  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  voicesRef.current = voices;

  // Speech synthesis refs
  const speakingRef = useRef(false);
  const speechTokenRef = useRef(0);
  const lastSpokenRef = useRef('');
  const hfGraceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Push-to-talk refs
  const pttHeldRef = useRef(false);
  const pttRecRef = useRef<SpeechRecognitionLike | null>(null);
  const pttBufferRef = useRef('');
  const pttInterimRef = useRef('');
  const pttBargeInRef = useRef(false);
  const pttFinalizedRef = useRef(false);
  const pttFinalizeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pttRestartTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Hands-free refs
  const hfActiveRef = useRef(false);
  const hfWantRef = useRef(false);
  const hfRecRef = useRef<SpeechRecognitionLike | null>(null);
  const hfRestartTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hfBargeInRef = useRef(false);
  const hfStartingRef = useRef(false);

  const clearTimer = (timer: { current: ReturnType<typeof setTimeout> | null }) => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
  };

  const setVoiceError = useCallback((message: string | null) => {
    setError(message);
  }, []);

  const speechErrorMessage = useCallback((code: string): string | null => {
    if (code === 'not-allowed' || code === 'service-not-allowed') {
      return 'Microphone access is blocked. Allow microphone access in your browser settings, or type below instead.';
    }
    if (code === 'audio-capture') {
      return 'No microphone was found. Connect a microphone, or type below instead.';
    }
    if (code === 'network') {
      return 'Speech recognition needs a network connection in this browser. You can keep typing below.';
    }
    if (code === 'language-not-supported') {
      return 'This browser does not support the selected speech language. Try English (US) in Settings or type below.';
    }
    return null;
  }, []);

  const stopSpeakingInternal = useCallback(() => {
    speechTokenRef.current += 1;
    clearTimer(hfGraceTimerRef);
    speakingRef.current = false;
    setIsSpeaking(false);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore browser quirks
      }
    }
  }, []);

  const finishSpeaking = useCallback(() => {
    clearTimer(hfGraceTimerRef);
    speakingRef.current = false;
    setIsSpeaking(false);
  }, []);

  const resumeHandsFreeRef = useRef<() => void>(() => undefined);
  const submitVoice = useCallback((text: string, meta: VoiceSubmitMeta) => {
    setInterim('');
    onSubmitRef.current(text, meta);
  }, []);

  // ---------- Push-to-talk ----------

  const finalizePushToTalk = useCallback(() => {
    if (pttFinalizedRef.current) return;
    pttFinalizedRef.current = true;
    clearTimer(pttFinalizeTimerRef);
    const text = `${pttBufferRef.current} ${pttInterimRef.current}`.replace(/\s+/g, ' ').trim();
    const bargeIn = pttBargeInRef.current;
    pttBufferRef.current = '';
    pttInterimRef.current = '';
    pttBargeInRef.current = false;
    setInterim('');
    setIsListening(false);
    if (text) {
      submitVoice(text, { viaVoice: true, bargeIn });
    }
  }, [submitVoice]);

  const startPushRecognition = useCallback(() => {
    if (!pttHeldRef.current || pttRecRef.current) return;
    const Ctor = getRecognitionConstructor();
    if (!Ctor) return;
    clearTimer(pttRestartTimerRef);
    let rec: SpeechRecognitionLike;
    try {
      rec = new Ctor();
    } catch {
      setVoiceError('Speech input could not start in this browser. Type below instead.');
      pttHeldRef.current = false;
      return;
    }
    rec.continuous = false;
    rec.interimResults = true;
    rec.lang = settingsRef.current.recogLang || 'en-US';
    rec.maxAlternatives = 1;
    pttRecRef.current = rec;

    rec.onstart = () => {
      if (pttRecRef.current === rec) setIsListening(true);
    };
    rec.onresult = (event) => {
      if (pttRecRef.current !== rec) return;
      let interimText = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        const transcript = result[0]?.transcript ?? '';
        if (result.isFinal) {
          pttBufferRef.current = `${pttBufferRef.current} ${transcript}`.trim();
        } else {
          interimText += transcript;
        }
      }
      pttInterimRef.current = interimText.trim();
      setInterim(pttInterimRef.current);
    };
    rec.onerror = (event) => {
      if (event.error === 'aborted' || event.error === 'no-speech') return;
      const message = speechErrorMessage(event.error);
      if (message) {
        setVoiceError(message);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed' || event.error === 'audio-capture') {
          pttHeldRef.current = false;
        }
      }
    };
    rec.onend = () => {
      if (pttRecRef.current !== rec) return;
      pttRecRef.current = null;
      setIsListening(false);
      if (pttHeldRef.current) {
        // The browser stops single-utterance sessions after silence. Keep listening while held.
        clearTimer(pttRestartTimerRef);
        pttRestartTimerRef.current = setTimeout(() => {
          if (pttHeldRef.current) startPushRecognitionRef.current();
        }, 80);
      } else {
        finalizePushToTalk();
      }
    };
    try {
      rec.start();
    } catch {
      pttRecRef.current = null;
      setVoiceError('Speech input is already starting. Try again in a moment.');
    }
  }, [finalizePushToTalk, setVoiceError, speechErrorMessage]);

  const startPushRecognitionRef = useRef(startPushRecognition);
  startPushRecognitionRef.current = startPushRecognition;

  const startPushToTalk = useCallback(() => {
    if (!recognitionSupported) {
      setVoiceError('Voice input is not supported in this browser. Type below instead.');
      return;
    }
    if (pttHeldRef.current) return;
    clearTimer(pttRestartTimerRef);
    clearTimer(pttFinalizeTimerRef);
    const wasBusy = speakingRef.current || thinkingRefInternal.current;
    pttBargeInRef.current = wasBusy;
    pttHeldRef.current = true;
    pttFinalizedRef.current = false;
    pttBufferRef.current = '';
    pttInterimRef.current = '';
    setVoiceError(null);
    if (speakingRef.current) stopSpeakingInternal();
    if (thinkingRefInternal.current) onAbortRef.current?.();
    startPushRecognition();
  }, [recognitionSupported, setVoiceError, startPushRecognition, stopSpeakingInternal, thinkingRefInternal]);

  const stopPushToTalk = useCallback(() => {
    if (!pttHeldRef.current) return;
    pttHeldRef.current = false;
    clearTimer(pttRestartTimerRef);
    const rec = pttRecRef.current;
    if (rec) {
      try {
        rec.stop();
      } catch {
        // ignore
      }
      clearTimer(pttFinalizeTimerRef);
      pttFinalizeTimerRef.current = setTimeout(() => {
        if (pttRecRef.current) {
          try {
            pttRecRef.current.abort();
          } catch {
            // ignore
          }
          pttRecRef.current = null;
        }
        finalizePushToTalk();
      }, 700);
    } else {
      finalizePushToTalk();
    }
  }, [finalizePushToTalk]);

  // ---------- Hands-free ----------

  const stopHandsFreeRecognition = useCallback((abort = false) => {
    clearTimer(hfRestartTimerRef);
    hfWantRef.current = false;
    hfStartingRef.current = false;
    const rec = hfRecRef.current;
    hfRecRef.current = null;
    if (rec) {
      try {
        if (abort) rec.abort();
        else rec.stop();
      } catch {
        // ignore
      }
    }
    setIsListening(false);
    setInterim('');
  }, []);

  const startHandsFreeRecognition = useCallback(() => {
    if (!hfActiveRef.current || !hfWantRef.current || thinkingRefInternal.current) return;
    if (hfRecRef.current || hfStartingRef.current) return;
    const Ctor = getRecognitionConstructor();
    if (!Ctor) return;
    clearTimer(hfRestartTimerRef);
    let rec: SpeechRecognitionLike;
    try {
      rec = new Ctor();
    } catch {
      setVoiceError('Speech input could not start in this browser. Type below instead.');
      hfActiveRef.current = false;
      setHandsFreeActive(false);
      return;
    }
    hfStartingRef.current = true;
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = settingsRef.current.recogLang || 'en-US';
    rec.maxAlternatives = 1;
    hfRecRef.current = rec;

    rec.onstart = () => {
      if (hfRecRef.current !== rec) return;
      hfStartingRef.current = false;
      setIsListening(true);
    };
    rec.onresult = (event) => {
      if (hfRecRef.current !== rec) return;
      let interimText = '';
      let finalText = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        const transcript = result[0]?.transcript ?? '';
        if (result.isFinal) finalText += ` ${transcript}`;
        else interimText += transcript;
      }
      interimText = interimText.trim();
      finalText = finalText.trim();

      const candidate = finalText || interimText;
      if (speakingRef.current && candidate) {
        if (looksLikeEcho(candidate, lastSpokenRef.current)) {
          // Ignore the tutor's own voice coming back through the microphone.
          return;
        }
        // The student spoke while the tutor was talking: stop immediately.
        hfBargeInRef.current = true;
        stopSpeakingInternal();
      }

      if (interimText) setInterim(interimText);

      if (finalText) {
        setInterim('');
        if (thinkingRefInternal.current) return;
        // Pause listening while the tutor thinks and replies. It resumes with speak() or resumeHandsFree().
        hfWantRef.current = false;
        clearTimer(hfRestartTimerRef);
        const bargeIn = hfBargeInRef.current;
        hfBargeInRef.current = false;
        hfRecRef.current = null;
        try {
          rec.stop();
        } catch {
          // ignore
        }
        setIsListening(false);
        submitVoice(finalText, { viaVoice: true, bargeIn });
      }
    };
    rec.onerror = (event) => {
      if (hfRecRef.current !== rec && hfStartingRef.current !== true) return;
      if (event.error === 'aborted' || event.error === 'no-speech') return;
      const message = speechErrorMessage(event.error);
      setError(message ?? 'Speech input ran into a problem. Check your microphone, or type below instead.');
      hfActiveRef.current = false;
      setHandsFreeActive(false);
      hfWantRef.current = false;
      clearTimer(hfRestartTimerRef);
    };
    rec.onend = () => {
      if (hfRecRef.current !== rec) return;
      hfRecRef.current = null;
      hfStartingRef.current = false;
      setIsListening(false);
      if (hfActiveRef.current && hfWantRef.current && !thinkingRefInternal.current && !speakingRef.current) {
        clearTimer(hfRestartTimerRef);
        hfRestartTimerRef.current = setTimeout(() => {
          startHandsFreeRecognitionRef.current();
        }, 280);
      } else if (hfActiveRef.current && hfWantRef.current && speakingRef.current) {
        // Keep listening during speech so the student can interrupt.
        clearTimer(hfRestartTimerRef);
        hfRestartTimerRef.current = setTimeout(() => {
          startHandsFreeRecognitionRef.current();
        }, 280);
      }
    };
    try {
      rec.start();
    } catch {
      hfRecRef.current = null;
      hfStartingRef.current = false;
      setVoiceError('Speech input is already starting. Try again in a moment.');
    }
  }, [setVoiceError, speechErrorMessage, stopSpeakingInternal, submitVoice, thinkingRefInternal]);

  const startHandsFreeRecognitionRef = useRef(startHandsFreeRecognition);
  startHandsFreeRecognitionRef.current = startHandsFreeRecognition;

  const resumeHandsFree = useCallback(() => {
    if (!hfActiveRef.current) return;
    if (thinkingRefInternal.current) return;
    hfWantRef.current = true;
    if (!hfRecRef.current) {
      clearTimer(hfRestartTimerRef);
      hfRestartTimerRef.current = setTimeout(() => {
        startHandsFreeRecognitionRef.current();
      }, 60);
    }
  }, [thinkingRefInternal]);
  resumeHandsFreeRef.current = resumeHandsFree;

  const setHandsFree = useCallback(
    (active: boolean) => {
      if (active && !recognitionSupported) {
        setHandsFreeActive(false);
        setVoiceError('Voice input is not supported in this browser. Type below instead.');
        return;
      }
      hfActiveRef.current = active;
      setHandsFreeActive(active);
      if (active) {
        setError(null);
        hfWantRef.current = true;
        resumeHandsFree();
      } else {
        stopHandsFreeRecognition(true);
      }
    },
    [recognitionSupported, resumeHandsFree, setVoiceError, stopHandsFreeRecognition],
  );

  // ---------- Speech synthesis ----------

  const speak = useCallback(
    (text: string) => {
      const clean = text.trim();
      if (!clean) {
        resumeHandsFreeRef.current();
        return;
      }
      if (!ttsSupported) {
        resumeHandsFreeRef.current();
        return;
      }
      stopSpeakingInternal();
      const chunks = splitForSpeech(clean);
      if (chunks.length === 0) {
        resumeHandsFreeRef.current();
        return;
      }
      const token = speechTokenRef.current;
      speakingRef.current = true;
      setIsSpeaking(true);
      lastSpokenRef.current = clean;
      setInterim('');

      const synth = window.speechSynthesis;
      const availableVoices = voicesRef.current.length ? voicesRef.current : synth.getVoices();
      const preferredURI = settingsRef.current.voiceURI;
      const lang = settingsRef.current.recogLang || 'en-US';
      const chosenVoice =
        availableVoices.find((voice) => voice.voiceURI === preferredURI) ??
        availableVoices.find((voice) => voice.lang === lang) ??
        availableVoices.find((voice) => voice.lang.toLowerCase().startsWith(lang.slice(0, 2).toLowerCase())) ??
        availableVoices.find((voice) => voice.lang.toLowerCase().startsWith('en')) ??
        null;

      // In hands-free mode, start listening shortly after speech begins so the student can interrupt.
      clearTimer(hfGraceTimerRef);
      if (hfActiveRef.current) {
        hfGraceTimerRef.current = setTimeout(() => {
          if (speechTokenRef.current === token && speakingRef.current) {
            resumeHandsFreeRef.current();
          }
        }, 320);
      }

      let index = 0;
      const speakNext = () => {
        if (speechTokenRef.current !== token) return;
        if (index >= chunks.length) {
          finishSpeaking();
          resumeHandsFreeRef.current();
          return;
        }
        const utterance = new SpeechSynthesisUtterance(chunks[index]);
        index += 1;
        utterance.lang = chosenVoice?.lang || lang;
        if (chosenVoice) utterance.voice = chosenVoice;
        utterance.rate = Math.min(1.5, Math.max(0.6, settingsRef.current.rate || 1));
        utterance.pitch = 1;
        utterance.volume = 1;
        utterance.onstart = () => {
          if (speechTokenRef.current !== token) return;
          speakingRef.current = true;
          setIsSpeaking(true);
        };
        utterance.onend = () => {
          if (speechTokenRef.current !== token) return;
          speakNext();
        };
        utterance.onerror = (event) => {
          if (speechTokenRef.current !== token) return;
          const code = (event as SpeechSynthesisErrorEvent).error;
          if (code === 'interrupted' || code === 'canceled') return;
          finishSpeaking();
          resumeHandsFreeRef.current();
        };
        try {
          synth.speak(utterance);
        } catch {
          finishSpeaking();
          resumeHandsFreeRef.current();
        }
      };

      try {
        if (synth.paused) synth.resume();
        speakNext();
      } catch {
        finishSpeaking();
        resumeHandsFreeRef.current();
      }
    },
    [finishSpeaking, stopSpeakingInternal, ttsSupported],
  );

  const stopSpeaking = useCallback(() => {
    stopSpeakingInternal();
    resumeHandsFreeRef.current();
  }, [stopSpeakingInternal]);

  // ---------- Voices + lifecycle ----------

  useEffect(() => {
    if (!ttsSupported) return;
    const synth = window.speechSynthesis;
    const updateVoices = () => {
      const list = synth.getVoices();
      setVoices(Array.from(list));
    };
    updateVoices();
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', updateVoices);
    } else {
      synth.onvoiceschanged = updateVoices;
    }
    return () => {
      if (typeof synth.removeEventListener === 'function') {
        synth.removeEventListener('voiceschanged', updateVoices);
      } else {
        synth.onvoiceschanged = null;
      }
    };
  }, [ttsSupported]);

  useEffect(() => {
    return () => {
      speechTokenRef.current += 1;
      clearTimer(hfGraceTimerRef);
      clearTimer(pttFinalizeTimerRef);
      clearTimer(pttRestartTimerRef);
      clearTimer(hfRestartTimerRef);
      pttHeldRef.current = false;
      hfActiveRef.current = false;
      hfWantRef.current = false;
      const ptt = pttRecRef.current;
      const hf = hfRecRef.current;
      pttRecRef.current = null;
      hfRecRef.current = null;
      try {
        ptt?.abort();
      } catch {
        // ignore
      }
      try {
        hf?.abort();
      } catch {
        // ignore
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const clearError = useCallback(() => setVoiceError(null), [setVoiceError]);

  return {
    recognitionSupported,
    ttsSupported,
    voices,
    handsFreeActive,
    isListening,
    isSpeaking,
    interim,
    error,
    clearError,
    startPushToTalk,
    stopPushToTalk,
    setHandsFree,
    resumeHandsFree,
    stopSpeaking,
    speak,
  };
}
