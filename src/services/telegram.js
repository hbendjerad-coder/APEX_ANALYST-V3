/**
 * APEX Telegram Service
 * Full integration with the Telegram WebApp SDK.
 */

const tg = typeof window !== 'undefined' ? window.Telegram?.WebApp : null;

const telegram = {
  /** Whether running inside Telegram */
  isAvailable: !!tg,

  /** Initialize the Mini App */
  init() {
    if (!tg) return;
    tg.ready();
    tg.expand();
    tg.enableClosingConfirmation();
    // Set header color to match APEX theme
    try { tg.setHeaderColor('#0B1422'); } catch { /* unsupported */ }
    try { tg.setBackgroundColor('#070E1A'); } catch { /* unsupported */ }
  },

  /** Current Telegram user (or null) */
  getUser() {
    return tg?.initDataUnsafe?.user ?? null;
  },

  /** Current color scheme: 'dark' | 'light' */
  getColorScheme() {
    return tg?.colorScheme ?? 'dark';
  },

  /** Telegram theme params */
  getTheme() {
    return tg?.themeParams ?? {};
  },

  /** Is dark mode */
  isDark() {
    return (tg?.colorScheme ?? 'dark') === 'dark';
  },

  /** Show native Telegram back button */
  showBackButton(callback) {
    if (!tg?.BackButton) return;
    tg.BackButton.show();
    tg.BackButton.onClick(callback);
  },

  /** Hide back button */
  hideBackButton() {
    if (!tg?.BackButton) return;
    tg.BackButton.hide();
  },

  /** Haptic feedback */
  haptic(type = 'impact', style = 'light') {
    if (!tg?.HapticFeedback) return;
    if (type === 'impact')      tg.HapticFeedback.impactOccurred(style);
    if (type === 'notification') tg.HapticFeedback.notificationOccurred(style);
    if (type === 'selection')    tg.HapticFeedback.selectionChanged();
  },

  /** Show native popup */
  showPopup(title, message, buttons = [{ type: 'ok' }]) {
    if (!tg?.showPopup) { alert(message); return; }
    tg.showPopup({ title, message, buttons });
  },

  /** Show native alert */
  showAlert(message, cb) {
    if (!tg?.showAlert) { alert(message); cb?.(); return; }
    tg.showAlert(message, cb);
  },

  /** Main button */
  mainButton: {
    show(text, callback, color = '#00D4FF') {
      if (!tg?.MainButton) return;
      tg.MainButton.setText(text);
      tg.MainButton.color = color;
      tg.MainButton.show();
      tg.MainButton.onClick(callback);
    },
    hide() {
      if (!tg?.MainButton) return;
      tg.MainButton.hide();
    },
    setLoading(v) {
      if (!tg?.MainButton) return;
      v ? tg.MainButton.showProgress() : tg.MainButton.hideProgress();
    },
  },

  /** Safe area insets */
  getSafeArea() {
    return {
      top:    tg?.safeAreaInset?.top    ?? 0,
      bottom: tg?.safeAreaInset?.bottom ?? 0,
      left:   tg?.safeAreaInset?.left   ?? 0,
      right:  tg?.safeAreaInset?.right  ?? 0,
    };
  },

  /** Platform: 'android' | 'ios' | 'web' */
  getPlatform() {
    return tg?.platform ?? 'web';
  },

  /** App version */
  getVersion() {
    return tg?.version ?? '0';
  },

  /** Close the Mini App */
  close() {
    tg?.close();
  },
};

export default telegram;
