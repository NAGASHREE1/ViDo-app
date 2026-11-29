import React, { useMemo } from 'react';
import type { Task } from '../../../data/taskTypes';
import { TIME_BUCKETS, TIME_BUCKET_LABELS, timeBucketOf, type TimeBucket } from '../../../data/taskGroups';

export type TimeSelection = 'all' | TimeBucket;

export interface TimeOfDaySelectProps {
  tasks: Task[];
  value: TimeSelection;
  onChange: (value: TimeSelection) => void;
}

export function matchesTimeOfDay(task: Task, selection: TimeSelection): boolean {
  return selection === 'all' || timeBucketOf(task) === selection;
}

export const TimeOfDaySelect: React.FC<TimeOfDaySelectProps> = ({ tasks, value, onChange }) => {
  const options = useMemo(
    () =>
      TIME_BUCKETS.map((bucket) => ({
        value: bucket,
        label: TIME_BUCKET_LABELS[bucket],
        count: tasks.filter((task) => timeBucketOf(task) === bucket).length,
      })).filter((option) => option.count > 0),
    [tasks]
  );

  return (
    <select
      aria-label="Filter by time of day"
      value={value}
      onChange={(event) => onChange(event.target.value as TimeSelection)}
      className="max-w-[170px] rounded-lg border border-[var(--line)] bg-transparent px-2.5 py-1.5 text-xs font-semibold text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
    >
      <option value="all">All times ({tasks.length})</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label} ({option.count})
        </option>
      ))}
    </select>
  );
};
