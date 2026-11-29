import type { Task } from './taskTypes';
import { relativeDayLabel } from './taskDates';

export type GroupMode = 'time' | 'date';

export interface TaskGroup {
  key: string;
  label: string;
  tasks: Task[];
}

type TimeBucket = 'morning' | 'afternoon' | 'evening' | 'anytime';

const TIME_ORDER: TimeBucket[] = ['morning', 'afternoon', 'evening', 'anytime'];

const TIME_LABELS: Record<TimeBucket, string> = {
  morning: 'Morning',
  afternoon: 'Afternoon',
  evening: 'Evening',
  anytime: 'Anytime',
};

function timeBucket(task: Task): TimeBucket {
  if (!task.dueTime) return 'anytime';
  const hours = Number(task.dueTime.split(':')[0]);
  if (!Number.isFinite(hours)) return 'anytime';
  if (hours < 12) return 'morning';
  if (hours < 18) return 'afternoon';
  return 'evening';
}

/** Splits a list into the 4-3-4-3 card rhythm used by the mosaic board. */
export function chunkCardRows<T>(items: T[]): T[][] {
  const rows: T[][] = [];
  let index = 0;
  let size = 4;
  while (index < items.length) {
    rows.push(items.slice(index, index + size));
    index += size;
    size = size === 4 ? 3 : 4;
  }
  return rows;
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
      const bucketTasks = tasks.filter((task) => timeBucket(task) === bucket).sort(byDueTime);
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
