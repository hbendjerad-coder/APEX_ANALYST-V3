import { C, FONT } from '../../styles/theme.js';

export function SecHead({ icon, title, color = C.cyan }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 12, paddingBottom: 8, borderBottom: `1px solid ${C.border}` }}>
      <span style={{ fontSize: 13 }}>{icon}</span>
      <span style={{ fontSize: 9, color, fontFamily: FONT.sans, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 2.2 }}>{title}</span>
    </div>
  );
}

export function ReasonBox({ icon, label, text, color = C.cyan }) {
  if (!text || ['n/a', 'na', 'null'].includes(text?.trim()?.toLowerCase?.())) return null;
  return (
    <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 8, padding: '10px 12px', marginBottom: 8 }}>
      <div style={{ fontSize: 9, color, fontFamily: FONT.sans, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 5 }}>{icon} {label}</div>
      <p style={{ fontSize: 12, color: C.text, fontFamily: FONT.sans, lineHeight: 1.65, margin: 0 }}>{text}</p>
    </div>
  );
}

export function ScenBox({ cfg, desc, trigger, target, action }) {
  if (!desc) return null;
  return (
    <div style={{ background: `${cfg.color}07`, border: `1px solid ${cfg.color}22`, borderRadius: 9, padding: 13, marginBottom: 10 }}>
      <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 7 }}>
        <span style={{ color: cfg.color, fontSize: 11 }}>{cfg.icon}</span>
        <span style={{ fontSize: 9, color: cfg.color, fontFamily: FONT.sans, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1.8 }}>{cfg.tag}</span>
      </div>
      <p style={{ fontSize: 12, color: C.text, fontFamily: FONT.sans, lineHeight: 1.65, margin: 0, marginBottom: 6 }}>{desc}</p>
      {trigger && <div style={{ fontSize: 11, color: C.muted }}><span style={{ color: cfg.color, fontWeight: 700 }}>Trigger: </span>{trigger}</div>}
      {(target || action) && <div style={{ fontSize: 11, color: C.muted, marginTop: 3 }}><span style={{ color: cfg.color, fontWeight: 700 }}>{target ? 'Target' : 'Action'}: </span>{target || action}</div>}
    </div>
  );
}

export function MgmtRow({ icon, label, text }) {
  if (!text) return null;
  return (
    <div style={{ display: 'flex', gap: 10, marginBottom: 10, paddingBottom: 10, borderBottom: `1px solid ${C.border}40` }}>
      <span style={{ fontSize: 14, flexShrink: 0, lineHeight: 1.5 }}>{icon}</span>
      <div>
        <div style={{ fontSize: 9, color: C.muted, fontFamily: FONT.sans, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: 3 }}>{label}</div>
        <div style={{ fontSize: 12, color: C.text, fontFamily: FONT.sans, lineHeight: 1.65 }}>{text}</div>
      </div>
    </div>
  );
}
