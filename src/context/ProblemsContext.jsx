// src/context/ProblemsContext.jsx
// Centralises all problem data so Dashboard, Analytics, and RevisionQueue
// share a single source of truth without duplicating Firestore fetches.

import React, { createContext, useContext, useState, useCallback } from 'react';
import { useAuth } from './AuthContext';
import {
  addProblem, updateProblem, deleteProblem, fetchProblems,
} from '../services/firebase';
import toast from 'react-hot-toast';

const ProblemsContext = createContext(null);

export function ProblemsProvider({ children }) {
  const { user } = useAuth();
  const [problems, setProblems] = useState([]);
  const [loading,  setLoading]  = useState(false);
  const [fetched,  setFetched]  = useState(false); // avoid redundant fetches

  // ── Fetch ──────────────────────────────────────────────────────────────────
  const loadProblems = useCallback(async (force = false) => {
    if (!user || (fetched && !force)) return;
    setLoading(true);
    try {
      const data = await fetchProblems(user.uid);
      setProblems(data);
      setFetched(true);
    } catch (err) {
      toast.error('Failed to load problems');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [user, fetched]);

  // ── Add ────────────────────────────────────────────────────────────────────
  const addEntry = useCallback(async (data) => {
    const ref = await addProblem(user.uid, data);
    const newEntry = { id: ref.id, ...data, createdAt: new Date(), updatedAt: new Date() };
    setProblems(prev => [newEntry, ...prev]);
    toast.success('Problem logged! 🎯', { className: 'ct-toast' });
    return newEntry;
  }, [user]);

  // ── Update ─────────────────────────────────────────────────────────────────
  const editEntry = useCallback(async (id, data) => {
    await updateProblem(user.uid, id, data);
    setProblems(prev => prev.map(p =>
      p.id === id ? { ...p, ...data, updatedAt: new Date() } : p
    ));
    toast.success('Problem updated ✓', { className: 'ct-toast' });
  }, [user]);

  // ── Delete ─────────────────────────────────────────────────────────────────
  const removeEntry = useCallback(async (id) => {
    await deleteProblem(user.uid, id);
    setProblems(prev => prev.filter(p => p.id !== id));
    toast.success('Problem removed', { className: 'ct-toast' });
  }, [user]);

  return (
    <ProblemsContext.Provider value={{ problems, loading, loadProblems, addEntry, editEntry, removeEntry }}>
      {children}
    </ProblemsContext.Provider>
  );
}

export function useProblems() {
  const ctx = useContext(ProblemsContext);
  if (!ctx) throw new Error('useProblems must be used within <ProblemsProvider>');
  return ctx;
}
