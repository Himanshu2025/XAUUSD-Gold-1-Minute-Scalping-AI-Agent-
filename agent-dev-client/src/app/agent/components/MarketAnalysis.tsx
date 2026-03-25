import React, { type FC } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Minus,
  CandlestickChart,
  Layers,
  Ruler,
  LineChart,
  Activity,
  BarChart3,
  Clock,
  DollarSign,
  Gauge,
} from 'lucide-react';
import type { AsArgumentsProps, ComponentConfigT } from '@/app/lib/types';
import { registerComponent } from '@/app/lib/components/registry';

const config: ComponentConfigT = {
  componentName: 'MarketAnalysis',
  type: 'component',
  isStreaming: true,
  name: 'MarketAnalysis',
  isStrictSchema: false,
  description:
    'Displays 9-source confluence analysis for XAUUSD with individual source scores and overall score. Shows each source name, direction (BULLISH/BEARISH/NEUTRAL), and reasoning.',
  parameters: {
    type: 'object',
    properties: {
      overallScore: { type: 'number', description: 'Overall confluence score (positive=bullish, negative=bearish)' },
      direction: { type: 'string', enum: ['BULLISH', 'BEARISH', 'NEUTRAL'], description: 'Overall direction' },
      session: { type: 'string', description: 'Current trading session' },
      sources: {
        type: 'array',
        description: 'Array of 9 confluence sources with analysis',
        items: {
          type: 'object',
          properties: {
            name: { type: 'string', description: 'Source name' },
            direction: { type: 'string', enum: ['BULLISH', 'BEARISH', 'NEUTRAL'], description: 'Source direction' },
            score: { type: 'number', description: 'Score: +1 bullish, -1 bearish, 0 neutral (or +2/-2 for divergence)' },
            reasoning: { type: 'string', description: 'Brief analysis reasoning' },
          },
          required: ['name', 'direction', 'reasoning'],
          additionalProperties: false,
        },
      },
    },
    additionalProperties: false,
    required: ['overallScore', 'direction', 'sources'],
  },
};

type SourceAnalysis = {
  name: string;
  direction: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
  score?: number;
  reasoning: string;
};

type MarketAnalysisProps = {
  overallScore: number;
  direction: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
  session?: string;
  sources: SourceAnalysis[];
};

const SOURCE_ICONS: Record<string, React.ReactNode> = {
  'Price Action': <CandlestickChart className="w-4 h-4" />,
  'Market Structure': <Layers className="w-4 h-4" />,
  'Support & Resistance': <Ruler className="w-4 h-4" />,
  'Moving Averages': <LineChart className="w-4 h-4" />,
  'Momentum': <Activity className="w-4 h-4" />,
  'Volume': <BarChart3 className="w-4 h-4" />,
  'Multi-Timeframe': <Clock className="w-4 h-4" />,
  'DXY Correlation': <DollarSign className="w-4 h-4" />,
  'Volatility & ATR': <Gauge className="w-4 h-4" />,
};

function getSourceIcon(name: string): React.ReactNode {
  for (const [key, icon] of Object.entries(SOURCE_ICONS)) {
    if (name.toLowerCase().includes(key.toLowerCase().split(' ')[0].toLowerCase())) {
      return icon;
    }
  }
  return <Activity className="w-4 h-4" />;
}

const DirectionBadge: FC<{ direction: string }> = ({ direction }) => {
  const styles = {
    BULLISH: 'bg-[hsl(var(--bullish)/0.15)] text-[hsl(var(--bullish))] border-[hsl(var(--bullish)/0.3)]',
    BEARISH: 'bg-[hsl(var(--bearish)/0.15)] text-[hsl(var(--bearish))] border-[hsl(var(--bearish)/0.3)]',
    NEUTRAL: 'bg-muted/50 text-muted-foreground border-border/50',
  };
  const icons = {
    BULLISH: <TrendingUp className="w-3 h-3" />,
    BEARISH: <TrendingDown className="w-3 h-3" />,
    NEUTRAL: <Minus className="w-3 h-3" />,
  };

  const style = styles[direction as keyof typeof styles] || styles.NEUTRAL;
  const icon = icons[direction as keyof typeof icons] || icons.NEUTRAL;

  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold border ${style}`}>
      {icon}
      {direction}
    </span>
  );
};

const SourceCard: FC<{ source: SourceAnalysis; index: number }> = ({ source, index }) => {
  const borderColor = {
    BULLISH: 'border-l-[hsl(var(--bullish))]',
    BEARISH: 'border-l-[hsl(var(--bearish))]',
    NEUTRAL: 'border-l-[hsl(var(--neutral))]',
  }[source.direction] || 'border-l-[hsl(var(--neutral))]';

  return (
    <div
      className={`p-3 rounded-lg bg-muted/30 border border-border/40 border-l-2 ${borderColor} hover:bg-muted/50 transition-colors`}
    >
      <div className="flex items-start justify-between gap-2 mb-1.5">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-muted-foreground shrink-0">{getSourceIcon(source.name)}</span>
          <span className="text-sm font-medium text-foreground truncate">{source.name}</span>
        </div>
        <DirectionBadge direction={source.direction} />
      </div>
      <p className="text-xs text-muted-foreground leading-relaxed pl-6">{source.reasoning}</p>
    </div>
  );
};

const MarketAnalysisComponent: FC<AsArgumentsProps<MarketAnalysisProps>> = ({ argumentsProps }) => {
  const { overallScore, direction, session, sources = [] } = argumentsProps;

  const bullishCount = sources.filter((s) => s.direction === 'BULLISH').length;
  const bearishCount = sources.filter((s) => s.direction === 'BEARISH').length;
  const neutralCount = sources.filter((s) => s.direction === 'NEUTRAL').length;

  const scoreColor =
    direction === 'BULLISH'
      ? 'text-[hsl(var(--bullish))]'
      : direction === 'BEARISH'
        ? 'text-[hsl(var(--bearish))]'
        : 'text-muted-foreground';

  const scoreBg =
    direction === 'BULLISH'
      ? 'bg-[hsl(var(--bullish)/0.1)]'
      : direction === 'BEARISH'
        ? 'bg-[hsl(var(--bearish)/0.1)]'
        : 'bg-muted/50';

  const scoreBorder =
    direction === 'BULLISH'
      ? 'border-[hsl(var(--bullish)/0.3)]'
      : direction === 'BEARISH'
        ? 'border-[hsl(var(--bearish)/0.3)]'
        : 'border-border/50';

  return (
    <div className="w-full max-w-lg mx-auto pb-6">
      <div className={`rounded-xl border ${scoreBorder} bg-card/80 backdrop-blur-sm overflow-hidden`}>
        {/* Header */}
        <div className={`px-5 py-4 ${scoreBg} border-b ${scoreBorder}`}>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">
                Confluence Analysis
              </h3>
              {session && (
                <span className="text-xs text-muted-foreground">{session}</span>
              )}
            </div>
            <div className="text-right">
              <div
                className={`text-2xl font-bold ${scoreColor}`}
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                {overallScore > 0 ? '+' : ''}
                {overallScore}/9
              </div>
              <DirectionBadge direction={direction} />
            </div>
          </div>
        </div>

        {/* Score Distribution Bar */}
        <div className="px-5 pt-4 pb-2">
          <div className="flex items-center gap-1 h-2 rounded-full overflow-hidden bg-muted/30">
            {bullishCount > 0 && (
              <div
                className="h-full bg-[hsl(var(--bullish))] rounded-l-full transition-all duration-500"
                style={{ width: `${(bullishCount / Math.max(sources.length, 1)) * 100}%` }}
              />
            )}
            {neutralCount > 0 && (
              <div
                className="h-full bg-[hsl(var(--neutral))] transition-all duration-500"
                style={{ width: `${(neutralCount / Math.max(sources.length, 1)) * 100}%` }}
              />
            )}
            {bearishCount > 0 && (
              <div
                className="h-full bg-[hsl(var(--bearish))] rounded-r-full transition-all duration-500"
                style={{ width: `${(bearishCount / Math.max(sources.length, 1)) * 100}%` }}
              />
            )}
          </div>
          <div className="flex justify-between mt-1.5 text-xs text-muted-foreground">
            <span className="text-[hsl(var(--bullish))]">{bullishCount} Bullish</span>
            <span>{neutralCount} Neutral</span>
            <span className="text-[hsl(var(--bearish))]">{bearishCount} Bearish</span>
          </div>
        </div>

        {/* Sources Grid */}
        <div className="p-5 pt-3 space-y-2">
          {sources.map((source, index) => (
            <SourceCard key={source.name || index} source={source} index={index} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default registerComponent(config)(function MarketAnalysis(
  props: AsArgumentsProps<MarketAnalysisProps>,
) {
  return <MarketAnalysisComponent {...props} />;
});
