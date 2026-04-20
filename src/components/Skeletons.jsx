// src/components/Skeletons.jsx
// Reusable skeleton placeholders — animated shimmer while data loads.
// Using CSS animation defined in index.css (avoids runtime JS overhead).

import React from 'react';

export function CardSkeleton({ className = '' }) {
  return <div className={`skeleton h-32 ${className}`} />;
}

export function TableRowSkeleton() {
  return (
    <div className="flex items-center gap-4 px-4 py-3 border-b border-surface-700/50">
      <div className="skeleton h-4 w-48 rounded" />
      <div className="skeleton h-4 w-16 rounded ml-auto" />
      <div className="skeleton h-4 w-20 rounded" />
      <div className="skeleton h-4 w-12 rounded" />
    </div>
  );
}

export function ChartSkeleton() {
  return <div className="skeleton w-full rounded-2xl" style={{ height: 240 }} />;
}

export function PageSkeleton() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="skeleton h-8 w-48 rounded-xl" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <CardSkeleton key={i} />)}
      </div>
      <ChartSkeleton />
      {[...Array(5)].map((_, i) => <TableRowSkeleton key={i} />)}
    </div>
  );
}
