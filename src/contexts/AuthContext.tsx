import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest, getAuthToken, setAuthToken } from '../lib/api.ts';
import type { MemberRecord, PermissionKey, PublicUser } from '../types/ecosystem.ts';

interface AuthContextValue {
  user: PublicUser | null;
  member: MemberRecord | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ user: PublicUser; member: MemberRecord | null }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  hasPermission: (perm: PermissionKey) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [member, setMember] = useState<MemberRecord | null>(null);
  const [loading, setLoading] = useState<boolean>(Boolean(getAuthToken()));

  const refreshUser = useCallback(async () => {
    const token = getAuthToken();
    if (!token) {
      setUser(null);
      setMember(null);
      setLoading(false);
      return;
    }
    try {
      const data = await apiRequest<{ user: PublicUser; member: MemberRecord | null }>('/auth/user');
      setUser(data.user);
      setMember(data.member);
    } catch {
      setAuthToken(null);
      setUser(null);
      setMember(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const login = async (email: string, password: string) => {
    const data = await apiRequest<{ token: string; user: PublicUser; member: MemberRecord | null }>('/auth/login', {
      method: 'POST',
      body: { email, password },
    });
    setAuthToken(data.token);
    setUser(data.user);
    setMember(data.member);
    return { user: data.user, member: data.member };
  };

  const logout = async () => {
    try {
      if (getAuthToken()) {
        await apiRequest('/auth/logout', { method: 'POST' });
      }
    } catch {
      // Ignore network error during logout
    }
    setAuthToken(null);
    setUser(null);
    setMember(null);
  };

  const hasPermission = (perm: PermissionKey): boolean => {
    if (!user) return false;
    if (user.role === 'Super Admin') return true;
    return user.permissions.includes(perm);
  };

  return (
    <AuthContext.Provider value={{ user, member, loading, login, logout, refreshUser, hasPermission }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
