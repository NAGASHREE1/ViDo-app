import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { TaskRowItem, TaskSections, TaskTile } from './TaskList';
import { groupTasksBy } from '../../../data/taskGroups';
import type { Task } from '../../../data/taskTypes';

function task(overrides: Partial<Task>): Task {
  return {
    id: 't',
    title: 'Task',
    dueDate: '2026-11-30',
    category: 'work',
    state: 'active',
    progress: 20,
    createdAt: '2026-11-01T09:00:00.000Z',
    updatedAt: '2026-11-01T09:00:00.000Z',
    checkpoints: [],
    ...overrides,
  };
}

const now = new Date(2026, 10, 30, 12);

describe('TaskRowItem', () => {
  it('shows the title and a due cue, and opens on click', () => {
    const onClick = vi.fn();
    render(<TaskRowItem task={task({ dueTime: '15:00' })} onClick={onClick} now={now} />);
    expect(screen.getByLabelText('Task: Task')).toBeInTheDocument();
    expect(screen.getByText('Today 3:00 PM')).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText('Task: Task'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('completes or checks in with Space, and focuses with F', () => {
    const onCheckInStart = vi.fn();
    const onFocus = vi.fn();
    render(
      <TaskRowItem task={task({})} onClick={vi.fn()} onCheckInStart={onCheckInStart} onFocus={onFocus} now={now} />
    );
    const row = screen.getByLabelText('Task: Task');
    fireEvent.keyDown(row, { key: ' ' });
    expect(onCheckInStart).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(row, { key: 'f' });
    expect(onFocus).toHaveBeenCalledTimes(1);
  });

  it('keeps drag-to-check-in alive', () => {
    const onCheckInStart = vi.fn();
    render(<TaskRowItem task={task({})} onClick={vi.fn()} onCheckInStart={onCheckInStart} now={now} />);
    const handle = screen.getByTitle('Drag to check in');
    const data = new Map<string, string>();
    fireEvent.dragStart(handle, {
      dataTransfer: { setData: (key: string, value: string) => data.set(key, value), effectAllowed: '' },
    });
    expect(data.get('text/plain')).toBe('t');
    expect(onCheckInStart).toHaveBeenCalled();
  });
});

describe('TaskTile', () => {
  it('renders the compact card, opens on click and supports the keyboard', () => {
    const onClick = vi.fn();
    const onCheckInStart = vi.fn();
    render(
      <TaskTile
        task={task({ dueTime: '15:00' })}
        onClick={onClick}
        onCheckInStart={onCheckInStart}
        now={now}
      />
    );
    expect(screen.getByText('Today 3:00 PM')).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText('Task: Task'));
    expect(onClick).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(screen.getByLabelText('Task: Task'), { key: ' ' });
    expect(onCheckInStart).toHaveBeenCalledTimes(1);
  });
});

describe('TaskSections', () => {
  it('renders headings only for non-empty groups', () => {
    const tasks = [task({ id: 'm', title: 'Morning task', dueTime: '09:00' })];
    render(<TaskSections groups={groupTasksBy(tasks, 'time', { now })} onClick={vi.fn()} now={now} />);
    expect(screen.getByRole('region', { name: /morning/i })).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: /evening/i })).not.toBeInTheDocument();
    expect(within(screen.getByRole('region', { name: /morning/i })).getByLabelText('Task: Morning task')).toBeInTheDocument();
  });
});
