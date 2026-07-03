import { useState } from 'react';
import { C, FONT } from '../styles/theme.js';
import { useI18n } from '../i18n/index.jsx';
import { validateApiKey } from '../services/twelveData.js';
import settings from '../services/settings.js';

export default function ApiSetup({ sym, onSaved }) {
  const { t } = useI18n();
  const [key,      setKey]      = useState('');
  const [checking, setChecking] = useState(false);
  const [error,    setError]    = useState(null);

  const handleSave = async () => {
    const k = key.trim();
    if (!k) return;
    setChecking(true);
    setError(null);
    const result = await validateApiKey(k);
    if (result.valid) {
      settings.set('twelveDataKey', k);
      onSaved?.();
    } else {
      setError(result.reason ?? 'Invalid API key');
    }
    setChecking(false);
  };

  return (
    <div style={{ background: `${C.amber}08`, border: `1px solid ${C.amber}25`, borderRadius: 12, padding: 18, marginBottom: 13 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 12 }}>
        <span style={{ fontSize: 18 }}>🔑</span>
        <span style={{ fontSize: 11, color: C.amber, fontFamily: FONT.sans, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 2 }}>
          {t('api_required')}
        </span>
      </div>

      <p style={{ fontSize: 12, color: C.text, fontFamily: FONT.sans, lineHeight: 1.7, marginBottom: 12 }}>
        {t('api_explainer_1')} <strong style={{ color: C.cyan }}>{sym}</strong> {t('api_explainer_2')}{' '}
        <strong style={{ color: C.amber }}>{t('api_explainer_3')}</strong> {t('api_explainer_4')}
      </p>

      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 7, padding: '10px 12px', marginBottom: 14, fontSize: 11, color: C.muted, fontFamily: FONT.sans, lineHeight: 1.8 }}>
        <strong style={{ color: C.cyan }}>{t('api_get_free')}</strong><br />
        {t('api_step_1')} <strong style={{ color: C.amber }}>twelvedata.com</strong><br />
        {t('api_step_2')}<br />
        <span style={{ fontSize: 10, opacity: 0.8 }}>{t('api_tier_note')}</span>
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <input
          value={key}
          onChange={e => { setKey(e.target.value.trim()); setError(null); }}
          placeholder={t('api_paste_ph')}
          style={{
            flex: 1, background: C.card, border: `1px solid ${error ? C.red + '60' : C.border}`,
            borderRadius: 7, padding: '9px 11px', color: C.text,
            fontSize: 11, fontFamily: FONT.mono,
          }}
        />
        <button
          onClick={handleSave}
          disabled={!key.trim() || checking}
          style={{
            background: key.trim() && !checking ? `linear-gradient(135deg,${C.amber},#CC6600)` : C.border,
            border: 'none', borderRadius: 7, padding: '9px 16px',
            color: key.trim() && !checking ? '#000' : C.muted,
            fontSize: 10, fontFamily: FONT.sans, fontWeight: 800,
            textTransform: 'uppercase', letterSpacing: 1.5,
            cursor: key.trim() && !checking ? 'pointer' : 'not-allowed',
          }}
        >
          {checking ? '…' : t('api_save')}
        </button>
      </div>

      {error && (
        <div style={{ fontSize: 11, color: C.red, fontFamily: FONT.sans, marginTop: 8 }}>⚠ {error}</div>
      )}

      <div style={{ marginTop: 10, fontSize: 10, color: C.muted, fontFamily: FONT.sans }}>
        {t('api_privacy')}
      </div>
    </div>
  );
}
