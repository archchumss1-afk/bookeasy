import { useMemo } from 'react';
import { buildCalendar, dayNumber, formatDateLong, formatMonthShort } from '../../utils/date.js';
import { dayOfWeekOf } from '../../utils/date.js';

const WEEKDAYS = [
  { short: 'S', full: 'Sunday' },
  { short: 'M', full: 'Monday' },
  { short: 'T', full: 'Tuesday' },
  { short: 'W', full: 'Wednesday' },
  { short: 'T', full: 'Thursday' },
  { short: 'F', full: 'Friday' },
  { short: 'S', full: 'Saturday' },
];

// A three-week calendar. Days the business is closed are greyed out and cannot be chosen.
export default function DatePicker({ today, openDays, value, onChange, disabled }) {
  const cells = useMemo(() => buildCalendar(today), [today]);

  return (
    <div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs text-ink-soft">
        {WEEKDAYS.map((d) => (
          <abbr key={d.full} title={d.full} className="no-underline">
            {d.short}
          </abbr>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((date, index) => {
          if (!date) return <span key={`blank-${index}`} />;
          const closed = !openDays.has(dayOfWeekOf(date));
          const selected = value === date;
          const showMonth = date === today || dayNumber(date) === 1;
          return (
            <button
              key={date}
              type="button"
              data-date={date}
              disabled={disabled || closed}
              aria-pressed={selected}
              aria-label={`${formatDateLong(date)}${closed ? ', closed' : ''}`}
              title={closed ? 'Closed' : undefined}
              onClick={() => onChange(date)}
              className={`relative flex h-12 flex-col items-center justify-center rounded-md text-sm tabular-nums transition-colors ${
                selected
                  ? 'bg-pine font-semibold text-white'
                  : closed
                    ? 'cursor-not-allowed text-ink-soft/40'
                    : 'border border-line bg-white hover:bg-pine-tint'
              }`}
            >
              {showMonth && (
                <span aria-hidden="true" className={`absolute top-0.5 text-[10px] leading-none ${selected ? 'text-white/80' : 'text-ink-soft'}`}>
                  {formatMonthShort(date)}
                </span>
              )}
              <span className={showMonth ? 'mt-2' : ''}>{dayNumber(date)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
