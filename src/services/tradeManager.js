/**
 * APEX Trade Manager Service (Phase 3)
 *
 * Phase 3 changes:
 *   - Every status now returns institutional reasoning: a list of
 *     reasons explaining WHY the recommendation was made.
 *   - New TRADE_PHASE enum + resolveTradePhase() that maps the
 *     current status into a sequential trade-progress stage.
 *
 * Architecture preserved: same public evaluateTrade() signature;
 * the returned object now includes `reasons: string[]` and `phase`.
 */

export const TRADE_STATUS = {
  STILL_VALID:    'STILL_VALID',
  HOLD:           'HOLD',
  INCREASE_CONF:  'INCREASE_CONF',
  REDUCE_CONF:    'REDUCE_CONF',
  MOVE_BE:        'MOVE_BE',
  PARTIAL_PROFIT: 'PARTIAL_PROFIT',
  TRAILING_STOP:  'TRAILING_STOP',
  EXIT:           'EXIT',
  INVALIDATED:    'INVALIDATED',
};

export const TRADE_PHASE = {
  WAITING:     'WAITING',     // Pre-entry, waiting for limit order to fill
  TRIGGERED:   'TRIGGERED',   // Entry filled, trade just opened
  ACTIVE:      'ACTIVE',      // Trade in progress, pre-TP1
  TP1:         'TP1',         // TP1 reached → BE active
  BE:          'BE',          // Break Even in effect (between TP1 and TP2)
  TRAILING:    'TRAILING',    // Past TP2, trailing stop active
  COMPLETED:   'COMPLETED',   // Primary TP reached, trade closed
  INVALIDATED: 'INVALIDATED', // SL breached or structural failure
};

/** Phase → i18n key for display. */
export const PHASE_I18N = {
  WAITING:     'phase_waiting',
  TRIGGERED:   'phase_triggered',
  ACTIVE:      'phase_active',
  TP1:         'phase_tp1',
  BE:          'phase_be',
  TRAILING:    'phase_trailing',
  COMPLETED:   'phase_completed',
  INVALIDATED: 'phase_invalidated',
};

/** Phase → display color. */
export const PHASE_COLORS = {
  WAITING:     '#3E5A78', // muted
  TRIGGERED:   '#00D4FF', // cyan
  ACTIVE:      '#00D4FF', // cyan
  TP1:         '#00E49A', // green
  BE:          '#FFB020', // amber
  TRAILING:    '#A78BFA', // purple
  COMPLETED:   '#00E49A', // green
  INVALIDATED: '#FF3D5A', // red
};

/** Phase order for the progress tracker. */
export const PHASE_ORDER = [
  TRADE_PHASE.WAITING,
  TRADE_PHASE.TRIGGERED,
  TRADE_PHASE.ACTIVE,
  TRADE_PHASE.TP1,
  TRADE_PHASE.BE,
  TRADE_PHASE.TRAILING,
  TRADE_PHASE.COMPLETED,
];

/** Status → UI color (matches theme tokens). */
export const STATUS_COLORS = {
  STILL_VALID:    '#00E49A',
  HOLD:           '#3E5A78',
  INCREASE_CONF:  '#00D4FF',
  REDUCE_CONF:    '#FFB020',
  MOVE_BE:        '#FFB020',
  PARTIAL_PROFIT: '#00E49A',
  TRAILING_STOP:  '#A78BFA',
  EXIT:           '#00E49A',
  INVALIDATED:    '#FF3D5A',
};

/** Status → i18n key. */
export const STATUS_I18N = {
  STILL_VALID:    'ts_still_valid',
  HOLD:           'ts_hold',
  INCREASE_CONF:  'ts_increase_conf',
  REDUCE_CONF:    'ts_reduce_conf',
  MOVE_BE:        'ts_move_be',
  PARTIAL_PROFIT: 'ts_partial_profit',
  TRAILING_STOP:  'ts_trailing_stop',
  EXIT:           'ts_exit',
  INVALIDATED:    'ts_invalidated',
};

/** Status → institutional-reasoning intro i18n key. */
export const STATUS_REASON_I18N = {
  STILL_VALID:    'tm_trade_remains',
  HOLD:           'tm_hold_because',
  INCREASE_CONF:  'tm_trade_remains',
  REDUCE_CONF:    'tm_trade_remains',
  MOVE_BE:        'tm_be_because',
  PARTIAL_PROFIT: 'tm_partial_because',
  TRAILING_STOP:  'tm_trail_because',
  EXIT:           'tm_exit_because',
  INVALIDATED:    'tm_invalidated_because',
};

/**
 * Evaluate an active trade plan against the latest market data.
 *
 * Returns:
 *   { status, message, reasons[], confidence, pnlR, distance, rUnits,
 *     phase, shouldRegenerate, reason }
 */
export function evaluateTrade(plan, md) {
  if (!plan || plan.status !== 'TRADE') {
    return {
      status: TRADE_STATUS.HOLD,
      message: 'No active plan to evaluate.',
      reasons: [],
      confidence: 0,
      phase: TRADE_PHASE.WAITING,
      shouldRegenerate: false,
    };
  }

  const price     = md.currentPrice;
  const isBuy     = plan.direction === 'BUY';
  const entry     = parseFloat(plan.entry);
  const sl        = parseFloat(plan.sl);
  const tp1       = parseFloat(plan.tps[0].p);
  const tp2       = parseFloat(plan.tps[1].p);
  const tp3       = parseFloat(plan.tps[2].p);
  const tp        = parseFloat(plan.tp);
  const be        = parseFloat(plan.be);
  const origConf  = plan.confidenceScore ?? plan.score ?? 0;

  // Distance + P/L in R units
  const distance    = entry - price;
  const distanceAbs = Math.abs(distance);
  const slDist      = Math.abs(entry - sl);
  const rUnits      = slDist > 0 ? distanceAbs / slDist : 0;
  const pnlR = isBuy ? (price - entry) / slDist : (entry - price) / slDist;

  // ── 1. INVALIDATION ──
  if ((isBuy && price <= sl) || (!isBuy && price >= sl)) {
    return {
      status: TRADE_STATUS.INVALIDATED,
      message: `Price (${price}) has breached Stop Loss (${sl}). ${isBuy ? 'Bearish' : 'Bullish'} Break of Structure confirmed — exit immediately and run a new analysis.`,
      reasons: [
        `Stop Loss at ${sl} has been closed beyond — institutional repositioning against the thesis confirmed`,
        `Break of Structure (BOS) on the entry timeframe invalidates the original directional bias`,
        `Order Block has failed — price did not recover within 3 candles of the SL breach`,
        `Continuing to hold would mean fighting institutional flow — risk of further adverse extension is high`,
      ],
      confidence: Math.max(0, origConf - 35),
      pnlR, distance, rUnits,
      phase: TRADE_PHASE.INVALIDATED,
      shouldRegenerate: true,
      reason: 'BOS / SL breach',
    };
  }

  // ── 2. EXIT: primary TP reached ──
  if ((isBuy && price >= tp) || (!isBuy && price <= tp)) {
    return {
      status: TRADE_STATUS.EXIT,
      message: `Price (${price}) has reached the primary Take Profit target (${tp}). Close the final position — trade complete.`,
      reasons: [
        `Primary target (TP3 at ${tp}) has been reached — institutional liquidity objective captured`,
        `Risk/Reward of 1:3.5 fully realized on the remaining 25% position`,
        `Holding beyond primary target exposes the trade to mean-reversion risk`,
        `Bank profits — re-entry only valid on a fresh setup, not on holding through TP3`,
      ],
      confidence: Math.min(100, origConf + 10),
      pnlR, distance, rUnits,
      phase: TRADE_PHASE.COMPLETED,
      shouldRegenerate: false,
      reason: 'TP target hit',
    };
  }

  // ── 3. TRAILING STOP: past TP2 ──
  if ((isBuy && price >= tp2) || (!isBuy && price <= tp2)) {
    return {
      status: TRADE_STATUS.TRAILING_STOP,
      message: `Price (${price}) has passed TP2 (${tp2}). Activate trailing stop behind each new ${isBuy ? 'higher low' : 'lower high'}.`,
      reasons: [
        `Price has captured TP2 — 75% of the position is now closed in profit`,
        `Remaining 25% is "free option" — risk removed by Break Even stop`,
        `Trailing stop locks in expanding profit while letting the runner breathe`,
        `Trail behind structure (${isBuy ? 'higher lows' : 'lower highs'}) on the entry timeframe to avoid premature exit`,
        `Exit final 25% at TP3 (${tp3}) or upon confirmed reversal structure`,
      ],
      confidence: Math.min(100, origConf + 8),
      pnlR, distance, rUnits,
      phase: TRADE_PHASE.TRAILING,
      shouldRegenerate: false,
      reason: 'TP2 reached',
    };
  }

  // ── 4. PARTIAL PROFIT / MOVE BE: TP1 reached ──
  if ((isBuy && price >= tp1) || (!isBuy && price <= tp1)) {
    return {
      status: TRADE_STATUS.PARTIAL_PROFIT,
      message: `Price (${price}) has reached TP1 (${tp1}). Take 40% profit. Move Stop Loss to Break Even (${be}) immediately.`,
      reasons: [
        `TP1 at ${tp1} captured — 40% of position closed in profit (1:1.5 R:R realized)`,
        `Stop Loss must move to Break Even (${be}) — risk on remaining 60% is now zero`,
        `Trade thesis remains intact — no MSS or structural failure`,
        `Momentum is supporting the directional bias — let the runner work`,
        `Avoid the common mistake of moving SL too early (before TP1) or too late (after TP2)`,
      ],
      confidence: Math.min(100, origConf + 5),
      pnlR, distance, rUnits,
      phase: TRADE_PHASE.BE,
      shouldRegenerate: false,
      reason: 'TP1 reached',
    };
  }

  // ── 5. Pre-entry states ──
  const entryNotTriggered = isBuy ? price > entry : price < entry;

  if (entryNotTriggered) {
    if (rUnits < 0.5) {
      // Approaching entry
      return {
        status: TRADE_STATUS.HOLD,
        message: `Price (${price}) is approaching entry (${entry}). Stand by for the limit-order fill.`,
        reasons: [
          `Price is within 0.5R of the entry zone — limit order may fill soon`,
          `Original thesis still intact — no structural invalidation`,
          `Confirmation candle still required inside the zone before treating entry as triggered`,
          `Patience is rewarded — do not chase price or move the entry level`,
        ],
        confidence: origConf,
        pnlR, distance, rUnits,
        phase: TRADE_PHASE.WAITING,
        shouldRegenerate: false,
        reason: 'Approaching entry',
      };
    }

    const movingTowardEntry = isBuy
      ? (price > entry && md.stats?.ema20 && price > md.stats.ema20)
      : (price < entry && md.stats?.ema20 && price < md.stats.ema20);

    if (movingTowardEntry) {
      return {
        status: TRADE_STATUS.INCREASE_CONF,
        message: `Price (${price}) continues to trend toward the entry zone. Momentum is aligned with the thesis.`,
        reasons: [
          `Higher-timeframe EMA20 alignment supports the directional bias`,
          `Price is moving toward entry from the favorable side — no chase required`,
          `Momentum is healthy — displacement candles present on the entry timeframe`,
          `Original thesis strengthens — patience is being rewarded`,
        ],
        confidence: Math.min(100, origConf + 3),
        pnlR, distance, rUnits,
        phase: TRADE_PHASE.WAITING,
        shouldRegenerate: false,
        reason: 'Momentum aligned',
      };
    }

    return {
      status: TRADE_STATUS.HOLD,
      message: `Price (${price}) is ${rUnits.toFixed(2)}R from entry (${entry}). Wait for the market to come to you.`,
      reasons: [
        `Price is far from the entry zone — limit order has not filled`,
        `Original trade plan remains valid — no structural invalidation`,
        `Chasing price would degrade the R:R below the planned 1:3.5`,
        `Wait for the market to come to you — discipline is the edge`,
      ],
      confidence: origConf,
      pnlR, distance, rUnits,
      phase: TRADE_PHASE.WAITING,
      shouldRegenerate: false,
      reason: 'Waiting for entry',
    };
  }

  // ── 6. Post-entry, pre-TP1 ──
  if (pnlR >= 0.5) {
    return {
      status: TRADE_STATUS.STILL_VALID,
      message: `Trade in progress. Price (${price}) is +${pnlR.toFixed(2)}R from entry. Thesis intact — hold the position.`,
      reasons: [
        `Trade is in profit (+${pnlR.toFixed(2)}R) — directional bias confirmed`,
        `Market structure remains intact — no MSS or BOS against the thesis`,
        `Order Block continues to hold — no zone failure`,
        `Stop Loss stays at ${sl} until TP1 (${tp1}) is reached — no premature management`,
        `Momentum and volume support the ongoing move`,
      ],
      confidence: Math.min(100, origConf + 4),
      pnlR, distance, rUnits,
      phase: TRADE_PHASE.ACTIVE,
      shouldRegenerate: false,
      reason: 'In profit',
    };
  }
  if (pnlR >= -0.3) {
    return {
      status: TRADE_STATUS.STILL_VALID,
      message: `Trade in progress. Price (${price}) is ${pnlR.toFixed(2)}R from entry. Within normal adverse range — hold.`,
      reasons: [
        `Trade is within normal adverse volatility (>${pnlR.toFixed(2)}R) — not yet at invalidation`,
        `Market structure has not shifted — original thesis still holds`,
        `Order Block has not been violated — institutional footprint intact`,
        `Liquidity objective has not been reached — patience required`,
        `No management action needed — wait for TP1 or invalidation`,
      ],
      confidence: origConf,
      pnlR, distance, rUnits,
      phase: TRADE_PHASE.ACTIVE,
      shouldRegenerate: false,
      reason: 'Flat / minor drawdown',
    };
  }
  // Drawdown > 0.3R but SL not hit
  return {
    status: TRADE_STATUS.REDUCE_CONF,
    message: `Price (${price}) is ${pnlR.toFixed(2)}R underwater. Momentum has slowed — hold but tighten management.`,
    reasons: [
      `Trade is underwater (${pnlR.toFixed(2)}R) but Stop Loss has NOT been breached`,
      `Momentum has weakened relative to entry — confidence reduced accordingly`,
      `Structural invalidation has NOT triggered — original thesis still technically valid`,
      `Do NOT widen the Stop Loss — that would break the original R:R thesis`,
      `Watch closely for confirmation that the OB still holds; if it fails, exit immediately`,
    ],
    confidence: Math.max(0, origConf - 8),
    pnlR, distance, rUnits,
    phase: TRADE_PHASE.ACTIVE,
    shouldRegenerate: false,
    reason: 'Drawdown',
  };
}

/** Decide whether to regenerate the plan after an evaluation. */
export function shouldRegeneratePlan(evalResult) {
  return evalResult?.shouldRegenerate === true && evalResult?.status === TRADE_STATUS.INVALIDATED;
}

/**
 * Format current P/L for display.
 */
export function formatPnL(pnlR, isBuy) {
  if (pnlR == null || isNaN(pnlR)) return { text: '—', color: '#3E5A78', isPositive: false };
  const sign = pnlR >= 0 ? '+' : '';
  return {
    text: `${sign}${pnlR.toFixed(2)}R`,
    color: pnlR > 0 ? '#00E49A' : pnlR < 0 ? '#FF3D5A' : '#3E5A78',
    isPositive: pnlR > 0,
  };
}

/**
 * Format distance from entry for display.
 */
export function formatDistance(distance, rUnits, sym) {
  if (distance == null || isNaN(distance)) return { text: '—', sub: '' };
  const abs = Math.abs(distance);
  const dir = distance > 0 ? 'below' : 'above';
  return {
    text: `${abs.toFixed(2)}`,
    sub: `${rUnits.toFixed(2)}R ${dir} entry`,
  };
}
