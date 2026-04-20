// src/pages/LoginPage.jsx
// Auth page with Email/Password and Google OAuth.
// Redirects to /dashboard on success (or if already logged in).

import React, { useState, useCallback, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { signInWithEmail, signUpWithEmail, signInWithGoogle } from '../services/firebase';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const { user } = useAuth();
  const navigate  = useNavigate();
  const [mode,    setMode]    = useState('login'); // 'login' | 'signup'
  const [name,    setName]    = useState('');
  const [email,   setEmail]   = useState('');
  const [pw,      setPw]      = useState('');
  const [loading, setLoading] = useState(false);

  // Redirect already-authenticated users
  useEffect(() => { if (user) navigate('/dashboard', { replace: true }); }, [user, navigate]);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'signup') {
        await signUpWithEmail(email, pw, name);
        toast.success('Account created! Welcome to CodeTrace 🎉', { className: 'ct-toast' });
      } else {
        await signInWithEmail(email, pw);
        toast.success('Welcome back!', { className: 'ct-toast' });
      }
      navigate('/dashboard');
    } catch (err) {
      toast.error(humaniseError(err.code), { className: 'ct-toast' });
    } finally {
      setLoading(false);
    }
  }, [mode, email, pw, name, navigate]);

  const handleGoogle = useCallback(async () => {
    setLoading(true);
    try {
      await signInWithGoogle();
      navigate('/dashboard');
    } catch (err) {
      toast.error(humaniseError(err.code), { className: 'ct-toast' });
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  return (
    <div className="min-h-screen bg-surface-900 bg-grid-pattern bg-grid flex items-center justify-center px-4">
      {/* Ambient glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-brand-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md animate-slide-up">
        {/* Brand */}
        <div className="text-center mb-8">
          <span className="text-5xl">⬡</span>
          <h1 className="font-display font-bold text-3xl text-white mt-2">
            Code<span className="text-brand-400">Trace</span>
          </h1>
          <p className="text-gray-500 text-sm font-body mt-1">Your Personal Problem-Solving Journal</p>
        </div>

        <div className="glass-card p-8">
          {/* Mode toggle */}
          <div className="flex bg-surface-700/60 rounded-xl p-1 mb-6">
            {['login', 'signup'].map(m => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`flex-1 py-2 text-sm font-display font-semibold rounded-lg transition-all duration-200 ${
                  mode === m ? 'bg-brand-500 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                {m === 'login' ? 'Sign In' : 'Sign Up'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <input
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Your name"
                required
                className="input-field"
              />
            )}
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="Email address"
              required
              className="input-field"
            />
            <input
              type="password"
              value={pw}
              onChange={e => setPw(e.target.value)}
              placeholder="Password (min. 6 characters)"
              required
              minLength={6}
              className="input-field"
            />
            <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
              {loading ? 'Please wait…' : mode === 'login' ? 'Sign In →' : 'Create Account →'}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="flex-1 h-px bg-surface-600" />
            <span className="text-xs text-gray-600 font-mono">OR</span>
            <div className="flex-1 h-px bg-surface-600" />
          </div>

          <button
            onClick={handleGoogle}
            disabled={loading}
            className="btn-ghost w-full flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </button>
        </div>

        <p className="text-center text-gray-600 text-xs mt-6 font-body">
          Built for competitive programmers who want to grow systematically.
        </p>
      </div>
    </div>
  );
}

function humaniseError(code) {
  const map = {
    'auth/email-already-in-use':   'That email is already registered.',
    'auth/invalid-email':          'Invalid email address.',
    'auth/wrong-password':         'Incorrect password.',
    'auth/user-not-found':         'No account found with this email.',
    'auth/weak-password':          'Password must be at least 6 characters.',
    'auth/popup-closed-by-user':   'Google sign-in was cancelled.',
  };
  return map[code] || 'Something went wrong. Please try again.';
}
