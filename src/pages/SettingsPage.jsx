import { useState } from 'react';
import { C, FONT } from '../styles/theme.js';
import { useI18n } from '../i18n/index.jsx';
import { LANGS } from '../i18n/translations.js';
import { validateApiKey } from '../services/twelveData.js';
import { useSettings } from '../hooks/useSettings.js';
import { SYMBOLS } from '../services/symbols.js';
import { ANALYSIS_TYPES } from '../services/analysisTypes.js';

function Row({ label, sub, children }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0', borderBottom: `1px solid ${C.border}50` }}>
      <div>
        <div style={{ fontSize: 13, color: C.text, fontFamily: FONT.sans, fontWeight: 600 }}>{label}</div>
        {sub && <div style={{ fontSize: 10, color: C.muted, fontFamily: FONT.sans, marginTop: 2 }}>{sub}</div>}
      </div>
      {children}
    </div>
  );
}

export default function SettingsPage({ onBack }) {
  const { t, lang, setLang } = useI18n();
  const { values, update } = useSettings();
  const [keyInput,    setKeyInput]    = useState(values.twelveDataKey || '');
  const [keyStatus,   setKeyStatus]   = useState(values.twelveDataKey ? 'saved' : 'none');
  const [keyChecking, setKeyChecking] = useState(false);
  const [offsetInput, setOffsetInput] = useState(String(values.brokerOffset ?? 0));

  const handleSaveKey = async () => {
    const k = keyInput.trim();
    if (!k) return;
    setKeyChecking(true);
    const r = await validateApiKey(k);
    if (r.valid) {
      update('twelveDataKey', k);
      setKeyStatus('saved');
    } else {
      setKeyStatus('error:' + (r.reason ?? 'Invalid'));
    }
    setKeyChecking(false);
  };

  const handleOffset = () => {
    const v = parseFloat(offsetInput) || 0;
    update('brokerOffset', v);
  };

  return (
    <div style={{ maxWidth: 660, margin: '0 auto', padding: '14px 12px 32px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
        <button onClick={onBack} style={{
          background: C.card, border: `1px solid ${C.border}`, borderRadius: 8,
          padding: '7px 12px', color: C.text, fontSize: 12, cursor: 'pointer',
          fontFamily: FONT.sans,
        }}>
          {t('set_back')}
        </button>
        <div style={{ fontSize: 16, fontWeight: 800, color: C.text, letterSpacing: 1 }}>
          {t('set_title')}
        </div>
      </div>

      {/* Language */}
      <Section title={t('set_section_lang')}>
        <Row label={t('set_section_lang')} sub={t('set_lang_sub')}>
          <div style={{ display: 'flex', gap: 6 }}>
            {Object.entries(LANGS).map(([code, info]) => (
              <button key={code} onClick={() => setLang(code)}
                style={{
                  padding: '7px 14px', borderRadius: 7,
                  border: `1px solid ${lang === code ? C.cyan + '60' : C.border}`,
                  background: lang === code ? `${C.cyan}15` : 'transparent',
                  color: lang === code ? C.cyan : C.muted,
                  fontSize: 11, fontFamily: FONT.sans, fontWeight: 700,
                  letterSpacing: 1, cursor: 'pointer', transition: 'all .15s',
                  boxShadow: lang === code ? `0 0 10px ${C.cyan}20` : 'none',
                }}>
                {info.flag} · {info.label}
              </button>
            ))}
          </div>
        </Row>
      </Section>

      {/* Data Sources */}
      <Section title={t('set_section_data')}>
        <div style={{ marginBottom: 8 }}>
          <label style={lbl}>{t('set_twelve_key')}</label>
          <div style={{ display: 'flex', gap: 8, marginTop: 5 }}>
            <input value={keyInput} onChange={e => { setKeyInput(e.target.value.trim()); setKeyStatus('none'); }}
              placeholder={t('api_paste_ph')}
              style={{ flex: 1, background: C.card, border: `1px solid ${keyStatus === 'saved' ? C.green + '50' : keyStatus.startsWith('error') ? C.red + '50' : C.border}`, borderRadius: 7, padding: '8px 11px', color: C.text, fontSize: 11, fontFamily: FONT.mono }} />
            <button onClick={handleSaveKey} disabled={!keyInput.trim() || keyChecking}
              style={{ background: keyInput.trim() ? `${C.cyan}20` : C.border, border: `1px solid ${keyInput.trim() ? C.cyan + '40' : C.border}`, borderRadius: 7, padding: '8px 14px', color: keyInput.trim() ? C.cyan : C.muted, fontSize: 10, fontFamily: FONT.sans, fontWeight: 700, cursor: keyInput.trim() ? 'pointer' : 'not-allowed' }}>
              {keyChecking ? '…' : t('api_save')}
            </button>
          </div>
          {keyStatus === 'saved' && <div style={{ fontSize: 10, color: C.green, marginTop: 5 }}>{t('api_saved')}</div>}
          {keyStatus.startsWith('error') && <div style={{ fontSize: 10, color: C.red, marginTop: 5 }}>⚠ {keyStatus.replace('error:', '')}</div>}
          <div style={{ fontSize: 10, color: C.muted, marginTop: 5 }}>twelvedata.com · Forex, Gold, Indices</div>
        </div>
      </Section>

      {/* Broker Offset */}
      <Section title={t('set_section_broker')}>
        <div style={{ marginBottom: 8 }}>
          <label style={lbl}>{t('set_offset_label')}</label>
          <div style={{ display: 'flex', gap: 8, marginTop: 5 }}>
            <input value={offsetInput} onChange={e => setOffsetInput(e.target.value)} type="number" step="any"
              placeholder={t('set_offset_ph')}
              style={{ flex: 1, background: C.card, border: `1px solid ${C.border}`, borderRadius: 7, padding: '8px 11px', color: C.text, fontSize: 12, fontFamily: FONT.mono }} />
            <button onClick={handleOffset}
              style={{ background: `${C.cyan}20`, border: `1px solid ${C.cyan}40`, borderRadius: 7, padding: '8px 14px', color: C.cyan, fontSize: 10, fontFamily: FONT.sans, fontWeight: 700, cursor: 'pointer' }}>
              {t('set_offset_apply')}
            </button>
          </div>
          <div style={{ fontSize: 10, color: C.muted, marginTop: 5 }}>
            {t('set_offset_curr')} <strong style={{ color: C.text, fontFamily: FONT.mono }}>{values.brokerOffset ?? 0}</strong>
            <br />{t('set_offset_hint')}
          </div>
        </div>
      </Section>

      {/* Analysis */}
      <Section title={t('set_section_analysis')}>
        <Row label={t('set_default_sym')} sub={t('set_default_sym_sub')}>
          <select value={values.defaultSymbol} onChange={e => update('defaultSymbol', e.target.value)}
            style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 6, padding: '6px 10px', color: C.text, fontSize: 11, fontFamily: FONT.mono }}>
            {SYMBOLS.map(s => <option key={s.sym} value={s.sym}>{s.sym}</option>)}
          </select>
        </Row>
        <Row label={t('set_default_at')}>
          <select value={values.defaultAnalysisType} onChange={e => update('defaultAnalysisType', e.target.value)}
            style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 6, padding: '6px 10px', color: C.text, fontSize: 11, fontFamily: FONT.sans }}>
            {ANALYSIS_TYPES.map(at => <option key={at} value={at}>{at}</option>)}
          </select>
        </Row>
        <Row label={t('set_default_mode')}>
          <select value={values.defaultMode} onChange={e => update('defaultMode', e.target.value)}
            style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 6, padding: '6px 10px', color: C.text, fontSize: 11, fontFamily: FONT.sans }}>
            {['Conservative','Balanced','Aggressive'].map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </Row>
      </Section>

      {/* Auto-Refresh (now also drives the Trade Manager) */}
      <Section title={t('set_section_refresh')}>
        <Row label={t('set_auto_refresh')} sub={t('set_auto_refresh_sub')}>
          <Toggle value={values.autoRefresh} onChange={v => update('autoRefresh', v)} />
        </Row>
        <Row label={t('set_refresh_interval')} sub={t('set_refresh_sub')}>
          <select value={values.refreshInterval} onChange={e => update('refreshInterval', parseInt(e.target.value))}
            style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 6, padding: '6px 10px', color: C.text, fontSize: 11, fontFamily: FONT.mono }}>
            {[30, 60, 120, 180, 300].map(v => <option key={v} value={v}>{v}s</option>)}
          </select>
        </Row>
      </Section>

      {/* App Info */}
      <div style={{ textAlign: 'center', padding: '20px 0 8px', fontSize: 10, color: C.muted, fontFamily: FONT.sans, lineHeight: 1.8 }}>
        {t('set_app_info')}<br />
        {t('set_app_sub')}
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 12, padding: 14, marginBottom: 12 }}>
      <div style={{ fontSize: 9, color: C.cyan, fontFamily: FONT.sans, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 2, marginBottom: 10 }}>
        {title}
      </div>
      {children}
    </div>
  );
}

function Toggle({ value, onChange }) {
  return (
    <div onClick={() => onChange(!value)}
      style={{ width: 44, height: 24, borderRadius: 12, background: value ? C.cyan : C.border, position: 'relative', cursor: 'pointer', transition: 'background .2s', flexShrink: 0 }}>
      <div style={{ width: 18, height: 18, borderRadius: '50%', background: '#fff', position: 'absolute', top: 3, left: value ? 23 : 3, transition: 'left .2s', boxShadow: '0 1px 4px rgba(0,0,0,.4)' }} />
    </div>
  );
}

const lbl = { fontSize: 9, color: C.muted, fontFamily: FONT.sans, textTransform: 'uppercase', letterSpacing: 1.5, display: 'block' };
