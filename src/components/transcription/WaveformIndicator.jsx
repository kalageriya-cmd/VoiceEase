export function WaveformIndicator({ active = false, paused = false }) {
  const barHeights = ['h-3', 'h-5', 'h-7', 'h-4', 'h-6', 'h-3.5', 'h-5'];

  return (
    <div className="flex items-center gap-1 h-7" aria-hidden="true">
      {barHeights.map((heightClass, index) => (
        <span
          key={index}
          style={
            active
              ? { animationDelay: `${index * 0.11}s` }
              : undefined
          }
          className={`w-1 rounded-full transition-all duration-300 ${
            active
              ? `${heightClass} bg-indigo-500 animate-voice-wave`
              : paused
                ? 'h-2 bg-amber-400'
                : 'h-1.5 bg-slate-300'
          }`}
        />
      ))}
    </div>
  );
}
