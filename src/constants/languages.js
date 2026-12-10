export const SUPPORTED_LANGUAGES = [
  { code: 'en-US', label: 'English (United States)', shortLabel: 'English (US)', native: 'English', note: 'Broadly supported across Web Speech API browsers.' },
  { code: 'en-GB', label: 'English (United Kingdom)', shortLabel: 'English (UK)', native: 'English', note: 'Broadly supported across Web Speech API browsers.' },
  { code: 'en-IN', label: 'English (India)', shortLabel: 'English (IN)', native: 'English', note: 'Broadly supported in Chromium-based browsers.' },
  { code: 'hi-IN', label: 'Hindi (India)', shortLabel: 'Hindi', native: 'हिन्दी', note: 'Browser and OS speech engine support varies by platform.' },
  { code: 'kn-IN', label: 'Kannada (India)', shortLabel: 'Kannada', native: 'ಕನ್ನಡ', note: 'Requires browser/OS speech engine support (may require Chrome online recognition).' },
  { code: 'ta-IN', label: 'Tamil (India)', shortLabel: 'Tamil', native: 'தமிழ்', note: 'Requires browser/OS speech engine support (may require Chrome online recognition).' },
  { code: 'es-ES', label: 'Spanish (Spain)', shortLabel: 'Spanish (ES)', native: 'Español', note: 'Broadly supported across Web Speech API browsers.' },
  { code: 'es-MX', label: 'Spanish (Mexico)', shortLabel: 'Spanish (MX)', native: 'Español', note: 'Broadly supported in Chromium-based browsers.' },
  { code: 'fr-FR', label: 'French (France)', shortLabel: 'French', native: 'Français', note: 'Broadly supported across Web Speech API browsers.' },
  { code: 'de-DE', label: 'German (Germany)', shortLabel: 'German', native: 'Deutsch', note: 'Broadly supported across Web Speech API browsers.' },
  { code: 'it-IT', label: 'Italian (Italy)', shortLabel: 'Italian', native: 'Italiano', note: 'Broadly supported across Web Speech API browsers.' },
  { code: 'pt-BR', label: 'Portuguese (Brazil)', shortLabel: 'Portuguese (BR)', native: 'Português', note: 'Broadly supported across Web Speech API browsers.' },
  { code: 'ja-JP', label: 'Japanese (Japan)', shortLabel: 'Japanese', native: '日本語', note: 'Browser and OS speech engine support varies by platform.' },
  { code: 'ko-KR', label: 'Korean (South Korea)', shortLabel: 'Korean', native: '한국어', note: 'Browser and OS speech engine support varies by platform.' },
  { code: 'zh-CN', label: 'Chinese (Mandarin, Simplified)', shortLabel: 'Chinese (CN)', native: '中文', note: 'Browser and OS speech engine support varies by platform.' },
  { code: 'ar-SA', label: 'Arabic (Saudi Arabia)', shortLabel: 'Arabic', native: 'العربية', note: 'Browser and OS speech engine support varies by platform.' },
  { code: 'nl-NL', label: 'Dutch (Netherlands)', shortLabel: 'Dutch', native: 'Nederlands', note: 'Broadly supported in Chromium-based browsers.' },
  { code: 'ru-RU', label: 'Russian (Russia)', shortLabel: 'Russian', native: 'Русский', note: 'Browser and OS speech engine support varies by platform.' },
];

export const DEFAULT_LANGUAGE = 'en-US';

export function getLanguageMeta(code) {
  return (
    SUPPORTED_LANGUAGES.find((lang) => lang.code === code) || {
      code,
      label: code,
      shortLabel: code,
      native: code,
    }
  );
}
