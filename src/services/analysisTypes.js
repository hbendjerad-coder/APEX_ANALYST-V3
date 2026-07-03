/**
 * APEX Analysis Types
 *
 * Replaces the old timeframe selector with four trade-style modes.
 * Each mode maps to an internal combination of timeframes used by
 * the analysis engine. The user never picks individual timeframes.
 *
 *   Scalping  → M1 + M5
 *   Intraday  → M15 + H1
 *   Swing     → H4 + Daily
 *   Auto      → engine picks based on volatility / session
 */

export const ANALYSIS_TYPES = ['Scalping', 'Intraday', 'Swing', 'Auto'];

/** Internal timeframe pairs per analysis type. */
export const TYPE_TIMEFRAMES = {
  Scalping: ['M1', 'M5'],
  Intraday: ['M15', 'H1'],
  Swing:    ['H4', 'D'],
  Auto:     null, // computed at runtime
};

/** TF multipliers (relative to daily) — used by analysis engine. */
export const TF_MULT = {
  M1: 0.033, M5: 0.058, M15: 0.10, M30: 0.17,
  H1: 0.25, H4: 0.50, D: 1.0, W: 3.5, M: 9.0,
};

/** Suggested hold time per analysis type (used in trade plan). */
export const TYPE_HOLD = {
  Scalping: '15-45 min',
  Intraday: '2-8 hours',
  Swing:    '2-7 days',
  Auto:     'Varies',
};

/**
 * Auto-select analysis type from market context.
 * Uses session timing + recent volatility hint.
 */
export function resolveAutoType(md, session) {
  // Off-hours → no scalping (low liquidity)
  if (!session?.active?.length) return 'Swing';
  // Kill zone → intraday has highest edge
  if (session.isKillZone) return 'Intraday';
  // Asian session → swing
  if (session.active.includes('Tokyo') && session.active.length === 1) return 'Swing';
  // Weekends → swing only
  if (session.isWeekend) return 'Swing';
  // Default
  return 'Intraday';
}

/** Resolve the effective timeframes for a given analysis type. */
export function resolveTimeframes(type, md = null, session = null) {
  if (type !== 'Auto') return TYPE_TIMEFRAMES[type] ?? ['M15', 'H1'];
  const resolved = resolveAutoType(md, session);
  return TYPE_TIMEFRAMES[resolved] ?? ['M15', 'H1'];
}

/** The "primary" timeframe for display / fetch (higher of the pair). */
export function primaryTf(tfs) {
  return tfs?.[1] ?? tfs?.[0] ?? 'H1';
}

/** The "entry" timeframe for display / fetch (lower of the pair). */
export function entryTf(tfs) {
  return tfs?.[0] ?? 'M15';
}
