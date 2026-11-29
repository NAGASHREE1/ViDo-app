import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen, fireEvent } from '@testing-library/react';
import { FocusMode } from './FocusMode';
import { createSeedTasks } from '../../data/sampleTasks';

const task = createSeedTasks(new Date(2026, 10, 17, 12, 0, 0))[0];

describe('FocusMode', () => {
  it('shows one task with progress, checkpoints, and completion controls', () => {
    const onClose = vi.fn();
    const onSetProgress = vi.fn();
    const onAddCheckpoint = vi.fn();
    const onToggleComplete = vi.fn();

    render(
      <FocusMode
        task={task}
        onClose={onClose}
        onSetProgress={onSetProgress}
        onAddCheckpoint={onAddCheckpoint}
        onToggleComplete={onToggleComplete}
      />
    );

    expect(screen.getByRole('heading', { name: task.title })).toBeInTheDocument();
    expect(screen.getAllByText(`${task.progress}%`).length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: /set progress to 75%/i }));
    expect(onSetProgress).toHaveBeenCalledWith(task.id, 75);

    fireEvent.change(screen.getByLabelText(/a note to yourself/i), { target: { value: 'Draft reviewed' } });
    fireEvent.click(screen.getByRole('button', { name: /keep a note/i }));
    expect(onAddCheckpoint).toHaveBeenCalledWith(task.id, 'Draft reviewed');

    fireEvent.click(screen.getByRole('button', { name: /done for now/i }));
    expect(onToggleComplete).toHaveBeenCalledWith(task.id);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalled();
  });
});

describe('FocusMode time tracking', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('accrues real minutes only while running', () => {
    const onClose = vi.fn();
    const onLogTime = vi.fn();
    render(
      <FocusMode
        task={task}
        onClose={onClose}
        onSetProgress={vi.fn()}
        onAddCheckpoint={vi.fn()}
        onToggleComplete={vi.fn()}
        onLogTime={onLogTime}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /start timer/i }));
    act(() => {
      vi.advanceTimersByTime(65_000);
    });
    expect(screen.getByText('01:05')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /pause timer/i }));

    expect(onLogTime).toHaveBeenCalledWith(task.id, 1);
  });

  it('flushes tracked minutes when the focus view closes', () => {
    const onClose = vi.fn();
    const onLogTime = vi.fn();
    render(
      <FocusMode
        task={task}
        onClose={onClose}
        onSetProgress={vi.fn()}
        onAddCheckpoint={vi.fn()}
        onToggleComplete={vi.fn()}
        onLogTime={onLogTime}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /start timer/i }));
    act(() => {
      vi.advanceTimersByTime(125_000);
    });
    fireEvent.click(screen.getByRole('button', { name: /leave for now/i }));

    expect(onLogTime).toHaveBeenCalledWith(task.id, 2);
    expect(onClose).toHaveBeenCalled();
  });
});
