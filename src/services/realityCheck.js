/**
 * APEX Reality Check Engine
 * Validates analysis output for logical consistency.
 */

/**
 * Run all reality checks on an analysis result.
 * @param {object} result   — Output from analysisEngine.analyze()
 * @param {object} md       — MarketData object
 * @returns {string[]}      — Array of warning strings (empty = all good)
 */
export function runRealityCheck(result, md) {
  if (!result || result.status !== 'TRADE') return [];
  const warnings = [];

  const cp  = md.currentPrice;
  const el  = parseFloat(result.el);
  const eh  = parseFloat(result.eh);
  const sl  = parseFloat(result.sl);
  const mid = (el + eh) / 2;
  const atr = result.atr || (cp * 0.01);
  const isBuy = result.direction === 'BUY';

  // Entry proximity
  const distPct = Math.abs(mid - cp) / cp;
  if (distPct > 0.10) {
    warnings.push(`Entry zone (${result.el}–${result.eh}) is ${(distPct * 100).toFixed(1)}% from live price ${cp} — re-check timing`);
  }

  // Stop Loss direction
  if (isBuy  && sl >= el) warnings.push('BUY: Stop Loss must be below entry low');
  if (!isBuy && sl <= eh) warnings.push('SELL: Stop Loss must be above entry high');

  // TP hierarchy
  const tp1 = parseFloat(result.tps?.[0]?.p ?? 0);
  if (tp1 && isBuy  && tp1 <= eh) warnings.push('BUY: TP1 must be above entry high');
  if (tp1 && !isBuy && tp1 >= el) warnings.push('SELL: TP1 must be below entry low');

  // ATR sanity (SL too tight)
  const slDist = Math.abs((isBuy ? el : eh) - sl);
  if (slDist < atr * 0.15) {
    warnings.push('Stop Loss may be too tight relative to ATR — high risk of premature stop-out');
  }

  // Weekend for forex
  if (result.session?.isWeekend && !['BTCUSD','ETHUSD','BNBUSD','SOLUSD'].includes(result.sym)) {
    warnings.push('Weekend: Forex and commodity markets are closed');
  }

  // R:R check
  if (tp1 && slDist > 0) {
    const rr = Math.abs(tp1 - (isBuy ? eh : el)) / slDist;
    if (rr < 1.0) warnings.push(`Risk/Reward below 1:1 at TP1 (${rr.toFixed(2)}) — unfavorable setup`);
  }

  return warnings;
}
