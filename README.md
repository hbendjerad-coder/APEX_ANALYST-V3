# APEX Institutional Analyst — Telegram Mini App

**Rule-based SMC/ICT trading analysis engine. Zero AI. Zero rate limits. Unlimited analyses.**

---

## ✅ Features

- **Pure JavaScript Analysis Engine** — SMC, ICT, Liquidity, OB, FVG, Kill Zones, Session analysis
- **Zero AI / Zero LLM** — Fully deterministic, no API costs
- **Unlimited Analyses** — No rate limits, no quotas
- **Live Market Data** — Binance (crypto, free) + Twelve Data (forex/gold, free key)
- **Telegram Mini App** — Full Telegram WebApp SDK integration
- **Broker Offset Calibration** — Match your broker's exact prices
- **Reality Check Engine** — Validates all trade levels automatically
- **Progressive Web App** — Works on desktop, mobile, Telegram

---

## 🚀 Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:5173`

---

## 📦 Production Build

```bash
npm run build
```

Deploy the `dist/` folder to Vercel, Netlify, or any static host.

---

## 🔗 Telegram Mini App Setup

1. Deploy to Vercel (connect GitHub repo → Vercel auto-deploys)
2. Open `@BotFather` in Telegram
3. `/newbot` → create bot
4. `/mybots` → Edit Bot → Bot Settings → Menu Button → Edit Menu Button URL
5. Paste your Vercel deployment URL
6. Done — open the bot and tap the menu button

---

## 📊 Market Data

| Symbol Type | Provider | API Key Required |
|-------------|----------|-----------------|
| BTCUSD, ETHUSD, BNBUSD, SOLUSD... | Binance | ❌ Free |
| XAUUSD, EURUSD, GBPUSD, NAS100... | Twelve Data | ✅ Free at twelvedata.com |

**Get Twelve Data key:** [twelvedata.com](https://twelvedata.com) → Sign up → Dashboard → Copy API key  
Free tier: 800 requests/day, 8/minute — sufficient for active trading.

---

## 🏗️ Architecture

```
src/
├── services/
│   ├── analysisEngine.js   ← Pure JS SMC/ICT engine (zero deps)
│   ├── marketProvider.js   ← Abstract data layer
│   ├── binance.js          ← Binance public API
│   ├── twelveData.js       ← Twelve Data API
│   ├── validation.js       ← Data validation
│   ├── realityCheck.js     ← Trade level validation
│   ├── telegram.js         ← Telegram WebApp SDK
│   ├── storage.js          ← LocalStorage manager
│   └── settings.js         ← User settings
├── hooks/
│   ├── useMarketData.js    ← Data fetching + caching
│   ├── useAnalysis.js      ← Analysis runner
│   ├── useTelegram.js      ← Telegram integration
│   └── useSettings.js      ← Reactive settings
├── components/
│   ├── ControlPanel.jsx    ← Input controls
│   ├── DataBar.jsx         ← Live data status
│   ├── SessionStrip.jsx    ← ICT session display
│   ├── ApiSetup.jsx        ← API key setup
│   ├── ui/                 ← Reusable atoms
│   └── ResultPanel/        ← Analysis output tabs
└── pages/
    ├── HomePage.jsx         ← Main analysis page
    └── SettingsPage.jsx     ← Settings & calibration
```

---

## 🔧 Adding a New Data Provider

Implement this interface in `src/services/`:

```javascript
export async function fetchMarketData(apex, tf) {
  return {
    sym, tf,
    provider: 'MyProvider', providerIcon: '🔌',
    currentPrice: number,
    high24: number, low24: number,
    volume24: number, change24: number,
    candles: [{ time, ts, o, h, l, c, v }],
    timestamp: Date.now(),
  };
}
```

Register it in `marketProvider.js`. The analysis engine never changes.

---

## 📋 Analysis Methodologies

| # | Methodology | Weight |
|---|-------------|--------|
| 1 | Market Structure (BOS/ChoCH) | 20 pts |
| 2 | Liquidity (BSL/SSL) | 15 pts |
| 3 | Order Blocks | 15 pts |
| 4 | Fair Value Gaps | 10 pts |
| 5 | SMT Divergence | 10 pts |
| 6 | Volume Analysis | 10 pts |
| 7 | Momentum | 10 pts |
| 8 | Candlestick | 10 pts |
| 9 | ICT Kill Zones | 10 pts |
| **Total** | | **100 pts** |

| Score | Rating | Description |
|-------|--------|-------------|
| 90-100 | ★★★★★ | Elite Setup |
| 80-89  | ★★★★  | Strong Setup |
| 70-79  | ★★★   | Good Setup |
| 60-69  | ★★    | Moderate Setup |
| < 60   | ⛔    | No Trade |

---

## ⚠️ Disclaimer

APEX is an educational tool for learning technical analysis concepts.  
It does **not** constitute financial advice. Always manage your own risk.  
Past analysis results do not guarantee future performance.

---

*Built with React 18 + Vite · No AI · No LLM · No Anthropic · Pure SMC/ICT Rules*
