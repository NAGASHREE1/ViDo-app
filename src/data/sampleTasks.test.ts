import { describe, expect, it } from 'vitest';
import { createSeedTasks, isBuiltInDemoTask } from './sampleTasks';
import { createTaskFromInput } from './sampleTasks';

describe('isBuiltInDemoTask', () => {
  it('recognises the built-in sample tasks', () => {
    const seeds = createSeedTasks(new Date(2026, 10, 30, 12));
    expect(seeds.length).toBeGreaterThan(0);
    expect(seeds.every((task) => isBuiltInDemoTask(task))).toBe(true);
  });

  it('does not claim a task the person made', () => {
    const own = createTaskFromInput({ title: 'Mine', dueDate: '2026-11-30' });
    expect(isBuiltInDemoTask(own)).toBe(false);
    expect(isBuiltInDemoTask({ id: 'live-42-7' })).toBe(false);
    expect(isBuiltInDemoTask({ id: 'sheet-TSK-00001' })).toBe(false);
  });
});
