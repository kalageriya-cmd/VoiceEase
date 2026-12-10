const STATUS_STYLES = {
  idle: {
    dot: 'bg-slate-400',
    bg: 'bg-slate-100 text-slate-700 border-slate-200',
    label: 'Ready',
  },
  starting: {
    dot: 'bg-indigo-500 animate-pulse',
    bg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    label: 'Connecting mic...',
  },
  listening: {
    dot: 'bg-emerald-500 animate-pulse',
    bg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    label: 'Listening live',
  },
  paused: {
    dot: 'bg-amber-500',
    bg: 'bg-amber-50 text-amber-800 border-amber-200',
    label: 'Paused',
  },
  error: {
    dot: 'bg-rose-500',
    bg: 'bg-rose-50 text-rose-800 border-rose-200',
    label: 'Attention needed',
  },
  unsupported: {
    dot: 'bg-rose-500',
    bg: 'bg-rose-50 text-rose-800 border-rose-200',
    label: 'Browser unsupported',
  },
};

export function StatusBadge({ status = 'idle' }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.idle;

  return (
    <span
      role="status"
      aria-live="polite"
      className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold border ${style.bg}`}
    >
      <span className={`w-2 h-2 rounded-full ${style.dot}`} aria-hidden="true" />
      {style.label}
    </span>
  );
}
