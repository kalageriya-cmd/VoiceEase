import { Link } from 'react-router-dom';
import { AudioLines, ShieldCheck } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-600 to-teal-500 text-white flex items-center justify-center">
                <AudioLines className="w-4 h-4" aria-hidden="true" />
              </span>
              <span className="text-base font-bold text-slate-900">
                Voice<span className="text-indigo-600">Ease</span>
              </span>
            </Link>
            <p className="text-sm text-slate-600 mt-3 max-w-md leading-relaxed">
              VoiceEase – Speech-to-Text Assistant helps people turn spoken ideas into clean,
              editable text in real time with accessibility and local privacy built in.
            </p>
            <div className="inline-flex items-center gap-2 mt-4 px-3 py-1.5 rounded-full bg-slate-100 text-slate-700 text-xs font-medium">
              <ShieldCheck className="w-4 h-4 text-teal-600" aria-hidden="true" />
              Transcripts saved locally in your browser
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Workspace
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
              <li>
                <Link to="/dashboard" className="hover:text-indigo-600 transition-colors">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link to="/transcribe" className="hover:text-indigo-600 transition-colors">
                  Live Transcription
                </Link>
              </li>
              <li>
                <Link to="/history" className="hover:text-indigo-600 transition-colors">
                  Transcript History
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Overview
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
              <li>
                <a href="#features" className="hover:text-indigo-600 transition-colors">
                  Feature Highlights
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-indigo-600 transition-colors">
                  How It Works
                </a>
              </li>
              <li>
                <a href="#accessibility" className="hover:text-indigo-600 transition-colors">
                  Accessibility Focus
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} VoiceEase – Speech-to-Text Assistant. Built for accessible communication.</p>
          <p>Powered by Web Speech API</p>
        </div>
      </div>
    </footer>
  );
}
