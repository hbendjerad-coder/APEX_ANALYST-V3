import { C, FONT, scoreColor, biasColor, riskColor } from '../../styles/theme.js';
import { useI18n } from '../../i18n/index.jsx';
import Badge from '../ui/Badge.jsx';
import InstitutionalReport from './InstitutionalReport.jsx';

export default function ResultPanel({ result: R, warnings = [], sym }) {
  const { t } = useI18n();

  if (!R || R.status === 'ERROR') return null;

  return (
    <div className="fadeUp">
      {/* Warnings */}
      {warnings.length > 0 && (
        <div style={{ background: `${C.amber}08`, border: `1px solid ${C.amber}25`, borderRadius: 9, padding: '11px 13px', marginBottom: 12 }}>
          <div style={{ fontSize: 9, color: C.amber, fontFamily: FONT.sans, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 7 }}>⚠ Reality Check</div>
          {warnings.map((w, i) => <div key={i} style={{ fontSize: 11, color: C.text, fontFamily: FONT.sans, lineHeight: 1.6, marginBottom: 3 }}>{w}</div>)}
        </div>
      )}

      {/* Trade Summary — overview with badges + confidence gauge */}
      <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 13, padding: 14, marginBottom: 12 }}>
        <div style={{
          fontSize: 8, color: C.cyan, fontFamily: FONT.sans, fontWeight: 700,
          textTransform: 'uppercase', letterSpacing: 2, marginBottom: 10,
          display: 'flex', alignItems: 'center', gap: 6,
        }}>
          <span>⚡</span>
          <span>{t('sec_trade_summary')}</span>
        </div>
        <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 12 }}>
          <Badge label={t('res_symbol')}   val={sym}    color={C.cyan} />
          <Badge label={t('res_bias')}     val={R.dir}  color={biasColor(R.dir)} />
          <Badge label={t('res_strength')} val={R.str}  color={biasColor(R.dir)} />
          <Badge label={t('res_risk')}     val={R.risk} color={riskColor(R.risk)} />
        </div>
        <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
          <div style={{
            width: 56, height: 56, borderRadius: '50%',
            background: `conic-gradient(${scoreColor(R.score)} ${(R.score ?? 0) * 3.6}deg, ${C.border} 0deg)`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
          }}>
            <div style={{
              width: 46, height: 46, borderRadius: '50%', background: C.panel,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexDirection: 'column',
            }}>
              <div style={{ fontSize: 16, fontWeight: 800, color: scoreColor(R.score), fontFamily: FONT.mono, lineHeight: 1 }}>
                {R.score ?? 0}
              </div>
              <div style={{ fontSize: 6, color: C.muted, fontFamily: FONT.sans, letterSpacing: 0.5 }}>/100</div>
            </div>
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ marginBottom: 5 }}>
              <div style={{ fontSize: 14, fontWeight: 800, color: scoreColor(R.score), lineHeight: 1.1 }}>
                {R.cls}
              </div>
              <div style={{ fontSize: 9, color: C.muted, fontFamily: FONT.mono, marginTop: 3, letterSpacing: 1 }}>
                {t('res_confidence')} {R.score}/100 · {(R.tfs || []).join(' + ')}
              </div>
            </div>
            <p style={{ fontSize: 11, color: C.text, fontFamily: FONT.sans, lineHeight: 1.6, margin: 0 }}>{R.bias_summary}</p>
          </div>
        </div>
      </div>

      {/* No Trade */}
      {R.status === 'NO_TRADE' && (
        <div style={{ background: `${C.red}07`, border: `2px solid ${C.red}22`, borderRadius: 13, padding: 26, textAlign: 'center', marginBottom: 12 }}>
          <div style={{ fontSize: 38, marginBottom: 10 }}>⛔</div>
          <div style={{ fontSize: 17, fontWeight: 900, color: C.red, letterSpacing: 3.5, marginBottom: 10 }}>
            {t('res_no_trade')}
          </div>
          <p style={{ fontSize: 13, color: C.text, fontFamily: FONT.sans, lineHeight: 1.7, maxWidth: 420, margin: '0 auto' }}>
            {R.notrade_key ? t(R.notrade_key) : R.notrade}
          </p>
          <div style={{ marginTop: 12, fontSize: 11, color: C.muted, fontFamily: FONT.sans }}>
            {t('res_price_analyzed')} <strong style={{ color: C.cyan, fontFamily: FONT.mono }}>{R.price}</strong>
          </div>
        </div>
      )}

      {/* Trade Plan — Institutional Report */}
      {R.status === 'TRADE' && (
        <InstitutionalReport R={R} sym={sym} />
      )}

      {/* Footer */}
      <div style={{ textAlign: 'center', padding: '14px 0 6px', fontSize: 10, color: C.muted, fontFamily: FONT.sans, lineHeight: 1.8 }}>
        {t('footer_note')}<br />
        {R.providerIcon && `${t('footer_data')} ${R.providerIcon} ${R.provider}`}
      </div>
    </div>
  );
}
