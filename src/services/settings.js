/**
 * APEX Settings Service
 * Manages all user-configurable settings.
 */
import storage from './storage.js';

const DEFAULTS = {
  twelveDataKey:    '',
  brokerOffset:     0,
  decimalOverride:  null,
  defaultSymbol:    'XAUUSD',
  defaultAnalysisType: 'Intraday',  // Scalping | Intraday | Swing | Auto
  defaultMode:      'Balanced',     // Conservative | Balanced | Aggressive
  language:         'en',           // en | ar
  theme:            'dark',
  autoRefresh:      true,
  refreshInterval:  60,             // seconds — trade manager check interval
};

const settings = {
  getAll() {
    return { ...DEFAULTS, ...storage.get('settings', {}) };
  },

  get(key) {
    return this.getAll()[key] ?? DEFAULTS[key];
  },

  set(key, value) {
    const current = this.getAll();
    storage.set('settings', { ...current, [key]: value });
  },

  setMany(obj) {
    const current = this.getAll();
    storage.set('settings', { ...current, ...obj });
  },

  reset() {
    storage.remove('settings');
  },
};

export default settings;
