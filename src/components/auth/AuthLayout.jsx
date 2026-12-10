import { Link } from 'react-router-dom';
import { ArrowLeft, AudioLines } from 'lucide-react';

export function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 w-[44rem] h-[24rem] rounded-full bg-gradient-to-tr from-indigo-200/40 via-sky-200/30 to-teal-200/40 blur-3xl"
      />

      <header className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link
          to="/"
          aria-label="VoiceEase home"
          className="inline-flex items-center gap-2.5 group focus-visible:rounded-lg"
        >
          <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-teal-500 text-white flex items-center justify-center shadow-sm shadow-indigo-600/20 group-hover:scale-105 transition-transform">
            <AudioLines className="w-5 h-5" aria-hidden="true" />
          </span>
          <span className="text-lg font-bold tracking-tight text-slate-900">
            Voice<span className="text-indigo-600">Ease</span>
          </span>
        </Link>

        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Home
        </Link>
      </header>

      <main className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-6 py-8 sm:py-12">
        <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200/90 shadow-xl shadow-slate-200/60 p-6 sm:p-8">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
            {subtitle && (
              <p className="mt-1.5 text-sm text-slate-500 leading-relaxed">{subtitle}</p>
            )}
          </div>

          {children}

          {footer && (
            <div className="mt-6 pt-5 border-t border-slate-100 text-center text-sm text-slate-600">
              {footer}
            </div>
          )}
        </div>
      </main>

      <footer className="relative z-10 py-5 text-center text-xs text-slate-500 px-4">
        © {new Date().getFullYear()} VoiceEase – Accessible Speech-to-Text Assistant
      </footer>
    </div>
  );
}
