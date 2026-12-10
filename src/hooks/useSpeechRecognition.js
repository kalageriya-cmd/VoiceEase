import { useCallback, useEffect, useRef, useState } from 'react';
import { DEFAULT_LANGUAGE } from '../constants/languages';

function getSpeechRecognitionConstructor() {
  if (typeof window === 'undefined') return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

function joinTranscriptSegments(base, addition) {
  const cleanBase = (base || '').trimEnd();
  const cleanAdd = (addition || '').trim();
  if (!cleanBase) return cleanAdd;
  if (!cleanAdd) return cleanBase;
  return `${cleanBase} ${cleanAdd}`;
}

function mapSpeechError(errorCode) {
  switch (errorCode) {
    case 'not-allowed':
    case 'service-not-allowed':
      return {
        code: 'not-allowed',
        title: 'Microphone access denied',
        message:
          'VoiceEase does not have permission to use your microphone. Please allow microphone access in your browser site settings and try again.',
        fatal: true,
      };
    case 'audio-capture':
      return {
        code: 'audio-capture',
        title: 'No microphone found',
        message:
          'No working microphone was detected. Connect or enable an audio input device and try again.',
        fatal: true,
      };
    case 'network':
      return {
        code: 'network',
        title: 'Speech service network error',
        message:
          'Your browser speech recognition service encountered a network issue. Check your internet connection and try again.',
        fatal: true,
      };
    case 'no-speech':
      return {
        code: 'no-speech',
        title: 'No speech detected',
        message: 'Listening is active, but no speech was detected recently. Speak closer to your microphone.',
        fatal: false,
      };
    case 'language-not-supported':
      return {
        code: 'language-not-supported',
        title: 'Language not supported by browser',
        message:
          'Your current browser or device speech engine does not support recognition in the selected language. Switch to a supported language (such as English US/UK) or type/edit directly below.',
        fatal: true,
      };
    case 'aborted':
      return null;
    default:
      return {
        code: errorCode || 'unknown',
        title: 'Speech recognition error',
        message: `An unexpected speech recognition issue occurred (${errorCode || 'unknown'}).`,
        fatal: true,
      };
  }
}

export function useSpeechRecognition({ language = DEFAULT_LANGUAGE } = {}) {
  const SpeechRecognitionAPI = getSpeechRecognitionConstructor();
  const isSupported = Boolean(SpeechRecognitionAPI);

  const [status, setStatus] = useState('idle'); // 'idle' | 'starting' | 'listening' | 'paused' | 'error'
  const [finalTranscript, setFinalTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [error, setError] = useState(null);
  const [permissionState, setPermissionState] = useState('unknown'); // 'unknown' | 'prompt' | 'granted' | 'denied'
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const recognitionRef = useRef(null);
  const statusRef = useRef('idle');
  const languageRef = useRef(language);
  const committedTextRef = useRef('');
  const sessionFinalRef = useRef('');
  const lastRestartTimestampsRef = useRef([]);
  const intentionalStopRef = useRef(false);
  const timerRef = useRef(null);

  languageRef.current = language;

  const updateStatus = useCallback((nextStatus) => {
    statusRef.current = nextStatus;
    setStatus(nextStatus);
  }, []);

  // Inspect initial microphone permission state if browser supports Permissions API
  useEffect(() => {
    let isMounted = true;
    async function checkMicPermission() {
      if (!navigator?.permissions?.query) return;
      try {
        const perm = await navigator.permissions.query({ name: 'microphone' });
        if (!isMounted) return;
        setPermissionState(perm.state);
        perm.onchange = () => {
          if (isMounted) {
            setPermissionState(perm.state);
            if (perm.state === 'granted') {
              setError((prev) => (prev?.code === 'not-allowed' ? null : prev));
            }
          }
        };
      } catch {
        // Firefox / Safari may not support querying 'microphone'
      }
    }
    checkMicPermission();
    return () => {
      isMounted = false;
    };
  }, []);

  // Elapsed timer ticks only while actively listening
  useEffect(() => {
    if (status === 'listening') {
      timerRef.current = window.setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    } else if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }

    return () => {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [status]);

  const commitSessionFinal = useCallback(() => {
    if (sessionFinalRef.current) {
      committedTextRef.current = joinTranscriptSegments(
        committedTextRef.current,
        sessionFinalRef.current
      );
      sessionFinalRef.current = '';
      setFinalTranscript(committedTextRef.current);
    }
  }, []);

  const stopRecognitionInstance = useCallback(() => {
    const rec = recognitionRef.current;
    if (rec) {
      try {
        rec.onresult = null;
        rec.onerror = null;
        rec.onend = null;
        rec.onstart = null;
        rec.stop();
      } catch {
        // Ignore already-stopped instance
      }
      recognitionRef.current = null;
    }
  }, []);

  const launchRecognitionSession = useCallback(() => {
    const API = getSpeechRecognitionConstructor();
    if (!API) return;

    stopRecognitionInstance();

    const recognition = new API();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognition.lang = languageRef.current;

    recognition.onstart = () => {
      intentionalStopRef.current = false;
      setPermissionState('granted');
      setError(null);
      updateStatus('listening');
    };

    recognition.onresult = (event) => {
      let finalizedInSession = '';
      let interimInSession = '';

      for (let i = 0; i < event.results.length; i += 1) {
        const result = event.results[i];
        const transcriptPiece = result[0]?.transcript || '';
        if (result.isFinal) {
          finalizedInSession = joinTranscriptSegments(finalizedInSession, transcriptPiece);
        } else {
          interimInSession = joinTranscriptSegments(interimInSession, transcriptPiece);
        }
      }

      sessionFinalRef.current = finalizedInSession;
      setFinalTranscript(
        joinTranscriptSegments(committedTextRef.current, finalizedInSession)
      );
      setInterimTranscript(interimInSession);
      setError((prev) => (prev?.code === 'no-speech' ? null : prev));
    };

    recognition.onerror = (event) => {
      const mapped = mapSpeechError(event.error);
      if (!mapped) return;

      if (mapped.code === 'not-allowed') {
        setPermissionState('denied');
      }

      if (!mapped.fatal) {
        // Non-fatal e.g. no-speech: keep listening if active
        setError(mapped);
        return;
      }

      intentionalStopRef.current = true;
      commitSessionFinal();
      setInterimTranscript('');
      setError(mapped);
      updateStatus('error');
      stopRecognitionInstance();
    };

    recognition.onend = () => {
      commitSessionFinal();
      setInterimTranscript('');
      recognitionRef.current = null;

      if (intentionalStopRef.current) {
        intentionalStopRef.current = false;
        return;
      }

      // If browser stopped unexpectedly while user is still in 'listening' state, auto-restart cleanly
      if (statusRef.current === 'listening') {
        const now = Date.now();
        lastRestartTimestampsRef.current = lastRestartTimestampsRef.current.filter(
          (ts) => now - ts < 3000
        );
        if (lastRestartTimestampsRef.current.length < 3) {
          lastRestartTimestampsRef.current.push(now);
          try {
            launchRecognitionSession();
            return;
          } catch {
            // Fall through to idle
          }
        }
        updateStatus('idle');
      }
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch (err) {
      setError({
        code: 'start-failed',
        title: 'Could not start speech recognition',
        message: err?.message || 'Unable to start the speech recognition engine.',
        fatal: true,
      });
      updateStatus('error');
    }
  }, [commitSessionFinal, stopRecognitionInstance, updateStatus]);

  const requestMicrophoneAccess = useCallback(async () => {
    if (!navigator?.mediaDevices?.getUserMedia) {
      return { ok: true };
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((track) => track.stop());
      setPermissionState('granted');
      return { ok: true };
    } catch (err) {
      const name = err?.name || '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') {
        setPermissionState('denied');
        return {
          ok: false,
          error: mapSpeechError('not-allowed'),
        };
      }
      if (name === 'NotFoundError' || name === 'DevicesNotFoundError' || name === 'NotReadableError') {
        return {
          ok: false,
          error: mapSpeechError('audio-capture'),
        };
      }
      return { ok: true };
    }
  }, []);

  const start = useCallback(
    async ({ resetTimer = false } = {}) => {
      if (!isSupported) {
        setError({
          code: 'unsupported',
          title: 'Browser not supported',
          message:
            'Your current browser does not support the Web Speech API. Try Google Chrome, Microsoft Edge, or Safari.',
          fatal: true,
        });
        updateStatus('error');
        return false;
      }

      if (statusRef.current === 'listening' || statusRef.current === 'starting') {
        return true;
      }

      if (resetTimer) {
        setElapsedSeconds(0);
      }

      setError(null);
      updateStatus('starting');

      const micCheck = await requestMicrophoneAccess();
      if (!micCheck.ok) {
        setError(micCheck.error);
        updateStatus('error');
        return false;
      }

      launchRecognitionSession();
      return true;
    },
    [isSupported, launchRecognitionSession, requestMicrophoneAccess, updateStatus]
  );

  const pause = useCallback(() => {
    if (statusRef.current !== 'listening' && statusRef.current !== 'starting') return;
    intentionalStopRef.current = true;
    commitSessionFinal();
    setInterimTranscript('');
    stopRecognitionInstance();
    updateStatus('paused');
  }, [commitSessionFinal, stopRecognitionInstance, updateStatus]);

  const resume = useCallback(() => {
    return start({ resetTimer: false });
  }, [start]);

  const stop = useCallback(() => {
    intentionalStopRef.current = true;
    commitSessionFinal();
    setInterimTranscript('');
    stopRecognitionInstance();
    updateStatus('idle');
  }, [commitSessionFinal, stopRecognitionInstance, updateStatus]);

  const clear = useCallback(() => {
    const wasListening = statusRef.current === 'listening';
    if (wasListening) {
      intentionalStopRef.current = true;
      stopRecognitionInstance();
    }
    committedTextRef.current = '';
    sessionFinalRef.current = '';
    setFinalTranscript('');
    setInterimTranscript('');
    setElapsedSeconds(0);
    setError(null);
    if (wasListening) {
      updateStatus('starting');
      launchRecognitionSession();
    } else if (statusRef.current === 'paused' || statusRef.current === 'error') {
      updateStatus('idle');
    }
  }, [launchRecognitionSession, stopRecognitionInstance, updateStatus]);

  const setManualTranscript = useCallback((nextText) => {
    committedTextRef.current = nextText;
    sessionFinalRef.current = '';
    setFinalTranscript(nextText);
  }, []);

  // Restart seamlessly with the new language if language changes mid-recording,
  // and clear prior language-not-supported errors when the user picks another language.
  const prevLanguageRef = useRef(language);
  useEffect(() => {
    if (prevLanguageRef.current === language) return;
    prevLanguageRef.current = language;
    setError((prev) => {
      if (prev?.code === 'language-not-supported') {
        if (statusRef.current === 'error') {
          updateStatus('idle');
        }
        return null;
      }
      return prev;
    });
    if (statusRef.current === 'listening') {
      intentionalStopRef.current = true;
      commitSessionFinal();
      setInterimTranscript('');
      stopRecognitionInstance();
      launchRecognitionSession();
    }
  }, [language, commitSessionFinal, launchRecognitionSession, stopRecognitionInstance, updateStatus]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      intentionalStopRef.current = true;
      stopRecognitionInstance();
    };
  }, [stopRecognitionInstance]);

  const fullTranscript = joinTranscriptSegments(finalTranscript, interimTranscript);

  return {
    isSupported,
    status,
    isListening: status === 'listening',
    isPaused: status === 'paused',
    isStarting: status === 'starting',
    finalTranscript,
    interimTranscript,
    fullTranscript,
    error,
    permissionState,
    elapsedSeconds,
    start,
    pause,
    resume,
    stop,
    clear,
    setManualTranscript,
    dismissError: () => setError(null),
  };
}
