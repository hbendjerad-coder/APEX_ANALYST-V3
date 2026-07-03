import { useState, useEffect } from 'react';
import { C, FONT } from './styles/theme.js';
import { LanguageProvider, useI18n } from './i18n/index.jsx';
import { LANGS } from './i18n/translations.js';
import HomePage    from './pages/HomePage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import telegram    from './services/telegram.js';
import './styles/global.css';

function AppInner() {
  const { lang, setLang, t } = useI18n();
  const [page, setPage] = useState('home');

  useEffect(() => {
    telegram.init();
    if (telegram.isAvailable) {
      telegram.showBackButton(() => {
        if (page !== 'home') setPage('home');
        else telegram.close();
      });
    }
  }, [page]);

  return (
    <div style={{
      minHeight: '100dvh',
      background: C.bg,
      color: C.text,
      paddingTop: telegram.getSafeArea().top,
      paddingBottom: telegram.getSafeArea().bottom,
    }}>
      {/* Sticky Top Bar */}
      <div style={{
        background: C.panel,
        borderBottom: `1px solid ${C.border}`,
        padding: '9px 14px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        position: 'sticky',
        top: 0,
        zIndex: 99,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <div style={{
            width: 30, height: 30, borderRadius: 7,
            background: 'linear-gradient(135deg,#00D4FF,#0044CC)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 15, color: '#fff', fontWeight: 900,
          }}>▲</div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 900, letterSpacing: 4, color: '#C8DCFF', lineHeight: 1 }}>APEX</div>
            <div style={{ fontSize: 7, color: '#3E5A78', letterSpacing: 2.5, marginTop: 1 }}>{t('brand_tagline')}</div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {/* Quick language switcher (EN | AR) */}
          <div style={{
            display: 'flex', gap: 2, background: C.card,
            border: `1px solid ${C.border}`, borderRadius: 6, padding: 2,
          }}>
            {Object.entries(LANGS).map(([code, info]) => (
              <button key={code} onClick={() => setLang(code)}
                style={{
                  padding: '3px 8px', borderRadius: 4, border: 'none',
                  background: lang === code ? C.cyan : 'transparent',
                  color: lang === code ? '#000' : C.muted,
                  fontSize: 9, fontFamily: FONT.sans, fontWeight: 800,
                  cursor: 'pointer', transition: 'all .15s',
                  letterSpacing: 0.5,
                }}>
                {info.flag}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <div style={{
              width: 5, height: 5, borderRadius: '50%', background: '#00E49A',
              boxShadow: '0 0 5px #00E49A', animation: 'pulse 2.5s infinite',
            }} />
            <span style={{ fontSize: 9, color: '#3E5A78', fontFamily: "'JetBrains Mono', monospace", letterSpacing: 1.5 }}>
              {t('brand_engine_chip')}
            </span>
          </div>
        </div>
      </div>

      {/* Page Router */}
      {page === 'home'     && <HomePage     onSettings={() => setPage('settings')} />}
      {page === 'settings' && <SettingsPage onBack={() => setPage('home')} />}
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AppInner />
    </LanguageProvider>
  );
}
