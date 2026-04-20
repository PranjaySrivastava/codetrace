// src/pages/RevisionPage.jsx
// Intelligent revision queue:
// 1. Weak topics (high avg solve time or Hard% > 50%) bubble to the top.
// 2. Within a topic, the oldest solved problem is suggested first (spaced-repetition logic).
// 3. "Need Review" status problems always appear in the queue.
// All ranking logic lives in useMemo to avoid re-running on unrelated renders.

import React, { useEffect, useMemo, useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { useProblems }  from '../context/ProblemsContext';
import { useAnalytics } from '../hooks/useAnalytics';
import { formatDistanceToNow, differenceInDays } from 'date-fns';
import toast from 'react-hot-toast';

const STALENESS_DAYS = 14; // problems not revisited in 14+ days are "stale"

export default function RevisionPage() {
  const { problems, loading, loadProblems, editEntry } = useProblems();
  const { weakAreas, topicStats }                       = useAnalytics(problems);
  const [markingId, setMarkingId] = useState(null);

  useEffect(() => { loadProblems(); }, [loadProblems]);

  // ── Build revision queue ───────────────────────────────────────────────────
  const revisionQueue = useMemo(() => {
    if (!problems.length) return [];

    const weakTopicNames = new Set(weakAreas.map(t => t.topic));

    // Score each problem:
    // +40 if status is "Need Review"
    // +30 if it belongs to a weak topic
    // +20 if it hasn't been touched in 14+ days (stale)
    // +10 if difficulty is Hard
    // + staleness bonus (days since last update / 10, capped at 20)
    const scored = problems.map(p => {
      const daysSince = differenceInDays(new Date(), new Date(p.updatedAt ?? p.createdAt));
      let score = 0;
      if (p.status === 'Need Review') score += 40;
      if ((p.tags || []).some(t => weakTopicNames.has(t))) score += 30;
      if (daysSince >= STALENESS_DAYS) score += 20;
      if (p.difficulty === 'Hard') score += 10;
      score += Math.min(Math.floor(daysSince / 10), 20);
      return { ...p, score, daysSince };
    });

    return scored
      .filter(p => p.score > 0)                  // only include problems worth revising
      .sort((a, b) => b.score - a.score)          // highest priority first
      .slice(0, 20);                              // cap at 20 so the list stays actionable
  }, [problems, weakAreas]);

  // Mark as revised — sets status back to "Solved" and bumps updatedAt
  const markRevised = useCallback(async (p) => {
    setMarkingId(p.id);
    try {
      await editEntry(p.id, { status: 'Solved' });
      toast.success(`"${p.title}" marked as revised ✓`, { className: 'ct-toast' });
    } finally {
      setMarkingId(null);
    }
  }, [editEntry]);

  // Weak topic summary cards
  const weakSummary = useMemo(() =>
    topicStats.filter(t => t.avgTime > 25 || t.hardPercent > 50).slice(0, 6),
  [topicStats]);

  if (loading) {
    return (
      <div className="max-w-3xl space-y-4 animate-pulse">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="skeleton h-20 rounded-2xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="max-w-3xl animate-fade-in space-y-8">
      {/* Header */}
      <div>
        <p className="text-xs font-mono text-brand-400 uppercase tracking-widest mb-1">Smart Queue</p>
        <h1 className="font-display font-bold text-2xl md:text-3xl text-white">Revision Queue</h1>
        <p className="text-gray-500 text-sm font-body mt-1">
          Prioritised by weakness, staleness, and difficulty — tackle these next.
        </p>
      </div>

      {/* Weak topics strip */}
      {weakSummary.length > 0 && (
        <div className="glass-card p-5">
          <p className="text-xs font-mono uppercase tracking-wider text-gray-500 mb-3">⚠ Weak Topics Detected</p>
          <div className="flex flex-wrap gap-2">
            {weakSummary.map(t => (
              <div key={t.topic} className="flex items-center gap-2 bg-accent-rose/5 border border-accent-rose/20 rounded-xl px-3 py-1.5">
                <span className="text-sm font-body text-gray-200">{t.topic}</span>
                <span className="text-xs font-mono text-accent-rose">{t.avgTime}m avg</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Queue */}
      {revisionQueue.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <p className="text-5xl mb-4">🎉</p>
          <h2 className="font-display font-bold text-xl text-white mb-2">You're all caught up!</h2>
          <p className="text-gray-500 text-sm font-body mb-6">
            No revision needed right now. Keep logging problems and your queue will update automatically.
          </p>
          <Link to="/log" className="btn-primary inline-flex">Log a New Problem</Link>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs font-mono text-gray-600">
            {revisionQueue.length} problems in queue · sorted by priority score
          </p>
          {revisionQueue.map((p, idx) => (
            <QueueCard
              key={p.id}
              problem={p}
              rank={idx + 1}
              onMarkRevised={markRevised}
              isMarking={markingId === p.id}
              weakTopics={new Set(weakAreas.map(t => t.topic))}
            />
          ))}
        </div>
      )}

      {/* Tips */}
      <div className="glass-card p-6 border-l-2 border-brand-500/50">
        <p className="text-xs font-mono uppercase tracking-wider text-gray-500 mb-3">💡 Revision Strategy</p>
        <div className="space-y-2 text-sm text-gray-400 font-body">
          <p>• Problems marked <span className="text-accent-rose font-mono">"Need Review"</span> always appear first.</p>
          <p>• Problems in weak topics (high avg solve time) are ranked higher.</p>
          <p>• Problems untouched for {STALENESS_DAYS}+ days get a staleness boost.</p>
          <p>• Aim to clear your queue weekly for optimal retention.</p>
        </div>
      </div>
    </div>
  );
}

// ── Queue card ────────────────────────────────────────────────────────────────
function QueueCard({ problem: p, rank, onMarkRevised, isMarking, weakTopics }) {
  const isWeak    = (p.tags || []).some(t => weakTopics.has(t));
  const isStale   = p.daysSince >= STALENESS_DAYS;
  const isReview  = p.status === 'Need Review';

  return (
    <div className="glass-card p-4 flex gap-4 items-start animate-slide-up hover:border-surface-500/80 transition-colors">
      {/* Rank */}
      <div className="w-8 h-8 rounded-lg bg-surface-700/60 flex items-center justify-center text-xs font-mono text-gray-500 flex-shrink-0 mt-0.5">
        {rank}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap mb-1.5">
          <span className={`badge ${
            p.difficulty === 'Easy' ? 'badge-easy' : p.difficulty === 'Medium' ? 'badge-medium' : 'badge-hard'
          }`}>{p.difficulty}</span>
          {isReview && <span className="badge border-accent-rose/40 text-accent-rose bg-accent-rose/5">Need Review</span>}
          {isWeak   && <span className="badge border-accent-amber/40 text-accent-amber bg-accent-amber/5">Weak Topic</span>}
          {isStale  && <span className="badge border-surface-500 text-gray-500">Stale {p.daysSince}d ago</span>}
        </div>

        <p className="font-body font-medium text-gray-200 text-sm mb-1">
          {p.url
            ? <a href={p.url} target="_blank" rel="noopener noreferrer" className="hover:text-white hover:underline">{p.title}</a>
            : p.title
          }
        </p>

        <div className="flex items-center gap-3 flex-wrap">
          {(p.tags || []).slice(0, 4).map(t => (
            <span key={t} className={`tag-chip ${weakTopics.has(t) ? 'text-accent-amber border-accent-amber/30' : ''}`}>
              {t}
            </span>
          ))}
          {p.timeTaken && (
            <span className="text-xs font-mono text-gray-600">{p.timeTaken}m last solve</span>
          )}
        </div>
      </div>

      {/* CTA */}
      <div className="flex flex-col gap-2 flex-shrink-0">
        <button
          onClick={() => onMarkRevised(p)}
          disabled={isMarking}
          className="btn-primary text-xs py-1.5 px-3"
        >
          {isMarking ? '…' : '✓ Revised'}
        </button>
        {p.url && (
          <a href={p.url} target="_blank" rel="noopener noreferrer" className="btn-ghost text-xs py-1.5 px-3 text-center">
            Solve →
          </a>
        )}
      </div>
    </div>
  );
}
