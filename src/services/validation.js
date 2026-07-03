/**
 * APEX Validation Layer
 * Validates market data before every analysis.
 */

const MAX_AGE_MS = 180_000; // 3 minutes

/**
 * Validate a MarketData object.
 * Returns { valid: bool, errors: string[] }
 */
export function validateMarketData(md) {
  const errors = [];

  if (!md)                              { errors.push('No market data received'); return { valid: false, errors }; }
  if (!md.currentPrice || md.currentPrice <= 0) errors.push('Invalid price — must be a positive number');
  if (!md.sym)                          errors.push('Symbol is missing');
  if (!md.tf)                           errors.push('Timeframe is missing');
  if (md.timestamp && Date.now() - md.timestamp > MAX_AGE_MS) errors.push('Market data is stale (>3 min old) — please refresh');
  if (!md.isManual && md.candles && md.candles.length < 20)   errors.push(`Insufficient candle data (${md.candles.length}/20 required)`);

  return { valid: errors.length === 0, errors };
}

/**
 * Validate a symbol string.
 */
export function validateSymbol(sym) {
  if (!sym || typeof sym !== 'string') return { valid: false, reason: 'Symbol is required' };
  const s = sym.trim().toUpperCase();
  if (s.length < 3 || s.length > 12)  return { valid: false, reason: 'Symbol must be 3-12 characters' };
  if (!/^[A-Z0-9]+$/.test(s))         return { valid: false, reason: 'Symbol contains invalid characters' };
  return { valid: true };
}

/**
 * Validate a manual price entry.
 */
export function validateManualPrice(price) {
  const n = parseFloat(price);
  if (isNaN(n))  return { valid: false, reason: 'Price must be a number' };
  if (n <= 0)    return { valid: false, reason: 'Price must be greater than 0' };
  if (n > 1e7)   return { valid: false, reason: 'Price seems unrealistically high' };
  return { valid: true };
}

/**
 * Validate a Twelve Data API key format.
 */
export function validateApiKeyFormat(key) {
  if (!key || typeof key !== 'string') return { valid: false, reason: 'API key is required' };
  const k = key.trim();
  if (k.length < 20)                   return { valid: false, reason: 'API key too short' };
  return { valid: true };
}
