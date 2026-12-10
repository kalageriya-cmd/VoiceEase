import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const AuthContext = createContext(null);

function formatAuthError(error, fallback = 'Authentication request failed.') {
  if (!error) return fallback;
  const msg = error.message || '';
  const lower = msg.toLowerCase();

  if (lower.includes('invalid login credentials')) {
    return 'Incorrect email or password. Please check your credentials and try again.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Please confirm your email address using the link sent to your inbox before signing in.';
  }
  if (lower.includes('user already registered')) {
    return 'An account with this email address already exists. Try signing in instead.';
  }
  if (lower.includes('password should be at least')) {
    return 'Password must be at least 6 characters long.';
  }
  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return 'Too many attempts. Please wait a moment before trying again.';
  }

  return msg || fallback;
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    let isMounted = true;

    if (!isSupabaseConfigured || !supabase) {
      setAuthError(
        'Supabase authentication is not configured. Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'
      );
      setLoading(false);
      return undefined;
    }

    async function initSession() {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (!isMounted) return;

        if (error) {
          setAuthError(formatAuthError(error, 'Could not restore your session.'));
          setSession(null);
          setUser(null);
        } else {
          setSession(data?.session ?? null);
          setUser(data?.session?.user ?? null);
          setAuthError('');
        }
      } catch (err) {
        if (!isMounted) return;
        setAuthError(formatAuthError(err, 'Unexpected error initializing authentication.'));
        setSession(null);
        setUser(null);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    initSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!isMounted) return;
      setSession(nextSession ?? null);
      setUser(nextSession?.user ?? null);
      setLoading(false);
    });

    return () => {
      isMounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  const signIn = useCallback(async ({ email, password }) => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        success: false,
        error: 'Supabase authentication is not configured.',
      };
    }

    const cleanEmail = (email || '').trim();
    if (!cleanEmail || !password) {
      return {
        success: false,
        error: 'Please enter both your email address and password.',
      };
    }

    setAuthError('');
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (error) {
        return {
          success: false,
          error: formatAuthError(error, 'Could not sign in.'),
        };
      }

      if (!data?.session || !data?.user) {
        return {
          success: false,
          error: 'Sign-in succeeded, but no active session was returned.',
        };
      }

      setSession(data.session);
      setUser(data.user);
      return {
        success: true,
        user: data.user,
        session: data.session,
      };
    } catch (err) {
      return {
        success: false,
        error: formatAuthError(err, 'Network error while signing in.'),
      };
    }
  }, []);

  const signUp = useCallback(async ({ email, password, fullName }) => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        success: false,
        error: 'Supabase authentication is not configured.',
      };
    }

    const cleanEmail = (email || '').trim();
    const cleanName = (fullName || '').trim();

    if (!cleanEmail || !password) {
      return {
        success: false,
        error: 'Email and password are required to create an account.',
      };
    }

    if (password.length < 6) {
      return {
        success: false,
        error: 'Password must be at least 6 characters long.',
      };
    }

    setAuthError('');
    try {
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: cleanName
          ? {
              data: {
                full_name: cleanName,
              },
            }
          : undefined,
      });

      if (error) {
        return {
          success: false,
          error: formatAuthError(error, 'Could not create your account.'),
        };
      }

      const activeSession = data?.session ?? null;
      const activeUser = activeSession?.user ?? null;

      if (activeSession && activeUser) {
        setSession(activeSession);
        setUser(activeUser);
        return {
          success: true,
          requiresEmailConfirmation: false,
          user: activeUser,
          session: activeSession,
        };
      }

      return {
        success: true,
        requiresEmailConfirmation: true,
        user: data?.user ?? null,
        session: null,
      };
    } catch (err) {
      return {
        success: false,
        error: formatAuthError(err, 'Network error while creating your account.'),
      };
    }
  }, []);

  const signOut = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setSession(null);
      setUser(null);
      return { success: true };
    }

    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        return {
          success: false,
          error: formatAuthError(error, 'Could not sign out.'),
        };
      }
      setSession(null);
      setUser(null);
      setAuthError('');
      return { success: true };
    } catch (err) {
      return {
        success: false,
        error: formatAuthError(err, 'Network error while signing out.'),
      };
    }
  }, []);

  const clearAuthError = useCallback(() => {
    setAuthError('');
  }, []);

  const value = useMemo(
    () => ({
      user,
      session,
      loading,
      isAuthenticated: Boolean(user && session),
      isSupabaseConfigured,
      authError,
      clearAuthError,
      signIn,
      signUp,
      signOut,
    }),
    [
      user,
      session,
      loading,
      authError,
      clearAuthError,
      signIn,
      signUp,
      signOut,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
