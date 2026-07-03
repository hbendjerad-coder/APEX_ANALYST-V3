/**
 * APEX Market Provider — Multi-Tier Abstract Data Layer
 *
 * The analysis engine never knows which provider is active.
 * It only receives standardized MarketData objects.
 *
 * Provider priority (auto-fallback chain):
 *
 *   Crypto   → Binance (no key)
 *   Index    → Twelve Data (if key) → Yahoo Finance → Manual
 *   Forex    → Twelve Data (if key) → Yahoo Finance → Manual
 *   Metal    → Twelve Data (if key) → Yahoo Finance → Manual
 *
 * The application automatically switches providers when one fails.
 * The user never sees this process — only the resulting "provider"
 * label is shown in the data bar.
 */

import { isBinanceSymbol, fetchMarketData as binanceFetch } from './binance.js';
import { isTwelveSymbol,  fetchMarketData as twelveFetch } from './twelveData.js';
import { isYahooSymbol,   fetchMarketData as yahooFetch  } from './providers/yahooFinance.js';
import settings from './settings.js';

/** Cache to avoid hammering APIs */
const cache = new Map();
const CACHE_TTL = 20_000; // 20 seconds

function cacheKey(sym, tf) { return `${sym}:${tf}`; }
function isStale(entry)    { return Date.now() - entry.ts > CACHE_TTL; }

/**
 * Calculate derived statistics from raw candles.
 * Returns ATR, EMA(20), volume ratio, last 5 candle descriptions.
 */
function computeStats(candles, currentPrice) {
  if (!candles?.length) return {};

  const closes = candles.map(c => c.c);
  const highs  = candles.map(c => c.h);
  const lows   = candles.map(c => c.l);
  const vols   = candles.map(c => c.v ?? 0);

  // EMA(20)
  const period = Math.min(20, closes.length);
  const k = 2 / (period + 1);
  let ema = closes.slice(0, period).reduce((a, b) => a + b, 0) / period;
  for (let i = period; i < closes.length; i++) ema = closes[i] * k + ema * (1 - k);

  // ATR(14)
  const trs = [];
  for (let i = 1; i < candles.length; i++) {
    trs.push(Math.max(
      candles[i].h - candles[i].l,
      Math.abs(candles[i].h - candles[i - 1].c),
      Math.abs(candles[i].l - candles[i - 1].c),
    ));
  }
  const atrPeriod = Math.min(14, trs.length);
  const atr = atrPeriod > 0 ? trs.slice(-atrPeriod).reduce((a, b) => a + b, 0) / atrPeriod : 0;

  // Volume ratio
  const avgVol = vols.slice(-20).reduce((a, b) => a + b, 0) / 20 || 1;
  const volRatio = (vols[vols.length - 1] / avgVol).toFixed(2);

  const h20 = Math.max(...highs.slice(-20));
  const l20 = Math.min(...lows.slice(-20));
  const h5  = Math.max(...highs.slice(-5));
  const l5  = Math.min(...lows.slice(-5));

  // Candle descriptions (last 5)
  function describeCandle(c) {
    const body = Math.abs(c.c - c.o), rng = c.h - c.l;
    if (rng === 0) return 'Doji';
    const bp = body / rng;
    const uw = c.c > c.o ? c.h - c.c : c.h - c.o;
    const lw = c.c > c.o ? c.o - c.l : c.c - c.l;
    if (bp < 0.1) return 'Doji';
    if (uw > body * 2 && lw < body * 0.5) return 'Shooting Star';
    if (lw > body * 2 && uw < body * 0.5) return c.c > c.o ? 'Hammer' : 'Hanging Man';
    if (bp > 0.75) return c.c > c.o ? 'Strong Bull' : 'Strong Bear';
    return c.c > c.o ? 'Bullish' : 'Bearish';
  }

  return {
    ema20: ema, atr, h20, l20, h5, l5, volRatio,
    last5: candles.slice(-5).map(c => ({ ...c, pat: describeCandle(c) })),
  };
}

/** Apply broker price offset from settings. */
function applyOffset(price) {
  const offset = parseFloat(settings.get('brokerOffset') ?? 0) || 0;
  return price + offset;
}

/**
 * Build the provider chain for a symbol.
 * Returns an ordered list of { name, fetch } providers.
 */
function buildChain(sym) {
  const chain = [];

  // Binance first for crypto (no key needed)
  if (isBinanceSymbol(sym)) {
    chain.push({ name: 'binance', fetch: () => binanceFetch(sym) });
  }

  // Twelve Data for forex / metals / indices (if API key set)
  if (isTwelveSymbol(sym) && settings.get('twelveDataKey')) {
    chain.push({
      name: 'twelvedata',
      fetch: (tf) => twelveFetch(sym, tf || 'H1', settings.get('twelveDataKey')),
    });
  }

  // Yahoo Finance as universal fallback (covers indices that Twelve
  // Data gates behind premium plans: NAS100, US30, US100, etc.)
  if (isYahooSymbol(sym)) {
    chain.push({ name: 'yahoo', fetch: (tf) => yahooFetch(sym, tf) });
  }

  return chain;
}

/**
 * Main fetch function — tries each provider in order.
 * On failure, transparently falls through to the next provider.
 */
export async function fetchMarketData(sym, tf, manualPrice = null) {
  // Manual override
  if (manualPrice !== null && !isNaN(parseFloat(manualPrice))) {
    const price = applyOffset(parseFloat(manualPrice));
    return {
      sym, tf,
      provider: 'Manual', providerIcon: '✋',
      currentPrice: price,
      high24: price * 1.005, low24: price * 0.995,
      candles: [], stats: {},
      timestamp: Date.now(),
      isManual: true,
    };
  }

  // Check cache
  const ck = cacheKey(sym, tf);
  const cached = cache.get(ck);
  if (cached && !isStale(cached)) return cached.data;

  const chain = buildChain(sym);

  if (chain.length === 0) {
    if (isTwelveSymbol(sym) && !settings.get('twelveDataKey')) {
      const err = new Error('TWELVE_API_KEY_REQUIRED');
      err.code = 'TWELVE_API_KEY_REQUIRED';
      throw err;
    }
    throw new Error(`Unknown symbol: ${sym}. Please use a valid forex, gold, crypto, or index symbol.`);
  }

  // Try each provider in order; collect failure reasons for the final error.
  const failures = [];
  for (const p of chain) {
    try {
      const raw = await p.fetch(tf);
      if (!raw?.currentPrice || raw.currentPrice <= 0) {
        throw new Error(`${p.name}: invalid price`);
      }
      const price = applyOffset(raw.currentPrice);
      const stats = computeStats(raw.candles, price);
      const data = {
        ...raw,
        tf,
        currentPrice: price,
        stats,
        timestamp: Date.now(),
      };
      cache.set(ck, { data, ts: Date.now() });
      return data;
    } catch (e) {
      failures.push(`${p.name}: ${e.message}`);
      // try next provider
    }
  }

  // All providers failed
  const err = new Error(failures.join(' | ') || 'All data providers failed');
  if (isTwelveSymbol(sym) && !settings.get('twelveDataKey')) {
    err.code = 'TWELVE_API_KEY_REQUIRED';
  }
  throw err;
}

/** Invalidate cache for a specific symbol */
export function invalidateCache(sym, tf) {
  cache.delete(cacheKey(sym, tf));
}

/** Clear entire cache */
export function clearCache() {
  cache.clear();
}

/** Get the list of providers configured for a symbol (for display). */
export function getProviders(sym) {
  return buildChain(sym).map(p => p.name);
}

/** Check if a symbol requires an API key (i.e., no free provider covers it). */
export function requiresApiKey(sym) {
  // Yahoo covers most forex + indices without a key, so we don't strictly
  // require a key for any symbol — but we still prompt the user for one
  // because Twelve Data is more reliable and doesn't go through a proxy.
  return isTwelveSymbol(sym) && !isBinanceSymbol(sym) && !isYahooSymbol(sym);
}

/**
 * Check if we can fetch a symbol at all (any provider available).
 * Used by the UI to decide whether to show the API-key prompt vs.
 * just fetching directly.
 */
export function canAutoFetch(sym) {
  return buildChain(sym).length > 0;
}
