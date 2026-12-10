import { AlertTriangle, Globe, MicOff, RefreshCw, ShieldAlert } from 'lucide-react';
import { Button } from '../common/Button';

export function BrowserNotice({
  isSupported,
  error,
  permissionState,
  onRetry,
  onDismiss,
  onSwitchFallbackLanguage,
}) {
  if (!isSupported) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-amber-200 bg-amber-50/90 p-5 flex flex-col sm:flex-row sm:items-start gap-4"
      >
        <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
          <AlertTriangle className="w-5 h-5" aria-hidden="true" />
        </div>
        <div className="flex-1">
          <h3 className="text-sm font-bold text-amber-950">
            Web Speech API is not supported in this browser
          </h3>
          <p className="text-sm text-amber-900/90 mt-1 leading-relaxed">
            Real-time speech recognition requires a browser with the Web Speech API, such as{' '}
            <strong>Google Chrome</strong>, <strong>Microsoft Edge</strong>, or{' '}
            <strong>Safari</strong>. You can still type, edit, copy, export, and manage transcripts
            in the workspace below.
          </p>
        </div>
      </div>
    );
  }

  const isPermissionDenied =
    error?.code === 'not-allowed' || permissionState === 'denied';

  if (!error && !isPermissionDenied) {
    return null;
  }

  const isWarning = error && !error.fatal;

  if (isPermissionDenied) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-rose-200 bg-rose-50/90 p-5 flex flex-col sm:flex-row sm:items-start gap-4"
      >
        <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
          <MicOff className="w-5 h-5" aria-hidden="true" />
        </div>
        <div className="flex-1">
          <h3 className="text-sm font-bold text-rose-950">Microphone permission is blocked</h3>
          <p className="text-sm text-rose-900/90 mt-1 leading-relaxed">
            VoiceEase needs access to your microphone to transcribe speech in real time. Click the
            lock or camera/microphone icon in your browser&apos;s address bar, set{' '}
            <strong>Microphone</strong> to <strong>Allow</strong>, and then retry.
          </p>
          {onRetry && (
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="danger" size="sm" onClick={onRetry}>
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                Retry Microphone Access
              </Button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      role="alert"
      className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
        isWarning
          ? 'border-amber-200 bg-amber-50/80 text-amber-950'
          : 'border-rose-200 bg-rose-50/90 text-rose-950'
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
            isWarning ? 'bg-amber-100 text-amber-700' : 'bg-rose-100 text-rose-700'
          }`}
        >
          <ShieldAlert className="w-5 h-5" aria-hidden="true" />
        </div>
        <div>
          <h3 className="text-sm font-bold">{error.title}</h3>
          <p className="text-sm opacity-90 mt-0.5">{error.message}</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 shrink-0">
        {error.code === 'language-not-supported' && onSwitchFallbackLanguage && (
          <Button variant="secondary" size="sm" onClick={onSwitchFallbackLanguage}>
            <Globe className="w-3.5 h-3.5" aria-hidden="true" />
            Use English (US)
          </Button>
        )}
        {error.fatal && error.code !== 'language-not-supported' && onRetry && (
          <Button variant="secondary" size="sm" onClick={onRetry}>
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            Try Again
          </Button>
        )}
        {onDismiss && (
          <Button variant="ghost" size="sm" onClick={onDismiss}>
            Dismiss
          </Button>
        )}
      </div>
    </div>
  );
}
