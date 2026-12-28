import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState({
    role: null,
    name: null,
    contact: null,
    user: null,
    provider: null,
    admin: null,
  });
  const [loading, setLoading] = useState(true);

  const refreshSession = useCallback(async () => {
    try {
      const data = await api.me();
      setSession({
        role: data?.role || null,
        name: data?.name || null,
        contact: data?.contact || null,
        user: data?.user || null,
        provider: data?.provider || null,
        admin: data?.admin || null,
      });
    } catch {
      setSession({ role: null, name: null, contact: null, user: null, provider: null, admin: null });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const logout = useCallback(async () => {
    try {
      await api.logout();
    } catch {
      // ignore network error on logout
    }
    setSession({ role: null, name: null, contact: null, user: null, provider: null, admin: null });
  }, []);

  return (
    <AuthContext.Provider value={{ session, loading, refreshSession, setSession, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
