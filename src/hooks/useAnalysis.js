import { useState, useCallback, useRef } from 'react';
import { analyze } from '../services/analysisEngine.js';
import { runRealityCheck } from '../services/realityCheck.js';
import { evaluateTrade } from '../services/tradeManager.js';

/**
 * Hook: Run institutional analysis AND manage the active trade plan.
 *
 * Two distinct concepts:
 *   - `result`: the LATEST analysis output (refreshed only when the
 *     user clicks Analyze OR when the previous plan is invalidated).
 *   - `activePlan`: the plan currently being tracked by the Trade
 *     Manager. Persists across refreshes. Only replaced when
 *     structurally invalidated.
 *   - `tradeStatus`: the latest evaluation of `activePlan` against
 *     live market data. Updated on every refresh, never overwrites
 *     the plan itself.
 */
export function useAnalysis() {
  const [result,       setResult]       = useState(null);
  const [warnings,     setWarnings]     = useState([]);
  const [running,      setRunning]      = useState(false);
  const [activePlan,   setActivePlan]   = useState(null);   // The locked-in plan being tracked
  const [tradeStatus,  setTradeStatus]  = useState(null);   // Latest evaluateTrade() result
  const planRef = useRef(null);

  const run = useCallback((sym, md, analysisType, mode, smt = '') => {
    if (!md || !sym) return;
    setRunning(true);

    // Use rAF to allow UI to update before computation
    requestAnimationFrame(() => {
      try {
        const r = analyze(sym, md, analysisType, mode, smt);
        setResult(r);
        setWarnings(runRealityCheck(r, md));

        // Only lock in a new active plan if the analysis produced a TRADE.
        // NO_TRADE / ERROR leaves any existing activePlan intact so the
        // Trade Manager keeps monitoring the existing setup.
        if (r.status === 'TRADE') {
          setActivePlan(r);
          planRef.current = r;
          // Initial trade evaluation against the same market data
          setTradeStatus(evaluateTrade(r, md));
        }
      } catch (e) {
        setResult({ status: 'ERROR', msg: e.message });
        setWarnings([]);
      } finally {
        setRunning(false);
      }
    });
  }, []);

  /**
   * Evaluate the active plan against the latest market data.
   * Called by the trade manager refresh loop. Does NOT regenerate
   * the plan — only updates the trade status.
   */
  const evaluate = useCallback((md) => {
    const plan = planRef.current;
    if (!plan || !md) return null;
    const evaluation = evaluateTrade(plan, md);
    setTradeStatus(evaluation);
    return evaluation;
  }, []);

  /** Discard the active plan (after invalidation / user reset). */
  const clearActivePlan = useCallback(() => {
    setActivePlan(null);
    planRef.current = null;
    setTradeStatus(null);
  }, []);

  const clear = useCallback(() => {
    setResult(null);
    setWarnings([]);
  }, []);

  /** Reset everything — active plan included. */
  const resetAll = useCallback(() => {
    clear();
    clearActivePlan();
  }, [clear, clearActivePlan]);

  return {
    result,
    warnings,
    running,
    run,
    clear,
    // Trade manager state
    activePlan,
    tradeStatus,
    evaluate,
    clearActivePlan,
    resetAll,
  };
}
