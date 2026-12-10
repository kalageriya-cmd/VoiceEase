import { getLanguageMeta } from '../constants/languages';
import { formatDuration } from './storage';

export function downloadTranscriptAsTxt({
  title = 'VoiceEase Transcript',
  content = '',
  language = 'en-US',
  createdAt,
  durationSeconds = 0,
}) {
  const langMeta = getLanguageMeta(language);
  const timestamp = createdAt ? new Date(createdAt).toLocaleString() : new Date().toLocaleString();

  const headerLines = [
    `VoiceEase – Speech-to-Text Transcript`,
    `Title: ${title}`,
    `Date: ${timestamp}`,
    `Language: ${langMeta.label} (${langMeta.code})`,
    durationSeconds > 0 ? `Duration: ${formatDuration(durationSeconds)}` : null,
    `----------------------------------------`,
    '',
  ].filter((line) => line !== null);

  const fileBody = `${headerLines.join('\n')}${content.trim()}\n`;
  const blob = new Blob([fileBody], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const safeFileName =
    (title || 'voiceease-transcript')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'voiceease-transcript';

  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${safeFileName}.txt`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export async function copyTextToClipboard(text) {
  if (!text) return false;

  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall back to execCommand below
    }
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
