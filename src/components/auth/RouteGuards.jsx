import { Navigate, useLocation } from 'react-router-dom';
import { AudioLines, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function AuthLoadingScreen({ message = 'Checking your session...' }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center"
    >
      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-600 to-teal-500 text-white flex items-center justify-center shadow-md shadow-indigo-600/20 mb-4">
        <AudioLines className="w-6 h-6" aria-hidden="true" />
      </div>
      <div className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700">
        <Loader2 className="w-4 h-4 text-indigo-600 animate-spin" aria-hidden="true" />
        <span>{message}</span>
      </div>
    </div>
  );
}

export function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <AuthLoadingScreen message="Verifying your session..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}

export function PublicOnlyRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <AuthLoadingScreen message="Loading VoiceEase..." />;
  }

  if (isAuthenticated) {
    const requestedPath = location.state?.from?.pathname;
    const targetPath =
      requestedPath &&
      requestedPath.startsWith('/') &&
      requestedPath !== '/login' &&
      requestedPath !== '/register'
        ? requestedPath
        : '/dashboard';

    return <Navigate to={targetPath} replace />;
  }

  return children;
}
