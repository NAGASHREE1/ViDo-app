import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { CategorySelect, categoryOptions, matchesCategory } from './CategorySelect';
import type { Task } from '../../../data/taskTypes';

function task(overrides: Partial<Task>): Task {
  return {
    id: 't',
    title: 'Task',
    dueDate: '2026-11-30',
    category: 'work',
    state: 'active',
    progress: 0,
    createdAt: '2026-11-01T09:00:00.000Z',
    updatedAt: '2026-11-01T09:00:00.000Z',
    checkpoints: [],
    ...overrides,
  };
}

const tasks = [
  task({ id: 'a', category: 'personal' }),
  task({ id: 'b', category: 'work', categoryLabel: 'Quality Assurance' }),
  task({ id: 'c', category: 'work', categoryLabel: 'Quality Assurance' }),
  task({ id: 'd', category: 'work', categoryLabel: 'Operations' }),
];

describe('categoryOptions', () => {
  it('counts kinds and groups labels under their kind', () => {
    const options = categoryOptions(tasks);
    expect(options.all.count).toBe(4);
    expect(options.kinds).toEqual([{ value: 'kind:personal', label: 'Personal', count: 1 }]);
    expect(options.groups).toEqual([
      {
        label: 'Work categories',
        options: [
          { value: 'label:Operations', label: 'Operations', count: 1 },
          { value: 'label:Quality Assurance', label: 'Quality Assurance', count: 2 },
        ],
      },
    ]);
  });

  it('matches a task against a selection', () => {
    expect(matchesCategory(tasks[0], 'all')).toBe(true);
    expect(matchesCategory(tasks[0], 'kind:personal')).toBe(true);
    expect(matchesCategory(tasks[0], 'kind:work')).toBe(false);
    expect(matchesCategory(tasks[1], 'label:Quality Assurance')).toBe(true);
    expect(matchesCategory(tasks[3], 'label:Quality Assurance')).toBe(false);
  });
});

describe('CategorySelect', () => {
  it('lists the options and reports a change', () => {
    const onChange = (value: string) => value;
    render(<CategorySelect tasks={tasks} value="all" onChange={onChange} />);
    const select = screen.getByLabelText(/filter by category/i);
    expect(screen.getByRole('option', { name: /all tasks \(4\)/i })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: /quality assurance \(2\)/i })).toBeInTheDocument();
    fireEvent.change(select, { target: { value: 'label:Quality Assurance' } });
    expect((select as HTMLSelectElement).value).toBe('all');
  });
});
