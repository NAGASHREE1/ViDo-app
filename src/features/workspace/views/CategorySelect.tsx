import React, { useMemo } from 'react';
import type { Task, TaskCategory } from '../../../data/taskTypes';

export interface CategoryOption {
  value: string;
  label: string;
  count: number;
}

export interface CategoryGroup {
  label: string;
  options: CategoryOption[];
}

const KIND_LABELS: Record<TaskCategory, string> = {
  personal: 'Personal',
  home: 'Household',
  work: 'Work',
};

const KINDS: TaskCategory[] = ['personal', 'home', 'work'];

export function categoryOptions(tasks: Task[]): {
  all: CategoryOption;
  kinds: CategoryOption[];
  groups: CategoryGroup[];
} {
  const kinds = KINDS.map((kind) => ({
    value: `kind:${kind}`,
    label: KIND_LABELS[kind],
    count: tasks.filter((task) => !task.categoryLabel && task.category === kind).length,
  })).filter((option) => option.count > 0);

  const groups = KINDS.map((kind) => {
    const labels = Array.from(
      new Set(
        tasks
          .filter((task) => task.category === kind && task.categoryLabel)
          .map((task) => task.categoryLabel as string)
      )
    ).sort();
    return {
      label: `${KIND_LABELS[kind]} categories`,
      options: labels.map((name) => ({
        value: `label:${name}`,
        label: name,
        count: tasks.filter((task) => task.categoryLabel === name).length,
      })),
    };
  }).filter((group) => group.options.length > 0);

  return {
    all: { value: 'all', label: 'All tasks', count: tasks.length },
    kinds,
    groups,
  };
}

export function matchesCategory(task: Task, selection: string): boolean {
  if (selection === 'all') return true;
  if (selection.startsWith('label:')) return task.categoryLabel === selection.slice(6);
  if (selection.startsWith('kind:')) {
    return !task.categoryLabel && task.category === selection.slice(5);
  }
  return task.category === selection;
}

export interface CategorySelectProps {
  tasks: Task[];
  value: string;
  onChange: (value: string) => void;
}

export const CategorySelect: React.FC<CategorySelectProps> = ({ tasks, value, onChange }) => {
  const options = useMemo(() => categoryOptions(tasks), [tasks]);

  return (
    <select
      aria-label="Filter by category"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="max-w-[220px] rounded-lg border border-[var(--line)] bg-transparent px-2.5 py-1.5 text-xs font-semibold text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
    >
      <option value={options.all.value}>
        {options.all.label} ({options.all.count})
      </option>
      {options.kinds.map((kind) => (
        <option key={kind.value} value={kind.value}>
          {kind.label} ({kind.count})
        </option>
      ))}
      {options.groups.map((group) => (
        <optgroup key={group.label} label={group.label}>
          {group.options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label} ({option.count})
            </option>
          ))}
        </optgroup>
      ))}
    </select>
  );
};
