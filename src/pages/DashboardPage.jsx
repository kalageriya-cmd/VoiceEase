import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Clock,
  Copy,
  FileText,
  Globe,
  History,
  Mic,
  Type,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { Button } from '../components/common/Button';
import { LanguageSelect } from '../components/common/LanguageSelect';
import { useTranscripts } from '../context/TranscriptContext';
import { getLanguageMeta } from '../constants/languages';
import { formatDuration } from '../utils/storage';
import { copyTextToClipboard } from '../utils/exportTxt';

export function DashboardPage() {
  const { transcripts, language, setLanguage, stats } = useTranscripts();
  const [copiedId, setCopiedId] = useState(null);

  const recentTranscripts = transcripts.slice(0, 5);
  const activeLangMeta = getLanguageMeta(language);
  const mostRecentLangMeta = stats.mostRecentLanguage
    ? getLanguageMeta(stats.mostRecentLanguage)
    : null;

  const handleQuickCopy = async (item) => {
    const ok = await copyTextToClipboard(item.content);
    if (ok) {
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    }
  };

  const statCards = [
    {
      label: 'Total Transcripts',
      value: stats.totalCount.toLocaleString(),
      icon: FileText,
      tone: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Words Transcribed',
      value: stats.totalWords.toLocaleString(),
      icon: Type,
      tone: 'bg-teal-50 text-teal-600',
    },
    {
      label: 'Recorded Time',
      value: formatDuration(stats.totalSeconds),
      icon: Clock,
      tone: 'bg-sky-50 text-sky-600',
    },
    {
      label: 'Most Recent Language',
      value: mostRecentLangMeta ? mostRecentLangMeta.shortLabel : 'None yet',
      icon: Globe,
      tone: 'bg-violet-50 text-violet-600',
    },
  ];

  return (
    <AppShell
      title="Dashboard"
      subtitle="Your speech-to-text workspace overview"
      actions={
        <Button to="/transcribe" variant="primary" size="sm">
          <Mic className="w-4 h-4" aria-hidden="true" />
          <span className="hidden sm:inline">Start Transcription</span>
          <span className="sm:hidden">Transcribe</span>
        </Button>
      }
    >
      <div className="space-y-6">
        {/* Welcome Banner */}
        <section className="rounded-3xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-teal-600 text-white p-6 sm:p-8 shadow-lg shadow-indigo-600/15">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-100">
                Welcome to VoiceEase
              </p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight">
                Ready to capture your voice in real time?
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-indigo-100 leading-relaxed">
                Start a live microphone session in{' '}
                <strong className="text-white">{activeLangMeta.label}</strong>, pause anytime, and
                keep every transcript stored safely on your device.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Button
                to="/transcribe"
                variant="secondary"
                size="lg"
                className="border-0 text-indigo-700 hover:bg-indigo-50 font-semibold"
              >
                <Mic className="w-4 h-4" aria-hidden="true" />
                Start Transcription
              </Button>
              <Button
                to="/history"
                variant="ghost"
                size="lg"
                className="border border-white/30 text-white hover:bg-white/15 hover:text-white font-semibold"
              >
                <History className="w-4 h-4" aria-hidden="true" />
                View History
              </Button>
            </div>
          </div>
        </section>

        {/* Quick Statistics */}
        <section aria-label="Quick statistics">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {statCards.map(({ label, value, icon: Icon, tone }) => (
              <div
                key={label}
                className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs flex items-center gap-4"
              >
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${tone}`}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500">{label}</p>
                  <p className="text-xl font-bold text-slate-900 mt-0.5 truncate tabular-nums">
                    {value}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Language Selection & Recent History Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Language Selection Panel */}
          <section className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Globe className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">Language Settings</h2>
                  <p className="text-xs text-slate-500">Default speech recognition language</p>
                </div>
              </div>

              <div className="mt-5">
                <LanguageSelect
                  id="dashboard-language-select"
                  value={language}
                  onChange={setLanguage}
                  label="Preferred recognition language"
                />
              </div>

              <p className="mt-4 text-xs text-slate-500 leading-relaxed">
                This selection applies automatically whenever you open Live Transcription. You can
                also switch languages mid-session at any time.
              </p>
            </div>

            <div className="mt-6 pt-5 border-t border-slate-100">
              <Link to="/transcribe" className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700">
                Open studio with {activeLangMeta.shortLabel}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </section>

          {/* Recent Transcription History */}
          <section className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs">
            <div className="flex items-center justify-between gap-4 mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
                  <History className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">Recent Transcriptions</h2>
                  <p className="text-xs text-slate-500">Your latest locally saved sessions</p>
                </div>
              </div>
              <Link
                to="/history"
                className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
              >
                View all
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            {recentTranscripts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-8 text-center">
                <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 text-slate-400 flex items-center justify-center mx-auto">
                  <Mic className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-sm font-bold text-slate-900">
                  No transcriptions saved yet
                </h3>
                <p className="mt-1 text-sm text-slate-500 max-w-sm mx-auto">
                  Start your first real-time speech session to see your recent transcripts appear
                  here.
                </p>
                <div className="mt-5">
                  <Button to="/transcribe" variant="primary" size="sm">
                    <Mic className="w-4 h-4" aria-hidden="true" />
                    Start Transcription
                  </Button>
                </div>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {recentTranscripts.map((item) => {
                  const itemLang = getLanguageMeta(item.language);
                  const isCopied = copiedId === item.id;

                  return (
                    <li
                      key={item.id}
                      className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            to={`/history?view=${encodeURIComponent(item.id)}`}
                            className="text-sm font-semibold text-slate-900 hover:text-indigo-600 truncate"
                          >
                            {item.title}
                          </Link>
                          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                            {itemLang.shortLabel}
                          </span>
                        </div>
                        <p className="text-sm text-slate-600 truncate mt-1">{item.content}</p>
                        <p className="text-xs text-slate-400 mt-1">
                          {new Date(item.createdAt).toLocaleString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}{' '}
                          • {item.wordCount} words
                          {item.durationSeconds > 0
                            ? ` • ${formatDuration(item.durationSeconds)}`
                            : ''}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleQuickCopy(item)}
                          aria-label={`Copy transcript ${item.title}`}
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                              Copy
                            </>
                          )}
                        </Button>
                        <Button
                          to={`/history?view=${encodeURIComponent(item.id)}`}
                          variant="ghost"
                          size="sm"
                          aria-label={`Open transcript ${item.title}`}
                        >
                          Open
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </AppShell>
  );
}
