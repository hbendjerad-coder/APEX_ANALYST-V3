import { C, FONT } from '../../styles/theme.js';

export default function Badge({ label, val, color }) {
  return (
    <div style={{ background: `${color}10`, border: `1px solid ${color}30`, borderRadius: 7, padding: '5px 10px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
      <span style={{ fontSize: 8, color: C.muted, fontFamily: FONT.sans, textTransform: 'uppercase', letterSpacing: 1.5 }}>{label}</span>
      <span style={{ fontSize: 11, color, fontFamily: FONT.mono, fontWeight: 700, letterSpacing: 0.5 }}>{val}</span>
    </div>
  );
}
