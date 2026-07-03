import { useState, useEffect } from 'react';
import { C, FONT } from '../styles/theme.js';
import { useI18n } from '../i18n/index.jsx';

function fmtP(p) {
  const n = parseFloat(p);
  if (!n && n !== 0) return '—';
  if (n >= 10000) return n.toFixed(0);
  if (n >= 1000)  return n.toFixed(2);
  if (n >= 10)    return n.toFixed(3);
  if (n >= 1)     return n.toFixed(4);
  return n.toFixed(5);
}

export default function DataBar({ md, loading, silentLoading, onRefresh }) {
  const { t } = useI18n();
  const [age, setAge] = useState(0);

  useEffect(() => {
    if (!md) return;
    setAge(0);
    const t = setInterval(() => setAge(a => a + 5), 5_000);
    return () => clearInterval(t);
  }, [md]);

  if (!md && !loading) return null;

  const change      = md?.change24;
  const changeColor = change > 0 ? C.green : change < 0 ? C.red : C.muted;

  return (
    <div style={{
      background: `${C.green}08`, border: `1px solid ${C.green}25`,
      borderRadius: 10, padding: '10px 14px', marginBottom: 12,
      opacity: silentLoading ? 0.7 : 1,
      transition: 'opacity .2s',
    }}>
      {loading ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 6, height: 6, borderRadius: '50%', background: C.amber, animation: 'pulse 1s infinite' }} />
          <span style={{ fontSize: 10, color: C.amber, fontFamily: FONT.mono, letterSpacing: 1, animation: 'blink 1.2s infinite' }}>
            {t('data_fetching')}
          </span>
        </div>
      ) : md && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <div style={{
              width: 6, height: 6, borderRadius: '50%', background: C.green,
              boxShadow: `0 0 6px ${C.green}`, animation: 'pulse 2s infinite',
            }} />
            <span style={{ fontSize: 10, color: C.green, fontFamily: FONT.mono, fontWeight: 700, letterSpacing: 1 }}>
              {t('data_live')}
            </span>
            <span style={{ fontSize: 9, color: C.muted, fontFamily: FONT.sans }}>
              {age < 10 ? t('data_just_now') : `~${age}s ${t('data_ago')}`}
            </span>
          </div>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: 14, color: C.cyan, fontFamily: FONT.mono, fontWeight: 800 }}>
              {fmtP(md.currentPrice)}
            </span>
            {md.high24 && (
              <span style={{ fontSize: 9, color: C.muted, fontFamily: FONT.sans }}>
                H:{fmtP(md.high24)} L:{fmtP(md.low24)}
              </span>
            )}
            {change !== undefined && change !== null && (
              <span style={{ fontSize: 10, color: changeColor, fontFamily: FONT.mono, fontWeight: 700 }}>
                {change > 0 ? '+' : ''}{parseFloat(change).toFixed(2)}%
              </span>
            )}
            <span style={{ fontSize: 9, color: C.muted, fontFamily: FONT.sans }}>
              {md.providerIcon} {md.provider}
            </span>
          </div>

          {onRefresh && (
            <button onClick={onRefresh} style={{
              background: `${C.cyan}15`, border: `1px solid ${C.cyan}30`, borderRadius: 6,
              padding: '4px 10px', fontSize: 9, color: C.cyan, fontFamily: FONT.sans,
              fontWeight: 700, cursor: 'pointer', letterSpacing: 1,
            }}>
              {t('data_refresh')}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
