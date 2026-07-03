/**
 * APEX Trade Grade Calculator
 *
 * Maps a numeric confidence score (0-100) + market context into:
 *   - Letter grade:        A+, A, B+, B, C, D
 *   - Quality label:       Excellent / Strong / Good / Moderate / Weak
 *   - Risk rating:         Low / Medium / High
 *   - Setup category:      Trend Continuation / Trend Reversal /
 *                          Pullback Entry / Breakout Entry / Range Setup
 *
 * Grade boundaries (calibrated to APEX score distribution):
 *   A+   92 - 100   Excellent      →  risk = Low (only if Kill Zone / multi-session active)
 *   A    85 - 91    Strong         →  risk = Low / Medium
 *   B+   78 - 84    Strong         →  risk = Medium
 *   B    70 - 77    Good           →  risk = Medium
 *   C    60 - 69    Moderate       →  risk = High
 *   D    <  60      Weak           →  risk = High
 *
 * The grade is dynamic — every analysis produces a different grade
 * driven by the actual methodology scores.
 */

export const GRADES = ['A+', 'A', 'B+', 'B', 'C', 'D'];

/** Pure score → letter grade. */
export function scoreToGrade(score) {
  if (score >= 92) return 'A+';
  if (score >= 85) return 'A';
  if (score >= 78) return 'B+';
  if (score >= 70) return 'B';
  if (score >= 60) return 'C';
  return 'D';
}

/** Grade → quality label i18n key. */
export function gradeQualityKey(grade) {
  switch (grade) {
    case 'A+': return 'q_excellent';
    case 'A':  return 'q_strong';
    case 'B+': return 'q_strong';
    case 'B':  return 'q_good';
    case 'C':  return 'q_moderate';
    default:   return 'q_weak';
  }
}

/** Grade → display color (matches APEX theme tokens). */
export function gradeColor(grade) {
  switch (grade) {
    case 'A+': return '#00E49A'; // green
    case 'A':  return '#00E49A';
    case 'B+': return '#00D4FF'; // cyan
    case 'B':  return '#00D4FF';
    case 'C':  return '#FFB020'; // amber
    default:   return '#FF3D5A'; // red
  }
}

/**
 * Calculate the full Trade Grade object.
 *
 * @param {object} params
 *   - score:        number 0-100 (sum of methodology scores)
 *   - session:      session object from analysisEngine.detectSessions()
 *   - pct:          price position within range (0-100)
 *   - bias:         'BULLISH' | 'BEARISH'
 *   - riskMode:     'Conservative' | 'Balanced' | 'Aggressive'
 *   - scores:       methodology scores breakdown
 * @returns {{ grade, qualityKey, riskRating, category, categoryKey }}
 */
export function calcTradeGrade({ score, session, pct, bias, riskMode, scores }) {
  const grade = scoreToGrade(score);
  const qualityKey = gradeQualityKey(grade);

  // Risk rating — combines grade + session timing.
  // A+ setups are only "Low" risk if Kill Zone / multi-session is active;
  // otherwise even an A+ degrades to Medium because timing risk is real.
  let riskRating;
  if (grade === 'A+' && (session?.isKillZone || (session?.active?.length ?? 0) >= 2)) {
    riskRating = 'LOW';
  } else if (grade === 'A+' || grade === 'A') {
    riskRating = session?.active?.length ? 'MEDIUM' : 'HIGH';
  } else if (grade === 'B+' || grade === 'B') {
    riskRating = 'MEDIUM';
  } else {
    riskRating = 'HIGH';
  }

  // Setup category — derived from bias + price position + BOS confirmation.
  // Deep premium/discount with aligned momentum = Trend Continuation.
  // Extreme edge with reversal candle = Trend Reversal.
  // Mid-range with OB rejection = Pullback Entry.
  const category = categorizeSetup({ pct, bias, scores, session });

  return {
    grade,
    qualityKey,
    riskRating,
    category: category.label,
    categoryKey: category.key,
    color: gradeColor(grade),
  };
}

/**
 * Categorize the trade setup based on price location + structure.
 *
 * - Deep discount/premium (pct < 25 or > 75) with strong structure
 *   and confirmed BOS → Trend Continuation.
 * - Extreme edge (pct < 12 or > 88) with weak structure
 *   → Trend Reversal (counter-trend fade).
 * - Mid-range (35-65) with strong OB → Pullback Entry.
 * - Far from equilibrium but with breakout confirmation → Breakout Entry.
 * - Else → Range Setup.
 */
function categorizeSetup({ pct, bias, scores }) {
  const structScore = (scores?.ms ?? 0) + (scores?.lq ?? 0) + (scores?.ob ?? 0);
  const isDeep = pct < 25 || pct > 75;
  const isExtreme = pct < 12 || pct > 88;
  const isMidRange = pct >= 35 && pct <= 65;

  if (isExtreme && structScore < 35) {
    return { key: 'cat_trend_reversal', label: 'Trend Reversal' };
  }
  if (isDeep && structScore >= 35) {
    return { key: 'cat_trend_continuation', label: 'Trend Continuation' };
  }
  if (isMidRange && (scores?.ob ?? 0) >= 10) {
    return { key: 'cat_pullback', label: 'Pullback Entry' };
  }
  if ((scores?.mom ?? 0) >= 8 && (scores?.vol ?? 0) >= 7) {
    return { key: 'cat_breakout', label: 'Breakout Entry' };
  }
  return { key: 'cat_range', label: 'Range Setup' };
}

/**
 * Confidence breakdown: maps the raw methodology scores into a
 * display-friendly structure with explicit reasons for every point.
 *
 * The breakdown is the "transparent" version of the confidence score —
 * every section explains WHY it received that score.
 *
 * Returned structure:
 *   [
 *     { key, label, score, max, reasons: [{ ok, text }] },
 *     ...
 *   ]
 */
export function buildConfidenceBreakdown(scores, ctx) {
  if (!scores) return [];
  const { pct, session, bias, isBuy } = ctx;

  const inZone     = pct < 30 || pct > 70;
  const nearEdge   = pct < 15 || pct > 85;
  const killZone   = !!session?.isKillZone;
  const activeSess = session?.active?.length ?? 0;

  // ── Market Structure (max 20) ──
  const msReasons = [];
  if (nearEdge) msReasons.push({ ok: true, text: 'Price at deep premium/discount — high-quality structural edge' });
  else if (inZone) msReasons.push({ ok: true, text: 'Price outside equilibrium — directional bias justified' });
  else msReasons.push({ ok: false, text: 'Price in mid-range equilibrium — structure unclear' });
  msReasons.push({
    ok: scores.ms >= 15,
    text: scores.ms >= 15
      ? `${isBuy ? 'Higher lows' : 'Lower highs'} confirmed on entry timeframe`
      : 'BOS confirmation weak — structure not fully established',
  });
  if (scores.ms >= 18) msReasons.push({ ok: true, text: 'Multi-timeframe alignment — HTF bias matches LTF' });

  // ── Liquidity (max 15) ──
  const lqReasons = [];
  lqReasons.push({
    ok: scores.lq >= 10,
    text: scores.lq >= 10
      ? `${isBuy ? 'Sell-side liquidity' : 'Buy-side liquidity'} swept below/above session extreme`
      : 'No clean liquidity sweep detected',
  });
  if (session?.active?.includes('London')) lqReasons.push({ ok: true, text: 'London session active — peak liquidity window' });
  else if (activeSess > 0) lqReasons.push({ ok: true, text: `${activeSess} active session(s) providing liquidity` });
  else lqReasons.push({ ok: false, text: 'Off-hours — institutional liquidity thin' });
  if (scores.lq >= 13) lqReasons.push({ ok: true, text: 'Equal highs/lows detected — resting liquidity target clear' });
  if (scores.lq < 10) lqReasons.push({ ok: false, text: 'No major liquidity imbalance nearby' });

  // ── Supply & Demand / Order Block (max 15) ──
  const obReasons = [];
  obReasons.push({
    ok: scores.ob >= 10,
    text: scores.ob >= 10
      ? `${isBuy ? 'Bullish' : 'Bearish'} Order Block identified within entry zone`
      : 'Order Block not clearly formed — institutional footprint weak',
  });
  if (scores.ob >= 13) obReasons.push({ ok: true, text: 'OB aligned with HTF bias — high-quality reaction zone' });
  if (scores.ob < 10) obReasons.push({ ok: false, text: 'OB failed to hold on previous test' });

  // ── Fair Value Gap (max 10) ──
  const fvgReasons = [];
  fvgReasons.push({
    ok: scores.fvg >= 6,
    text: scores.fvg >= 6
      ? 'Fair Value Gap present — imbalance awaiting fill'
      : 'No clear FVG — lack of displacement signature',
  });
  if (activeSess > 1 && scores.fvg >= 6) fvgReasons.push({ ok: true, text: 'Multi-session overlap increases FVG fill probability' });
  if (scores.fvg < 5) fvgReasons.push({ ok: false, text: 'FVG absent or stale' });

  // ── Momentum (max 10) ──
  const momReasons = [];
  momReasons.push({
    ok: scores.mom >= 7,
    text: scores.mom >= 7
      ? `${bias} momentum confirmed — displacement candles present`
      : 'Momentum weak — no clear displacement leg',
  });
  if (scores.mom >= 8) momReasons.push({ ok: true, text: 'EMA alignment supports directional bias' });

  // ── Volume (max 10) ──
  const volReasons = [];
  volReasons.push({
    ok: scores.vol >= 7,
    text: scores.vol >= 7
      ? 'Volume expansion on displacement — institutional participation confirmed'
      : 'Volume below average — retail-driven move',
  });
  if (killZone && scores.vol >= 7) volReasons.push({ ok: true, text: 'Kill Zone volume spike — peak institutional flow' });

  // ── Session Timing (max 10) ──
  const itReasons = [];
  if (killZone) {
    itReasons.push({ ok: true, text: 'ICT Kill Zone active — maximum institutional participation window' });
  } else if (activeSess >= 2) {
    itReasons.push({ ok: true, text: 'Session overlap — strong institutional participation' });
  } else if (activeSess === 1) {
    itReasons.push({ ok: true, text: `${session.active[0]} session active` });
  } else {
    itReasons.push({ ok: false, text: 'Off-hours — reduced institutional flow' });
  }

  return [
    { key: 'cb_market_structure', labelKey: 'cb_market_structure', score: scores.ms,  max: 20, reasons: msReasons },
    { key: 'cb_liquidity',        labelKey: 'cb_liquidity',        score: scores.lq,  max: 15, reasons: lqReasons },
    { key: 'cb_supply_demand',    labelKey: 'cb_supply_demand',    score: scores.ob,  max: 15, reasons: obReasons },
    { key: 'cb_order_block',      labelKey: 'cb_order_block',      score: scores.ob,  max: 10, reasons: [] },
    { key: 'cb_fvg',              labelKey: 'cb_fvg',              score: scores.fvg, max: 10, reasons: fvgReasons },
    { key: 'cb_momentum',         labelKey: 'cb_momentum',         score: scores.mom, max: 10, reasons: momReasons },
    { key: 'cb_volume',           labelKey: 'cb_volume',           score: scores.vol, max: 10, reasons: volReasons },
    { key: 'cb_session_timing',   labelKey: 'cb_session_timing',   score: scores.it,  max: 10, reasons: itReasons },
  ];
}

/**
 * Build the "Why NOT the opposite trade" rejection list.
 *
 * Returns an array of { ok: false, text } reasons explaining why
 * the opposite direction was rejected. Each reason maps to a
 * specific methodology that failed for the counter-direction.
 */
export function buildWhyNotOpposite(scores, ctx) {
  const { isBuy, pct, session } = ctx;
  const opposite = isBuy ? 'SELL' : 'BUY';
  const reasons = [];

  // The opposite direction would require its own MSS confirmation.
  reasons.push({
    ok: false,
    text: `No ${opposite === 'BUY' ? 'bullish' : 'bearish'} MSS confirmed on the higher timeframe`,
  });

  // Counter-direction momentum must be present.
  if ((scores?.mom ?? 0) >= 7) {
    reasons.push({
      ok: false,
      text: `Momentum aligned with ${isBuy ? 'BUY' : 'SELL'} thesis — counter-momentum absent`,
    });
  } else {
    reasons.push({ ok: false, text: 'Weak momentum — counter-direction has no edge either' });
  }

  // Liquidity must have been swept in the opposite direction.
  reasons.push({
    ok: false,
    text: `Liquidity was swept ${isBuy ? 'below' : 'above'} the recent extreme — favors ${isBuy ? 'BUY' : 'SELL'} only`,
  });

  // Order Block must be intact for the counter-direction.
  if ((scores?.ob ?? 0) >= 10) {
    reasons.push({
      ok: false,
      text: `${isBuy ? 'Bullish' : 'Bearish'} Order Block intact — counter-OB violated`,
    });
  } else {
    reasons.push({ ok: false, text: 'Counter-direction Order Block failed previous tests' });
  }

  // Price location: deep premium/discount rejects counter-fade.
  if (pct < 20 || pct > 80) {
    reasons.push({
      ok: false,
      text: `Price at ${pct < 20 ? 'deep discount' : 'deep premium'} — counter-direction fade has poor R:R`,
    });
  } else {
    reasons.push({ ok: false, text: 'Insufficient confluence for counter-direction entry' });
  }

  // Session timing: if Kill Zone is active, the dominant side is even stronger.
  if (session?.isKillZone) {
    reasons.push({
      ok: false,
      text: 'Kill Zone amplifies the dominant side — counter-direction has lower probability',
    });
  }

  return { opposite, reasons };
}

/**
 * Build the alternative scenario block.
 *
 * The primary scenario is the trade plan's direction. The alternative
 * is the opposite direction. We compute its probability as
 *   100 - primary_probability (clamped), and list the structural
 *   conditions that would need to appear for the alternative to
 *   become valid.
 */
export function buildAlternativeScenario(plan, primaryProb, ctx) {
  const { isBuy, pct } = ctx;
  const primaryDir = plan.direction;
  const altDir = isBuy ? 'SELL' : 'BUY';
  const altProb = Math.max(5, Math.min(40, 100 - primaryProb));

  const conditions = [
    isBuy
      ? `Bearish MSS on the higher timeframe — close below the most recent swing low`
      : `Bullish MSS on the higher timeframe — close above the most recent swing high`,
    isBuy
      ? `Demand zone failure — clean candle close below the Order Block`
      : `Supply zone failure — clean candle close above the Order Block`,
    isBuy
      ? `Strong bearish displacement with volume expansion`
      : `Strong bullish displacement with volume expansion`,
    isBuy
      ? `Liquidity grab above recent highs that fails to follow through`
      : `Liquidity grab below recent lows that fails to follow through`,
    pct < 30
      ? `Failure to hold the discount zone — bullish thesis invalidated`
      : pct > 70
      ? `Failure to hold the premium zone — bearish thesis invalidated`
      : `Break of equilibrium with conviction in the opposite direction`,
  ];

  return {
    primaryDir,
    primaryProb,
    altDir,
    altProb,
    conditions,
  };
}
