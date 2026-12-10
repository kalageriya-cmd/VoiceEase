import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookmarkCheck,
  Check,
  Copy,
  Download,
  History,
  Mic,
  Pause,
  Play,
  Save,
  Square,
  Trash2,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { Button } from '../components/common/Button';
import { LanguageSelect } from '../components/common/LanguageSelect';
import { StatusBadge } from '../components/common/StatusBadge';
import { WaveformIndicator } from '../components/transcription/WaveformIndicator';
import { BrowserNotice } from '../components/transcription/BrowserNotice';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { useTranscripts } from '../context/TranscriptContext';
import { buildTranscriptTitle, countWords, formatDuration } from '../utils/storage';
import { copyTextToClipboard, downloadTranscriptAsTxt } from '../utils/exportTxt';
import { DEFAULT_LANGUAGE, getLanguageMeta } from '../constants/languages';

export function LiveTranscriptionPage() {
  const { language, setLanguage, autoSaveOnStop, addTranscript, updateTranscript } = useTranscripts();
  const {
    isSupported,
    status,
    isListening,
    isPaused,
    isStarting,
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
    dismissError,
  } = useSpeechRecognition({ language });

  const [sessionTitle, setSessionTitle] = useState('');
  const [savedTranscriptId, setSavedTranscriptId] = useState(null);
  const [saveFeedback, setSaveFeedback] = useState('');
  const [copied, setCopied] = useState(false);

  const liveBoxRef = useRef(null);
  const prevStatusRef = useRef(status);
  const lastSavedTextRef = useRef('');
  const feedbackTimerRef = useRef(null);

  // Auto-scroll live transcript panel when listening
  useEffect(() => {
    if (isListening && liveBoxRef.current) {
      liveBoxRef.current.scrollTop = liveBoxRef.current.scrollHeight;
    }
  }, [fullTranscript, isListening]);

  const wordCount = countWords(fullTranscript);
  const charCount = fullTranscript.length;
  const hasText = Boolean(fullTranscript.trim());
  const activeLangMeta = getLanguageMeta(language);

  const showFeedback = useCallback((message) => {
    setSaveFeedback(message);
    if (feedbackTimerRef.current) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = window.setTimeout(() => {
      setSaveFeedback('');
      feedbackTimerRef.current = null;
    }, 2500);
  }, []);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  const persistSession = useCallback(
    (textToSave) => {
      const clean = (textToSave || '').trim();
      if (!clean) return null;

      const resolvedTitle = sessionTitle.trim() || buildTranscriptTitle(clean);
      if (savedTranscriptId) {
        updateTranscript(savedTranscriptId, {
          title: resolvedTitle,
          content: clean,
          language,
          durationSeconds: elapsedSeconds,
        });
        lastSavedTextRef.current = clean;
        showFeedback('Transcript updated in History');
        return savedTranscriptId;
      }

      const created = addTranscript({
        title: resolvedTitle,
        content: clean,
        language,
        durationSeconds: elapsedSeconds,
      });
      if (created) {
        setSavedTranscriptId(created.id);
        lastSavedTextRef.current = clean;
        if (!sessionTitle.trim()) {
          setSessionTitle(created.title);
        }
        showFeedback('Saved to History');
        return created.id;
      }
      return null;
    },
    [
      addTranscript,
      elapsedSeconds,
      language,
      savedTranscriptId,
      sessionTitle,
      showFeedback,
      updateTranscript,
    ]
  );

  // Auto-save completed transcript if speech recognition finishes unexpectedly
  useEffect(() => {
    const prevStatus = prevStatusRef.current;
    prevStatusRef.current = status;

    const endedUnexpectedly =
      (prevStatus === 'listening' || prevStatus === 'starting') &&
      (status === 'idle' || status === 'error');

    if (
      endedUnexpectedly &&
      autoSaveOnStop &&
      finalTranscript.trim() &&
      finalTranscript.trim() !== lastSavedTextRef.current
    ) {
      persistSession(finalTranscript);
    }
  }, [autoSaveOnStop, finalTranscript, persistSession, status]);

  const handleStart = async () => {
    setSaveFeedback('');
    await start({ resetTimer: !hasText });
  };

  const handleStopAndSave = () => {
    const textSnapshot = fullTranscript;
    stop();
    if (autoSaveOnStop && textSnapshot.trim()) {
      persistSession(textSnapshot);
    }
  };

  const handleManualSave = () => {
    persistSession(fullTranscript);
  };

  const handleClear = () => {
    clear();
    setSessionTitle('');
    setSavedTranscriptId(null);
    lastSavedTextRef.current = '';
    setSaveFeedback('');
    setCopied(false);
  };

  const handleCopy = async () => {
    if (!hasText) return;
    const ok = await copyTextToClipboard(fullTranscript);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownloadTxt = () => {
    if (!hasText) return;
    downloadTranscriptAsTxt({
      title: sessionTitle.trim() || buildTranscriptTitle(fullTranscript),
      content: fullTranscript,
      language,
      durationSeconds: elapsedSeconds,
    });
  };

  const badgeStatus = !isSupported ? 'unsupported' : status;

  return (
    <AppShell
      title="Live Transcription"
      subtitle="Speak into your microphone to convert speech to text in real time"
      actions={
        <Button to="/history" variant="secondary" size="sm">
          <History className="w-4 h-4" aria-hidden="true" />
          <span className="hidden sm:inline">View History</span>
        </Button>
      }
    >
      <div className="space-y-6">
        {/* Browser Support & Mic Permission Alert */}
        <BrowserNotice
          isSupported={isSupported}
          error={error}
          permissionState={permissionState}
          onRetry={() => start({ resetTimer: false })}
          onDismiss={dismissError}
          onSwitchFallbackLanguage={() => setLanguage(DEFAULT_LANGUAGE)}
        />

        {/* Recording Studio Control Card */}
        <section
          aria-label="Microphone controls"
          className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-5 sm:p-7"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            {/* Mic Indicator + Status */}
            <div className="flex items-center gap-4">
              <div className="relative flex items-center justify-center shrink-0">
                {isListening && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 rounded-2xl bg-indigo-500/30 animate-pulse-ring"
                  />
                )}
                <div
                  className={`relative w-14 h-14 rounded-2xl flex items-center justify-center transition-colors shadow-sm ${
                    isListening
                      ? 'bg-indigo-600 text-white'
                      : isPaused
                        ? 'bg-amber-500 text-white'
                        : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  <Mic className="w-6 h-6" aria-hidden="true" />
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <StatusBadge status={badgeStatus} />
                  <span className="text-sm font-semibold text-slate-700 tabular-nums">
                    {formatDuration(elapsedSeconds)}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 mt-1.5">
                  {isListening
                    ? `Capturing audio in ${activeLangMeta.label}`
                    : isPaused
                      ? 'Session paused. Resume speaking or edit text below.'
                      : 'Press Start Recording to begin real-time speech recognition.'}
                </p>
              </div>
            </div>

            {/* Waveform & Language */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="hidden sm:flex items-center px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200/80">
                <WaveformIndicator active={isListening} paused={isPaused} />
              </div>
              <div className="w-full sm:w-64">
                <LanguageSelect
                  id="live-language-select"
                  value={language}
                  onChange={setLanguage}
                  label="Recognition language"
                  hideLabel
                />
              </div>
            </div>
          </div>

          {/* Primary Transport Controls */}
          <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              {!isListening && !isPaused && (
                <Button
                  variant="primary"
                  size="md"
                  onClick={handleStart}
                  disabled={!isSupported || isStarting}
                >
                  <Mic className="w-4 h-4" aria-hidden="true" />
                  {isStarting ? 'Connecting...' : 'Start Recording'}
                </Button>
              )}

              {isListening && (
                <Button variant="warning" size="md" onClick={pause}>
                  <Pause className="w-4 h-4" aria-hidden="true" />
                  Pause
                </Button>
              )}

              {isPaused && (
                <Button variant="primary" size="md" onClick={resume} disabled={isStarting}>
                  <Play className="w-4 h-4" aria-hidden="true" />
                  Resume
                </Button>
              )}

              {(isListening || isPaused) && (
                <Button variant="danger" size="md" onClick={handleStopAndSave}>
                  <Square className="w-4 h-4" aria-hidden="true" />
                  Stop
                </Button>
              )}
            </div>

            {/* Utility Controls */}
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={handleManualSave}
                disabled={!hasText}
              >
                {savedTranscriptId ? (
                  <BookmarkCheck className="w-4 h-4 text-indigo-600" aria-hidden="true" />
                ) : (
                  <Save className="w-4 h-4" aria-hidden="true" />
                )}
                {savedTranscriptId ? 'Update Saved' : 'Save'}
              </Button>

              <Button
                variant="secondary"
                size="sm"
                onClick={handleCopy}
                disabled={!hasText}
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" aria-hidden="true" />
                    Copy Text
                  </>
                )}
              </Button>

              <Button
                variant="secondary"
                size="sm"
                onClick={handleDownloadTxt}
                disabled={!hasText}
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                Download TXT
              </Button>

              <Button
                variant="dangerOutline"
                size="sm"
                onClick={handleClear}
                disabled={!hasText && elapsedSeconds === 0 && !sessionTitle}
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
                Clear Text
              </Button>
            </div>
          </div>
        </section>

        {/* Live Transcript Workspace */}
        <section
          aria-label="Live transcription output"
          className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden"
        >
          <div className="px-5 sm:px-7 py-4 bg-slate-50/80 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex-1 min-w-0">
              <label htmlFor="session-title-input" className="sr-only">
                Transcript title
              </label>
              <input
                id="session-title-input"
                type="text"
                value={sessionTitle}
                onChange={(e) => setSessionTitle(e.target.value)}
                placeholder="Untitled transcript (auto-named on save)"
                className="w-full bg-transparent text-sm sm:text-base font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-3 text-xs font-medium text-slate-500 shrink-0">
              {saveFeedback && (
                <span
                  role="status"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200"
                >
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  {saveFeedback}
                </span>
              )}
              <span className="tabular-nums">{wordCount} words</span>
              <span aria-hidden="true">•</span>
              <span className="tabular-nums">{charCount} chars</span>
            </div>
          </div>

          <div className="p-5 sm:p-7">
            {isListening || isStarting ? (
              <div
                ref={liveBoxRef}
                role="region"
                aria-label="Real-time transcript"
                aria-live="polite"
                className="min-h-[300px] max-h-[460px] overflow-y-auto rounded-2xl bg-slate-50/70 border border-indigo-100 p-5 text-base sm:text-lg leading-relaxed text-slate-800 whitespace-pre-wrap"
              >
                {finalTranscript || interimTranscript ? (
                  <>
                    <span>{finalTranscript}</span>
                    {interimTranscript && (
                      <span className="text-indigo-600/85 italic">
                        {finalTranscript ? ' ' : ''}
                        {interimTranscript}
                      </span>
                    )}
                  </>
                ) : (
                  <span className="text-slate-400">
                    Listening... Start speaking clearly into your microphone.
                  </span>
                )}
              </div>
            ) : (
              <div>
                <label htmlFor="transcript-editor" className="sr-only">
                  Transcript text
                </label>
                <textarea
                  id="transcript-editor"
                  value={finalTranscript}
                  onChange={(e) => setManualTranscript(e.target.value)}
                  placeholder="Click Start Recording above and speak naturally. Your words will appear here in real time—or type directly when paused or idle."
                  rows={11}
                  className="w-full min-h-[300px] rounded-2xl bg-slate-50/60 border border-slate-200 p-5 text-base sm:text-lg leading-relaxed text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/15 resize-y transition-colors"
                />
              </div>
            )}

            <p className="mt-3 text-xs text-slate-500 flex flex-wrap items-center justify-between gap-2">
              <span>
                Tip: Stopping a recording automatically saves your transcript to local History.
              </span>
              <span>
                {activeLangMeta.label} ({activeLangMeta.code})
                {activeLangMeta.note ? ` • ${activeLangMeta.note}` : ''}
              </span>
            </p>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
