/**
 * APEX Yahoo Finance Provider — Fallback for indices & extra symbols.
 *
 * Yahoo's chart endpoint is generally CORS-friendly for browser use
 * and supports global indices (NASDAQ, Dow Jones, S&P 500, DAX, FTSE…)
 * that Twelve Data treats as premium-only or doesn't support at all.
 *
 * No API key required.
 *
 * Endpoint: https://query1.finance.yahoo.com/v8/finance/chart/{symbol}
 *   ?range=3mo&interval={tf}
 *
 * If direct fetch fails (CORS / rate limit), we transparently fall
 * back to the AllOrigins CORS proxy so the app keeps working.
 */

const BASE = 'https://query1.finance.yahoo.com/v8/finance/chart';

/** APEX symbol → Yahoo Finance symbol. */
export const SYMBOL_MAP = {
  // Indices
  NAS100:  '^NDX',   // NASDAQ 100
  US100:   '^NDX',   // alias
  NASDAQ:  '^NDX',   // alias
  US30:    '^DJI',   // Dow Jones Industrial Average
  DJI:     '^DJI',
  SPX500:  '^GSPC',  // S&P 500
  US500:   '^GSPC',
  GER40:   '^GDAXI', // DAX
  DAX:     '^GDAXI',
  UK100:   '^FTSE',  // FTSE 100
  FTSE:    '^FTSE',
  JP225:   '^N225',  // Nikkei 225
  US2000:  '^RUT',
  VIX:     '^VIX',
  // Forex (Yahoo uses=X format)
  XAUUSD:  'GC=F',   // Gold futures (more reliable than XAUUSD=X)
  XAGUSD:  'SI=F',   // Silver futures
  EURUSD:  'EURUSD=X',
  GBPUSD:  'GBPUSD=X',
  USDJPY:  'USDJPY=X',
  AUDUSD:  'AUDUSD=X',
  USDCAD:  'USDCAD=X',
  USDCHF:  'USDCHF=X',
  NZDUSD:  'NZDUSD=X',
  EURGBP:  'EURGBP=X',
  EURJPY:  'EURJPY=X',
  GBPJPY:  'GBPJPY=X',
};

const TF_MAP = {
  M1: '1m', M5: '5m', M15: '15m', M30: '30m',
  H1: '60m', H4: '4h', D: '1d', W: '1wk', M: '1mo',
};

const RANGE_MAP = {
  M1: '1d', M5: '5d', M15: '5d', M30: '10d',
  H1: '1mo', H4: '3mo', D: '6mo', W: '2y', M: '5y',
};

/** Check if a symbol is supported by Yahoo. */
export function isYahooSymbol(apex) {
  return !!SYMBOL_MAP[apex.toUpperCase()];
}

/** Convert APEX symbol to Yahoo symbol. */
export function toYahooSymbol(apex) {
  return SYMBOL_MAP[apex.toUpperCase()] ?? null;
}

/**
 * Try fetching via direct CORS request first; fall back to a CORS
 * proxy if blocked. Keeps the app transparent to the user.
 */
async function fetchJson(url) {
  // Attempt 1 — direct
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(9000) });
    if (r.ok) return await r.json();
  } catch { /* fall through */ }

  // Attempt 2 — AllOrigins proxy (read-only passthrough)
  try {
    const proxy = `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`;
    const r = await fetch(proxy, { signal: AbortSignal.timeout(12000) });
    if (r.ok) return await r.json();
  } catch { /* fall through */ }

  // Attempt 3 — CodTab CORS proxy
  try {
    const proxy = `https://corsproxy.io/?url=${encodeURIComponent(url)}`;
    const r = await fetch(proxy, { signal: AbortSignal.timeout(12000) });
    if (r.ok) return await r.json();
  } catch { /* final fall through */ }

  throw new Error('Yahoo Finance: all fetch attempts failed (CORS / network)');
}

/** Fetch quote + candles in a single chart call. */
export async function fetchMarketData(apex, tf = 'H1', limit = 60) {
  const sym   = toYahooSymbol(apex);
  const yTF   = TF_MAP[tf] ?? '60m';
  const range = RANGE_MAP[tf] ?? '3mo';
  if (!sym) throw new Error(`${apex} not supported by Yahoo Finance`);

  const url = `${BASE}/${encodeURIComponent(sym)}?range=${range}&interval=${yTF}&includePrePost=false`;

  const d = await fetchJson(url);

  if (!d?.chart?.result?.[0]) {
    throw new Error('Yahoo Finance: empty response');
  }

  const r = d.chart.result[0];
  const quote = r.indicators?.quote?.[0] ?? {};
  const ts = r.timestamp ?? [];

  // Build candle list (skip nulls)
  const candles = [];
  for (let i = 0; i < ts.length; i++) {
    const o = quote.open?.[i],  h = quote.high?.[i];
    const l = quote.low?.[i],   c = quote.close?.[i];
    const v = quote.volume?.[i] ?? 0;
    if (o == null || h == null || l == null || c == null) continue;
    const dt = new Date(ts[i] * 1000);
    candles.push({
      time: dt.toISOString().slice(11, 16) || dt.toISOString().slice(0, 10),
      ts:   ts[i] * 1000,
      o: +o, h: +h, l: +l, c: +c, v: +v,
    });
  }

  if (candles.length === 0) throw new Error('Yahoo Finance: no candles returned');

  // Take the last `limit` candles for stats
  const slice = candles.slice(-limit);

  // Current price from meta (preferred) or last close
  const meta = r.meta;
  const currentPrice = meta?.regularMarketPrice ?? slice[slice.length - 1].c;

  // 24h range from meta (preferred)
  const high24 = meta?.regularMarketDayHigh ?? Math.max(...slice.slice(-24).map(c => c.h));
  const low24  = meta?.regularMarketDayLow  ?? Math.min(...slice.slice(-24).map(c => c.l));

  // 24h change %
  const prev = meta?.chartPreviousClose ?? meta?.previousClose ?? slice[0].o;
  const change24 = prev ? ((currentPrice - prev) / prev) * 100 : 0;

  return {
    sym:          apex,
    tf,
    provider:     'Yahoo Finance',
    providerIcon: '🟣',
    currentPrice,
    high24,
    low24,
    change24,
    volume24:     null,
    candles:      slice,
    timestamp:    Date.now(),
  };
}

/** Lightweight quote-only fetch (used by validation / health checks). */
export async function fetchQuote(apex) {
  const sym = toYahooSymbol(apex);
  if (!sym) throw new Error(`${apex} not supported by Yahoo Finance`);
  const url = `${BASE}/${encodeURIComponent(sym)}?range=1d&interval=5m`;
  const d = await fetchJson(url);
  const r = d?.chart?.result?.[0];
  if (!r) throw new Error('Yahoo Finance: no quote data');
  const meta = r.meta;
  return {
    price:  meta?.regularMarketPrice ?? 0,
    high:   meta?.regularMarketDayHigh ?? 0,
    low:    meta?.regularMarketDayLow ?? 0,
    change: meta?.regularMarketChangePercent ?? 0,
  };
}
