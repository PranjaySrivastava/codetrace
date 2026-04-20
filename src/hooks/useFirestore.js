// src/hooks/useFirestore.js
// Generic hook wrapping Firestore fetch operations.
// Separates data-fetching concerns from UI components (Single Responsibility).

import { useState, useEffect, useCallback } from 'react';

/**
 * useFirestore — call an async fetcher function and track its state.
 * @param {Function} fetcher  — async fn that returns data
 * @param {Array}    deps     — re-run when these change (like useEffect deps)
 * @param {boolean}  enabled  — skip fetch when false (e.g., user not logged in)
 */
export function useFirestore(fetcher, deps = [], enabled = true) {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(enabled);
  const [error,   setError]   = useState(null);

  const run = useCallback(async () => {
    if (!enabled) return;
    setLoading(true);
    setError(null);
    try {
      const result = await fetcher();
      setData(result);
    } catch (err) {
      setError(err);
      console.error('[useFirestore]', err);
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, ...deps]);

  useEffect(() => { run(); }, [run]);

  return { data, loading, error, refetch: run };
}
