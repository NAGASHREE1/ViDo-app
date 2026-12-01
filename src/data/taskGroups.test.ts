import { describe, expect, it } from 'vitest';
import { chunkCardRows, groupTasksBy, planMosaicRows } from './taskGroups';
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

  it('never leaves a single card alone at the end', () => {
    expect(chunkCardRows([1, 2, 3, 4, 5])).toEqual([[1, 2, 3], [4, 5]]);
    const nineteen = chunkCardRows(Array.from({ length: 19 }, (_, i) => i + 1));
    expect(nineteen[nineteen.length - 1]).toHaveLength(2);
    expect(nineteen.flat()).toHaveLength(19);
  });

  it('never ends with a lone card for any count above one', () => {
    for (let total = 2; total <= 60; total += 1) {
      const rows = chunkCardRows(Array.from({ length: total }, (_, i) => i + 1));
      expect(rows[rows.length - 1].length).toBeGreaterThanOrEqual(2);
      expect(rows.flat()).toHaveLength(total);
    }
  });

  it('keeps a final pair of two cards', () => {
    const sixteen = chunkCardRows(Array.from({ length: 16 }, (_, i) => i + 1));
    expect(sixteen[sixteen.length - 1]).toHaveLength(2);
    expect(sixteen.flat()).toHaveLength(16);
  });
});

describe('planMosaicRows', () => {
  it('covers every card exactly once', () => {
    for (let total = 1; total <= 40; total += 1) {
      expect(planMosaicRows(total).reduce((sum, size) => sum + size, 0)).toBe(total);
    }
  });

  it('keeps every row between two and four cards', () => {
    for (let total = 2; total <= 40; total += 1) {
      planMosaicRows(total).forEach((size) => {
        expect(size).toBeGreaterThanOrEqual(2);
        expect(size).toBeLessThanOrEqual(4);
      });
    }
  });

  it('avoids a lonely final card when another rhythm can', () => {
    [5, 6, 8, 9, 10, 11, 12, 13, 14, 17, 20].forEach((total) => {
      const rows = planMosaicRows(total);
      expect(rows[rows.length - 1]).toBeGreaterThan(1);
    });
  });

  it('keeps the 4-3 rhythm where it ends cleanly', () => {
    expect(planMosaicRows(14)).toEqual([4, 3, 4, 3]);
    expect(planMosaicRows(11)).toEqual([4, 3, 4]);
  });
});
