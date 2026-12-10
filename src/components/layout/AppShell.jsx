import { useEffect, useId, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Accessibility,
  AlertTriangle,
  AudioLines,
  Globe,
  History,
  Home,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Mic,
  User,
  X,
} from 'lucide-react';
import { useTranscripts } from '../../context/TranscriptContext';
import { useAuth } from '../../context/AuthContext';
import { getLanguageMeta } from '../../constants/languages';
import { AccessibilityControls } from '../common/AccessibilityControls';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/transcribe', label: 'Live Transcription', icon: Mic },
  { to: '/history', label: 'History', icon: History },
];

export function AppShell({ title, subtitle, actions, children }) {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [a11yOpen, setA11yOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [logoutError, setLogoutError] = useState('');
  const a11yPopoverId = useId();
  const a11yContainerRef = useRef(null);
  const { language, transcripts, storageError, clearStorageError } = useTranscripts();
  const { user, isAuthenticated, signOut } = useAuth();
  const langMeta = getLanguageMeta(language);

  const handleSignOut = async () => {
    setLogoutError('');
    setSigningOut(true);
    try {
      const result = await signOut();
      if (!result.success) {
        setLogoutError(result.error || 'Could not sign out. Please try again.');
        return;
      }
      setSidebarOpen(false);
      navigate('/login', { replace: true });
    } finally {
      setSigningOut(false);
    }
  };

  const displayName =
    user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Account';

  const renderAccountBlock = (onNavigate) => {
    if (!isAuthenticated) {
      return (
        <Link
          to="/login"
          onClick={onNavigate}
          className="flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition-colors"
        >
          <LogIn className="w-4 h-4" aria-hidden="true" />
          Sign In
        </Link>
      );
    }

    return (
      <div className="px-3.5 py-3 rounded-xl bg-slate-50 border border-slate-200/70 space-y-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
            <User className="w-4 h-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-900 truncate">{displayName}</p>
            {user?.email && (
              <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          aria-label="Sign out of VoiceEase"
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold bg-white text-slate-700 border border-slate-200 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 disabled:opacity-50 transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
          {signingOut ? 'Signing out...' : 'Sign Out'}
        </button>
      </div>
    );
  };

  useEffect(() => {
    if (!sidebarOpen && !a11yOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (a11yOpen) setA11yOpen(false);
        if (sidebarOpen) setSidebarOpen(false);
      }
    };
    const handleClickOutside = (e) => {
      if (a11yOpen && a11yContainerRef.current && !a11yContainerRef.current.contains(e.target)) {
        setA11yOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [sidebarOpen, a11yOpen]);

  const renderNavLinks = (onNavigate) => (
    <nav className="space-y-1.5" aria-label="Application navigation">
      {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
              isActive
                ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/20'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <span className="flex items-center gap-3">
                <Icon
                  className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`}
                  aria-hidden="true"
                />
                {label}
              </span>
              {to === '/history' && transcripts.length > 0 && (
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-200/80 text-slate-700'
                  }`}
                >
                  {transcripts.length}
                </span>
              )}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-xl focus:bg-indigo-600 focus:text-white focus:text-sm focus:font-semibold focus:shadow-lg"
      >
        Skip to main content
      </a>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-68 lg:fixed lg:inset-y-0 bg-white border-r border-slate-200/90" aria-label="Workspace sidebar">
        <div className="h-16 px-6 flex items-center border-b border-slate-100">
          <Link to="/" aria-label="VoiceEase home" className="flex items-center gap-2.5 group">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-teal-500 text-white flex items-center justify-center shadow-sm shadow-indigo-600/20">
              <AudioLines className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <span className="text-base font-bold tracking-tight text-slate-900 block leading-none">
                Voice<span className="text-indigo-600">Ease</span>
              </span>
              <span className="text-[11px] font-medium text-slate-400 mt-0.5 block">
                Speech Assistant
              </span>
            </div>
          </Link>
        </div>

        <div className="flex-1 px-4 py-6 flex flex-col justify-between overflow-y-auto gap-6">
          <div>
            <p className="px-3.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-3">
              Workspace
            </p>
            {renderNavLinks()}
          </div>

          <div className="space-y-3 pt-6 border-t border-slate-100">
            <AccessibilityControls />

            <div className="px-3.5 py-3 rounded-xl bg-slate-50 border border-slate-200/70">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                <Globe className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
                Active Language
              </div>
              <p className="text-sm font-semibold text-slate-900 mt-1 truncate">
                {langMeta.shortLabel}
              </p>
              <p className="text-xs text-slate-500">{langMeta.code}</p>
            </div>

            {renderAccountBlock()}

            <Link
              to="/"
              className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            >
              <Home className="w-4 h-4 text-slate-400" aria-hidden="true" />
              Back to Home
            </Link>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Workspace navigation"
        >
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-white h-full shadow-2xl flex flex-col z-10 overflow-y-auto">
            <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100 shrink-0">
              <Link
                to="/"
                onClick={() => setSidebarOpen(false)}
                aria-label="VoiceEase home"
                className="flex items-center gap-2.5"
              >
                <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-600 to-teal-500 text-white flex items-center justify-center">
                  <AudioLines className="w-4 h-4" aria-hidden="true" />
                </span>
                <span className="text-base font-bold text-slate-900">
                  Voice<span className="text-indigo-600">Ease</span>
                </span>
              </Link>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close sidebar"
                className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 px-4 py-5 flex flex-col justify-between gap-6">
              {renderNavLinks(() => setSidebarOpen(false))}
              <div className="space-y-3 pt-4 border-t border-slate-100">
                <AccessibilityControls />
                {renderAccountBlock(() => setSidebarOpen(false))}
                <Link
                  to="/"
                  onClick={() => setSidebarOpen(false)}
                  className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100"
                >
                  <Home className="w-4 h-4 text-slate-400" aria-hidden="true" />
                  Back to Home
                </Link>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-68 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-slate-200/80">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open navigation menu"
                aria-expanded={sidebarOpen}
                className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <Menu className="w-5 h-5" aria-hidden="true" />
              </button>
              <div className="min-w-0">
                <h1 className="text-lg sm:text-xl font-bold text-slate-900 truncate">
                  {title}
                </h1>
                {subtitle && (
                  <p className="text-xs sm:text-sm text-slate-500 truncate hidden sm:block">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <div className="relative" ref={a11yContainerRef}>
                <button
                  type="button"
                  onClick={() => setA11yOpen((prev) => !prev)}
                  aria-label="Accessibility display options"
                  aria-expanded={a11yOpen}
                  aria-controls={a11yPopoverId}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 hover:border-slate-300 shadow-xs transition-colors cursor-pointer"
                >
                  <Accessibility className="w-4 h-4 text-indigo-600" aria-hidden="true" />
                  <span className="hidden md:inline">Display</span>
                </button>
                {a11yOpen && (
                  <div
                    id={a11yPopoverId}
                    role="region"
                    aria-label="Display accessibility controls"
                    className="absolute right-0 mt-2 w-64 bg-white rounded-2xl border border-slate-200 shadow-xl p-3 z-50"
                  >
                    <AccessibilityControls />
                  </div>
                )}
              </div>
              {actions}
            </div>
          </div>
        </header>

        <main id="main-content" tabIndex={-1} className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 focus:outline-none">
          {logoutError && (
            <div
              role="alert"
              className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 flex items-start justify-between gap-3"
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
                <p className="text-sm font-medium text-rose-900">{logoutError}</p>
              </div>
              <button
                type="button"
                onClick={() => setLogoutError('')}
                aria-label="Dismiss logout error"
                className="p-1 rounded-lg text-rose-700 hover:bg-rose-100 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}
          {storageError && (
            <div
              role="alert"
              className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 flex items-start justify-between gap-3"
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
                <p className="text-sm font-medium text-rose-900">{storageError}</p>
              </div>
              <button
                type="button"
                onClick={clearStorageError}
                aria-label="Dismiss storage warning"
                className="p-1 rounded-lg text-rose-700 hover:bg-rose-100 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
