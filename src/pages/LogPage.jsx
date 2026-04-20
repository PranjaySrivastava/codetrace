// src/pages/LogPage.jsx
// Page for logging a new problem.
// Thin wrapper around ProblemForm — keeps routing logic separate from form logic.

import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProblems } from '../context/ProblemsContext';
import ProblemForm from '../components/ProblemForm';

export default function LogPage() {
  const { addEntry }    = useProblems();
  const navigate         = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = useCallback(async (form) => {
    if (!form.title.trim()) return;
    setSubmitting(true);
    try {
      await addEntry(form);
      navigate('/problems');
    } finally {
      setSubmitting(false);
    }
  }, [addEntry, navigate]);

  return (
    <div className="max-w-2xl animate-fade-in">
      <div className="mb-8">
        <p className="text-xs font-mono text-brand-400 uppercase tracking-widest mb-1">New Entry</p>
        <h1 className="font-display font-bold text-2xl md:text-3xl text-white">Log a Problem</h1>
        <p className="text-gray-500 text-sm font-body mt-1">
          Document what you solved, how long it took, and what you learned.
        </p>
      </div>

      <div className="glass-card p-6 md:p-8">
        <ProblemForm onSubmit={handleSubmit} submitting={submitting} />
      </div>
    </div>
  );
}
