import type { Task } from './taskTypes';
import { relativeDayLabel } from './taskDates';

export type GroupMode = 'time' | 'date';

export interface TaskGroup {
  key: string;
  label: string;
  tasks: Task[];
}

export type TimeBucket = 'morning' | 'afternoon' | 'evening' | 'anytime';
export const TIME_BUCKETS: TimeBucket[] = ['morning', 'afternoon', 'evening', 'anytime'];
export const TIME_BUCKET_LABELS: Record<TimeBucket, string> = {
  morning: 'Morning',
  afternoon: 'Afternoon',
  evening: 'Evening',
  anytime: 'Anytime',
};

const TIME_ORDER: TimeBucket[] = ['morning', 'afternoon', 'evening', 'anytime'];

const TIME_LABELS = TIME_BUCKET_LABELS;

export function timeBucketOf(task: Task): TimeBucket {
  if (!task.dueTime) return 'anytime';
  const hours = Number(task.dueTime.split(':')[0]);
  if (!Number.isFinite(hours)) return 'anytime';
  if (hours < 12) return 'morning';
  if (hours < 18) return 'afternoon';
  return 'evening';
}

/**
 * Splits a list into the 4-3-4-3 card rhythm. A final row of one card is
 * rebalanced with its neighbour (4+1 becomes 3+2) so nothing is ever left
 * alone at the end.
 */
export function chunkCardRows<T>(items: T[]): T[][] {
  const rows: T[][] = [];
  let index = 0;
  let size = 4;
  while (index < items.length) {
    rows.push(items.slice(index, index + size));
    index += size;
    size = size === 4 ? 3 : 4;
  }

  const last = rows[rows.length - 1];
  if (last && last.length === 1 && rows.length > 1) {
    const previous = rows[rows.length - 2];
    if (previous.length > 2) {
      last.unshift(previous.pop() as T);
    }
  }

  return rows;
}

export interface MosaicPlanOptions {
  maxTracks?: number;
  minTracks?: number;
}

/**
 * Plans an x-y-x-y row rhythm for `total` cards.
 * "No orphan first" beats density: a lone card is penalised hardest.
 */
export function planMosaicRows(
  total: number,
  { maxTracks = 4, minTracks = 2 }: MosaicPlanOptions = {}
): number[] {
  if (total <= 0) return [];
  const sizes = [2, 3, 4].filter((size) => size >= minTracks && size <= maxTracks);
  if (sizes.length < 2 || total <= sizes[sizes.length - 1]) {
    return [Math.min(total, sizes[sizes.length - 1] ?? total)];
  }

  /** A full row of either size is fine; only a row shorter than its slot is partial. */
  const partialPenalty = (last: number, planned: number): number =>
    last >= planned ? 0 : last === 1 ? 3 : 0.6;

  const simulate = (
    x: number,
    y: number
  ): { rows: number[]; last: number; planned: number } => {
    const rows: number[] = [];
    let remaining = total;
    let size = x;
    let planned = x;
    while (remaining > 0) {
      planned = size;
      const take = Math.min(size, remaining);
      rows.push(take);
      remaining -= take;
      size = size === x ? y : x;
    }
    return { rows, last: rows[rows.length - 1], planned };
  };

  let best: { rows: number[]; score: number } | null = null;

  for (const x of sizes) {
    for (const y of sizes) {
      if (x === y) continue;
      for (const [first, second] of [
        [x, y],
        [y, x],
      ]) {
        const { rows, last, planned } = simulate(first, second);
        const score =
          rows.length +
          partialPenalty(last, planned) +
          0.4 * Math.abs(first - second) +
          (first < second ? 0.2 : 0);
        if (!best || score < best.score) best = { rows, score };
      }
    }
  }

  if (best) return best.rows;

  const fallback: number[] = [];
  for (let remaining = total; remaining > 0; remaining -= 4) {
    fallback.push(Math.min(4, remaining));
  }
  return fallback;
}

function byDueTime(a: Task, b: Task): number {
  return (a.dueTime ?? '99:99').localeCompare(b.dueTime ?? '99:99') || a.title.localeCompare(b.title);
}

/**
 * Groups tasks for the quiet list.
 * `time` follows ViDo's own day rhythm (12:00 and 18:00), `date` clusters by day.
 * Empty buckets never appear, so no heading is ever dead.
 */
export function groupTasksBy(
  tasks: Task[],
  mode: GroupMode,
  options: { now?: Date; order?: 'asc' | 'desc' } = {}
): TaskGroup[] {
  const now = options.now ?? new Date();

  if (mode === 'time') {
    return TIME_ORDER.map((bucket) => {
      const bucketTasks = tasks.filter((task) => timeBucketOf(task) === bucket).sort(byDueTime);
      return { key: bucket, label: TIME_LABELS[bucket], tasks: bucketTasks };
    }).filter((group) => group.tasks.length > 0);
  }

  const byDay = new Map<string, Task[]>();
  tasks.forEach((task) => {
    const key = task.dueDate;
    const list = byDay.get(key) ?? [];
    list.push(task);
    byDay.set(key, list);
  });

  const order = options.order ?? 'asc';
  return [...byDay.entries()]
    .sort(([a], [b]) => (order === 'asc' ? a.localeCompare(b) : b.localeCompare(a)))
    .map(([key, dayTasks]) => ({
      key,
      label: relativeDayLabel(key, now),
      tasks: dayTasks.sort(byDueTime),
    }));
}
