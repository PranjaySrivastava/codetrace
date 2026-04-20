// src/components/ProtectedRoute.jsx
// Wraps private routes — redirects to /login if user is not authenticated.
// Shows a loading screen while Firebase resolves the auth session.

import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-surface-900 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <span className="text-4xl animate-pulse-slow">⬡</span>
          <p className="text-brand-400 font-mono text-sm animate-pulse">Initialising session…</p>
        </div>
      </div>
    );
  }

  return user ? children : <Navigate to="/login" replace />;
}
