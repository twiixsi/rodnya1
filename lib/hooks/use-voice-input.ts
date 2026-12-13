'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

interface SpeechRecognitionAlternativeLike {
  readonly transcript: string;
  readonly confidence: number;
}

interface SpeechRecognitionResultLike {
  readonly isFinal: boolean;
  readonly length: number;
  readonly [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionResultListLike {
  readonly length: number;
  readonly [index: number]: SpeechRecognitionResultLike;
}

interface SpeechRecognitionEventLike extends Event {
  readonly resultIndex: number;
  readonly results: SpeechRecognitionResultListLike;
}

interface SpeechRecognitionErrorEventLike extends Event {
  readonly error: string;
  readonly message?: string;
}

interface SpeechRecognitionInstance extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: ((ev: Event) => void) | null;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: SpeechRecognitionErrorEventLike) => void) | null;
  onend: ((ev: Event) => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

type SpeechWindow = {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
};

type WindowWithAudioContext = Window & {
  webkitAudioContext?: typeof AudioContext;
};

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const speechWin = window as unknown as SpeechWindow;
  return speechWin.SpeechRecognition || speechWin.webkitSpeechRecognition || null;
}

function mapSpeechError(code: string): string {
  switch (code) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'Доступ к микрофону запрещён. Разрешите микрофон в настройках браузера.';
    case 'audio-capture':
      return 'Микрофон не найден. Проверьте подключение или разрешения устройства.';
    case 'no-speech':
      return 'Речь не распознана. Проверьте, что микрофон включён и выбран в браузере, затем нажмите на микрофон и скажите вопрос.';
    case 'network':
      return 'Для распознавания голоса требуется подключение к интернету.';
    default:
      return 'Не удалось распознать голос. Попробуйте ещё раз или введите вопрос текстом.';
  }
}

export interface UseVoiceInputOptions {
  lang?: string;
  onTranscriptChange?: (text: string) => void;
  onFinalResult?: (text: string) => void;
}

export interface UseVoiceInputReturn {
  isSupported: boolean;
  isListening: boolean;
  interimTranscript: string;
  error: string | null;
  audioLevel: number;
  activeMicLabel: string | null;
  startListening: () => void;
  stopListening: () => void;
  cancelListening: () => void;
  toggleListening: () => void;
  clearError: () => void;
}

/**
 * Распознавание русской речи в реальном времени через Web Speech API.
 * Включает неблокирующий контроль уровня звука с микрофона для точной диагностики на ПК и мобильных устройствах.
 */
export function useVoiceInput(options: UseVoiceInputOptions = {}): UseVoiceInputReturn {
  const { lang = 'ru-RU', onTranscriptChange, onFinalResult } = options;

  const [isSupported, setIsSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [audioLevel, setAudioLevel] = useState(0);
  const [activeMicLabel, setActiveMicLabel] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const latestTranscriptRef = useRef('');
  const abortedRef = useRef(false);
  const submittedRef = useRef(false);

  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const audioMonitorActiveRef = useRef(false);
  const heardAudioRef = useRef(false);
  const activeMicLabelRef = useRef<string | null>(null);

  const initialSilenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pauseSubmitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const onTranscriptChangeRef = useRef(onTranscriptChange);
  const onFinalResultRef = useRef(onFinalResult);

  useEffect(() => {
    onTranscriptChangeRef.current = onTranscriptChange;
  }, [onTranscriptChange]);

  useEffect(() => {
    onFinalResultRef.current = onFinalResult;
  }, [onFinalResult]);

  const clearSpeechTimers = useCallback(() => {
    if (initialSilenceTimerRef.current) {
      clearTimeout(initialSilenceTimerRef.current);
      initialSilenceTimerRef.current = null;
    }
    if (pauseSubmitTimerRef.current) {
      clearTimeout(pauseSubmitTimerRef.current);
      pauseSubmitTimerRef.current = null;
    }
  }, []);

  const stopAudioMonitor = useCallback(() => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current) {
      const ctx = audioContextRef.current;
      audioContextRef.current = null;
      if (ctx.state !== 'closed') {
        ctx.close().catch(() => {});
      }
    }
    audioMonitorActiveRef.current = false;
    setAudioLevel(0);
  }, []);

  const startAudioMonitor = useCallback(
    async (targetRecognition: SpeechRecognitionInstance) => {
      if (
        typeof window === 'undefined' ||
        typeof navigator === 'undefined' ||
        !navigator.mediaDevices?.getUserMedia
      ) {
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

        if (recognitionRef.current !== targetRecognition) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        stopAudioMonitor();
        streamRef.current = stream;

        const firstTrack = stream.getAudioTracks()[0];
        const label = firstTrack?.label?.trim() || null;
        activeMicLabelRef.current = label;
        setActiveMicLabel(label);

        const audioWin = window as WindowWithAudioContext;
        const AudioCtxCtor = window.AudioContext || audioWin.webkitAudioContext;
        if (!AudioCtxCtor) {
          audioMonitorActiveRef.current = true;
          return;
        }

        const audioCtx = new AudioCtxCtor();
        if (audioCtx.state === 'suspended') {
          await audioCtx.resume().catch(() => {});
        }

        if (recognitionRef.current !== targetRecognition) {
          stream.getTracks().forEach((track) => track.stop());
          streamRef.current = null;
          if (audioCtx.state !== 'closed') {
            audioCtx.close().catch(() => {});
          }
          return;
        }

        audioContextRef.current = audioCtx;
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);

        const buffer = new Uint8Array(analyser.fftSize);
        audioMonitorActiveRef.current = true;

        let lastUpdateTs = 0;

        const sampleLoop = (now: number) => {
          if (
            recognitionRef.current !== targetRecognition ||
            !audioContextRef.current
          ) {
            return;
          }

          if (now - lastUpdateTs >= 75) {
            lastUpdateTs = now;
            analyser.getByteTimeDomainData(buffer);

            let sumSquares = 0;
            for (let i = 0; i < buffer.length; i += 1) {
              const centered = (buffer[i] - 128) / 128;
              sumSquares += centered * centered;
            }
            const rms = Math.sqrt(sumSquares / buffer.length);
            const normalized = Math.min(100, Math.round(rms * 380));

            setAudioLevel(normalized);
            if (normalized >= 8) {
              heardAudioRef.current = true;
            }
          }

          rafIdRef.current = requestAnimationFrame(sampleLoop);
        };

        rafIdRef.current = requestAnimationFrame(sampleLoop);
      } catch {
        // Не блокируем встроенное распознавание, если монитор громкости недоступен
      }
    },
    [stopAudioMonitor]
  );

  const buildNoSpeechMessage = useCallback((): string => {
    const mic = activeMicLabelRef.current;

    if (audioMonitorActiveRef.current && !heardAudioRef.current) {
      return (
        'Микрофон' +
        (mic ? ' («' + mic + '»)' : '') +
        ' не передаёт звук. Проверьте, не выключен ли он в системе и выбран ли нужный микрофон в адресной строке браузера.'
      );
    }

    if (audioMonitorActiveRef.current && heardAudioRef.current) {
      return 'Звук с микрофона есть, но браузер не смог распознать речь. Проверьте интернет/VPN или откройте сайт в Google Chrome / Safari.';
    }

    return mapSpeechError('no-speech');
  }, []);

  useEffect(() => {
    setIsSupported(Boolean(getSpeechRecognitionCtor()));

    return () => {
      abortedRef.current = true;
      clearSpeechTimers();
      stopAudioMonitor();
      const active = recognitionRef.current;
      recognitionRef.current = null;
      try {
        active?.abort();
      } catch {
        // Игнорируем ошибку при завершении уже остановленного распознавания
      }
    };
  }, [clearSpeechTimers, stopAudioMonitor]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const stopListening = useCallback(() => {
    const active = recognitionRef.current;
    if (!active) return;
    try {
      active.stop();
    } catch {
      clearSpeechTimers();
      stopAudioMonitor();
      setIsListening(false);
      setInterimTranscript('');
    }
  }, [clearSpeechTimers, stopAudioMonitor]);

  const cancelListening = useCallback(() => {
    abortedRef.current = true;
    clearSpeechTimers();
    stopAudioMonitor();

    const hadTranscript = Boolean(latestTranscriptRef.current.trim());
    latestTranscriptRef.current = '';
    activeMicLabelRef.current = null;
    setActiveMicLabel(null);
    setInterimTranscript('');
    setIsListening(false);

    const active = recognitionRef.current;
    recognitionRef.current = null;
    if (active) {
      try {
        active.abort();
      } catch {
        // Игнорируем ошибку при отмене
      }
    }

    if (hadTranscript) {
      onTranscriptChangeRef.current?.('');
    }
  }, [clearSpeechTimers, stopAudioMonitor]);

  const startListening = useCallback(() => {
    setError(null);
    clearSpeechTimers();
    stopAudioMonitor();

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setError(
        'Голосовой ввод поддерживается в Chrome, Edge и Safari. В этом браузере можно набрать вопрос текстом или выбрать подсказку.'
      );
      return;
    }

    // Останавливаем предыдущую сессию, очищая ref до abort(), чтобы старые события не сработали
    const previous = recognitionRef.current;
    recognitionRef.current = null;
    if (previous) {
      try {
        previous.abort();
      } catch {
        // Игнорируем ошибку остановки предыдущей сессии
      }
    }

    latestTranscriptRef.current = '';
    abortedRef.current = false;
    submittedRef.current = false;
    heardAudioRef.current = false;
    audioMonitorActiveRef.current = false;
    activeMicLabelRef.current = null;
    setActiveMicLabel(null);

    const isMobileDevice =
      typeof navigator !== 'undefined' &&
      /android|iphone|ipad|ipod/i.test(navigator.userAgent);

    const recognition = new Ctor();
    recognition.lang = lang;
    recognition.interimResults = true;
    recognition.continuous = !isMobileDevice;
    recognition.maxAlternatives = 1;

    recognitionRef.current = recognition;

    recognition.onstart = () => {
      if (recognitionRef.current !== recognition) return;
      setIsListening(true);
      setInterimTranscript('');
      setError(null);

      void startAudioMonitor(recognition);

      if (!isMobileDevice) {
        initialSilenceTimerRef.current = setTimeout(() => {
          if (recognitionRef.current !== recognition) return;
          if (!latestTranscriptRef.current.trim()) {
            const diagnostic = buildNoSpeechMessage();
            abortedRef.current = true;
            clearSpeechTimers();
            stopAudioMonitor();
            setError(diagnostic);
            try {
              recognition.stop();
            } catch {
              recognitionRef.current = null;
              setIsListening(false);
              setInterimTranscript('');
              setActiveMicLabel(null);
            }
          }
        }, 15000);
      }
    };

    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      if (recognitionRef.current !== recognition) return;

      let finalChunk = '';
      let interimChunk = '';

      for (let i = 0; i < event.results.length; i += 1) {
        const result = event.results[i];
        const transcript = result?.[0]?.transcript ?? '';
        if (!transcript) continue;

        if (result.isFinal) {
          finalChunk += `${transcript} `;
        } else {
          interimChunk += `${transcript} `;
        }
      }

      const combined = [finalChunk.trim(), interimChunk.trim()]
        .filter(Boolean)
        .join(' ');

      latestTranscriptRef.current = combined;
      setInterimTranscript(combined);
      onTranscriptChangeRef.current?.(combined);

      if (combined && !isMobileDevice) {
        if (initialSilenceTimerRef.current) {
          clearTimeout(initialSilenceTimerRef.current);
          initialSilenceTimerRef.current = null;
        }
        if (pauseSubmitTimerRef.current) {
          clearTimeout(pauseSubmitTimerRef.current);
        }
        pauseSubmitTimerRef.current = setTimeout(() => {
          if (recognitionRef.current !== recognition) return;
          try {
            recognition.stop();
          } catch {
            // Игнорируем ошибку при завершении по паузе
          }
        }, 2000);
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
      if (recognitionRef.current !== recognition) return;

      if (event.error === 'aborted') {
        abortedRef.current = true;
        clearSpeechTimers();
        stopAudioMonitor();
        setIsListening(false);
        setInterimTranscript('');
        setActiveMicLabel(null);
        return;
      }

      if (event.error === 'no-speech') {
        if (latestTranscriptRef.current.trim()) {
          // Если текст уже был распознан, позволяем onend завершить и отправить его без ошибки
          clearSpeechTimers();
          stopAudioMonitor();
          return;
        }

        const diagnostic = buildNoSpeechMessage();
        abortedRef.current = true;
        clearSpeechTimers();
        stopAudioMonitor();
        setIsListening(false);
        setInterimTranscript('');
        setActiveMicLabel(null);
        setError(diagnostic);
        return;
      }

      abortedRef.current = true;
      clearSpeechTimers();
      stopAudioMonitor();
      setIsListening(false);
      setInterimTranscript('');
      setActiveMicLabel(null);
      setError(mapSpeechError(event.error));
    };

    recognition.onend = () => {
      if (recognitionRef.current !== recognition) return;

      clearSpeechTimers();
      stopAudioMonitor();
      recognitionRef.current = null;
      setIsListening(false);
      setInterimTranscript('');
      setActiveMicLabel(null);

      if (!abortedRef.current && !submittedRef.current) {
        const finalText = latestTranscriptRef.current.trim();
        if (finalText) {
          submittedRef.current = true;
          onFinalResultRef.current?.(finalText);
        }
      }
    };

    try {
      setIsListening(true);
      recognition.start();
    } catch {
      clearSpeechTimers();
      stopAudioMonitor();
      recognitionRef.current = null;
      setIsListening(false);
      setInterimTranscript('');
      setActiveMicLabel(null);
      setError('Не удалось запустить микрофон. Проверьте разрешения браузера и попробуйте снова.');
    }
  }, [lang, clearSpeechTimers, stopAudioMonitor, startAudioMonitor, buildNoSpeechMessage]);

  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  return {
    isSupported,
    isListening,
    interimTranscript,
    error,
    audioLevel,
    activeMicLabel,
    startListening,
    stopListening,
    cancelListening,
    toggleListening,
    clearError,
  };
}

function stripMarkdownForSpeech(text: string): string {
  return text
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/^[•\-]\s*/gm, '')
    .replace(/(?:👋|🛍️|🎨|🏫|🩺|💉|💰|🏠|🤝|✨|🇧🇾)/g, '')
    .replace(/\n+/g, '. ')
    .replace(/\.\s*\./g, '.')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export interface UseVoiceOutputReturn {
  isSpeechSupported: boolean;
  speakingId: string | null;
  toggleSpeak: (id: string, text: string) => void;
  stopSpeaking: () => void;
}

/**
 * Озвучивание ответов помощника через Web Speech Synthesis API (ru-RU).
 */
export function useVoiceOutput(): UseVoiceOutputReturn {
  const [isSpeechSupported, setIsSpeechSupported] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  useEffect(() => {
    const supported =
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      typeof SpeechSynthesisUtterance !== 'undefined';
    setIsSpeechSupported(supported);

    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const stopSpeaking = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingId(null);
  }, []);

  const toggleSpeak = useCallback(
    (id: string, text: string) => {
      if (!isSpeechSupported || typeof window === 'undefined') return;

      const wasSame = speakingId === id;
      window.speechSynthesis.cancel();

      if (wasSame) {
        setSpeakingId(null);
        return;
      }

      const cleanText = stripMarkdownForSpeech(text);
      if (!cleanText) return;

      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = 'ru-RU';
      utterance.rate = 1.0;

      const voices = window.speechSynthesis.getVoices();
      const russianVoice = voices.find((v) =>
        v.lang.toLowerCase().startsWith('ru')
      );
      if (russianVoice) {
        utterance.voice = russianVoice;
      }

      utterance.onstart = () => {
        setSpeakingId(id);
      };
      utterance.onend = () => {
        setSpeakingId((current) => (current === id ? null : current));
      };
      utterance.onerror = () => {
        setSpeakingId((current) => (current === id ? null : current));
      };

      setSpeakingId(id);
      window.speechSynthesis.speak(utterance);
    },
    [isSpeechSupported, speakingId]
  );

  return {
    isSpeechSupported,
    speakingId,
    toggleSpeak,
    stopSpeaking,
  };
}
