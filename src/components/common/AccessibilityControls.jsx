import { Contrast, Type } from 'lucide-react';
import { useTranscripts } from '../../context/TranscriptContext';
import { FONT_SIZE_OPTIONS } from '../../utils/storage';

export function AccessibilityControls({ className = '' }) {
  const { fontSize, setFontSize, highContrast, toggleHighContrast } = useTranscripts();

  return (
    <div
      className={`rounded-xl bg-slate-50 border border-slate-200/80 p-3 space-y-3 ${className}`}
      aria-label="Accessibility display settings"
    >
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
            <Type className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
            Text Size
          </span>
          <span className="text-[11px] font-medium text-slate-500">
            {FONT_SIZE_OPTIONS.find((opt) => opt.id === fontSize)?.label || 'Default'}
          </span>
        </div>

        <div
          role="group"
          aria-label="Adjustable font size"
          className="grid grid-cols-3 gap-1.5"
        >
          {FONT_SIZE_OPTIONS.map((option) => {
            const active = fontSize === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setFontSize(option.id)}
                aria-pressed={active}
                aria-label={`Set font size to ${option.label} (${option.scale})`}
                className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {option.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      <div className="pt-2.5 border-t border-slate-200/70">
        <button
          type="button"
          role="switch"
          aria-checked={highContrast}
          onClick={toggleHighContrast}
          aria-label="Toggle high contrast mode"
          className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
            highContrast
              ? 'bg-slate-900 text-white'
              : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
          }`}
        >
          <span className="inline-flex items-center gap-1.5">
            <Contrast className="w-3.5 h-3.5" aria-hidden="true" />
            High Contrast
          </span>
          <span
            className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
              highContrast ? 'bg-white text-slate-900' : 'bg-slate-100 text-slate-600'
            }`}
          >
            {highContrast ? 'On' : 'Off'}
          </span>
        </button>
      </div>
    </div>
  );
}
