import { useEffect, useState } from 'react';
import { C, FONT, scoreColor } from '../styles/theme.js';
import { useI18n } from '../i18n/index.jsx';
import {
  TRADE_STATUS, STATUS_COLORS, STATUS_I18N, STATUS_REASON_I18N,
  TRADE_PHASE, PHASE_I18N, PHASE_COLORS, PHASE_ORDER,
  formatPnL, formatDistance,
} from '../services/tradeManager.js';

function fmtP(p) {
  const n = parseFloat(p); if (!n && n !== 0) return '—';
  if (n >= 10000) return n.toFixed(0);
  if (n >= 1000)  return n.toFixed(2);
  if (n >= 10)    return n.toFixed(3);
  if (n >= 1)     return n.toFixed(4);
  return n.toFixed(5);
}

/**
 * Live Trade Manager (Phase 3)
 *
 * New in Phase 3:
 *   - Institutional reasoning: every status shows WHY the recommendation
 *     was made (a list of structural / momentum / liquidity reasons).
 *   - Trade Progress tracker: visual phase progression
 *     (Waiting → Triggered → Active → TP1 → BE → Trailing → Completed).
 *
 * The trade plan itself stays UNCHANGED unless invalidated.
 */
export default function TradeManagerPanel({ activePlan, tradeStatus, md, lastUpdated, onNewAnalysis }) {
  const { t } = useI18n();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick(t => t + 1), 1000);
    return () => clearInterval(id);
  }, []);

  // No active plan
  if (!activePlan) {
    return (
      <div style={{
        background: C.panel, border: `1px solid ${C.border}`,
        borderRadius: 13, padding: 20, textAlign: 'center',
      }}>
        <div style={{ fontSize: 32, marginBottom: 8, opacity: 0.3 }}>🎮</div>
        <div style={{ fontSize: 13, fontWeight: 800, color: C.text, letterSpacing: 1, marginBottom: 6 }}>
          {t('tm_title')}
        </div>
        <p style={{ fontSize: 11, color: C.muted, fontFamily: FONT.sans, lineHeight: 1.7, margin: 0 }}>
          {t('tm_no_active')}
        </p>
      </div>
    );
  }

  // Plan invalidated
  if (tradeStatus?.status === TRADE_STATUS.INVALIDATED) {
    return (
      <div style={{
        background: `${C.red}08`, border: `1px solid ${C.red}40`,
        borderRadius: 13, padding: 20,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <span style={{ fontSize: 20 }}>⚠</span>
          <span style={{ fontSize: 13, fontWeight: 800, color: C.red, letterSpacing: 1 }}>
            {t('tm_plan_invalidated')}
          </span>
        </div>

        {/* Institutional reasoning for invalidation */}
        {tradeStatus.reasons?.length > 0 && (
          <div style={{ marginBottom: 12 }}>
            <div style={{
              fontSize: 8, color: C.red, fontFamily: FONT.sans, fontWeight: 700,
              textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 6,
            }}>
              {t('tm_invalidated_because')}
            </div>
            {tradeStatus.reasons.map((r, i) => (
              <div key={i} style={{
                display: 'flex', gap: 7, alignItems: 'flex-start',
                marginBottom: 4, fontSize: 11, fontFamily: FONT.sans,
                color: C.text, lineHeight: 1.6,
              }}>
                <span style={{ color: C.red, fontWeight: 800, flexShrink: 0 }}>✗</span>
                <span>{r}</span>
              </div>
            ))}
          </div>
        )}

        <p style={{ fontSize: 12, color: C.text, fontFamily: FONT.sans, lineHeight: 1.7, marginBottom: 12 }}>
          {tradeStatus.message}
        </p>
        <button onClick={onNewAnalysis} style={{
          width: '100%', padding: '11px 0', borderRadius: 9, border: 'none',
          background: `linear-gradient(135deg,${C.red},#A02233)`,
          color: '#fff', fontSize: 11, fontFamily: FONT.sans, fontWeight: 800,
          textTransform: 'uppercase', letterSpacing: 3, cursor: 'pointer',
        }}>
          ▶  RUN NEW ANALYSIS
        </button>
      </div>
    );
  }

  // Active monitoring
  const isBuy      = activePlan.direction === 'BUY';
  const price      = md?.currentPrice ?? activePlan.price;
  const pnlR       = tradeStatus?.pnlR ?? 0;
  const pnl        = formatPnL(pnlR, isBuy);
  const distance   = tradeStatus?.distance;
  const rUnits     = tradeStatus?.rUnits ?? 0;
  const distFmt    = formatDistance(distance, rUnits, activePlan.sym);
  const status     = tradeStatus?.status ?? TRADE_STATUS.HOLD;
  const statusCol  = STATUS_COLORS[status] || C.muted;
  const statusKey  = STATUS_I18N[status] || 'ts_hold';
  const reasonKey  = STATUS_REASON_I18N[status] || 'tm_hold_because';
  const confidence = tradeStatus?.confidence ?? activePlan.confidenceScore ?? activePlan.score ?? 0;
  const phase      = tradeStatus?.phase ?? TRADE_PHASE.WAITING;
  const reasons    = tradeStatus?.reasons ?? [];

  // Time ago
  const ago = lastUpdated ? Math.max(0, Math.floor((Date.now() - lastUpdated) / 1000)) : 0;
  const agoText = ago < 5 ? t('data_just_now') : `${ago}s ${t('data_ago')}`;

  return (
    <div style={{
      background: C.panel, border: `1px solid ${statusCol}40`,
      borderRadius: 13, padding: 14,
      boxShadow: `0 0 18px ${statusCol}10`,
    }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <span style={{ fontSize: 14 }}>🎮</span>
          <div>
            <div style={{ fontSize: 11, color: C.text, fontFamily: FONT.sans, fontWeight: 800, letterSpacing: 1 }}>
              {t('tm_title')}
            </div>
            <div style={{ fontSize: 8, color: C.muted, fontFamily: FONT.sans, letterSpacing: 0.5, marginTop: 1 }}>
              {t('tm_subtitle')}
            </div>
          </div>
        </div>
        <span style={{
          display: 'inline-flex', alignItems: 'center', gap: 5,
          background: `${statusCol}15`, border: `1px solid ${statusCol}40`,
          borderRadius: 7, padding: '4px 9px',
          fontSize: 9, color: statusCol, fontFamily: FONT.sans, fontWeight: 700,
          textTransform: 'uppercase', letterSpacing: 1.2,
        }}>
          <span style={{ width: 5, height: 5, borderRadius: '50%', background: statusCol, boxShadow: `0 0 4px ${statusCol}` }} />
          {t(statusKey)}
        </span>
      </div>

      {/* Trade Progress Tracker */}
      <TradePhaseTracker currentPhase={phase} t={t} />

      {/* Direction + Price */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        background: C.card, borderRadius: 8, padding: '10px 12px', marginTop: 11, marginBottom: 10,
      }}>
        <div>
          <div style={{ fontSize: 8, color: C.muted, fontFamily: FONT.sans, textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: 2 }}>
            {t('stat_direction')}
          </div>
          <div style={{
            fontSize: 14, fontFamily: FONT.mono, fontWeight: 800,
            color: isBuy ? C.green : C.red, letterSpacing: 2,
          }}>
            {activePlan.direction}
          </div>
        </div>
        <div style={{ textAlign: 'end' }}>
          <div style={{ fontSize: 8, color: C.muted, fontFamily: FONT.sans, textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: 2 }}>
            {t('tm_current_price')}
          </div>
          <div style={{ fontSize: 17, color: C.cyan, fontFamily: FONT.mono, fontWeight: 800 }}>
            {fmtP(price)}
          </div>
        </div>
      </div>

      {/* Metrics grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 7, marginBottom: 10 }}>
        <Metric label={t('tm_distance_entry')} val={distFmt.text} sub={distFmt.sub} color={C.amber} />
        <Metric label={t('tm_pnl')}            val={pnl.text}     color={pnl.color} />
        <Metric label={t('tm_confidence')}     val={`${confidence}%`} color={scoreColor(confidence)} />
      </div>

      {/* Institutional Reasoning block */}
      {reasons.length > 0 && (
        <div style={{
          background: `${statusCol}08`, border: `1px solid ${statusCol}30`,
          borderRadius: 8, padding: '10px 12px', marginBottom: 10,
        }}>
          <div style={{
            fontSize: 8, color: statusCol, fontFamily: FONT.sans, fontWeight: 700,
            textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 7,
          }}>
            {t('tm_reason_header')} — {t(reasonKey)}
          </div>
          {reasons.map((r, i) => (
            <div key={i} style={{
              display: 'flex', gap: 7, alignItems: 'flex-start',
              marginBottom: 4, fontSize: 11, fontFamily: FONT.sans,
              color: C.text, lineHeight: 1.55,
            }}>
              <span style={{
                color: r.toLowerCase().includes('not') || r.toLowerCase().includes('fail') || r.toLowerCase().includes('underwater')
                  ? C.amber
                  : statusCol,
                fontWeight: 800, flexShrink: 0,
              }}>
                ✓
              </span>
              <span>{r}</span>
            </div>
          ))}
        </div>
      )}

      {/* Plan reference */}
      <div style={{
        display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 6,
        paddingTop: 10, borderTop: `1px solid ${C.border}`,
      }}>
        <PlanRef label={t('res_entry')}      val={fmtP(activePlan.entry)} color={isBuy ? C.green : C.red} />
        <PlanRef label={t('res_stop_loss')}  val={fmtP(activePlan.sl)}    color={C.red} />
        <PlanRef label={t('res_break_even')} val={fmtP(activePlan.be)}    color={C.amber} />
        <PlanRef label={t('res_take_profit')} val={fmtP(activePlan.tp)}   color={C.green} />
      </div>

      {/* Footer */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        marginTop: 10, paddingTop: 8, borderTop: `1px solid ${C.border}`,
        fontSize: 9, color: C.muted, fontFamily: FONT.mono, letterSpacing: 0.5,
      }}>
        <span>{t('tm_last_updated')}: {agoText}</span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <span style={{
            width: 4, height: 4, borderRadius: '50%', background: C.green,
            boxShadow: `0 0 4px ${C.green}`, animation: 'pulse 2s infinite',
          }} />
          {(activePlan.tfs || []).join('+')}
        </span>
      </div>
    </div>
  );
}

/**
 * Trade Phase Tracker — visual progression of the trade through its
 * lifecycle stages. Highlights the current stage.
 */
function TradePhaseTracker({ currentPhase, t }) {
  // Map INVALIDATED to a special case (no progression)
  const isInvalidated = currentPhase === TRADE_PHASE.INVALIDATED;
  // For BE phase, we treat it as TP1 stage visually (BE happens at TP1)
  const visualPhase = currentPhase === TRADE_PHASE.BE ? TRADE_PHASE.TP1 : currentPhase;
  const currentIndex = PHASE_ORDER.indexOf(visualPhase);

  return (
    <div style={{
      background: C.card, borderRadius: 8, padding: '10px 12px',
      border: `1px solid ${C.border}`,
    }}>
      <div style={{
        fontSize: 7, color: C.muted, fontFamily: FONT.sans, fontWeight: 700,
        textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 8,
      }}>
        {t('phase_progress')}
      </div>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 2,
        overflowX: 'auto', paddingBottom: 2,
      }}>
        {PHASE_ORDER.map((phase, i) => {
          const isCurrent = !isInvalidated && i === currentIndex;
          const isPast = !isInvalidated && i < currentIndex;
          const color = PHASE_COLORS[phase];
          const showCompleted = isPast;
          const showCurrent = isCurrent;

          return (
            <div key={phase} style={{ display: 'flex', alignItems: 'center', flex: '0 0 auto' }}>
              <div style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center',
                minWidth: 48, gap: 3,
              }}>
                <div style={{
                  width: 18, height: 18, borderRadius: '50%',
                  background: showCompleted ? color
                            : showCurrent ? `${color}25`
                            : C.border,
                  border: `2px solid ${showCurrent || showCompleted ? color : C.border}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 9, color: showCompleted ? '#000' : showCurrent ? color : C.muted,
                  fontWeight: 800,
                  boxShadow: showCurrent ? `0 0 8px ${color}66` : 'none',
                  transition: 'all .2s',
                }}>
                  {showCompleted ? '✓' : i + 1}
                </div>
                <span style={{
                  fontSize: 6.5, fontFamily: FONT.sans, fontWeight: 600,
                  color: showCurrent || showCompleted ? color : C.muted,
                  textAlign: 'center', lineHeight: 1.1,
                  letterSpacing: 0.2,
                }}>
                  {t(PHASE_I18N[phase])}
                </span>
              </div>
              {i < PHASE_ORDER.length - 1 && (
                <div style={{
                  width: 14, height: 2,
                  background: isPast ? color : C.border,
                  margin: '0 1px', marginBottom: 12,
                  transition: 'background .2s',
                }} />
              )}
            </div>
          );
        })}
      </div>
      {isInvalidated && (
        <div style={{
          marginTop: 7, paddingTop: 7, borderTop: `1px solid ${C.border}40`,
          fontSize: 9, color: C.red, fontFamily: FONT.sans, fontWeight: 700,
          textAlign: 'center', letterSpacing: 0.8,
        }}>
          ✗ {t('phase_invalidated')}
        </div>
      )}
    </div>
  );
}

function Metric({ label, val, sub, color = C.text }) {
  return (
    <div style={{ background: C.card, borderRadius: 7, padding: '8px 10px', textAlign: 'center' }}>
      <div style={{ fontSize: 7, color: C.muted, fontFamily: FONT.sans, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 3 }}>
        {label}
      </div>
      <div style={{ fontSize: 12, color, fontFamily: FONT.mono, fontWeight: 800, lineHeight: 1.1 }}>
        {val}
      </div>
      {sub && <div style={{ fontSize: 7, color: C.muted, fontFamily: FONT.sans, marginTop: 2 }}>{sub}</div>}
    </div>
  );
}

function PlanRef({ label, val, color }) {
  return (
    <div>
      <div style={{ fontSize: 7, color: C.muted, fontFamily: FONT.sans, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 2, textAlign: 'center' }}>
        {label}
      </div>
      <div style={{ fontSize: 11, color, fontFamily: FONT.mono, fontWeight: 700, textAlign: 'center' }}>
        {val}
      </div>
    </div>
  );
}
