import { DEFAULT_LANGUAGE } from '../constants/languages.js';

const TRANSCRIPTS_KEY = 'voiceease_transcripts_v1';
const SETTINGS_KEY = 'voiceease_settings_v1';

export const FONT_SIZE_OPTIONS = [
  { id: 'normal', label: 'Default', shortLabel: 'A', scale: '100%' },
  { id: 'large', label: 'Large', shortLabel: 'A+', scale: '112.5%' },
  { id: 'xlarge', label: 'Extra Large', shortLabel: 'A++', scale: '125%' },
];

const VALID_FONT_SIZES = new Set(FONT_SIZE_OPTIONS.map((opt) => opt.id));

function normalizeTranscriptRecord(item) {
  if (!item || typeof item !== 'object') return null;
  const content = typeof item.content === 'string' ? item.content : '';
  if (!content.trim()) return null;

  const parsedDate = item.createdAt ? new Date(item.createdAt) : new Date();
  const safeCreatedAt = Number.isNaN(parsedDate.getTime())
    ? new Date().toISOString()
    : parsedDate.toISOString();

  return {
    id:
      typeof item.id === 'string' && item.id.trim()
        ? item.id
        : `tr_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    title:
      typeof item.title === 'string' && item.title.trim()
        ? item.title.trim()
        : buildTranscriptTitle(content, new Date(safeCreatedAt)),
    content,
    language:
      typeof item.language === 'string' && item.language.trim()
        ? item.language
        : DEFAULT_LANGUAGE,
    durationSeconds:
      typeof item.durationSeconds === 'number' && Number.isFinite(item.durationSeconds)
        ? Math.max(0, item.durationSeconds)
        : 0,
    wordCount:
      typeof item.wordCount === 'number' && Number.isFinite(item.wordCount)
        ? Math.max(0, item.wordCount)
        : countWords(content),
    createdAt: safeCreatedAt,
    updatedAt:
      typeof item.updatedAt === 'string' && !Number.isNaN(new Date(item.updatedAt).getTime())
        ? item.updatedAt
        : safeCreatedAt,
  };
}

export function loadTranscripts() {
  try {
    const raw = window.localStorage.getItem(TRANSCRIPTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(normalizeTranscriptRecord).filter(Boolean);
  } catch {
    return [];
  }
}

export function saveTranscripts(transcripts) {
  try {
    window.localStorage.setItem(TRANSCRIPTS_KEY, JSON.stringify(transcripts));
    return true;
  } catch {
    return false;
  }
}

export function loadSettings() {
  const defaults = {
    language: DEFAULT_LANGUAGE,
    autoSaveOnStop: true,
    fontSize: 'normal',
    highContrast: false,
  };

  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return defaults;
    return {
      language:
        typeof parsed.language === 'string' && parsed.language.trim()
          ? parsed.language
          : DEFAULT_LANGUAGE,
      autoSaveOnStop:
        typeof parsed.autoSaveOnStop === 'boolean' ? parsed.autoSaveOnStop : true,
      fontSize: VALID_FONT_SIZES.has(parsed.fontSize) ? parsed.fontSize : 'normal',
      highContrast: Boolean(parsed.highContrast),
    };
  } catch {
    return defaults;
  }
}

export function saveSettings(settings) {
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    return true;
  } catch {
    return false;
  }
}

export function toLocalDateKey(dateInput) {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(date.getTime())) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function matchesDateFilter(createdAt, dateFilter = 'all', customDate = '', now = new Date()) {
  if (!dateFilter || dateFilter === 'all') return true;

  const itemDate = new Date(createdAt);
  if (Number.isNaN(itemDate.getTime())) return false;

  if (dateFilter === 'custom') {
    if (!customDate) return true;
    return toLocalDateKey(itemDate) === customDate;
  }

  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (dateFilter === 'today') {
    return itemDate >= startOfToday;
  }

  if (dateFilter === '7d') {
    const sevenDaysAgo = new Date(startOfToday);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    return itemDate >= sevenDaysAgo;
  }

  if (dateFilter === '30d') {
    const thirtyDaysAgo = new Date(startOfToday);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 29);
    return itemDate >= thirtyDaysAgo;
  }

  return true;
}

export function countWords(text) {
  if (!text || !text.trim()) return 0;
  return text.trim().split(/\s+/).length;
}

export function formatDuration(totalSeconds) {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds || 0));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;

  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function buildTranscriptTitle(text, date = new Date()) {
  const cleaned = (text || '').trim().replace(/\s+/g, ' ');
  if (cleaned) {
    const words = cleaned.split(' ').slice(0, 6).join(' ');
    return cleaned.split(' ').length > 6 ? `${words}...` : words;
  }
  return `Transcript – ${date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })}`;
}
