/**
 * APEX i18n Translations
 * Two supported languages: English (en) and Arabic (ar).
 *
 * Trading terminology (BUY, SELL, Entry, Stop Loss, Take Profit,
 * Break Even, BOS, MSS, FVG, Order Block) is intentionally kept in
 * English across both locales, per project spec.
 */

export const LANGS = {
  en: { label: 'English', dir: 'ltr', flag: 'EN' },
  ar: { label: 'العربية',  dir: 'rtl', flag: 'AR' },
};

export const T = {
  /* ── Top bar / branding ── */
  brand_tagline:        { en: 'INSTITUTIONAL AI ANALYST', ar: 'محلل مؤسسي ذكي' },
  brand_engine_chip:    { en: 'SMC · ICT · ∞',            ar: 'SMC · ICT · ∞' },

  /* ── Home header ── */
  app_version_chip:     { en: '∞ UNLIMITED',              ar: '∞ غير محدود' },
  home_sub:             { en: 'INSTITUTIONAL ANALYST · UNLIMITED', ar: 'محلل مؤسسي · غير محدود' },
  settings_btn:         { en: 'Settings',                 ar: 'الإعدادات' },

  /* ── Empty state ── */
  empty_hint_1:         { en: 'Press',                    ar: 'اضغط' },
  empty_hint_2:         { en: 'for instant institutional-grade SMC/ICT analysis.', ar: 'لتحليل مؤسسي فوري بنهج SMC/ICT.' },
  empty_unlimited:      { en: '∞ No rate limits · No API costs · Unlimited', ar: '∞ بلا حدود · بلا تكاليف · غير محدود' },

  /* ── Session strip ── */
  session_kill_zone:    { en: '🎯 KILL ZONE',             ar: '🎯 منطقة القتل' },
  session_label:        { en: '🕐 Session',                ar: '🕐 الجلسة' },
  session_off_hours:    { en: 'Off-Hours',                ar: 'خارج الجلسات' },
  session_weekend:      { en: '⚠ Weekend',                ar: '⚠ عطلة نهاية الأسبوع' },

  /* ── Control panel ── */
  ctrl_market:          { en: 'Market Symbol',            ar: 'رمز السوق' },
  ctrl_market_ph:       { en: 'XAUUSD, EURUSD, BTCUSD…',  ar: 'XAUUSD، EURUSD، BTCUSD…' },
  ctrl_manual_price:    { en: 'Current Price',            ar: 'السعر الحالي' },
  ctrl_manual_ph:       { en: 'Enter current market price…', ar: 'أدخل سعر السوق الحالي…' },
  ctrl_manual_hint:     { en: '✓ Enter price from your broker terminal for accurate levels.', ar: '✓ أدخل السعر من منصة الوسيط للحصول على مستويات دقيقة.' },
  ctrl_analysis_type:   { en: 'Analysis Type',            ar: 'نوع التحليل' },
  ctrl_mode:            { en: 'Risk Mode',                ar: 'وضع المخاطرة' },
  ctrl_smt:             { en: 'SMT Pair',                 ar: 'زوج SMT' },
  ctrl_smt_ph:          { en: 'e.g. DXY, SILVER…',        ar: 'مثال: DXY، الفضة…' },
  ctrl_context:         { en: 'Context',                  ar: 'السياق' },
  ctrl_context_ph:      { en: 'e.g. CPI today…',          ar: 'مثال: بيانات CPI اليوم…' },
  ctrl_analyze:         { en: '▶  ANALYZE MARKET',        ar: '▶  تحليل السوق' },
  ctrl_analyzing:       { en: 'Analyzing market…',        ar: 'جارٍ تحليل السوق…' },

  /* ── Analysis types ── */
  at_scalping:          { en: 'Scalping',                 ar: 'سكالبينج' },
  at_scalping_sub:      { en: 'M1 + M5',                  ar: 'M1 + M5' },
  at_intraday:          { en: 'Intraday',                 ar: 'داخل اليوم' },
  at_intraday_sub:      { en: 'M15 + H1',                 ar: 'M15 + H1' },
  at_swing:             { en: 'Swing',                    ar: 'سوينج' },
  at_swing_sub:         { en: 'H4 + Daily',               ar: 'H4 + يومي' },
  at_auto:              { en: 'Auto',                     ar: 'تلقائي' },
  at_auto_sub:          { en: 'Smart pick',               ar: 'اختيار ذكي' },

  /* ── Risk modes ── */
  mode_conservative:    { en: 'Conservative',             ar: 'متحفظ' },
  mode_conservative_sub:{ en: 'Fewer · Stronger (80+)',   ar: 'أقل · أقوى (80+)' },
  mode_balanced:        { en: 'Balanced',                 ar: 'متوازن' },
  mode_balanced_sub:    { en: 'Default (70+)',            ar: 'افتراضي (70+)' },
  mode_aggressive:      { en: 'Aggressive',               ar: 'هجومي' },
  mode_aggressive_sub:  { en: 'More Signals (60+)',       ar: 'إشارات أكثر (60+)' },

  /* ── Data bar ── */
  data_live:            { en: 'LIVE',                     ar: 'مباشر' },
  data_just_now:        { en: 'just now',                 ar: 'الآن' },
  data_ago:             { en: 'ago',                      ar: 'منذ' },
  data_fetching:        { en: 'Fetching live data…',      ar: 'جارٍ جلب البيانات المباشرة…' },
  data_refresh:         { en: '↺ REFRESH',                ar: '↺ تحديث' },

  /* ── API setup ── */
  api_required:         { en: 'API Key Required',         ar: 'مطلوب مفتاح API' },
  api_explainer_1:      { en: 'To analyze',               ar: 'لتحليل' },
  api_explainer_2:      { en: 'with live data, a free',   ar: 'بالبيانات المباشرة، يلزم' },
  api_explainer_3:      { en: 'Twelve Data API key',      ar: 'مفتاح Twelve Data مجاني' },
  api_explainer_4:      { en: 'is needed.',               ar: '.' },
  api_get_free:         { en: 'Get your free key:',       ar: 'احصل على مفتاحك المجاني:' },
  api_step_1:           { en: '1. Visit',                 ar: '١. قم بزيارة' },
  api_step_2:           { en: '2. Sign up (free) → Dashboard → Copy your API Key', ar: '٢. سجّل (مجاني) ← لوحة التحكم ← انسخ مفتاح API' },
  api_tier_note:        { en: 'Free tier: 800 requests/day · Forex, Gold, Indices · No credit card', ar: 'الباقة المجانية: ٨٠٠ طلب/يوم · فوركس، ذهب، مؤشرات · بدون بطاقة ائتمان' },
  api_paste_ph:         { en: 'Paste your Twelve Data API key here…', ar: 'الصق مفتاح Twelve Data API هنا…' },
  api_save:             { en: 'SAVE',                     ar: 'حفظ' },
  api_saved:            { en: '✓ API key verified and saved', ar: '✓ تم التحقق من المفتاح وحفظه' },
  api_invalid:          { en: '⚠ Invalid API key',        ar: '⚠ مفتاح API غير صالح' },
  api_privacy:          { en: '🔒 Key stored locally on your device only · Never sent to any third party', ar: '🔒 المفتاح يُحفظ على جهازك فقط · لا يُرسل لأي طرف ثالث' },
  api_alt:              { en: 'Alternative: Use manual price input below.', ar: 'بديل: استخدم إدخال السعر يدويًا بالأسفل.' },

  /* ── Result / plan ── */
  res_symbol:           { en: 'Symbol',                   ar: 'الرمز' },
  res_bias:             { en: 'Bias',                     ar: 'الانحياز' },
  res_strength:         { en: 'Strength',                 ar: 'القوة' },
  res_risk:             { en: 'Risk',                     ar: 'المخاطرة' },
  res_confidence:       { en: 'CONFIDENCE',               ar: 'الثقة' },
  res_no_trade:         { en: 'NO TRADE',                 ar: 'لا تتداول' },
  res_price_analyzed:   { en: 'Price analyzed:',          ar: 'السعر المحلل:' },
  res_trade_direction:  { en: 'Trade Direction',          ar: 'اتجاه الصفقة' },
  res_entry:            { en: 'Entry',                    ar: 'الدخول' },
  res_entry_zone:       { en: 'Entry Zone',               ar: 'منطقة الدخول' },
  res_best_entry:       { en: 'Best entry:',              ar: 'أفضل دخول:' },
  res_stop_loss:        { en: 'Stop Loss',                ar: 'Stop Loss' },
  res_break_even:       { en: 'Break Even',               ar: 'Break Even' },
  res_take_profit:      { en: 'Take Profit',              ar: 'Take Profit' },
  res_invalidation:     { en: 'Invalidation',             ar: 'الإلغاء' },
  res_reasoning:        { en: 'Trade Reasoning',          ar: 'مبرر الصفقة' },
  res_management:       { en: 'Trade Management',         ar: 'إدارة الصفقة' },
  res_analyzed_price:   { en: 'Analyzed Price',           ar: 'السعر المحلل' },

  /* ── Report sections (institutional) ── */
  sec_market_bias:      { en: 'Market Bias',              ar: 'انحياز السوق' },
  sec_market_structure: { en: 'Market Structure',         ar: 'بنية السوق' },
  sec_liquidity:        { en: 'Liquidity',                ar: 'السيولة' },
  sec_supply_demand:    { en: 'Supply & Demand',          ar: 'العرض والطلب' },
  sec_entry_logic:      { en: 'Entry Logic',              ar: 'منطق الدخول' },
  sec_risk_assessment:  { en: 'Risk Assessment',          ar: 'تقييم المخاطر' },
  sec_trade_plan:       { en: 'Trade Plan',               ar: 'خطة الصفقة' },
  sec_trade_management: { en: 'Trade Management',         ar: 'إدارة الصفقة' },
  sec_invalidation:     { en: 'Invalidation',             ar: 'شروط الإلغاء' },
  sec_methodology:      { en: 'Methodology Scores',       ar: 'درجات المنهجية' },
  sec_statistics:       { en: 'Trade Statistics',         ar: 'إحصائيات الصفقة' },

  /* ── Phase 3: New sections ── */
  sec_trade_summary:    { en: 'Trade Summary',            ar: 'ملخص الصفقة' },
  sec_trade_card:       { en: 'Trade Card',               ar: 'بطاقة الصفقة' },
  sec_alt_scenario:     { en: 'Alternative Scenario',     ar: 'السيناريو البديل' },
  sec_confidence_break: { en: 'Confidence Breakdown',     ar: 'تفصيل الثقة' },
  sec_why_not:          { en: 'Why NOT the Opposite?',    ar: 'لماذا لا الصفقة المعاكسة؟' },
  sec_trade_grade:      { en: 'Institutional Trade Grade',ar: 'التصنيف المؤسسي للصفقة' },

  /* ── Structured card Part A labels ── */
  fld_bias:             { en: 'Bias',                     ar: 'الانحياز' },
  fld_bos:              { en: 'BOS',                      ar: 'BOS' },
  fld_mss:              { en: 'MSS',                      ar: 'MSS' },
  fld_trend:            { en: 'Trend',                    ar: 'الاتجاه' },
  fld_quality:          { en: 'Quality',                  ar: 'الجودة' },
  fld_bsl:              { en: 'Buy-Side Liq',             ar: 'سيولة الشراء' },
  fld_ssl:              { en: 'Sell-Side Liq',            ar: 'سيولة البيع' },
  fld_sweep:            { en: 'Sweep',                    ar: 'اكتساح' },
  fld_target:           { en: 'Target',                   ar: 'الهدف' },
  fld_ob:               { en: 'Order Block',              ar: 'Order Block' },
  fld_fvg:              { en: 'FVG',                      ar: 'FVG' },
  fld_eq:               { en: 'Equilibrium',              ar: 'نقطة التعادل' },
  fld_zone_loc:         { en: 'Zone Location',            ar: 'موقع المنطقة' },
  fld_entry_type:       { en: 'Entry Type',               ar: 'نوع الدخول' },
  fld_confirm:          { en: 'Confirmation',             ar: 'التأكيد' },
  fld_sl_dist:          { en: 'SL Distance',              ar: 'مسافة Stop Loss' },
  fld_rr:               { en: 'R:R',                      ar: 'العائد:المخاطرة' },
  fld_session_risk:     { en: 'Session Risk',             ar: 'مخاطرة الجلسة' },
  fld_spread_risk:      { en: 'Spread Risk',              ar: 'مخاطرة السبريد' },
  fld_news_risk:        { en: 'News Risk',                ar: 'مخاطرة الأخبار' },
  fld_phase1:           { en: 'Phase 1: Pre-TP1',         ar: 'المرحلة 1: قبل TP1' },
  fld_phase2:           { en: 'Phase 2: TP1 → TP2',       ar: 'المرحلة 2: TP1 ← TP2' },
  fld_phase3:           { en: 'Phase 3: Post-TP2',        ar: 'المرحلة 3: بعد TP2' },
  fld_summary:          { en: 'Quick Summary',            ar: 'ملخص سريع' },
  fld_explanation:      { en: 'Professional Explanation', ar: 'الشرح المهني' },
  fld_reasons:          { en: 'Reasons',                  ar: 'الأسباب' },

  /* ── Structured card values ── */
  val_confirmed:        { en: 'Confirmed',                ar: 'مؤكد' },
  val_not_confirmed:    { en: 'Not Confirmed',            ar: 'غير مؤكد' },
  val_higher_highs:     { en: 'Higher Highs',             ar: 'قمة صاعدة' },
  val_lower_highs:      { en: 'Lower Highs',              ar: 'قمة هابطة' },
  val_higher_lows:      { en: 'Higher Lows',              ar: 'قاع صاعد' },
  val_lower_lows:       { en: 'Lower Lows',               ar: 'قاع هابط' },
  val_respected:        { en: 'Respected',                ar: 'محترم' },
  val_violated:         { en: 'Violated',                 ar: 'مخترق' },
  val_present:          { en: 'Present',                  ar: 'موجود' },
  val_absent:           { en: 'Absent',                   ar: 'غير موجود' },
  val_premium:          { en: 'Premium',                  ar: 'مرتفع' },
  val_discount:         { en: 'Discount',                 ar: 'منخفض' },
  val_equilibrium:      { en: 'Equilibrium',              ar: 'تعادل' },
  val_limit:            { en: 'Limit Order',              ar: 'أمر معلق' },
  val_low:              { en: 'Low',                      ar: 'منخفض' },
  val_medium:           { en: 'Medium',                   ar: 'متوسط' },
  val_high:             { en: 'High',                     ar: 'مرتفع' },
  val_yes:              { en: 'Yes',                      ar: 'نعم' },
  val_no:               { en: 'No',                       ar: 'لا' },

  /* ── Trade Grade ── */
  grade_label:          { en: 'Trade Grade',              ar: 'تصنيف الصفقة' },
  grade_quality:        { en: 'Institutional Quality',    ar: 'الجودة المؤسسية' },
  grade_risk_rating:    { en: 'Risk Rating',              ar: 'تقييم المخاطرة' },
  grade_category:       { en: 'Setup Category',           ar: 'فئة النمط' },
  q_excellent:          { en: 'Excellent',                ar: 'ممتاز' },
  q_strong:             { en: 'Strong',                   ar: 'قوي' },
  q_good:               { en: 'Good',                     ar: 'جيد' },
  q_moderate:           { en: 'Moderate',                 ar: 'متوسط' },
  q_weak:               { en: 'Weak',                     ar: 'ضعيف' },
  cat_trend_continuation: { en: 'Trend Continuation',     ar: 'استمرار الاتجاه' },
  cat_trend_reversal:   { en: 'Trend Reversal',           ar: 'انعكاس الاتجاه' },
  cat_pullback:         { en: 'Pullback Entry',           ar: 'دخول تصحيحي' },
  cat_breakout:         { en: 'Breakout Entry',           ar: 'دخول اختراق' },
  cat_range:            { en: 'Range Setup',              ar: 'نمط نطاق' },

  /* ── Confidence Breakdown ── */
  cb_total:             { en: 'Total',                    ar: 'الإجمالي' },
  cb_market_structure:  { en: 'Market Structure',         ar: 'بنية السوق' },
  cb_liquidity:         { en: 'Liquidity',                ar: 'السيولة' },
  cb_supply_demand:     { en: 'Supply & Demand',          ar: 'العرض والطلب' },
  cb_order_block:       { en: 'Order Block',              ar: 'Order Block' },
  cb_fvg:               { en: 'Fair Value Gap',           ar: 'FVG' },
  cb_momentum:          { en: 'Momentum',                 ar: 'الزخم' },
  cb_volume:            { en: 'Volume',                   ar: 'الحجم' },
  cb_session_timing:    { en: 'Session Timing',           ar: 'توقيت الجلسة' },

  /* ── Methodology expandable ── */
  meth_tap_expand:      { en: 'Tap to view reasoning',    ar: 'اضغط لعرض الأسباب' },
  meth_tap_collapse:    { en: 'Tap to collapse',          ar: 'اضغط للطي' },

  /* ── Alternative Scenario ── */
  alt_primary:          { en: 'Primary Scenario',         ar: 'السيناريو الرئيسي' },
  alt_alternative:      { en: 'Alternative Scenario',     ar: 'السيناريو البديل' },
  alt_probability:      { en: 'Probability',              ar: 'الاحتمالية' },
  alt_conditions:       { en: 'Conditions for Alternative to Become Valid', ar: 'شروط صحة السيناريو البديل' },

  /* ── Why NOT the opposite ── */
  wno_intro:            { en: 'setup rejected because:',  ar: 'تم رفض النمط لأن:' },
  wno_title_buy:        { en: 'Why NOT Buy?',             ar: 'لماذا لا الشراء؟' },
  wno_title_sell:       { en: 'Why NOT Sell?',            ar: 'لماذا لا البيع؟' },

  /* ── Trade phases ── */
  phase_waiting:        { en: 'Waiting for Entry',        ar: 'بانتظار الدخول' },
  phase_triggered:      { en: 'Entry Triggered',          ar: 'تم تفعيل الدخول' },
  phase_active:         { en: 'Trade Active',             ar: 'الصفقة نشطة' },
  phase_tp1:            { en: 'TP1 Reached',              ar: 'تحقق TP1' },
  phase_be:             { en: 'Break Even Active',        ar: 'Break Even فعال' },
  phase_trailing:       { en: 'Trailing Stop Active',     ar: 'التريلينج ستوب فعال' },
  phase_completed:      { en: 'Trade Completed',          ar: 'اكتملت الصفقة' },
  phase_invalidated:    { en: 'Trade Invalidated',        ar: 'تم إلغاء الصفقة' },
  phase_progress:       { en: 'Trade Progress',           ar: 'تقدم الصفقة' },

  /* ── Trade manager institutional reasoning ── */
  tm_reason_header:     { en: 'Institutional Reasoning',  ar: 'التفسير المؤسسي' },
  tm_trade_remains:     { en: 'Trade remains valid because:', ar: 'الصفقة لا تزال صالحة لأن:' },
  tm_exit_because:      { en: 'Exit recommended because:',ar: 'يُوصى بالخروج لأن:' },
  tm_be_because:        { en: 'Move to Break Even because:', ar: 'انتقل للتعادل لأن:' },
  tm_partial_because:   { en: 'Partial profit because:',  ar: 'جني أرباح جزئي لأن:' },
  tm_trail_because:     { en: 'Activate trailing stop because:', ar: 'فعّل التريلينج لأن:' },
  tm_invalidated_because: { en: 'Trade invalidated because:', ar: 'تم إلغاء الصفقة لأن:' },
  tm_hold_because:      { en: 'Hold because:',            ar: 'انتظر لأن:' },

  /* ── Stat labels ── */
  stat_rr:              { en: 'Risk/Reward',              ar: 'العائد/المخاطرة' },
  stat_win_prob:        { en: 'Win Probability',          ar: 'احتمالية النجاح' },
  stat_timeframe:       { en: 'Timeframe',                ar: 'الإطار الزمني' },
  stat_hold_time:       { en: 'Hold Time',                ar: 'مدة الاحتفاظ' },
  stat_direction:       { en: 'Direction',                ar: 'الاتجاه' },

  /* ── Trade Manager ── */
  tm_title:             { en: 'Live Trade Manager',       ar: 'مدير الصفقة المباشر' },
  tm_subtitle:          { en: 'Monitors your active setup in real time', ar: 'يراقب خطتك النشطة لحظيًا' },
  tm_current_status:    { en: 'Current Status',           ar: 'الحالة الحالية' },
  tm_current_price:     { en: 'Current Price',            ar: 'السعر الحالي' },
  tm_distance_entry:    { en: 'Distance to Entry',        ar: 'المسافة للدخول' },
  tm_pnl:               { en: 'Current P/L',              ar: 'الربح/الخسارة الحالية' },
  tm_confidence:        { en: 'Confidence',               ar: 'الثقة' },
  tm_recommended:       { en: 'Recommended Action',       ar: 'الإجراء الموصى' },
  tm_last_updated:      { en: 'Last Updated',             ar: 'آخر تحديث' },
  tm_no_active:         { en: 'No active trade plan. Run an analysis to begin tracking.', ar: 'لا توجد خطة نشطة. أجرِ تحليلاً لبدء التتبع.' },
  tm_run_analysis:      { en: 'Run an analysis to begin tracking', ar: 'أجرِ تحليلاً لبدء التتبع' },
  tm_plan_invalidated:  { en: 'Plan invalidated — Run new analysis', ar: 'تم إلغاء الخطة — أجرِ تحليلاً جديدًا' },

  /* ── Trade manager statuses ── */
  ts_still_valid:       { en: 'Still Valid',              ar: 'لا تزال صالحة' },
  ts_hold:              { en: 'Hold Position',            ar: 'احتفظ بالمركز' },
  ts_increase_conf:     { en: 'Increase Confidence',      ar: 'ارتفاع الثقة' },
  ts_reduce_conf:       { en: 'Reduce Confidence',        ar: 'انخفاض الثقة' },
  ts_move_be:           { en: 'Move Stop Loss to BE',     ar: 'انقل Stop Loss للتعادل' },
  ts_partial_profit:    { en: 'Partial Profit',           ar: 'جني أرباح جزئي' },
  ts_trailing_stop:     { en: 'Activate Trailing Stop',   ar: 'فعّل التريلينج ستوب' },
  ts_exit:              { en: 'Exit Trade',               ar: 'اخرج من الصفقة' },
  ts_invalidated:       { en: 'Trade Invalidated',        ar: 'تم إلغاء الصفقة' },

  /* ── Refresh / footer ── */
  refresh_checking:     { en: 'Checking trade…',          ar: 'جارٍ فحص الصفقة…' },
  footer_note:          { en: 'APEX — Rule-based SMC/ICT engine · Educational use only', ar: 'APEX — محرك SMC/ICT قائم على القواعد · للاستخدام التعليمي فقط' },
  footer_data:          { en: 'Data:',                    ar: 'المصدر:' },

  /* ── Settings ── */
  set_back:             { en: '← Back',                   ar: '→ رجوع' },
  set_title:            { en: 'Settings',                 ar: 'الإعدادات' },
  set_section_data:     { en: 'Data Sources',             ar: 'مصادر البيانات' },
  set_section_broker:   { en: 'Broker Calibration',      ar: 'معايرة الوسيط' },
  set_section_analysis: { en: 'Analysis',                 ar: 'التحليل' },
  set_section_lang:     { en: 'Language',                 ar: 'اللغة' },
  set_section_refresh:  { en: 'Data Refresh',             ar: 'تحديث البيانات' },
  set_twelve_key:       { en: 'Twelve Data API Key',      ar: 'مفتاح Twelve Data API' },
  set_offset_label:     { en: 'Price Offset (broker vs provider)', ar: 'فرق السعر (الوسيط مقابل المصدر)' },
  set_offset_ph:        { en: 'e.g. +0.35 or -0.20',      ar: 'مثال: +0.35 أو -0.20' },
  set_offset_apply:     { en: 'APPLY',                    ar: 'تطبيق' },
  set_offset_curr:      { en: 'Current offset:',          ar: 'الفرق الحالي:' },
  set_offset_hint:      { en: 'If your broker shows 3350.60 but provider shows 3350.25, set offset to +0.35', ar: 'إذا أظهر الوسيط 3350.60 والمصدر 3350.25، اضبط الفرق إلى +0.35' },
  set_default_sym:      { en: 'Default Symbol',           ar: 'الرمز الافتراضي' },
  set_default_sym_sub:  { en: 'Symbol loaded on startup', ar: 'الرمز المحمّل عند الإقلاع' },
  set_default_at:       { en: 'Default Analysis Type',    ar: 'نوع التحليل الافتراضي' },
  set_default_mode:     { en: 'Default Risk Mode',        ar: 'وضع المخاطرة الافتراضي' },
  set_lang_sub:         { en: 'Persists between sessions', ar: 'يُحفظ بين الجلسات' },
  set_auto_refresh:     { en: 'Auto-Refresh',             ar: 'تحديث تلقائي' },
  set_auto_refresh_sub: { en: 'Monitor active trade in background', ar: 'راقب الصفقة النشطة في الخلفية' },
  set_refresh_interval: { en: 'Refresh Interval',         ar: 'فترة التحديث' },
  set_refresh_sub:      { en: 'Seconds between trade checks', ar: 'ثوانٍ بين فحوصات الصفقة' },
  set_app_info:         { en: 'APEX Institutional Analyst · v7.0', ar: 'محلل APEX المؤسسي · v7.0' },
  set_app_sub:          { en: 'Rule-based SMC/ICT engine · Zero AI · Educational use only', ar: 'محرك SMC/ICT قائم على القواعد · بدون ذكاء اصطناعي · للاستخدام التعليمي فقط' },

  /* ── Misc ── */
  notrade_weekend:      { en: 'Forex and commodity markets close on weekends. No valid institutional setups available. Next opportunity at Monday 08:00 UTC (London open).', ar: 'أسواق الفوركس والسلع مغلقة في عطلة نهاية الأسبوع. لا توجد فرص مؤسسية صالحة. الفرصة القادمة يوم الإثنين ٠٨:00 UTC (افتتاح لندن).' },
  err_data:             { en: 'Failed to fetch market data', ar: 'فشل في جلب بيانات السوق' },
  err_unknown_sym:      { en: 'Unknown symbol. Please use a valid forex, gold, crypto, or index symbol.', ar: 'رمز غير معروف. استخدم رمز فوركس أو ذهب أو عملة رقمية أو مؤشر صالح.' },
  err_no_price:         { en: 'Invalid price. Please check your input.', ar: 'سعر غير صالح. تحقق من المدخل.' },
};

/** Get translation. Trading-specific terms (BUY, SELL, etc.) stay in English. */
export function tr(key, lang = 'en', vars = {}) {
  const entry = T[key];
  if (!entry) return key;
  let s = entry[lang] ?? entry.en ?? key;
  for (const [k, v] of Object.entries(vars)) {
    s = s.replace(new RegExp(`\\{${k}\\}`, 'g'), v);
  }
  return s;
}
