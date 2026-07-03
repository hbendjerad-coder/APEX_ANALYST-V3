import { useState, useEffect } from 'react';
import { C, FONT } from '../styles/theme.js';
import { useI18n } from '../i18n/index.jsx';

function detectSessions() {
  const now = new Date();
  const tz  = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const utc = now.getUTCHours() + now.getUTCMinutes() / 60;
  const day = now.getUTCDay();
  return {
    active: [
      utc >= 22 || utc < 7  ? 'Sydney'   : null,
      utc >= 0  && utc < 9  ? 'Tokyo'    : null,
      utc >= 8  && utc < 17 ? 'London'   : null,
      utc >= 13 && utc < 22 ? 'New York' : null,
    ].filter(Boolean),
    isKillZone: (utc >= 8 && utc < 10) || (utc >= 13 && utc < 15),
    isWeekend:  day === 0 || day === 6,
    localTime:  now.toLocaleTimeString('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit' }),
    timezone:   tz,
  };
}

export default function SessionStrip() {
  const { t } = useI18n();
  const [sess, setSess] = useState(detectSessions);

  useEffect(() => {
    const t = setInterval(() => setSess(detectSessions()), 30_000);
    return () => clearInterval(t);
  }, []);

  return (
    <div style={{
      background: sess.isKillZone ? `${C.green}10` : C.panel,
      border: `1px solid ${sess.isKillZone ? C.green + '40' : C.border}`,
      borderRadius: 9, padding: '8px 13px', marginBottom: 12,
      display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', justifyContent: 'space-between',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        {sess.isKillZone && (
          <div style={{
            width: 6, height: 6, borderRadius: '50%', background: C.green,
            boxShadow: `0 0 5px ${C.green}`, animation: 'pulse 1.5s infinite',
          }} />
        )}
        <span style={{ fontSize: 10, color: sess.isKillZone ? C.green : C.muted, fontFamily: FONT.sans, fontWeight: 700 }}>
          {sess.isKillZone ? t('session_kill_zone') : t('session_label')}
        </span>
        <span style={{ fontSize: 9, color: C.muted, fontFamily: FONT.mono }}>{sess.localTime}</span>
      </div>
      <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', alignItems: 'center' }}>
        {sess.active.length > 0
          ? sess.active.map(s => (
            <span key={s} style={{ fontSize: 9, color: C.amber, fontFamily: FONT.sans, fontWeight: 600, background: `${C.amber}15`, borderRadius: 4, padding: '2px 7px' }}>{s}</span>
          ))
          : <span style={{ fontSize: 9, color: C.muted, fontFamily: FONT.sans }}>{t('session_off_hours')}</span>
        }
        {sess.isWeekend && (
          <span style={{ fontSize: 9, color: C.red, fontFamily: FONT.sans, fontWeight: 600, background: `${C.red}15`, borderRadius: 4, padding: '2px 7px' }}>
            {t('session_weekend')}
          </span>
        )}
      </div>
    </div>
  );
}
