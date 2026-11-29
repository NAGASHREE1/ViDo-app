import React, { useEffect, useMemo, useState } from 'react';
import type { Task } from '../../../data/taskTypes';
import { getTodayQueue, pickTodayFocus, pickTodayRecommendations, type FocusBasis } from '../../../data/taskFilters';
import { isBuiltInDemoTask } from '../../../data/sampleTasks';
import { TaskRow } from '../TaskRow';
import { Button } from '../../../components/ui';
import { Inbox, Maximize2 } from 'lucide-react';
import { CategorySelect, matchesCategory } from './CategorySelect';
import { TimeOfDaySelect, matchesTimeOfDay, type TimeSelection } from './TimeOfDaySelect';
import { TaskGrid, TaskRowItem } from './TaskList';

export interface TodayQueueViewProps {
  tasks: Task[];
  reference?: Date;
  onTaskClick: (task: Task) => void;
  onToggleComplete?: (task: Task) => void;
  onFocusTask: (task: Task) => void;
  onCheckInStart?: (task: Task) => void;
  onBringToToday?: (task: Task) => void;
  onScheduleTask?: (task: Task, dateKey: string) => void;
  onOpenPath?: (taskId: string) => void;
  onNewTaskClick?: () => void;
}

const TODAY_QUOTE = '“Small steps still count. Begin where it feels lightest.”';
const PAGE_SIZE = 14;

export const TodayQueueView: React.FC<TodayQueueViewProps> = ({
  tasks,
  reference = new Date(),
  onTaskClick,
  onToggleComplete,
  onFocusTask,
  onCheckInStart,
  onBringToToday,
  onOpenPath,
  onNewTaskClick,
}) => {
  const queue = getTodayQueue(tasks, reference);
  const recommendations = onBringToToday ? pickTodayRecommendations(tasks, reference) : [];
  const [selection, setSelection] = useState<string>('all');
  const [timeFilter, setTimeFilter] = useState<TimeSelection>('all');
  const [basis, setBasis] = useState<FocusBasis>('time');
  const [visible, setVisible] = useState<number>(PAGE_SIZE);

  const todayTasks = useMemo(
    () =>
      queue.today.filter(
        (task) => matchesCategory(task, selection) && matchesTimeOfDay(task, timeFilter)
      ),
    [queue.today, selection, timeFilter]
  );
  const earlier = useMemo(
    () => recommendations.filter((task) => matchesCategory(task, selection)).slice(0, 3),
    [recommendations, selection]
  );

  const focusTask = useMemo(() => {
    const candidates = todayTasks.filter((task) => !isBuiltInDemoTask(task));
    return pickTodayFocus(candidates.length > 0 ? candidates : todayTasks, reference, basis);
  }, [todayTasks, reference, basis]);
  const restTasks = useMemo(
    () => todayTasks.filter((task) => task.id !== focusTask?.id),
    [todayTasks, focusTask]
  );
  const shownTasks = restTasks.slice(0, visible);
  const nextTask = focusTask ?? queue.all[0] ?? null;

  const priorityNote =
    queue.all.length === 0
      ? 'Nothing here. Take the day.'
      : queue.highToday > 0
        ? 'One important thing is here. The rest can wait.'
        : null;

  useEffect(() => {
    setVisible(PAGE_SIZE);
  }, [todayTasks.length, selection, timeFilter, basis]);

  return (
    <div className="mx-auto w-full max-w-[1400px] space-y-5 p-4 sm:p-6 lg:p-8">
      <h2 className="sr-only">Today's queue</h2>

      <div className="flex flex-col items-center gap-2 text-center">
        <p className="max-w-2xl text-base font-extrabold leading-snug tracking-tight text-[var(--accent)] sm:text-lg">
          {TODAY_QUOTE}
        </p>
        {priorityNote && <p className="text-xs font-medium text-[var(--muted)]">{priorityNote}</p>}
        <Button
          size="sm"
          variant="primary"
          onClick={() => nextTask && onFocusTask(nextTask)}
          disabled={!nextTask}
          className="mt-1 shrink-0"
        >
          <Maximize2 className="w-3.5 h-3.5" /> Start with one
        </Button>
      </div>

      <div className="flex flex-col justify-between gap-2 border-b border-[var(--line)] pb-3 sm:flex-row sm:items-center xl:pr-40">
        <p className="text-[11px] text-[var(--muted)]">
          Tasks due today, plus deadline work you can start now. Earlier tasks are in Past.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Focus on"
            className="flex items-center gap-1 rounded-lg border border-[var(--line)] p-0.5 text-[10px] font-semibold"
          >
            <button
              type="button"
              aria-pressed={basis === 'time'}
              onClick={() => setBasis('time')}
              className={`rounded-md px-2 py-1 transition-colors ${
                basis === 'time'
                  ? 'bg-[var(--surface)] text-[var(--ink)] shadow-xs'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              By time
            </button>
            <button
              type="button"
              aria-pressed={basis === 'priority'}
              onClick={() => setBasis('priority')}
              className={`rounded-md px-2 py-1 transition-colors ${
                basis === 'priority'
                  ? 'bg-[var(--surface)] text-[var(--ink)] shadow-xs'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              By priority
            </button>
          </div>
          <TimeOfDaySelect tasks={queue.today} value={timeFilter} onChange={setTimeFilter} />
          <CategorySelect tasks={queue.today} value={selection} onChange={setSelection} />
        </div>
      </div>

      {todayTasks.length > 0 ? (
        <>
          {focusTask && (
            <div className="mx-auto w-full max-w-2xl">
              <TaskRow
                task={focusTask}
                onClick={onTaskClick}
                onToggleComplete={onToggleComplete}
                onFocus={onFocusTask}
                onCheckInStart={onCheckInStart}
                onOpenPath={onOpenPath}
                now={reference}
              />
            </div>
          )}

          {shownTasks.length > 0 && (
            <TaskGrid
              tasks={shownTasks}
              now={reference}
              onClick={onTaskClick}
              onToggleComplete={onToggleComplete}
              onFocus={onFocusTask}
              onCheckInStart={onCheckInStart}
              onOpenPath={onOpenPath}
            />
          )}

          {restTasks.length > shownTasks.length && (
            <div className="flex flex-col items-center gap-1 pt-1">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setVisible((value) => value + PAGE_SIZE)}
              >
                Show {Math.min(PAGE_SIZE, restTasks.length - shownTasks.length)} more
              </Button>
              <span className="text-[11px] text-[var(--faint)]">
                {shownTasks.length + 1} of {todayTasks.length}
              </span>
            </div>
          )}
        </>
      ) : (
        <div className="mx-auto w-full max-w-md rounded-xl border border-dashed border-[var(--line)] bg-transparent p-10 text-center">
          <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-[var(--canvas)] text-[var(--faint)]">
            <Inbox className="w-5 h-5" />
          </div>
          <p className="text-sm font-semibold text-[var(--ink)]">
            {timeFilter !== 'all' || selection !== 'all' ? 'Nothing matches these filters' : 'Nothing due today'}
          </p>
          <p className="mt-1 text-xs text-[var(--muted)]">
            {timeFilter !== 'all' || selection !== 'all'
              ? 'Try All times or another category to see the rest of the day.'
              : 'No tasks waiting for today. Add one when you are ready.'}
          </p>
          {onNewTaskClick && (
            <div className="mt-4">
              <Button size="sm" variant="secondary" onClick={onNewTaskClick}>
                Add a task
              </Button>
            </div>
          )}
        </div>
      )}

      {earlier.length > 0 && (
        <section aria-labelledby="recommendations-heading" className="space-y-1">
          <div>
            <h3 id="recommendations-heading" className="text-xs font-semibold text-[var(--ink)]">
              From earlier
            </h3>
            <p className="text-[11px] text-[var(--muted)]">
              A few suggestions from earlier. Pick one for today, or leave them where they are.
            </p>
          </div>
          <div className="divide-y divide-[var(--line)]/60">
            {earlier.map((task) => (
              <TaskRowItem
                key={task.id}
                task={task}
                now={reference}
                onClick={onTaskClick}
                onToggleComplete={onToggleComplete}
                onFocus={onFocusTask}
                onCheckInStart={onCheckInStart}
                onBringToToday={onBringToToday}
                onOpenPath={onOpenPath}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
