// src/components/ProblemForm.jsx
// Controlled form for logging/editing a problem.
// useRef is used for auto-focusing the title field on mount (UX decision).
// useCallback memoises handlers to avoid unnecessary child re-renders.

import React, { useState, useRef, useEffect, useCallback } from 'react';

const DIFFICULTY_OPTIONS = ['Easy', 'Medium', 'Hard'];
const TOPIC_OPTIONS = [
  'Arrays','Strings','Trees','Graphs','DP','Sorting','Hashing',
  'Recursion','Greedy','Math','Binary Search','Stack/Queue',
  'Linked List','Sliding Window','Two Pointers','Bit Manipulation',
];

const EMPTY = {
  title: '', url: '', difficulty: 'Medium', tags: [],
  timeTaken: '', status: 'Solved', keyLearnings: '',
};

export default function ProblemForm({ initial = EMPTY, onSubmit, onCancel, submitting }) {
  const [form, setForm] = useState({ ...EMPTY, ...initial });
  const titleRef = useRef(null);

  // Auto-focus the title field for fast keyboard entry (useRef usage)
  useEffect(() => { titleRef.current?.focus(); }, []);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  }, []);

  const toggleTag = useCallback((tag) => {
    setForm(prev => ({
      ...prev,
      tags: prev.tags.includes(tag)
        ? prev.tags.filter(t => t !== tag)
        : [...prev.tags, tag],
    }));
  }, []);

  const handleSubmit = useCallback((e) => {
    e.preventDefault();
    onSubmit(form);
  }, [form, onSubmit]);

  const difficultyColor = {
    Easy:   'text-accent-green  border-accent-green/40',
    Medium: 'text-accent-amber  border-accent-amber/40',
    Hard:   'text-accent-rose   border-accent-rose/40',
  }[form.difficulty];

  return (
    <form onSubmit={handleSubmit} className="space-y-5 animate-fade-in">
      {/* Title */}
      <div className="space-y-1.5">
        <label className="block text-xs font-mono text-gray-400 uppercase tracking-wider">Problem Title *</label>
        <input
          ref={titleRef}
          name="title"
          value={form.title}
          onChange={handleChange}
          placeholder="e.g. Two Sum"
          required
          className="input-field"
        />
      </div>

      {/* URL */}
      <div className="space-y-1.5">
        <label className="block text-xs font-mono text-gray-400 uppercase tracking-wider">Problem URL</label>
        <input
          name="url"
          value={form.url}
          onChange={handleChange}
          placeholder="https://leetcode.com/problems/two-sum"
          type="url"
          className="input-field"
        />
      </div>

      {/* Difficulty + Status + Time row */}
      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-1.5">
          <label className="block text-xs font-mono text-gray-400 uppercase tracking-wider">Difficulty</label>
          <select
            name="difficulty"
            value={form.difficulty}
            onChange={handleChange}
            className={`input-field appearance-none font-semibold ${difficultyColor}`}
          >
            {DIFFICULTY_OPTIONS.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-mono text-gray-400 uppercase tracking-wider">Status</label>
          <select name="status" value={form.status} onChange={handleChange} className="input-field">
            {['Solved','Attempted','Need Review'].map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-mono text-gray-400 uppercase tracking-wider">Time (min)</label>
          <input
            name="timeTaken"
            value={form.timeTaken}
            onChange={handleChange}
            type="number"
            min="1"
            max="300"
            placeholder="30"
            className="input-field"
          />
        </div>
      </div>

      {/* Tags */}
      <div className="space-y-2">
        <label className="block text-xs font-mono text-gray-400 uppercase tracking-wider">
          Topic Tags <span className="normal-case text-gray-600">({form.tags.length} selected)</span>
        </label>
        <div className="flex flex-wrap gap-2">
          {TOPIC_OPTIONS.map(tag => (
            <button
              key={tag}
              type="button"
              onClick={() => toggleTag(tag)}
              className={`text-xs font-mono px-2.5 py-1 rounded-md border transition-all duration-150 ${
                form.tags.includes(tag)
                  ? 'bg-brand-500/20 text-brand-300 border-brand-500/50'
                  : 'bg-surface-700/50 text-gray-500 border-surface-600/50 hover:text-gray-300 hover:border-surface-500'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Key Learnings */}
      <div className="space-y-1.5">
        <label className="block text-xs font-mono text-gray-400 uppercase tracking-wider">
          Key Learnings <span className="normal-case text-gray-600">(supports markdown)</span>
        </label>
        <textarea
          name="keyLearnings"
          value={form.keyLearnings}
          onChange={handleChange}
          placeholder="What did you learn? What patterns did you use? What tripped you up?"
          rows={5}
          className="input-field font-mono text-sm resize-none leading-relaxed"
        />
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={submitting} className="btn-primary flex-1">
          {submitting ? 'Saving…' : initial?.id ? 'Update Problem' : 'Log Problem ✦'}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-ghost">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
