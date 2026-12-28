import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, hasAccessToken, setAccessToken } from '../lib/api';
import type { AuthResponse, UserSummary } from '../types';

type RegisterInput = {
  organizationName: string;
  fullName: string;
  email: string;
  password: string;
};

type AuthContextValue = {
  user: UserSummary | null;
  ready: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (input: RegisterInput) => Promise<void>;
  signOut: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserSummary | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    if (!hasAccessToken()) {
      setReady(true);
      return () => {
        active = false;
      };
    }

    api.get<UserSummary>('/api/auth/me')
      .then((currentUser) => {
        if (active) setUser(currentUser);
      })
      .catch(() => {
        setAccessToken(null);
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setReady(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const acceptAuth = (result: AuthResponse) => {
    setAccessToken(result.accessToken);
    setUser(result.user);
  };

  const signIn = async (email: string, password: string) => {
    const result = await api.post<AuthResponse>('/api/auth/login', { email, password });
    acceptAuth(result);
  };

  const signUp = async (input: RegisterInput) => {
    const result = await api.post<AuthResponse>('/api/auth/register', input);
    acceptAuth(result);
  };

  const signOut = () => {
    setAccessToken(null);
    setUser(null);
  };

  const value = useMemo(() => ({ user, ready, signIn, signUp, signOut }), [user, ready]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider.');
  return context;
}
