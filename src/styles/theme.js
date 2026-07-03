/** APEX Design System Tokens */
export const C = {
  bg:     '#070E1A',
  panel:  '#0B1422',
  card:   '#0F1C2E',
  border: '#172236',
  cyan:   '#00D4FF',
  green:  '#00E49A',
  red:    '#FF3D5A',
  amber:  '#FFB020',
  purple: '#A78BFA',
  text:   '#C8DCFF',
  muted:  '#3E5A78',
};

export const FONT = {
  mono: "'JetBrains Mono', monospace",
  sans: "'Inter', sans-serif",
};

export const scoreColor = (s) =>
  s >= 90 ? C.green :
  s >= 80 ? C.cyan  :
  s >= 70 ? C.amber :
  s >= 60 ? C.purple : C.red;

export const biasColor = (d) =>
  d === 'BULLISH' ? C.green :
  d === 'BEARISH' ? C.red   : C.amber;

export const riskColor = (r) =>
  r === 'LOW'    ? C.green :
  r === 'MEDIUM' ? C.amber : C.red;
