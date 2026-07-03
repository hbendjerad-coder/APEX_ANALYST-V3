/**
 * APEX Twelve Data Service
 * Handles Forex, Gold, Indices. Requires free API key from twelvedata.com
 */

const BASE = 'https://api.twelvedata.com';

export const SYMBOL_MAP = {
  XAUUSD: 'XAU/USD', XAGUSD: 'XAG/USD',
  EURUSD: 'EUR/USD', GBPUSD: 'GBP/USD', USDJPY: 'USD/JPY',
  AUDUSD: 'AUD/USD', USDCAD: 'USD/CAD', USDCHF: 'USD/CHF',
  NZDUSD: 'NZD/USD', EURGBP: 'EUR/GBP', EURJPY: 'EUR/JPY',
  GBPJPY: 'GBP/JPY', CADJPY: 'CAD/JPY', CHFJPY: 'CHF/JPY',
  NAS100: 'NDX',     US30:   'DJI',     SPX500: 'SPX',
  GER40:  'DAX',     UK100:  'FTSE',
};

const TF_MAP = {
  M1: '1min', M5: '5min', M15: '15min', M30: '30min',
  H1: '1h',   H4: '4h',   D:   '1day',  W:   '1week', M: '1month',
};

export function isTwelveSymbol(apex) {
  return !!SYMBOL_MAP[apex.toUpperCase()];
}

export function toTwelveSymbol(apex) {
  return SYMBOL_MAP[apex.toUpperCase()] ?? null;
}

/** Validate API key with a lightweight test request */
export async function validateApiKey(key) {
  try {
    const res = await fetch(
      `${BASE}/quote?symbol=EUR/USD&apikey=${key}`,
      { signal: AbortSignal.timeout(8000) }
    );
    const d = await res.json();
    if (d.status === 'error' && d.code === 401) return { valid: false, reason: 'Invalid API key' };
    if (d.status === 'error' && d.code === 429) return { valid: false, reason: 'Rate limit exceeded' };
    if (d.status === 'error') return { valid: false, reason: d.message };
    return { valid: true };
  } catch (e) {
    return { valid: false, reason: e.message };
  }
}

/** Fetch current quote */
export async function fetchQuote(apex, key) {
  const sym = toTwelveSymbol(apex);
  if (!sym) throw new Error(`${apex} not supported by Twelve Data`);

  const res = await fetch(
    `${BASE}/quote?symbol=${encodeURIComponent(sym)}&apikey=${key}`,
    { signal: AbortSignal.timeout(8000) }
  );
  const d = await res.json();
  if (d.status === 'error') throw new Error(`Twelve Data: ${d.message}`);
  if (!d.close) throw new Error('No price data returned');

  return {
    price:  parseFloat(d.close),
    open:   parseFloat(d.open),
    high:   parseFloat(d.high),
    low:    parseFloat(d.low),
    change: parseFloat(d.percent_change),
    timestamp: Date.now(),
  };
}

/** Fetch OHLCV candles */
export async function fetchCandles(apex, tf = 'H1', key, limit = 52) {
  const sym   = toTwelveSymbol(apex);
  const tdTF  = TF_MAP[tf] ?? '1h';
  if (!sym) throw new Error(`${apex} not supported by Twelve Data`);

  const res = await fetch(
    `${BASE}/time_series?symbol=${encodeURIComponent(sym)}&interval=${tdTF}&outputsize=${limit}&apikey=${key}`,
    { signal: AbortSignal.timeout(12000) }
  );
  const d = await res.json();
  if (d.status === 'error') throw new Error(`Twelve Data: ${d.message}`);
  if (!d.values?.length) throw new Error('No candle data returned');

  return [...d.values].reverse().map(v => ({
    time: (v.datetime ?? '').slice(11, 16) || v.datetime?.slice(0, 10),
    ts:   new Date(v.datetime).getTime(),
    o: parseFloat(v.open),
    h: parseFloat(v.high),
    l: parseFloat(v.low),
    c: parseFloat(v.close),
    v: parseFloat(v.volume ?? 0),
  }));
}

/** Full market data fetch (quote + candles) */
export async function fetchMarketData(apex, tf = 'H1', apiKey) {
  if (!apiKey) throw new Error('Twelve Data API key required');

  const [quote, candles] = await Promise.all([
    fetchQuote(apex, apiKey),
    fetchCandles(apex, tf, apiKey, 52),
  ]);

  return {
    sym:          apex,
    tf,
    provider:     'Twelve Data',
    providerIcon: '📊',
    currentPrice: quote.price,
    high24:       quote.high,
    low24:        quote.low,
    change24:     quote.change,
    volume24:     null,
    candles,
    timestamp:    Date.now(),
  };
}
