import { describe, expect, it } from 'vitest';
import { chunkCardRows, groupTasksBy } from './taskGroups';
import type { Task } from './taskTypes';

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

const now = new Date(2026, 10, 30, 12);

describe('groupTasksBy time', () => {
  it('buckets on the product’s own day rhythm and keeps Anytime last', () => {
    const groups = groupTasksBy(
      [
        task({ id: 'm', title: 'Morning', dueTime: '09:00' }),
        task({ id: 'a', title: 'Afternoon', dueTime: '12:00' }),
        task({ id: 'e', title: 'Evening', dueTime: '18:00' }),
        task({ id: 'n', title: 'No time' }),
      ],
      'time',
      { now }
    );
    expect(groups.map((group) => group.label)).toEqual(['Morning', 'Afternoon', 'Evening', 'Anytime']);
    expect(groups[1].tasks[0].id).toBe('a');
  });

  it('omits empty buckets', () => {
    const groups = groupTasksBy([task({ dueTime: '09:00' })], 'time', { now });
    expect(groups.map((group) => group.key)).toEqual(['morning']);
  });

  it('sorts each bucket by due time', () => {
    const groups = groupTasksBy(
      [
        task({ id: 'late', title: 'Late', dueTime: '11:30' }),
        task({ id: 'early', title: 'Early', dueTime: '08:00' }),
      ],
      'time',
      { now }
    );
    expect(groups[0].tasks.map((entry) => entry.id)).toEqual(['early', 'late']);
  });
});

describe('groupTasksBy date', () => {
  it('clusters by day, newest first when asked', () => {
    const groups = groupTasksBy(
      [
        task({ id: 'old', dueDate: '2026-11-28' }),
        task({ id: 'new', dueDate: '2026-11-30' }),
        task({ id: 'next', dueDate: '2026-12-02' }),
      ],
      'date',
      { now, order: 'desc' }
    );
    expect(groups.map((group) => group.label)).toEqual(['2 Dec 2026', 'Today', '28 Nov 2026']);
  });

  it('labels relative days', () => {
    const groups = groupTasksBy([task({ dueDate: '2026-11-30' })], 'date', { now });
    expect(groups[0].label).toBe('Today');
  });
});

describe('chunkCardRows', () => {
  it('alternates rows of four and three cards', () => {
    expect(chunkCardRows([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14])).toEqual([
      [1, 2, 3, 4],
      [5, 6, 7],
      [8, 9, 10, 11],
      [12, 13, 14],
    ]);
  });

  it('keeps a short final row', () => {
    expect(chunkCardRows([1, 2, 3, 4, 5])).toEqual([[1, 2, 3, 4], [5]]);
  });
});
