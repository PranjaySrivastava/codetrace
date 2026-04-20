// src/pages/AnalyticsPage.jsx
// Deep analytics: topic breakdown, failure rate, time distribution.
// All expensive calculations delegated to useAnalytics (useMemo inside).

import React, { useEffect, useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, Radar, Cell,
  LineChart, Line, CartesianGrid, Legend,
} from 'recharts';
import { useProblems }  from '../context/ProblemsContext';
import { useAnalytics } from '../hooks/useAnalytics';
import StatCard         from '../components/StatCard';
import { PageSkeleton } from '../components/Skeletons';

const BAR_COLORS = ['#14b891','#22d3ee','#a78bfa','#fbbf24','#fb7185','#4ade80','#f97316','#60a5fa'];

function DarkTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card px-3 py-2 text-xs font-mono border border-surface-500/60">
      <p className="text-gray-400 mb-1">{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color || '#14b891' }}>
          {p.name}: <strong>{p.value}</strong>
        </p>
      ))}
    </div>
  );
}

export default function AnalyticsPage() {
  const { problems, loading, loadProblems } = useProblems();
  const {
    difficultyCounts, topicStats, weakAreas,
    dailyActivity, streak, totalTime,
  } = useAnalytics(problems);

  useEffect(() => { loadProblems(); }, [loadProblems]);

  // Top 8 topics by count for bar chart (useMemo inside hook already; slice here)
  const topTopics = useMemo(() => topicStats.slice(0, 8), [topicStats]);

  // Radar needs max 8 topics with a "score" (inverse of avg time, normalised)
  const radarData = useMemo(() => {
    if (!topicStats.length) return [];
    const maxTime = Math.max(...topicStats.map(t => t.avgTime), 1);
    return topicStats.slice(0, 8).map(t => ({
      topic:   t.topic.length > 10 ? t.topic.slice(0, 10) + '…' : t.topic,
      score:   Math.round(100 - (t.avgTime / maxTime) * 100),  // higher = faster
      count:   t.count,
    }));
  }, [topicStats]);

  // Cumulative solved over time (running total from dailyActivity)
  const cumulativeData = useMemo(() => {
    let running = 0;
    return dailyActivity.map(d => {
      running += d.count;
      return { date: d.date, total: running };
    });
  }, [dailyActivity]);

  if (loading) return <PageSkeleton />;

  const avgTimePerProblem = problems.length
    ? Math.round(totalTime / problems.length)
    : 0;

  return (
    <div className="max-w-5xl animate-fade-in space-y-8">
      {/* Header */}
      <div>
        <p className="text-xs font-mono text-brand-400 uppercase tracking-widest mb-1">Insights</p>
        <h1 className="font-display font-bold text-2xl md:text-3xl text-white">Analytics</h1>
        <p className="text-gray-500 text-sm font-body mt-1">
          Understand your patterns, find your blind spots.
        </p>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Easy"      value={difficultyCounts.Easy}   accent="green"  icon="◎" sub="problems" />
        <StatCard label="Medium"    value={difficultyCounts.Medium} accent="amber"  icon="◎" sub="problems" />
        <StatCard label="Hard"      value={difficultyCounts.Hard}   accent="rose"   icon="◎" sub="problems" />
        <StatCard label="Avg Time"  value={`${avgTimePerProblem}m`} accent="violet" icon="⏱" sub="per problem" />
      </div>

      {/* Charts Row 1 */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Topic frequency bar chart */}
        <div className="glass-card p-6">
          <h2 className="font-display font-semibold text-white mb-1">Problems by Topic</h2>
          <p className="text-xs text-gray-500 font-mono mb-4">Top 8 most practiced tags</p>
          {topTopics.length ? (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={topTopics} layout="vertical" margin={{ left: 0, right: 16 }}>
                <XAxis type="number" tick={{ fontSize: 10, fill: '#484f58' }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="topic" tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} width={90} />
                <Tooltip content={<DarkTooltip />} />
                <Bar dataKey="count" name="Count" radius={[0, 4, 4, 0]}>
                  {topTopics.map((_, i) => <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : <EmptyState />}
        </div>

        {/* Skill radar */}
        <div className="glass-card p-6">
          <h2 className="font-display font-semibold text-white mb-1">Speed Radar</h2>
          <p className="text-xs text-gray-500 font-mono mb-4">
            Higher = faster solve time (strength indicator)
          </p>
          {radarData.length >= 3 ? (
            <ResponsiveContainer width="100%" height={240}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#30363d" />
                <PolarAngleAxis dataKey="topic" tick={{ fontSize: 9, fill: '#9ca3af' }} />
                <Radar name="Speed Score" dataKey="score" stroke="#14b891" fill="#14b891" fillOpacity={0.15} />
                <Tooltip content={<DarkTooltip />} />
              </RadarChart>
            </ResponsiveContainer>
          ) : (
            <EmptyState msg="Log problems with at least 3 different topics to see the radar." />
          )}
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Avg time per topic */}
        <div className="glass-card p-6">
          <h2 className="font-display font-semibold text-white mb-1">Avg Solve Time by Topic</h2>
          <p className="text-xs text-gray-500 font-mono mb-4">Minutes · longer = harder for you</p>
          {topTopics.length ? (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={topTopics} layout="vertical" margin={{ left: 0, right: 16 }}>
                <XAxis type="number" tick={{ fontSize: 10, fill: '#484f58' }} axisLine={false} tickLine={false} unit="m" />
                <YAxis type="category" dataKey="topic" tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} width={90} />
                <Tooltip content={<DarkTooltip />} />
                <Bar dataKey="avgTime" name="Avg Time (min)" radius={[0, 4, 4, 0]} fill="#a78bfa" />
              </BarChart>
            </ResponsiveContainer>
          ) : <EmptyState />}
        </div>

        {/* Cumulative growth line chart */}
        <div className="glass-card p-6">
          <h2 className="font-display font-semibold text-white mb-1">Cumulative Growth</h2>
          <p className="text-xs text-gray-500 font-mono mb-4">Total problems over the last 30 days</p>
          {cumulativeData.some(d => d.total > 0) ? (
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={cumulativeData.slice(-14)}>
                <CartesianGrid stroke="#21262d" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 9, fill: '#484f58' }} axisLine={false} tickLine={false} interval={2} />
                <YAxis tick={{ fontSize: 9, fill: '#484f58' }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip content={<DarkTooltip />} />
                <Line type="monotone" dataKey="total" name="Total Solved" stroke="#22d3ee" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          ) : <EmptyState />}
        </div>
      </div>

      {/* Weak Areas Deep-Dive Table */}
      <div className="glass-card p-6">
        <h2 className="font-display font-semibold text-white mb-1">Weak Area Analysis</h2>
        <p className="text-xs text-gray-500 font-mono mb-5">
          Topics ranked by average solve time — your highest-leverage revision targets.
        </p>
        {topicStats.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-surface-700/50">
                  {['Topic','Count','Avg Time','Hard %','Verdict'].map(h => (
                    <th key={h} className="text-left py-2 px-3 text-xs font-mono uppercase tracking-wider text-gray-600">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {topicStats.map((t, i) => {
                  const verdict = t.avgTime > 45
                    ? { label: '⚠ Needs Work',  cls: 'text-accent-rose' }
                    : t.avgTime > 25
                    ? { label: '△ Improving',   cls: 'text-accent-amber' }
                    : { label: '✓ Comfortable',  cls: 'text-accent-green' };
                  return (
                    <tr key={t.topic} className="border-b border-surface-700/20 last:border-0 hover:bg-surface-700/20">
                      <td className="py-3 px-3 font-body text-gray-200">{t.topic}</td>
                      <td className="py-3 px-3 font-mono text-gray-400">{t.count}</td>
                      <td className="py-3 px-3 font-mono text-gray-300">{t.avgTime}m</td>
                      <td className="py-3 px-3 font-mono text-gray-400">{t.hardPercent}%</td>
                      <td className={`py-3 px-3 font-mono text-xs ${verdict.cls}`}>{verdict.label}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState msg="Log problems with topic tags to see analysis." />
        )}
      </div>
    </div>
  );
}

function EmptyState({ msg = 'Log more problems to unlock this chart.' }) {
  return (
    <div className="flex flex-col items-center justify-center h-40 text-gray-600">
      <span className="text-3xl mb-2">📈</span>
      <p className="text-sm font-body text-center">{msg}</p>
    </div>
  );
}
