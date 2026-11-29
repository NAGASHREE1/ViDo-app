import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { TimeOfDaySelect, matchesTimeOfDay } from './TimeOfDaySelect';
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
  task({ id: 'm', dueTime: '09:00' }),
  task({ id: 'a', dueTime: '14:00' }),
  task({ id: 'e', dueTime: '19:00' }),
  task({ id: 'n' }),
];

describe('TimeOfDaySelect', () => {
  it('counts and lists each time bucket', () => {
    render(<TimeOfDaySelect tasks={tasks} value="all" onChange={vi.fn()} />);
    expect(screen.getByRole('option', { name: /all times \(4\)/i })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: /morning \(1\)/i })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: /evening \(1\)/i })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: /anytime \(1\)/i })).toBeInTheDocument();
  });

  it('reports the chosen bucket', () => {
    const onChange = vi.fn();
    render(<TimeOfDaySelect tasks={tasks} value="all" onChange={onChange} />);
    fireEvent.change(screen.getByLabelText(/filter by time of day/i), {
      target: { value: 'afternoon' },
    });
    expect(onChange).toHaveBeenCalledWith('afternoon');
  });

  it('matches a task against a selection', () => {
    expect(matchesTimeOfDay(tasks[0], 'all')).toBe(true);
    expect(matchesTimeOfDay(tasks[0], 'morning')).toBe(true);
    expect(matchesTimeOfDay(tasks[0], 'evening')).toBe(false);
    expect(matchesTimeOfDay(tasks[3], 'anytime')).toBe(true);
  });
});
