import { formatTime } from '../utils/date.js';

const DISPLAY_ORDER = [1, 2, 3, 4, 5, 6, 0]; // Monday first
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function HoursList({ availability }) {
  const byDay = {};
  for (const range of availability) (byDay[range.dayOfWeek] ??= []).push(range);

  return (
    <dl className="divide-y divide-line rounded-md border border-line bg-surface text-sm">
      {DISPLAY_ORDER.map((day) => (
        <div key={day} className="flex justify-between gap-4 px-3 py-2">
          <dt className="font-medium">{DAY_NAMES[day]}</dt>
          <dd className="text-right text-ink-soft tabular-nums">
            {byDay[day]
              ? byDay[day].map((r) => `${formatTime(r.startTime)} to ${formatTime(r.endTime)}`).join(', ')
              : 'Closed'}
          </dd>
        </div>
      ))}
    </dl>
  );
}
