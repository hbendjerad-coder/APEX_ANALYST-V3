/**
 * APEX Symbol Registry
 *
 * Single source of truth for all supported symbols across providers.
 * Used by the UI (chip list, settings dropdown) and the data layer
 * (provider routing).
 */

export const SYMBOLS = [
  // Forex & metals
  { sym: 'XAUUSD', label: 'Gold',     kind: 'metal'   },
  { sym: 'XAGUSD', label: 'Silver',   kind: 'metal'   },
  { sym: 'EURUSD', label: 'Euro',     kind: 'forex'   },
  { sym: 'GBPUSD', label: 'Cable',    kind: 'forex'   },
  { sym: 'USDJPY', label: 'Yen',      kind: 'forex'   },
  { sym: 'AUDUSD', label: 'Aussie',   kind: 'forex'   },
  { sym: 'USDCAD', label: 'Loonie',   kind: 'forex'   },
  { sym: 'USDCHF', label: 'Swissy',   kind: 'forex'   },
  // Indices
  { sym: 'NAS100', label: 'NASDAQ 100', kind: 'index' },
  { sym: 'US30',   label: 'Dow Jones',  kind: 'index' },
  { sym: 'SPX500', label: 'S&P 500',    kind: 'index' },
  { sym: 'GER40',  label: 'DAX',        kind: 'index' },
  { sym: 'UK100',  label: 'FTSE 100',   kind: 'index' },
  // Crypto
  { sym: 'BTCUSD', label: 'Bitcoin',  kind: 'crypto' },
  { sym: 'ETHUSD', label: 'Ethereum', kind: 'crypto' },
  { sym: 'SOLUSD', label: 'Solana',   kind: 'crypto' },
  { sym: 'BNBUSD', label: 'BNB',      kind: 'crypto' },
];

/** Quick symbol lookup. */
export function getSymbolInfo(sym) {
  return SYMBOLS.find(s => s.sym === sym?.toUpperCase());
}

/** Common chip list shown in the UI. */
export const QUICK_PICKS = ['XAUUSD', 'NAS100', 'US30', 'BTCUSD', 'EURUSD', 'GBPUSD', 'SPX500', 'ETHUSD'];

/** Default decimals for each kind. */
export function getDecimals(sym) {
  const s = (sym ?? '').toUpperCase();
  const info = getSymbolInfo(s);
  if (info?.kind === 'crypto' || ['BTCUSD','ETHUSD','NAS100','US30','SPX500','XAUUSD','XAGUSD','GER40','UK100'].includes(s)) return 2;
  if (s.includes('JPY')) return 3;
  return 5;
}
