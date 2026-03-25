import React, { type FC } from 'react';
import {
  Trophy,
  TrendingUp,
  TrendingDown,
  Target,
  BarChart3,
  Activity,
  AlertCircle,
  Lightbulb,
} from 'lucide-react';
import type { AsArgumentsProps, ComponentConfigT } from '@/app/lib/types';
import { registerComponent } from '@/app/lib/components/registry';

const config: ComponentConfigT = {
  componentName: 'PerformanceReport',
  type: 'component',
  isStreaming: true,
  name: 'PerformanceReport',
  isStrictSchema: false,
  description:
    'Displays XAUUSD scalping performance report with win rate, R:R, points gained, best/worst trade, session stats, and adjustment recommendations.',
  parameters: {
    type: 'object',
    properties: {
      period: { type: 'string', description: 'Date range for the report' },
      totalSignals: { type: 'number', description: 'Total signals generated' },
      tradesTaken: { type: 'number', description: 'Trades actually taken' },
      tradesSkipped: { type: 'number', description: 'Trades skipped (NO TRADE)' },
      winRate: { type: 'string', description: 'Win rate as percentage e.g. "72%"' },
      avgRR: { type: 'string', description: 'Average R:R achieved e.g. "1:1.8"' },
      totalPoints: { type: 'string', description: 'Total points gained e.g. "+$42.50"' },
      bestTrade: { type: 'string', description: 'Description of the best trade' },
      worstTrade: { type: 'string', description: 'Description of the worst trade' },
      bestSession: { type: 'string', description: 'Best performing session' },
      worstSession: { type: 'string', description: 'Worst performing session' },
      mostReliableSource: { type: 'string', description: 'Most reliable confluence source' },
      leastReliableSource: { type: 'string', description: 'Least reliable confluence source' },
      commonFailurePattern: { type: 'string', description: 'Recurring issue description' },
      adjustment: { type: 'string', description: 'Specific parameter or rule to modify' },
    },
    additionalProperties: false,
    required: ['totalSignals', 'tradesTaken', 'winRate', 'totalPoints'],
  },
};

type PerformanceReportProps = {
  period?: string;
  totalSignals: number;
  tradesTaken: number;
  tradesSkipped?: number;
  winRate: string;
  avgRR?: string;
  totalPoints: string;
  bestTrade?: string;
  worstTrade?: string;
  bestSession?: string;
  worstSession?: string;
  mostReliableSource?: string;
  leastReliableSource?: string;
  commonFailurePattern?: string;
  adjustment?: string;
};

const StatCard: FC<{
  label: string;
  value: string;
  icon: React.ReactNode;
  variant?: 'default' | 'success' | 'warning';
}> = ({ label, value, icon, variant = 'default' }) => {
  const colors = {
    default: 'text-foreground',
    success: 'text-[hsl(var(--bullish))]',
    warning: 'text-[hsl(var(--bearish))]',
  };

  return (
    <div className="flex flex-col items-center p-3 rounded-lg bg-muted/30 border border-border/30">
      <span className="text-[hsl(var(--gold))] mb-1">{icon}</span>
      <span
        className={`text-lg font-bold ${colors[variant]}`}
        style={{ fontFamily: 'var(--font-mono)' }}
      >
        {value}
      </span>
      <span className="text-xs text-muted-foreground mt-0.5 text-center">{label}</span>
    </div>
  );
};

const InfoRow: FC<{
  icon: React.ReactNode;
  label: string;
  value: string;
  valueColor?: string;
}> = ({ icon, label, value, valueColor = 'text-foreground' }) => (
  <div className="flex items-start gap-3 py-2.5 border-b border-border/20 last:border-0">
    <span className="text-muted-foreground mt-0.5 shrink-0">{icon}</span>
    <div className="flex-1 min-w-0">
      <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider block">
        {label}
      </span>
      <span className={`text-sm ${valueColor} mt-0.5 block`}>{value}</span>
    </div>
  </div>
);

const PerformanceReportComponent: FC<AsArgumentsProps<PerformanceReportProps>> = ({
  argumentsProps,
}) => {
  const {
    period,
    totalSignals,
    tradesTaken,
    tradesSkipped,
    winRate,
    avgRR,
    totalPoints,
    bestTrade,
    worstTrade,
    bestSession,
    worstSession,
    mostReliableSource,
    leastReliableSource,
    commonFailurePattern,
    adjustment,
  } = argumentsProps;

  const isPositive = totalPoints?.startsWith('+');

  return (
    <div className="w-full max-w-lg mx-auto pb-6">
      <div className="rounded-xl border border-[hsl(var(--gold)/0.3)] bg-card/80 backdrop-blur-sm overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 bg-[hsl(var(--gold)/0.06)] border-b border-[hsl(var(--gold)/0.2)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[hsl(var(--gold)/0.15)] flex items-center justify-center">
              <Trophy className="w-5 h-5 text-[hsl(var(--gold))]" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">
                Performance Report
              </h3>
              {period && <span className="text-xs text-muted-foreground">{period}</span>}
            </div>
          </div>
        </div>

        {/* Key Stats */}
        <div className="p-5 pb-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <StatCard
              label="Win Rate"
              value={winRate}
              icon={<Target className="w-4 h-4" />}
              variant="success"
            />
            <StatCard
              label="Total P&L"
              value={totalPoints}
              icon={<Activity className="w-4 h-4" />}
              variant={isPositive ? 'success' : 'warning'}
            />
            <StatCard
              label="Trades"
              value={`${tradesTaken}/${totalSignals}`}
              icon={<BarChart3 className="w-4 h-4" />}
            />
            {avgRR && (
              <StatCard
                label="Avg R:R"
                value={avgRR}
                icon={<TrendingUp className="w-4 h-4" />}
              />
            )}
          </div>
        </div>

        {/* Detail Rows */}
        <div className="px-5 pb-4">
          {bestTrade && (
            <InfoRow
              icon={<TrendingUp className="w-4 h-4 text-[hsl(var(--bullish))]" />}
              label="Best Trade"
              value={bestTrade}
              valueColor="text-[hsl(var(--bullish))]"
            />
          )}
          {worstTrade && (
            <InfoRow
              icon={<TrendingDown className="w-4 h-4 text-[hsl(var(--bearish))]" />}
              label="Worst Trade"
              value={worstTrade}
              valueColor="text-[hsl(var(--bearish))]"
            />
          )}
          {bestSession && (
            <InfoRow
              icon={<Trophy className="w-4 h-4" />}
              label="Best Session"
              value={bestSession}
            />
          )}
          {worstSession && (
            <InfoRow
              icon={<AlertCircle className="w-4 h-4" />}
              label="Worst Session"
              value={worstSession}
            />
          )}
          {mostReliableSource && (
            <InfoRow
              icon={<Target className="w-4 h-4" />}
              label="Most Reliable Source"
              value={mostReliableSource}
            />
          )}
          {leastReliableSource && (
            <InfoRow
              icon={<AlertCircle className="w-4 h-4" />}
              label="Least Reliable Source"
              value={leastReliableSource}
            />
          )}
          {commonFailurePattern && (
            <InfoRow
              icon={<AlertCircle className="w-4 h-4 text-[hsl(var(--bearish))]" />}
              label="Common Failure"
              value={commonFailurePattern}
            />
          )}
        </div>

        {/* Adjustment Recommendation */}
        {adjustment && (
          <div className="px-5 pb-5">
            <div className="flex items-start gap-2 p-3 rounded-lg bg-[hsl(var(--gold)/0.06)] border border-[hsl(var(--gold)/0.15)]">
              <Lightbulb className="w-4 h-4 text-[hsl(var(--gold))] mt-0.5 shrink-0" />
              <div>
                <span className="text-xs font-medium text-[hsl(var(--gold))] uppercase tracking-wider">
                  Recommended Adjustment
                </span>
                <p className="text-sm text-foreground mt-0.5">{adjustment}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default registerComponent(config)(function PerformanceReport(
  props: AsArgumentsProps<PerformanceReportProps>,
) {
  return <PerformanceReportComponent {...props} />;
});
