import { formatTime } from '../utils/date.js';

// Decorative sample of what booking looks like: some times taken, some free, one picked.
const SAMPLE = [
  { time: '09:00', state: 'taken' },
  { time: '09:45', state: 'free' },
  { time: '10:30', state: 'free' },
  { time: '11:15', state: 'taken' },
  { time: '12:00', state: 'picked' },
  { time: '12:45', state: 'free' },
];

const CHIP = {
  taken: 'bg-mist text-ink-soft line-through',
  free: 'border border-pine/30 bg-pine-tint text-pine-dark',
  picked: 'bg-turmeric font-semibold text-mist',
};

export default function SlotStrip() {
  return (
    <div aria-hidden="true" className="rounded-2xl border border-line bg-surface p-6">
      <div className="grid grid-cols-3 gap-2">
        {SAMPLE.map(({ time, state }) => (
          <span key={time} className={`rounded-full px-3 py-2 text-center text-sm tabular-nums ${CHIP[state]}`}>
            {formatTime(time)}
          </span>
        ))}
      </div>
      <p className="mt-4 text-sm text-ink-soft">Taken times are crossed out before you ever tap them.</p>
    </div>
  );
}
