/**
 * APEX Binance Service
 * Public API — no API key required.
 * Supports all USDT pairs (BTC, ETH, BNB, SOL, XRP, etc.)
 */

const BASE = 'https://api.binance.com/api/v3';

const SYMBOL_MAP = {
  BTCUSD:  'BTCUSDT',  ETHUSD:  'ETHUSDT',
  BNBUSD:  'BNBUSDT',  SOLUSD:  'SOLUSDT',
  XRPUSD:  'XRPUSDT',  ADAUSD:  'ADAUSDT',
  DOTUSD:  'DOTUSDT',  AVAXUSD: 'AVAXUSDT',
  MATICUSD:'MATICUSDT',LINKUSD: 'LINKUSDT',
};

const TF_MAP = {
  M1:'1m', M5:'5m', M15:'15m', M30:'30m',
  H1:'1h', H4:'4h', D:'1d', W:'1w', M:'1M',
};

/** Convert APEX symbol to Binance symbol */
export function toBinanceSymbol(apex) {
  return SYMBOL_MAP[apex.toUpperCase()] ?? null;
}

/** Check if symbol is available on Binance */
export function isBinanceSymbol(apex) {
  return !!SYMBOL_MAP[apex.toUpperCase()];
}

/** Fetch ticker (current price + 24h stats) */
export async function fetchTicker(apex) {
  const sym = toBinanceSymbol(apex);
  if (!sym) throw new Error(`${apex} is not a Binance symbol`);

  const res = await fetch(`${BASE}/ticker/24hr?symbol=${sym}`, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`Binance ticker error: ${res.status}`);
  const d = await res.json();

  return {
    price:  parseFloat(d.lastPrice),
    open24: parseFloat(d.openPrice),
    high24: parseFloat(d.highPrice),
    low24:  parseFloat(d.lowPrice),
    volume: parseFloat(d.volume),
    change: parseFloat(d.priceChangePercent),
    timestamp: Date.now(),
  };
}

/** Fetch OHLCV candles */
export async function fetchCandles(apex, tf = 'H1', limit = 52) {
  const sym   = toBinanceSymbol(apex);
  const binTF = TF_MAP[tf] ?? '1h';
  if (!sym) throw new Error(`${apex} is not a Binance symbol`);

  const url = `${BASE}/klines?symbol=${sym}&interval=${binTF}&limit=${limit + 1}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error(`Binance candles error: ${res.status}`);
  const raw = await res.json();

  // Exclude last candle (live, incomplete)
  return raw.slice(0, -1).map(k => ({
    time:  new Date(k[0]).toISOString().slice(11, 16),
    ts:    k[0],
    o: parseFloat(k[1]),
    h: parseFloat(k[2]),
    l: parseFloat(k[3]),
    c: parseFloat(k[4]),
    v: parseFloat(k[5]),
  }));
}

/** Full market data fetch (ticker + candles) */
export async function fetchMarketData(apex, tf = 'H1') {
  const [ticker, candles] = await Promise.all([
    fetchTicker(apex),
    fetchCandles(apex, tf, 52),
  ]);

  return {
    sym:          apex,
    tf,
    provider:     'Binance',
    providerIcon: '🔷',
    currentPrice: ticker.price,
    high24:       ticker.high24,
    low24:        ticker.low24,
    volume24:     ticker.volume,
    change24:     ticker.change,
    candles,
    timestamp:    Date.now(),
  };
}
