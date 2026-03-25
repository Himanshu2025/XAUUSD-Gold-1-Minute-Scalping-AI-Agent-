# XAUUSD Gold 1-Minute Scalping Agent

## Overview
Elite quantitative trading signal engine for XAUUSD (Gold vs US Dollar) 1-minute scalping. Synthesizes 9 confluence sources with real-time market data to generate precise BUY/SELL signals with strict risk management.

## Architecture

### Theme
- Dark chrome with gold (#D4A017) accents
- Fonts: DM Sans (UI), JetBrains Mono (prices)
- Bullish green / bearish red / gold accent color system
- Subtle grid pattern and gold gradient background

### Components
- **TradingSignal** — BUY/SELL/NO_TRADE card with entry, SL, TP1-3, R:R, confidence bar, confluence score, spread check, reasoning, invalidation
- **MarketAnalysis** — 9-source confluence dashboard with individual scores, direction badges, distribution bar, overall score
- **PerformanceReport** — Trading stats: win rate, P&L, avg R:R, best/worst trade, session breakdown, adjustment recommendations

### Backend Tools
- **getMarketSession** — Returns current UTC/ET time, active session (Asian/London/NY Overlap/Late NY/Rollover), strategy recommendations, ATR ranges

### Skills
- **xauusd-trading-system** (autoloaded) — Full 9-source confluence framework, Gold-specific characteristics, signal generation logic, scoring rules
- **risk-management** (on-demand) — Stop loss rules, trade management, risk framework, news events, performance report format

### Key Features
- Real-time market data via web search (XAUUSD, DXY, technical analysis)
- Session-aware strategy recommendations
- Minimum 5/9 confluence threshold for signal generation
- DXY inverse correlation validation with penalty scoring
- Parallel web searches for faster data gathering
- Strict no-trade filters (news, rollover, low confluence)

### Model
Claude Sonnet 4.6 (default)
