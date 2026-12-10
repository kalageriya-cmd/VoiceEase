import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AudioLines, LogIn, LogOut, Menu, Mic, X } from 'lucide-react';
import { Button } from '../common/Button';
import { useAuth } from '../../context/AuthContext';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, loading, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    const result = await signOut();
    if (result.success) {
      setMobileOpen(false);
      navigate('/login');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link
          to="/"
          className="flex items-center gap-2.5 group focus-visible:rounded-lg"
          aria-label="VoiceEase home"
        >
          <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-teal-500 text-white flex items-center justify-center shadow-sm shadow-indigo-600/20 group-hover:scale-105 transition-transform">
            <AudioLines className="w-5 h-5" aria-hidden="true" />
          </span>
          <span className="text-lg font-bold tracking-tight text-slate-900">
            Voice<span className="text-indigo-600">Ease</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600" aria-label="Primary navigation">
          <a href="#features" className="hover:text-slate-900 transition-colors">
            Features
          </a>
          <a href="#how-it-works" className="hover:text-slate-900 transition-colors">
            How It Works
          </a>
          <a href="#accessibility" className="hover:text-slate-900 transition-colors">
            Accessibility
          </a>
          <Link to="/dashboard" className="hover:text-slate-900 transition-colors">
            Dashboard
          </Link>
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {!loading && isAuthenticated ? (
            <>
              <Button to="/dashboard" variant="ghost" size="sm">
                Dashboard
              </Button>
              <Button variant="secondary" size="sm" onClick={handleSignOut}>
                <LogOut className="w-4 h-4" aria-hidden="true" />
                Sign Out
              </Button>
            </>
          ) : (
            <Button to="/login" variant="ghost" size="sm">
              <LogIn className="w-4 h-4" aria-hidden="true" />
              Sign In
            </Button>
          )}
          <Button to="/transcribe" variant="primary" size="sm">
            <Mic className="w-4 h-4" aria-hidden="true" />
            Start Transcribing
          </Button>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3">
          <nav className="flex flex-col space-y-2 text-sm font-medium text-slate-700" aria-label="Mobile navigation">
            <a
              href="#features"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded-lg hover:bg-slate-50"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded-lg hover:bg-slate-50"
            >
              How It Works
            </a>
            <a
              href="#accessibility"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded-lg hover:bg-slate-50"
            >
              Accessibility
            </a>
            <Link
              to="/dashboard"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded-lg hover:bg-slate-50"
            >
              Dashboard
            </Link>
          </nav>
          <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
            {!loading && isAuthenticated ? (
              <Button
                variant="secondary"
                className="w-full"
                onClick={handleSignOut}
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                Sign Out
              </Button>
            ) : (
              <Button
                to="/login"
                variant="secondary"
                className="w-full"
                onClick={() => setMobileOpen(false)}
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                Sign In
              </Button>
            )}
            <Button
              to="/transcribe"
              variant="primary"
              className="w-full"
              onClick={() => setMobileOpen(false)}
            >
              <Mic className="w-4 h-4" aria-hidden="true" />
              Start Transcribing
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
