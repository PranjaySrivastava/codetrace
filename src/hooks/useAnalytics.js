// src/hooks/useAnalytics.js
// All expensive analytics computations are memoised here with useMemo.
// Keeping them in a hook keeps page components clean and enables reuse.

import { useMemo } from 'react';
import { format, subDays, eachDayOfInterval, isWithinInterval, startOfDay } from 'date-fns';

const TOPIC_LIST = ['Arrays','Strings','Trees','Graphs','DP','Sorting','Hashing','Recursion','Greedy','Math','Binary Search','Stack/Queue','Linked List','Sliding Window','Two Pointers'];

/**
 * Derives all analytics from the raw problems array.
 * Recalculates only when `problems` reference changes.
 */
export function useAnalytics(problems) {
  // ── Difficulty counts ──────────────────────────────────────────────────────
  const difficultyCounts = useMemo(() => {
    const counts = { Easy: 0, Medium: 0, Hard: 0 };
    problems.forEach(p => { if (counts[p.difficulty] !== undefined) counts[p.difficulty]++; });
    return counts;
  }, [problems]);

  // ── Problems solved per day (last 30 days) ─────────────────────────────────
  const dailyActivity = useMemo(() => {
    const end   = new Date();
    const start = subDays(end, 29);
    const days  = eachDayOfInterval({ start, end });
    return days.map(day => {
      const count = problems.filter(p =>
        p.createdAt && isWithinInterval(startOfDay(new Date(p.createdAt)), {
          start: startOfDay(day),
          end:   startOfDay(day),
        })
      ).length;
      return { date: format(day, 'MMM d'), count };
    });
  }, [problems]);

  // ── Topic performance ──────────────────────────────────────────────────────
  // For each topic: how many solved, avg time, failure rate proxy (Hard %)
  const topicStats = useMemo(() => {
    const map = {};
    problems.forEach(p => {
      (p.tags || []).forEach(tag => {
        if (!map[tag]) map[tag] = { topic: tag, count: 0, totalTime: 0, hard: 0 };
        map[tag].count++;
        map[tag].totalTime += Number(p.timeTaken) || 0;
        if (p.difficulty === 'Hard') map[tag].hard++;
      });
    });
    return Object.values(map).map(s => ({
      ...s,
      avgTime:     s.count ? Math.round(s.totalTime / s.count) : 0,
      hardPercent: s.count ? Math.round((s.hard / s.count) * 100) : 0,
    })).sort((a, b) => b.count - a.count);
  }, [problems]);

  // ── Weak areas: topics with highest avg time or hard% ─────────────────────
  const weakAreas = useMemo(() =>
    [...topicStats]
      .filter(t => t.count >= 1)
      .sort((a, b) => b.avgTime - a.avgTime)
      .slice(0, 5),
  [topicStats]);

  // ── Streak (consecutive active days) ──────────────────────────────────────
  const streak = useMemo(() => {
    let count = 0;
    let day   = new Date();
    const solved = new Set(
      problems.map(p => p.createdAt ? format(new Date(p.createdAt), 'yyyy-MM-dd') : null)
    );
    while (solved.has(format(day, 'yyyy-MM-dd'))) {
      count++;
      day = subDays(day, 1);
    }
    return count;
  }, [problems]);

  // ── Total time spent ───────────────────────────────────────────────────────
  const totalTime = useMemo(() =>
    problems.reduce((acc, p) => acc + (Number(p.timeTaken) || 0), 0),
  [problems]);

  return { difficultyCounts, dailyActivity, topicStats, weakAreas, streak, totalTime };
}
