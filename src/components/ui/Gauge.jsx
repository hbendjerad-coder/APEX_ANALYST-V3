import { useState, useEffect } from 'react';
import { C, scoreColor, FONT } from '../../styles/theme.js';

export default function Gauge({ score = 0, stars = 3 }) {
  const [v, setV] = useState(0);
  const r = 38, cx = 50, cy = 50, circ = 2 * Math.PI * r;
  const col = scoreColor(score);

  useEffect(() => {
    let n = 0, raf;
    const go = () => { n = Math.min(n + 2, score); setV(n); if (n < score) raf = requestAnimationFrame(go); };
    const t = setTimeout(() => { raf = requestAnimationFrame(go); }, 250);
    return () => { clearTimeout(t); cancelAnimationFrame(raf); };
  }, [score]);

  return (
    <div style={{ position: 'relative', width: 100, height: 100, flexShrink: 0 }}>
      <svg width={100} height={100} style={{ transform: 'rotate(-90deg)', display: 'block' }}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.border} strokeWidth={8} />
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={col} strokeWidth={8} strokeLinecap="round"
          strokeDasharray={`${(v / 100) * circ} ${circ}`}
          style={{ filter: `drop-shadow(0 0 7px ${col})`, transition: 'stroke-dasharray 0.05s linear' }} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontSize: 22, fontWeight: 800, color: col, fontFamily: FONT.mono, lineHeight: 1 }}>{v}</div>
        <div style={{ fontSize: 7, color: C.muted, fontFamily: FONT.sans, letterSpacing: 1, marginTop: 1 }}>/100</div>
        <div style={{ fontSize: 10, color: col, letterSpacing: 1.5, marginTop: 2 }}>
          {'★'.repeat(Math.max(0, stars))}{'☆'.repeat(Math.max(0, 5 - stars))}
        </div>
      </div>
    </div>
  );
}
