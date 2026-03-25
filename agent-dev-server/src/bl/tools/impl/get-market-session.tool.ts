/**
 * GetMarketSession Tool
 *
 * Returns current trading session info for XAUUSD scalping:
 * - Current UTC and ET times
 * - Active session (Asian, London, NY, Overlap)
 * - Session characteristics and recommended strategies
 * - Typical ATR ranges for the session
 */
import { z } from 'zod';
import {
  ToolModel,
  type ToolExecuteContext,
  type ToolExecuteResult,
} from '../../agent/agent-library';

const GetMarketSessionSchema = z.object({
  timezone: z
    .string()
    .optional()
    .describe('IANA timezone for local time display (e.g., "America/New_York"). Defaults to ET.'),
});

type GetMarketSessionInput = z.infer<typeof GetMarketSessionSchema>;

interface SessionInfo {
  name: string;
  hours: string;
  strategy: string;
  atrRange: string;
  liquidity: string;
  notes: string;
}

const SESSIONS: Record<string, SessionInfo> = {
  asian: {
    name: 'Asian Session',
    hours: '19:00–02:00 ET',
    strategy: 'Mean-reversion (buy support, sell resistance)',
    atrRange: '$0.30–$0.80 per 1-min candle',
    liquidity: 'Low',
    notes:
      'Tight ranges, low volume. Mark session high/low for London breakout setups. Avoid trend-following.',
  },
  london: {
    name: 'London Session',
    hours: '02:00–08:00 ET',
    strategy: 'Breakout and trend-continuation',
    atrRange: '$0.80–$1.50 per 1-min candle',
    liquidity: 'High',
    notes:
      'Trend initiation phase. Highest reliability signals. Watch for Asian range breakouts with volume confirmation.',
  },
  overlap: {
    name: 'London/NY Overlap',
    hours: '08:00–12:00 ET',
    strategy: 'Momentum trades aligned with London direction',
    atrRange: '$1.00–$2.50 per 1-min candle',
    liquidity: 'Maximum',
    notes:
      'PEAK OPPORTUNITY WINDOW. Maximum volatility and best R:R. Weight signals here most heavily. NFP and CPI releases occur during this window.',
  },
  ny: {
    name: 'New York Session',
    hours: '12:00–17:00 ET',
    strategy: 'Fading moves, reduced size',
    atrRange: '$0.60–$1.20 per 1-min candle',
    liquidity: 'Declining',
    notes:
      'Post-overlap wind-down. Trends established earlier tend to fade. Reduce position size or avoid trading.',
  },
  rollover: {
    name: 'Rollover / Pre-Asia',
    hours: '17:00–19:00 ET',
    strategy: 'NO TRADING — Illiquid rollover window',
    atrRange: 'Unpredictable',
    liquidity: 'Very Low',
    notes:
      'DO NOT TRADE. Spreads widen significantly. Market maker activity dominates. Wait for Asian session to establish.',
  },
};

function getETTime(now: Date): { hours: number; minutes: number; formatted: string } {
  const etStr = now.toLocaleString('en-US', { timeZone: 'America/New_York' });
  const etDate = new Date(etStr);
  const hours = etDate.getHours();
  const minutes = etDate.getMinutes();
  const formatted = now.toLocaleString('en-US', {
    timeZone: 'America/New_York',
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
  return { hours, minutes, formatted };
}

function determineSession(etHours: number): string {
  if (etHours >= 17 && etHours < 19) return 'rollover';
  if (etHours >= 19 || etHours < 2) return 'asian';
  if (etHours >= 2 && etHours < 8) return 'london';
  if (etHours >= 8 && etHours < 12) return 'overlap';
  return 'ny'; // 12-17
}

function getDayOfWeek(now: Date): string {
  return now.toLocaleString('en-US', { timeZone: 'America/New_York', weekday: 'long' });
}

function isWeekend(now: Date): boolean {
  const day = getDayOfWeek(now);
  return day === 'Saturday' || day === 'Sunday';
}

export class GetMarketSessionTool extends ToolModel<GetMarketSessionInput> {
  constructor() {
    super({
      name: 'getMarketSession',
      description:
        'Get the current trading session info for XAUUSD. Returns current time (UTC/ET), active session name, recommended strategies, typical ATR range, and liquidity level. Use this before generating any signal to determine session context.',
      parametersSchema: GetMarketSessionSchema,
      toolType: 'function',
      isStrict: false,
    });
  }

  async execute(
    input: GetMarketSessionInput,
    _ctx: ToolExecuteContext,
  ): Promise<ToolExecuteResult> {
    console.log('[GetMarketSession] Input:', input);
    let result: string;

    try {
      const now = new Date();
      const et = getETTime(now);
      const sessionKey = determineSession(et.hours);
      const session = SESSIONS[sessionKey];
      const weekend = isWeekend(now);

      const utcFormatted = now.toLocaleString('en-US', {
        timeZone: 'UTC',
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      });

      let localFormatted = '';
      if (input.timezone) {
        try {
          localFormatted = now.toLocaleString('en-US', {
            timeZone: input.timezone,
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true,
          });
        } catch {
          localFormatted = `Invalid timezone: ${input.timezone}`;
        }
      }

      const dayName = getDayOfWeek(now);
      const marketOpen = !weekend && sessionKey !== 'rollover';

      const parts = [
        `MARKET SESSION STATUS`,
        `═══════════════════════`,
        `UTC Time: ${utcFormatted}`,
        `ET Time: ${et.formatted}`,
        localFormatted ? `Local (${input.timezone}): ${localFormatted}` : '',
        `Day: ${dayName}`,
        `Market Status: ${weekend ? 'CLOSED (Weekend)' : marketOpen ? 'OPEN' : 'ROLLOVER — DO NOT TRADE'}`,
        ``,
        `ACTIVE SESSION: ${session.name}`,
        `Hours: ${session.hours}`,
        `Recommended Strategy: ${session.strategy}`,
        `Typical 1-min ATR: ${session.atrRange}`,
        `Liquidity: ${session.liquidity}`,
        `Notes: ${session.notes}`,
      ].filter(Boolean);

      if (weekend) {
        parts.push('', 'WARNING: Market is closed. No signals should be generated.');
      }

      result = parts.join('\n');
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : String(error);
      console.error('[GetMarketSession] Error:', errMsg);
      result = `Error determining market session: ${errMsg}`;
    }

    console.log('[GetMarketSession] Output:', result);
    return { output: result };
  }
}
