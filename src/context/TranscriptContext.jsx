import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  buildTranscriptTitle,
  countWords,
  FONT_SIZE_OPTIONS,
  loadSettings,
  loadTranscripts,
  saveSettings,
  saveTranscripts,
} from '../utils/storage';

const TranscriptContext = createContext(null);

export function TranscriptProvider({ children }) {
  const [transcripts, setTranscripts] = useState(() => loadTranscripts());
  const [settings, setSettings] = useState(() => loadSettings());
  const [storageError, setStorageError] = useState('');

  useEffect(() => {
    const ok = saveTranscripts(transcripts);
    if (!ok) {
      setStorageError(
        'Could not save transcripts to browser storage. Your storage may be full or restricted.'
      );
    }
  }, [transcripts]);

  useEffect(() => {
    const ok = saveSettings(settings);
    if (!ok) {
      setStorageError(
        'Could not save preferences to browser storage. Your storage may be full or restricted.'
      );
    }
  }, [settings]);

  // Apply global accessibility preferences to root document
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    const matchedSize = FONT_SIZE_OPTIONS.find((opt) => opt.id === settings.fontSize);
    root.dataset.fontSize = settings.fontSize || 'normal';
    root.style.fontSize = matchedSize ? matchedSize.scale : '100%';
    root.classList.toggle('high-contrast', Boolean(settings.highContrast));
  }, [settings.fontSize, settings.highContrast]);

  const setLanguage = useCallback((language) => {
    setSettings((prev) => ({ ...prev, language }));
  }, []);

  const setFontSize = useCallback((fontSize) => {
    setSettings((prev) => ({ ...prev, fontSize }));
  }, []);

  const setHighContrast = useCallback((highContrast) => {
    setSettings((prev) => ({ ...prev, highContrast: Boolean(highContrast) }));
  }, []);

  const toggleHighContrast = useCallback(() => {
    setSettings((prev) => ({ ...prev, highContrast: !prev.highContrast }));
  }, []);

  const clearStorageError = useCallback(() => {
    setStorageError('');
  }, []);

  const addTranscript = useCallback(
    ({ title, content, language, durationSeconds = 0 }) => {
      const cleanedContent = (content || '').trim();
      if (!cleanedContent) return null;

      const nowIso = new Date().toISOString();
      const newEntry = {
        id:
          typeof crypto !== 'undefined' && crypto.randomUUID
            ? crypto.randomUUID()
            : `tr_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        title: (title || '').trim() || buildTranscriptTitle(cleanedContent),
        content: cleanedContent,
        language: language || settings.language,
        durationSeconds,
        wordCount: countWords(cleanedContent),
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      setTranscripts((prev) => [newEntry, ...prev]);
      return newEntry;
    },
    [settings.language]
  );

  const updateTranscript = useCallback((id, updates) => {
    setTranscripts((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextContent =
          typeof updates.content === 'string' ? updates.content : item.content;
        const nextTitle =
          typeof updates.title === 'string'
            ? updates.title.trim() || buildTranscriptTitle(nextContent, new Date(item.createdAt))
            : item.title;
        return {
          ...item,
          ...updates,
          title: nextTitle,
          content: nextContent,
          wordCount: countWords(nextContent),
          updatedAt: new Date().toISOString(),
        };
      })
    );
  }, []);

  const deleteTranscript = useCallback((id) => {
    setTranscripts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearAllTranscripts = useCallback(() => {
    setTranscripts([]);
  }, []);

  const stats = useMemo(() => {
    const totalCount = transcripts.length;
    const totalWords = transcripts.reduce(
      (sum, item) => sum + (item.wordCount ?? countWords(item.content)),
      0
    );
    const totalSeconds = transcripts.reduce(
      (sum, item) => sum + (item.durationSeconds || 0),
      0
    );
    const languagesUsed = new Set(transcripts.map((item) => item.language).filter(Boolean)).size;

    let mostRecentLanguage = null;
    if (transcripts.length > 0) {
      const latest = transcripts.reduce((newest, current) => {
        const newestTime = new Date(newest.createdAt).getTime() || 0;
        const currentTime = new Date(current.createdAt).getTime() || 0;
        return currentTime > newestTime ? current : newest;
      }, transcripts[0]);
      mostRecentLanguage = latest?.language || null;
    }

    return {
      totalCount,
      totalWords,
      totalSeconds,
      languagesUsed,
      mostRecentLanguage,
    };
  }, [transcripts]);

  const value = useMemo(
    () => ({
      transcripts,
      language: settings.language,
      autoSaveOnStop: settings.autoSaveOnStop,
      fontSize: settings.fontSize,
      highContrast: settings.highContrast,
      setLanguage,
      setFontSize,
      setHighContrast,
      toggleHighContrast,
      storageError,
      clearStorageError,
      addTranscript,
      updateTranscript,
      deleteTranscript,
      clearAllTranscripts,
      stats,
    }),
    [
      transcripts,
      settings.language,
      settings.autoSaveOnStop,
      settings.fontSize,
      settings.highContrast,
      setLanguage,
      setFontSize,
      setHighContrast,
      toggleHighContrast,
      storageError,
      clearStorageError,
      addTranscript,
      updateTranscript,
      deleteTranscript,
      clearAllTranscripts,
      stats,
    ]
  );

  return <TranscriptContext.Provider value={value}>{children}</TranscriptContext.Provider>;
}

export function useTranscripts() {
  const ctx = useContext(TranscriptContext);
  if (!ctx) {
    throw new Error('useTranscripts must be used within a TranscriptProvider');
  }
  return ctx;
}
