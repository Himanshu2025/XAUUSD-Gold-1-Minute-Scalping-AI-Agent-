import React, { type FC } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Shield,
  Target,
  AlertTriangle,
  Zap,
  BarChart3,
  Clock,
} from 'lucide-react';
import type { AsArgumentsProps, ComponentConfigT } from '@/app/lib/types';
import { registerComponent } from '@/app/lib/components/registry';

const config: ComponentConfigT = {
  componentName: 'TradingSignal',
  type: 'component',
  isStreaming: true,
  name: 'TradingSignal',
  isStrictSchema: false,
  description:
    'Displays a XAUUSD trading signal with entry, stop loss, take profit levels, confidence, confluence score, and reasoning. Use for BUY/SELL signals or NO TRADE alerts.',
  parameters: {
    type: 'object',
    properties: {
      signal: {
        type: 'string',
        enum: ['BUY', 'SELL', 'NO_TRADE'],
        description: 'Signal direction: BUY, SELL, or NO_TRADE',
      },
      entry: { type: 'number', description: 'Entry price' },
      stopLoss: { type: 'number', description: 'Stop loss price' },
      takeProfit1: { type: 'number', description: 'Take profit 1 price' },
      takeProfit2: { type: 'number', description: 'Take profit 2 price' },
      takeProfit3: { type: 'number', description: 'Take profit 3 price' },
      riskReward: { type: 'string', description: 'Risk:Reward ratio e.g. "1:2.5"' },
      confidence: { type: 'number', description: 'Confidence score 1-10' },
      confluenceScore: { type: 'string', description: 'Confluence score e.g. "7/9"' },
      spreadCheck: { type: 'string', description: 'Spread status e.g. "$0.18 — OK"' },
      reasoning: { type: 'string', description: 'One-line summary of why this signal' },
      invalidation: { type: 'string', description: 'Condition that cancels this signal' },
      session: { type: 'string', description: 'Current session name' },
    },
    additionalProperties: false,
    required: ['signal', 'reasoning'],
  },
};

type TradingSignalProps = {
  signal: 'BUY' | 'SELL' | 'NO_TRADE';
  entry?: number;
  stopLoss?: number;
  takeProfit1?: number;
  takeProfit2?: number;
  takeProfit3?: number;
  riskReward?: string;
  confidence?: number;
  confluenceScore?: string;
  spreadCheck?: string;
  reasoning: string;
  invalidation?: string;
  session?: string;
};

function formatPrice(price?: number): string {
  if (price == null) return '—';
  return price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

const ConfidenceBar: FC<{ value: number }> = ({ value }) => {
  const clampedValue = Math.max(0, Math.min(10, value));
  const percentage = clampedValue * 10;
  const color =
    clampedValue >= 7
      ? 'bg-[hsl(var(--bullish))]'
      : clampedValue >= 5
        ? 'bg-[hsl(var(--gold))]'
        : 'bg-[hsl(var(--bearish))]';

  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
        <div
          className={`h-full rounded-full ${color} transition-all duration-700`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <span
        className="text-sm font-semibold text-foreground tabular-nums"
        style={{ fontFamily: 'var(--font-mono)' }}
      >
        {clampedValue}/10
      </span>
    </div>
  );
};

const PriceLevel: FC<{
  label: string;
  price?: number;
  pips?: string;
  variant: 'entry' | 'sl' | 'tp';
}> = ({ label, price, pips, variant }) => {
  const colors = {
    entry: 'text-[hsl(var(--gold))] border-[hsl(var(--gold)/0.3)]',
    sl: 'text-[hsl(var(--bearish))] border-[hsl(var(--bearish)/0.3)]',
    tp: 'text-[hsl(var(--bullish))] border-[hsl(var(--bullish)/0.3)]',
  };
  const bgColors = {
    entry: 'bg-[hsl(var(--gold)/0.08)]',
    sl: 'bg-[hsl(var(--bearish)/0.08)]',
    tp: 'bg-[hsl(var(--bullish)/0.08)]',
  };

  return (
    <div
      className={`flex items-center justify-between py-2.5 px-3 rounded-lg border ${colors[variant]} ${bgColors[variant]}`}
    >
      <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
        {label}
      </span>
      <div className="flex items-center gap-2">
        <span className="font-semibold text-sm" style={{ fontFamily: 'var(--font-mono)' }}>
          {formatPrice(price)}
        </span>
        {pips && (
          <span className="text-xs text-muted-foreground" style={{ fontFamily: 'var(--font-mono)' }}>
            ({pips})
          </span>
        )}
      </div>
    </div>
  );
};

const TradingSignalComponent: FC<AsArgumentsProps<TradingSignalProps>> = ({ argumentsProps }) => {
  const {
    signal,
    entry,
    stopLoss,
    takeProfit1,
    takeProfit2,
    takeProfit3,
    riskReward,
    confidence,
    confluenceScore,
    spreadCheck,
    reasoning,
    invalidation,
    session,
  } = argumentsProps;

  const isBuy = signal === 'BUY';
  const isNoTrade = signal === 'NO_TRADE';

  if (isNoTrade) {
    return (
      <div className="w-full max-w-lg mx-auto pb-6">
        <div className="rounded-xl border border-[hsl(var(--neutral)/0.3)] bg-card/80 backdrop-blur-sm overflow-hidden">
          {/* Header */}
          <div className="px-5 py-4 bg-[hsl(var(--neutral)/0.1)] border-b border-[hsl(var(--neutral)/0.2)]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[hsl(var(--neutral)/0.2)] flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-muted-foreground" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold tracking-wider text-muted-foreground uppercase">
                    NO TRADE
                  </span>
                  {confluenceScore && (
                    <span
                      className="text-xs text-muted-foreground px-2 py-0.5 rounded-full bg-muted"
                      style={{ fontFamily: 'var(--font-mono)' }}
                    >
                      {confluenceScore}
                    </span>
                  )}
                </div>
                <span className="text-xs text-muted-foreground">XAUUSD — Insufficient Confluence</span>
              </div>
            </div>
          </div>
          {/* Body */}
          <div className="p-5 space-y-3">
            <p className="text-sm text-muted-foreground leading-relaxed">{reasoning}</p>
            {session && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="w-3.5 h-3.5" />
                <span>{session}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  const signalColor = isBuy ? 'hsl(var(--bullish))' : 'hsl(var(--bearish))';
  const signalBg = isBuy ? 'bg-[hsl(var(--bullish))]' : 'bg-[hsl(var(--bearish))]';
  const signalBgDim = isBuy
    ? 'bg-[hsl(var(--bullish)/0.1)]'
    : 'bg-[hsl(var(--bearish)/0.1)]';
  const signalBorderDim = isBuy
    ? 'border-[hsl(var(--bullish)/0.3)]'
    : 'border-[hsl(var(--bearish)/0.3)]';
  const SignalIcon = isBuy ? TrendingUp : TrendingDown;

  // Calculate risk in dollars
  const riskDollars =
    entry != null && stopLoss != null ? Math.abs(entry - stopLoss).toFixed(2) : null;

  return (
    <div className="w-full max-w-lg mx-auto pb-6">
      <div
        className={`rounded-xl border ${signalBorderDim} bg-card/80 backdrop-blur-sm overflow-hidden`}
      >
        {/* Signal Header */}
        <div
          className={`px-5 py-4 ${signalBgDim} border-b ${signalBorderDim}`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-lg ${signalBg} flex items-center justify-center`}
              >
                <SignalIcon className="w-5 h-5 text-card" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className="text-lg font-bold tracking-wider"
                    style={{ color: signalColor }}
                  >
                    {signal}
                  </span>
                  <span className="text-xs text-muted-foreground font-medium">XAUUSD</span>
                </div>
                {session && (
                  <span className="text-xs text-muted-foreground">{session}</span>
                )}
              </div>
            </div>
            {/* Pulse indicator */}
            <div className="flex items-center gap-1.5">
              <span
                className="relative flex h-2.5 w-2.5"
              >
                <span
                  className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${signalBg}`}
                />
                <span
                  className={`relative inline-flex rounded-full h-2.5 w-2.5 ${signalBg}`}
                />
              </span>
              <span className="text-xs font-medium text-muted-foreground uppercase">Live</span>
            </div>
          </div>
        </div>

        {/* Price Levels */}
        <div className="p-5 space-y-2">
          <PriceLevel label="Entry" price={entry} variant="entry" />
          <PriceLevel
            label="Stop Loss"
            price={stopLoss}
            pips={riskDollars ? `-$${riskDollars}` : undefined}
            variant="sl"
          />
          <PriceLevel label="TP1 — 33%" price={takeProfit1} variant="tp" />
          <PriceLevel label="TP2 — 33%" price={takeProfit2} variant="tp" />
          <PriceLevel label="TP3 — 34%" price={takeProfit3} variant="tp" />
        </div>

        {/* Metrics Row */}
        <div className="px-5 pb-4">
          <div className="grid grid-cols-3 gap-3">
            {riskReward && (
              <div className="text-center p-2.5 rounded-lg bg-muted/50">
                <Target className="w-4 h-4 mx-auto mb-1 text-[hsl(var(--gold))]" />
                <div
                  className="text-sm font-bold text-foreground"
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  {riskReward}
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">R:R</div>
              </div>
            )}
            {confluenceScore && (
              <div className="text-center p-2.5 rounded-lg bg-muted/50">
                <BarChart3 className="w-4 h-4 mx-auto mb-1 text-[hsl(var(--gold))]" />
                <div
                  className="text-sm font-bold text-foreground"
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  {confluenceScore}
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">Confluence</div>
              </div>
            )}
            {spreadCheck && (
              <div className="text-center p-2.5 rounded-lg bg-muted/50">
                <Zap className="w-4 h-4 mx-auto mb-1 text-[hsl(var(--gold))]" />
                <div className="text-xs font-semibold text-foreground truncate">{spreadCheck}</div>
                <div className="text-xs text-muted-foreground mt-0.5">Spread</div>
              </div>
            )}
          </div>
        </div>

        {/* Confidence */}
        {confidence != null && (
          <div className="px-5 pb-4">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Confidence
              </span>
            </div>
            <ConfidenceBar value={confidence} />
          </div>
        )}

        {/* Reasoning */}
        <div className="px-5 pb-4">
          <div className="p-3 rounded-lg bg-muted/30 border border-border/50">
            <p className="text-sm text-foreground leading-relaxed">{reasoning}</p>
          </div>
        </div>

        {/* Invalidation */}
        {invalidation && (
          <div className="px-5 pb-5">
            <div className="flex items-start gap-2 p-3 rounded-lg bg-[hsl(var(--bearish)/0.06)] border border-[hsl(var(--bearish)/0.15)]">
              <AlertTriangle className="w-4 h-4 text-[hsl(var(--bearish))] mt-0.5 shrink-0" />
              <div>
                <span className="text-xs font-medium text-[hsl(var(--bearish))] uppercase tracking-wider">
                  Invalidation
                </span>
                <p className="text-sm text-muted-foreground mt-0.5">{invalidation}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default registerComponent(config)(function TradingSignal(
  props: AsArgumentsProps<TradingSignalProps>,
) {
  return <TradingSignalComponent {...props} />;
});
