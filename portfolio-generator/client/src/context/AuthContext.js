import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AuthContext = createContext();
const API = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
const TOKEN_KEY = 'pg_token';
const GUEST_KEY = 'pg_guest';

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [token, setToken]     = useState(() => localStorage.getItem(TOKEN_KEY));
  const [isGuest, setIsGuest] = useState(() => !!localStorage.getItem(GUEST_KEY));
  const [loading, setLoading] = useState(true);

  const apiFetch = useCallback(async (path, opts = {}) => {
    const t = localStorage.getItem(TOKEN_KEY);
    const headers = {
      'Content-Type': 'application/json',
      ...(t ? { Authorization: `Bearer ${t}` } : {}),
      ...(opts.headers || {}),
    };
    const res = await fetch(`${API}${path}`, { ...opts, headers });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Request failed');
    return data;
  }, []);

  // Restore session
  useEffect(() => {
    const storedToken = localStorage.getItem(TOKEN_KEY);
    if (!storedToken) { setLoading(false); return; }
    apiFetch('/auth/me')
      .then(d => { setUser(d.user); setToken(storedToken); })
      .catch(() => { localStorage.removeItem(TOKEN_KEY); setToken(null); })
      .finally(() => setLoading(false));
  }, []);

  const register = async (username, email, password, name) => {
    const data = await apiFetch('/auth/register', {
      method: 'POST', body: JSON.stringify({ username, email, password, name })
    });
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.removeItem(GUEST_KEY);
    setToken(data.token); setUser(data.user); setIsGuest(false);
    return data;
  };

  const login = async (emailOrUsername, password) => {
    const data = await apiFetch('/auth/login', {
      method: 'POST', body: JSON.stringify({ emailOrUsername, password })
    });
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.removeItem(GUEST_KEY);
    setToken(data.token); setUser(data.user); setIsGuest(false);
    return data;
  };

  const continueAsGuest = () => {
    localStorage.setItem(GUEST_KEY, 'true');
    localStorage.removeItem(TOKEN_KEY);
    setIsGuest(true); setUser(null); setToken(null);
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(GUEST_KEY);
    setToken(null); setUser(null); setIsGuest(false);
  };

  const updateProfile = async (updates) => {
    const data = await apiFetch('/auth/profile', { method: 'PUT', body: JSON.stringify(updates) });
    setUser(data.user); return data;
  };

  const changePassword = async (currentPassword, newPassword) =>
    apiFetch('/auth/change-password', { method: 'PUT', body: JSON.stringify({ currentPassword, newPassword }) });

  return (
    <AuthContext.Provider value={{
      user, token, loading,
      isLoggedIn: !!user,
      isGuest,
      register, login, logout, continueAsGuest, updateProfile, changePassword,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
