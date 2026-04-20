// src/pages/DashboardPage.jsx
// Main landing page after login.
// Uses useMemo (via useAnalytics hook) for all computed stats.

import React, { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import { useAuth }      from '../context/AuthContext';
import { useProblems }  from '../context/ProblemsContext';
import { useAnalytics } from '../hooks/useAnalytics';
import StatCard         from '../components/StatCard';
import { PageSkeleton } from '../components/Skeletons';
import { format, formatDistanceToNow } from 'date-fns';

const DIFF_COLORS = { Easy: '#4ade80', Medium: '#fbbf24', Hard: '#fb7185' };
const CHART_COLORS = ['#14b891', '#22d3ee', '#a78bfa', '#fbbf24', '#fb7185'];

// Custom tooltip styled to match the dark theme
function DarkTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card px-3 py-2 text-xs font-mono border border-surface-500/60">
      <p className="text-gray-400 mb-1">{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color }}>
          {p.name}: <strong>{p.value}</strong>
        </p>
      ))}
    </div>
  );
}

export default function DashboardPage() {
  const { user }                        = useAuth();
  const { problems, loading, loadProblems } = useProblems();
  const { difficultyCounts, dailyActivity, streak, totalTime, weakAreas } = useAnalytics(problems);

  useEffect(() => { loadProblems(); }, [loadProblems]);

  // Pie data memoised here rather than inside render to avoid re-computation
  const pieData = useMemo(() =>
    Object.entries(difficultyCounts)
      .filter(([, v]) => v > 0)
      .map(([name, value]) => ({ name, value })),
  [difficultyCounts]);

  // Slice last 14 days for the area chart to keep it readable
  const chartData = useMemo(() => dailyActivity.slice(-14), [dailyActivity]);

  if (loading) return <PageSkeleton />;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="space-y-8 animate-fade-in max-w-6xl">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <p className="text-gray-500 text-sm font-mono">{greeting} 👋</p>
          <h1 className="font-display font-bold text-2xl md:text-3xl text-white mt-1">
            {user?.displayName?.split(' ')[0] || 'Coder'}'s Dashboard
          </h1>
          <p className="text-gray-500 text-sm font-body mt-1">
            {format(new Date(), 'EEEE, MMMM d yyyy')}
          </p>
        </div>
        <Link to="/log" className="btn-primary flex items-center gap-2">
          <span className="text-lg">+</span> Log Problem
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Solved"   value={problems.length}                  icon="◈" accent="brand"  sub="problems logged" />
        <StatCard label="Current Streak" value={`${streak}d`}                     icon="🔥" accent="amber"  sub="consecutive days" />
        <StatCard label="Time Invested"  value={`${Math.round(totalTime/60)}h`}  icon="⏱" accent="cyan"   sub={`${totalTime} minutes total`} />
        <StatCard label="Hard Problems"  value={difficultyCounts.Hard}            icon="⚡" accent="rose"   sub={`${difficultyCounts.Easy} easy · ${difficultyCounts.Medium} medium`} />
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Activity area chart */}
        <div className="glass-card p-6 lg:col-span-2">
          <h2 className="font-display font-semibold text-white mb-1">Activity (Last 14 days)</h2>
          <p className="text-xs text-gray-500 font-mono mb-4">Problems logged per day</p>
          {chartData.some(d => d.count > 0) ? (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#14b891" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#14b891" stopOpacity={0}   />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#484f58' }} axisLine={false} tickLine={false} interval={1} />
                <YAxis tick={{ fontSize: 10, fill: '#484f58' }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip content={<DarkTooltip />} />
                <Area type="monotone" dataKey="count" name="Problems" stroke="#14b891" strokeWidth={2} fill="url(#grad)" dot={{ fill: '#14b891', r: 3 }} activeDot={{ r: 5 }} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <EmptyChart msg="No activity yet — start logging problems!" />
          )}
        </div>

        {/* Difficulty pie */}
        <div className="glass-card p-6">
          <h2 className="font-display font-semibold text-white mb-1">Difficulty Split</h2>
          <p className="text-xs text-gray-500 font-mono mb-4">Distribution by level</p>
          {pieData.length ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="45%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                  {pieData.map(entry => (
                    <Cell key={entry.name} fill={DIFF_COLORS[entry.name]} />
                  ))}
                </Pie>
                <Legend iconType="circle" iconSize={8} formatter={(v) => <span className="text-xs text-gray-400 font-mono">{v}</span>} />
                <Tooltip content={<DarkTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <EmptyChart msg="Log some problems to see your split." />
          )}
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Weak areas */}
        <div className="glass-card p-6">
          <h2 className="font-display font-semibold text-white mb-1">Weak Areas</h2>
          <p className="text-xs text-gray-500 font-mono mb-4">Topics with highest avg. solve time</p>
          {weakAreas.length ? (
            <div className="space-y-3">
              {weakAreas.map((t, i) => (
                <div key={t.topic} className="flex items-center gap-3">
                  <span className="text-xs font-mono text-gray-600 w-4">{i + 1}</span>
                  <span className="text-sm font-body text-gray-200 flex-1">{t.topic}</span>
                  <span className="badge badge-medium">{t.avgTime}m avg</span>
                  <span className="text-xs text-gray-600 font-mono">{t.count}×</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-600 text-sm font-body">Not enough data yet.</p>
          )}
        </div>

        {/* Recent problems */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display font-semibold text-white">Recent Problems</h2>
              <p className="text-xs text-gray-500 font-mono">Last 5 logged</p>
            </div>
            <Link to="/problems" className="text-xs text-brand-400 hover:text-brand-300 font-mono">
              View all →
            </Link>
          </div>
          {problems.length ? (
            <div className="space-y-2.5">
              {problems.slice(0, 5).map(p => (
                <div key={p.id} className="flex items-center gap-3 group">
                  <span className={`badge ${p.difficulty === 'Easy' ? 'badge-easy' : p.difficulty === 'Medium' ? 'badge-medium' : 'badge-hard'}`}>
                    {p.difficulty}
                  </span>
                  {p.url
                    ? <a href={p.url} target="_blank" rel="noopener noreferrer" className="text-sm font-body text-gray-300 hover:text-white truncate flex-1">{p.title}</a>
                    : <span className="text-sm font-body text-gray-300 truncate flex-1">{p.title}</span>
                  }
                  <span className="text-xs text-gray-600 font-mono flex-shrink-0">
                    {formatDistanceToNow(new Date(p.createdAt), { addSuffix: true })}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-600 text-sm font-body">No problems logged yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}

function EmptyChart({ msg }) {
  return (
    <div className="flex flex-col items-center justify-center h-40 text-gray-600">
      <span className="text-3xl mb-2">📊</span>
      <p className="text-sm font-body text-center">{msg}</p>
    </div>
  );
}
