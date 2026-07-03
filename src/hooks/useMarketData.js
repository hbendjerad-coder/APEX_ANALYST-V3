import { useState, useCallback, useEffect, useRef } from 'react';
import { fetchMarketData, requiresApiKey, canAutoFetch } from '../services/marketProvider.js';
import { validateMarketData } from '../services/validation.js';
import settings from '../services/settings.js';

/**
 * Hook: Live market data fetching.
 *
 * Behavior:
 *   - On symbol/timeframe change, fetches immediately.
 *   - Auto-refresh is configured by `refreshInterval` (default 60s).
 *     The auto-refresh is now used by the Trade Manager to re-evaluate
 *     the active plan — NOT to regenerate signals.
 *   - `silent` flag suppresses loading spinner for background refreshes.
 */
export function useMarketData(sym, tf) {
  const [data,         setData]         = useState(null);
  const [loading,      setLoading]      = useState(false);
  const [silentLoading,setSilentLoading]= useState(false);
  const [error,        setError]        = useState(null);
  const [needsApiKey,  setNeedsApiKey]  = useState(false);
  const [lastFetch,    setLastFetch]    = useState(null);
  const refreshRef     = useRef(null);

  const fetch = useCallback(async (manualPrice = null, silent = false) => {
    if (!sym) return;

    // Check if API key is needed
    if (requiresApiKey(sym) && !settings.get('twelveDataKey') && !manualPrice) {
      setNeedsApiKey(true);
      setError(null);
      return;
    }
    setNeedsApiKey(false);

    if (silent) {
      setSilentLoading(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const md = await fetchMarketData(sym, tf, manualPrice);
      const { valid, errors } = validateMarketData(md);
      if (!valid) throw new Error(errors.join('. '));
      setData(md);
      setLastFetch(Date.now());
    } catch (e) {
      const msg = e.message ?? 'Failed to fetch market data';
      if (msg === 'TWELVE_API_KEY_REQUIRED' || e.code === 'TWELVE_API_KEY_REQUIRED') {
        setNeedsApiKey(true);
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
      setSilentLoading(false);
    }
  }, [sym, tf]);

  // Auto-refresh — silent background polling for the Trade Manager.
  useEffect(() => {
    if (!settings.get('autoRefresh')) return;
    if (!data) return; // only start polling after first fetch
    const interval = (settings.get('refreshInterval') ?? 60) * 1000;
    refreshRef.current = setInterval(() => {
      if (!loading && !silentLoading) fetch(null, true);
    }, interval);
    return () => clearInterval(refreshRef.current);
  }, [fetch, loading, silentLoading, data]);

  // Fetch on mount / symbol change
  useEffect(() => {
    setData(null);
    setError(null);
    setLastFetch(null);
  }, [sym, tf]);

  return {
    data,
    loading,
    silentLoading,
    error,
    needsApiKey,
    lastFetch,
    refetch: fetch,
  };
}
