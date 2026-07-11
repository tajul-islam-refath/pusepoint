/**
 * Pausepoint statistics aggregation (FR-11).
 * Pure functions over PauseEvent[] for the dashboard.
 */

import {PauseEvent, PauseOutcome} from './types';

export interface AppStat {
  appId: string;
  pauses: number;
  proceeded: number;
  turnedBack: number;
}

export interface ReasonStat {
  reason: string;
  count: number;
}

export interface StatsSummary {
  totalPauses: number;
  proceeded: number;
  turnedBack: number;
  perApp: AppStat[];
  topReasons: ReasonStat[];
}

export interface DayBucket {
  /** Local day key, YYYY-MM-DD. */
  day: string;
  pauses: number;
  proceeded: number;
  turnedBack: number;
}

function dayKey(ts: number): string {
  const d = new Date(ts);
  const m = `${d.getMonth() + 1}`.padStart(2, '0');
  const day = `${d.getDate()}`.padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export function summarize(events: PauseEvent[]): StatsSummary {
  const perAppMap = new Map<string, AppStat>();
  const reasonMap = new Map<string, number>();
  let proceeded = 0;
  let turnedBack = 0;

  for (const e of events) {
    const a =
      perAppMap.get(e.appId) ??
      {appId: e.appId, pauses: 0, proceeded: 0, turnedBack: 0};
    a.pauses += 1;
    if (e.outcome === 'proceeded') a.proceeded += 1;
    else a.turnedBack += 1;
    perAppMap.set(e.appId, a);

    if (e.outcome === 'proceeded') proceeded += 1;
    else turnedBack += 1;

    if (e.answerReason) {
      reasonMap.set(e.answerReason, (reasonMap.get(e.answerReason) ?? 0) + 1);
    }
  }

  const topReasons = [...reasonMap.entries()]
    .map(([reason, count]) => ({reason, count}))
    .sort((x, y) => y.count - x.count);

  return {
    totalPauses: events.length,
    proceeded,
    turnedBack,
    perApp: [...perAppMap.values()],
    topReasons,
  };
}

export function bucketByDay(events: PauseEvent[]): DayBucket[] {
  const map = new Map<string, DayBucket>();
  for (const e of events) {
    const key = dayKey(e.timestamp);
    const b =
      map.get(key) ?? {day: key, pauses: 0, proceeded: 0, turnedBack: 0};
    b.pauses += 1;
    if (e.outcome === 'proceeded') b.proceeded += 1;
    else b.turnedBack += 1;
    map.set(key, b);
  }
  return [...map.values()].sort((a, b) => a.day.localeCompare(b.day));
}

/** Filter events to an inclusive local-day window [startTs, endTs]. */
export function filterRange(
  events: PauseEvent[],
  startTs: number,
  endTs: number,
): PauseEvent[] {
  return events.filter(e => e.timestamp >= startTs && e.timestamp <= endTs);
}

/** Local-day boundaries [start, end) for a timestamp, using device timezone. */
export function localDayBounds(ts: number): {start: number; end: number} {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  const start = d.getTime();
  const end = start + 24 * 60 * 60 * 1000;
  return {start, end};
}

export function outcomeCounts(
  events: PauseEvent[],
): Record<PauseOutcome, number> {
  return {
    proceeded: events.filter(e => e.outcome === 'proceeded').length,
    turned_back: events.filter(e => e.outcome === 'turned_back').length,
  };
}
