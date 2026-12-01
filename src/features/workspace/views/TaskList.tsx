import React from 'react';
import { AlertCircle, CheckCircle2, Clock, ListChecks, Maximize2, RotateCcw } from 'lucide-react';
import type { Task } from '../../../data/taskTypes';
import {
  formatTimeLabel,
  isDueTimePassed,
  isDueToday,
  isPastDay,
  relativeDayLabel,
} from '../../../data/taskDates';
import { chunkCardRows, type TaskGroup } from '../../../data/taskGroups';
import { DoodleTitle } from '../doodles/DoodleTitle';
import { TaskRow } from '../TaskRow';

/** Flip this single constant to compare the three layouts: tiles (default), rows, or cards. */
export const TASK_LAYOUT = 'cards' as 'tiles' | 'rows' | 'cards';

export interface TaskItemCallbacks {
  onClick: (task: Task) => void;
  onToggleComplete?: (task: Task) => void;
  onFocus?: (task: Task) => void;
  onCheckInStart?: (task: Task) => void;
  onBringToToday?: (task: Task) => void;
  onOpenPath?: (taskId: string) => void;
}

interface TaskCue {
  label: string;
  tone: string;
  pending: boolean;
  dueToday: boolean;
  parked: boolean;
  isCompleted: boolean;
}

function describeTask(task: Task, now: Date): TaskCue {
  const isCompleted = task.state === 'completed';
  const parked = Boolean(task.parkedAt);
  const deadlineDay = task.recurrence ? task.dueDate : task.deadlineDate ?? task.dueDate;
  const pending = !parked && (isPastDay(task, now) || isDueTimePassed(task, now));
  const dueToday = isDueToday({ dueDate: deadlineDay }, now);

  const label = isCompleted
    ? 'Done'
    : parked
      ? 'Pick up again'
      : pending
        ? 'Pending'
        : dueToday
          ? task.dueTime
            ? `Today ${formatTimeLabel(task.dueTime)}`
            : 'Today'
          : task.deadlineDate && !task.recurrence
            ? `By ${relativeDayLabel(deadlineDay, now)}`
            : relativeDayLabel(task.dueDate, now);

  const tone = isCompleted
    ? 'text-[var(--green)]'
    : pending
      ? 'text-[var(--amber)]'
      : dueToday
        ? 'text-[var(--accent)]'
        : 'text-[var(--muted)]';

  return { label, tone, pending, dueToday, parked, isCompleted };
}

function taskKeyDown(
  task: Task,
  isCompleted: boolean,
  callbacks: Pick<TaskItemCallbacks, 'onClick' | 'onToggleComplete' | 'onFocus' | 'onCheckInStart'>
) {
  return (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      callbacks.onClick(task);
    }
    if (event.key === ' ') {
      event.preventDefault();
      if (isCompleted) callbacks.onToggleComplete?.(task);
      else callbacks.onCheckInStart?.(task);
    }
    if (event.key.toLowerCase() === 'f') {
      event.preventDefault();
      callbacks.onFocus?.(task);
    }
    if (event.key.toLowerCase() === 'c') {
      event.preventDefault();
      if (!isCompleted) callbacks.onCheckInStart?.(task);
    }
  };
}

export interface TaskRowItemProps extends TaskItemCallbacks {
  task: Task;
  now?: Date;
}

export const TaskRowItem: React.FC<TaskRowItemProps> = ({
  task,
  onClick,
  onToggleComplete,
  onFocus,
  onCheckInStart,
  onBringToToday,
  onOpenPath,
  now = new Date(),
}) => {
  const { label: cue, tone: cueTone, pending, dueToday, parked, isCompleted } = describeTask(task, now);

  const steps = task.subtasks?.length
    ? `${task.subtasks.filter((subtask) => subtask.done).length}/${task.subtasks.length} steps`
    : null;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onClick(task)}
      onKeyDown={taskKeyDown(task, isCompleted, { onClick, onToggleComplete, onFocus, onCheckInStart })}
      aria-label={`Task: ${task.title}`}
      aria-keyshortcuts="Enter Space F C"
      className="group flex items-center gap-2.5 rounded-lg px-2 py-1.5 hover:bg-[var(--canvas)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] cursor-pointer select-none"
    >
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          if (isCompleted) onToggleComplete?.(task);
          else onCheckInStart?.(task);
        }}
        aria-label={isCompleted ? `Reopen ${task.title}` : `Check in ${task.title}`}
        className="shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] cursor-pointer"
      >
        {isCompleted ? (
          <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[var(--green-soft)] text-[var(--green)]">
            <CheckCircle2 className="h-3.5 w-3.5" />
          </span>
        ) : pending ? (
          <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[var(--amber-soft)] text-[var(--amber)]">
            <AlertCircle className="h-3.5 w-3.5" />
          </span>
        ) : (
          <span className="block h-4 w-4 rounded-full border-2 border-[var(--line)] group-hover:border-[var(--accent)]" />
        )}
      </button>

      <span
        draggable={!isCompleted}
        onDragStart={(event) => {
          event.dataTransfer.setData('text/plain', task.id);
          event.dataTransfer.effectAllowed = 'move';
          onCheckInStart?.(task);
        }}
        title={isCompleted ? task.title : 'Drag to check in'}
        className={`flex min-w-0 flex-1 items-center gap-2 ${
          isCompleted ? '' : 'cursor-grab active:cursor-grabbing'
        }`}
      >
        <DoodleTitle
          title={task.title}
          category={task.category}
          customImageKey={task.customImageKey}
          size="sm"
          wrapTitle
          className={`min-w-0 truncate text-xs font-semibold text-[var(--ink)] group-hover:text-[var(--accent)] ${
            isCompleted ? 'line-through opacity-60' : ''
          }`}
        />
      </span>

      {steps && (
        <span className="hidden shrink-0 items-center gap-1 text-[10px] text-[var(--faint)] md:flex">
          <ListChecks className="h-3 w-3" />
          {steps}
        </span>
      )}

      {parked && <RotateCcw className="h-3 w-3 shrink-0 text-[var(--muted)]" aria-hidden="true" />}
      {isCompleted && <CheckCircle2 className="h-3 w-3 shrink-0 text-[var(--green)]" aria-hidden="true" />}
      {dueToday && !isCompleted && !parked && (
        <Clock className="h-3 w-3 shrink-0 text-[var(--accent)]" aria-hidden="true" />
      )}

      <span className={`shrink-0 text-[10px] font-mono ${cueTone}`}>{cue}</span>

      <span className="hidden h-1 w-16 shrink-0 overflow-hidden rounded-full bg-[var(--canvas)] sm:block">
        <span
          className="block h-full rounded-full"
          style={{
            width: `${task.progress}%`,
            backgroundColor: isCompleted ? 'var(--green)' : 'var(--faint)',
          }}
        />
      </span>

      <span className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
        {onBringToToday && pending && (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onBringToToday(task);
            }}
            aria-label={`Do ${task.title} today`}
            className="rounded-md border border-[var(--line)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--accent)]"
          >
            Today
          </button>
        )}
        {onOpenPath && (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onOpenPath(task.id);
            }}
            aria-label={`Open path for ${task.title}`}
            className="rounded-md p-1 text-[var(--muted)] hover:text-[var(--ink)]"
          >
            <ListChecks className="h-3 w-3" />
          </button>
        )}
        {onFocus && !isCompleted && (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onFocus(task);
            }}
            aria-label={`Begin ${task.title}`}
            className="rounded-md p-1 text-[var(--muted)] hover:text-[var(--ink)]"
          >
            <Maximize2 className="h-3 w-3" />
          </button>
        )}
      </span>
    </div>
  );
};


/** The middle ground: a card's containment and artwork, at about a row's height. */
export const TaskTile: React.FC<TaskRowItemProps> = ({
  task,
  onClick,
  onToggleComplete,
  onFocus,
  onCheckInStart,
  onBringToToday,
  onOpenPath,
  now = new Date(),
}) => {
  const { label, tone, pending, isCompleted } = describeTask(task, now);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onClick(task)}
      onKeyDown={taskKeyDown(task, isCompleted, { onClick, onToggleComplete, onFocus, onCheckInStart })}
      aria-label={`Task: ${task.title}`}
      aria-keyshortcuts="Enter Space F C"
      className="group flex h-full flex-col justify-between gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)]/70 px-3 py-2.5 transition-colors hover:border-[var(--accent)]/25 hover:bg-[var(--surface)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] cursor-pointer select-none"
    >
      <div className="flex items-start gap-2">
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            if (isCompleted) onToggleComplete?.(task);
            else onCheckInStart?.(task);
          }}
          aria-label={isCompleted ? `Reopen ${task.title}` : `Check in ${task.title}`}
          className="mt-0.5 shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] cursor-pointer"
        >
          {isCompleted ? (
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[var(--green-soft)] text-[var(--green)]">
              <CheckCircle2 className="h-3.5 w-3.5" />
            </span>
          ) : pending ? (
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[var(--amber-soft)] text-[var(--amber)]">
              <AlertCircle className="h-3.5 w-3.5" />
            </span>
          ) : (
            <span className="block h-4 w-4 rounded-full border-2 border-[var(--line)] group-hover:border-[var(--accent)]" />
          )}
        </button>

        <span
          draggable={!isCompleted}
          onDragStart={(event) => {
            event.dataTransfer.setData('text/plain', task.id);
            event.dataTransfer.effectAllowed = 'move';
            onCheckInStart?.(task);
          }}
          title={isCompleted ? task.title : 'Drag to check in'}
          className={`flex min-w-0 flex-1 items-center gap-2 ${isCompleted ? '' : 'cursor-grab active:cursor-grabbing'}`}
        >
          <DoodleTitle
            title={task.title}
            category={task.category}
            customImageKey={task.customImageKey}
            size="sm"
            wrapTitle
            className={`min-w-0 truncate text-xs font-semibold text-[var(--ink)] group-hover:text-[var(--accent)] ${
              isCompleted ? 'line-through opacity-60' : ''
            }`}
          />
        </span>

        <span className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
          {onBringToToday && pending && (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onBringToToday(task);
              }}
              aria-label={`Do ${task.title} today`}
              className="rounded-md border border-[var(--line)] px-1 py-0.5 text-[10px] font-semibold text-[var(--accent)]"
            >
              Today
            </button>
          )}
          {onOpenPath && (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onOpenPath(task.id);
              }}
              aria-label={`Open path for ${task.title}`}
              className="rounded-md p-1 text-[var(--muted)] hover:text-[var(--ink)]"
            >
              <ListChecks className="h-3 w-3" />
            </button>
          )}
          {onFocus && !isCompleted && (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onFocus(task);
              }}
              aria-label={`Begin ${task.title}`}
              className="rounded-md p-1 text-[var(--muted)] hover:text-[var(--ink)]"
            >
              <Maximize2 className="h-3 w-3" />
            </button>
          )}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <span className="h-1 flex-1 overflow-hidden rounded-full bg-[var(--canvas)]">
          <span
            className="block h-full rounded-full"
            style={{
              width: `${task.progress}%`,
              backgroundColor: isCompleted ? 'var(--green)' : 'var(--faint)',
            }}
          />
        </span>
        <span className={`shrink-0 text-[10px] font-mono ${tone}`}>{label}</span>
      </div>
    </div>
  );
};

export interface TaskSectionsProps extends TaskItemCallbacks {
  groups: TaskGroup[];
  now?: Date;
  layout?: 'rows' | 'tiles' | 'cards';
}

export const TaskSections: React.FC<TaskSectionsProps> = ({
  groups,
  now,
  layout = 'cards',
  ...callbacks
}) => (
  <div className="space-y-5">
    {groups.map((group) => (
      <section key={group.key} aria-label={group.label} className="space-y-1.5">
        <h3 className="px-2 text-[10px] font-bold uppercase tracking-wider text-[var(--faint)]">
          {group.label}
        </h3>
        {layout === 'cards' ? (
          <CardMosaic tasks={group.tasks} now={now} {...callbacks} />
        ) : layout === 'tiles' ? (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {group.tasks.map((task) => (
              <TaskTile key={task.id} task={task} now={now} {...callbacks} />
            ))}
          </div>
        ) : (
          <div className="divide-y divide-[var(--line)]/60">
            {group.tasks.map((task) => (
              <TaskRowItem key={task.id} task={task} now={now} {...callbacks} />
            ))}
          </div>
        )}
      </section>
    ))}
  </div>
);

/** Static classes so Tailwind ships them: a short row starts later and centres. */
const ROW_START: Record<number, string> = {
  1: 'lg:col-start-4',
  2: 'lg:col-start-3',
  3: 'lg:col-start-2',
  4: 'lg:col-start-1',
};

export interface TaskGridProps extends TaskItemCallbacks {
  tasks: Task[];
  now?: Date;
}

/**
 * Every row uses the same four-card track, so cards never change size. A short
 * row starts later in the track and is therefore centred: 4 cards at 1, 3 at
 * 2, 2 at 3, 1 at 4 (in half-column steps of an eight-column grid).
 */
export const CardMosaic: React.FC<TaskGridProps> = ({ tasks, now, ...callbacks }) => {
  const source = tasks;
  const plan = chunkCardRows(source).map((row) => row.length);

  let cursor = 0;
  const rows = plan.map((size) => {
    const slice = source.slice(cursor, cursor + size);
    cursor += size;
    return slice;
  });

  return (
  <div className="mx-auto w-full max-w-[1320px] space-y-3 2xl:max-w-[1440px]">
    {rows.map((row, rowIndex) => (
      <div key={row[0]?.id ?? rowIndex} className="grid grid-cols-2 gap-3 lg:grid-cols-8">
        {row.map((task, index) => (
          <div
            key={task.id}
            className={`lg:col-span-2 ${index === 0 ? ROW_START[row.length] ?? '' : ''}`}
          >
            <TaskRow
              task={task}
              onClick={callbacks.onClick}
              onToggleComplete={callbacks.onToggleComplete}
              onFocus={callbacks.onFocus}
              onCheckInStart={callbacks.onCheckInStart}
              onBringToToday={callbacks.onBringToToday}
              onOpenPath={callbacks.onOpenPath}
              now={now}
            />
          </div>
        ))}
      </div>
    ))}
  </div>
  );
};

export const TaskGrid = CardMosaic;

export interface TaskItemsProps extends TaskItemCallbacks {
  tasks: Task[];
  groups: TaskGroup[];
  now?: Date;
  flat?: boolean;
}

/** Renders rows by default; set TASK_LAYOUT to 'cards' to compare the original board. */
export const TaskItems: React.FC<TaskItemsProps> = ({ tasks, groups, now, flat = false, ...callbacks }) => {
  if (TASK_LAYOUT === 'cards' && flat) {
    return <TaskGrid tasks={tasks} now={now} {...callbacks} />;
  }
  return <TaskSections groups={groups} now={now} layout={TASK_LAYOUT} {...callbacks} />;
};
