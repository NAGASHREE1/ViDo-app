import React, { useEffect, useState } from 'react';
import { Clock3 } from 'lucide-react';
import { formatDateKey, toDateKey } from '../../data/taskDates';

export const SystemClock: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const time = now.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  const weekday = now.toLocaleDateString('en-GB', { weekday: 'long' });
  const longDate = now.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const date = compact ? formatDateKey(toDateKey(now)) : longDate;

  return (
    <span
      aria-label={`System time: ${weekday}, ${date} ${time}`}
      title={now.toLocaleString('en-GB')}
      className="hidden shrink-0 flex-col items-end text-right lg:flex"
    >
      <span
        className={`flex flex-col items-center gap-0.5 rounded-xl border border-[var(--accent)]/20 bg-[var(--surface)] shadow-xs ${
          compact ? 'w-[112px] px-2 py-1.5' : 'w-[156px] px-2 py-3.5'
        }`}
      >
        <Clock3 className={compact ? 'h-3 w-3 text-[var(--accent)]' : 'h-4 w-4 text-[var(--accent)]'} />
        <span className="whitespace-nowrap text-[10px] font-semibold uppercase tracking-wider text-[var(--faint)]">
          {weekday}
        </span>
        <span
          className={`whitespace-nowrap font-display font-semibold leading-tight text-[var(--ink)] ${
            compact ? 'text-[10px]' : 'text-[11px]'
          }`}
        >
          {date}
        </span>
        <span className={`mt-0.5 font-mono font-extrabold leading-none text-[var(--accent)] ${compact ? 'text-xs' : 'text-[17px]'}`}>
          {time}
        </span>
      </span>
    </span>
  );
};
