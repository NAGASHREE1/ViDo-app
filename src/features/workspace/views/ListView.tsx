import React, { useEffect, useMemo, useState } from 'react';
import type { Task } from '../../../data/taskTypes';
import { Button } from '../../../components/ui';
import { Inbox } from 'lucide-react';
import { groupTasksBy } from '../../../data/taskGroups';
import { CategorySelect, matchesCategory } from './CategorySelect';
import { TimeOfDaySelect, matchesTimeOfDay, type TimeSelection } from './TimeOfDaySelect';
import { TaskItems } from './TaskList';

export interface ListViewProps {
  title: string;
  description: string;
  tasks: Task[];
  onTaskClick: (task: Task) => void;
  onNewTaskClick?: () => void;
  onToggleComplete?: (task: Task) => void;
  onFocusTask?: (task: Task) => void;
  onCheckInStart?: (task: Task) => void;
  onBringToToday?: (task: Task) => void;
  onScheduleTask?: (task: Task, dateKey: string) => void;
  onOpenPath?: (taskId: string) => void;
  groupOrder?: 'asc' | 'desc';
  pageSize?: number;
}

export const ListView: React.FC<ListViewProps> = ({
  title,
  description,
  tasks,
  onTaskClick,
  onNewTaskClick,
  onToggleComplete,
  onFocusTask,
  onCheckInStart,
  onBringToToday,
  onOpenPath,
  groupOrder = 'asc',
  pageSize = 14,
}) => {
  const [selection, setSelection] = useState<string>('all');
  const [timeFilter, setTimeFilter] = useState<TimeSelection>('all');
  const [visible, setVisible] = useState<number>(pageSize);

  const filteredTasks = useMemo(
    () =>
      tasks.filter(
        (task) => matchesCategory(task, selection) && matchesTimeOfDay(task, timeFilter)
      ),
    [tasks, selection, timeFilter]
  );
  const shownTasks = filteredTasks.slice(0, visible);
  const groups = useMemo(
    () => groupTasksBy(shownTasks, 'date', { order: groupOrder }),
    [shownTasks, groupOrder]
  );

  useEffect(() => {
    setVisible(pageSize);
  }, [tasks, selection, timeFilter, pageSize]);

  return (
    <div className="mx-auto w-full max-w-[1400px] space-y-6 p-6 sm:p-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--line)] pb-4 sm:flex-row sm:items-center xl:pr-40">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-[var(--ink)]">{title}</h2>
          <p className="mt-0.5 text-xs text-[var(--muted)]">{description}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <TimeOfDaySelect tasks={tasks} value={timeFilter} onChange={setTimeFilter} />
          <CategorySelect tasks={tasks} value={selection} onChange={setSelection} />
        </div>
      </div>

      {filteredTasks.length > 0 ? (
        <>
          <TaskItems
            tasks={shownTasks}
            groups={groups}
            flat
            onClick={onTaskClick}
            onToggleComplete={onToggleComplete}
            onFocus={onFocusTask}
            onCheckInStart={onCheckInStart}
            onBringToToday={onBringToToday}
            onOpenPath={onOpenPath}
          />
          {filteredTasks.length > shownTasks.length && (
            <div className="flex flex-col items-center gap-1 pt-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setVisible((value) => value + pageSize)}
              >
                Show {Math.min(pageSize, filteredTasks.length - shownTasks.length)} more
              </Button>
              <span className="text-[11px] text-[var(--faint)]">
                {shownTasks.length} of {filteredTasks.length}
              </span>
            </div>
          )}
        </>
      ) : (
        <div className="mx-auto my-8 w-full max-w-md rounded-2xl border border-dashed border-[var(--line)] bg-transparent p-12 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--canvas)] text-[var(--faint)]">
            <Inbox className="h-6 w-6" />
          </div>
          <h3 className="text-sm font-semibold text-[var(--ink)]">No tasks in this view</h3>
          <p className="mx-auto mt-1 max-w-sm text-xs text-[var(--muted)]">
            All clear. There are no items matching this view
            {timeFilter !== 'all' ? ', time of day' : ''}
            {selection !== 'all' ? ' and category' : ''}.
          </p>
          {onNewTaskClick && (
            <div className="mt-4">
              <Button variant="secondary" size="sm" onClick={onNewTaskClick}>
                Create a task
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
