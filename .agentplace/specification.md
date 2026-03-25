# XAUUSD Gold 1-Minute Scalping Agent — Specification

## Overview
Elite XAUUSD (Gold) trading signal generation agent specializing in 1-minute scalping. Synthesizes 9 confluence sources to produce precise BUY/SELL signals with strict risk management.

## Architecture

### Theme
- **Dark theme** with gold (#D4A017) accents — premium trading aesthetic
- Deep navy/black backgrounds, green for bullish, red for bearish
- Monospace font (JetBrains Mono) for prices, DM Sans for UI text
- Glassmorphic cards with subtle gold borders

### Components

#### 1. `TradingSignal`
Hero signal card displaying BUY/SELL signal with complete details:
- Direction badge (BUY green / SELL red) with pulse animation
- Entry, SL, TP1-3 price levels with visual distance bars
- R:R ratio, Confidence (1-10 gauge), Confluence Score (x/9)
- Spread check status, Reasoning, Invalidation condition
- Color-coded based on signal direction

#### 2. `MarketAnalysis`
9-source confluence analysis dashboard:
- Grid of 9 cards, one per source
- Each card: source name, BULLISH/BEARISH/NEUTRAL badge, reasoning
- Overall score prominently displayed
- Session info and current market context

#### 3. `PerformanceReport`
Performance tracking after every 20 signals:
- Key stats: win rate, avg R:R, total points, best/worst trade
- Session breakdown, most/least reliable sources
- Clean tabular layout

### Backend Tool

#### `getMarketSession`
Returns current time, active trading session, and session characteristics:
- Current UTC and ET time
- Session: Asian / London / NY / London-NY Overlap
- Session traits (recommended strategies, typical ATR range)
- News/event warnings if applicable

### Skills

#### `xauusd-trading-system` (autoload: true)
Core trading framework:
- 9 confluence sources detailed analysis methodology
- Gold-specific market characteristics
- Signal generation logic with scoring rules
- Signal output format template

#### `risk-management` (autoload: false, on-demand)
- Stop loss placement rules
- Trade management (partial close, trailing, time-based exit)
- Risk management framework
- High-impact news events list
- Additional filters and edge cases

### Instruction
Concise agent behavior definition:
- Role as XAUUSD scalping signal engine
- When to use each component
- Welcome experience
- Behavioral directives (no signals without confluence, data-driven only)

### Model
Claude Sonnet 4.6 (default) — sufficient for complex trading analysis
