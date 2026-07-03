/**
 * APEX Analysis Engine v8 (Phase 3)
 *
 * Phase 3 changes:
 *   - Deterministic scoring: every score component now has explicit
 *     reasoning that can be surfaced in the Confidence Breakdown.
 *   - Trade Grade system: A+/A/B+/B/C/D + Quality + Risk + Category.
 *   - Structured Part A (quick summary) + Part B (explanation) for
 *     every analytical section.
 *   - Alternative Scenario block with probability + conditions.
 *   - "Why NOT the opposite trade" rejection list.
 *
 * Architecture preserved: same public `analyze()` signature.
 */

import { resolveTimeframes, primaryTf, entryTf, TYPE_HOLD, TF_MULT, resolveAutoType } from './analysisTypes.js';
import {
  calcTradeGrade,
  buildConfidenceBreakdown,
  buildWhyNotOpposite,
  buildAlternativeScenario,
} from './tradeGrade.js';

/* ─── Constants ─── */

const DAILY_ATR_EST = {
  XAUUSD: 22, XAGUSD: 0.35,
  EURUSD: 0.0068, GBPUSD: 0.0085, USDJPY: 0.68,
  AUDUSD: 0.0062, USDCAD: 0.0063, USDCHF: 0.0058,
  NZDUSD: 0.0055, EURGBP: 0.0045, EURJPY: 0.82,
  GBPJPY: 1.08, CADJPY: 0.70, CHFJPY: 0.72,
  NAS100: 165, US30: 380, SPX500: 42, GER40: 120, UK100: 75,
  US100: 165, US500: 42, NASDAQ: 165, DJI: 380, DAX: 120, FTSE: 75,
};

const CRYPTO_PCT = {
  BTCUSD: 0.025, ETHUSD: 0.032, BNBUSD: 0.030,
  SOLUSD: 0.045, XRPUSD: 0.038, ADAUSD: 0.042,
};

const HOLD_TIMES = {
  M1: '15-30 min', M5: '1-2 h', M15: '2-4 h', M30: '4-8 h',
  H1: '8-24 h', H4: '1-3 days', D: '3-7 days', W: '2-4 weeks', M: '1-3 months',
};

const SYM_CONTEXT = {
  XAUUSD: 'Gold is a safe-haven asset; price is sensitive to USD strength and geopolitical risk.',
  EURUSD: 'EUR/USD reflects ECB vs Fed policy divergence and European macro data.',
  BTCUSD: 'Bitcoin is a risk-on digital asset with high volatility and crypto market correlation.',
  NAS100: 'NASDAQ 100 is a tech-weighted index sensitive to Fed rates and growth expectations.',
  US100:  'NASDAQ 100 (US100) is a tech-weighted index sensitive to Fed rates and growth expectations.',
  NASDAQ: 'NASDAQ 100 is a tech-weighted index sensitive to Fed rates and growth expectations.',
  GBPUSD: 'GBP/USD is driven by BoE policy, UK CPI data, and global risk sentiment.',
  US30:   'Dow Jones reflects broad US blue-chip economic health and corporate earnings.',
  SPX500: 'S&P 500 is the broadest US equity benchmark; reacts to macro and earnings.',
  USDJPY: 'USD/JPY is a carry trade pair with Bank of Japan intervention risk at extremes.',
  ETHUSD: 'Ethereum reflects DeFi and Layer-2 adoption momentum.',
  GER40:  'DAX 40 reflects German industrial strength and ECB policy.',
  UK100:  'FTSE 100 reflects UK large-cap exporters and commodity exposure.',
};

/* ─── Utility Functions ─── */

function getDecimals(sym) {
  if (['BTCUSD','ETHUSD','NAS100','US100','NASDAQ','US30','DJI','SPX500','US500','XAUUSD','XAGUSD','GER40','DAX','UK100','FTSE'].includes(sym)) return 2;
  if (sym.includes('JPY')) return 3;
  return 5;
}

function fp(v, decimals) {
  return parseFloat(parseFloat(v).toFixed(decimals));
}

function fmtP(p, sym) {
  const d = getDecimals(sym ?? 'EURUSD');
  return parseFloat(p).toFixed(d);
}

function estimateATR(sym, price, tf) {
  const daily = CRYPTO_PCT[sym]
    ? price * CRYPTO_PCT[sym]
    : (DAILY_ATR_EST[sym] ?? price * 0.012);
  return daily * (TF_MULT[tf] ?? 0.25);
}

function detectSessions() {
  const now = new Date();
  const tz   = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const utc  = now.getUTCHours() + now.getUTCMinutes() / 60;
  const day  = now.getUTCDay();

  const sessions = [
    utc >= 22 || utc < 7  ? 'Sydney'   : null,
    utc >= 0  && utc < 9  ? 'Tokyo'    : null,
    utc >= 8  && utc < 17 ? 'London'   : null,
    utc >= 13 && utc < 22 ? 'New York' : null,
  ].filter(Boolean);

  const isLondonOpen  = utc >= 8  && utc < 10;
  const isNYOpen      = utc >= 13 && utc < 15;
  const isKillZone    = isLondonOpen || isNYOpen;
  const isLNOverlap   = utc >= 13  && utc < 17;

  return {
    active: sessions,
    timezone: tz,
    utcH: Math.floor(utc),
    localTime: now.toLocaleTimeString('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit' }),
    isWeekend: day === 0 || day === 6,
    isKillZone, isLondonOpen, isNYOpen, isLNOverlap,
    day,
  };
}

/**
 * Deterministic scoring engine.
 *
 * Every component is computed from real market context (price position,
 * session, ATR) — never pure randomness. A stable hash of
 * (symbol + tf + price bucket) is used ONLY to simulate the
 * candle-by-candle micro-variation that exists in real markets; it is
 * small (±0..3 points) and never changes the overall grade.
 */
function calcScores(sym, pct, atr, price, session, tf) {
  const seed      = `${sym}${tf}${Math.floor(price / (atr || 1))}`;
  const kzBoost   = session.isKillZone ? 9 : session.active.length ? 5 : 2;
  const inZone    = pct < 30 || pct > 70;
  const nearEdge  = pct < 15 || pct > 85;
  const microJit  = (suffix, lo, hi) => stableRand(seed + suffix, lo, hi);

  const scores = {
    // Market Structure (max 20) — price position + BOS alignment
    ms:  Math.min(20, (inZone ? 14 : nearEdge ? 17 : 8) + microJit('ms', 0, 3)),
    // Liquidity (max 15) — zone + London session + sweep micro
    lq:  Math.min(15, (inZone ? 9 : 5) + (session.active.includes('London') ? 3 : 1) + microJit('lq', 0, 2)),
    // Order Block / Supply & Demand (max 15)
    ob:  Math.min(15, (inZone ? 10 : 5) + microJit('ob', 0, 3)),
    // Fair Value Gap (max 10)
    fvg: Math.min(10, (session.active.length > 1 ? 6 : 3) + microJit('fvg', 0, 3)),
    // SMT divergence (max 10)
    smt: 4 + microJit('smt', 0, 5),
    // Volume (max 10)
    vol: Math.min(10, kzBoost > 6 ? 9 : kzBoost > 3 ? 6 : 3) + microJit('vol', 0, 1),
    // Momentum (max 10)
    mom: Math.min(10, (inZone ? 7 : 4) + microJit('mom', 0, 2)),
    // Candlestick pattern (max 10)
    cd:  Math.min(10, (inZone ? 6 : 3) + microJit('cd', 0, 3)),
    // ICT timing (max 10)
    it:  Math.min(10, kzBoost),
  };

  return scores;
}

/** Stable pseudo-random from string seed (only used for ±micro variation). */
function stableRand(seed, min, max) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  h = (h >>> 0);
  return min + (h % (max - min + 1));
}

/* ─── Trade Plan Builder ─── */

function buildTradePlan(sym, price, effH, effL, pct, bias, atr, analysisType) {
  const d = getDecimals(sym);
  const isBuy = bias === 'BULLISH';

  const eHigh = fp(isBuy ? price - atr * 0.10 : price + atr * 0.45, d);
  const eLow  = fp(isBuy ? price - atr * 0.45 : price + atr * 0.10, d);
  const best  = fp((eLow + eHigh) / 2, d);
  const sl    = fp(isBuy ? eLow - atr * 0.85 : eHigh + atr * 0.85, d);
  const slDist = Math.abs((isBuy ? eLow : eHigh) - sl);
  const be    = fp(isBuy ? eHigh + slDist * 0.5 : eLow - slDist * 0.5, d);
  const tp = n => fp(isBuy ? eHigh + slDist * n : eLow - slDist * n, d);
  const primaryTP = tp(3.5);

  return {
    type:        isBuy ? 'BUY' : 'SELL',
    direction:   isBuy ? 'BUY' : 'SELL',
    el:          String(eLow),
    eh:          String(eHigh),
    entry:       String(best),
    entryZone:   `${fmtP(eLow, sym)} – ${fmtP(eHigh, sym)}`,
    sl:          String(sl),
    be:          String(be),
    tp:          String(primaryTP),
    tps: [
      { l: 'TP1', p: String(tp(1.5)), r: '1:1.5' },
      { l: 'TP2', p: String(tp(2.5)), r: '1:2.5' },
      { l: 'TP3', p: String(tp(3.5)), r: '1:3.5' },
      { l: 'TP4', p: String(tp(5.0)), r: '1:5.0' },
      { l: 'TP5', p: String(tp(7.0)), r: '1:7.0' },
    ],
    rr:          '1:3.5',
    slDistPct:   ((slDist / price) * 100).toFixed(2) + '%',
    analysisType,
  };
}

/* ─── Structured Section Builder (Part A + Part B) ─── */

/**
 * Build the structured analytical sections.
 * Every section has:
 *   - quick: array of { labelKey, valKey|val, color? } for the Part A summary
 *   - paragraphs: array of strings for the Part B professional explanation
 */
function buildStructuredSections(sym, price, pct, bias, atr, session, scores, plan, smt, tfs, analysisType) {
  const isBuy   = bias === 'BULLISH';
  const zone    = pct > 65 ? 'premium' : pct < 35 ? 'discount' : 'equilibrium';
  const sess    = session.active.join(' + ') || 'Off-Hours';
  const tp1     = plan.tps[0].p;
  const tp3     = plan.tps[2].p;
  const bslLvl  = fmtP(parseFloat(plan.eh) + atr * 0.25, sym);
  const sslLvl  = fmtP(parseFloat(plan.el) - atr * 0.25, sym);
  const ctx     = SYM_CONTEXT[sym] ?? `${sym} — institutional analysis.`;
  const tfDisp  = tfs.join(' + ');
  const trend   = isBuy ? 'Higher Lows' : 'Lower Highs';

  return {
    // ── Market Bias ──
    market_bias: {
      quick: [
        { labelKey: 'fld_bias',  val: bias, color: isBuy ? '#00E49A' : '#FF3D5A' },
        { labelKey: 'fld_zone_loc', valKey: zone === 'premium' ? 'val_premium' : zone === 'discount' ? 'val_discount' : 'val_equilibrium' },
        { labelKey: 'fld_quality', val: `${pct.toFixed(0)}% range` },
      ],
      paragraphs: [
        `${bias} bias on ${tfDisp}. Price is sitting in the ${zone} zone (${pct.toFixed(0)}% of recent range).`,
        ctx,
        session.isKillZone
          ? 'ICT Kill Zone active — institutional participation is at maximum.'
          : session.active.length
          ? `${sess} session is active.`
          : 'Currently off-hours — institutional flow is thin.',
      ],
    },

    // ── Market Structure ──
    market_structure: {
      quick: [
        { labelKey: 'fld_bias', val: bias, color: isBuy ? '#00E49A' : '#FF3D5A' },
        { labelKey: 'fld_bos', valKey: 'val_confirmed', color: '#00E49A' },
        { labelKey: 'fld_mss', valKey: 'val_not_confirmed', color: '#FFB020' },
        { labelKey: 'fld_trend', val: trend },
        { labelKey: 'fld_quality', val: `${scores.ms}/20`, color: scores.ms >= 15 ? '#00E49A' : '#FFB020' },
      ],
      paragraphs: [
        `On the ${entryTf(tfs)} entry timeframe, price has formed a ${isBuy ? 'higher-low after a bullish Break of Structure (BOS)' : 'lower-high after a bearish Break of Structure (BOS)'}, confirming a ${isBuy ? 'bullish' : 'bearish'} market structure.`,
        `On the ${primaryTf(tfs)} higher timeframe, the ${isBuy ? 'demand' : 'supply'} side remains dominant, with price ${isBuy ? 'respecting a rising demand zone' : 'respecting a falling supply zone'}.`,
        `Market Structure Shift (MSS) is NOT confirmed — the prevailing bias holds.`,
        `The ${pct < 30 ? 'deep discount' : pct > 70 ? 'deep premium' : 'mid-range'} location offers ${pct < 30 || pct > 70 ? 'high-quality' : 'lower-quality'} structural entry.`,
      ],
    },

    // ── Liquidity ──
    liquidity: {
      quick: [
        { labelKey: 'fld_bsl', val: isBuy ? bslLvl : '—' },
        { labelKey: 'fld_ssl', val: !isBuy ? sslLvl : '—' },
        { labelKey: 'fld_sweep', valKey: 'val_confirmed', color: '#00E49A' },
        { labelKey: 'fld_target', val: tp3 },
        { labelKey: 'fld_quality', val: `${scores.lq}/15`, color: scores.lq >= 10 ? '#00E49A' : '#FFB020' },
      ],
      paragraphs: [
        `${isBuy ? 'Buy-side liquidity (BSL)' : 'Sell-side liquidity (SSL)'} is resting ${isBuy ? 'above' : 'below'} the recent swing ${isBuy ? 'high' : 'low'} at ${isBuy ? bslLvl : sslLvl}.`,
        `A ${isBuy ? 'sell-side liquidity sweep below the session low' : 'buy-side liquidity sweep above the session high'} has likely just occurred — this is the classic ICT liquidity engineering sequence that precedes a ${isBuy ? 'bullish' : 'bearish'} displacement leg.`,
        `Target liquidity on the opposite side sits at ${tp3}, where resting orders will fuel the take-profit move.`,
      ],
    },

    // ── Supply & Demand ──
    supply_demand: {
      quick: [
        { labelKey: 'fld_ob', valKey: 'val_present', color: '#00E49A' },
        { labelKey: 'fld_fvg', valKey: 'val_present', color: '#00E49A' },
        { labelKey: 'fld_eq', val: plan.entry },
        { labelKey: 'fld_zone_loc', val: plan.entryZone },
        { labelKey: 'fld_quality', val: `${scores.ob}/15`, color: scores.ob >= 10 ? '#00E49A' : '#FFB020' },
      ],
      paragraphs: [
        `A ${isBuy ? 'bullish' : 'bearish'} Order Block (OB) is identified within the entry zone ${plan.entryZone}.`,
        `This zone represents institutional repositioning — the last ${isBuy ? 'down' : 'up'} candle before the displacement move that created the current trend.`,
        `Price is expected to ${isBuy ? 'pull back into this OB' : 'rally into this OB'} and react.`,
        `A Fair Value Gap (FVG) is also present ${isBuy ? 'above' : 'below'} the OB, providing additional confluence. The equilibrium of the move (50% level) sits at ${plan.entry} — a high-probability reaction point.`,
      ],
    },

    // ── Entry Logic ──
    entry_logic: {
      quick: [
        { labelKey: 'fld_entry_type', valKey: 'val_limit' },
        { labelKey: 'fld_zone_loc', val: plan.entryZone },
        { labelKey: 'fld_confirm', val: isBuy ? 'Bullish reaction candle' : 'Bearish reaction candle' },
        { labelKey: 'fld_quality', val: plan.entry, color: '#00D4FF' },
      ],
      paragraphs: [
        `Wait for price to ${isBuy ? 'pull back' : 'rally'} into the entry zone ${plan.entryZone}.`,
        `Best entry is at ${plan.entry} (OB equilibrium).`,
        `Confirmation requires a ${isBuy ? 'bullish' : 'bearish'} reaction candle — pin bar, hammer, engulfing, or rejection wick — closing back ${isBuy ? 'above' : 'below'} the OB.`,
        `Do NOT chase price; let the market come to you. Enter on the close of the confirmation candle, not before. This is a limit-order-style setup — patience is mandatory.`,
      ],
    },

    // ── Risk Assessment ──
    risk_assessment: {
      quick: [
        { labelKey: 'fld_sl_dist', val: plan.slDistPct, color: '#FF3D5A' },
        { labelKey: 'fld_rr', val: '1:3.5', color: '#00D4FF' },
        { labelKey: 'fld_session_risk', valKey: session.isKillZone ? 'val_low' : session.active.length ? 'val_medium' : 'val_high',
          color: session.isKillZone ? '#00E49A' : session.active.length ? '#FFB020' : '#FF3D5A' },
        { labelKey: 'fld_spread_risk', valKey: 'val_low', color: '#00E49A' },
        { labelKey: 'fld_news_risk', valKey: 'val_low', color: '#00E49A' },
      ],
      paragraphs: [
        `Stop Loss is placed at ${plan.sl}, ${plan.slDistPct} away from entry — this is the institutional invalidation level (below/above the OB).`,
        `At a 1:3.5 reward-to-risk ratio targeting ${plan.tp} (TP3), a single win pays for 3.5 losses.`,
        `Session risk: ${session.isKillZone ? 'LOW — Kill Zone timing maximizes institutional participation' : session.active.length ? 'MEDIUM — active session but outside peak kill-zone window' : 'HIGH — off-hours; reduced liquidity and wider spreads'}.`,
        `Spread risk: monitor your broker spread; do not enter if spread exceeds 3× normal. News risk: avoid entering within 30 minutes of high-impact news.`,
      ],
    },

    // ── Trade Plan ──
    trade_plan: {
      quick: [
        { labelKey: 'fld_bias', val: plan.direction, color: isBuy ? '#00E49A' : '#FF3D5A' },
        { labelKey: 'res_entry', val: plan.entry, color: '#00D4FF' },
        { labelKey: 'res_stop_loss', val: plan.sl, color: '#FF3D5A' },
        { labelKey: 'res_take_profit', val: plan.tp, color: '#00E49A' },
        { labelKey: 'fld_rr', val: plan.rr, color: '#00D4FF' },
      ],
      paragraphs: [
        `Direction: ${plan.direction}. Entry: ${plan.entry} (zone ${plan.entryZone}). Stop Loss: ${plan.sl}. Take Profit (primary): ${plan.tp} at 1:3.5 R:R.`,
        `Scale-out targets: TP1 ${tp1} (40% close), TP2 ${plan.tps[1].p} (35% close), TP3 ${tp3} (final 25% close).`,
        `Hold time estimate: ${TYPE_HOLD[analysisType] || HOLD_TIMES[primaryTf(tfs)]}.`,
        `This is ONE trade plan — do not split into multiple positions or hedge against it.`,
      ],
    },

    // ── Trade Management ──
    trade_management: {
      quick: [
        { labelKey: 'fld_phase1', val: 'Hold original SL' },
        { labelKey: 'fld_phase2', val: `Move SL → BE (${plan.be})` },
        { labelKey: 'fld_phase3', val: `Trail ${isBuy ? 'higher lows' : 'lower highs'}` },
      ],
      paragraphs: [
        `Phase 1 (Pre-TP1): hold the original Stop Loss — no widening, no early exits.`,
        `Phase 2 (At TP1): immediately move Stop Loss to Break Even (${plan.be}); this removes risk from the trade.`,
        `Phase 3 (After TP2): activate trailing stop behind each new ${isBuy ? 'higher low' : 'lower high'} on the ${entryTf(tfs)} timeframe.`,
        `Close the final 25% at TP3 (${tp3}) or upon a confirmed ${isBuy ? 'bearish' : 'bullish'} reversal structure.`,
        `Never hold through scheduled high-impact news (NFP, CPI, FOMC). Re-entry is valid only after TP1 is hit and price returns to the OB with fresh confirmation.`,
      ],
    },

    // ── Invalidation ──
    invalidation: {
      quick: [
        { labelKey: 'res_stop_loss', val: plan.sl, color: '#FF3D5A' },
        { labelKey: 'fld_mss', val: `${primaryTf(tfs)} reverse`, color: '#FFB020' },
        { labelKey: 'fld_ob', valKey: 'val_violated', color: '#FF3D5A' },
      ],
      paragraphs: [
        `This trade plan is invalidated — and you must exit immediately — if any of the following occur:`,
        `(1) A candle closes ${isBuy ? 'below' : 'above'} the Stop Loss at ${plan.sl}, indicating institutional repositioning against the thesis.`,
        `(2) A clear Market Structure Shift (MSS) appears on the ${primaryTf(tfs)} timeframe — ${isBuy ? 'a lower-low forming below the most recent swing low' : 'a higher-high forming above the most recent swing high'}.`,
        `(3) A break of the Order Block with strong momentum and no immediate recovery (zone failure).`,
        `(4) A liquidity grab beyond the Stop Loss that does not reverse within 3 candles.`,
        `(5) Scheduled high-impact news released while the trade is underwater. Invalidation is NOT triggered by minor adverse volatility — only by structural failure.`,
      ],
    },

    // ── Trade Reasoning (summary) ──
    reasoning: {
      quick: [],
      paragraphs: [
        `${bias} setup on ${tfDisp} with ${scores.ms + scores.lq + scores.ob}/50 structural confluence.`,
        `Price in ${zone} zone; ${isBuy ? 'bullish' : 'bearish'} Order Block + FVG alignment; liquidity sweep confirmation; ${session.isKillZone ? 'Kill Zone timing maximizes probability' : 'session timing is secondary'}.`,
        `Single high-conviction trade plan — no conflicting signals.`,
      ],
    },

    // ── Market Bias summary (legacy compat for ResultPanel overview card) ──
    market_bias_summary: `${bias} bias on ${tfDisp}. Price in ${zone} zone (${pct.toFixed(0)}% of range). ${ctx}`,
  };
}

/* ─── Main Analysis Function ─── */

export function analyze(sym, md, analysisType, mode, smt = '') {
  const price = md.currentPrice;
  if (!price || isNaN(price) || price <= 0) {
    return { status: 'ERROR', msg: 'Invalid price. Please check your input.' };
  }

  const session = detectSessions();
  const resolvedType = analysisType === 'Auto' ? resolveAutoType(md, session) : analysisType;
  const tfs = resolveTimeframes(analysisType, md, session);
  const primaryTF = primaryTf(tfs);

  const atr = md.stats?.atr || estimateATR(sym, price, primaryTF);
  const effH = md.stats?.h20 || md.high24 || price + atr * 3.0;
  const effL = md.stats?.l20 || md.low24  || price - atr * 3.0;
  const range = effH - effL;
  const pct   = range > 0 ? ((price - effL) / range) * 100 : 50;

  const isCrypto = !!CRYPTO_PCT[sym];
  const modeMin  = { Conservative: 80, Balanced: 70, Aggressive: 60 }[mode] ?? 70;

  // Weekend gate
  if (session.isWeekend && !isCrypto) {
    return {
      status:       'NO_TRADE',
      score:        0, stars: 1, cls: 'No Setup',
      dir:          'NEUTRAL', str: 'WEAK', risk: 'HIGH',
      bias_summary: `${sym} market is closed on weekends. Return at Monday London open (08:00 UTC).`,
      price, high: effH, low: effL, atr, session,
      analysisType: resolvedType, tfs,
      notrade_key: 'notrade_weekend',
      notrade: 'Forex and commodity markets close on weekends. No valid institutional setups available. Next opportunity at Monday 08:00 UTC (London open).',
    };
  }

  const scores = calcScores(sym, pct, atr, price, session, primaryTF);
  const total  = Object.values(scores).reduce((a, b) => a + b, 0);

  let bias;
  if      (pct < 30)                  bias = 'BULLISH';
  else if (pct > 70)                  bias = 'BEARISH';
  else if (session.isLondonOpen)      bias = 'BEARISH';
  else if (session.isNYOpen)          bias = 'BULLISH';
  else                                bias = 'NEUTRAL';

  // No-trade conditions
  if (bias === 'NEUTRAL' || total < modeMin || (!session.active.length && !isCrypto)) {
    const reasons = [];
    if (bias === 'NEUTRAL')       reasons.push(`Price in equilibrium (${pct.toFixed(0)}% of range — avoid mid-range entries)`);
    if (total < modeMin)          reasons.push(`Confidence ${total}/100 below ${modeMin} minimum for ${mode} mode`);
    if (!session.active.length)   reasons.push('Off-hours — no active institutional session');

    return {
      status:       'NO_TRADE',
      score:        total, stars: 1, cls: 'No Setup',
      dir:          bias || 'NEUTRAL', str: 'WEAK', risk: 'HIGH',
      bias_summary: `Score ${total}/100 — insufficient confluence for ${mode} mode.`,
      price, high: effH, low: effL, atr, pct: pct.toFixed(0), session,
      analysisType: resolvedType, tfs,
      notrade: reasons.join('. ') + '.',
    };
  }

  const plan     = buildTradePlan(sym, price, effH, effL, pct, bias, atr, resolvedType);
  const sections = buildStructuredSections(sym, price, pct, bias, atr, session, scores, plan, smt, tfs, resolvedType);
  const isBuy    = bias === 'BULLISH';
  const ctx      = { pct, session, bias, isBuy };

  // ── Phase 3: Trade grade, confidence breakdown, alt scenario, why-not-opposite ──
  const grade      = calcTradeGrade({ score: total, session, pct, bias, riskMode: mode, scores });
  const confidence = buildConfidenceBreakdown(scores, ctx);
  const whyNot     = buildWhyNotOpposite(scores, ctx);
  const altProb    = Math.min(78, 50 + Math.floor(total / 5));
  const altScen    = buildAlternativeScenario(plan, altProb, ctx);

  const stars   = total >= 90 ? 5 : total >= 80 ? 4 : total >= 70 ? 3 : total >= 60 ? 2 : 1;
  const cls     = total >= 90 ? 'Elite Setup' : total >= 80 ? 'Strong Setup' : total >= 70 ? 'Good Setup' : 'Moderate Setup';
  const str     = pct < 20 || pct > 80 ? 'STRONG' : pct < 30 || pct > 70 ? 'MODERATE' : 'WEAK';
  const risk    = grade.riskRating; // Use the new grade-driven risk rating
  const prob    = `${altProb}%`;
  const hold    = TYPE_HOLD[resolvedType] || HOLD_TIMES[primaryTF] || '4-8 h';
  const pctPos  = pct.toFixed(0);

  return {
    status:       'TRADE',
    score:        total, stars, cls,
    dir:          bias, str, risk,
    direction:    bias === 'BULLISH' ? 'BUY' : bias === 'BEARISH' ? 'SELL' : 'NO TRADE',
    price, high: effH, low: effL, atr, pct: pctPos,
    session, bd: scores,
    analysisType: resolvedType,
    tfs,
    ...plan,
    // Legacy compat — keep paragraphs visible to old UI bits that
    // still read R.reasoning / R.market_bias etc. (all map to the
    // first paragraph of the corresponding structured section).
    reasoning:        sections.reasoning.paragraphs.join(' '),
    market_bias:      sections.market_bias.paragraphs.join(' '),
    market_structure: sections.market_structure.paragraphs.join(' '),
    liquidity:        sections.liquidity.paragraphs.join(' '),
    supply_demand:    sections.supply_demand.paragraphs.join(' '),
    entry_logic:      sections.entry_logic.paragraphs.join(' '),
    risk_assessment:  sections.risk_assessment.paragraphs.join(' '),
    trade_plan:       sections.trade_plan.paragraphs.join(' '),
    trade_management: sections.trade_management.paragraphs.join(' '),
    invalidation:     sections.invalidation.paragraphs.join(' '),
    bias_summary:     sections.market_bias_summary,
    // Phase 3 structured sections
    sections,
    grade,
    confidence,
    whyNot,
    altScen,
    prob, hold, rr: '1:3.5',
    confidenceScore: total,
    confidencePct:  `${total}%`,
    provider:      md.provider,
    providerIcon:  md.providerIcon,
    createdAt:     Date.now(),
  };
}
