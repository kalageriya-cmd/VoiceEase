import {
  Accessibility,
  ArrowRight,
  CheckCircle2,
  Download,
  Globe,
  HardDrive,
  Mic,
  PauseCircle,
  Sparkles,
  Zap,
} from 'lucide-react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { Button } from '../components/common/Button';
import { WaveformIndicator } from '../components/transcription/WaveformIndicator';

const FEATURES = [
  {
    icon: Zap,
    title: 'Real-Time Transcription',
    description:
      'Watch spoken words appear instantly on screen as you speak, with live interim previews and confirmed sentences.',
    accent: 'bg-indigo-50 text-indigo-600',
  },
  {
    icon: Globe,
    title: '16+ Languages & Dialects',
    description:
      'Switch effortlessly between English, Spanish, French, German, Hindi, Japanese, Arabic, and more.',
    accent: 'bg-teal-50 text-teal-600',
  },
  {
    icon: PauseCircle,
    title: 'Pause, Resume & Edit',
    description:
      'Take a breath anytime. Pause your session without losing context, resume seamlessly, or refine text directly.',
    accent: 'bg-sky-50 text-sky-600',
  },
  {
    icon: Download,
    title: 'One-Click Copy & TXT Export',
    description:
      'Copy formatted text to your clipboard or download clean .txt files with timestamps and language metadata.',
    accent: 'bg-violet-50 text-violet-600',
  },
  {
    icon: HardDrive,
    title: 'Private Local History',
    description:
      'Your transcripts are stored right in your browser so you can review, edit, or delete past sessions anytime.',
    accent: 'bg-emerald-50 text-emerald-600',
  },
  {
    icon: Accessibility,
    title: 'Accessible by Design',
    description:
      'High-contrast typography, screen-reader live regions, keyboard navigation, and clear status indicators.',
    accent: 'bg-amber-50 text-amber-700',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Select your language & allow microphone',
    description:
      'Open the workspace, pick your spoken language, and grant browser microphone access when prompted.',
  },
  {
    step: '02',
    title: 'Speak naturally in real time',
    description:
      'Press Start Recording and speak at your own pace. VoiceEase streams live words as you talk.',
  },
  {
    step: '03',
    title: 'Save, edit, copy, or export',
    description:
      'Stop to auto-save to your local history, copy with a click, or export a clean .txt transcript.',
  },
];

export function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-b from-indigo-50/75 via-white to-slate-50/70 pt-14 pb-20 sm:pt-20 sm:pb-28">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[48rem] h-[28rem] rounded-full bg-gradient-to-tr from-indigo-200/40 via-sky-200/35 to-teal-200/40 blur-3xl"
          />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-6 text-center lg:text-left">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-indigo-100 shadow-xs text-xs font-semibold text-indigo-700 mb-6">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
                  Accessible Speech-to-Text Assistant
                </div>

                <h1 className="text-4xl sm:text-5xl lg:text-[3.35rem] font-extrabold tracking-tight text-slate-900 leading-[1.1]">
                  Your Voice, Your Words,{' '}
                  <span className="bg-gradient-to-r from-indigo-600 to-teal-600 bg-clip-text text-transparent">
                    No Barriers.
                  </span>
                </h1>

                <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mx-auto lg:mx-0">
                  VoiceEase turns spoken language into clear, editable text in real time. Designed
                  for effortless communication, accessible note-taking, and instant transcription
                  right inside your browser.
                </p>

                <div className="mt-8 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5">
                  <Button to="/dashboard" variant="primary" size="lg" className="w-full sm:w-auto">
                    Get Started
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Button>
                  <Button to="/transcribe" variant="secondary" size="lg" className="w-full sm:w-auto">
                    <Mic className="w-4 h-4 text-indigo-600" aria-hidden="true" />
                    Launch Live Studio
                  </Button>
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-teal-600" aria-hidden="true" />
                    No account required
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-teal-600" aria-hidden="true" />
                    Powered by Web Speech API
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-teal-600" aria-hidden="true" />
                    Instant .txt download
                  </span>
                </div>
              </div>

              {/* Hero Interface Card */}
              <div className="lg:col-span-6">
                <div className="rounded-3xl bg-white border border-slate-200/90 shadow-xl shadow-slate-200/60 overflow-hidden">
                  <div className="px-5 py-3.5 bg-slate-50/90 border-b border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-xs font-semibold text-slate-700">
                        Live Transcription Studio
                      </span>
                    </div>
                    <span className="text-xs font-medium text-slate-500 bg-white px-2.5 py-1 rounded-full border border-slate-200">
                      English (US)
                    </span>
                  </div>

                  <div className="p-6 space-y-5">
                    <div className="flex items-center justify-between bg-indigo-50/70 border border-indigo-100 rounded-2xl px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
                          <Mic className="w-5 h-5" aria-hidden="true" />
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-slate-900">Listening live</p>
                          <p className="text-xs text-slate-500">Real-time speech capture</p>
                        </div>
                      </div>
                      <WaveformIndicator active />
                    </div>

                    <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-5 min-h-[156px] text-slate-800 text-[15px] leading-relaxed">
                      <p>
                        &ldquo;Good morning everyone, let&apos;s review today&apos;s accessibility
                        checklist. Every voice should be heard clearly without friction.&rdquo;{' '}
                        <span className="text-indigo-600/80 italic">
                          Let&apos;s export the notes right after the call...
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                      <span>24 words • 00:18 elapsed</span>
                      <span className="font-medium text-indigo-600">Saved locally</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mx-auto text-center">
              <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">
                Features
              </p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
                Everything you need for effortless speech-to-text
              </h2>
              <p className="mt-3 text-base text-slate-600">
                Built to deliver clarity, speed, and control in a calm, distraction-free workspace.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {FEATURES.map(({ icon: Icon, title, description, accent }) => (
                <article
                  key={title}
                  className="p-6 rounded-2xl bg-white border border-slate-200/90 hover:border-indigo-200 hover:shadow-lg hover:shadow-slate-200/50 transition-all duration-200"
                >
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${accent}`}>
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-slate-900">{title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="py-20 bg-slate-50 border-y border-slate-200/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mx-auto text-center">
              <p className="text-xs font-bold uppercase tracking-widest text-teal-600">
                How It Works
              </p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
                From spoken thought to saved transcript in seconds
              </h2>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
              {STEPS.map((item) => (
                <div
                  key={item.step}
                  className="relative p-7 rounded-2xl bg-white border border-slate-200/90 shadow-xs"
                >
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 text-sm font-extrabold">
                    {item.step}
                  </span>
                  <h3 className="mt-5 text-lg font-bold text-slate-900">{item.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Accessibility & CTA Banner */}
        <section id="accessibility" className="py-20 bg-white">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-3xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-teal-600 p-8 sm:p-12 text-white shadow-xl shadow-indigo-600/15 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
              <div className="max-w-xl">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold">
                  <Accessibility className="w-3.5 h-3.5" aria-hidden="true" />
                  Built for inclusive communication
                </span>
                <h2 className="mt-4 text-2xl sm:text-3xl font-bold tracking-tight">
                  Ready to turn your voice into clear written text?
                </h2>
                <p className="mt-3 text-sm sm:text-base text-indigo-100 leading-relaxed">
                  Open the VoiceEase Dashboard to pick your preferred language, start real-time
                  transcription, and manage your saved transcripts locally.
                </p>
              </div>
              <Button
                to="/dashboard"
                variant="secondary"
                size="lg"
                className="shrink-0 w-full md:w-auto border-0 text-indigo-700 hover:bg-indigo-50 font-semibold"
              >
                Get Started Now
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
