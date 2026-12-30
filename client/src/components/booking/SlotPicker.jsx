import { formatTime } from '../../utils/date.js';
import ErrorMessage from '../ErrorMessage.jsx';

export default function SlotPicker({ state, value, onChange, onRetry }) {
  if (state.status === 'loading') {
    return (
      <div aria-busy="true" aria-label="Loading times" className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <span key={i} className="h-10 animate-pulse rounded-full bg-line" />
        ))}
      </div>
    );
  }
  if (state.status === 'error') return <ErrorMessage onRetry={onRetry}>{state.error}</ErrorMessage>;

  if (state.slots.length === 0) {
    return (
      <p className="rounded-md border border-dashed border-line px-4 py-3 text-sm text-ink-soft">
        No free times on this day. Try another date.
      </p>
    );
  }

  return (
    <div role="group" aria-label="Free times" className="grid grid-cols-3 gap-2 sm:grid-cols-4">
      {state.slots.map((slot) => {
        const selected = value === slot.startTime;
        return (
          <button
            key={slot.startTime}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(slot.startTime)}
            className={`rounded-full px-3 py-2 text-sm tabular-nums transition-colors ${
              selected ? 'bg-turmeric font-semibold text-mist' : 'border border-pine/30 bg-pine-tint text-pine-dark hover:border-pine'
            }`}
          >
            {formatTime(slot.startTime)}
          </button>
        );
      })}
    </div>
  );
}
