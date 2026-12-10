import { Globe } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../../constants/languages';

export function LanguageSelect({
  id = 'language-select',
  value,
  onChange,
  label = 'Recognition language',
  hideLabel = false,
  disabled = false,
  className = '',
}) {
  return (
    <div className={className}>
      {!hideLabel && (
        <label
          htmlFor={id}
          className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5"
        >
          {label}
        </label>
      )}
      <div className="relative">
        <Globe
          className="w-4 h-4 text-slate-400 pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2"
          aria-hidden="true"
        />
        <select
          id={id}
          aria-label={hideLabel ? label : undefined}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className="w-full appearance-none bg-white border border-slate-200 hover:border-slate-300 rounded-xl pl-10 pr-9 py-2.5 text-sm font-medium text-slate-800 shadow-xs transition-colors focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:bg-slate-100 disabled:text-slate-500 cursor-pointer"
        >
          {SUPPORTED_LANGUAGES.map((lang) => (
            <option key={lang.code} value={lang.code}>
              {lang.label} — {lang.native}
            </option>
          ))}
        </select>
        <svg
          className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
            clipRule="evenodd"
          />
        </svg>
      </div>
    </div>
  );
}
