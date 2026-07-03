/**
 * APEX i18n — React context + hook.
 *
 * Wraps the app in a LanguageProvider that:
 *   - reads the persisted language from settings
 *   - exposes `t(key, vars)` for components
 *   - exposes `lang`, `setLang`, `dir` for layout decisions
 *   - sets <html dir="rtl"|"ltr"> + document.language for proper RTL rendering
 */
import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { tr, LANGS } from './translations.js';
import settings from '../services/settings.js';

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => settings.get('language') || 'en');

  const setLang = useCallback((next) => {
    if (!LANGS[next]) return;
    setLangState(next);
    settings.set('language', next);
  }, []);

  // Sync <html> dir/lang so RTL just works everywhere
  useEffect(() => {
    const dir = LANGS[lang]?.dir || 'ltr';
    document.documentElement.setAttribute('dir', dir);
    document.documentElement.setAttribute('lang', lang);
    document.body.classList.toggle('rtl', dir === 'rtl');
  }, [lang]);

  const t = useCallback(
    (key, vars = {}) => tr(key, lang, vars),
    [lang],
  );

  const dir = LANGS[lang]?.dir || 'ltr';

  return (
    <LanguageContext.Provider value={{ lang, setLang, dir, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    // Safe fallback if used outside provider (e.g., during HMR)
    return {
      lang: 'en',
      setLang: () => {},
      dir: 'ltr',
      t: (k) => k,
    };
  }
  return ctx;
}
