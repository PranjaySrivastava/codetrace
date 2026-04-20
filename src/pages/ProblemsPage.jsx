// src/pages/ProblemsPage.jsx
// Full problem journal with search, filter, inline edit, and delete.
// useMemo filters the list client-side without re-fetching from Firestore.
// useCallback memoises all event handlers passed into child components.

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useProblems }  from '../context/ProblemsContext';
import { useAuth }      from '../context/AuthContext';
import ProblemForm      from '../components/ProblemForm';
import { TableRowSkeleton } from '../components/Skeletons';
import ReactMarkdown    from 'react-markdown';
import { formatDistanceToNow, format } from 'date-fns';
import toast from 'react-hot-toast';

const STATUS_COLORS = {
  Solved:       'text-accent-green  border-accent-green/30  bg-accent-green/5',
  Attempted:    'text-accent-amber  border-accent-amber/30  bg-accent-amber/5',
  'Need Review':'text-accent-rose   border-accent-rose/30   bg-accent-rose/5',
};

export default function ProblemsPage() {
  const { problems, loading, loadProblems, editEntry, removeEntry } = useProblems();

  const [search,     setSearch]     = useState('');
  const [diffFilter, setDiffFilter] = useState('All');
  const [tagFilter,  setTagFilter]  = useState('All');
  const [editId,     setEditId]     = useState(null);
  const [expandId,   setExpandId]   = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { loadProblems(); }, [loadProblems]);

  // All unique tags across problems — recalculated only when problems change
  const allTags = useMemo(() => {
    const set = new Set();
    problems.forEach(p => (p.tags || []).forEach(t => set.add(t)));
    return ['All', ...Array.from(set).sort()];
  }, [problems]);

  // Client-side filtered list — avoids unnecessary Firestore round-trips
  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return problems.filter(p => {
      const matchSearch = !q || p.title.toLowerCase().includes(q) || (p.tags || []).some(t => t.toLowerCase().includes(q));
      const matchDiff   = diffFilter === 'All' || p.difficulty === diffFilter;
      const matchTag    = tagFilter  === 'All' || (p.tags || []).includes(tagFilter);
      return matchSearch && matchDiff && matchTag;
    });
  }, [problems, search, diffFilter, tagFilter]);

  const handleEdit = useCallback(async (form) => {
    setSubmitting(true);
    try {
      await editEntry(editId, form);
      setEditId(null);
    } finally {
      setSubmitting(false);
    }
  }, [editEntry, editId]);

  const handleDelete = useCallback(async (id, title) => {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
    try {
      await removeEntry(id);
    } catch {
      toast.error('Failed to delete problem', { className: 'ct-toast' });
    }
  }, [removeEntry]);

  const toggleExpand = useCallback((id) => {
    setExpandId(prev => prev === id ? null : id);
  }, []);

  const editingProblem = useMemo(() => problems.find(p => p.id === editId), [problems, editId]);

  return (
    <div className="max-w-5xl animate-fade-in space-y-6">
      {/* Header */}
      <div>
        <p className="text-xs font-mono text-brand-400 uppercase tracking-widest mb-1">Journal</p>
        <h1 className="font-display font-bold text-2xl md:text-3xl text-white">Problem Journal</h1>
        <p className="text-gray-500 text-sm font-body mt-1">
          {problems.length} problems logged · {filtered.length} shown
        </p>
      </div>

      {/* Filters bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by title or tag…"
          className="input-field flex-1"
        />
        <div className="flex gap-2">
          {['All', 'Easy', 'Medium', 'Hard'].map(d => (
            <button
              key={d}
              onClick={() => setDiffFilter(d)}
              className={`text-xs font-mono px-3 py-2 rounded-lg border transition-all ${
                diffFilter === d
                  ? 'bg-brand-500/20 text-brand-300 border-brand-500/50'
                  : 'bg-surface-700/50 text-gray-500 border-surface-600/50 hover:text-gray-300'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
        <select
          value={tagFilter}
          onChange={e => setTagFilter(e.target.value)}
          className="input-field sm:w-44 text-sm"
        >
          {allTags.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      {/* Edit modal */}
      {editId && editingProblem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="glass-card p-6 md:p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-slide-up">
            <h2 className="font-display font-bold text-lg text-white mb-6">Edit Problem</h2>
            <ProblemForm
              initial={editingProblem}
              onSubmit={handleEdit}
              onCancel={() => setEditId(null)}
              submitting={submitting}
            />
          </div>
        </div>
      )}

      {/* Table */}
      <div className="glass-card overflow-hidden">
        {/* Table head */}
        <div className="hidden md:grid grid-cols-[1fr_100px_90px_80px_80px] gap-4 px-5 py-3 border-b border-surface-700/50">
          {['Problem', 'Difficulty', 'Status', 'Time', 'Actions'].map(h => (
            <span key={h} className="text-xs font-mono uppercase tracking-wider text-gray-600">{h}</span>
          ))}
        </div>

        {loading ? (
          Array.from({ length: 6 }).map((_, i) => <TableRowSkeleton key={i} />)
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-4xl mb-3">📭</p>
            <p className="text-gray-500 font-body text-sm">
              {problems.length === 0 ? 'No problems logged yet. Start with the Log page!' : 'No results match your filters.'}
            </p>
          </div>
        ) : (
          filtered.map(p => (
            <ProblemRow
              key={p.id}
              problem={p}
              expanded={expandId === p.id}
              onToggle={toggleExpand}
              onEdit={setEditId}
              onDelete={handleDelete}
            />
          ))
        )}
      </div>
    </div>
  );
}

// ── Row component — memoised to avoid re-rendering siblings on expand ─────────
const ProblemRow = React.memo(function ProblemRow({ problem: p, expanded, onToggle, onEdit, onDelete }) {
  return (
    <div className="border-b border-surface-700/30 last:border-0">
      <div className="grid md:grid-cols-[1fr_100px_90px_80px_80px] gap-4 px-5 py-3.5 items-center hover:bg-surface-700/20 transition-colors cursor-pointer"
           onClick={() => onToggle(p.id)}>
        {/* Title */}
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            {p.url
              ? <a href={p.url} target="_blank" rel="noopener noreferrer"
                   onClick={e => e.stopPropagation()}
                   className="font-body font-medium text-gray-200 hover:text-white hover:underline underline-offset-2 text-sm truncate">
                  {p.title}
                </a>
              : <span className="font-body font-medium text-gray-200 text-sm truncate">{p.title}</span>
            }
          </div>
          <div className="flex gap-1.5 mt-1.5 flex-wrap">
            {(p.tags || []).slice(0, 4).map(t => <span key={t} className="tag-chip">{t}</span>)}
            {(p.tags || []).length > 4 && <span className="tag-chip">+{p.tags.length - 4}</span>}
          </div>
        </div>

        {/* Difficulty */}
        <span className={`badge hidden md:inline-flex self-start mt-1 ${
          p.difficulty === 'Easy' ? 'badge-easy' : p.difficulty === 'Medium' ? 'badge-medium' : 'badge-hard'
        }`}>{p.difficulty}</span>

        {/* Status */}
        <span className={`badge hidden md:inline-flex self-start mt-1 text-[10px] border ${STATUS_COLORS[p.status] || 'text-gray-400 border-gray-700'}`}>
          {p.status || 'Solved'}
        </span>

        {/* Time */}
        <span className="text-xs font-mono text-gray-500 hidden md:block">
          {p.timeTaken ? `${p.timeTaken}m` : '—'}
        </span>

        {/* Actions */}
        <div className="flex gap-2 hidden md:flex" onClick={e => e.stopPropagation()}>
          <button onClick={() => onEdit(p.id)} className="text-gray-600 hover:text-brand-400 transition-colors text-sm" title="Edit">✎</button>
          <button onClick={() => onDelete(p.id, p.title)} className="text-gray-600 hover:text-accent-rose transition-colors text-sm" title="Delete">✕</button>
        </div>
      </div>

      {/* Expanded detail */}
      {expanded && (
        <div className="px-5 pb-5 pt-1 border-t border-surface-700/30 animate-fade-in bg-surface-800/40">
          <div className="flex gap-3 mb-4 md:hidden flex-wrap">
            <span className={`badge ${p.difficulty === 'Easy' ? 'badge-easy' : p.difficulty === 'Medium' ? 'badge-medium' : 'badge-hard'}`}>{p.difficulty}</span>
            <span className={`badge border ${STATUS_COLORS[p.status] || 'text-gray-400 border-gray-700'}`}>{p.status || 'Solved'}</span>
            {p.timeTaken && <span className="badge border-surface-500 text-gray-400">{p.timeTaken}m</span>}
            <button onClick={() => onEdit(p.id)} className="btn-ghost text-xs py-1 px-3">Edit</button>
            <button onClick={() => onDelete(p.id, p.title)} className="text-xs text-accent-rose hover:text-red-400 font-mono px-1">Delete</button>
          </div>
          <p className="text-xs font-mono text-gray-600 mb-3">
            Logged {format(new Date(p.createdAt), 'PPP')} ·{' '}
            {formatDistanceToNow(new Date(p.createdAt), { addSuffix: true })}
          </p>
          {p.keyLearnings ? (
            <div className="prose prose-invert prose-sm max-w-none prose-p:text-gray-400 prose-code:text-brand-300 prose-code:bg-surface-700 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-headings:text-white prose-strong:text-gray-200">
              <ReactMarkdown>{p.keyLearnings}</ReactMarkdown>
            </div>
          ) : (
            <p className="text-gray-600 text-sm font-body italic">No key learnings recorded.</p>
          )}
        </div>
      )}
    </div>
  );
});
