import { useEffect, useState } from 'react';
import telegram from '../services/telegram.js';

/**
 * Hook: Telegram WebApp integration.
 * Initializes the Mini App and exposes user/theme info.
 */
export function useTelegram() {
  const [user,   setUser]   = useState(null);
  const [theme,  setTheme]  = useState('dark');
  const [inited, setInited] = useState(false);

  useEffect(() => {
    telegram.init();
    setUser(telegram.getUser());
    setTheme(telegram.getColorScheme());
    setInited(true);

    // Listen for theme changes
    const tg = window.Telegram?.WebApp;
    if (tg) {
      tg.onEvent?.('themeChanged', () => setTheme(telegram.getColorScheme()));
    }
  }, []);

  return {
    user,
    theme,
    inited,
    isAvailable:  telegram.isAvailable,
    platform:     telegram.getPlatform(),
    haptic:       telegram.haptic.bind(telegram),
    showAlert:    telegram.showAlert.bind(telegram),
    safeArea:     telegram.getSafeArea(),
  };
}
