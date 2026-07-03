import { C, FONT } from '../styles/theme.js';
import { useI18n } from '../i18n/index.jsx';
import { QUICK_PICKS } from '../services/symbols.js';
import { ANALYSIS_TYPES } from '../services/analysisTypes.js';

const MODES = [
  { key: 'Conservative', color: C.green,  tKey: 'mode_conservative', tSub: 'mode_conservative_sub' },
  { key: 'Balanced',     color: C.cyan,   tKey: 'mode_balanced',     tSub: 'mode_balanced_sub' },
  { key: 'Aggressive',   color: C.amber,  tKey: 'mode_aggressive',   tSub: 'mode_aggressive_sub' },
];

const AT_META = {
  Scalping: { color: '#A78BFA', tKey: 'at_scalping', tSub: 'at_scalping_sub' },
  Intraday: { color: C.cyan,    tKey: 'at_intraday', tSub: 'at_intraday_sub' },
  Swing:    { color: C.green,   tKey: 'at_swing',    tSub: 'at_swing_sub' },
  Auto:     { color: C.amber,   tKey: 'at_auto',     tSub: 'at_auto_sub' },
};

export default function ControlPanel({
  sym, setSym,
  analysisType, setAnalysisType,
  mode, setMode,
  smt, setSMT, ctx, setCtx,
  manualPrice, setManualPrice,
  showPriceInput,
  loading, onAnalyze,
}) {
  const { t } = useI18n();
  const canAnalyze = sym.trim() && (!showPriceInput || manualPrice.trim());

  return (
    <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 13, padding: 14, marginBottom: 13 }}>

      {/* Symbol */}
      <div style={{ marginBottom: 12 }}>
        <label style={labelStyle}>{t('ctrl_market')}</label>
        <input
          value={sym}
          onChange={e => setSym(e.target.value.toUpperCase().slice(0, 12))}
          placeholder={t('ctrl_market_ph')}
          style={inputStyle(!!sym, 16, true)}
        />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 8 }}>
          {QUICK_PICKS.map(s => (
            <span key={s} onClick={() => setSym(s)} style={chipStyle(sym === s)}>
              {s}
            </span>
          ))}
        </div>
      </div>

      {/* Manual Price Input (shown when auto-fetch not available) */}
      {showPriceInput && (
        <div style={{ marginBottom: 12 }}>
          <label style={labelStyle}>
            {t('ctrl_manual_price')} <span style={{ color: C.red }}>*</span>
            <span style={{ opacity: 0.6 }}> (broker)</span>
          </label>
          <input
            value={manualPrice}
            onChange={e => setManualPrice(e.target.value)}
            placeholder={t('ctrl_manual_ph')}
            type="number" step="any"
            style={inputStyle(!!manualPrice, 16, true, manualPrice ? C.cyan : undefined)}
          />
          <div style={{ fontSize: 9, color: C.muted, fontFamily: FONT.sans, marginTop: 5 }}>
            {t('ctrl_manual_hint')}
          </div>
        </div>
      )}

      {/* Analysis Type — REPLACES the old Timeframe selector */}
      <div style={{ marginBottom: 12 }}>
        <label style={labelStyle}>{t('ctrl_analysis_type')}</label>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 5 }}>
          {ANALYSIS_TYPES.map(at => {
            const meta = AT_META[at];
            const active = analysisType === at;
            return (
              <button
                key={at}
                onClick={() => setAnalysisType(at)}
                style={{
                  padding: '9px 4px',
                  borderRadius: 8,
                  border: `1px solid ${active ? meta.color + '55' : C.border}`,
                  background: active ? `${meta.color}10` : 'transparent',
                  color: active ? meta.color : C.muted,
                  fontSize: 10,
                  fontFamily: FONT.sans,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: 1,
                  cursor: 'pointer',
                  transition: 'all .15s',
                  boxShadow: active ? `0 0 12px ${meta.color}25` : 'none',
                }}
              >
                <div>{t(meta.tKey)}</div>
                <div style={{ fontSize: 7, fontWeight: 400, marginTop: 3, opacity: 0.75, fontFamily: FONT.mono, letterSpacing: 0.5 }}>
                  {t(meta.tSub)}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Risk Mode */}
      <div style={{ marginBottom: 12 }}>
        <label style={labelStyle}>{t('ctrl_mode')}</label>
        <div style={{ display: 'flex', gap: 6 }}>
          {MODES.map(m => (
            <button key={m.key} onClick={() => setMode(m.key)}
              style={{
                flex: 1, padding: '8px 4px', borderRadius: 8,
                border: `1px solid ${mode === m.key ? m.color + '55' : C.border}`,
                background: mode === m.key ? `${m.color}10` : 'transparent',
                color: mode === m.key ? m.color : C.muted,
                fontSize: 10, fontFamily: FONT.sans, fontWeight: 700,
                textTransform: 'uppercase', letterSpacing: 1.2,
                cursor: 'pointer', transition: 'all .15s',
              }}>
              <div>{t(m.tKey)}</div>
              <div style={{ fontSize: 7, fontWeight: 400, marginTop: 2, opacity: 0.65 }}>
                {t(m.tSub)}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* SMT + Context */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 13 }}>
        <div>
          <label style={labelStyle}>{t('ctrl_smt')} <span style={{ opacity: 0.5 }}>(opt.)</span></label>
          <input value={smt} onChange={e => setSMT(e.target.value.toUpperCase())} placeholder={t('ctrl_smt_ph')} style={inputStyle(false, 11)} />
        </div>
        <div>
          <label style={labelStyle}>{t('ctrl_context')} <span style={{ opacity: 0.5 }}>(opt.)</span></label>
          <input value={ctx} onChange={e => setCtx(e.target.value)} placeholder={t('ctrl_context_ph')} style={inputStyle(false, 11)} />
        </div>
      </div>

      {/* Analyze Button */}
      <button
        onClick={onAnalyze}
        disabled={loading || !canAnalyze}
        style={{
          width: '100%', padding: '13px 0', borderRadius: 10, border: 'none',
          background: loading || !canAnalyze ? C.border : `linear-gradient(135deg,${C.cyan},#004ECC)`,
          color: loading || !canAnalyze ? C.muted : '#fff',
          fontSize: 11, fontFamily: FONT.sans, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 4,
          cursor: loading || !canAnalyze ? 'not-allowed' : 'pointer',
          boxShadow: !loading && canAnalyze ? `0 2px 20px ${C.cyan}28` : 'none',
          transition: 'all .18s',
        }}
      >
        {loading ? <span className="blink">{t('ctrl_analyzing')}</span> : t('ctrl_analyze')}
      </button>
    </div>
  );
}

/* ─── Style helpers ─── */
const labelStyle = {
  fontSize: 8, color: C.muted, fontFamily: FONT.sans,
  textTransform: 'uppercase', letterSpacing: 2, display: 'block', marginBottom: 5,
};

function inputStyle(active, fontSize = 11, isMono = false, colorOverride) {
  return {
    width: '100%', background: C.card,
    border: `${active ? '2px' : '1px'} solid ${active ? C.cyan + '50' : C.border}`,
    borderRadius: 8, padding: '9px 12px',
    color: colorOverride ?? C.text,
    fontSize, fontFamily: isMono ? FONT.mono : FONT.sans,
    fontWeight: active ? 700 : 400,
    letterSpacing: isMono ? 1 : 0,
    transition: 'border-color .15s',
    outline: 'none',
  };
}

function chipStyle(active) {
  return {
    fontSize: 9, color: active ? C.cyan : C.muted,
    background: active ? `${C.cyan}12` : C.card,
    border: `1px solid ${active ? C.cyan + '60' : C.border}`,
    borderRadius: 5, padding: '3px 8px',
    fontFamily: FONT.mono, fontWeight: active ? 700 : 400,
    cursor: 'pointer', transition: 'all .12s',
    userSelect: 'none',
  };
}
