import { useState, useCallback, useEffect, useRef } from 'react';
import { C, FONT } from '../styles/theme.js';
import { useI18n } from '../i18n/index.jsx';
import ControlPanel  from '../components/ControlPanel.jsx';
import SessionStrip  from '../components/SessionStrip.jsx';
import DataBar       from '../components/DataBar.jsx';
import ApiSetup      from '../components/ApiSetup.jsx';
import ResultPanel   from '../components/ResultPanel/index.jsx';
import TradeManagerPanel from '../components/TradeManagerPanel.jsx';
import { useMarketData } from '../hooks/useMarketData.js';
import { useAnalysis }   from '../hooks/useAnalysis.js';
import { requiresApiKey, canAutoFetch } from '../services/marketProvider.js';
import { validateManualPrice } from '../services/validation.js';
import { resolveTimeframes, primaryTf } from '../services/analysisTypes.js';
import settings from '../services/settings.js';

export default function HomePage({ onSettings }) {
  const { t } = useI18n();
  const saved = settings.getAll();

  const [sym,           setSym]           = useState(saved.defaultSymbol || 'XAUUSD');
  const [analysisType,  setAnalysisType]  = useState(saved.defaultAnalysisType || 'Intraday');
  const [mode,          setMode]          = useState(saved.defaultMode || 'Balanced');
  const [smt,           setSMT]           = useState('');
  const [ctx,           setCtx]           = useState('');
  const [manualPrice,   setManualPrice]   = useState('');
  const [apiKeyNeeded,  setApiKeyNeeded]  = useState(false);
  const [lastTradeUpdate, setLastTradeUpdate] = useState(null);

  // Resolve the effective timeframes for the selected analysis type
  const tfs = resolveTimeframes(analysisType);
  const tf  = primaryTf(tfs);

  const { data: md, loading: dataLoading, silentLoading, error: dataError, needsApiKey, refetch } = useMarketData(sym, tf);
  const { result, warnings, running, run, clear, activePlan, tradeStatus, evaluate, clearActivePlan, resetAll } = useAnalysis();

  // Manual price is only required when no auto provider covers the symbol AND no API key
  const needsManualPrice = needsApiKey && !settings.get('twelveDataKey') && !canAutoFetch(sym);

  useEffect(() => {
    setApiKeyNeeded(needsApiKey && !settings.get('twelveDataKey') && !canAutoFetch(sym));
  }, [needsApiKey, sym]);

  // ── Analyze handler ──
  const handleAnalyze = useCallback(async () => {
    // Clear previous active plan when starting a new analysis
    clear();
    clearActivePlan();

    if (needsManualPrice) {
      const { valid, reason } = validateManualPrice(manualPrice);
      if (!valid) { alert(reason); return; }
      const mp = parseFloat(manualPrice);
      await refetch(mp);
    } else if (!md) {
      await refetch();
    } else {
      // We already have market data — re-run analysis with current data
      run(sym, md, analysisType, mode, smt);
    }
  }, [needsManualPrice, manualPrice, md, refetch, clear, clearActivePlan, run, sym, analysisType, mode, smt]);

  // Auto-run analysis when fresh data arrives (and no active plan yet)
  useEffect(() => {
    if (md && !dataLoading && !running && !activePlan) {
      run(sym, md, analysisType, mode, smt);
    }
  }, [md]); // eslint-disable-line

  // ── Trade Manager: re-evaluate active plan on every market data update ──
  useEffect(() => {
    if (md && activePlan) {
      const evaluation = evaluate(md);
      if (evaluation) setLastTradeUpdate(Date.now());
    }
  }, [md]); // eslint-disable-line

  // ── When the active plan is invalidated, prompt a new analysis ──
  const handleNewAnalysisAfterInvalidation = useCallback(() => {
    resetAll();
    refetch();
  }, [resetAll, refetch]);

  const handleApiKeySaved = () => {
    setApiKeyNeeded(false);
    refetch();
  };

  const isLoading = dataLoading || running;

  // Refresh handler: manual refresh button now just re-fetches data;
  // the trade manager re-evaluates automatically via the effect above.
  const handleRefresh = useCallback(() => {
    // Don't clear the active plan — refresh only re-fetches market data
    // and the trade manager re-evaluates against it.
    refetch();
  }, [refetch]);

  return (
    <div style={{ maxWidth: 660, margin: '0 auto', padding: '14px 12px 28px' }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div>
          <div style={{ fontSize: 22, fontWeight: 900, letterSpacing: 4, color: C.text, lineHeight: 1 }}>
            APEX <span style={{ fontSize: 11, color: C.green, letterSpacing: 1, fontWeight: 400 }}>v7</span>
          </div>
          <div style={{ fontSize: 8, color: C.muted, letterSpacing: 2.5, marginTop: 2 }}>
            {t('home_sub')}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <div style={{
            background: `${C.green}15`, border: `1px solid ${C.green}35`,
            borderRadius: 6, padding: '4px 8px', fontSize: 8,
            color: C.green, fontFamily: FONT.sans, fontWeight: 700, letterSpacing: 1.5,
          }}>
            {t('app_version_chip')}
          </div>
          <button onClick={onSettings}
            style={{
              background: C.card, border: `1px solid ${C.border}`, borderRadius: 8,
              padding: '7px 12px', color: C.muted, fontSize: 12, cursor: 'pointer',
              transition: 'color .15s',
            }}>
            ⚙
          </button>
        </div>
      </div>

      {/* Session Strip */}
      <SessionStrip />

      {/* API Key Setup (if needed) */}
      {apiKeyNeeded && (
        <ApiSetup sym={sym} onSaved={handleApiKeySaved} />
      )}

      {/* Control Panel */}
      <ControlPanel
        sym={sym}              setSym={v => { setSym(v); resetAll(); }}
        analysisType={analysisType} setAnalysisType={setAnalysisType}
        mode={mode}            setMode={setMode}
        smt={smt}              setSMT={setSMT}
        ctx={ctx}              setCtx={setCtx}
        manualPrice={manualPrice}  setManualPrice={setManualPrice}
        showPriceInput={needsManualPrice}
        loading={isLoading}
        onAnalyze={handleAnalyze}
      />

      {/* Data Error */}
      {dataError && (
        <div style={{
          background: `${C.red}10`, border: `1px solid ${C.red}30`,
          borderRadius: 9, padding: '11px 13px', marginBottom: 13,
          fontSize: 12, color: C.red, fontFamily: FONT.sans,
        }}>
          ⚠ {dataError}
        </div>
      )}

      {/* Live Data Status */}
      {(md || dataLoading) && (
        <DataBar md={md} loading={dataLoading} silentLoading={silentLoading} onRefresh={handleRefresh} />
      )}

      {/* Trade Manager — appears once an active plan exists */}
      {activePlan && (
        <div style={{ marginBottom: 13 }}>
          <TradeManagerPanel
            activePlan={activePlan}
            tradeStatus={tradeStatus}
            md={md}
            lastUpdated={lastTradeUpdate}
            onNewAnalysis={handleNewAnalysisAfterInvalidation}
          />
        </div>
      )}

      {/* Trading Plan / Analysis Result */}
      {result && !running && (
        <ResultPanel result={result} warnings={warnings} sym={sym} />
      )}

      {/* Empty state */}
      {!isLoading && !result && !dataError && !apiKeyNeeded && (
        <div style={{ textAlign: 'center', padding: '36px 0', color: C.muted }}>
          <div style={{ fontSize: 40, marginBottom: 12, opacity: 0.2 }}>▲</div>
          <div style={{ fontSize: 12, fontFamily: FONT.sans, lineHeight: 1.9, maxWidth: 320, margin: '0 auto' }}>
            {t('empty_hint_1')} <strong style={{ color: C.cyan }}>{t('ctrl_analyze')}</strong> {t('empty_hint_2')}<br />
            <span style={{ fontSize: 11, color: C.green }}>{t('empty_unlimited')}</span>
          </div>
        </div>
      )}
    </div>
  );
}
