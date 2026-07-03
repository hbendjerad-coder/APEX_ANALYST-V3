import { C, FONT } from '../../styles/theme.js';

export default function PriceRow({ label, val, color = C.text, tag }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '5px 0', borderBottom: `1px solid ${C.border}55` }}>
      <span style={{ fontSize: 10, color: C.muted, fontFamily: FONT.sans, textTransform: 'uppercase', letterSpacing: 0.8 }}>{label}</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        {tag && <span style={{ fontSize: 8, background: `${color}18`, color, borderRadius: 3, padding: '1px 5px', fontFamily: FONT.sans, fontWeight: 700 }}>{tag}</span>}
        <span style={{ fontSize: 12, color, fontFamily: FONT.mono, fontWeight: 700 }}>{val}</span>
      </div>
    </div>
  );
}
