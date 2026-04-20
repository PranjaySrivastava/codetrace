// src/context/AuthContext.jsx
// Global authentication state via Context API.
// Wraps the entire app so any component can call useAuth() without prop-drilling.

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { onAuthChange, logOut } from '../services/firebase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null);
  const [loading, setLoading] = useState(true); // true until Firebase resolves session

  useEffect(() => {
    // onAuthChange returns an unsubscribe fn — clean up on unmount
    const unsub = onAuthChange((firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });
    return unsub;
  }, []);

  // useCallback so consumers that receive this fn don't re-render unnecessarily
  const logout = useCallback(() => logOut(), []);

  return (
    <AuthContext.Provider value={{ user, loading, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook — throws a helpful error if used outside the provider
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>');
  return ctx;
}
