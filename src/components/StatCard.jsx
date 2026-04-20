// src/components/StatCard.jsx
// Reusable KPI card used across Dashboard and Analytics.

import React from 'react';

export default function StatCard({ label, value, sub, accent = 'brand', icon }) {
  const ring = {
    brand:  'border-brand-500/30  text-brand-400',
    cyan:   'border-accent-cyan/30  text-accent-cyan',
    amber:  'border-accent-amber/30 text-accent-amber',
    violet: 'border-accent-violet/30 text-accent-violet',
    green:  'border-accent-green/30  text-accent-green',
    rose:   'border-accent-rose/30   text-accent-rose',
  }[accent] || 'border-brand-500/30 text-brand-400';

  return (
    <div className="glass-card p-5 flex flex-col gap-2 animate-slide-up hover:border-surface-500/80 transition-colors duration-200">
      <div className="flex items-center justify-between">
        <span className="text-xs font-mono uppercase tracking-widest text-gray-500">{label}</span>
        {icon && <span className={`text-lg ${ring.split(' ')[1]}`}>{icon}</span>}
      </div>
      <p className={`font-display font-bold text-3xl ${ring.split(' ')[1]}`}>{value}</p>
      {sub && <p className="text-xs text-gray-500 font-body">{sub}</p>}
    </div>
  );
}
