import { useState, useEffect } from 'react';
import { C, FONT } from '../../styles/theme.js';

export default function ScoreBar({ label, value, max, delay = 0 }) {
  const [w, setW] = useState(0);
  const pct = (value / max) * 100;
  const col = pct >= 70 ? C.green : pct >= 40 ? C.cyan : C.amber;

  useEffect(() => {
    const t = setTimeout(() => setW(pct), delay);
    return () => clearTimeout(t);
  }, [pct, delay]);

  return (
    <div style={{ marginBottom: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
        <span style={{ fontSize: 9, color: C.muted, fontFamily: FONT.sans, textTransform: 'uppercase', letterSpacing: 1.2 }}>{label}</span>
        <span style={{ fontSize: 9, color: C.text, fontFamily: FONT.mono, fontWeight: 700 }}>
          {value}<span style={{ color: C.muted }}>/{max}</span>
        </span>
      </div>
      <div style={{ height: 3, background: C.border, borderRadius: 2, overflow: 'hidden' }}>
        <div style={{
          height: '100%', width: `${w}%`,
          background: `linear-gradient(90deg,${col}55,${col})`,
          borderRadius: 2, boxShadow: `0 0 6px ${col}44`,
          transition: 'width 0.65s cubic-bezier(.4,0,.2,1)',
        }} />
      </div>
    </div>
  );
}
