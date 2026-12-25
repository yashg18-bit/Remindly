import React, { createContext, useContext, useState } from 'react';
import * as authApi from '../api/auth';
import { setAccessToken } from '../api/client';
import type { UserProfile } from '../types/models';

interface AuthContextValue {
  user: UserProfile | null;
  isAuthenticated: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, fullName: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [refreshToken, setRefreshToken] = useState<string | null>(null);

  async function applySession(access: string, refresh: string) {
    setAccessToken(access);
    setRefreshToken(refresh);
    const profile = await authApi.getProfile();
    setUser(profile);
  }

  async function signIn(email: string, password: string) {
    const tokens = await authApi.login(email, password);
    await applySession(tokens.accessToken, tokens.refreshToken);
  }

  async function signUp(email: string, password: string, fullName: string) {
    const tokens = await authApi.register({ email, password, fullName });
    await applySession(tokens.accessToken, tokens.refreshToken);
  }

  async function signOut() {
    if (refreshToken) {
      await authApi.logout(refreshToken).catch(() => undefined);
    }
    setAccessToken(null);
    setRefreshToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: user !== null,
        signIn,
        signUp,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
