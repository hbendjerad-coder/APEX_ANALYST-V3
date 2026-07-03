import { useState } from 'react';
import { C, FONT, scoreColor, biasColor } from '../../styles/theme.js';
import { useI18n } from '../../i18n/index.jsx';
import ScoreBar from '../ui/ScoreBar.jsx';
import PriceRow from '../ui/PriceRow.jsx';
import { SecHead } from '../ui/Shared.jsx';
import ErrorBoundary from '../ErrorBoundary.jsx';

function fmtP(p) {
  const n = parseFloat(p); if (!n && n !== 0) return '—';
  if (n >= 10000) return n.toFixed(0);
  if (n >= 1000)  return n.toFixed(2);
  if (n >= 10)    return n.toFixed(3);
  if (n >= 1)     return n.toFixed(4);
  return n.toFixed(5);
}

export default function InstitutionalReport({ R, sym }) {
  const { t } = useI18n();
  const tc = R.direction === 'BUY' ? C.green : C.red;
  const isBuy = R.direction === 'BUY';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* ────────────── 1. Trade Card ────────────── */}
      <TradeCard R={R} tc={tc} t={t} />

      {/* ────────────── 2. Trade Reasoning ────────────── */}
      <ReportSection icon="🧠" title={t('res_reasoning')} color={C.cyan}>
        {R.sections?.reasoning?.paragraphs?.map((p, i) => (
          <p key={i} style={{ ...paraStyle, marginBottom: 6 }}>{p}</p>
        ))}
      </ReportSection>

      {/* ────────────── 4. Market Bias ────────────── */}
      <StructuredSection
        icon="🎯" title={t('sec_market_bias')} color={biasColor(R.dir)} section={R.sections?.market_bias} t={t}
      />

      {/* ────────────── 5. Market Structure ────────────── */}
      <StructuredSection
        icon="🏗" title={t('sec_market_structure')} color={C.green} section={R.sections?.market_structure} t={t}
      />

      {/* ────────────── 6. Liquidity ────────────── */}
      <StructuredSection
        icon="💧" title={t('sec_liquidity')} color={C.cyan} section={R.sections?.liquidity} t={t}
      />

      {/* ────────────── 7. Supply & Demand ────────────── */}
      <StructuredSection
        icon="🧱" title={t('sec_supply_demand')} color={C.amber} section={R.sections?.supply_demand} t={t}
      />

      {/* ────────────── 8. Entry Logic ────────────── */}
      <StructuredSection
        icon="🎯" title={t('sec_entry_logic')} color={tc} section={R.sections?.entry_logic} t={t}
      />

      {/* ────────────── 9. Risk Assessment ────────────── */}
      <StructuredSection
        icon="🛡" title={t('sec_risk_assessment')} color={C.amber} section={R.sections?.risk_assessment} t={t}
      />

      {/* ────────────── 10. Trade Plan ────────────── */}
      <ReportSection icon="📋" title={t('sec_trade_plan')} color={tc}>
        {R.sections?.trade_plan?.paragraphs?.map((p, i) => (
          <p key={i} style={{ ...paraStyle, marginBottom: 6 }}>{p}</p>
        ))}
        {/* TP Ladder */}
        <div style={{ marginTop: 10, paddingTop: 10, borderTop: `1px solid ${C.border}` }}>
          <div style={{ fontSize: 8, color: C.muted, fontFamily: FONT.sans, textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 6 }}>
            Take Profit Ladder
          </div>
          {R.tps?.map(tp => (
            <PriceRow key={tp.l} label={tp.l} val={tp.p} color={C.green} tag={tp.r} />
          ))}
          <PriceRow label="Entry Zone Low"  val={R.el} color={tc} tag="E-Low" />
          <PriceRow label="Entry Zone High" val={R.eh} color={tc} tag="E-High" />
        </div>
      </ReportSection>

      {/* ────────────── 11. Trade Management ────────────── */}
      <StructuredSection
        icon="🎮" title={t('sec_trade_management')} color={C.cyan} section={R.sections?.trade_management} t={t}
      />

      {/* ────────────── 12. Invalidation ────────────── */}
      <StructuredSection
        icon="⚠" title={t('sec_invalidation')} color={C.red} section={R.sections?.invalidation} t={t}
      />

      {/* ────────────── 13. Methodology Scores (expandable) ────────────── */}
      <ErrorBoundary>
        <MethodologyCard R={R} t={t} />
      </ErrorBoundary>

      {/* ────────────── 14. Alternative Scenario ────────────── */}
      <ErrorBoundary>
        <AlternativeScenario R={R} t={t} tc={tc} />
      </ErrorBoundary>

      {/* ────────────── 15. Confidence Breakdown ────────────── */}
      <ErrorBoundary>
        <ConfidenceBreakdown R={R} t={t} />
      </ErrorBoundary>

      {/* ────────────── 16. Why NOT the Opposite ────────────── */}
      <ErrorBoundary>
        <WhyNotOpposite R={R} t={t} isBuy={isBuy} />
      </ErrorBoundary>

      {/* ────────────── Institutional Trade Grade ────────────── */}
      <ErrorBoundary>
        <TradeGradeCard R={R} t={t} />
      </ErrorBoundary>
    </div>
  );
}

/* ────────────── Sub-components ────────────── */

/**
 * Trade Card — the executive summary of the trade plan.
 * Direction + Entry + SL + TP + Grade all in one card.
 */
function TradeCard({ R, tc, t }) {
  return (
    <div style={{ background: `${tc}08`, border: `1px solid ${tc}40`, borderRadius: 13, padding: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <span style={{
          display: 'inline-block', background: `${tc}15`, border: `1px solid ${tc}50`,
          borderRadius: 9, padding: '8px 24px', fontSize: 17,
          fontFamily: FONT.mono, fontWeight: 800, color: tc, letterSpacing: 4,
        }}>
          {R.direction}
        </span>
        <div style={{ textAlign: 'end' }}>
          <div style={{ fontSize: 9, color: C.muted, fontFamily: FONT.sans, textTransform: 'uppercase', letterSpacing: 1.5 }}>
            {t('res_confidence')}
          </div>
          <div style={{ fontSize: 22, fontFamily: FONT.mono, fontWeight: 800, color: scoreColor(R.score), lineHeight: 1 }}>
            {R.score}<span style={{ fontSize: 12, color: C.muted }}>/100</span>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <PlanCell label={t('res_entry')}    val={fmtP(R.entry)}  color={tc}    highlight />
        <PlanCell label={t('res_stop_loss')} val={fmtP(R.sl)}     color={C.red} />
        <PlanCell label={t('res_take_profit')} val={fmtP(R.tp)}   color={C.green} />
        <PlanCell label={t('res_break_even')} val={fmtP(R.be)}    color={C.amber} />
      </div>

      <div style={{
        marginTop: 10, padding: '8px 11px', background: C.card, borderRadius: 7,
        fontSize: 10, color: C.muted, fontFamily: FONT.sans, display: 'flex',
        justifyContent: 'space-between', flexWrap: 'wrap', gap: 6,
      }}>
        <span>📊 {t('stat_rr')}: <strong style={{ color: C.cyan, fontFamily: FONT.mono }}>{R.rr}</strong></span>
        <span>⏱ {t('stat_hold_time')}: <strong style={{ color: C.text, fontFamily: FONT.mono }}>{R.hold}</strong></span>
        <span>🎯 {t('stat_win_prob')}: <strong style={{ color: C.green, fontFamily: FONT.mono }}>{R.prob}</strong></span>
        <span>📍 {t('stat_timeframe')}: <strong style={{ color: C.text, fontFamily: FONT.mono }}>{(R.tfs || []).join('+')}</strong></span>
      </div>
    </div>
  );
}

function PlanCell({ label, val, color, highlight }) {
  return (
    <div style={{
      background: highlight ? `${color}15` : C.card,
      border: `1px solid ${highlight ? color + '40' : C.border}`,
      borderRadius: 8, padding: '9px 12px',
    }}>
      <div style={{ fontSize: 8, color: C.muted, fontFamily: FONT.sans, textTransform: 'uppercase', letterSpacing: 1.3, marginBottom: 3 }}>
        {label}
      </div>
      <div style={{ fontSize: 15, color, fontFamily: FONT.mono, fontWeight: 800, letterSpacing: 0.5 }}>
        {val}
      </div>
    </div>
  );
}

function ReportSection({ icon, title, color = C.cyan, children }) {
  return (
    <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 12, padding: 14 }}>
      <SecHead icon={icon} title={title} color={color} />
      {children}
    </div>
  );
}

/**
 * StructuredSection — Part A (quick summary grid) + Part B (paragraphs).
 * Used for all institutional analysis sections.
 */
function StructuredSection({ icon, title, color, section, t }) {
  if (!section) return null;
  return (
    <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 12, padding: 14 }}>
      <SecHead icon={icon} title={title} color={color} />

      {/* PART A — Quick institutional summary */}
      {section.quick?.length > 0 && (
        <div style={{
          background: C.card, borderRadius: 8, padding: '9px 12px',
          marginBottom: 11, display: 'grid',
          gridTemplateColumns: '1fr 1fr', gap: '7px 14px',
          border: `1px solid ${C.border}`,
        }}>
          {section.quick.map((row, i) => {
            const val = row.valKey ? t(row.valKey) : row.val;
            return (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
                <span style={{ fontSize: 8, color: C.muted, fontFamily: FONT.sans, textTransform: 'uppercase', letterSpacing: 1 }}>
                  {t(row.labelKey)}
                </span>
                <span style={{
                  fontSize: 11, fontFamily: FONT.mono, fontWeight: 700,
                  color: row.color ?? C.text, textAlign: 'right',
                }}>
                  {val}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* PART B — Professional explanation */}
      {section.paragraphs?.map((p, i) => (
        <p key={i} style={{ ...paraStyle, marginBottom: 6 }}>{p}</p>
      ))}
    </div>
  );
}

/**
 * MethodologyCard — expandable methodology scores.
 * Each row expands to reveal the reasons for that score.
 */
function MethodologyCard({ R, t }) {
  if (!R.bd) return null;

  const findBreakdown = (key) => {
    try {
      return Array.isArray(R.confidence) ? R.confidence.find(c => c.key === key) ?? null : null;
    } catch {
      return null;
    }
  };

  const rows = [
    { labelKey: 'cb_market_structure', score: R.bd.ms,  max: 20, breakdown: findBreakdown('cb_market_structure') },
    { labelKey: 'cb_liquidity',        score: R.bd.lq,  max: 15, breakdown: findBreakdown('cb_liquidity') },
    { labelKey: 'cb_supply_demand',    score: R.bd.ob,  max: 15, breakdown: findBreakdown('cb_supply_demand') },
    { labelKey: 'cb_fvg',              score: R.bd.fvg, max: 10, breakdown: findBreakdown('cb_fvg') },
    { label: 'SMT Divergence',          score: R.bd.smt, max: 10, breakdown: null },
    { labelKey: 'cb_volume',           score: R.bd.vol, max: 10, breakdown: findBreakdown('cb_volume') },
    { labelKey: 'cb_momentum',         score: R.bd.mom, max: 10, breakdown: findBreakdown('cb_momentum') },
    { label: 'Candlestick Pattern',     score: R.bd.cd,  max: 10, breakdown: null },
    { labelKey: 'cb_session_timing',   score: R.bd.it,  max: 10, breakdown: findBreakdown('cb_session_timing') },
  ];

  return (
    <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 12, padding: 14 }}>
      <SecHead icon="⚡" title={t('sec_methodology')} color={C.cyan} />

      {rows.map((row, i) => (
        <ExpandableScoreRow
          key={i}
          label={row.labelKey ? t(row.labelKey) : row.label}
          score={row.score ?? 0}
          max={row.max}
          delay={i * 65}
          reasons={row.breakdown?.reasons ?? []}
          t={t}
        />
      ))}

      <div style={{
        display: 'flex', justifyContent: 'space-between',
        paddingTop: 9, marginTop: 9, borderTop: `1px solid ${C.border}`,
      }}>
        <span style={{ fontSize: 10, color: C.cyan, fontFamily: FONT.sans, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1.5 }}>
          {t('cb_total')}
        </span>
        <span style={{ fontSize: 14, color: scoreColor(R.score), fontFamily: FONT.mono, fontWeight: 800 }}>
          {R.score} / 100
        </span>
      </div>
    </div>
  );
}

function ExpandableScoreRow({ label, score, max, delay, reasons, t }) {
  const [open, setOpen] = useState(false);
  const pct = (score / max) * 100;
  const col = pct >= 70 ? C.green : pct >= 40 ? C.cyan : C.amber;
  const hasReasons = reasons && reasons.length > 0;

  return (
    <div style={{ marginBottom: 8 }}>
      <div
        onClick={() => hasReasons && setOpen(!open)}
        style={{
          display: 'flex', justifyContent: 'space-between', marginBottom: 3,
          cursor: hasReasons ? 'pointer' : 'default',
          userSelect: 'none',
        }}
      >
        <span style={{
          fontSize: 9, color: C.muted, fontFamily: FONT.sans,
          textTransform: 'uppercase', letterSpacing: 1.2,
          display: 'inline-flex', alignItems: 'center', gap: 5,
        }}>
          {label}
          {hasReasons && (
            <span style={{
              fontSize: 7, color: open ? C.cyan : C.muted,
              fontFamily: FONT.sans, fontWeight: 600,
              background: open ? `${C.cyan}15` : C.card,
              border: `1px solid ${open ? `${C.cyan}40` : C.border}`,
              borderRadius: 3, padding: '1px 5px',
            }}>
              {open ? '−' : '+'} {open ? t('meth_tap_collapse') : t('meth_tap_expand')}
            </span>
          )}
        </span>
        <span style={{ fontSize: 9, color: C.text, fontFamily: FONT.mono, fontWeight: 700 }}>
          {score}<span style={{ color: C.muted }}>/{max}</span>
        </span>
      </div>
      <div style={{ height: 3, background: C.border, borderRadius: 2, overflow: 'hidden' }}>
        <div style={{
          height: '100%',
          width: `${pct}%`,
          background: `linear-gradient(90deg,${col}55,${col})`,
          borderRadius: 2, boxShadow: `0 0 6px ${col}44`,
          transition: 'width 0.65s cubic-bezier(.4,0,.2,1)',
        }} />
      </div>

      {open && hasReasons && (
        <div style={{
          marginTop: 7, padding: '8px 11px',
          background: C.card, borderRadius: 7,
          border: `1px solid ${C.border}`,
        }}>
          <div style={{ fontSize: 7, color: C.muted, fontFamily: FONT.sans, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: 5 }}>
            {t('fld_reasons')}
          </div>
          {reasons.map((r, i) => (
            <div key={i} style={{
              display: 'flex', gap: 6, alignItems: 'flex-start',
              marginBottom: 4, fontSize: 10, fontFamily: FONT.sans,
              color: C.text, lineHeight: 1.5,
            }}>
              <span style={{ color: r.ok ? C.green : C.red, fontWeight: 800, flexShrink: 0 }}>
                {r.ok ? '✓' : '✗'}
              </span>
              <span>{r.text}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * AlternativeScenario — primary vs alternative direction with
 * probabilities + conditions for the alternative to become valid.
 */
function AlternativeScenario({ R, t, tc }) {
  if (!R.altScen) return null;
  const { primaryDir, primaryProb, altDir, altProb, conditions } = R.altScen;
  const altColor = altDir === 'BUY' ? C.green : C.red;

  return (
    <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 12, padding: 14 }}>
      <SecHead icon="🔀" title={t('sec_alt_scenario')} color={C.purple} />

      {/* Probability split bar */}
      <div style={{
        display: 'grid', gridTemplateColumns: `${primaryProb}% ${altProb}%`,
        gap: 2, marginBottom: 12, height: 8, borderRadius: 4, overflow: 'hidden',
      }}>
        <div style={{ background: tc, opacity: 0.85 }} />
        <div style={{ background: altColor, opacity: 0.55 }} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 12 }}>
        <ScenarioCell
          label={t('alt_primary')}
          direction={primaryDir}
          probability={primaryProb}
          color={tc}
          t={t}
          highlight
        />
        <ScenarioCell
          label={t('alt_alternative')}
          direction={altDir}
          probability={altProb}
          color={altColor}
          t={t}
        />
      </div>

      <div style={{
        background: C.card, borderRadius: 8, padding: '10px 12px',
        border: `1px solid ${C.border}`,
      }}>
        <div style={{
          fontSize: 8, color: altColor, fontFamily: FONT.sans, fontWeight: 700,
          textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 7,
        }}>
          {t('alt_conditions')}
        </div>
        {conditions.map((c, i) => (
          <div key={i} style={{
            display: 'flex', gap: 7, alignItems: 'flex-start',
            marginBottom: 5, fontSize: 11, fontFamily: FONT.sans,
            color: C.text, lineHeight: 1.6,
          }}>
            <span style={{
              color: altColor, fontWeight: 800, flexShrink: 0,
              fontSize: 9, paddingTop: 1,
            }}>
              {i + 1}.
            </span>
            <span>{c}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ScenarioCell({ label, direction, probability, color, t, highlight }) {
  return (
    <div style={{
      background: highlight ? `${color}12` : C.card,
      border: `1px solid ${highlight ? `${color}40` : C.border}`,
      borderRadius: 8, padding: '10px 12px', textAlign: 'center',
    }}>
      <div style={{
        fontSize: 7, color: C.muted, fontFamily: FONT.sans, fontWeight: 700,
        textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: 4,
      }}>
        {label}
      </div>
      <div style={{
        fontSize: 16, fontFamily: FONT.mono, fontWeight: 800,
        color, letterSpacing: 2, marginBottom: 4,
      }}>
        {direction}
      </div>
      <div style={{ fontSize: 11, color: C.text, fontFamily: FONT.mono, fontWeight: 700 }}>
        {t('alt_probability')}: {probability}%
      </div>
    </div>
  );
}

/**
 * ConfidenceBreakdown — transparent point-by-point breakdown.
 * Shows exactly where every confidence point comes from.
 */
function ConfidenceBreakdown({ R, t }) {
  if (!Array.isArray(R.confidence)) return null;

  return (
    <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 12, padding: 14 }}>
      <SecHead icon="📊" title={t('sec_confidence_break')} color={C.cyan} />

      <div style={{ background: C.card, borderRadius: 8, padding: '11px 13px', border: `1px solid ${C.border}` }}>
        {R.confidence.map((c, i) => (
          <div key={c.key} style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '6px 0',
            borderBottom: i === R.confidence.length - 1 ? 'none' : `1px solid ${C.border}40`,
          }}>
            <span style={{ fontSize: 10, color: C.text, fontFamily: FONT.sans }}>
              {t(c.labelKey)}
            </span>
            <span style={{ fontFamily: FONT.mono, fontWeight: 700, fontSize: 11 }}>
              <span style={{ color: scoreColor((c.score / c.max) * 100) }}>{c.score}</span>
              <span style={{ color: C.muted }}> / {c.max}</span>
            </span>
          </div>
        ))}
        <div style={{
          display: 'flex', justifyContent: 'space-between',
          paddingTop: 9, marginTop: 9, borderTop: `1px solid ${C.border}`,
        }}>
          <span style={{ fontSize: 11, color: C.cyan, fontFamily: FONT.sans, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 1.5 }}>
            {t('cb_total')}
          </span>
          <span style={{ fontSize: 16, color: scoreColor(R.score), fontFamily: FONT.mono, fontWeight: 800 }}>
            {R.score} / 100
          </span>
        </div>
      </div>
    </div>
  );
}

/**
 * WhyNotOpposite — list of rejection reasons for the counter-direction.
 */
function WhyNotOpposite({ R, t, isBuy }) {
  if (!R.whyNot) return null;
  const { opposite, reasons } = R.whyNot;
  const titleKey = isBuy ? 'wno_title_sell' : 'wno_title_buy';

  return (
    <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 12, padding: 14 }}>
      <SecHead icon="🚫" title={t(titleKey)} color={C.red} />

      <p style={{ fontSize: 11, color: C.muted, fontFamily: FONT.sans, marginBottom: 10, lineHeight: 1.6 }}>
        <strong style={{ color: opposite === 'BUY' ? C.green : C.red }}>{opposite}</strong> {t('wno_intro')}
      </p>

      {reasons.map((r, i) => (
        <div key={i} style={{
          display: 'flex', gap: 8, alignItems: 'flex-start',
          marginBottom: 7, padding: '8px 11px',
          background: C.card, borderRadius: 7, border: `1px solid ${C.border}`,
          fontSize: 11, fontFamily: FONT.sans, color: C.text, lineHeight: 1.6,
        }}>
          <span style={{ color: C.red, fontWeight: 800, flexShrink: 0, fontSize: 12 }}>✗</span>
          <span>{r.text}</span>
        </div>
      ))}
    </div>
  );
}

/**
 * TradeGradeCard — A+/A/B+/B/C/D grade + Quality + Risk + Category.
 */
function TradeGradeCard({ R, t }) {
  if (!R.grade) return null;
  const { grade, qualityKey, riskRating, category, color } = R.grade;
  const riskKey = riskRating === 'LOW' ? 'val_low' : riskRating === 'MEDIUM' ? 'val_medium' : 'val_high';
  const riskColor = riskRating === 'LOW' ? C.green : riskRating === 'MEDIUM' ? C.amber : C.red;

  return (
    <div style={{
      background: `${color}08`, border: `1px solid ${color}40`,
      borderRadius: 13, padding: 16,
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14,
      }}>
        <span style={{ fontSize: 14 }}>🎓</span>
        <span style={{
          fontSize: 10, color, fontFamily: FONT.sans, fontWeight: 700,
          textTransform: 'uppercase', letterSpacing: 2,
        }}>
          {t('sec_trade_grade')}
        </span>
      </div>

      {/* Big grade display */}
      <div style={{
        display: 'flex', justifyContent: 'center', alignItems: 'center',
        marginBottom: 14,
      }}>
        <div style={{
          fontSize: 56, fontWeight: 900, color,
          fontFamily: FONT.mono, letterSpacing: 2,
          textShadow: `0 0 24px ${color}55`,
        }}>
          {grade}
        </div>
      </div>

      {/* Grade metadata grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
        <GradeCell label={t('grade_quality')}    val={t(qualityKey)}    color={color} />
        <GradeCell label={t('grade_risk_rating')} val={t(riskKey)}       color={riskColor} />
        <GradeCell label={t('grade_category')}    val={category}         color={C.cyan} />
      </div>
    </div>
  );
}

function GradeCell({ label, val, color }) {
  return (
    <div style={{
      background: C.card, borderRadius: 8, padding: '10px 11px',
      textAlign: 'center', border: `1px solid ${C.border}`,
    }}>
      <div style={{
        fontSize: 7, color: C.muted, fontFamily: FONT.sans, fontWeight: 700,
        textTransform: 'uppercase', letterSpacing: 1, marginBottom: 5,
      }}>
        {label}
      </div>
      <div style={{
        fontSize: 12, color, fontFamily: FONT.sans, fontWeight: 800,
        letterSpacing: 0.3,
      }}>
        {val}
      </div>
    </div>
  );
}

const paraStyle = {
  fontSize: 12,
  color: C.text,
  fontFamily: FONT.sans,
  lineHeight: 1.75,
  margin: 0,
};
